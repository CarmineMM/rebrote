/**
 * El Taller de Ada (T-073, ADR-0031): las mejoras de los artilugios, que se pagan con engranajes (`gears.ts`) y valen para
 * siempre. Hoy, las dos de la ballesta: la cuerda (recarga) y el virote (dano), de 5 pasos cada una (EN-03 a EN-05).
 *
 * No son niveles (EN-08): sin medallita ni premio de cada 5 niveles (regla 14), y por eso se cuentan en pasos. Se copian a
 * la partida al empezarla (EN-09, `MatchState.upgrades`), como el nivel base. Las reglas son puras, como las del nivel base
 * (`baseLevel.ts`): reciben lo que tiene el jugador y devuelven lo nuevo, o lo mismo si no se puede (dos clics seguidos
 * nunca cobran dos veces). Un artilugio nuevo trae sus mejoras anadiendolas a `UPGRADE_GADGET` y sus pasos a `WORKSHOP`;
 * lo que dan en la partida lo dice el artilugio (`crossbowStats`, `gadgets.ts`).
 */
import { CROSSBOW, WORKSHOP } from '../config/balance';
import type { GadgetKind } from './gadgets';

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
