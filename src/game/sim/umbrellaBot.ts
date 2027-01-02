/**
 * El bot con el paraguas (T-119): lo usa `botAct` con `BotStyle.umbrella`. Es una respuesta, no una rutina: cubre lo que haya donde va a caer algo.
 *
 * Eso es la casilla marcada de Michelangelo o la sombra de Melissa y la de la gota de Chernobyl. Creeper no avisa de la columna, solo del carril:
 * cuando se agacha, cubre lo mas adelantado del carril al que va a saltar.
 *
 * Contra Dropper (T-121) no espera: con `BotStyle.shelter`, tiene siempre cubiertas unas cuantas de sus mejores plantas (`shelterBest`).
 *
 * Contra Slammer (T-123) tampoco: su sombra dura 0,7 s y nadie llega. En su ronda cubre antes que nada las dioneas, que es a por lo que va, y el doble
 * de plantas que en las demas (`shelterFromDives`).
 */
import { BOARD, COSTS } from '../config/balance';
import type { Cell } from '../core/board';
import { dives } from '../core/diveFight';
import { isFiringPiece } from '../core/gadgets';
import { cardPlay, plantAt, playCard, sownAt, type MatchState } from '../core/match';
import { mountOf } from '../core/mounts';
import { outbreakScript } from '../core/outbreaks';
import { isBossRound } from '../core/rounds';

export const isCovered = (state: MatchState, cell: Cell): boolean => mountOf(sownAt(state, cell)) !== null;

/** Lo mas adelantado de lo que dispara en `lane`. */
function foremost(state: MatchState, lane: number): Cell | null {
  for (let col = BOARD.columns - 1; col >= 0; col--) if (isFiringPiece(state.plants[lane][col])) return { lane, col };
  return null;
}

/**
 * Cubre lo que mas vale: de lo que dispara, lo que mas canones tiene y, a igualdad, lo mas adelantado, que es lo primero que encuentra Dropper. Hasta
 * `most` a la vez, y solo si le quedan `reserve` monedas despues.
 */
export function shelterBest(state: MatchState, most: number, reserve: number): MatchState | null {
  const cells = state.plants.flatMap((row, lane) => row.flatMap((sown, col) => (isFiringPiece(sown) ? [{ lane, col }] : [])));
  if (cells.filter((cell) => isCovered(state, cell)).length >= most || state.balance < COSTS.umbrella + reserve) return null;
  const cannons = ({ lane, col }: Cell) => plantAt(state, { lane, col })?.shooter.cannons ?? 0;
  const best = cells
    .filter((cell) => !isCovered(state, cell) && cannons(cell) > 1 && cardPlay(state, 'umbrella', cell).blocker === null)
    .sort((a, b) => cannons(b) - cannons(a) || b.col - a.col)[0];
  return best ? playCard(state, 'umbrella', best) : null;
}

/** Lo que cubre en la ronda de Slammer, desde su preparacion: las dioneas, aunque se quede sin moneda, y despues lo que mas vale. */
export function shelterFromDives(state: MatchState, most: number, reserve: number): MatchState | null {
  if (!dives(outbreakScript(state.outbreak).boss) || !isBossRound(state.outbreak, state.round.index)) return shelterBest(state, most, reserve);
  for (const [lane, row] of state.plants.entries()) {
    const col = row.findIndex((sown, i) => sown?.kind === 'antiair' && !isCovered(state, { lane, col: i }));
    if (col >= 0 && cardPlay(state, 'umbrella', { lane, col }).blocker === null) return playCard(state, 'umbrella', { lane, col });
  }
  return shelterBest(state, most * 2, reserve);
}

/** Cubre lo que esta a punto de recibir algo de arriba y aun no lleva paraguas. `marked`, donde va a caer el jefe que ocupa casilla. */
export function coverPieces(state: MatchState, marked: Cell | null): MatchState | null {
  const jumps = state.enemies.flatMap(({ jump }) => (jump ? [foremost(state, jump.to)] : []));
  const spits = state.enemies.flatMap(({ smelter }) => (smelter?.spit ? [smelter.spit.cell] : []));
  for (const cell of [marked, ...spits, ...jumps]) {
    if (cell && !isCovered(state, cell) && cardPlay(state, 'umbrella', cell).blocker === null) return playCard(state, 'umbrella', cell);
  }
  return null;
}
