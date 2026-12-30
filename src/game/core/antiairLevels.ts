/**
 * El nivel de la antiaerea en el Laboratorio de Patty (T-118, AE-03): lo que cuesta subirla del 1 al 10, con semillas y para siempre.
 *
 * Es suyo: ni el nivel base la sube ni ella sube a nadie. Va con las mejoras (`Upgrades.antiair`, sus niveles de mas) y se copia a la partida al
 * empezarla. Reglas puras, como las del Laboratorio: reciben lo que tiene el jugador y devuelven lo nuevo, o lo mismo si no se puede.
 */
import { ANTIAIR } from '../config/balance';
import { antiairLevel } from './antiair';
import { isMilestone } from './levels';
import type { Upgrades } from './workshop';

/** Lo que mira y cambia: las semillas y las mejoras (`Progress`). */
export interface AntiairWallet {
  readonly seeds: number;
  readonly upgrades: Upgrades;
}

/** Lo que cuesta subirla a `level` (del 2 al maximo), en semillas: `perLevel` por el nivel, y el doble en los que dan premio. */
export function antiairLevelCost(level: number): number {
  if (!Number.isInteger(level) || level < 2 || level > ANTIAIR.maxLevel) throw new Error(`No hay nivel ${level} de la antiaerea`);
  const { perLevel, milestoneFactor } = ANTIAIR.price;
  return perLevel * level * (isMilestone(level) ? milestoneFactor : 1);
}

/** El siguiente nivel y su precio. Null en el maximo. */
export function nextAntiairLevel(upgrades: Upgrades): { level: number; cost: number } | null {
  const level = antiairLevel(upgrades) + 1;
  return level > ANTIAIR.maxLevel ? null : { level, cost: antiairLevelCost(level) };
}

/** Por que no se puede subir: ya esta en el maximo o faltan semillas. */
export type AntiairBlocker = 'max-level' | 'seeds';

export function antiairBlocker({ seeds, upgrades }: AntiairWallet): AntiairBlocker | null {
  const next = nextAntiairLevel(upgrades);
  if (!next) return 'max-level';
  return seeds < next.cost ? 'seeds' : null;
}

/** La sube un nivel: descuenta su precio y lo apunta. Si no se puede, devuelve lo mismo (dos clics seguidos no cobran dos veces). */
export function upgradeAntiair<W extends AntiairWallet>(wallet: W): W {
  const next = nextAntiairLevel(wallet.upgrades);
  if (!next || antiairBlocker(wallet) !== null) return wallet;
  return { ...wallet, seeds: wallet.seeds - next.cost, upgrades: { ...wallet.upgrades, antiair: next.level - 1 } };
}

/** Lo que cuesta del 1 al maximo. */
export function antiairTotal(): number {
  let sum = 0;
  for (let level = 2; level <= ANTIAIR.maxLevel; level++) sum += antiairLevelCost(level);
  return sum;
}

/** Solo en desarrollo: el nivel de `?antiaerea=N` en la direccion, del 1 al maximo, o null si no viene o no existe. */
export function antiairFromParam(param: string | null): number | null {
  const level = param === null || param.trim() === '' ? NaN : Number(param);
  return Number.isInteger(level) && level >= 1 && level <= ANTIAIR.maxLevel ? level : null;
}
