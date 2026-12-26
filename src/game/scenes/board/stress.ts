/**
 * La prueba de rendimiento en desarrollo (tecla H, T-002), sin Phaser: siembra gratis las primeras columnas y suelta muchos
 * gusanos con mucha vida (`STRESS`). Devuelve la partida nueva y lo que salio, para que la escena le ponga sus vistas.
 * Separada de `BoardScene.ts` en T-080.
 */
import { BOARD, ENEMIES } from '../../config/balance';
import type { Cell } from '../../core/board';
import { spawnEnemy, type Enemy } from '../../core/combat';
import { cardCost, earn, playCard, sownAt, type MatchState } from '../../core/match';
import { STRESS } from './look';

export function stressMatch(match: MatchState): { readonly match: MatchState; readonly sown: Cell[]; readonly spawned: Enemy[] } {
  let state = match;
  const sown: Cell[] = [];
  for (let lane = 0; lane < BOARD.lanes; lane++) {
    for (let col = 0; col < STRESS.plantColumns; col++) {
      const cell = { lane, col };
      if (sownAt(state, cell)) continue;
      state = playCard(earn(state, cardCost('shooter', state.upgrades)), 'shooter', cell);
      sown.push(cell);
    }
  }
  const spawned: Enemy[] = [];
  for (let i = 0; i < STRESS.enemies; i++) {
    const lane = i % BOARD.lanes;
    const x = STRESS.fromX + Math.floor(i / BOARD.lanes) * STRESS.gap;
    state = spawnEnemy(state, 'worm', lane, x, ENEMIES.worm.hp * STRESS.hpFactor);
    spawned.push(state.enemies[state.enemies.length - 1]);
  }
  return { match: state, sown, spawned };
}
