import { describe, expect, it } from 'vitest';
import { ANTIAIR, BOARD, CALTROPS, CROWD, ENEMIES, FIRECRACKER, OUTBREAKS, SLAMMER, UMBRELLA } from '../config/balance';
import { decodeSave, encodeSave } from '../save';
import { antiairTarget, createAntiair } from './antiair';
import type { Cell } from './board';
import { enemyFront, enemyHalfLength, enemyMaxHp, hasTarget, isBoss, isEnraged, isOutOfReach, newEnemy, onLawn, stepCombat, type CombatEvent, type Enemy } from './combat';
import { launchWheel, scatterCaltrops } from './devices';
import { diveOf, divePoint, dives, groundX, isDive, isDown, orbit, pickDive, slammerPass, type Dive } from './diveFight';
import { lightFirecracker } from './firecracker';
import { isAloft } from './flyers';
import { createCrossbow } from './gadgets';
import { createMatch, createMine, createPlant, createWall, sownAt, type MatchState, type Sown } from './match';
import { mountOf, withUmbrella } from './mounts';
import { createShooter, type ElementType } from './plants';
import { placeIceWall, relocatePlant, throwGrenade } from './powers';
import { createRound, isBossPreparing, stepRound } from './rounds';
import { sownMaxHp } from './sownHp';

/** La pelea de Slammer (T-123; SM-08, SM-12 y SM-13, cerradas por Carmine el 28 dic 2026 y el 1 ene 2027), en la ronda 5 del brote 12. */
const HOLE_X = BOARD.columns + 0.75;
const ROUND = 4;
const SCRIPT = OUTBREAKS.find((outbreak) => outbreak.id === 'slammer')!.rounds[ROUND];
const ENTERS = SCRIPT.groups.find((group) => group.kind === 'slammer')!.atMs;
const FULL = enemyMaxHp('slammer');
/** Lo que tarda en caer desde que se levanta, tranquilo. */
const EVERY = SLAMMER.everyMs.calm;
const FIRST = () => 0;

type Sowing = readonly [lane: number, col: number, sown: Sown];
const at = (lane: number, col: number): Cell => ({ lane, col });
const shooter = (level = 1, element: ElementType | null = null): Sown => createPlant({ ...createShooter(level), element });
const POWERS = ['grenade', 'iceWall', 'relocate', 'gearWheel', 'caltrops', 'firecracker'] as const;
const MATCH = createMatch(20_000, ROUND, 'slammer', false, POWERS.map((id) => ({ id, level: 1 })));
/** Sin el Tirachinas, que en este brote esta en el taller de Ada (T-122). */
const KIT: MatchState = { ...MATCH, cards: MATCH.cards.filter((card) => card !== 'slingshot') };
const covered = <T extends Sown>(sown: T): T => withUmbrella(sown as never, KIT) as T;
const sow = (state: MatchState, ...sowings: readonly Sowing[]): MatchState => ({
  ...state,
  plants: state.plants.map((row, lane) => row.map((sown, col) => sowings.find(([l, c]) => l === lane && c === col)?.[2] ?? sown)),
});

/** La ronda 5 con Slammer recien salido, solo, y todo el guion ya fuera. */
function fighting(...sowings: readonly Sowing[]): MatchState {
  const round = { ...createRound('slammer', ROUND), phase: 'attack' as const, prepMs: 0, elapsedMs: 90_000, released: SCRIPT.groups.length };
  const boss = newEnemy(900, 'slammer', 2, HOLE_X, FULL, 1, 1, null);
  return sow({ ...KIT, round, enemies: [boss], nextId: 1000 }, ...sowings);
}
const boss = (state: MatchState): Enemy => state.enemies.find((enemy) => enemy.kind === 'slammer')!;
const copies = (state: MatchState): Enemy[] => state.enemies.filter((enemy) => enemy.kind === 'slammerCopy');
const dive = (state: MatchState): Dive => boss(state).dive!;
const change = (state: MatchState, patch: Partial<Enemy>): MatchState => ({ ...state, enemies: state.enemies.map((enemy) => (enemy.kind === 'slammer' ? { ...enemy, ...patch } : enemy)) });
/** Le quita las balas, tiros y virotes, y deja a todos sin recargar: para mirar solo el picado. */
const quiet = (state: MatchState): MatchState => ({
  ...state,
  jets: [], bullets: [], bolts: [],
  plants: state.plants.map((row) => row.map((sown) => (sown && 'reloadMs' in sown ? { ...sown, reloadMs: 1e9 } : sown))),
});
function run(state: MatchState, ms: number, random = FIRST): { state: MatchState; events: CombatEvent[] } {
  const events: CombatEvent[] = [];
  let now = state;
  for (let left = ms; left > 0; left -= 50) {
    const step = stepCombat(now, Math.min(50, left), random);
    now = step.state;
    events.push(...step.events);
  }
  return { state: now, events };
}
const of = <T extends CombatEvent['type']>(events: readonly CombatEvent[], type: T) => events.filter((event): event is Extract<CombatEvent, { type: T }> => event.type === type);
/** Hasta que acaba de caer, sin que nadie dispare. */
const strike = (...sowings: readonly Sowing[]) => run(quiet(fighting(...sowings)), EVERY);

