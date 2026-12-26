import { describe, expect, it } from 'vitest';
import { spawnEnemy, stepCombat, type CombatEvent, type EnemyKind } from '../core/combat';
import { createMatch, createPlant, createWall, type MatchState, type Sown } from '../core/match';
import { createShooter } from '../core/plants';
import { BOARD } from '../config/balance';
import { combatCues } from './cues';
import { panAt } from './voices';

/** Las tropas de la ciudad suenan a su objeto (T-098, CT-02, Carmine, 23 dic 2026). */
const LANE = 1;

const board = (kind: EnemyKind, x: number, sown: Sown, hp?: number): MatchState => {
  const state = createMatch();
  return spawnEnemy({ ...state, plants: state.plants.map((lane, l) => (l === LANE ? lane.map((old, c) => (c === 2 ? sown : old)) : lane)) }, kind, LANE, x, hp);
};

/** Lo que se oye en `ms` de combate de verdad. */
function heard(start: MatchState, ms: number): Set<string> {
  let state = start;
  const ids = new Set<string>();
  for (let t = 0; t < ms; t += 50) {
    const step = stepCombat(state, 50, () => 0.5);
    for (const cue of combatCues(step.events, state)) ids.add(cue.id);
    state = step.state;
  }
  return ids;
}

const plant = { ...createPlant(createShooter(1)), hp: 1e6 };

describe('las tropas de la ciudad suenan (T-098)', () => {
  it('Capper: muerde y cae con su chapa; la semilla le suena como a un gusano', () => {
    const ids = heard(board('capper', 3.2, plant, 200), 20_000);
    expect([...ids].sort()).toEqual(['capperBite', 'capperFall', 'hit', 'shot']);
  });

  it('Lid: muerde grave, la semilla normal le suena a hierro y cae con su tapa', () => {
    const ids = heard(board('lid', 3.2, plant, 200), 20_000);
    expect([...ids].sort()).toEqual(['lidBite', 'lidFall', 'lidHit', 'shot']);
  });

  it('Lid: una semilla de fuego o de hielo le suena a su elemento, como a un acorazado', () => {
    for (const [element, id] of [['fire', 'hitFire'], ['ice', 'hitIce']] as const) {
      const ids = heard(board('lid', 5, { ...createPlant({ ...createShooter(1), element }), hp: 1e6 }), 3000);
      expect(ids.has(id), element).toBe(true);
      expect(ids.has('lidHit'), element).toBe(false);
    }
  });

  it('Sprayer: dispara, salpica y cae con su surtidor', () => {
    const ids = heard(board('sprayer', 4.8, plant, 200), 20_000);
    expect([...ids].sort()).toEqual(['hit', 'shot', 'sprayerFall', 'sprayerHit', 'sprayerShot']);
  });

  it('contra un muro suena la madera, como con las demas', () => {
    const wall = { ...createWall(), hp: 1e6 };
    expect([...heard(board('capper', 3.2, wall), 4000)]).toEqual(['wallHit']);
    expect([...heard(board('sprayer', 4.8, wall), 6000)].sort()).toEqual(['sprayerShot', 'wallHit']);
  });

  it('las de una explosion no suenan aparte, y las viejas siguen como siempre', () => {
    const state = board('lid', 6, plant);
    const id = state.enemies[0].id;
    const killed: CombatEvent = { type: 'enemyKilled', enemyId: id, kind: 'lid', clone: false, at: { x: 6, y: 1.5 } };
    const boom: CombatEvent = { type: 'mineExploded', cell: { lane: LANE, col: 5 }, element: 'fire', enemyIds: [id] };
    expect(combatCues([boom, killed], state).map((cue) => cue.id)).toEqual(['fireExplosion']);
    expect([...heard(board('armored', 3.2, plant, 200), 20_000)].sort()).toEqual(['bite', 'enemyKilled', 'hitArmor', 'shot']);
    expect([...heard(board('spitter', 4.8, plant, 200), 20_000)].sort()).toEqual(['enemyKilled', 'hit', 'shot', 'spit', 'spitHit']);
  });

  it('Spotter: sube mientras apunta, dispara, da y cae con su farola (T-108)', () => {
    const ids = heard(board('spotter', 7, plant, 200), 20_000);
    expect([...ids].sort()).toEqual(['hit', 'shot', 'spotterAim', 'spotterFall', 'spotterHit', 'spotterShot']);
  });

  it('Spotter: el aviso suena al empezar, y el disparo, a los 2 s; en un muro suena la madera', () => {
    const start = board('spotter', 7, { ...createWall(), hp: 1e6 });
    expect([...heard(start, 1900)]).toEqual(['spotterAim']);
    expect([...heard(start, 2100)].sort()).toEqual(['spotterAim', 'spotterShot', 'wallHit']);
  });

  it('Spotter: si falla, solo se oye el disparo, desde donde esta', () => {
    const state = board('spotter', 7, plant);
    const miss: CombatEvent = { type: 'sniped', enemyId: state.enemies[0].id, target: { lane: LANE, col: 0 }, cell: { lane: LANE, col: 0 }, hit: false, blocked: false };
    expect(combatCues([miss], state)).toEqual([{ id: 'spotterShot', pan: expect.closeTo(panAt(7, BOARD.columns)) }]);
  });
});
