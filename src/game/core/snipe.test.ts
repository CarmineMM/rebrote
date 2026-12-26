import { describe, expect, it } from 'vitest';
import { CROSSBOW, ENEMIES, ENEMY_POWER, ICE, MINE } from '../config/balance';
import { decodeSave, encodeSave } from '../save';
import { enemyDamage, enemyLevelFactor, enemyMaxHp, enemyReward, isHidden, leavesClone, onLawn, spawnEnemy, stepCombat, type CombatEvent, type Enemy } from './combat';
import { shieldsSeeds, takesCover } from './cover';
import { launchWheel, scatterCaltrops } from './devices';
import { createCrossbow } from './gadgets';
import { createMatch, createMine, createPlant, createWall, type MatchState, type Sown } from './match';
import { createShooter, type ElementType } from './plants';
import { placeIceWall, throwGrenade } from './powers';
import { aimProgress, firePower, snipeEnd, snipeTarget } from './snipe';

/** Spotter (T-108; SP-01 y SP-02, Carmine, 26 dic 2026): a quien apunta, quien lo para y su ritmo. */
const LANE = 2;
const STATS = ENEMIES.spotter;
const DAMAGE = STATS.shotDamage * ENEMY_POWER.base;

const attacking = (upgrades = {}): MatchState => {
  const state = createMatch(0, 0, 'melissa', false, [
    { id: 'grenade', level: 1 },
    { id: 'iceWall', level: 1 },
    { id: 'gearWheel', level: 1 },
    { id: 'caltrops', level: 1 },
  ]);
  return { ...state, upgrades, round: { ...state.round, phase: 'attack', prepMs: 0, elapsedMs: 0, released: 0 } };
};

const plant = (level = 1, element: ElementType | null = null, hp?: number): Sown => {
  const sown = createPlant({ ...createShooter(level), element });
  return hp === undefined ? sown : { ...sown, hp };
};

/** Lo sembrado en su carril, por columna. */
const sow = (state: MatchState, things: Readonly<Record<number, Sown | null>>): MatchState => ({
  ...state,
  plants: state.plants.map((lane, l) => (l === LANE ? lane.map((old, c) => (c in things ? things[c] : old)) : lane)),
});

const laneOf = (things: Readonly<Record<number, Sown | null>>): ReadonlyArray<Sown | null> => sow(attacking(), things).plants[LANE];

/** Spotter en `x`, con vida de sobra para que no caiga, ante `things`. */
const facing = (things: Readonly<Record<number, Sown | null>>, x = 8, hp = 1e6): MatchState => spawnEnemy(sow(attacking(), things), 'spotter', LANE, x, hp);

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
const spotter = (state: MatchState): Enemy => state.enemies[0];
const hpAt = (state: MatchState, col: number): number => state.plants[LANE][col]?.hp ?? 0;

describe('sus numeros (SP-02)', () => {
  it('son los que eligio Carmine', () => {
    expect(STATS).toMatchObject({ hp: 620, shotDamage: 130, speed: 0.25, reward: 25, range: 5.6, aimMs: 2000, shotIntervalMs: 5500 });
    expect(enemyDamage({ kind: 'spotter', level: 1 })).toBeCloseTo(143);
    expect(enemyReward({ kind: 'spotter', clone: false })).toBe(25);
  });

  it('sube de nivel con la curva de todas', () => {
    for (const level of [2, 3, 5, 10]) {
      expect(enemyMaxHp('spotter', level) / enemyMaxHp('spotter', 1)).toBeCloseTo(enemyLevelFactor(level));
      expect(enemyDamage({ kind: 'spotter', level }) / enemyDamage({ kind: 'spotter', level: 1 })).toBeCloseTo(enemyLevelFactor(level));
    }
  });

  it('no se oculta, no deja copia ni lleva escudo, y se pone a cubierto', () => {
    const [enemy] = facing({}).enemies;
    expect([isHidden(enemy), leavesClone(enemy), shieldsSeeds('spotter'), takesCover('spotter')]).toEqual([false, false, false, true]);
  });
});

