/**
 * El bot con dos antiaereas (T-118): una en el segundo carril y otra en el cuarto, que entre las dos cubren los cinco, desde la ronda 4 y con sus
 * columnas ya montadas. Lo usa `botAct` con `BotStyle.antiair`.
 *
 * Van en la columna de fusionar, detras de los muros: es la casilla que le queda libre al bot cuando acaba de montar. En lo que no vuela no
 * tiran, asi que en los brotes 1 a 11 solo cuestan su casilla y sus monedas. En el 12 (T-121), que la ensena, las siembra desde que la tiene.
 */
import type { Cell } from '../core/board';
import { cardPlay, playCard, sownAt, type MatchState } from '../core/match';
import { isUnlocked, unlockRound } from '../core/unlocks';

/** Ronda desde la que las siembra, desde 0, en los brotes que no la ensenan: en ellos no vuela nada. */
const FROM_ROUND = 3;
/** Los carriles de las dos, desde 0. */
export const COVER_LANES: readonly number[] = [1, 3];

/** Siembra las dos en la columna `col`. Ahorra (`'wait'`) si no le llega. `blocked`, las casillas donde no se puede o no conviene. */
export function sowCover(state: MatchState, col: number, blocked: (cell: Cell) => boolean): MatchState | 'wait' | null {
  if (state.round.index < (unlockRound(state.outbreak, 'antiair') ?? FROM_ROUND) || !isUnlocked(state, 'antiair')) return null;
  for (const lane of COVER_LANES) {
    const cell = { lane, col };
    if (sownAt(state, cell) || blocked(cell)) continue;
    return cardPlay(state, 'antiair', cell).blocker === null ? playCard(state, 'antiair', cell) : 'wait';
  }
  return null;
}
