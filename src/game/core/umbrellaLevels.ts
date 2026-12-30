/**
 * El nivel del paraguas en el Taller de Ada (T-119, PG-09): lo que cuesta subirlo del 1 al 5, con engranajes y para siempre.
 *
 * Va con las mejoras (`Upgrades.umbrella`, sus niveles de mas) y se copia a la partida al empezarla. Reglas puras, como las del Taller: reciben
 * lo que tiene el jugador y devuelven lo nuevo, o lo mismo si no se puede.
 */
import { UMBRELLA } from '../config/balance';
import { umbrellaLevel } from './mounts';
import type { UpgradeBlocker, WorkshopWallet } from './workshop';

/** Lo que cuesta subirlo a `level` (del 2 al maximo), en engranajes. */
export function umbrellaLevelCost(level: number): number {
  const price = UMBRELLA.levelPrices[level - 2];
  if (price === undefined) throw new Error(`No hay nivel ${level} de paraguas`);
  return price;
}

/** El siguiente nivel y su precio. Null en el maximo. */
export function nextUmbrellaLevel({ upgrades }: Pick<WorkshopWallet, 'upgrades'>): { level: number; cost: number } | null {
  const level = umbrellaLevel(upgrades) + 1;
  return level > UMBRELLA.maxLevel ? null : { level, cost: umbrellaLevelCost(level) };
}

/** Por que no se puede subir: ya esta en el maximo o faltan engranajes. */
export function umbrellaBlocker(wallet: WorkshopWallet): UpgradeBlocker | null {
  const next = nextUmbrellaLevel(wallet);
  if (!next) return 'max-step';
  return wallet.gears < next.cost ? 'gears' : null;
}

/** Lo sube un nivel: descuenta su precio y lo apunta. Si no se puede, devuelve lo mismo (dos clics seguidos no cobran dos veces). */
export function upgradeUmbrella<W extends WorkshopWallet>(wallet: W): W {
  const next = nextUmbrellaLevel(wallet);
  if (!next || umbrellaBlocker(wallet) !== null) return wallet;
  return { ...wallet, gears: wallet.gears - next.cost, upgrades: { ...wallet.upgrades, umbrella: next.level - 1 } };
}

/** Lo que cuesta del 1 al maximo. */
export function umbrellaTotal(): number {
  return UMBRELLA.levelPrices.reduce<number>((sum, price) => sum + price, 0);
}

/** Solo en desarrollo: el nivel de `?paraguas=N` en la direccion, del 1 al maximo, o null si no viene o no existe. */
export function umbrellaFromParam(param: string | null): number | null {
  const level = param === null || param.trim() === '' ? NaN : Number(param);
  return Number.isInteger(level) && level >= 1 && level <= UMBRELLA.maxLevel ? level : null;
}
