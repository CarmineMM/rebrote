import { describe, expect, it } from 'vitest';
import { BOARD, ENEMIES, MELISSA, MINE } from '../config/balance';
import { decodeSave, encodeSave } from '../save';
import type { Cell } from './board';
import { enemyMaxHp, isOutOfReach, spawnEnemy, statueSleepHp, stepCombat, type Enemy } from './combat';
import { cardPlay, createMatch, createMine, createPlant, type MatchState, type Sown } from './match';
import { boltDamage, createBolt } from './gadgets';
import { chooseHop, hopTarget } from './melissaFight';
import { roundCount } from './outbreaks';
import { createRound, roundScript, shoutLeadMs, stepRound, type RoundEvent } from './rounds';
import { SLEEPERS, isAsleep } from './sleepers';
import { advancesAt, chooseLanding, findStatue, landStatue, statueBlocks, statueColumnAt, wakeStatue } from './statue';
import { pendingKinds, refilledMaxHp, toppleReward } from './statueTopple';

/**
 * Melissa, la Mensajera (T-065; ML-01 a ML-16 cerradas por Carmine el 13 dic 2026), jefa del brote 6: espera en el tablero tras
 * su escudo con las reglas de la estatua de Michelangelo y lo suyo (vuela a cualquier otro carril, avanza en las rondas pares,
 * se posa en casillas libres y su escudo crece con tope), abre cada ataque con la corneta y el envio masivo, y en la ronda 8
 * pelea a saltos.
 */

const ID = 'melissa' as const;
const HOLE_X = BOARD.columns + 0.75;
const LAST_ROUND = roundCount(ID) - 1;
const FIRST = () => 0;
const SEND_AT = MELISSA.send.hornAtMs + MELISSA.send.hornMs;

const match = (index = 0, balance = 5000): MatchState => createMatch(balance, index, ID);

function sow(state: MatchState, cell: Cell, sown: Sown): MatchState {
  return { ...state, plants: state.plants.map((lane, l) => (l === cell.lane ? lane.map((s, c) => (c === cell.col ? sown : s)) : lane)) };
}

/** Llena la columna `col` salvo los carriles `except`. */
function fillColumn(state: MatchState, col: number, except: readonly number[] = []): MatchState {
  let next = state;
  for (let lane = 0; lane < BOARD.lanes; lane++) if (!except.includes(lane)) next = sow(next, { lane, col }, createPlant());
  return next;
}

function attack(state: MatchState, random = FIRST): { state: MatchState; events: readonly RoundEvent[]; spawned: readonly Enemy[] } {
  return stepRound(state, state.round.prepMs, HOLE_X, random);
}

const melissaOf = (state: MatchState): Enemy => findStatue(state) as Enemy;

/** Juega las rondas `0..upTo` dejando que vuele en cada una, sin tropas: devuelve en que casilla esta al empezar cada ataque. */
function flights(random: () => number, upTo = roundCount(ID) - 1): Cell[] {
  let state = match(0);
  const cells: Cell[] = [];
  for (let index = 0; index <= upTo; index++) {
    state = { ...state, round: createRound(ID, index) };
    state = attack(state, random).state;
    const melissa = melissaOf(state);
    cells.push({ lane: melissa.lane, col: Math.floor(melissa.x) });
    state = { ...state, enemies: [melissa] };
  }
  return cells;
}