describe('a quien apunta (SP-01)', () => {
  it('a la que mas dano hace por segundo, aunque tenga otra delante', () => {
    expect(snipeTarget(laneOf({ 1: plant(6), 3: plant(1) }), 8, {})).toBe(1);
  });

  it('cuentan los canones y el nivel', () => {
    const three: Sown = createPlant({ ...createShooter(1), cannons: 3 });
    expect(snipeTarget(laneOf({ 0: three, 4: plant(1) }), 8, {})).toBe(0);
  });

  it('si empatan, a la mas adelantada', () => {
    expect(snipeTarget(laneOf({ 0: plant(4), 2: plant(4), 3: plant(4) }), 8, {})).toBe(3);
  });

  it('la ballesta cuenta, con las mejoras del Taller', () => {
    expect(firePower(createCrossbow(), {})).toBeCloseTo((CROSSBOW.damage * 1000) / CROSSBOW.fireIntervalMs);
    expect(firePower(createCrossbow(), { bolt: 5, cord: 5 })).toBeGreaterThan(firePower(createCrossbow(), {}));
    // La misma disparadora vale mas que la ballesta sin mejorar y menos que con todas.
    const level = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].find((l) => firePower(plant(l), {}) > firePower(createCrossbow(), {})) as number;
    const lane = laneOf({ 1: createCrossbow(), 3: plant(level) });
    expect(firePower(plant(level), {})).toBeLessThan(firePower(createCrossbow(), { bolt: 5, cord: 5 }));
    expect(snipeTarget(lane, 8, {})).toBe(3);
    expect(snipeTarget(lane, 8, { bolt: 5, cord: 5 })).toBe(1);
  });

  it('un impulso pasajero no cambia el blanco', () => {
    const boosted: Sown = { ...createPlant(createShooter(3)), boost: { fireRate: 2, damage: 1, ms: 5000 } };
    expect(firePower(boosted, {})).toBe(firePower(plant(3), {}));
  });

  it('si nada dispara, a lo primero sembrado; si no hay nada delante, a nada', () => {
    expect(snipeTarget(laneOf({ 1: createMine('fire'), 4: createWall() }), 8, {})).toBe(4);
    expect(snipeTarget(laneOf({}), 8, {})).toBeNull();
    expect(snipeTarget(laneOf({ 6: plant(3) }), 5, {})).toBeNull();
  });
});

describe('quien para el disparo', () => {
  it('el primer escudo: el muro, el bloque del muro de hielo o la disparadora con escudo', () => {
    const iced = placeIceWall(attacking(), { lane: LANE, col: 5 }).state.plants[LANE];
    const target = plant(6);
    expect(snipeEnd(laneOf({ 1: target, 5: createWall() }), 8, 1)).toBe(5);
    expect(snipeEnd(laneOf({ 1: target, 4: plant(1, 'shield') }), 8, 1)).toBe(4);
    expect(snipeEnd(iced.map((sown, col) => (col === 1 ? target : sown)), 8, 1)).toBe(5);
    expect(snipeEnd(laneOf({ 1: target, 3: createWall(), 6: createWall() }), 8, 1)).toBe(6);
  });

  it('lo demas no: ni plantas, ni minas, ni ballestas, ni un escudo detras del blanco o de el', () => {
    expect(snipeEnd(laneOf({ 1: plant(6), 3: plant(1, 'fire'), 4: createMine('ice'), 5: createCrossbow() }), 8, 1)).toBe(1);
    expect(snipeEnd(laneOf({ 0: createWall(), 1: plant(6) }), 8, 1)).toBe(1);
    expect(snipeEnd(laneOf({ 1: plant(6), 7: createWall() }), 6, 1)).toBe(1);
  });
});

