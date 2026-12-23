import { describe, expect, it } from 'vitest';
import { BOARD, CODE_RED, CROWD, ENEMIES, ICE, OUTBREAKS, OVERLOAD } from '../config/balance';
import { decodeSave, encodeSave } from '../save';
import { enemyDamage, enemyMaxHp, isBoss, isEnraged, overloadFill, spawnEnemy, stepCombat, type CombatEvent, type Enemy, type EnemyKind } from './combat';
import { immunitiesOf } from './immunity';
import { createMatch, createMine, type MatchState, type Sown } from './match';
import { outbreakScript, roundCount } from './outbreaks';
import { createIceBlock } from './powers';
import { roundHaste, stepRound, type RoundEvent } from './rounds';
import { isEbbing, isLowTide, newTide, stepTide, tideHaste, tideStageMs, type Tide, type TideEvent } from './tide';

/**
 * Code Red, la Marea Roja (T-089): pleamar y bajamar. CE-03, cerrada por Carmine el 22 dic 2026; CE-04 a CE-06, el 23 dic 2026,
 * con las oleadas de enfurecido ajustadas con la simulacion.
 */

const OUTBREAK = 'codeRed' as const;
const LAST = roundCount(OUTBREAK) - 1;
const HOLE_X = BOARD.columns + 0.75;
const SCRIPT = outbreakScript(OUTBREAK).rounds[LAST];
const LOW: Tide = { stage: 'low', ms: 6_000, stageMs: 6_000, waveMs: CODE_RED.waveEveryMs.calm, waves: 4, enraged: false };

/** La pelea sin nadie mas que el: el guion ya salio entero. */
function fight(tide: Tide = newTide(), x = 7): MatchState {
  const start = createMatch(0, LAST, OUTBREAK);
  const state: MatchState = { ...start, round: { ...start.round, phase: 'attack', elapsedMs: 16_000, released: SCRIPT.groups.length, tide } };
  return spawnEnemy(state, 'codeRed', 2, x);
}

function sow(state: MatchState, lane: number, col: number, sown: Sown): MatchState {
  return { ...state, plants: state.plants.map((row, l) => (l === lane ? row.map((cell, c) => (c === col ? sown : cell)) : row)) };
}

/** Avanza la ronda y el combate, como la escena. */
function run(state: MatchState, ms: number, stepMs = 50) {
  const events: Array<CombatEvent | RoundEvent> = [];
  let current = state;
  for (let t = 0; t < ms; t += stepMs) {
    const round = stepRound(current, stepMs, HOLE_X, () => 0);
    const combat = stepCombat(round.state, stepMs, () => 0);
    events.push(...round.events, ...combat.events);
    current = combat.state;
  }
  return { state: current, events };
}

/** Solo el reloj de la marea, con lo que paso y cuando. */
function clock(tide: Tide, ms: number, enraged = false, stepMs = 50) {
  const log: Array<{ at: number; event: TideEvent }> = [];
  let current = tide;
  for (let t = stepMs; t <= ms; t += stepMs) {
    const step = stepTide(current, stepMs, enraged);
    current = step.tide;
    for (const event of step.events) log.push({ at: t, event });
  }
  return { tide: current, log };
}

const boss = (state: MatchState) => state.enemies.find((enemy) => enemy.kind === 'codeRed') as Enemy;
const troops = (state: MatchState) => state.enemies.filter((enemy) => !isBoss(enemy.kind));

describe('el ciclo de la marea (CE-04)', () => {
  it('empieza subiendo: 16 s de pleamar con cuatro oleadas, y 6 s de bajamar sin ninguna', () => {
    const { log } = clock(newTide(), 22_000);
    expect(log).toEqual([
      { at: 3_500, event: { type: 'tideWave', kind: 'worm' } },
      { at: 7_000, event: { type: 'tideWave', kind: 'worm' } },
      { at: 10_500, event: { type: 'tideWave', kind: 'armored' } },
      { at: 14_000, event: { type: 'tideWave', kind: 'worm' } },
      { at: 15_000, event: { type: 'tideWarned', to: 'low' } },
      { at: 16_000, event: { type: 'tideTurned', stage: 'low' } },
      { at: 21_000, event: { type: 'tideWarned', to: 'high' } },
      { at: 22_000, event: { type: 'tideTurned', stage: 'high' } },
    ]);
  });

  it('una de cada tres oleadas es de acorazados, contando las de todas las mareas', () => {
    const kinds = clock(newTide(), 5 * 22_000).log.flatMap(({ event }) => (event.type === 'tideWave' ? [event.kind] : []));
    expect(kinds).toHaveLength(20);
    kinds.forEach((kind, i) => expect(kind, `oleada ${i + 1}`).toBe(i % 3 === 2 ? 'armored' : 'worm'));
  });

  it('da lo mismo en un paso largo que en muchos cortos', () => {
    const long = stepTide(newTide(), 60_000, false);
    const short = clock(newTide(), 60_000);
    expect(long.tide).toEqual(short.tide);
    expect(long.events).toEqual(short.log.map(({ event }) => event));
  });

  it('avisa un segundo antes de cada cambio', () => {
    expect(CODE_RED.warnMs).toBe(1_000);
    const { log } = clock(newTide(), 100_000);
    const times = (type: TideEvent['type']) => log.filter(({ event }) => event.type === type).map(({ at }) => at);
    expect(times('tideWarned')).toHaveLength(times('tideTurned').length);
    times('tideTurned').forEach((at, i) => expect(at - times('tideWarned')[i]).toBe(1_000));
  });
});