/** Azar con semilla, para recorrer muchas partidas. */
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe('tras el escudo: donde aparece y a donde vuela (ML-02 a ML-04)', () => {
  it('aparece al empezar el ataque de la ronda 1 en la columna mas alejada, con su sombra marcada ya en la preparacion', () => {
    const prep = stepRound(match(0), 100, HOLE_X, FIRST);
    expect(prep.events).toContainEqual({ type: 'landingMarked', cell: { lane: 0, col: 8 } });
    const { state, events, spawned } = attack(prep.state);
    expect(MELISSA.startColumn).toBe(BOARD.columns - 1);
    expect(melissaOf(state)).toMatchObject({ kind: ID, lane: 0, x: 8.5, statue: { awake: false, refills: 0, flight: null } });
    expect(spawned.map((e) => e.kind)).toContain(ID);
    expect(events).toContainEqual(expect.objectContaining({ type: 'statueLanded', from: null, to: { lane: 0, col: 8 } }));
  });

  it('avanza una columna solo en las rondas pares: empieza la ronda 8 en la columna 5, con cuatro libres', () => {
    expect([...Array(roundCount(ID)).keys()].map((index) => advancesAt(ID, index))).toEqual([false, true, false, true, false, true, false, true]);
    expect([...Array(roundCount(ID)).keys()].map((index) => statueColumnAt(ID, index))).toEqual([8, 7, 7, 6, 6, 5, 5, 4]);
    expect(flights(FIRST).map((cell) => cell.col)).toEqual([8, 7, 7, 6, 6, 5, 5, 4]);
  });

  it('en cada cambio de ronda vuela a cualquier otro carril, al azar: nunca repite', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const cells = flights(seeded(seed));
      for (let i = 1; i < cells.length; i++) expect(cells[i].lane, `semilla ${seed}, ronda ${i + 1}`).not.toBe(cells[i - 1].lane);
    }
    // Desde el carril 0 puede ir a cualquiera de los otros cuatro, no solo al de al lado (Michelangelo).
    const reached = new Set<number>();
    for (let seed = 1; seed <= 40; seed++) reached.add(flights(seeded(seed), 1)[1].lane);
    expect(reached.size).toBeGreaterThan(2);
  });

  it('se posa en una casilla libre de su columna (ML-04): no aplasta si hay sitio', () => {
    // En la ronda 2, de la columna 8 a la 7; la 7 llena salvo el carril 3.
    let state = landStatue(match(1), { lane: 0, col: 8 }).state;
    state = fillColumn(state, 7, [3]);
    expect(chooseLanding(state, 1, FIRST)).toEqual({ lane: 3, col: 7 });
    const landed = attack(stepRound(state, 100, HOLE_X, FIRST).state).state;
    expect(melissaOf(landed)).toMatchObject({ lane: 3, x: 7.5 });
    expect(landed.plants.map((lane) => lane[7]).filter((sown) => sown !== null)).toHaveLength(4);
  });

  it('si la columna esta llena, aplasta lo de la casilla elegida, sin devolver nada', () => {
    let state = landStatue(match(1), { lane: 2, col: 8 }).state;
    state = fillColumn(state, 7);
    const prep = stepRound(state, 100, HOLE_X, FIRST).state;
    expect(prep.round.landing).toEqual({ lane: 0, col: 7 });
    const { state: landed, events } = attack(prep);
    expect(landed.plants[0][7]).toBeNull();
    expect(landed.balance).toBe(prep.balance);
    expect(events).toContainEqual(expect.objectContaining({ type: 'statueLanded', crushed: { lane: 0, col: 7 } }));
  });

  it('en la ronda 1 tambien busca una casilla libre', () => {
    const state = fillColumn(match(0), 8, [4]);
    expect(chooseLanding(state, 0, FIRST)).toEqual({ lane: 4, col: 8 });
  });

  it('una partida que empieza mas tarde la pone donde estaria tras sus vuelos', () => {
    expect(chooseLanding(match(5), 5, FIRST)).toEqual({ lane: 0, col: 5 });
  });
});

