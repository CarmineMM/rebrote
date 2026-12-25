import { describe, expect, it } from 'vitest';
import { BOARD, CROWD, ENEMIES, NIMDA } from '../config/balance';
import { decodeSave, encodeSave } from '../save';
import {
  enemyDamage,
  enemyFront,
  enemyMaxHp,
  grenadeReaches,
  hasTarget,
  isBoss,
  isEnraged,
  isOutOfReach,
  onLawn,
  spawnEnemy,
  stepCombat,
  type CombatEvent,
  type Enemy,
} from './combat';
import { doorCloseHp, doorOmen, doorProgress, enterByDoors, holdsDoors, isAfoot, isAtDoor, isBehindDoor, isDoorFight, stepDoorFight, type DoorFight } from './doorFight';
import { doorCell, isDoorOpen, type Door } from './doors';
import { createMatch, createMine, type MatchState, type Sown } from './match';
import { outbreakScript, roundCount } from './outbreaks';
import { relocateBlocker, relocatePlant } from './powers';
import { stepRound, type RoundEvent } from './rounds';

/** Nimda, el de las Mil Puertas (T-094). NI-07 a NI-09, cerradas por Carmine el 23 dic 2026. */

const OUTBREAK = 'nimda' as const;
const LAST = roundCount(OUTBREAK) - 1;
const HOLE_X = BOARD.columns + 0.75;
const SCRIPT = outbreakScript(OUTBREAK).rounds[LAST];
const FULL = enemyMaxHp('nimda');
/** Lo que hay que quitarle para cerrar una puerta, con la fuerza de todos. */
const DOOR = FULL * (NIMDA.doorHp / ENEMIES.nimda.hp);
const WALL: Sown = { kind: 'wall', hp: 1e9 } as Sown;

const marked = (col: number): Door[] => Array.from({ length: BOARD.lanes }, (_, lane) => ({ lane, col, stage: 'marked' }));

function sow(state: MatchState, lane: number, col: number, sown: Sown | null = WALL): MatchState {
  return { ...state, plants: state.plants.map((row, l) => (l === lane ? row.map((cell, c) => (c === col ? sown : cell)) : row)) };
}

/** El ataque de la ronda 8 con todo el guion fuera y sin nadie en el cesped. `random` a 0: va siempre al primer carril que puede. */
function arena(change: (state: MatchState) => MatchState = (state) => state): MatchState {
  const start = createMatch(0, LAST, OUTBREAK);
  return change({ ...start, round: { ...start.round, phase: 'attack', elapsedMs: 24_000, released: SCRIPT.groups.length, doors: marked(NIMDA.columns[0]) } });
}

const fight = (change?: (state: MatchState) => MatchState) => enterByDoors(arena(change), () => 0);
const boss = (state: MatchState) => state.enemies.find((enemy) => enemy.kind === 'nimda') as Enemy;
const troops = (state: MatchState) => state.enemies.filter((enemy) => !isBoss(enemy.kind));
const stage = (state: MatchState) => boss(state).doorFight as DoorFight;
const open = (state: MatchState) => state.round.doors.filter((door) => door.stage === 'open');
const withBoss = (state: MatchState, change: Partial<Enemy>): MatchState => ({ ...state, enemies: state.enemies.map((e) => (e.kind === 'nimda' ? { ...e, ...change } : e)) });
const hurt = (state: MatchState, damage: number) => withBoss(state, { hp: boss(state).hp - damage });

/** Solo su pelea, sin que nadie le dispare. */
function clock(state: MatchState, ms: number, random: () => number = () => 0, stepMs = 50) {
  const events: Array<{ at: number; type: string }> = [];
  const loosed: Array<{ at: number; lane: number; kind: string }> = [];
  let current = state;
  for (let t = stepMs; t <= ms; t += stepMs) {
    const step = stepDoorFight(current, stepMs, random);
    current = step.state;
    for (const event of step.events) events.push({ at: t, type: event.type });
    for (const troop of step.troops) loosed.push({ at: t, ...troop });
  }
  return { state: current, events, loosed };
}

/** Avanza la ronda y el combate, como la escena. */
function run(state: MatchState, ms: number, stepMs = 50, random: () => number = () => 0) {
  const events: Array<CombatEvent | RoundEvent> = [];
  let current = state;
  for (let t = 0; t < ms; t += stepMs) {
    const round = stepRound(current, stepMs, HOLE_X, random);
    const combat = stepCombat(round.state, stepMs, random);
    events.push(...round.events, ...combat.events);
    current = combat.state;
  }
  return { state: current, events };
}

