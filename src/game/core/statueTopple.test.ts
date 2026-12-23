import { describe, expect, it } from 'vitest';
import { BOARD, BOSS_FREE_COLUMNS, ENEMIES, MICHELANGELO, OUTBREAKS } from '../config/balance';
import { spawnEnemy, stepCombat, type Enemy } from './combat';
import { createMatch, createPlant, type MatchState } from './match';
import { roundCount } from './outbreaks';
import { createRound, roundScript, stepRound } from './rounds';
import { findStatue, hasStatue, landStatue } from './statue';
import { cutRound, pendingKinds, toppleEndsRound, toppleReward } from './statueTopple';

/**
 * Tumbar la estatua de Michelangelo (T-061; MT-01 a MT-05, decididas por Carmine el 13 dic 2026): vaciarla dormida antes de la
 * ronda final acaba la ronda y paga lo que faltaba por salir con un 30 % mas. Y la regla de los jefes que avanzan por el
 * tablero: al empezar su pelea dejan libres al menos las tres primeras columnas.
 */

const ID = 'michelangelo' as const;
const HOLE_X = BOARD.columns + 0.75;
const LAST_ROUND = roundCount(ID) - 1;
const FIRST = () => 0;

/** El ataque de la ronda `index` del brote 5, con la estatua dormida en el carril 2, columna 4, y los grupos hasta `released` fuera. */
function attacking(index: number, released: number): MatchState {
  const landed = landStatue(createMatch(0, index, ID), { lane: 2, col: 4 }).state;
  return { ...landed, round: { ...landed.round, phase: 'attack', elapsedMs: 60_000, released } };
}

/** Le deja 1 de vida a la estatua y le manda una bala que la vacia en el siguiente paso. */
function aboutToEmpty(state: MatchState): MatchState {
  const enemies = state.enemies.map((e) => (e.statue ? { ...e, hp: 1 } : e));
  return { ...state, enemies, bullets: [{ id: 99, lane: 2, x: 3.9, damage: 50, effect: null }] };
}

const statueOf = (state: MatchState): Enemy => findStatue(state) as Enemy;

describe('cuando la tumba (MT-02)', () => {
  it('durante el ataque de las rondas de antes de la final', () => {
    for (let index = 0; index < LAST_ROUND; index++) expect(toppleEndsRound(attacking(index, 0)), `ronda ${index + 1}`).toBe(true);
  });

  it('en la ronda final no, ni en la preparacion', () => {
    expect(toppleEndsRound(attacking(LAST_ROUND, 0))).toBe(false);
    const prep = landStatue(createMatch(0, 1, ID), { lane: 2, col: 4 }).state;
    expect(prep.round.phase).toBe('prep');
    expect(toppleEndsRound(prep)).toBe(false);
  });
});

describe('lo que paga (MT-01)', () => {
  it('lo que faltaba por salir: lo que espera fuera y los grupos del guion que no salieron, uno por carril', () => {
    const base = attacking(1, 10);
    const state = { ...base, round: { ...base.round, waiting: [{ kind: 'minstrel' as const, lane: 2, level: 5, haste: 1, door: false }] } };
    const kinds = pendingKinds(state);
    // Ronda 2: faltan los Copycat de los cinco carriles, dos Lurker acorazados y tres Lurker.
    expect(kinds).toEqual(['minstrel', 'copycat', 'copycat', 'copycat', 'copycat', 'copycat', 'lurkerArmored', 'lurkerArmored', 'lurker', 'lurker', 'lurker']);
    const pending = ENEMIES.minstrel.reward + 5 * ENEMIES.copycat.reward + 2 * ENEMIES.lurkerArmored.reward + 3 * ENEMIES.lurker.reward;
    expect(pending).toBe(195);
    // Con un 30 % mas, redondeado hacia arriba: 253,5 pasa a 254.
    expect(MICHELANGELO.sleep.toppleBonusPercent).toBe(30);
    expect(toppleReward(state)).toBe(254);
  });

  it('si ya salio todo, nada', () => {
    const groups = roundScript(ID, 2).groups.length;
    expect(pendingKinds(attacking(2, groups))).toEqual([]);
    expect(toppleReward(attacking(2, groups))).toBe(0);
  });

  it('la ronda cortada ya no saca nada mas', () => {
    const state = attacking(1, 3);
    expect(cutRound(state)).toEqual({ ...state.round, released: roundScript(ID, 1).groups.length, waiting: [] });
  });
});

