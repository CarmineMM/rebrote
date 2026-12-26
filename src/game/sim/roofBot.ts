/**
 * Lo que hace el bot contra Blaster (T-110), con `answersRoof` en su estilo (`bot.ts`): al ver la linea de luz, un muro delante de su
 * blanco, si no hay ya un escudo que la pare. En la columna de los muros si queda libre; si no, en la primera libre por delante del
 * blanco. Tambien en las rondas 6 y 7. Si no le llega la moneda sigue con lo suyo: esperar parado, o guardar siempre para el muro en vez
 * de reponer lo que pierde, le costaba la partida. Solo lo usa `blaster.sim.ts`.
 */
import { BOARD } from '../config/balance';
import { cardPlay, playCard, type MatchState } from '../core/match';
import { snipeEnd } from '../core/snipe';

/** El muro que para el disparo, o null si no hace falta, no hay donde o no le llega la moneda. */
export function roofWall(state: MatchState, wallCol: number): MatchState | null {
  const perch = state.enemies.find((e) => e.roof)?.roof ?? state.round.roof;
  if (perch?.stage !== 'aiming') return null;
  for (const { lane, col } of perch.targets) {
    if (!state.plants[lane][col] || snipeEnd(state.plants[lane], BOARD.columns, col) !== col) continue;
    const ahead = Array.from({ length: BOARD.columns - col - 1 }, (_, i) => col + 1 + i);
    const at = [wallCol, ...ahead].find((c) => c > col && !state.plants[lane][c] && cardPlay(state, 'shield', { lane, col: c }).blocker === null);
    if (at !== undefined) return playCard(state, 'shield', { lane, col: at });
  }
  return null;
}
