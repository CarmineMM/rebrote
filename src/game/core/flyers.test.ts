import { describe, expect, it } from 'vitest';
import { BOARD, CROWD, ENEMIES, ENEMY_POWER, LIVES, MINE } from '../config/balance';
import { decodeSave, encodeSave, isMatchState } from '../save';
import type { Cell } from './board';
import { enemyDamage, enemyLevelFactor, enemyMaxHp, enemyReward, isAirborne, isOutOfReach, spawnEnemy, stepCombat, type CombatEvent, type Enemy, type EnemyKind } from './combat';
import { coveredIds, takesCover } from './cover';
import { launchWheel, scatterCaltrops } from './devices';
import { flies, fullLoad, isPayloadList, type Payload } from './flyers';
import { createCrossbow } from './gadgets';
import { createMatch, createMine, createPlant, createWall, type MatchState, type Sown } from './match';
import { overloadCount } from './overload';
import { createShooter, plantMaxHp, type ElementType } from './plants';
import { placeIceWall, relocatePlant, throwGrenade } from './powers';
import { roundScript, stepRound } from './rounds';
import { createSlingshot } from './slingshot';

/** Dropper (T-117; DR-01 a DR-04): volar, soltar sus cargas e irse. */
const LANE = 2;
const STATS = ENEMIES.dropper;
const DAMAGE = STATS.dropDamage * ENEMY_POWER.base;
/** Lo que tarda en cruzar el carril entero, con margen para la ultima carga. */
const CROSSING_MS = ((BOARD.columns + 1) / STATS.speed) * 1000 + STATS.fallMs + 500;

const attacking = (): MatchState => {
  const state = createMatch(0, 0, 'melissa', false, [
    { id: 'grenade', level: 10 },
    { id: 'iceWall', level: 1 },
    { id: 'relocate', level: 1 },
    { id: 'gearWheel', level: 1 },
    { id: 'caltrops', level: 1 },
  ]);
  return { ...state, round: { ...state.round, phase: 'attack', prepMs: 0, elapsedMs: 0, released: 0 } };
};

const plant = (level = 1, element: ElementType | null = null): Sown => createPlant({ ...createShooter(level), element });

const sow = (state: MatchState, things: Readonly<Record<number, Sown | null>>, at = LANE): MatchState => ({
  ...state,
  plants: state.plants.map((lane, l) => (l === at ? lane.map((old, c) => (c in things ? things[c] : old)) : lane)),
});

/** Una Dropper que entra por la derecha sobre `things`. */
const over = (things: Readonly<Record<number, Sown | null>>, x: number = BOARD.columns + 0.4, level = 1): MatchState => spawnEnemy(sow(attacking(), things), 'dropper', LANE, x, undefined, 1, level);

function run(state: MatchState, ms: number, stepMs = 50): { state: MatchState; events: CombatEvent[] } {
  const events: CombatEvent[] = [];
  let current = state;
  for (let t = 0; t < ms; t += stepMs) {
    const step = stepCombat(current, stepMs, () => 0.5);
    current = step.state;
    events.push(...step.events);
  }
  return { state: current, events };
}

const of = <T extends CombatEvent['type']>(events: readonly CombatEvent[], type: T) => events.filter((e): e is Extract<CombatEvent, { type: T }> => e.type === type);
const cellsOf = (events: readonly CombatEvent[]): Cell[] => of(events, 'payloadDropped').map((e) => e.payload.cell);
const hpAt = (state: MatchState, col: number, lane = LANE): number => state.plants[lane][col]?.hp ?? 0;
const dropper = (state: MatchState): Enemy => state.enemies.find((e) => e.kind === 'dropper') as Enemy;
/** Con una carga recien soltada sobre la columna 5. */
const falling = (things: Readonly<Record<number, Sown | null>> = { 5: plant() }): MatchState => {
  const state = run(over(things, 5.6), 200).state;
  expect(state.payloads).toHaveLength(1);
  return state;
};

