/**
 * El Taller de Ada (T-073, ADR-0031): las mejoras de los artilugios, que se pagan con engranajes (`gears.ts`) y valen para
 * siempre. Hoy, las dos de la ballesta: la cuerda (recarga) y el virote (dano), de 5 pasos cada una (EN-03 a EN-05).
 *
 * No son niveles (EN-08): sin medallita ni premio de cada 5 niveles (regla 14), y por eso se cuentan en pasos. Se copian a
 * la partida al empezarla (EN-09, `MatchState.upgrades`), como el nivel base. Las reglas son puras, como las del nivel base
 * (`baseLevel.ts`): reciben lo que tiene el jugador y devuelven lo nuevo, o lo mismo si no se puede (dos clics seguidos
 * nunca cobran dos veces). Un artilugio nuevo trae sus mejoras anadiendolas a `UPGRADE_GADGET` y sus pasos a `WORKSHOP`;
 * lo que dan en la partida lo dice el artilugio (`crossbowStats`, `gadgets.ts`).
 *
 * Desde T-081 el Taller fabrica tambien los ingenios de Ada (la rueda dentada y los abrojos): se pagan con engranajes una vez
 * y para siempre, no tienen niveles (IG-08) y se llevan al brote como los inventos (`Wallet.carried`, IG-04).
 */
import { CALTROPS, CROSSBOW, GEAR_WHEEL, POWERS, WORKSHOP } from '../config/balance';
import type { GadgetKind } from './gadgets';
import { DEVICE_IDS, isDeviceId, type DeviceId, type PowerId } from './powers';
import { inPanelOrder } from './shop';

/** Las mejoras que hay: la cuerda y el virote de la ballesta. */
export type UpgradeId = 'cord' | 'bolt';

/** De que artilugio es cada mejora, en el orden del Taller. Sin una, no compila. */
const UPGRADE_GADGET: Record<UpgradeId, GadgetKind> = { cord: 'crossbow', bolt: 'crossbow' };

export const UPGRADE_IDS = Object.keys(UPGRADE_GADGET) as readonly UpgradeId[];

export function isUpgradeId(value: unknown): value is UpgradeId {
  return typeof value === 'string' && Object.hasOwn(UPGRADE_GADGET, value);
}

/** Las mejoras del artilugio `gadget`, en el orden del Taller. */
export function upgradesOf(gadget: GadgetKind): UpgradeId[] {
  return UPGRADE_IDS.filter((id) => UPGRADE_GADGET[id] === gadget);
}

/** Pasos comprados de cada mejora; la que no sale, 0. Es parte del progreso permanente y se copia a la partida. */
export type Upgrades = Readonly<Partial<Record<UpgradeId, number>>>;

/** Lo de quien aun no mejoro nada: la ballesta de siempre. */
export const NO_UPGRADES: Upgrades = {};

/** Lo que mira y cambia el Taller: los engranajes y los pasos comprados (`Progress`). */
export interface WorkshopWallet {
  readonly gears: number;
  readonly upgrades: Upgrades;
}

/** Cuantos pasos tiene la mejora `id` (5). */
export function upgradeSteps(id: UpgradeId): number {
  return WORKSHOP[id].length;
}

/** Pasos comprados de la mejora `id`: de 0 a los que tiene. */
export function upgradeStep(upgrades: Upgrades, id: UpgradeId): number {
  return upgrades[id] ?? 0;
}

/**
 * El nivel que ve el jugador con `step` pasos comprados (0.30.19, Carmine): 1 sin mejorar y uno mas por paso. Es solo como se
 * cuenta: ni medallita ni premio cada 5 niveles.
 */
export function upgradeLevel(step: number): number {
  return step + 1;
}

/** ¿Es un paso que existe para `id`? Entero de 0 a sus pasos. */
export function isUpgradeStep(id: UpgradeId, value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= 0 && (value as number) <= upgradeSteps(id);
}

/** Lo que cuesta el paso `step` de cualquier mejora (del 1 al ultimo), en engranajes. */
export function upgradeStepCost(step: number): number {
  const price = WORKSHOP.prices[step - 1];
  if (price === undefined) throw new Error(`No hay paso ${step} de mejora`);
  return price;
}

/** Lo que da la mejora `id` en el paso `step`: la recarga en ms (la cuerda) o el dano al primero (el virote). En 0, la de siempre. */
export function upgradeValue(id: UpgradeId, step: number): number {
  if (step <= 0) return id === 'cord' ? CROSSBOW.fireIntervalMs : CROSSBOW.damage;
  return WORKSHOP[id][Math.min(step, upgradeSteps(id)) - 1];
}

/** El siguiente paso de la mejora `id`: su numero y su precio. Null con todos comprados ("Al maximo"). */
export function nextUpgradeStep(wallet: WorkshopWallet, id: UpgradeId): { step: number; cost: number } | null {
  const step = upgradeStep(wallet.upgrades, id) + 1;
  return step > upgradeSteps(id) ? null : { step, cost: upgradeStepCost(step) };
}