/** Asomado por primera vez, en el carril 0. */
const peeking = (change?: (state: MatchState) => MatchState) => clock(fight(change), NIMDA.awayMs).state;

/** Le quita lo de `count` puertas, una a una, esperando a que se asome por la siguiente. */
function closeDoors(state: MatchState, count: number): MatchState {
  let current = state;
  for (let i = 0; i < count; i++) {
    while (stage(current).stage !== 'peek' || stage(current).stageMs - stage(current).ms < NIMDA.slamMs) current = clock(current, 50).state;
    current = clock(hurt(current, boss(current).hp - doorCloseHp(boss(current), stage(current).closed + 1)), 50).state;
  }
  return current;
}

describe('sus numeros (NI-08 y NI-09)', () => {
  it('48 400 de vida con la fuerza de todos: 7 568 por puerta y los ultimos 10 560, a pie (0.35.1)', () => {
    expect(FULL).toBeCloseTo(48_400);
    expect(DOOR).toBeCloseTo(7_568);
    const e = boss(fight());
    expect([1, 2, 3, 4, 5].map((n) => Math.round(doorCloseHp(e, n)))).toEqual([40_832, 33_264, 25_696, 18_128, 10_560]);
  });

  it('muerde como un acorazado de nivel 5 y anda a 0,12 casillas por segundo', () => {
    expect(enemyDamage({ kind: 'nimda', level: 1 })).toBeCloseTo(enemyDamage({ kind: 'armored', level: 5 }), 0);
    expect(ENEMIES.nimda.speed).toBe(0.12);
  });
});

describe('entra tras su escolta', () => {
  it('sus cinco puertas estan marcadas desde la preparacion y siguen marcadas hasta que sale el', () => {
    const prep = stepRound(createMatch(0, LAST, OUTBREAK), 16, HOLE_X, () => 0);
    expect(prep.state.round.doors).toEqual(marked(6));
    const attack = stepRound(prep.state, 20_000, HOLE_X, () => 0);
    expect(attack.state.round).toMatchObject({ phase: 'attack', doors: marked(6) });
    expect(attack.events.some((event) => event.type === 'doorsRaised' || event.type === 'doorsOpened')).toBe(false);
    // Aun marcadas, sembrar delante las empuja, tambien en el ataque.
    expect(doorCell(sow(attack.state, 1, 6), attack.state.round.doors[1])).toEqual({ lane: 1, col: 7 });
  });

  it('al salir se abren las cinco, una por carril, y el va hacia una; no llega por la derecha', () => {
    let state = createMatch(0, LAST, OUTBREAK);
    state = stepRound(state, 20_000, HOLE_X, () => 0).state;
    const step = stepRound(state, SCRIPT.groups[SCRIPT.groups.length - 1].atMs, HOLE_X, () => 0.5);
    expect(step.events.filter((event) => event.type === 'doorsOpened')).toEqual([{ type: 'doorsOpened', cells: [0, 1, 2, 3, 4].map((lane) => ({ lane, col: 6 })) }]);
    expect(step.spawned.filter((enemy) => enemy.kind === 'nimda')).toHaveLength(1);
    expect(boss(step.state)).toMatchObject({ lane: 2, x: 6.5 });
    expect(stage(step.state)).toMatchObject({ stage: 'away', closed: 0 });
    expect(step.events.some((event) => event.type === 'shout' && event.shout === 'escort')).toBe(true);
  });

  it('una casilla ocupada empuja su puerta a la primera libre; en un carril lleno, se abre en el agujero de la derecha y ahi se le puede dar', () => {
    const full = (state: MatchState) => [6, 7, 8].reduce((s, col) => sow(s, 0, col), sow(state, 3, 6));
    const state = peeking(full);
    expect(state.round.doors.map((door) => door.col)).toEqual([BOARD.columns, 6, 6, 7, 6]);
    expect(boss(state)).toMatchObject({ lane: 0, x: BOARD.columns + 0.5 });
    expect(onLawn(boss(state))).toBe(true);
    expect(enemyFront(boss(state))).toBeLessThan(BOARD.columns);
    expect(hasTarget(state.enemies, { lane: 0, col: 0 })).toBe(true);
  });
});

