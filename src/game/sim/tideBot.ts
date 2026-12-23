/**
 * Lo que sabe el bot de la simulacion contra Code Red, la Marea Roja (T-089): guardar una mina de hielo para la bajamar, que es
 * cuando el hielo frena, y sembrarla donde alcance a mas tropas.
 */
import { BOARD, COSTS, ENEMIES, MINE } from '../config/balance';
import type { Cell } from '../core/board';
import { isOutOfReach, onLawn, type Enemy } from '../core/combat';
import { cardPlay, playCard, sownAt, type MatchState } from '../core/match';
import { tideHaste } from '../core/tide';

/** Tropas que tiene que alcanzar la mina para que merezca la pena. */
const WORTH = 3;
/** Margen para que estalle aun con la marea baja. */
const MARGIN_MS = 300;

/** Lo que el bot no gasta en otra cosa mientras Code Red esta fuera: su mina de hielo. */
export function iceSavings(state: MatchState): number {
  return state.round.tide ? COSTS.ice : 0;
}

/**
 * Con la marea recien bajada, siembra una mina de hielo que estalle antes de que suba, en la casilla vacia desde `fromCol` donde
 * alcance a mas tropas y alguien la arme ya. Una por bajamar.
 */
export function ebbIce(state: MatchState, fromCol: number): MatchState | null {
  const tide = state.round.tide;
  if (tide?.stage !== 'low' || tide.ms < MINE.countdownMs + MARGIN_MS) return null;
  if (state.plants.some((row) => row.some((sown) => sown?.kind === 'mine' && sown.element === 'ice'))) return null;
  const targets = state.enemies.filter((e) => e.hp > 0 && onLawn(e) && !isOutOfReach(e) && e.slow === null);
  if (targets.length < WORTH) return null;
  const ahead = (e: Enemy) => (e.attackMs !== null || e.kind === 'codeRed' ? e.x : e.x - (ENEMIES[e.kind].speed * tideHaste(e, tide) * MINE.countdownMs) / 1000);
  let best: { readonly at: Cell; readonly hits: number } | null = null;
  for (let lane = 0; lane < BOARD.lanes; lane++) {
    for (let col = fromCol; col < BOARD.columns; col++) {
      const at: Cell = { lane, col };
      if (sownAt(state, at)) continue;
      const distance = (e: Enemy, x: number) => Math.hypot(x - (col + 0.5), e.lane - lane);
      const hits = targets.filter((e) => distance(e, ahead(e)) <= MINE.blastRadius).length;
      if (hits < WORTH || (best && hits <= best.hits)) continue;
      if (targets.some((e) => distance(e, e.x) <= MINE.detectRadius)) best = { at, hits };
    }
  }
  return best && cardPlay(state, 'ice', best.at).blocker === null ? playCard(state, 'ice', best.at) : null;
}