describe('Slammer (SM-12)', () => {
  it('es un jefe con 105 000 de vida, el mas pequeno de todos, que ni anda, ni muerde, ni cruza', () => {
    expect(isBoss('slammer')).toBe(true);
    expect(ENEMIES.slammer).toMatchObject({ speed: 0, biteDamage: 0, reward: 0 });
    for (const { boss: kind } of OUTBREAKS) if (kind && kind !== 'slammer') expect(ENEMIES[kind].halfLength, kind).toBeGreaterThan(ENEMIES.slammer.halfLength);
    const { state } = run(quiet(fighting()), 60_000);
    expect([state.lives, boss(state).hp]).toEqual([3, FULL]);
  });

  it('sale a los 12 s, tras su escolta, por la derecha y a 8,5 s de caer por primera vez', () => {
    const prep = createMatch(5_000, ROUND, 'slammer');
    const before = stepRound(prep, prep.round.prepMs + ENTERS - 1, HOLE_X, FIRST).state;
    expect(ENTERS).toBe(12_000);
    expect([before.enemies.length, boss(before)]).toEqual([8, undefined]);
    const after = stepRound(before, 1, HOLE_X, FIRST).state;
    expect(boss(after)).toMatchObject({ x: HOLE_X, lane: 2, hp: FULL, variant: null });
    expect(dive(after)).toMatchObject({ stage: 'circling', ms: EVERY - SLAMMER.warnMs, target: null });
  });

  it('da vueltas por los cinco carriles, siempre encima del cesped', () => {
    const spots = Array.from({ length: 120 }, (_, i) => orbit((i * SLAMMER.orbit.periodMs) / 120));
    expect(new Set(spots.map((spot) => Math.round(spot.lane)))).toEqual(new Set([0, 1, 2, 3, 4]));
    for (const { x, lane } of spots) {
      expect(x - ENEMIES.slammer.halfLength).toBeGreaterThan(0);
      expect(x + ENEMIES.slammer.halfLength).toBeLessThan(BOARD.columns);
      expect(lane).toBeGreaterThanOrEqual(0);
      expect(lane).toBeLessThanOrEqual(BOARD.lanes - 1);
    }
  });
});