describe('enfurecido (CE-06)', () => {
  it('por debajo de la mitad de la vida lo dice una vez, y las oleadas ya van mas seguidas; la etapa en curso acaba cuando tocaba', () => {
    const { log } = clock(newTide(), 16_000, true);
    expect(log[0]).toEqual({ at: 50, event: { type: 'tideEnraged' } });
    expect(log.filter(({ event }) => event.type === 'tideEnraged')).toHaveLength(1);
    const waves = log.filter(({ event }) => event.type === 'tideWave').map(({ at }) => at);
    // La primera ya iba en camino; desde ahi, a su ritmo.
    expect(waves.slice(0, 3)).toEqual([3_500, 5_750, 8_000]);
    expect(log.at(-1)).toEqual({ at: 16_000, event: { type: 'tideTurned', stage: 'low' } });
  });

  it('desde la siguiente, 5 s de bajamar y 20 s de pleamar, con tres oleadas de acorazados de cada cuatro', () => {
    expect([tideStageMs('high', true), tideStageMs('low', true)]).toEqual([20_000, 5_000]);
    const low = clock({ ...LOW, ms: 5_000, stageMs: 5_000, waves: 0, enraged: true }, 25_000, true).log;
    expect(low.filter(({ event }) => event.type === 'tideTurned').map(({ at }) => at)).toEqual([5_000, 25_000]);
    const waves = low.filter(({ event }) => event.type === 'tideWave');
    expect(waves[0].at).toBe(5_000 + CODE_RED.waveEveryMs.enraged);
    expect(waves).toHaveLength(8);
    expect(waves.filter(({ event }) => event.type === 'tideWave' && event.kind === 'armored')).toHaveLength(6);
  });

  it('no vuelve atras aunque algo lo cure', () => {
    const angry = stepTide(newTide(), 50, true).tide;
    expect(stepTide(angry, 50, false).tide.enraged).toBe(true);
  });

  it('lo enfurece la vida que le queda', () => {
    const state = fight();
    const hurt = (share: number): MatchState => ({ ...state, enemies: state.enemies.map((e) => ({ ...e, hp: enemyMaxHp('codeRed') * share })) });
    expect(isEnraged(boss(hurt(0.51)))).toBe(false);
    expect(isEnraged(boss(hurt(0.5)))).toBe(true);
    expect(stepRound(hurt(0.51), 50, HOLE_X).events).toEqual([]);
    const step = stepRound(hurt(0.5), 50, HOLE_X);
    expect(step.events).toEqual([{ type: 'tideEnraged' }]);
    expect(step.state.round.tide?.enraged).toBe(true);
  });
});

describe('sus numeros (CE-05)', () => {
  it('45.000 de vida, 0,07 casillas por segundo, sin recompensa y muerde como un acorazado de nivel 5', () => {
    expect(ENEMIES.codeRed).toMatchObject({ hp: 45_000, speed: 0.07, reward: 0, attack: 'bite' });
    expect(enemyMaxHp('codeRed')).toBeCloseTo(49_500);
    expect(enemyDamage({ kind: 'codeRed', level: 1 })).toBeCloseTo(enemyDamage({ kind: 'armored', level: CODE_RED.level }), 0);
  });
});