describe('se asoma y cambia de puerta (NI-08)', () => {
  it('1,5 s fuera de alcance, con un aviso medio segundo antes, y 9 s asomado', () => {
    const { events } = clock(fight(), 12_000);
    expect(events).toEqual([
      { at: 1_000, type: 'doorKnocked' },
      { at: 1_500, type: 'bossPeeked' },
      { at: 10_500, type: 'bossSlipped' },
      { at: 11_500, type: 'doorKnocked' },
      { at: 12_000, type: 'bossPeeked' },
    ]);
  });

  it('nunca dos veces seguidas por la misma puerta mientras haya mas', () => {
    let seed = 7;
    const random = () => ((seed = (seed * 16_807) % 2_147_483_647) / 2_147_483_647);
    let state = fight();
    const lanes = [boss(state).lane];
    for (let i = 0; i < 60; i++) {
      state = clock(state, NIMDA.awayMs + NIMDA.peekMs, random, 500).state;
      lanes.push(boss(state).lane);
    }
    lanes.slice(1).forEach((lane, i) => expect(lane).not.toBe(lanes[i]));
    expect(new Set(lanes).size).toBe(BOARD.lanes);
  });

  it('con una sola puerta, vuelve por la misma', () => {
    const state = closeDoors(fight(), 4);
    const { lane } = boss(state);
    const back = clock(state, NIMDA.awayMs + NIMDA.peekMs + NIMDA.awayMs);
    expect(open(back.state)).toHaveLength(1);
    expect(boss(back.state).lane).toBe(lane);
    expect(stage(back.state).stage).toBe('peek');
  });

  it('el hielo no alarga lo que aguanta: es a tiempo fijo', () => {
    const slowed = withBoss(peeking(), { slow: { amount: 0.7, ms: 60_000 } as Enemy['slow'] });
    expect(clock(slowed, NIMDA.peekMs).events).toEqual([{ at: NIMDA.peekMs, type: 'bossSlipped' }]);
  });
});

describe('cuando se le puede dar', () => {
  it('asomado, si: las plantas le apuntan y le alcanzan las balas, los virotes, la granada y las minas', () => {
    const state = peeking();
    expect(isAtDoor(boss(state)) && !isOutOfReach(boss(state))).toBe(true);
    expect(hasTarget(state.enemies, { lane: 0, col: 2 })).toBe(true);
    expect(grenadeReaches({ cell: { lane: 0, col: 5 }, radius: 1.5 }, boss(state))).toBe(true);
    const shot = { ...state, bullets: [{ id: 90, lane: 0, x: 5.5, damage: 100, effect: null }], bolts: [] };
    expect(boss(stepCombat(shot, 300, () => 0).state).hp).toBe(FULL - 100);
    const mine = run(sow(state, 0, 5, createMine('fire')), 4_000);
    expect(mine.events.some((event) => event.type === 'mineExploded' && event.enemyIds.includes(boss(state).id))).toBe(true);
    expect(boss(mine.state).hp).toBeLessThan(FULL);
  });

  it('entre puerta y puerta, no: las semillas en vuelo siguen de largo y dan a lo que encuentren', () => {
    const state = fight();
    expect(isBehindDoor(boss(state))).toBe(true);
    expect(hasTarget(state.enemies, { lane: 0, col: 2 })).toBe(false);
    expect(grenadeReaches({ cell: { lane: 0, col: 6 }, radius: 3 }, boss(state))).toBe(false);
    const behind = spawnEnemy({ ...state, bullets: [{ id: 90, lane: 0, x: 5, damage: 10, effect: null }] }, 'worm', 0, 8);
    const after = stepCombat(behind, 600, () => 0);
    expect(boss(after.state).hp).toBe(FULL);
    expect(after.events).toContainEqual(expect.objectContaining({ type: 'hit', enemyId: behind.enemies[1].id }));
  });

  it('la quemadura se le para entre puertas y sigue al volver', () => {
    const burn = { dps: 100, ms: 3_000 } as Enemy['burn'];
    const hidden = stepCombat(withBoss(fight(), { burn }), 1_000, () => 0).state;
    expect(boss(hidden)).toMatchObject({ hp: FULL, burn });
    const back = stepCombat(clock(hidden, NIMDA.awayMs).state, 1_000, () => 0).state;
    expect(boss(back).hp).toBeCloseTo(FULL - 100);
    expect(boss(back).burn?.ms).toBeCloseTo(2_000);
  });

  it('en la puerta ni anda ni muerde lo que tiene pegado', () => {
    const { state, events } = run(sow(peeking(), 0, 5), 3_000);
    expect(boss(state).x).toBe(6.5);
    expect(events.some((event) => event.type === 'bite' && event.enemyId === boss(state).id)).toBe(false);
  });
});