describe('arriba solo le da lo que tira al aire', () => {
  it('las disparadoras y la ballesta no le apuntan, ni las minas lo detectan, ni le llega la granada', () => {
    const start = fighting([2, 0, shooter(10)], [1, 0, createCrossbow()], [2, 4, createMine('fire')], [1, 4, createMine('ice')]);
    const { state, events } = run(throwGrenade(start, at(2, 5)), EVERY - SLAMMER.warnMs - 100);
    expect([of(events, 'shot').length, of(events, 'boltShot').length, of(events, 'mineArmed').length]).toEqual([0, 0, 0]);
    expect(of(events, 'grenadeExploded')[0].enemyIds).toEqual([]);
    expect(boss(state).hp).toBe(FULL);
  });

  it('la antiaerea si, con un tercio de su dano (SM-16), y la ultima: antes, las tropas y sus copias', () => {
    const { state, events } = run(fighting([1, 0, createAntiair()], [3, 0, createAntiair()]), 4_000);
    expect(of(events, 'jetHit').length).toBeGreaterThan(3);
    expect(boss(state).hp).toBeCloseTo(FULL - (of(events, 'jetHit').length * ANTIAIR.damage) / 3);
    const copy = newEnemy(5, 'slammerCopy', 1, 8, 100, 1, 1, null);
    const near = { ...boss(state), lane: 1, x: 2 };
    expect(antiairTarget([near, copy], 1)?.id).toBe(5);
    expect(antiairTarget([near], 1)?.id).toBe(near.id);
  });

  it('en el suelo, el tiro que ya iba hacia el le da entero, y a una copia en el aire, tambien', () => {
    const shot = (state: MatchState, target: number) => run({ ...state, jets: [{ id: 1, from: at(0, 0), target, ms: 50, damage: 300 }] }, 50).events;
    const down = quiet(strike([2, 3, covered(createAntiair())]).state);
    expect(isDown(boss(down))).toBe(true);
    expect(of(shot(down, 900), 'jetHit')[0].damage).toBe(300);
    const up = quiet(fighting());
    expect(of(shot(up, 900), 'jetHit')[0].damage).toBeCloseTo(300 * SLAMMER.aloftDamage);
    const copy = { ...newEnemy(5, 'slammerCopy', 1, 6, 1_000, 1, 1, null), dive: dive(up) };
    expect(of(shot({ ...up, enemies: [...up.enemies, copy] }, 5), 'jetHit')[0].damage).toBe(300);
  });

  it('su quemadura se para arriba y sigue en el suelo', () => {
    const burn = { dps: 100, ms: 3_000 };
    const up = run(change(quiet(fighting()), { burn }), 2_000).state;
    expect([boss(up).hp, boss(up).burn]).toEqual([FULL, burn]);
    const down = strike([2, 4, covered(createAntiair())]).state;
    const burnt = run(change(down, { burn }), 1_000).state;
    expect(boss(burnt).hp).toBeCloseTo(FULL - 100);
  });
});

describe('a que se lanza', () => {
  const plants = (...sowings: readonly Sowing[]) => ({ plants: fighting(...sowings).plants, upgrades: KIT.upgrades });
  const everywhere = (state: ReturnType<typeof plants>, last: Cell | null, any: boolean) =>
    [...new Set([0, 0.2, 0.4, 0.6, 0.8, 0.99].map((roll) => JSON.stringify(pickDive(state, last, any, () => roll))))].map((cell) => JSON.parse(cell) as Cell | null);

  it('a una antiaerea mientras haya alguna, sin repetir si hay otra', () => {
    const two = plants([1, 2, createAntiair()], [3, 2, createAntiair()], [0, 0, shooter(20)]);
    expect(everywhere(two, null, false)).toEqual([at(1, 2), at(3, 2)]);
    expect(everywhere(two, at(1, 2), false)).toEqual([at(3, 2)]);
    expect(everywhere(plants([1, 2, createAntiair()], [0, 0, shooter(20)]), at(1, 2), false)).toEqual([at(1, 2)]);
  });

  it('sin antiaereas, a cualquier cosa que dispare; nunca a un muro ni a una mina', () => {
    const some = plants([0, 1, shooter()], [2, 3, createCrossbow()], [4, 4, createWall()], [3, 3, createMine('fire')]);
    expect(everywhere(some, null, false)).toEqual([at(0, 1), at(2, 3)]);
    expect(everywhere(some, at(0, 1), false)).toEqual([at(2, 3)]);
    expect(pickDive(plants([4, 4, createWall()]), null, false, FIRST)).toBeNull();
  });

  it('con un tercio de la vida, a cualquiera que dispare, tambien habiendo antiaereas', () => {
    expect(everywhere(plants([1, 2, createAntiair()], [0, 0, shooter()]), null, true)).toEqual([at(1, 2), at(0, 0)]);
  });

  it('sin nada que dispare da vueltas y espera; en cuanto hay algo, se lanza', () => {
    const waiting = run(quiet(fighting([4, 4, createWall()])), 20_000);
    expect(of(waiting.events, 'diveWarned')).toEqual([]);
    expect(dive(waiting.state)).toMatchObject({ stage: 'circling', ms: 0 });
    const sown = run(quiet(sow(waiting.state, [0, 2, shooter()])), 50);
    expect(of(sown.events, 'diveWarned').map((event) => event.target)).toEqual([at(0, 2)]);
  });

  it('la sombra sale 0,7 s antes, en la casilla, y no lo sigue si la planta se mueve', () => {
    const warned = run(quiet(fighting([2, 4, createAntiair()])), EVERY - SLAMMER.warnMs);
    expect(of(warned.events, 'diveWarned')).toEqual([{ type: 'diveWarned', enemyId: 900, kind: 'slammer', target: at(2, 4), warnMs: 700 }]);
    const moved = run(relocatePlant(warned.state, at(2, 4), at(0, 0)), SLAMMER.warnMs);
    expect(of(moved.events, 'dived')).toMatchObject([{ cell: at(2, 4), hit: 'missed', copy: null }]);
    expect(sownAt(moved.state, at(0, 0))).not.toBeNull();
    expect([dive(moved.state).stage, dive(moved.state).ms, copies(moved.state).length]).toEqual(['down', SLAMMER.downMs.crushed, 0]);
  });
});