describe('su escudo (ML-05, ML-06, ML-07 y ML-16)', () => {
  it('5000 de vida, 5500 con la fuerza de todos', () => {
    expect(statueSleepHp(ID)).toBeCloseTo(5500, 6);
    const state = landStatue(match(1), { lane: 2, col: 6 }).state;
    expect(melissaOf(state).hp).toBeCloseTo(5500, 6);
  });

  it('al vaciarse vuelve lleno con un 8 % de su vida de partida por pieza que dispara, cada vez desde ella', () => {
    const start = statueSleepHp(ID);
    expect(refilledMaxHp(SLEEPERS.melissa, start, start, 10)).toBeCloseTo(9900, 6);
    // No se acumula: con las mismas piezas, otra vez lo mismo, aunque ya hubiera crecido.
    expect(refilledMaxHp(SLEEPERS.melissa, 9900, start, 10)).toBeCloseTo(9900, 6);
    expect(refilledMaxHp(SLEEPERS.melissa, 9900, start, 0)).toBeCloseTo(start, 6);
  });

  it('nunca pasa de 3 veces su vida de partida (16.500), ni tumbandola 7 veces con el tablero lleno', () => {
    let state = landStatue(match(1), { lane: 2, col: 8 }).state;
    for (let lane = 0; lane < BOARD.lanes; lane++) for (let col = 0; col < 8; col++) state = sow(state, { lane, col }, createPlant());
    for (let i = 0; i < 7; i++) {
      const melissa = melissaOf(state);
      state = { ...state, round: { ...state.round, phase: 'attack' }, enemies: [{ ...melissa, hp: 1, burn: { dps: 100, ms: 1000 } }] };
      state = stepCombat(state, 50).state;
    }
    expect(melissaOf(state).statue?.refills).toBe(7);
    expect(melissaOf(state).statue?.maxHp).toBeCloseTo(16_500, 6);
    expect(melissaOf(state).hp).toBeLessThanOrEqual(16_500);
  });

  it('vaciarlo en el ataque de las rondas 1 a 7 la tumba: la ronda se acaba con lo que faltaba y un 30 % mas', () => {
    let state = landStatue(match(2), { lane: 2, col: 7 }).state;
    state = { ...state, round: { ...state.round, phase: 'attack', elapsedMs: 3000, released: 1 } };
    state = spawnEnemy(state, 'copycat', 0, 6, undefined, 1, 5);
    const before = { ...state, enemies: state.enemies.map((e) => (e.kind === ID ? { ...e, hp: 1, burn: { dps: 100, ms: 1000 } } : e)) };
    const { state: after, events } = stepCombat(before, 50);
    expect(events).toContainEqual(expect.objectContaining({ type: 'statueRefilled', toppled: true, reward: toppleReward(before, ID) }));
    expect(after.enemies.map((e) => e.kind)).toEqual([ID]);
    expect(after.round.released).toBe(roundScript(ID, 2).groups.length);
  });

  it('en la ronda 8 y en la preparacion no la tumba: suelta 25', () => {
    let state = landStatue(match(LAST_ROUND), { lane: 2, col: 4 }).state;
    state = { ...state, enemies: state.enemies.map((e) => ({ ...e, hp: 1, burn: { dps: 100, ms: 1000 } })) };
    expect(stepCombat(state, 50).events).toContainEqual(expect.objectContaining({ type: 'statueRefilled', toppled: false, reward: 25 }));
    const attacking = { ...state, round: { ...state.round, phase: 'attack' as const } };
    expect(stepCombat(attacking, 50).events).toContainEqual(expect.objectContaining({ type: 'statueRefilled', toppled: false, reward: 25 }));
  });

  it('tapa su carril: las balas chocan con el escudo', () => {
    let state = landStatue(match(1), { lane: 2, col: 6 }).state;
    state = spawnEnemy({ ...state, round: { ...state.round, phase: 'attack' } }, 'copycat', 2, 8, undefined, 1, 1);
    state = { ...state, bullets: [{ id: 99, lane: 2, x: 5.9, damage: 50, effect: null }] };
    const { state: after, events } = stepCombat(state, 50);
    expect(events).toContainEqual(expect.objectContaining({ type: 'hit', enemyId: melissaOf(state).id }));
    expect(after.enemies.find((e) => e.kind === 'copycat')?.hp).toBe(enemyMaxHp('copycat', 1));
  });

  it('el virote de la ballesta da al escudo y sigue a los de detras (ML-06)', () => {
    let state = landStatue(match(1), { lane: 2, col: 6 }).state;
    state = spawnEnemy({ ...state, round: { ...state.round, phase: 'attack' } }, 'copycat', 2, 7.5, undefined, 1, 1);
    state = { ...state, bolts: [{ ...createBolt(99, { lane: 2, col: 5 }), x: 5.9 }] };
    const { events } = stepCombat(state, 400);
    const hits = events.filter((e) => e.type === 'boltHit');
    const copycat = state.enemies.find((e) => e.kind === 'copycat') as Enemy;
    expect(hits).toEqual([
      expect.objectContaining({ enemyId: melissaOf(state).id, order: 0, damage: boltDamage(0) }),
      expect.objectContaining({ enemyId: copycat.id, order: 1, damage: boltDamage(1) }),
    ]);
  });

  it('ocupa su casilla: no se siembra ni se monta ahi', () => {
    const state = landStatue(match(1), { lane: 2, col: 6 }).state;
    expect(statueBlocks(state, { lane: 2, col: 6 })).toBe(true);
    expect(cardPlay(state, 'shooter', { lane: 2, col: 6 }).blocker).toBe('occupied');
    expect(cardPlay(state, 'shooter', { lane: 2, col: 5 }).blocker).toBeNull();
  });

  it('las minas no la detectan tras el escudo; no cuenta para acabar la ronda', () => {
    let state = landStatue(match(1), { lane: 2, col: 6 }).state;
    state = sow(state, { lane: 2, col: 5 }, createMine('fire'));
    state = { ...state, round: { ...state.round, phase: 'attack' } };
    for (let i = 0; i < 20; i++) state = stepCombat(state, 50).state;
    expect(state.plants[2][5]).toMatchObject({ kind: 'mine', fuseMs: null });
    expect(MINE.detectRadius).toBeGreaterThan(0.5);
    expect(isAsleep(melissaOf(state))).toBe(true);
    const groups = roundScript(ID, 1).groups.length;
    const cleared = stepRound({ ...state, round: { ...state.round, released: groups, waiting: [] } }, 16, HOLE_X, FIRST);
    expect(cleared.events.map((event) => event.type)).toEqual(['roundCleared', 'roundStarted']);
  });
});