describe('como entra en la ronda 8', () => {
  it('a los 16 s, tras cinco acorazados y dos Bricks de nivel 5, por el carril del centro', () => {
    const at = SCRIPT.groups.findIndex((group) => group.kind === 'codeRed');
    expect(at).toBe(SCRIPT.groups.length - 1);
    expect(SCRIPT.groups[at]).toMatchObject({ atMs: 16_000, lanes: [2] });
    const before = SCRIPT.groups.slice(0, at);
    const count = (kind: EnemyKind) => before.reduce((sum, group) => sum + (group.kind === kind ? group.lanes.length : 0), 0);
    expect([count('armored'), count('brick')]).toEqual([5, 2]);
    expect(before.every((group) => group.level === 5)).toBe(true);
    expect(before.find((group) => group.shout === 'escort')?.kind).toBe('armored');
  });

  it('anda a su paso, 0,07, sin el +45 % de la ronda, y la marea empieza con el', () => {
    const prep = createMatch(0, LAST, OUTBREAK);
    let state = stepRound(prep, prep.round.prepMs, HOLE_X, () => 0).state;
    state = stepRound(state, 15_950, HOLE_X, () => 0).state;
    expect(state.round.tide).toBeNull();
    state = stepRound(state, 100, HOLE_X, () => 0).state;
    expect(roundHaste(OUTBREAK, LAST)).toBe(1.45);
    expect(boss(state).haste).toBe(1);
    expect(state.round.tide).toMatchObject({ stage: 'high', ms: 15_950 });
    const from = boss(state).x;
    expect(from - boss(stepCombat(state, 1_000, () => 0).state).x).toBeCloseTo(0.07);
  });
});

describe('pleamar', () => {
  it('saca una oleada de cinco, una por carril, de nivel 5, con el color del brote y acelerada como la ronda', () => {
    const { state, events } = run(fight(), 3_500);
    expect(events).toContainEqual({ type: 'tideWave', kind: 'worm' });
    expect(troops(state).map((enemy) => enemy.lane).sort()).toEqual([0, 1, 2, 3, 4]);
    for (const enemy of troops(state)) expect(enemy).toMatchObject({ kind: 'worm', level: 5, haste: 1.45, variant: OUTBREAK });
  });

  it('muerde lo que lo para, y es inmune a frenarse', () => {
    const walled = sow(fight(newTide(), 5.3), 2, 4, createIceBlock());
    const { events } = run(walled, 3_000);
    expect(events).toContainEqual(expect.objectContaining({ type: 'bite', enemyId: boss(walled).id }));
    expect(immunitiesOf(walled)).toEqual(['slow']);
    const mined = stepCombat(sow(fight(newTide(), 5), 2, 4, { ...createMine('ice'), fuseMs: 10 }), 10).state;
    expect(boss(mined).slow).toBeNull();
  });
});

describe('bajamar (CE-03)', () => {
  it('duerme: ni anda ni muerde, aunque tenga un muro delante', () => {
    const walled = sow(fight(LOW, 5.3), 2, 4, createIceBlock());
    const { state, events } = run(walled, 5_900);
    expect(boss(state).x).toBe(5.3);
    expect(events.filter((event) => event.type === 'bite')).toEqual([]);
    expect(isEbbing(boss(state), LOW)).toBe(true);
    expect(isEbbing({ kind: 'armored' }, LOW)).toBe(false);
  });

  it('no saca oleadas, y lo que esperaba fuera por el tope sigue fuera hasta que sube', () => {
    const waiting = [{ kind: 'worm', lane: 0, level: 5, haste: 1.45, door: false }] as const;
    const state = fight(LOW);
    const { state: low, events } = run({ ...state, round: { ...state.round, waiting } }, 5_900);
    expect(events.filter((event) => event.type === 'tideWave')).toEqual([]);
    expect(low.round.waiting).toHaveLength(1);
    expect(troops(low)).toEqual([]);
    expect(troops(run(low, 200).state)).toHaveLength(1);
  });

  it('nadie es inmune: una mina de hielo frena a las tropas y a el', () => {
    let state = spawnEnemy(fight(LOW, 5), 'worm', 1, 5, undefined, 1.45, 5);
    expect(immunitiesOf(state)).toEqual([]);
    state = stepCombat(sow(state, 2, 4, { ...createMine('ice'), fuseMs: 10 }), 10).state;
    expect(state.enemies.map((enemy) => enemy.slow?.amount)).toEqual([ICE.blastSlow, ICE.blastSlow]);
  });

  it('la que estalla justo antes de subir frena sus 4 s enteros, aunque la marea suba', () => {
    let state = spawnEnemy(fight({ ...LOW, ms: 100 }), 'worm', 0, 8, undefined, 1.45, 5);
    state = stepCombat(sow(state, 0, 8, { ...createMine('ice'), fuseMs: 10 }), 10).state;
    const worm = (s: MatchState) => s.enemies.find((enemy) => enemy.kind === 'worm') as Enemy;
    expect(ICE.blastSlowMs).toBe(4_000);
    const later = run(state, 3_800).state;
    expect(later.round.tide?.stage).toBe('high');
    expect(worm(later).slow?.amount).toBe(ICE.blastSlow);
    expect(worm(run(later, 300).state).slow).toBeNull();
  });

  it('las tropas pierden lo que las acelera la ronda y lo recuperan al subir', () => {
    const state = spawnEnemy(fight(LOW), 'worm', 0, 8, undefined, 1.45, 5);
    const walked = (s: MatchState) => {
      const worm = (m: MatchState) => m.enemies.find((enemy) => enemy.kind === 'worm') as Enemy;
      return worm(s).x - worm(stepCombat(s, 1_000, () => 0).state).x;
    };
    expect(walked(state)).toBeCloseTo(ENEMIES.worm.speed);
    expect(walked({ ...state, round: { ...state.round, tide: newTide() } })).toBeCloseTo(ENEMIES.worm.speed * 1.45);
    expect(tideHaste({ kind: 'worm', haste: 1.45 }, null)).toBe(1.45);
  });

  it('la sobrecarga sigue: ni la apaga la bajamar ni la cuenta el', () => {
    let state = fight(LOW);
    expect(overloadFill(state)).toBe(0);
    for (let i = 0; i < 14; i++) state = spawnEnemy(state, 'worm', i % BOARD.lanes, 8, undefined, 1.45, 5);
    const lit = stepCombat(state, 50, () => 0).state;
    expect(lit.overload).toBe(true);
    const worm = (m: MatchState) => m.enemies.find((enemy) => enemy.kind === 'worm') as Enemy;
    expect(worm(lit).x - worm(stepCombat(lit, 1_000, () => 0).state).x).toBeCloseTo(ENEMIES.worm.speed * OVERLOAD.haste);
  });
});