describe('con paraguas rebota', () => {
  const sowings: Sowing[] = [[2, 3, covered(createAntiair())]];

  it('la planta no recibe nada, el paraguas pierde 500 y el queda 5 s en el suelo, delante', () => {
    const { state, events } = strike(...sowings);
    const plant = sownAt(state, at(2, 3))!;
    expect([plant.hp, mountOf(plant)?.hp]).toEqual([ANTIAIR.hp, UMBRELLA.hp - 500]);
    expect(of(events, 'dived')).toMatchObject([{ hit: 'bounced', cell: at(2, 3), copy: null }]);
    expect(events.findIndex((event) => event.type === 'mountHit')).toBeLessThan(events.findIndex((event) => event.type === 'dived'));
    expect(boss(state)).toMatchObject({ lane: 2, x: 4.5 });
    expect(dive(state)).toMatchObject({ stage: 'down', dazed: true, ms: 5_000 });
    expect([run(state, 4_950).state, run(state, 5_000).state].map((s) => isDown(boss(s)))).toEqual([true, false]);
  });

  it('seis picados acaban con un paraguas de nivel 1, y el que lo rompe tambien lo para', () => {
    expect(Math.ceil(UMBRELLA.hp / UMBRELLA.weight.slammer)).toBe(6);
    const last = { ...createAntiair(), mount: { kind: 'umbrella', hp: 500 } } as const;
    const { state, events } = strike([2, 3, last]);
    expect(of(events, 'mountHit')).toMatchObject([{ hp: 0 }]);
    expect(sownAt(state, at(2, 3))).toMatchObject({ kind: 'antiair', hp: ANTIAIR.hp });
    expect([mountOf(sownAt(state, at(2, 3))), dive(state).dazed]).toEqual([null, true]);
  });

  it('cae por delante de todo lo que va en fila con esa planta: le da el carril entero', () => {
    const { state } = strike([2, 0, covered(createAntiair())], [2, 1, shooter()], [2, 2, createCrossbow()], [2, 3, createWall()]);
    expect(boss(state).x).toBe(4.5);
    for (const col of [1, 2]) expect(hasTarget(state.enemies, at(2, col))).toBe(true);
  });

  it('en cualquier sitio en que caiga pisa el cesped y le da quien lleva el paraguas, tambien en la ultima columna', () => {
    for (let col = 0; col < BOARD.columns; col++) {
      const { state } = strike([1, col, covered(shooter())]);
      expect(onLawn(boss(state)), `columna ${col}`).toBe(true);
      expect(hasTarget(state.enemies, at(1, col)), `columna ${col}`).toBe(true);
    }
    const full = Array.from({ length: BOARD.columns }, (_, col): Sowing => [1, col, shooter()]);
    expect(groundX(fighting(...full).plants, 1, 2)).toBe(SLAMMER.edgeX);
    expect(SLAMMER.edgeX - enemyHalfLength(boss(fighting()))).toBeLessThanOrEqual(BOARD.columns);
    expect(SLAMMER.edgeX).toBeGreaterThan(BOARD.columns - 0.5);
  });

  it('en el suelo le da todo: semillas con su elemento, virotes, granada, rueda y abrojos', () => {
    const down = strike(...sowings).state;
    const hurt = (state: MatchState, ms = 2_500) => FULL - boss(run(state, ms).state).hp;
    expect(hurt(down)).toBe(0);
    expect(hurt(sow(down, [2, 0, shooter(5)]))).toBeGreaterThan(0);
    expect(hurt(sow(down, [2, 0, createCrossbow()]))).toBeGreaterThan(0);
    expect(hurt(throwGrenade(down, at(2, 4)), 4_000)).toBeGreaterThan(0);
    expect(hurt(launchWheel(down, 2), 4_000)).toBeGreaterThan(0);
    expect(hurt(scatterCaltrops(down, at(2, 4)).state, 1_000)).toBeCloseTo(CALTROPS.dps);
    const frozen = run(sow(down, [2, 0, shooter(5, 'ice')]), 2_000).state;
    expect(boss(frozen).slow).not.toBeNull();
  });

  it('el hielo no cambia lo que tarda en levantarse, y el muro de hielo no lo mueve', () => {
    const down = strike(...sowings).state;
    const slowed = change(down, { slow: { amount: 0.8, ms: 9_000 } });
    expect(isDown(boss(run(slowed, 5_000).state))).toBe(false);
    const { state, pushed } = placeIceWall(down, at(2, 4));
    expect([pushed, boss(state).x]).toEqual([[], 4.5]);
  });

  it('una mina en la casilla donde cae se arma y le da', () => {
    const { state } = strike(...sowings, [2, 4, createMine('fire')]);
    expect(boss(state).x).toBe(4.5);
    const blown = run(state, 3_000);
    expect(of(blown.events, 'mineExploded')[0].enemyIds).toEqual([900]);
    expect(boss(blown.state).hp).toBeLessThan(FULL);
  });

  it('se levanta y vuelve arriba, y cae otra vez a los 8,5 s, sobre otra', () => {
    const down = strike(...sowings, [4, 3, covered(createAntiair())]);
    const first = of(down.events, 'dived')[0].cell;
    const up = run(down.state, 5_000);
    expect(of(up.events, 'diveRose')).toHaveLength(1);
    expect([dive(up.state).stage, isOutOfReach(boss(up.state)), isAloft(boss(up.state))]).toEqual(['circling', true, true]);
    const again = run(up.state, EVERY);
    expect(of(again.events, 'dived').map((event) => event.cell)).toEqual([first.lane === 2 ? at(4, 3) : at(2, 3)]);
  });
});