describe('sus numeros (DR-04)', () => {
  it('son los que eligio Carmine (la carga, de 9 a 15 en T-121)', () => {
    expect(STATS).toMatchObject({ hp: 150, dropDamage: 15, payloads: 3, speed: 0.7, fallMs: 1200, reward: 25 });
    expect(enemyReward({ kind: 'dropper', clone: false })).toBe(25);
    expect(fullLoad('dropper')).toBe(3);
    expect(fullLoad('worm')).toBeNull();
  });

  it('su vida y su carga crecen con el nivel, con la curva de todas', () => {
    for (const level of [2, 5, 10, 13]) {
      expect(enemyMaxHp('dropper', level) / enemyMaxHp('dropper', 1)).toBeCloseTo(enemyLevelFactor(level));
      expect(enemyDamage({ kind: 'dropper', level }) / DAMAGE).toBeCloseTo(enemyLevelFactor(level));
    }
    expect(Math.round(enemyDamage({ kind: 'dropper', level: 10 }))).toBe(548);
  });

  it('una disparadora de 3 canones con la vida llena aguanta una carga hasta el nivel 12; la del 13 la tumba (T-121)', () => {
    const damage = (level: number) => Math.round(enemyDamage({ kind: 'dropper', level }));
    const hp = plantMaxHp({ element: null, cannons: 3, level: 10 });
    expect([damage(12), damage(13), Math.round(hp)]).toEqual([1080, 1625, 1406]);
  });
});

describe('volar no es saltar', () => {
  it('vuelan siempre ella y las copias de Slammer (T-123), y no esta en mitad de un salto', () => {
    expect((Object.keys(ENEMIES) as EnemyKind[]).filter(flies).sort()).toEqual(['dropper', 'slammerCopy']);
    const enemy = dropper(over({}));
    expect([isAirborne(enemy), isOutOfReach(enemy)]).toEqual([false, true]);
    expect([enemy.jump, enemy.hop]).toEqual([null, null]);
  });

  it('las disparadoras y la ballesta no le apuntan; el Tirachinas, si (T-126, en `pods.test.ts`)', () => {
    for (const thing of [plant(20), plant(20, 'fire'), plant(20, 'ice'), createCrossbow()]) {
      const { state, events } = run(over({ 1: thing }, 6), 3000);
      expect([of(events, 'shot'), state.bullets, state.bolts, state.pods].map((list) => list.length)).toEqual([0, 0, 0, 0]);
    }
  });

  it('las semillas y los virotes le pasan por debajo, aunque vayan a otro de su carril', () => {
    for (const shooter of [plant(1, 'fire'), plant(1, 'ice'), createCrossbow()]) {
      const state = spawnEnemy(over({ 0: shooter }, 4), 'worm', LANE, 5, 1e6);
      const { state: after, events } = run(state, 3000);
      const hits = [...of(events, 'hit'), ...of(events, 'boltHit')].map((e) => e.enemyId);
      expect(hits.length).toBeGreaterThan(0);
      expect(hits).not.toContain(dropper(state).id);
      expect(dropper(after)).toMatchObject({ hp: enemyMaxHp('dropper'), burn: null, slow: null });
    }
  });

  it('las minas no la notan, y la granada, la rueda y los abrojos no le hacen nada', () => {
    const mined = run(over({ 4: createMine('fire'), 6: createMine('ice') }), CROSSING_MS);
    expect(of(mined.events, 'mineExploded')).toHaveLength(0);
    expect([hpAt(mined.state, 4), hpAt(mined.state, 6)]).toEqual([MINE.hp, MINE.hp]);

    const cell = { lane: LANE, col: 5 };
    for (const attack of [throwGrenade(over({}, 5.8), cell), launchWheel(over({}, 5.8), LANE), scatterCaltrops(over({}, 5.8), cell).state]) {
      const after = run(attack, 1500).state;
      expect(dropper(after)).toMatchObject({ hp: enemyMaxHp('dropper'), slow: null });
    }
  });

  it('no la paran los muros ni el muro de hielo, que tampoco la empuja', () => {
    const free = run(over({}, 7), 3000).state;
    const walled = run(over({ 6: createWall(), 5: createWall() }, 7), 3000).state;
    expect(dropper(walled).x).toBeCloseTo(dropper(free).x);
    const iced = placeIceWall(over({}, 5.5), { lane: LANE, col: 5 });
    expect(iced.pushed).toEqual([]);
    expect(dropper(run(iced.state, 1000).state).x).toBeCloseTo(5.5 - STATS.speed);
  });

  it('no se cubre tras un Brick ni da cobertura', () => {
    expect(takesCover('dropper')).toBe(false);
    const behind = spawnEnemy(over({}, 6.3), 'brick', LANE, 5.8);
    expect(coveredIds(behind.enemies).size).toBe(0);
    const after = run(behind, 1000).state;
    expect(dropper(after).x).toBeCloseTo(6.3 - STATS.speed);
    expect(coveredIds(spawnEnemy(over({}, 5.8), 'worm', LANE, 6.2).enemies).size).toBe(0);
  });

  it('la sobrecarga no la cuenta: no pisa el cesped. El tope de enemigos, si', () => {
    const state = spawnEnemy(over({}, 5), 'worm', LANE, 6);
    expect(overloadCount(state.enemies)).toBe(1);
    let full = attacking();
    while (full.enemies.length < CROWD.max) full = spawnEnemy(full, 'dropper', 0, 8);
    const [first] = roundScript('melissa', 0).groups;
    const step = stepRound({ ...full, round: { ...full.round, elapsedMs: first.atMs - 1 } }, 2, BOARD.columns + 0.75);
    expect(step.spawned).toEqual([]);
    expect(step.state.round.waiting.length).toBeGreaterThan(0);
  });
});