describe('el envio masivo (ML-08 y ML-09)', () => {
  /** El ataque de la ronda `index` paso a paso de 50 ms hasta `untilMs`, con lo que salio y lo que grito, con su hora. */
  function play(index: number, untilMs: number) {
    let state = stepRound(match(index), 100, HOLE_X, FIRST).state;
    const log: { ms: number; event: RoundEvent }[] = [];
    const spawned: { ms: number; enemy: Enemy }[] = [];
    let step = attack(state);
    state = step.state;
    let ms = 0;
    for (;;) {
      for (const event of step.events) log.push({ ms, event });
      for (const enemy of step.spawned) spawned.push({ ms, enemy });
      if (ms >= untilMs) break;
      step = stepRound(state, 50, HOLE_X, FIRST);
      state = step.state;
      ms += 50;
    }
    return { state, log, spawned };
  }

  it('la corneta empieza con el ataque ya posada (0,8 s), dura 1,5 s y al acabar salen cinco tropas, una por carril, a la vez', () => {
    const { log, spawned } = play(0, 3000);
    const shout = log.find((entry) => entry.event.type === 'shout');
    expect(shout?.event).toEqual({ type: 'shout', shout: 'mail' });
    expect(shout?.ms).toBe(MELISSA.send.hornAtMs);
    expect(shoutLeadMs('mail')).toBe(1500);
    const troops = spawned.filter((entry) => entry.enemy.kind !== ID);
    expect(troops).toHaveLength(5);
    expect(new Set(troops.map((entry) => entry.ms))).toEqual(new Set([SEND_AT]));
    expect(troops.map((entry) => entry.enemy.lane).sort()).toEqual([0, 1, 2, 3, 4]);
    // Un solo grito por ronda, antes de que salgan.
    expect(log.filter((entry) => entry.event.type === 'shout')).toHaveLength(1);
  });

  it('salen al 50 % de su paso, con la tropa y el nivel de cada ronda', () => {
    // La tropa y el nivel de los carriles 0 a 4: donde se mezclan dos, el 1 y el 3 llevan la mas fuerte (0.30.18).
    const expected: [string, number[]][] = [
      ['copycat', [3, 3, 3, 3, 3]],
      ['copycat', [3, 3, 3, 3, 3]],
      ['copycat', [3, 4, 3, 4, 3]],
      ['copycat', [3, 4, 3, 4, 3]],
      ['copycatSpitter', [4, 4, 4, 4, 4]],
      ['copycatSpitter', [4, 4, 4, 4, 4]],
      ['copycatSpitter', [4, 5, 4, 5, 4]],
      ['copycatArmored', [5, 5, 5, 5, 5]],
    ];
    for (let index = 0; index < roundCount(ID); index++) {
      const { groups } = roundScript(ID, index);
      const mail = groups.filter((group) => group.atMs === SEND_AT);
      const [kind, levels] = expected[index];
      expect(mail.every((group) => group.kind === kind && group.haste === 0.5), `ronda ${index + 1}`).toBe(true);
      expect([0, 1, 2, 3, 4].map((lane) => mail.filter((group) => group.lanes.includes(lane)).map((group) => group.level)), `ronda ${index + 1}`).toEqual(levels.map((level) => [level]));
      // Va lo primero, con un solo grito.
      expect(mail.map((group) => group.shout)).toEqual(mail.length === 1 ? ['mail'] : ['mail', undefined]);
      expect(groups.slice(0, mail.length)).toEqual(mail);
    }
    const troops = play(4, 2400).spawned.filter((entry) => entry.enemy.kind !== ID);
    expect(troops.every((entry) => entry.enemy.haste === 0.5 && entry.enemy.level === 4 && entry.enemy.kind === 'copycatSpitter')).toBe(true);
  });

  it('las copias de los Copycat del envio heredan lo lento', () => {
    let state = spawnEnemy({ ...match(0), round: { ...match(0).round, phase: 'attack' } }, 'copycat', 1, 6, undefined, 0.5, 3);
    state = { ...state, enemies: state.enemies.map((e) => ({ ...e, hp: 1, burn: { dps: 100, ms: 1000 } })) };
    const { events } = stepCombat(state, 50);
    const cloned = events.find((event) => event.type === 'cloned');
    expect(cloned?.type === 'cloned' && cloned.clone.haste).toBe(0.5);
  });

  it('tumbada mientras suena la corneta: el envio cuenta como lo que faltaba por salir y ya no sale ni vuelve a sonar', () => {
    const { state } = play(1, 1000);
    expect(pendingKinds(state).filter((kind) => kind === 'copycat').length).toBeGreaterThanOrEqual(5);
    const before = { ...state, enemies: state.enemies.map((e) => ({ ...e, hp: 1, burn: { dps: 100, ms: 1000 } })) };
    const toppled = stepCombat(before, 50).state;
    const next = stepRound(toppled, 2000, HOLE_X, FIRST);
    expect(next.spawned).toEqual([]);
    expect(next.events.some((event) => event.type === 'shout')).toBe(false);
  });
});