describe('sin paraguas aplasta', () => {
  it('se pierde lo que haya, tenga la vida que tenga y aunque lleve escudo, y queda 1 s en el suelo', () => {
    for (const sown of [shooter(20), shooter(20, 'shield'), createAntiair(), createCrossbow()]) {
      const { state, events } = strike([2, 3, sown]);
      expect(sownAt(state, at(2, 3)), sown.kind).toBeNull();
      expect(of(events, 'dived')).toMatchObject([{ hit: 'crushed' }]);
      expect(of(events, 'plantDestroyed')).toHaveLength(1);
      expect(boss(state)).toMatchObject({ lane: 2, x: 3.5 });
      expect(dive(state)).toMatchObject({ stage: 'down', dazed: false, ms: 1_000 });
      expect(isDown(boss(run(state, 1_000).state))).toBe(false);
    }
  });

  it('en ese segundo tambien se le puede dar', () => {
    const { state } = strike([2, 3, createAntiair()]);
    expect(hasTarget(state.enemies, at(2, 1))).toBe(true);
  });
});

describe('sus copias', () => {
  const crushed = () => strike([2, 3, createAntiair()], [0, 0, createWall()]).state;

  it('sale una por cada cosa que aplasta, con un 8 % de su vida, y no es un jefe', () => {
    const [copy] = copies(crushed());
    expect(copies(crushed())).toHaveLength(1);
    expect(copy.hp).toBeCloseTo(FULL * 0.08);
    expect([isBoss(copy.kind), isAloft(copy), isOutOfReach(copy), copy.dive?.stage]).toEqual([false, true, true, 'circling']);
  });

  it('como mucho 4 a la vez', () => {
    const many = Array.from({ length: 4 }, (_, i) => newEnemy(10 + i, 'slammerCopy', 0, 4, 100, 1, 1, null));
    const start = quiet(fighting([2, 3, createAntiair()]));
    // Las copias, recien salidas: aun no les toca lanzarse.
    const near = run(start, EVERY - 50).state;
    const { state } = run({ ...near, enemies: [...near.enemies, ...many] }, 50);
    expect(sownAt(state, at(2, 3))).toBeNull();
    expect(copies(state)).toHaveLength(SLAMMER.copies.max);
  });

  /** Una copia sola, a 50 ms de caer sobre lo que haya en (2, 3). */
  const falling = (sown: Sown) => {
    const state = quiet(fighting([2, 3, sown]));
    const copy = newEnemy(10, 'slammerCopy', 2, 4, enemyMaxHp('slammerCopy'), 1, 1, null);
    const turn: Dive = { ...copy.dive!, stage: 'diving', ms: 50, stageMs: SLAMMER.warnMs, target: at(2, 3) };
    return run({ ...state, enemies: [boss(state), { ...copy, dive: turn }] }, 50);
  };

  it('quitan la mitad de la vida llena y vuelven arriba al momento', () => {
    const plant = shooter(10);
    const { state, events } = falling(plant);
    expect(of(events, 'dived')).toMatchObject([{ kind: 'slammerCopy', hit: 'hurt' }]);
    expect(sownAt(state, at(2, 3))!.hp).toBeCloseTo(sownMaxHp(plant) / 2);
    expect(copies(state)[0].dive).toMatchObject({ stage: 'circling', ms: EVERY - SLAMMER.warnMs });
    expect(sownAt(falling({ ...plant, hp: 1 } as Sown).state, at(2, 3))).toBeNull();
  });

  it('contra un paraguas se rompen, y le quitan lo mismo que Slammer (PG-08b)', () => {
    const { state, events } = falling(covered(shooter(10)));
    expect(of(events, 'dived')).toMatchObject([{ hit: 'broken' }]);
    expect(of(events, 'enemyKilled')).toMatchObject([{ enemyId: 10, kind: 'slammerCopy' }]);
    expect(copies(state)).toEqual([]);
    expect(mountOf(sownAt(state, at(2, 3)))?.hp).toBe(UMBRELLA.hp - UMBRELLA.weight.slammer);
    expect(boss(state).hp).toBe(FULL);
  });

  it('dos picados a la vez en la misma casilla, con un golpe de sobra: el primero lo para; el segundo da', () => {
    const plant = { ...shooter(10), mount: { kind: 'umbrella', hp: 500 } } as Sown;
    const near = run(quiet(fighting([2, 3, plant])), EVERY - 50).state;
    const copy = newEnemy(10, 'slammerCopy', 2, 4, enemyMaxHp('slammerCopy'), 1, 1, null);
    const turn: Dive = { ...copy.dive!, stage: 'diving', ms: 50, stageMs: SLAMMER.warnMs, target: at(2, 3) };
    const { state, events } = run({ ...near, enemies: [...near.enemies, { ...copy, dive: turn }] }, 50);
    expect(of(events, 'dived').map((event) => event.hit)).toEqual(['bounced', 'hurt']);
    expect(sownAt(state, at(2, 3))!.hp).toBeCloseTo(sownMaxHp(plant) / 2);
  });
});

