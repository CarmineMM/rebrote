/**
 * El Taller de Ada (T-073, ADR-0031): las mejoras de los artilugios, que se pagan con engranajes (`gears.ts`) y valen para
 * siempre. Las dos de la ballesta: la cuerda (recarga) y el virote (dano), de 5 pasos cada una (EN-03 a EN-05). Y las del Tirachinas
 * (T-111), la horquilla (dano) y la liana (recarga), que se compran en su hoja de la mesa de investigacion (`slingshotUpgrades.ts`, T-113).
 *
 * El jugador las ve como niveles, del 1 al 6 (`upgradeLevel`, 0.31.6), sin medallita ni premio de cada 5 (regla 14); aqui son pasos. Se copian a
 * la partida al empezarla (EN-09, `MatchState.upgrades`), como el nivel base. Las reglas son puras, como las del nivel base
 * (`baseLevel.ts`): reciben lo que tiene el jugador y devuelven lo nuevo, o lo mismo si no se puede (dos clics seguidos
 * nunca cobran dos veces). Un artilugio nuevo trae sus mejoras anadiendolas a `UPGRADE_GADGET` y sus pasos a `WORKSHOP`;
 * lo que dan en la partida lo dice el artilugio (`crossbowStats`, `gadgets.ts`; `slingshotStats`, `slingshot.ts`).
 *
 * Desde T-081 el Taller fabrica tambien los ingenios de Ada (la rueda dentada y los abrojos): se pagan con engranajes una vez
 * y para siempre y se llevan al brote como los inventos (`Wallet.carried`, IG-04). Desde 0.31.0 tienen niveles, del 1 al
 * `DEVICES.maxLevel`, que se pagan aqui tambien con engranajes (`upgradeDevice`). La traca (T-120) no se fabrica: se gana hecha, en el
 * nivel 1 (`giveDevice`), y sale en el Taller desde entonces (`workshopDevices`).
 */
import { ANTIAIR, CALTROPS, CROSSBOW, DEVICES, GEAR_WHEEL, SLINGSHOT, UMBRELLA, WORKSHOP } from '../config/balance';
import type { GadgetKind } from './gadgets';
import { DEVICE_IDS, isLevelOf, type DeviceId, type PowerId } from './powers';
import { carryLimit, type ResearchId } from './research';
import { inPanelOrder, type Devices } from './shop';

/** Las que vende hoy el Taller, con engranajes: la cuerda y el virote de la ballesta. */
export type WorkshopUpgradeId = 'cord' | 'bolt';

/** Las del Tirachinas (T-111), la horquilla y la liana: se compran en la mesa de investigacion (T-113, `slingshotUpgrades.ts`). */
export type SlingshotUpgradeId = 'fork' | 'vine';

/** Las mejoras de los artilugios. */
export type GadgetUpgradeId = WorkshopUpgradeId | SlingshotUpgradeId;

/**
 * Las mejoras que hay: las de los artilugios, el nivel de la antiaerea (T-118), que se sube en el Laboratorio de Patty (`antiairLevels.ts`), y el
 * del paraguas (T-119), en el Taller (`umbrellaLevels.ts`).
 */
export type UpgradeId = GadgetUpgradeId | 'antiair' | 'umbrella';

/** De que es cada mejora, en el orden del Taller: de un artilugio, de la antiaerea o del paraguas. Sin una, no compila. */
const UPGRADE_GADGET: Record<UpgradeId, GadgetKind | 'antiair' | 'umbrella'> = { cord: 'crossbow', bolt: 'crossbow', fork: 'slingshot', vine: 'slingshot', antiair: 'antiair', umbrella: 'umbrella' };

export const UPGRADE_IDS = Object.keys(UPGRADE_GADGET) as readonly UpgradeId[];

/** Las que vende hoy el Taller, en su orden. */
export const WORKSHOP_UPGRADE_IDS = Object.keys(WORKSHOP.prices) as readonly WorkshopUpgradeId[];

/** Lo que da cada mejora sin comprar nada. */
const PLAIN_VALUE: Record<GadgetUpgradeId, number> = { cord: CROSSBOW.fireIntervalMs, bolt: CROSSBOW.damage, fork: SLINGSHOT.damage, vine: SLINGSHOT.fireIntervalMs };

export function isUpgradeId(value: unknown): value is UpgradeId {
  return typeof value === 'string' && Object.hasOwn(UPGRADE_GADGET, value);
}