describe('su ritmo', () => {
  it('se para en cuanto pisa el cesped si tiene algo a su distancia: con un muro en la columna 5, casi en el borde', () => {
    const { state } = run(facing({ 5: createWall() }, 10), 3500);
    expect(onLawn(spotter(state))).toBe(true);
    expect(spotter(state).x).toBeGreaterThan(9.3);
    expect(spotter(state).aim).not.toBeNull();
  });

  it('sin nada a su distancia sigue andando, y se para a 5,6 casillas de lo primero sembrado', () => {
    const { state } = run(facing({ 1: plant(1, null, 1e6) }, 9), 12_000);
    expect(spotter(state).x).toBeCloseTo(1.5 + STATS.range, 1);
    expect(spotter(run(facing({}, 9), 1000).state).x).toBeCloseTo(9 - STATS.speed);
  });

  it('apunta en cuanto se para, dispara a los 2 s y repite cada 5,5 s', () => {
    const { events, state } = run(facing({ 4: createWall() }), 2000);
    expect(of(events, 'aimed')).toEqual([{ type: 'aimed', enemyId: 1, target: { lane: LANE, col: 4 }, aimMs: STATS.aimMs }]);
    expect(of(events, 'sniped')).toHaveLength(1);
    expect(spotter(state).aim).toBeNull();
    // Vuelve a elegir blanco en el primer paso en que le quedan 2 s.
    expect(of(run(state, STATS.shotIntervalMs - STATS.aimMs).events, 'aimed')).toHaveLength(0);
    expect(of(run(state, STATS.shotIntervalMs - STATS.aimMs + 50).events, 'aimed')).toHaveLength(1);
    expect(of(run(state, STATS.shotIntervalMs - 50).events, 'sniped')).toHaveLength(0);
    expect(of(run(state, STATS.shotIntervalMs).events, 'sniped')).toHaveLength(1);
  });

  it('no dispara antes de tiempo, y lo que lleva apuntado va de 0 a 1', () => {
    const half = run(facing({ 4: createWall() }), 1000).state;
    expect(aimProgress(spotter(half), STATS.aimMs)).toBeCloseTo(0.5);
    expect(of(run(facing({ 4: createWall() }), 1950).events, 'sniped')).toHaveLength(0);
    expect(aimProgress(spotter(facing({})), STATS.aimMs)).toBe(0);
  });

  it('el hielo le alarga lo que tarda en apuntar, como a las demas sus ataques', () => {
    const start = facing({ 4: createWall() });
    const slowed = { ...start, enemies: start.enemies.map((e) => ({ ...e, slow: { amount: 0.5, ms: 60_000 } })) };
    expect(ICE.slowsAttacks).toBe(true);
    expect(of(run(slowed, 3950).events, 'sniped')).toHaveLength(0);
    expect(of(run(slowed, 4000).events, 'sniped')).toHaveLength(1);
  });

  it('detras de un Brick se queda a cubierto', () => {
    const behind = spawnEnemy(spawnEnemy(sow(attacking(), {}), 'brick', LANE, 7, 1e6), 'spotter', LANE, 8.2, 1e6);
    const { state } = run(behind, 10_000);
    const [brick, follower] = state.enemies;
    expect(follower.x).toBeGreaterThan(brick.x);
  });
});

describe('su disparo', () => {
  it('pasa por encima de lo que haya en medio y da solo al blanco', () => {
    const start = facing({ 1: plant(6), 3: plant(1), 4: createMine('fire') }, 6.5);
    const { state, events } = run(start, 2000);
    expect(of(events, 'sniped')).toEqual([{ type: 'sniped', enemyId: 1, target: { lane: LANE, col: 1 }, cell: { lane: LANE, col: 1 }, hit: true, blocked: false }]);
    expect(hpAt(start, 1) - hpAt(state, 1)).toBeCloseTo(DAMAGE);
    expect([hpAt(state, 3), hpAt(state, 4)]).toEqual([hpAt(start, 3), hpAt(start, 4)]);
  });

  it('con un muro en la 5, el muro pierde 143 y las plantas, nada', () => {
    const start = facing({ 1: plant(6), 3: plant(1), 5: createWall() }, 8);
    const { state, events } = run(start, 2000);
    expect(of(events, 'sniped')[0]).toMatchObject({ target: { col: 1 }, cell: { col: 5 }, hit: true, blocked: true });
    expect(hpAt(start, 5) - hpAt(state, 5)).toBeCloseTo(143);
    expect([hpAt(state, 1), hpAt(state, 3)]).toEqual([hpAt(start, 1), hpAt(start, 3)]);
  });

  it('un muro sembrado mientras apunta lo para', () => {
    const start = facing({ 3: plant(6) }, 7);
    const walled = sow(run(start, 1500).state, { 5: createWall() });
    const { state, events } = run(walled, 500);
    expect(of(events, 'sniped')[0]).toMatchObject({ target: { col: 3 }, cell: { col: 5 }, blocked: true });
    expect(hpAt(state, 3)).toBe(hpAt(start, 3));
  });

  it('va a la casilla, no a la planta: si se recoloca o se fusiona en otra, falla', () => {
    const aimed = run(facing({ 3: plant(6) }, 7), 1500).state;
    const moved = sow(aimed, { 3: null, 1: aimed.plants[LANE][3] });
    const { state, events } = run(moved, 500);
    expect(spotter(moved).aim).toEqual({ lane: LANE, col: 3 });
    expect(of(events, 'sniped')[0]).toMatchObject({ target: { col: 3 }, cell: { col: 3 }, hit: false, blocked: false });
    expect(hpAt(state, 1)).toBe(hpAt(moved, 1));
  });

  it('lo que apunta lo dispara aunque el carril se quede vacio, y luego avanza', () => {
    const emptied = sow(run(facing({ 3: plant(6) }, 7), 1500).state, { 3: null });
    const fired = run(emptied, 500);
    expect(of(fired.events, 'sniped')).toHaveLength(1);
    const after = run(fired.state, 1000).state;
    expect(spotter(after).attackMs).toBeNull();
    expect(spotter(after).x).toBeCloseTo(7 - STATS.speed);
  });

  it('destruye una mina y no explota', () => {
    const { state, events } = run(facing({ 4: { ...createMine('fire'), hp: 1 } }), 2000 + MINE.countdownMs);
    expect(of(events, 'plantDestroyed')).toEqual([{ type: 'plantDestroyed', cell: { lane: LANE, col: 4 } }]);
    expect(of(events, 'mineExploded')).toHaveLength(0);
    expect(state.plants[LANE][4]).toBeNull();
  });

  it('si cae mientras apunta, no dispara', () => {
    const aimed = run(facing({ 4: createWall() }), 1900).state;
    const dying = { ...aimed, enemies: aimed.enemies.map((e) => ({ ...e, hp: 0.001, burn: { dps: 100, ms: 1000 } })) };
    const { state, events } = run(dying, 1000);
    expect(of(events, 'enemyKilled')).toHaveLength(1);
    expect(of(events, 'sniped')).toHaveLength(0);
    expect(state.enemies).toHaveLength(0);
  });

  it('un jefe dormido en medio no lo para: no es un escudo del jugador', () => {
    const start = spawnEnemy(facing({ 1: plant(6) }, 6.5), 'michelangelo', LANE, 4.5, 1e6);
    const { events } = run(start, 2000);
    expect(of(events, 'sniped')[0]).toMatchObject({ cell: { col: 1 }, hit: true, blocked: false });
  });

  it('un paso largo no se salta la regla: apunta y dispara a lo mismo', () => {
    const start = facing({ 1: plant(6), 5: createWall() }, 8);
    const [fine, coarse] = [run(start, 8000, 10).state, run(start, 8000, 50).state];
    expect(hpAt(coarse, 5)).toBeCloseTo(hpAt(fine, 5));
  });
});

