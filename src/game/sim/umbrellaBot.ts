/**
 * El bot con el paraguas (T-119): lo usa `botAct` con `BotStyle.umbrella`. Es una respuesta, no una rutina: cubre lo que haya donde va a caer algo.
 *
 * Eso es la casilla marcada de Michelangelo o la sombra de Melissa y la de la gota de Chernobyl. Creeper no avisa de la columna, solo del carril:
 * cuando se agacha, cubre lo mas adelantado del carril al que va a saltar.
 */
import { BOARD } from '../config/balance';
import type { Cell } from '../core/board';
import { isFiringPiece } from '../core/gadgets';
import { cardPlay, playCard, sownAt, type MatchState } from '../core/match';
import { mountOf } from '../core/mounts';

export const isCovered = (state: MatchState, cell: Cell): boolean => mountOf(sownAt(state, cell)) !== null;

/** Lo mas adelantado de lo que dispara en `lane`. */
function foremost(state: MatchState, lane: number): Cell | null {
  for (let col = BOARD.columns - 1; col >= 0; col--) if (isFiringPiece(state.plants[lane][col])) return { lane, col };
  return null;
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