describe('cerrar puertas (NI-07 a NI-09)', () => {
  it('al quitarle lo suyo, la puerta se cierra para siempre: su casilla queda libre y las otras cuatro se abren en la columna 6', () => {
    const before = clock(peeking(), 1_000).state;
    const { state, events } = clock(hurt(before, DOOR), 50);
    expect(events.map((event) => event.type)).toEqual(['doorSlammed', 'doorsMoved']);
    expect(state.round.doors[0].stage).toBe('shut');
    expect(isDoorOpen(state, { lane: 0, col: 6 })).toBe(false);
    expect(open(state).map((door) => [door.lane, door.col])).toEqual([[1, 5], [2, 5], [3, 5], [4, 5]]);
    expect(boss(state).lane).not.toBe(0);
    expect(stage(state)).toMatchObject({ stage: 'away', closed: 1 });
  });

  it('con cada cierre, una columna mas cerca, hasta la 4', () => {
    const columns = [0, 1, 2, 3, 4].map((count) => [...new Set(open(closeDoors(fight(), count)).map((door) => door.col + 1))]);
    expect(columns).toEqual([[7], [6], [5], [4], [4]]);
  });

  it('al acercarse tambien respetan lo sembrado: ninguna puerta destruye nada', () => {
    const sown = (state: MatchState) => sow(sow(state, 1, 5), 1, 4);
    const state = closeDoors(fight(sown), 2);
    expect(state.plants[1][5]).toEqual(WALL);
    expect(state.plants[1][4]).toEqual(WALL);
    expect(open(state).every((door) => state.plants[door.lane][door.col] === undefined || state.plants[door.lane][door.col] === null)).toBe(true);
  });

  it('lo que se le quita sin cerrarla no se pierde: en la siguiente basta con lo que falta', () => {
    const state = clock(hurt(clock(peeking(), 1_000).state, DOOR * 0.6), NIMDA.peekMs + NIMDA.awayMs + 500).state;
    expect(stage(state)).toMatchObject({ stage: 'peek', closed: 0 });
    expect(doorProgress(boss(state))).toBeCloseTo(0.6);
    expect(stage(clock(hurt(state, DOOR * 0.3), 50).state).closed).toBe(0);
    expect(stage(clock(hurt(state, DOOR * 0.4), 50).state).closed).toBe(1);
  });

  it('un golpe que vale por dos cierra dos puertas, una tras otra: la segunda, nada mas asomarse', () => {
    const { events, state } = clock(hurt(clock(peeking(), 1_000).state, DOOR * 2.1), 3_000);
    const slams = events.filter((event) => event.type === 'doorSlammed');
    expect(slams).toEqual([{ at: 50, type: 'doorSlammed' }, { at: 50 + NIMDA.awayMs + NIMDA.slamMs, type: 'doorSlammed' }]);
    expect(stage(state).closed).toBe(2);
    expect(open(state)).toHaveLength(3);
  });

  it('recolocar una planta sobre una de sus puertas la empuja a la primera libre a la derecha: no la cierra (regla 19)', () => {
    const start = createMatch(0, LAST, OUTBREAK);
    const powers = [{ id: 'relocate', level: 1, charges: 3 }] as unknown as MatchState['powers'];
    const plant = { kind: 'crossbow', hp: 100, reloadMs: 0, spent: 100 } as unknown as Sown;
    let state = peeking((s) => sow(sow({ ...s, powers }, 0, 0, plant), 0, 7));
    expect(start.round.doors).toEqual([]);
    expect(holdsDoors(state)).toBe(true);
    const to = { lane: 0, col: 6 };
    expect(relocateBlocker(state, { lane: 0, col: 0 }, to)).toBeNull();
    state = relocatePlant(state, { lane: 0, col: 0 }, to);
    expect(state.round.doors[0]).toEqual({ lane: 0, col: 8, stage: 'open' });
    // El se va con su puerta, y la planta le dispara desde donde esta.
    expect(boss(clock(state, 50).state)).toMatchObject({ lane: 0, x: 8.5 });
    // Sin sitio detras, al agujero.
    const packed = relocatePlant(sow(state, 1, 0, plant), { lane: 1, col: 0 }, { lane: 0, col: 8 });
    expect(packed.round.doors[0]).toEqual({ lane: 0, col: BOARD.columns, stage: 'open' });
    expect(boss(clock(packed, 50).state).x).toBe(BOARD.columns + 0.5);
  });
});