describe('tumbarla acaba la ronda (MT-01 y MT-03)', () => {
  /** Ronda 2 con un Copycat y un Lurker en el tablero, una disparadora sembrada y la estatua a punto de vaciarse. */
  function scene(): MatchState {
    let state = attacking(1, 10);
    state = { ...state, plants: state.plants.map((lane, l) => (l === 4 ? lane.map((sown, c) => (c === 0 ? createPlant() : sown)) : lane)) };
    state = spawnEnemy(state, 'copycat', 0, 6, undefined, 1, 4);
    state = spawnEnemy(state, 'lurker', 3, 7, undefined, 1, 4);
    return aboutToEmpty(state);
  }

  it('vuelve llena, crece por la disparadora y paga lo que faltaba por salir con el extra', () => {
    const before = scene();
    const { state, events } = stepCombat(before, 50);
    const statue = statueOf(state);
    const maxHp = 4400 * (1 + MICHELANGELO.sleep.growthPerPlant);
    expect(statue.hp).toBeCloseTo(maxHp, 6);
    expect(statue.statue).toEqual({ awake: false, maxHp: expect.closeTo(maxHp, 6), refills: 1, flight: null });
    expect(events).toContainEqual({ type: 'statueRefilled', enemyId: statue.id, maxHp: expect.closeTo(maxHp, 6), reward: toppleReward(before), toppled: true, at: { x: 4.5, y: 2.5 } });
  });

  it('los del tablero caen con su moneda de siempre (el evento de caer), sin dejar copia', () => {
    const before = scene();
    const { state, events } = stepCombat(before, 50);
    const troops = before.enemies.filter((e) => !e.statue).map((e) => e.id);
    const killed = events.filter((event) => event.type === 'enemyKilled').map((event) => event.enemyId);
    expect(killed.sort()).toEqual(troops.sort());
    expect(events.some((event) => event.type === 'cloned')).toBe(false);
    expect(state.enemies).toEqual([statueOf(state)]);
  });

  it('lo que faltaba ya no sale y, en el siguiente paso, la ronda queda superada y empieza la preparacion de la siguiente', () => {
    const { state } = stepCombat(scene(), 50);
    expect(state.round).toMatchObject({ phase: 'attack', released: roundScript(ID, 1).groups.length, waiting: [] });
    const next = stepRound(state, 50, HOLE_X, FIRST);
    expect(next.events.map((event) => event.type)).toEqual(['roundCleared', 'roundStarted']);
    expect(next.spawned).toEqual([]);
    expect(next.state.round).toMatchObject({ index: 2, phase: 'prep' });
    expect(findStatue(next.state)).toEqual(statueOf(state));
  });

  it('en la ronda final (MT-02), como siempre: vuelve llena, suelta su moneda y la ronda sigue', () => {
    let before = spawnEnemy(attacking(LAST_ROUND, 3), 'copycat', 0, 6, undefined, 1, 4);
    before = aboutToEmpty(before);
    const { state, events } = stepCombat(before, 50);
    const statue = statueOf(state);
    expect(events).toContainEqual(expect.objectContaining({ type: 'statueRefilled', enemyId: statue.id, reward: MICHELANGELO.sleep.reward, toppled: false }));
    expect(events.some((event) => event.type === 'enemyKilled')).toBe(false);
    expect(state.round).toEqual(before.round);
    expect(state.enemies).toHaveLength(2);
  });

  it('en la preparacion (una quemadura que la vacia), tampoco la tumba', () => {
    const prep = landStatue(createMatch(0, 1, ID), { lane: 2, col: 4 }).state;
    const burning = { ...prep, enemies: prep.enemies.map((e) => ({ ...e, hp: 1, burn: { dps: 100, ms: 1000 } })) };
    const { state, events } = stepCombat(burning, 50);
    expect(events).toContainEqual(expect.objectContaining({ type: 'statueRefilled', reward: MICHELANGELO.sleep.reward, toppled: false }));
    expect(state.round).toEqual(prep.round);
  });
});

describe('regla de los jefes que avanzan por el tablero (MT-04 y MT-05)', () => {
  it('Michelangelo aparece en la columna mas alejada de la salida', () => {
    expect(MICHELANGELO.startColumn).toBe(BOARD.columns - 1);
  });

  it(`al empezar la ronda de su pelea deja libres al menos las ${BOSS_FREE_COLUMNS} primeras columnas`, () => {
    // Todos los que esperan en el tablero: Michelangelo y Melissa (T-065), con su avance de cada dos rondas.
    const statues = OUTBREAKS.map((outbreak) => outbreak.id).filter(hasStatue);
    expect(statues).toEqual(expect.arrayContaining([ID, 'melissa']));
    for (const id of statues) {
      let state = createMatch(0, 0, id);
      for (let index = 0; index < roundCount(id); index++) {
        state = { ...state, round: createRound(id, index) };
        state = stepRound(state, state.round.prepMs, HOLE_X, () => 0.5).state;
      }
      expect(Math.floor(statueOf(state).x), id).toBeGreaterThanOrEqual(BOSS_FREE_COLUMNS);
    }
  });
});
