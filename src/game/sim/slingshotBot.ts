/**
 * El bot con un artilugio en vez de su ultima columna de disparadoras (T-111): uno por carril, el Tirachinas o la ballesta, desde la ronda 4.
 * Lo usa `botAct` con `BotStyle.swap`, y asi se comparan los dos en el mismo sitio y con el mismo ahorro.
 *
 * Antes de la ronda 4 no ahorra para el: con la moneda del principio hunde la partida (spec 17, "Simulación"). Va detras de los muros y a
 * dos casillas de lo que los muerde, asi que el Tirachinas lo alcanza. A este lo infunde, si se le pide, nada mas montarlos.
 */
import { BOARD } from '../config/balance';
import type { Cell } from '../core/board';
import { cardPlay, playCard, slingshotAt, sownAt, type MatchState } from '../core/match';
import type { GadgetKind } from '../core/gadgets';
import { isUnlocked } from '../core/unlocks';
import type { ElementType } from '../core/plants';

/** Ronda desde la que lo monta, desde 0. */
const FROM_ROUND = 3;

/** Lo que monta: el artilugio y, si es el Tirachinas, con que lo infunde. */
export interface Swap {
  readonly gadget: GadgetKind;
  readonly element?: ElementType;
  /** Ronda desde la que lo monta, desde 0 (T-126: el brote 12 solo tiene 5). Sin ella, `FROM_ROUND`. */
  readonly from?: number;
}

/**
 * Uno por carril en la columna `col`, por el orden de `lanes`, y despues los infunde. Ahorra (`'wait'`) si no le llega. `blocked`, las
 * casillas donde no se puede o no conviene.
 */
export function setUpColumn(state: MatchState, { gadget, element, from = FROM_ROUND }: Swap, col: number, lanes: readonly number[], blocked: (cell: Cell) => boolean): MatchState | 'wait' | null {
  if (state.round.index < from || !isUnlocked(state, gadget)) return null;
  for (const lane of lanes) {
    const cell = { lane, col };
    if (sownAt(state, cell) || blocked(cell)) continue;
    return cardPlay(state, gadget, cell).blocker === null ? playCard(state, gadget, cell) : 'wait';
  }
  return element ? infuseColumn(state, col, element) : null;
}

/** Infunde con `element` el primero que no lleve nada. Tambien ahorra. */
function infuseColumn(state: MatchState, col: number, element: ElementType): MatchState | 'wait' | null {
  for (let lane = 0; lane < BOARD.lanes; lane++) {
    const cell = { lane, col };
    const sling = slingshotAt(state, cell);
    if (!sling || sling.element) continue;
    const { blocker } = cardPlay(state, element, cell);
    if (blocker === 'locked') return null;
    return blocker === null ? playCard(state, element, cell) : 'wait';
  }
  return null;
}