describe('enfurecido, con un tercio de la vida', () => {
  it('se lanza cada 6,5 s desde la siguiente vez que se levanta', () => {
    const hurt = (share: number) => change(strike([2, 3, covered(createAntiair())]).state, { hp: FULL * share });
    expect([isEnraged(boss(hurt(0.34))), isEnraged(boss(hurt(1 / 3)))]).toEqual([false, true]);
    expect(dive(run(hurt(0.34), 5_000).state).ms).toBe(8_500 - SLAMMER.warnMs);
    expect(dive(run(hurt(0.3), 5_000).state).ms).toBe(6_500 - SLAMMER.warnMs);
  });
});

describe('la traca (TK-02)', () => {
  it('lo tumba 5 s en el suelo, tambien en pleno picado', () => {
    // A mitad de sus vueltas y a 100 ms de aplastar: la traca revienta donde vaya a estar.
    for (const ms of [2_000, EVERY - FIRECRACKER.burstMs - 100]) {
      const state = run(quiet(fighting([2, 4, createAntiair()])), ms).state;
      const ahead = boss(run(state, FIRECRACKER.burstMs).state);
      const lit = lightFirecracker(state, at(ahead.lane, Math.floor(ahead.x)));
      const { state: after, events } = run(lit, FIRECRACKER.burstMs);
      expect([of(events, 'diveDowned').length, of(events, 'flewOff').length], `a los ${ms} ms`).toEqual([1, 0]);
      expect(dive(after)).toMatchObject({ stage: 'down', dazed: true });
      expect(boss(after).hp).toBeLessThan(FULL);
      expect([isOutOfReach(boss(after)), onLawn(boss(after))]).toEqual([false, true]);
      expect(sownAt(run(after, 1_000).state, at(2, 4))).not.toBeNull();
    }
  });

  it('a una copia la rompe, tenga la vida que tenga, y a Slammer en el suelo solo le da las chispas', () => {
    const down = strike([2, 3, covered(createAntiair())]).state;
    const copy = { ...newEnemy(10, 'slammerCopy', 2, 4, 1e9, 1, 1, null) };
    const lit = lightFirecracker({ ...down, enemies: [...down.enemies, { ...copy, x: 4, lane: 2 }] }, at(2, 4));
    const broken = run(lit, FIRECRACKER.sparksMs + 100);
    expect(of(broken.events, 'diveDowned')).toEqual([]);
    expect(of(broken.events, 'firecrackerSparks')[0].enemyIds).toContain(900);
    const near = run({ ...down, enemies: [...down.enemies, copy] }, 0).state;
    const { x, lane } = copies(run(near, FIRECRACKER.burstMs).state)[0];
    const hit = run(lightFirecracker(near, at(lane, Math.max(0, Math.floor(x)))), FIRECRACKER.burstMs);
    expect(of(hit.events, 'enemyKilled')).toMatchObject([{ kind: 'slammerCopy' }]);
    expect(of(hit.events, 'flewOff')).toEqual([]);
  });
});