describe('soltar (DR-01)', () => {
  it('una carga sobre cada cosa que dispara, de derecha a izquierda, y se va con la tercera', () => {
    const { state, events } = run(over({ 1: plant(), 3: createCrossbow(), 6: createSlingshot() }), CROSSING_MS);
    expect(cellsOf(events)).toEqual([6, 3, 1].map((col) => ({ lane: LANE, col })));
    expect(of(events, 'payloadLanded').map((e) => e.hit)).toEqual([true, true, true]);
    expect(of(events, 'flewOff')).toHaveLength(1);
    expect(of(events, 'flewOff')[0].at.x).toBeCloseTo(1.5, 1);
    expect(state.enemies).toHaveLength(0);
  });

  it('como mucho tres, aunque el carril este lleno', () => {
    const { state, events } = run(over({ 0: plant(), 1: plant(), 2: plant(), 3: plant(), 4: plant() }), CROSSING_MS);
    expect(cellsOf(events).map((cell) => cell.col)).toEqual([4, 3, 2]);
    const full = plantMaxHp(createShooter());
    expect([0, 1, 2, 3, 4].map((col) => full - hpAt(state, col))).toEqual([0, 0, DAMAGE, DAMAGE, DAMAGE].map((hurt) => expect.closeTo(hurt)));
  });

  it('nada sobre lo que no dispara: minas, muros y casillas vacias', () => {
    const { state, events } = run(over({ 2: createWall(), 4: createMine('fire'), 6: createMine('ice') }), CROSSING_MS);
    expect(cellsOf(events)).toEqual([]);
    expect(of(events, 'flewOff')).toHaveLength(1);
    expect(state.enemies).toHaveLength(0);
  });

  it('una sola por casilla aunque el paso sea muy corto, y ninguna perdida si es largo', () => {
    for (const stepMs of [4, 16, 100, 1000]) expect(cellsOf(run(over({ 3: plant(), 4: plant() }), CROSSING_MS, stepMs).events)).toHaveLength(2);
  });

  it('quedan las que quedan: la ficha y el dibujo lo leen del estado', () => {
    expect(dropper(over({ 5: plant() })).load).toBe(3);
    expect(dropper(falling()).load).toBe(2);
  });
});