/** Por que no se puede comprar el siguiente paso: ya estan todos o faltan engranajes. */
export type UpgradeBlocker = 'max-step' | 'gears';

export function upgradeBlocker(wallet: WorkshopWallet, id: UpgradeId): UpgradeBlocker | null {
  const next = nextUpgradeStep(wallet, id);
  if (!next) return 'max-step';
  return wallet.gears < next.cost ? 'gears' : null;
}

/** Compra el siguiente paso de la mejora `id`: descuenta su precio y lo apunta. Si no se puede, devuelve lo mismo. */
export function buyUpgrade<W extends WorkshopWallet>(wallet: W, id: UpgradeId): W {
  const next = nextUpgradeStep(wallet, id);
  if (upgradeBlocker(wallet, id) !== null || !next) return wallet;
  return { ...wallet, gears: wallet.gears - next.cost, upgrades: { ...wallet.upgrades, [id]: next.step } };
}

/** Lo que cuesta el Taller entero: todos los pasos de todas las mejoras (590 con las dos de la ballesta). */
export function workshopTotal(): number {
  const perUpgrade = WORKSHOP.prices.reduce((sum, price) => sum + price, 0);
  return perUpgrade * UPGRADE_IDS.length;
}

// ---------------------------------------------------------------------------
// Los ingenios (T-081)

/** Lo que mira y cambia el Taller al fabricar un ingenio: los engranajes, los ingenios que tiene y lo que lleva al brote. */
export interface DeviceWallet {
  readonly gears: number;
  readonly devices: readonly DeviceId[];
  readonly carried: readonly PowerId[];
}

/** Lo que cuesta fabricar el ingenio `id`, en engranajes (IG-06, IG-07). */
export function devicePrice(id: DeviceId): number {
  return id === 'gearWheel' ? GEAR_WHEEL.price : CALTROPS.price;
}

/** Por que no se puede fabricar un ingenio: ya lo tiene o faltan engranajes. */
export type BuildBlocker = 'owned' | 'gears';

export function buildBlocker(wallet: DeviceWallet, id: DeviceId): BuildBlocker | null {
  if (wallet.devices.includes(id)) return 'owned';
  return wallet.gears < devicePrice(id) ? 'gears' : null;
}

/**
 * Fabrica el ingenio `id`: descuenta su precio y es suyo para siempre. Si cabe, va directo a lo que se lleva al siguiente
 * brote, como un invento recien fabricado. Si no se puede, devuelve lo mismo (dos clics seguidos no cobran dos veces).
 */
export function buildDevice<W extends DeviceWallet>(wallet: W, id: DeviceId): W {
  if (buildBlocker(wallet, id) !== null) return wallet;
  const devices = DEVICE_IDS.filter((d) => d === id || wallet.devices.includes(d));
  const carried = wallet.carried.length < POWERS.maxCarried ? inPanelOrder([...wallet.carried, id]) : wallet.carried;
  return { ...wallet, gears: wallet.gears - devicePrice(id), devices, carried };
}

/** Los ingenios de lo guardado en el progreso: solo los que existen, sin repetir y en su orden. */
export function sanitizeDevices(value: unknown): DeviceId[] {
  const listed: unknown[] = Array.isArray(value) ? value : [];
  return DEVICE_IDS.filter((id) => listed.some((d) => isDeviceId(d) && d === id));
}

/** ¿Hay algun paso comprado? */
export function hasUpgrades(upgrades: Upgrades): boolean {
  return UPGRADE_IDS.some((id) => upgradeStep(upgrades, id) > 0);
}

/** ¿Son unas mejoras validas (para la partida guardada)? Solo mejoras que existen, con pasos que existen. */
export function isUpgrades(value: unknown): value is Upgrades {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  return Object.entries(value).every(([id, step]) => isUpgradeId(id) && isUpgradeStep(id, step));
}

/** Las mejoras de lo guardado en el progreso: solo las que existen, con un paso valido y mayor que 0; lo demas se pierde. */
export function sanitizeUpgrades(value: unknown): Upgrades {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return NO_UPGRADES;
  const upgrades: Partial<Record<UpgradeId, number>> = {};
  for (const [id, step] of Object.entries(value)) {
    if (isUpgradeId(id) && isUpgradeStep(id, step) && step > 0) upgrades[id] = step;
  }
  return upgrades;
}

/**
 * Solo en desarrollo (T-073): las mejoras de `?taller=C,V` en la direccion (pasos de la cuerda y del virote, de 0 a 5), o
 * null si no viene o no se entiende.
 */
export function upgradesFromParam(param: string | null): Upgrades | null {
  if (param === null) return null;
  const steps = param.split(',').map((part) => Number(part.trim()));
  if (steps.length !== UPGRADE_IDS.length || !steps.every((step, i) => isUpgradeStep(UPGRADE_IDS[i], step))) return null;
  return sanitizeUpgrades(Object.fromEntries(UPGRADE_IDS.map((id, i) => [id, steps[i]])));
}