/** Las mejoras del artilugio `gadget`, en el orden del Taller. */
export function upgradesOf(gadget: GadgetKind): GadgetUpgradeId[] {
  return UPGRADE_IDS.filter((id): id is GadgetUpgradeId => UPGRADE_GADGET[id] === gadget);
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

/** Cuantos pasos tiene la mejora `id`: 5; la antiaerea, 9 (del nivel 1 al 10), y el paraguas, 4 (del 1 al 5). */
export function upgradeSteps(id: UpgradeId): number {
  if (id === 'umbrella') return UMBRELLA.maxLevel - 1;
  return id === 'antiair' ? ANTIAIR.maxLevel - 1 : WORKSHOP[id].length;
}

/** Pasos comprados de la mejora `id`: de 0 a los que tiene. */
export function upgradeStep(upgrades: Upgrades, id: UpgradeId): number {
  return upgrades[id] ?? 0;
}

/**
 * El nivel que ve el jugador con `step` pasos comprados (0.31.6, Carmine): 1 sin mejorar y uno mas por paso. Es solo como se
 * cuenta: ni medallita ni premio cada 5 niveles.
 */
export function upgradeLevel(step: number): number {
  return step + 1;
}

/** ¿Es un paso que existe para `id`? Entero de 0 a sus pasos. */
export function isUpgradeStep(id: UpgradeId, value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= 0 && (value as number) <= upgradeSteps(id);
}

/** Lo que encarece montar una ballesta llevar la mejora `id` en el paso `step` (0.37.8): solo el ultimo, en monedas de la partida. */
export function setUpExtra(id: WorkshopUpgradeId, step: number): number {
  return step >= upgradeSteps(id) ? WORKSHOP.setUpExtra[id] : 0;
}

/** Lo que cuesta el paso `step` de la mejora `id` (del 1 al ultimo), en engranajes. */
export function upgradeStepCost(id: WorkshopUpgradeId, step: number): number {
  const price = WORKSHOP.prices[id][step - 1];
  if (price === undefined) throw new Error(`No hay paso ${step} de la mejora ${id}`);
  return price;
}

/** Lo que da la mejora `id` en el paso `step`: la recarga en ms (la cuerda, la liana) o el dano (el virote, al primero; la horquilla, al blanco con el nivel base 1). En 0, la de siempre. */
export function upgradeValue(id: GadgetUpgradeId, step: number): number {
  if (step <= 0) return PLAIN_VALUE[id];
  return WORKSHOP[id][Math.min(step, upgradeSteps(id)) - 1];
}

/** El siguiente paso de la mejora `id`: su numero y su precio. Null con todos comprados ("Al maximo"). */
export function nextUpgradeStep(wallet: WorkshopWallet, id: WorkshopUpgradeId): { step: number; cost: number } | null {
  const step = upgradeStep(wallet.upgrades, id) + 1;
  return step > upgradeSteps(id) ? null : { step, cost: upgradeStepCost(id, step) };
}

/** Por que no se puede comprar el siguiente paso: ya estan todos o faltan engranajes. */
export type UpgradeBlocker = 'max-step' | 'gears';

export function upgradeBlocker(wallet: WorkshopWallet, id: WorkshopUpgradeId): UpgradeBlocker | null {
  const next = nextUpgradeStep(wallet, id);
  if (!next) return 'max-step';
  return wallet.gears < next.cost ? 'gears' : null;
}

/** Compra el siguiente paso de la mejora `id`: descuenta su precio y lo apunta. Si no se puede, devuelve lo mismo. */
export function buyUpgrade<W extends WorkshopWallet>(wallet: W, id: WorkshopUpgradeId): W {
  const next = nextUpgradeStep(wallet, id);
  if (upgradeBlocker(wallet, id) !== null || !next) return wallet;
  return { ...wallet, gears: wallet.gears - next.cost, upgrades: { ...wallet.upgrades, [id]: next.step } };
}

/** Lo que cuesta el Taller entero: todos los pasos de todas las mejoras (1040 con las dos de la ballesta). */
export function workshopTotal(): number {
  return WORKSHOP_UPGRADE_IDS.reduce((total, id) => total + WORKSHOP.prices[id].reduce((sum, price) => sum + price, 0), 0);
}

// ---------------------------------------------------------------------------
// Los ingenios (T-081)

/** Lo que mira y cambia el Taller al fabricar o mejorar un ingenio: los engranajes, los ingenios que tiene y lo que lleva al brote. */
export interface DeviceWallet {
  readonly gears: number;
  readonly devices: Devices;
  readonly carried: readonly PowerId[];
  /** Lo investigado en la mesa: de ahi sale cuantos se llevan (`carryLimit`, T-107). */
  readonly research: readonly ResearchId[];
}

/** Lo que cuesta fabricar cada ingenio, en engranajes (IG-06, IG-07). La traca, null: no se fabrica, se gana (TK-04). */
const DEVICE_PRICE: Record<DeviceId, number | null> = { gearWheel: GEAR_WHEEL.price, caltrops: CALTROPS.price, firecracker: null };

export function devicePrice(id: DeviceId): number | null {
  return DEVICE_PRICE[id];
}

/** Los ingenios que ensena el Taller, en su orden: los que se fabrican y, de los que se ganan (la traca, T-120), los que ya tiene. */
export function workshopDevices(devices: Devices): DeviceId[] {
  return DEVICE_IDS.filter((id) => devicePrice(id) !== null || devices[id] !== undefined);
}

/** Por que no se puede fabricar un ingenio: ya lo tiene, no se fabrica (se gana) o faltan engranajes. */
export type BuildBlocker = 'owned' | 'gift' | 'gears';

export function buildBlocker(wallet: DeviceWallet, id: DeviceId): BuildBlocker | null {
  if (wallet.devices[id] !== undefined) return 'owned';
  const price = devicePrice(id);
  if (price === null) return 'gift';
  return wallet.gears < price ? 'gears' : null;
}

/** El ingenio `id` es del jugador para siempre, en el nivel 1, sin pagar (la traca, T-120). Si cabe, va directo a lo que se lleva. Si ya lo tiene, lo mismo. */
export function giveDevice<W extends DeviceWallet>(wallet: W, id: DeviceId): W {
  if (wallet.devices[id] !== undefined) return wallet;
  const carried = wallet.carried.length < carryLimit(wallet.research) ? inPanelOrder([...wallet.carried, id]) : wallet.carried;
  return { ...wallet, devices: { ...wallet.devices, [id]: 1 }, carried };
}

/**
 * Fabrica el ingenio `id`: descuenta su precio y es suyo para siempre, en el nivel 1. Si cabe, va directo a lo que se lleva al siguiente
 * brote, como un invento recien fabricado. Si no se puede, devuelve lo mismo (dos clics seguidos no cobran dos veces).
 */
export function buildDevice<W extends DeviceWallet>(wallet: W, id: DeviceId): W {
  if (buildBlocker(wallet, id) !== null) return wallet;
  return { ...giveDevice(wallet, id), gears: wallet.gears - (devicePrice(id) ?? 0) };
}

/** Lo que cuesta subir un ingenio al nivel `level` (del 2 al maximo), en engranajes: igual en todos. */
export function deviceLevelCost(level: number): number {
  const price = DEVICES.levelPrices[level - 2];
  if (price === undefined) throw new Error(`No hay nivel ${level} de ingenio`);
  return price;
}

/** El siguiente nivel del ingenio `id` y su precio. Null si no lo tiene o ya esta en el maximo. */
export function nextDeviceLevel(wallet: DeviceWallet, id: DeviceId): { level: number; cost: number } | null {
  const level = wallet.devices[id];
  if (level === undefined || level >= DEVICES.maxLevel) return null;
  return { level: level + 1, cost: deviceLevelCost(level + 1) };
}

/** Por que no se puede mejorar un ingenio: aun no lo tiene, esta en el maximo o faltan engranajes. */
export type DeviceUpgradeBlocker = 'not-owned' | 'max-level' | 'gears';

export function deviceUpgradeBlocker(wallet: DeviceWallet, id: DeviceId): DeviceUpgradeBlocker | null {
  if (wallet.devices[id] === undefined) return 'not-owned';
  const next = nextDeviceLevel(wallet, id);
  if (!next) return 'max-level';
  return wallet.gears < next.cost ? 'gears' : null;
}

/** Sube un nivel el ingenio `id`: descuenta el precio del nivel nuevo. Si no se puede, devuelve lo mismo. */
export function upgradeDevice<W extends DeviceWallet>(wallet: W, id: DeviceId): W {
  const next = nextDeviceLevel(wallet, id);
  if (deviceUpgradeBlocker(wallet, id) !== null || !next) return wallet;
  return { ...wallet, gears: wallet.gears - next.cost, devices: { ...wallet.devices, [id]: next.level } };
}

/** ¿Hay algo que hacer con el ingenio `id` y se puede pagar ya? Fabricarlo o subirlo de nivel. */
export function canImproveDevice(wallet: DeviceWallet, id: DeviceId): boolean {
  return buildBlocker(wallet, id) === null || deviceUpgradeBlocker(wallet, id) === null;
}

/** Los ingenios de lo guardado en el progreso: solo los que existen, con un nivel que existe. Lo demas se pierde. */
export function sanitizeDevices(value: unknown): Devices {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return {};
  const saved = value as Record<string, unknown>;
  return Object.fromEntries(DEVICE_IDS.filter((id) => isLevelOf(id, saved[id])).map((id) => [id, saved[id]]));
}

/** ¿Hay algun paso comprado del artilugio `gadget`? */
export function hasUpgrades(upgrades: Upgrades, gadget: GadgetKind = 'crossbow'): boolean {
  return upgradesOf(gadget).some((id) => upgradeStep(upgrades, id) > 0);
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
 * Solo en desarrollo: las mejoras de `gadget` que dice la direccion, o null si no vienen o no se entienden. `?taller=C,V` (T-073), los
 * pasos de la cuerda y del virote, de 0 a 5; `?tirachinas=H,L` (T-111), los de la horquilla y de la liana.
 */
export function upgradesFromParam(param: string | null, gadget: GadgetKind = 'crossbow'): Upgrades | null {
  if (param === null) return null;
  const ids = upgradesOf(gadget);
  const steps = param.split(',').map((part) => Number(part.trim()));
  if (steps.length !== ids.length || !steps.every((step, i) => isUpgradeStep(ids[i], step))) return null;
  return sanitizeUpgrades(Object.fromEntries(ids.map((id, i) => [id, steps[i]])));
}
