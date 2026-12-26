/**
 * Conseguir y mejorar el Tirachinas en la mesa de investigacion (T-113).
 *
 * Se hace desde que se vence a Sasser, con semillas y engranajes (`RESEARCH.slingshot`, `doResearch`), y en su misma hoja se mejora: la
 * horquilla con engranajes y la liana con semillas (TI-08).
 *
 * Son las mejoras `fork` y `vine` de `workshop.ts`, que se copian a la partida al empezarla con las de la ballesta. Reglas puras, como las
 * del Taller: reciben lo que tiene el jugador y devuelven lo nuevo, o lo mismo si no se puede (dos clics seguidos nunca cobran dos veces).
 */
import { RESEARCH, SLINGSHOT_UPGRADES } from '../config/balance';
import { isResearched, type ResearchId, type ResearchWallet } from './research';
import { upgradeStep, upgradeSteps, upgradesOf, type SlingshotUpgradeId, type Upgrades, type WorkshopWallet } from './workshop';

/** La horquilla y la liana, en el orden de su hoja. */
export const SLINGSHOT_UPGRADE_IDS = Object.keys(SLINGSHOT_UPGRADES) as readonly SlingshotUpgradeId[];

/** Lo que mira y cambia su hoja: las semillas, los engranajes, lo investigado y los pasos comprados (`Progress`). */
export interface SlingshotWallet extends ResearchWallet, WorkshopWallet {}

/** ¿Se ha destapado ya en la mesa? Con Sasser vencido. */
export function isSlingshotRevealed(defeated: readonly string[]): boolean {
  return defeated.includes(RESEARCH.slingshot.after);
}

/** ¿Lo tiene el jugador? Hecho en la mesa, para siempre: su carta sale para elegir antes de cualquier brote. */
export function ownsSlingshot(research: readonly ResearchId[]): boolean {
  return isResearched(research, 'slingshot');
}

/** Con que se paga la mejora `id`: la horquilla, de Ada, con engranajes; la liana, de Patty, con semillas. */
export function slingshotCurrency(id: SlingshotUpgradeId): 'gears' | 'seeds' {
  return SLINGSHOT_UPGRADES[id].currency;
}

/** El siguiente paso de la mejora `id`: su numero y su precio, en su moneda. Null con todos comprados ("Al maximo"). */
export function nextSlingshotStep(upgrades: Upgrades, id: SlingshotUpgradeId): { step: number; cost: number } | null {
  const step = upgradeStep(upgrades, id) + 1;
  return step > upgradeSteps(id) ? null : { step, cost: SLINGSHOT_UPGRADES[id].prices[step - 1] };
}

/** Por que no se puede comprar el siguiente paso: aun no tiene el Tirachinas, ya estan todos o falta su moneda. */
export type SlingshotBlocker = 'not-owned' | 'max-step' | 'gears' | 'seeds';

export function slingshotUpgradeBlocker(wallet: SlingshotWallet, id: SlingshotUpgradeId): SlingshotBlocker | null {
  if (!ownsSlingshot(wallet.research)) return 'not-owned';
  const next = nextSlingshotStep(wallet.upgrades, id);
  if (!next) return 'max-step';
  const currency = slingshotCurrency(id);
  return wallet[currency] < next.cost ? currency : null;
}

/** Compra el siguiente paso de la mejora `id`: descuenta su precio de su moneda y lo apunta. Si no se puede, devuelve lo mismo. */
export function buySlingshotUpgrade<W extends SlingshotWallet>(wallet: W, id: SlingshotUpgradeId): W {
  const next = nextSlingshotStep(wallet.upgrades, id);
  if (slingshotUpgradeBlocker(wallet, id) !== null || !next) return wallet;
  const currency = slingshotCurrency(id);
  return { ...wallet, [currency]: wallet[currency] - next.cost, upgrades: { ...wallet.upgrades, [id]: next.step } };
}

/** ¿Se puede pagar ya alguna de sus dos mejoras? Es lo que enciende el punto de la mesa en el plano. */
export function canImproveSlingshot(wallet: SlingshotWallet): boolean {
  return SLINGSHOT_UPGRADE_IDS.some((id) => slingshotUpgradeBlocker(wallet, id) === null);
}

/** Lo que cuestan todos los pasos de la mejora `id`, en su moneda. */
export function slingshotUpgradeTotal(id: SlingshotUpgradeId): number {
  return SLINGSHOT_UPGRADES[id].prices.reduce((sum: number, price) => sum + price, 0);
}

/** Las mejoras de lo guardado sin las del Tirachinas si el jugador no lo tiene: no puede pasar y, si pasa, no cuentan. */
export function withoutOrphans(upgrades: Upgrades, research: readonly ResearchId[]): Upgrades {
  if (ownsSlingshot(research)) return upgrades;
  const orphans: readonly string[] = upgradesOf('slingshot');
  return Object.fromEntries(Object.entries(upgrades).filter(([id]) => !orphans.includes(id)));
}
