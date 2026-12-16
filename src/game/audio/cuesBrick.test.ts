import { describe, expect, it } from 'vitest';
import { BRICK_STEPS } from '../config/audio';
import { BOARD, ENEMIES } from '../config/balance';
import { spawnEnemy, stepCombat, type Bullet, type CombatEvent } from '../core/combat';
import { createMatch, createPlant, type MatchState } from '../core/match';
import { brickSteps, combatCues } from './cues';
import { panAt } from './voices';

const ids = (cues: ReadonlyArray<{ id: string }>) => cues.map((cue) => cue.id);

const seed = (id: number, element: 'fire' | 'ice' | null): Bullet => ({
  id,
  lane: 1,
  x: 3,
  damage: 20,
  effect: element === 'fire' ? { element, burn: { dps: 1, ms: 1000 } } : element === 'ice' ? { element, slow: { amount: 0.5, ms: 1000 } } : null,
});

/** Un Brick en el carril 1 y una disparadora en la columna 0 del mismo carril. */
function column(x = 6): MatchState {
  let state = createMatch();
  state = { ...state, plants: state.plants.map((lane, l) => lane.map((p, c) => (l === 1 && c === 0 ? createPlant() : p))) };
  return spawnEnemy(state, 'brick', 1, x);
}

describe('el Brick suena (T-079)', () => {
  it('la semilla que para su escudo suena a chapa, sea normal, de fuego o de hielo', () => {
    const state = column();
    const id = state.enemies[0].id;
    for (const element of [null, 'fire', 'ice'] as const) {
      const hit: CombatEvent = { type: 'hit', bulletId: 7, enemyId: id, damage: 10, shielded: true, at: { x: 5.5, y: 1.5 } };
      expect(combatCues([hit], { ...state, bullets: [seed(7, element)] })).toEqual([{ id: 'brickBlock', pan: panAt(5.5, BOARD.columns) }]);
    }
  });

  it('en el combate de verdad, cada semilla que le da suena a chapa y ninguna a golpe normal', () => {
    let state = column(4);
    const heard: string[] = [];
    for (let t = 0; t < 3000; t += 50) {
      const step = stepCombat(state, 50);
      heard.push(...ids(combatCues(step.events, state)));
      state = step.state;
    }
    expect(heard).toContain('brickBlock');
    expect(heard).not.toContain('hit');
  });

  it('al caer suena su escudo de bruces, no la caida de siempre; en una explosion, la explosion', () => {
    const state = column();
    const id = state.enemies[0].id;
    const killed: CombatEvent = { type: 'enemyKilled', enemyId: id, kind: 'brick', clone: false, at: { x: 6, y: 1.5 } };
    expect(ids(combatCues([killed], state))).toEqual(['brickFall']);
    const boom: CombatEvent = { type: 'mineExploded', cell: { lane: 1, col: 5 }, element: 'fire', enemyIds: [id] };
    expect(ids(combatCues([boom, killed], state))).toEqual(['fireExplosion']);
  });

  it('pisa una vez por cada una de sus pisadas por casilla, desde donde esta', () => {
    let state = spawnEnemy(createMatch(), 'brick', 2, 8);
    const heard: ReturnType<typeof brickSteps> = [];
    // Anda una casilla entera: 1 / 0,08 = 12,5 s.
    const ms = Math.ceil(1000 / ENEMIES.brick.speed);
    for (let t = 0; t < ms; t += 50) {
      const next = stepCombat(state, 50).state;
      heard.push(...brickSteps(state, next));
      state = next;
    }
    expect(heard.length).toBeGreaterThanOrEqual(BRICK_STEPS.perCell - 1);
    expect(heard.length).toBeLessThanOrEqual(BRICK_STEPS.perCell + 1);
    expect(new Set(heard.map((cue) => cue.id))).toEqual(new Set(['brickStep']));
    expect(heard.at(-1)?.pan).toBeCloseTo(panAt(state.enemies[0].x, BOARD.columns), 1);
  });

  it('parado (mordiendo) no pisa, y las demas tropas tampoco suenan a pisadas', () => {
    const state = spawnEnemy(spawnEnemy(createMatch(), 'copycat', 1, 5), 'brick', 2, 6);
    const biting: MatchState = { ...state, enemies: state.enemies.map((e) => (e.kind === 'brick' ? { ...e, attackMs: 300 } : e)) };
    const moved: MatchState = { ...biting, enemies: biting.enemies.map((e) => ({ ...e, x: e.x - 0.5 })) };
    expect(brickSteps(biting, moved)).toEqual([]);
  });

  it('el que acaba de salir no pisa hasta dar su primer paso', () => {
    const state = spawnEnemy(createMatch(), 'brick', 2, 8);
    expect(brickSteps(createMatch(), state)).toEqual([]);
  });
});
