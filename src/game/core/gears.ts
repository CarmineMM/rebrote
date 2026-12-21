/**
 * Engranajes (T-073, ADR-0031): la moneda permanente de los artilugios de Ada, aparte de las semillas. Se ganan al vencer
 * brotes desde la primera victoria contra Melissa, que abre el Taller de Ada, y se gastan en el Taller (`workshop.ts`).
 *
 * Decidido por Carmine el 15 dic 2026 (EN-02 y EN-06), con los numeros en `GEARS` de `balance`:
 * - Cada brote tiene su tope; la primera victoria lo da entero y repetir, una parte (desde el brote 5,
 *   el 75 % la primera vez y el 45 % despues: `replayReward.ts`). Solo al ganar y sin azar.
 * - El Taller se abre al vencer a Melissa por primera vez: antes, ninguna victoria da engranajes.
 * Lo cobrado va en el cobro de la partida (`SeedPayout.gears`, `seeds.ts`), asi que una partida acabada que se recrea no
 * paga otra vez; pasarlo al progreso lo hace la escena.
 */
import { GEARS } from '../config/balance';
import { outbreakIndex, type OutbreakId } from './outbreaks';
import { replayRewardPercent } from './replayReward';

/** El brote cuya primera victoria abre el Taller de Ada (EN-06). */
export const WORKSHOP_OUTBREAK: OutbreakId = 'melissa';

/** ¿Esta abierto el Taller? Melissa ya vencida. */
export function isWorkshopOpen(defeated: readonly string[]): boolean {
  return defeated.includes(WORKSHOP_OUTBREAK);
}

/** Ganar `outbreak` abre el Taller: es la primera victoria contra Melissa (`replay`: ya estaba vencida al empezar). La victoria lo avisa. */
export function opensWorkshop(outbreak: OutbreakId, replay: boolean): boolean {
  return !replay && outbreak === WORKSHOP_OUTBREAK;
}

/** Tope del brote: lo que da su primera victoria. `GEARS.first` mas `GEARS.perOutbreak` por cada brote anterior. */
export function gearCap(outbreak: OutbreakId): number {
  return GEARS.first + GEARS.perOutbreak * outbreakIndex(outbreak);
}

/**
 * Lo que da ganar el brote: su tope entero la primera vez; repetirlo, una parte, hacia abajo y con minimo:
 * `GEARS.replayPercent` o, desde el brote 5, la de `replayRewardPercent` (`replayed`: ya se habia vuelto a ganar).
 */
export function gearsFor(outbreak: OutbreakId, replay: boolean, replayed = false): number {
  const cap = gearCap(outbreak);
  if (!replay) return cap;
  const percent = replayRewardPercent(outbreak, { replay, replayed }) ?? GEARS.replayPercent;
  return Math.max(GEARS.replayMin, Math.floor((cap * percent) / 100));
}

/**
 * Engranajes que se cobran al acabar una partida de `outbreak`: los de `gearsFor` si se gano con el Taller ya abierto
 * (`workshopOpen`) o si esta victoria lo abre; si no, ninguno. Perder nunca da.
 */
export function gearPayout(outbreak: OutbreakId, won: boolean, replay: boolean, workshopOpen: boolean, replayed = false): number {
  if (!won || !(workshopOpen || opensWorkshop(outbreak, replay))) return 0;
  return gearsFor(outbreak, replay, replayed);
}

/** Suma `amount` a un saldo de engranajes sin pasar de `GEARS.maxBalance`. */
export function addGears(balance: number, amount: number): number {
  return Math.min(GEARS.maxBalance, Math.max(0, balance) + Math.max(0, amount));
}

/** Un saldo de engranajes guardado: un entero de 0 al maximo. Lo que no lo es cuenta como 0; lo que pasa, como el maximo. */
export function sanitizeGears(value: unknown): number {
  return Number.isInteger(value) && (value as number) > 0 ? Math.min(GEARS.maxBalance, value as number) : 0;
}