describe('lo que ya existe le hace efecto', () => {
  const lost = (state: MatchState): number => 1e6 - spotter(state).hp;
  /** Una planta que dispara y aguanta, a su distancia. */
  const sturdy = (element: ElementType | null): MatchState => facing({ 1: plant(3, element, 1e9) }, 7);

  it('las semillas, el fuego, el hielo y la ballesta', () => {
    expect(lost(run(sturdy(null), 4000).state)).toBeGreaterThan(0);
    expect(spotter(run(sturdy('fire'), 4000).state).burn).not.toBeNull();
    expect(spotter(run(sturdy('ice'), 4000).state).slow).not.toBeNull();
    expect(of(run(facing({ 1: { ...createCrossbow(), hp: 1e9 } }, 7), 4000).events, 'boltHit').length).toBeGreaterThan(0);
  });

  it('las minas, la granada, la rueda dentada y los abrojos', () => {
    const mined = run(facing({ 5: { ...createMine('fire'), hp: 1e9, fuseMs: 400 } }, 6), 1000);
    expect(of(mined.events, 'mineExploded')[0].enemyIds).toEqual([1]);
    expect(lost(run(throwGrenade(facing({}, 5.5), { lane: LANE, col: 5 }), 4000).state)).toBeGreaterThan(0);
    expect(of(run(launchWheel(facing({}, 6), LANE), 4000).events, 'wheelHit').length).toBeGreaterThan(0);
    expect(of(run(scatterCaltrops(facing({}, 6.4), { lane: LANE, col: 5 }).state, 6000).events, 'caltropsStepped').length).toBeGreaterThan(0);
  });

  it('el muro de hielo: le dispara a el', () => {
    const { events } = run(placeIceWall(facing({}, 8), { lane: LANE, col: 5 }).state, 2100);
    expect(of(events, 'sniped')[0]).toMatchObject({ cell: { lane: LANE, col: 5 }, hit: true });
  });
});

describe('la partida guardada', () => {
  it('a mitad de apuntar sigue donde estaba: a la misma casilla y con el mismo tiempo', () => {
    const aimed = run(facing({ 3: plant(6), 1: plant(1) }, 7), 1200).state;
    const loaded = decodeSave(encodeSave(aimed, null, 0))?.match as MatchState;
    expect(spotter(loaded).aim).toEqual({ lane: LANE, col: 3 });
    expect(spotter(loaded).attackMs).toBeCloseTo(800);
    expect(run(loaded, 800).events).toEqual(run(aimed, 800).events);
  });

  it('un blanco fuera del tablero no se entiende', () => {
    const aimed = run(facing({ 3: plant(6) }, 7), 1200).state;
    const broken = { ...aimed, enemies: aimed.enemies.map((e) => ({ ...e, aim: { lane: LANE, col: 99 } })) };
    expect(decodeSave(encodeSave(broken as MatchState, null, 0))).toBeNull();
  });
});