describe('sus refuerzos (SM-12)', () => {
  /** Lo que sale durante `ms` desde que sale Slammer, con todo lo anterior fuera. */
  const arriving = (ms: number, patch: Partial<MatchState> = {}) => {
    let state: MatchState = { ...fighting(), ...patch };
    state = { ...state, round: { ...state.round, elapsedMs: ENTERS } };
    const out: Array<{ atMs: number; kind: string; lane: number; level: number }> = [];
    for (let now = 0; now < ms; now += 100) {
      const step = stepRound(state, 100, HOLE_X, () => 0.99);
      out.push(...step.spawned.map((e) => ({ atMs: now + 100, kind: e.kind, lane: e.lane, level: e.level })));
      state = { ...step.state, enemies: state.enemies };
    }
    return out;
  };

  it('una tropa cada 10 s, por turnos entre los cinco carriles, de nivel 11 o 12', () => {
    const troops = arriving(200_000).filter(({ kind }) => kind !== 'dropper');
    expect(troops.map(({ atMs }) => atMs)).toEqual(Array.from({ length: 20 }, (_, i) => (i + 1) * 10_000));
    expect(new Set(troops.map(({ kind }) => kind))).toEqual(new Set(['worm', 'copycat', 'armored', 'skipper']));
    for (let i = 0; i < troops.length; i += 5) expect(new Set(troops.slice(i, i + 5).map(({ lane }) => lane)).size).toBe(5);
    expect(new Set(troops.map(({ kind, lane }) => `${kind} ${lane}`)).size).toBe(20);
    for (const { level } of troops) expect([11, 12]).toContain(level);
  });

  it('una Dropper a los 6 s y otra cada 20', () => {
    const droppers = arriving(100_000).filter(({ kind }) => kind === 'dropper');
    expect(droppers.map(({ atMs }) => atMs)).toEqual([6_000, 26_000, 46_000, 66_000, 86_000]);
    expect(new Set(droppers.map(({ lane }) => lane)).size).toBe(5);
  });

  it('no salen con 60 enemigos en el jardin, ni esperan fuera, ni sin el', () => {
    const crowd = Array.from({ length: CROWD.max - 1 }, (_, i) => newEnemy(i, 'worm', 0, 5, 100, 1, 1, null));
    expect(arriving(30_000, { enemies: [boss(fighting()), ...crowd] })).toEqual([]);
    expect(arriving(30_000, { enemies: [crowd[0]] })).toEqual([]);
  });
});

describe('al vencerlo', () => {
  it('caen todos, tambien las voladoras y las copias, y se gana el brote', () => {
    const down = strike([2, 3, covered(createAntiair())], [2, 0, shooter(20)]).state;
    const others = (['worm', 'dropper', 'slammerCopy'] as const).map((kind, i) => newEnemy(20 + i, kind, 4, 5, 1e6, 1, 1, null));
    const weak = { ...change(down, { hp: 1 }), enemies: [{ ...boss(down), hp: 1 }, ...others] };
    const { state, events } = run({ ...weak, plants: weak.plants.map((row) => row.map((sown) => (sown && 'reloadMs' in sown ? { ...sown, reloadMs: 0 } : sown))) }, 2_000);
    expect(state.enemies).toEqual([]);
    expect(of(events, 'enemyKilled').map((event) => event.kind).sort()).toEqual(['dropper', 'slammer', 'slammerCopy', 'worm']);
    expect(stepRound(state, 50, HOLE_X, FIRST).events).toContainEqual({ type: 'won' });
  });

  it('que caiga una copia no acaba nada', () => {
    const state = strike([2, 3, createAntiair()]).state;
    const weak = { ...state, enemies: state.enemies.map((e) => (e.kind === 'slammerCopy' ? { ...e, hp: 1 } : e)) };
    const { state: after, events } = run(sow(weak, [1, 0, createAntiair()], [3, 0, createAntiair()]), 3_000);
    expect(of(events, 'enemyKilled').map((event) => event.kind)).toEqual(['slammerCopy']);
    expect(boss(after)).toBeDefined();
  });
});