describe('la pelea a saltos (ML-10 y ML-11)', () => {
  /** La ronda 8 con Melissa despierta en `cell` (pelea recien empezada). */
  function fighting(cell: Cell = { lane: 2, col: 4 }): MatchState {
    const landed = landStatue(match(LAST_ROUND), cell).state;
    const woken = wakeStatue(landed).state;
    return { ...woken, round: { ...woken.round, phase: 'attack' } };
  }

  /** Avanza el combate `ms` en pasos de 50, con lo que paso. */
  function run(state: MatchState, ms: number, random = FIRST) {
    let current = state;
    const events = [];
    for (let t = 0; t < ms; t += 50) {
      const step = stepCombat(current, 50, random);
      current = step.state;
      events.push(...step.events);
    }
    return { state: current, events };
  }

  it('tras su escolta (dos Minstrel de nivel 5) suelta el escudo en la ronda 8, con 8800 de vida', () => {
    const groups = roundScript(ID, LAST_ROUND).groups;
    const boss = groups.findIndex((group) => group.kind === ID);
    expect(groups[boss - 1]).toMatchObject({ kind: 'minstrel', lanes: [1, 3], level: 5 });
    expect(ENEMIES.melissa.hp).toBe(8000);
    let state = landStatue(match(LAST_ROUND), { lane: 2, col: 4 }).state;
    state = { ...state, round: { ...state.round, phase: 'attack', elapsedMs: groups[boss].atMs - 10, released: boss } };
    const { state: after, events } = stepRound(state, 50, HOLE_X, FIRST);
    expect(events).toContainEqual({ type: 'statueWoke', enemyId: melissaOf(state).id });
    expect(melissaOf(after).hp).toBeCloseTo(8800, 6);
    expect(melissaOf(after).statue).toMatchObject({ awake: true, maxHp: expect.closeTo(8800, 6), flight: { stage: 'rest', from: { lane: 2, col: 4 } } });
  });

  it('cada 12 s en tierra salta una columna hacia la salida, a otro carril, con su sombra marcada 2 s antes', () => {
    const { everyMs, warnMs, airMs } = MELISSA.fight;
    const state = fighting();
    const rest = run(state, everyMs - warnMs - 50);
    expect(rest.events.some((event) => event.type === 'flightWarned')).toBe(false);
    const warned = run(rest.state, 100);
    expect(warned.events).toContainEqual(expect.objectContaining({ type: 'flightWarned', from: { lane: 2, col: 4 }, to: { lane: 0, col: 3 }, warnMs }));
    const flew = run(warned.state, warnMs);
    expect(flew.events).toContainEqual(expect.objectContaining({ type: 'flew', to: { lane: 0, col: 3 } }));
    expect(isOutOfReach(melissaOf(flew.state))).toBe(true);
    const landed = run(flew.state, airMs);
    expect(landed.events).toContainEqual(expect.objectContaining({ type: 'flightLanded', cell: { lane: 0, col: 3 }, crushed: false }));
    expect(melissaOf(landed.state)).toMatchObject({ lane: 0, x: 3.5 });
    expect(isOutOfReach(melissaOf(landed.state))).toBe(false);
  });

  it('salta a una casilla libre si la hay; si no, aplasta', () => {
    const plants = fillColumn(match(LAST_ROUND), 3, [4]).plants;
    expect(chooseHop(plants, { lane: 2, col: 4 }, FIRST)).toEqual({ lane: 4, col: 3 });
    const full = fillColumn(match(LAST_ROUND), 3).plants;
    expect(chooseHop(full, { lane: 2, col: 4 }, FIRST)).toEqual({ lane: 0, col: 3 });
    expect(chooseHop(full, { lane: 0, col: 0 }, FIRST)).toBeNull();
    let state = fighting();
    state = fillColumn(state, 3);
    const { state: after, events } = run(state, MELISSA.fight.everyMs + MELISSA.fight.airMs + 100);
    expect(events).toContainEqual(expect.objectContaining({ type: 'flightLanded', crushed: true }));
    expect(events).toContainEqual({ type: 'plantDestroyed', cell: { lane: 0, col: 3 } });
    expect(after.plants[0][3]).toBeNull();
  });

  it('su sombra (`hopTarget`) marca la casilla a la que va mientras avisa y mientras vuela; posada, ninguna', () => {
    const { everyMs, warnMs, airMs } = MELISSA.fight;
    const state = fighting();
    expect(hopTarget(state)).toBeNull();
    const warned = run(state, everyMs - warnMs + 50).state;
    expect(hopTarget(warned)).toEqual({ lane: 0, col: 3 });
    const flying = run(warned, warnMs).state;
    expect(hopTarget(flying)).toEqual({ lane: 0, col: 3 });
    expect(hopTarget(run(flying, airMs).state)).toBeNull();
    // Desde la columna de la salida no hay casilla: el salto la saca del jardin.
    expect(hopTarget(run(fighting({ lane: 2, col: 0 }), everyMs - warnMs + 50).state)).toBeNull();
  });

  it('en el aire no le dan las balas: siguen a lo de detras', () => {
    const { everyMs, warnMs } = MELISSA.fight;
    let state = run(fighting(), everyMs + 50).state;
    expect(melissaOf(state).statue?.flight?.stage).toBe('air');
    state = { ...state, bullets: [{ id: 99, lane: 0, x: 2.9, damage: 50, effect: null }] };
    const hp = melissaOf(state).hp;
    const after = run(state, 200);
    expect(melissaOf(after.state).hp).toBe(hp);
    expect(warnMs).toBe(2000);
  });

  it('posada, las minas si la detectan', () => {
    let state = fighting({ lane: 2, col: 4 });
    state = sow(state, { lane: 2, col: 3 }, createMine('fire'));
    const after = run(state, 100).state;
    expect(after.plants[2][3]).toMatchObject({ kind: 'mine' });
    expect((after.plants[2][3] as { fuseMs: number | null }).fuseMs).not.toBeNull();
  });

  it('ocupa la casilla en la que esta posada', () => {
    const state = fighting({ lane: 2, col: 4 });
    expect(statueBlocks(state, { lane: 2, col: 4 })).toBe(true);
  });

  it('si salta desde la columna de la salida, se va y se pierde la partida', () => {
    const state = fighting({ lane: 2, col: 0 });
    const { everyMs, airMs } = MELISSA.fight;
    const warned = run(state, everyMs - 1000);
    expect(warned.events).toContainEqual(expect.objectContaining({ type: 'flightWarned', to: null }));
    const gone = run(warned.state, 1000 + airMs + 100);
    expect(gone.events).toContainEqual(expect.objectContaining({ type: 'enemyEscaped', kind: ID }));
    expect(gone.state.lives).toBe(0);
  });

  it('al vencerla caen todos con ella y se gana el brote', () => {
    let state = fighting();
    state = spawnEnemy(state, 'copycatArmored', 1, 7, undefined, 0.5, 10);
    state = { ...state, round: { ...state.round, released: roundScript(ID, LAST_ROUND).groups.findIndex((g) => g.kind === ID) + 1 } };
    state = { ...state, enemies: state.enemies.map((e) => (e.kind === ID ? { ...e, hp: 1, burn: { dps: 100, ms: 1000 } } : e)) };
    const fallen = stepCombat(state, 50);
    expect(fallen.state.enemies).toEqual([]);
    const won = stepRound(fallen.state, 16, HOLE_X, FIRST);
    expect(won.events).toContainEqual({ type: 'won' });
  });

  it('la partida guardada conserva su pelea', () => {
    const state = run(fighting(), MELISSA.fight.everyMs - 500).state;
    expect(melissaOf(state).statue?.flight?.stage).toBe('warn');
    const saved = decodeSave(encodeSave(state, null, 1));
    expect(saved?.match.enemies).toEqual(state.enemies);
  });
});