describe('la carga', () => {
  it('cae a los 1,2 s, no antes', () => {
    const state = falling();
    const left = state.payloads[0].ms;
    expect(left).toBeLessThanOrEqual(STATS.fallMs);
    expect(of(run(state, left - 40, 10).events, 'payloadLanded')).toHaveLength(0);
    const { state: after, events } = run(state, left + 20, 10);
    expect(of(events, 'payloadLanded')).toEqual([{ type: 'payloadLanded', payloadId: state.payloads[0].id, cell: { lane: LANE, col: 5 }, hit: true }]);
    expect(hpAt(after, 5)).toBeCloseTo(plantMaxHp(createShooter()) - DAMAGE);
    expect(after.payloads).toEqual([]);
  });

  it('falla si para entonces no hay nada: se recoloca la planta con la sombra encima', () => {
    const state = relocatePlant(falling(), { lane: LANE, col: 5 }, { lane: 0, col: 2 });
    const { state: after, events } = run(state, STATS.fallMs + 100);
    expect(of(events, 'payloadLanded').map((e) => e.hit)).toEqual([false]);
    expect(hpAt(after, 2, 0)).toBeCloseTo(plantMaxHp(createShooter()));
  });

  it('da a otra cosa sembrada si la hay, y una mina rota asi no explota', () => {
    const walled = run(sow(falling(), { 5: createWall() }), STATS.fallMs + 100);
    expect(of(walled.events, 'payloadLanded')[0].hit).toBe(true);
    expect(hpAt(walled.state, 5)).toBeCloseTo((createWall().hp as number) - DAMAGE);
    const mine = { ...createMine('fire'), hp: 1 };
    const mined = run(sow(falling(), { 5: mine }), STATS.fallMs + 100);
    expect(mined.state.plants[LANE][5]).toBeNull();
    expect(of(mined.events, 'mineExploded')).toHaveLength(0);
  });

  it('de dos Dropper a la vez en la misma casilla, caen las dos', () => {
    const state = spawnEnemy(over({ 5: plant() }, 6), 'dropper', LANE, 6);
    const { state: after, events } = run(state, 2500);
    expect(of(events, 'payloadLanded')).toHaveLength(2);
    expect(hpAt(after, 5)).toBeCloseTo(plantMaxHp(createShooter()) - 2 * DAMAGE);
  });

  it('sigue cayendo aunque la derriben', () => {
    const state = falling();
    const { events } = run({ ...state, enemies: [] }, STATS.fallMs + 100);
    expect(of(events, 'payloadLanded')).toHaveLength(1);
  });

  it('nivel 10 sobre tres disparadoras de un canon del nivel 10 (469): 548 a cada una y no queda ninguna (T-121)', () => {
    const { state } = run(over({ 2: plant(10), 4: plant(10), 6: plant(10) }, undefined, 10), CROSSING_MS);
    for (const col of [2, 4, 6]) expect(state.plants[LANE][col], `columna ${col}`).toBeNull();
  });
});

describe('irse', () => {
  it('no quita vidas ni da monedas, tampoco si llega al final con cargas', () => {
    const lanes: ReadonlyArray<Readonly<Record<number, Sown | null>>> = [{}, { 0: plant() }, { 2: plant(), 4: plant(), 6: plant() }];
    for (const things of lanes) {
      const start = over(things);
      const { state, events } = run(start, CROSSING_MS);
      expect(state.enemies).toHaveLength(0);
      expect(state.lives).toBe(LIVES.start);
      expect(state.balance).toBe(start.balance);
      expect(events.map((e) => e.type)).not.toContain('enemyEscaped');
      expect(events.map((e) => e.type)).not.toContain('enemyKilled');
    }
  });

  it('deja de contar: la ronda acaba sin que nadie la derribe', () => {
    const base = over({});
    const alone: MatchState = { ...base, round: { ...base.round, elapsedMs: 1e7, released: roundScript('melissa', 0).groups.length, waiting: [] } };
    expect(stepRound(alone, 16, BOARD.columns + 0.75).state.round.phase).toBe('attack');
    const gone = run(alone, CROSSING_MS).state;
    expect(stepRound(gone, 16, BOARD.columns + 0.75).state.round.phase).not.toBe('attack');
  });
});

describe('la partida guardada (regla 8)', () => {
  it('con una carga en el aire sigue igual, y cae donde tenia que caer', () => {
    const state = falling();
    const back = decodeSave(encodeSave(state, null, 0))?.match as MatchState;
    expect(back).toEqual(state);
    expect(run(back, 2000)).toEqual(run(state, 2000));
  });

  it('una carga o una cuenta que no puede ser se descarta', () => {
    const state = falling();
    const [payload] = state.payloads;
    expect(isPayloadList([])).toBe(true);
    const bad: unknown[] = [null, {}, { ...payload, ms: 0 }, { ...payload, damage: Number.NaN }, { ...payload, cell: { lane: 9, col: 0 } }, { ...payload, id: 'a' }];
    for (const one of bad) expect(isPayloadList([one as Payload])).toBe(false);
    const loaded = (load: number | null): MatchState => ({ ...state, enemies: state.enemies.map((e) => ({ ...e, load })) });
    expect([1, 2, 3].every((load) => isMatchState(loaded(load)))).toBe(true);
    expect([0, 4, 1.5, null].some((load) => isMatchState(loaded(load)))).toBe(false);
  });
});