describe('antes de su ronda (SM-13)', () => {
  const inRound = (index: number, elapsedMs: number, phase: 'prep' | 'attack' = 'attack') => ({ outbreak: 'slammer' as const, round: { ...createRound('slammer', index), phase, elapsedMs } });

  it('en la 4 solo se le ve cruzar el cielo, tres veces, y no es un enemigo', () => {
    const { atMs, crossMs } = SLAMMER.passes;
    for (const start of atMs) {
      expect(slammerPass(inRound(3, start))?.t).toBe(0);
      expect(slammerPass(inRound(3, start + crossMs / 2))?.t).toBeCloseTo(0.5);
      expect(slammerPass(inRound(3, start + crossMs))).toBeNull();
    }
    for (const index of [0, 1, 2, 4]) expect(slammerPass(inRound(index, atMs[0] + 10))).toBeNull();
    expect(slammerPass(inRound(3, atMs[0] + 10, 'prep'))).toBeNull();
  });

  it('no espera a la derecha, como los demas jefes', () => {
    for (const index of [3, 4]) expect(isBossPreparing(createMatch(undefined, index, 'slammer'))).toBe(false);
  });
});

describe('se guarda a mitad de la pelea (SAVE_VERSION 51)', () => {
  it('en pleno picado, en el suelo y con una copia arriba', () => {
    const scenes = [
      run(quiet(fighting([2, 3, createAntiair()])), EVERY - 300).state,
      strike([2, 3, covered(createAntiair())]).state,
      run(strike([2, 3, createAntiair()], [1, 1, shooter()]).state, 4_000).state,
    ];
    for (const state of scenes) expect(decodeSave(encodeSave(state, null, 0))?.match).toEqual(JSON.parse(JSON.stringify(state)));
    expect(copies(scenes[2])).toHaveLength(1);
  });

  it('solo ellos llevan turno, y uno que no cuadra se descarta', () => {
    expect([dives('slammer'), dives('slammerCopy'), dives('dropper'), diveOf('worm', 1, 2, 3)]).toEqual([true, true, false, null]);
    const good = dive(strike([2, 3, createAntiair()]).state);
    expect(isDive(good)).toBe(true);
    for (const bad of [null, {}, { ...good, stage: 'up' }, { ...good, ms: -1 }, { ...good, ms: good.stageMs + 1 }, { ...good, ground: null }, { ...good, target: at(9, 0) }, { ...good, dazed: 1 }, { ...good, from: { x: NaN, lane: 0 } }]) {
      expect(isDive(bad)).toBe(false);
    }
    const state = fighting();
    expect(decodeSave(encodeSave(change(state, { dive: null }), null, 0))).toBeNull();
  });
});

describe('donde se le pinta', () => {
  it('sube, cae y bota sin saltos: cada etapa empieza donde acabo la anterior', () => {
    let state = quiet(fighting([2, 3, covered(createAntiair())], [4, 6, covered(createAntiair())]));
    let before = divePoint(dive(state));
    for (let ms = 0; ms < 40_000; ms += 10) {
      state = stepCombat(state, 10, FIRST).state;
      const now = divePoint(dive(state));
      // En 10 ms, ni media casilla: el picado es lo mas rapido.
      expect(Math.hypot(now.x - before.x, now.lane - before.lane), `a los ${ms} ms`).toBeLessThan(0.5);
      expect(Math.abs(now.height - before.height), `a los ${ms} ms`).toBeLessThan(0.1);
      before = now;
    }
  });

  it('en el suelo, para las reglas ya esta donde acaba el bote', () => {
    const { state } = strike([2, 3, covered(createAntiair())]);
    expect(divePoint(dive(state))).toMatchObject({ x: 3.5, height: 0 });
    expect(enemyFront(boss(state))).toBeCloseTo(4.5 - ENEMIES.slammer.halfLength);
  });
});