describe('sus tropas (NI-08)', () => {
  it('cada puerta en la que no esta suelta una cada 3,11 s, por turnos; la suya, ninguna', () => {
    const { loosed } = clock(peeking(), 3 * NIMDA.troopEveryMs, () => 0, 10);
    const count = (lane: number) => loosed.filter((troop) => troop.lane === lane).length;
    expect([0, 1, 2, 3, 4].map(count)).toEqual([0, 3, 3, 3, 3]);
    const times = loosed.filter((troop) => troop.lane === 3).map((troop) => troop.at);
    expect(times.map((at, i) => (i ? at - times[i - 1] : 3_110))).toEqual([3_110, 3_110, 3_110]);
  });

  it('por un carril cerrado ya no sale nadie, y con una sola puerta tampoco', () => {
    const one = clock(closeDoors(fight(), 1), 20_000);
    expect(one.loosed.some((troop) => troop.lane === 0)).toBe(false);
    expect(one.loosed.length).toBeGreaterThan(0);
    expect(clock(closeDoors(fight(), 4), 20_000).loosed).toEqual([]);
  });

  it('salen por el centro de su puerta, del nivel 5 al 8 y con el color de Nimda', () => {
    const start = peeking();
    let step = stepRound(start, 50, HOLE_X, () => 0.99);
    while (step.spawned.length === 0) step = stepRound(step.state, 50, HOLE_X, () => 0.99);
    const [troop] = step.spawned;
    expect(troop).toMatchObject({ x: 6.5, level: 8, variant: OUTBREAK });
    expect(step.events).toContainEqual({ type: 'doorUsed', cell: { lane: troop.lane, col: 6 }, enemyId: troop.id });
    expect(Object.keys(SCRIPT.levels ?? {}).map(Number)).toEqual([5, 6, 7, 8]);
  });

  it('a cada carril le tocan todas las tropas, no siempre la misma', () => {
    const { loosed } = clock(peeking(), 9_000 * 4, () => 0, 100);
    const kinds = new Set(loosed.filter((troop) => troop.lane === 3).map((troop) => troop.kind));
    expect(kinds).toEqual(new Set(NIMDA.troops));
  });

  it('con el tope de 60 no sale ninguna, y tampoco se quedan esperando fuera', () => {
    let state = peeking();
    while (state.enemies.length < CROWD.max) state = spawnEnemy(state, 'worm', 1, 8.5);
    const step = stepRound(state, NIMDA.troopEveryMs, HOLE_X, () => 0);
    expect(step.spawned).toEqual([]);
    expect(step.state.round.waiting).toEqual([]);
  });
});