describe('el tope de enemigos', () => {
  it('las oleadas que no caben esperan fuera', () => {
    let state = fight({ ...newTide(), waveMs: 50 });
    while (state.enemies.length < CROWD.max - 2) state = spawnEnemy(state, 'worm', state.enemies.length % BOARD.lanes, 8.5, undefined, 1, 5);
    const { state: after } = stepRound(state, 50, HOLE_X, () => 0);
    expect(after.enemies).toHaveLength(CROWD.max);
    expect(after.round.waiting).toHaveLength(3);
  });
});

describe('como acaba', () => {
  it('si cruza el jardin, se pierde', () => {
    const { state } = run(fight(newTide(), -0.5), 6_000);
    expect(state.lives).toBe(0);
  });

  it('al caer, caen todos con el, la marea se acaba y se gana el brote', () => {
    let state = spawnEnemy(fight({ ...LOW, stage: 'high' }), 'armored', 0, 6, undefined, 1.45, 5);
    state = { ...state, enemies: state.enemies.map((enemy) => (enemy.kind === 'codeRed' ? { ...enemy, hp: 1 } : enemy)) };
    state = sow(state, 2, 7, { ...createMine('fire'), fuseMs: 10 });
    const { state: after, events } = run(state, 200);
    expect(after.enemies).toEqual([]);
    expect(events).toContainEqual({ type: 'won' });
    expect(after.round.tide).toBeNull();
  });
});

describe('guardar y cargar', () => {
  it('en mitad de la bajamar sigue donde estaba', () => {
    const { state } = run(spawnEnemy(fight(LOW), 'worm', 0, 8, undefined, 1.45, 5), 2_000);
    const loaded = decodeSave(encodeSave(state, null, 0))?.match as MatchState;
    expect(loaded.round.tide).toEqual({ ...LOW, ms: 4_000 });
    expect(run(loaded, 5_000)).toEqual(run(state, 5_000));
  });

  it('una marea que no se entiende no se carga', () => {
    const state = fight();
    const broken = (tide: unknown) => ({ ...state, round: { ...state.round, tide } }) as MatchState;
    expect(decodeSave(encodeSave(state, null, 0))).not.toBeNull();
    for (const tide of [undefined, {}, { ...LOW, stage: 'media' }, { ...LOW, ms: 9_000 }, { ...LOW, waves: 1.5 }, { ...LOW, enraged: 1 }]) {
      expect(decodeSave(encodeSave(broken(tide), null, 0))).toBeNull();
    }
  });
});

describe('en los demas brotes no hay marea', () => {
  it('ni en sus rondas ni con su jefe', () => {
    for (const outbreak of OUTBREAKS.filter(({ id }) => id !== OUTBREAK)) {
      const last = roundCount(outbreak.id) - 1;
      const prep = createMatch(0, last, outbreak.id);
      let state = stepRound(prep, prep.round.prepMs, HOLE_X, () => 0).state;
      state = stepRound(state, 300_000, HOLE_X, () => 0).state;
      expect(state.round.tide, outbreak.id).toBeNull();
      expect(isLowTide(state.round.tide)).toBe(false);
    }
  });
});