describe('a pie (NI-09)', () => {
  it('sin puertas sale por la ultima, desde donde estaba, con sus 10 560 de vida', () => {
    const four = closeDoors(fight(), 4);
    const peek = clock(four, NIMDA.awayMs + 1_000).state;
    const { state, events } = clock(hurt(peek, boss(peek).hp - doorCloseHp(boss(peek), 5)), 50);
    expect(events.map((event) => event.type)).toEqual(['doorSlammed', 'bossAfoot']);
    expect(open(state)).toEqual([]);
    expect(isAfoot(boss(state)) && isEnraged(boss(state)) && !isOutOfReach(boss(state))).toBe(true);
    expect(boss(state)).toMatchObject({ x: 3.5, lane: boss(peek).lane });
    expect(boss(state).hp).toBeCloseTo(10_560);
    expect(holdsDoors(state)).toBe(false);
  });

  it('desde la columna 4 tarda unos 30 s en cruzar, y si cruza se pierde', () => {
    const start = closeDoors(fight(), 5);
    const almost = run(start, 28_000);
    expect(boss(almost.state).x).toBeCloseTo(3.5 - 0.12 * 28, 1);
    expect(almost.state.lives).toBeGreaterThan(0);
    const { state, events } = run(almost.state, 2_000);
    expect(events).toContainEqual(expect.objectContaining({ type: 'enemyEscaped', kind: 'nimda' }));
    expect(state.lives).toBe(0);
  });

  it('un muro lo para y lo muerde', () => {
    const start = closeDoors(fight(), 5);
    const { state, events } = run(sow(start, boss(start).lane, 1), 25_000);
    expect(boss(state).x).toBeGreaterThan(2);
    expect(events.filter((event) => event.type === 'bite').length).toBeGreaterThan(3);
  });

  it('al vencerlo caen todos con el y se gana el brote', () => {
    let state = spawnEnemy(closeDoors(fight(), 5), 'worm', 0, 8);
    state = { ...withBoss(state, { hp: 5, burn: { dps: 1_000, ms: 1_000 } as Enemy['burn'] }) };
    const { state: end, events } = run(state, 200);
    expect(events.filter((event) => event.type === 'enemyKilled')).toHaveLength(2);
    expect(troops(end)).toEqual([]);
    expect(end.round.phase).toBe('won');
  });
});

describe('se asoma en la ronda 7', () => {
  const seven = (elapsedMs: number, doors: Door[] = marked(4).map((door) => ({ ...door, stage: 'open' }))): MatchState => {
    const start = createMatch(0, LAST - 1, OUTBREAK);
    return { ...start, round: { ...start.round, phase: 'attack', doors, elapsedMs } };
  };

  it('un momento por una puerta y luego por otra; no es un enemigo', () => {
    const [first, second] = NIMDA.omen.shows;
    expect(doorOmen(seven(first.atMs - 1))).toBeNull();
    expect(doorOmen(seven(first.atMs + 100))).toEqual({ cell: { lane: first.lane, col: 4 }, ms: 100, totalMs: NIMDA.omen.peekMs });
    expect(doorOmen(seven(first.atMs + NIMDA.omen.peekMs))).toBeNull();
    expect(doorOmen(seven(second.atMs))?.cell.lane).toBe(second.lane);
    expect(second.lane).not.toBe(first.lane);
    // En la 7 estan las cinco puertas, asi que siempre hay una en ese carril; si se cerro, no sale.
    expect(outbreakScript(OUTBREAK).rounds[LAST - 1].doors?.count).toBe(BOARD.lanes);
    expect(doorOmen(seven(first.atMs, marked(4).map((door) => ({ ...door, stage: 'shut' }))))).toBeNull();
  });

  it('solo en el ataque de esa ronda: ni en su preparacion, ni en otra, ni en otro brote', () => {
    const at = seven(NIMDA.omen.shows[0].atMs);
    expect(doorOmen(at)).not.toBeNull();
    expect(doorOmen({ ...at, round: { ...at.round, phase: 'prep' } })).toBeNull();
    expect(doorOmen({ ...at, round: { ...at.round, index: LAST - 2 } })).toBeNull();
    expect(doorOmen({ ...at, round: { ...at.round, index: LAST } })).toBeNull();
    expect(doorOmen({ ...at, outbreak: 'codeRed' })).toBeNull();
  });
});

describe('la partida guardada (regla 8)', () => {
  it('con dos puertas cerradas sigue donde estaba', () => {
    const state = clock(closeDoors(fight(), 2), 700).state;
    const loaded = decodeSave(encodeSave(state, null, 0))?.match;
    expect(loaded).toEqual(state);
    expect(stage(loaded as MatchState).closed).toBe(2);
    expect(clock(loaded as MatchState, 5_000).state).toEqual(clock(state, 5_000).state);
  });

  it('una pelea que no puede ser se descarta', () => {
    const good = stage(peeking());
    expect(isDoorFight(good)).toBe(true);
    for (const bad of [null, {}, { ...good, stage: 'x' }, { ...good, ms: -1 }, { ...good, ms: good.stageMs + 1 }, { ...good, closed: 5 }, { ...good, closed: 6 }, { ...good, turns: 0.5 }, { ...good, stage: 'afoot' }]) {
      expect(isDoorFight(bad)).toBe(false);
    }
  });
});
