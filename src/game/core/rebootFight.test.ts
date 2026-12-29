import { describe, expect, it } from 'vitest';
import { BOARD, ENEMIES, OUTBREAKS, REBOOT, SASSER } from '../config/balance';
import { decodeSave, encodeSave } from '../save';
import { enemyDamage, enemyMaxHp, isBoss, isEnraged, spawnEnemy, stepCombat, type Enemy, type EnemyKind } from './combat';
import { createMatch, createMine, createPlant, createWall, type MatchState, type Sown } from './match';
import { placeIceWall, throwGrenade } from './powers';
import { cancelCost, cancelProgress, isHalted, isRebootEnraged, isRebootFight, newRebootFight, rebootPauseMs, type RebootFight, type RebootFightEvent } from './rebootFight';
import { createRound, stepRound, type RoundStep } from './rounds';

/** La pelea de Sasser (T-101; SS-07 a SS-09, cerradas por Carmine el 23 dic 2026), en la ronda 8 del brote 10. */

const HOLE_X = BOARD.columns + 0.75;
const MIDDLE = () => 0.5;
const ROUND = 7;
const GROUPS = OUTBREAKS.find((outbreak) => outbreak.id === 'sasser')!.rounds[ROUND].groups;
const ENTERS = GROUPS.find((group) => group.kind === 'sasser')!.atMs;
const FULL = enemyMaxHp('sasser');

/** La ronda 8 con Sasser en el carril del centro, en la columna `x`, y todo el guion ya fuera. */
function fighting(fight: Partial<RebootFight> = {}, boss: Partial<Enemy> = {}): MatchState {
  const match = createMatch(20_000, ROUND, 'sasser', false, [{ id: 'grenade', level: 10 }, { id: 'iceWall', level: 1 }]);
  const rebootFight = { ...newRebootFight(), ...fight };
  const round = { ...createRound('sasser', ROUND), phase: 'attack' as const, prepMs: 0, elapsedMs: 90_000, released: GROUPS.length, rebootFight };
  return put({ ...match, round }, 'sasser', 2, 7, boss);
}

const put = (state: MatchState, kind: EnemyKind, lane: number, x: number, change: Partial<Enemy> = {}): MatchState => {
  const next = spawnEnemy(state, kind, lane, x, undefined, 1, change.level ?? 1);
  return { ...next, enemies: next.enemies.map((enemy, i) => (i === next.enemies.length - 1 ? { ...enemy, ...change } : enemy)) };
};
const sow = (state: MatchState, lane: number, col: number, sown: Sown): MatchState => ({ ...state, plants: state.plants.map((row, l) => (l === lane ? row.map((at, c) => (c === col ? sown : at)) : row)) });
const dying = (hp = 0.01) => ({ hp, burn: { dps: 1_000, ms: 1_000 } });
const round = (state: MatchState, ms: number): RoundStep => stepRound(state, ms, HOLE_X, MIDDLE);
const sasser = (state: MatchState) => state.enemies.find((enemy) => enemy.kind === 'sasser')!;
const hurt = (state: MatchState, damage: number): MatchState => ({ ...state, enemies: state.enemies.map((enemy) => (enemy.kind === 'sasser' ? { ...enemy, hp: enemy.hp - damage } : enemy)) });
const types = (step: RoundStep) => step.events.map((event) => event.type);
const cancelled = (step: RoundStep) => step.events.find((event): event is Extract<RebootFightEvent, { type: 'rebootCancelled' }> => event.type === 'rebootCancelled');
/** Sasser recien puesto a contar. */
const counting = (boss: Partial<Enemy> = {}, cancels = 0): MatchState => round(fighting({ ms: 0, cancels }, boss), 1).state;
/** La misma cuenta con un Capper en el suelo. */
const withFallen = (state = counting()): MatchState => stepCombat(put(state, 'capper', 0, 5, dying()), 16).state;

describe('Sasser (SS-06 a SS-08)', () => {
  it('es un jefe: 58 500 de vida (0.37.7, Carmine), 0,05 casillas por segundo y el mordisco de un Lid de nivel 1', () => {
    expect(isBoss('sasser')).toBe(true);
    expect(ENEMIES.sasser).toMatchObject({ hp: 58_500, speed: 0.05, reward: 0 });
    expect(FULL).toBeCloseTo(64_350);
    expect(enemyDamage({ kind: 'sasser', level: 1 })).toBe(enemyDamage({ kind: 'lid', level: 1 }));
  });

  it('entra por el carril del centro a los 10 s, tras su escolta, y su pelea empieza a su hora', () => {
    const prep = createMatch(5_000, ROUND, 'sasser');
    const before = round(prep, prep.round.prepMs + ENTERS - 1).state;
    expect(ENTERS).toBe(10_000);
    expect(before.enemies.length).toBeGreaterThan(0);
    expect([sasser(before), before.round.rebootFight]).toEqual([undefined, null]);
    const step = round(before, 401);
    expect(sasser(step.state)).toMatchObject({ lane: 2, x: HOLE_X, haste: 1 });
    expect(step.state.round.rebootFight).toEqual({ stage: 'walk', ms: SASSER.pauseMs.calm - 400, hpAtCount: 0, cancels: 0 });
  });

  it('anda hacia el jardin, muerde lo que lo para y, si cruza, se pierde', () => {
    const walked = stepCombat(fighting(), 2_000).state;
    expect(sasser(walked).x).toBeCloseTo(7 - 0.1);
    let blocked = sow(fighting(), 2, 6, createWall());
    for (let ms = 0; ms < 1_000; ms += 50) blocked = stepCombat(blocked, 50).state;
    expect(sasser(blocked).x).toBeCloseTo(7);
    expect(blocked.plants[2][6]!.hp).toBeLessThan(createWall().hp);
    const crossed = stepCombat(fighting({}, { x: 0.001 }), 50);
    expect(crossed.state.lives).toBe(0);
  });
});

describe('se para y cuenta (SS-07)', () => {
  it('a los 18 s se para, enciende sus luces y empieza la cuenta de siempre', () => {
    const early = round(fighting(), SASSER.pauseMs.calm - 1);
    expect([types(early), early.state.round.reboot]).toEqual([[], null]);
    const step = round(early.state, 101);
    expect(step.events).toEqual([{ type: 'rebootStarted' }]);
    expect(step.state.round.reboot).toEqual({ ms: REBOOT.countMs - 100, fallen: [] });
    expect(step.state.round.rebootFight).toEqual({ stage: 'count', ms: 0, hpAtCount: FULL, cancels: 0 });
  });

  it('cuenta tambien sin ninguna tropa en el tablero', () => {
    expect(counting().enemies).toHaveLength(1);
    expect(counting().round.reboot).not.toBeNull();
  });

  it('mientras cuenta ni anda ni muerde, y despues si', () => {
    const state = sow(counting(), 2, 6, createWall());
    let next = state;
    for (let ms = 0; ms < 2_000; ms += 50) next = stepCombat(next, 50).state;
    expect(sasser(next).x).toBe(7);
    expect(next.plants[2][6]).toEqual(createWall());
    const done = round(next, REBOOT.countMs).state;
    expect(done.round.rebootFight!.stage).toBe('walk');
    for (let ms = 0; ms < 1_000; ms += 50) next = stepCombat(ms === 0 ? done : next, 50).state;
    expect(next.plants[2][6]!.hp).toBeLessThan(createWall().hp);
  });

  it('un muro de hielo encima lo saca de su casilla, como a los demas, y no le toca la cuenta; por delante, lo para', () => {
    const during = counting({ x: 6.7 });
    const pushed = placeIceWall(during, { lane: 2, col: 6 });
    expect(pushed.pushed.map((push) => push.enemyId)).toEqual([sasser(during).id]);
    expect(sasser(pushed.state).x).toBeGreaterThan(7);
    expect([pushed.state.round.reboot, pushed.state.round.rebootFight]).toEqual([during.round.reboot, during.round.rebootFight]);
    let walking: MatchState = { ...pushed.state, round: { ...pushed.state.round, reboot: null, rebootFight: newRebootFight() } };
    const block = () => walking.plants[2][6] as { kind: string; hp: number };
    const { hp } = block();
    for (let i = 0; i < 100 && block().hp === hp; i++) walking = stepCombat(walking, 100).state;
    expect(block()).toMatchObject({ kind: 'ice', hp: hp - enemyDamage({ kind: 'sasser', level: 1 }) });
    expect(sasser(walking).x).toBeCloseTo(6.5 + ENEMIES.sasser.reach, 1);
  });

  it('si nadie lo cancela, se levantan las siluetas, el no recupera vida y vuelve a esperar la pausa entera', () => {
    const state = hurt(withFallen(), 1_000);
    const step = round(state, state.round.reboot!.ms);
    expect(types(step)).toEqual(['rebooted']);
    expect(step.state.enemies.filter((enemy) => enemy.risen)).toHaveLength(1);
    expect(sasser(step.state).hp).toBe(FULL - 1_000);
    expect(step.state.round.reboot).toBeNull();
    expect(step.state.round.rebootFight).toEqual({ stage: 'walk', ms: SASSER.pauseMs.calm, hpAtCount: 0, cancels: 0 });
  });

  it('con un tercio de la vida o menos cuenta cada 12 s, desde la siguiente pausa', () => {
    expect([rebootPauseMs(false), rebootPauseMs(true)]).toEqual([18_000, 12_000]);
    const hp = FULL / 3 - 1;
    const at = (left: number) => ({ kind: 'sasser' as const, level: 1, clone: false, hp: left });
    expect([isRebootEnraged(at(hp)), isRebootEnraged(at(hp + 2)), isEnraged(at(hp))]).toEqual([true, false, true]);
    // La pausa que ya corria no se acorta.
    expect(round(fighting({ ms: 15_000 }, { hp }), 1_000).state.round.rebootFight!.ms).toBe(14_000);
    expect(round(counting({ hp }), REBOOT.countMs - 1).state.round.rebootFight).toMatchObject({ stage: 'walk', ms: 12_000 });
  });

  it('el hielo lo frena al andar, pero no alarga ni acorta la cuenta ni la pausa', () => {
    const slow = { amount: 0.5, ms: 60_000 };
    expect(sasser(stepCombat(fighting({}, { slow }), 2_000).state).x).toBeCloseTo(7 - 0.05);
    const both = [fighting(), fighting({}, { slow })].map((state) => round(state, 5_000).state.round.rebootFight);
    expect(both[0]).toEqual(both[1]);
    expect(round(counting({ slow }), 3_000).state.round.reboot!.ms).toBe(round(counting(), 3_000).state.round.reboot!.ms);
  });
});

describe('cancelarlo (SS-09)', () => {
  it('cuesta 3000 de vida la primera vez y 1000 mas cada una', () => {
    expect([0, 1, 2, 5].map(cancelCost)).toEqual([3_000, 4_000, 5_000, 8_000]);
  });

  it('con lo justo, las siluetas se deshacen, no hay reinicio y se queda aturdido 4 s', () => {
    const state = withFallen();
    const { fallen } = state.round.reboot!;
    expect(fallen).toHaveLength(1);
    expect(cancelled(round(hurt(state, 2_999), 16))).toBeUndefined();
    const step = round(hurt(state, 3_000), 16);
    expect(step.events).toEqual([{ type: 'rebootCancelled', enemyId: sasser(state).id, lost: fallen }]);
    expect(step.state.round.reboot).toBeNull();
    expect(step.state.round.rebootFight).toEqual({ stage: 'stun', ms: SASSER.cancel.stunMs - 16, hpAtCount: 0, cancels: 1 });
    // Nadie se levanta despues: lo que haya mas alla de Sasser son refuerzos, en su agujero (0.44.6).
    expect(round(step.state, REBOOT.countMs).state.enemies.filter((enemy) => enemy.x < HOLE_X)).toHaveLength(1);
  });

  it('aturdido ni anda ni muerde, y la siguiente cuenta espera su turno entero', () => {
    const stunned = sow(round(hurt(counting(), 3_000), 16).state, 2, 6, createPlant());
    let after = stunned;
    for (let ms = 0; ms < 2_000; ms += 50) after = stepCombat(after, 50).state;
    expect(sasser(after).x).toBe(7);
    expect(after.plants[2][6]!.hp).toBe(createPlant().hp);
    const walking = round(stunned, SASSER.cancel.stunMs - 16);
    expect(walking.events).toEqual([]);
    expect(walking.state.round.rebootFight).toEqual({ stage: 'walk', ms: SASSER.pauseMs.calm, hpAtCount: 0, cancels: 1 });
    expect(types(round(walking.state, SASSER.pauseMs.calm - 1))).toEqual([]);
    expect(types(round(walking.state, SASSER.pauseMs.calm))).toEqual(['rebootStarted']);
  });

  it('la siguiente pide mas, y lo que se le quito fuera de la cuenta no vale', () => {
    const second = hurt(fighting({ ms: 0, cancels: 1 }), 10_000);
    const state = round(second, 1).state;
    expect(state.round.rebootFight!.hpAtCount).toBe(FULL - 10_000);
    expect(cancelled(round(hurt(state, 3_999), 16))).toBeUndefined();
    expect(cancelled(round(hurt(state, 4_000), 16))).toBeDefined();
  });

  it('el golpe que llega en el ultimo instante todavia vale', () => {
    const state = withFallen();
    const last = round(state, state.round.reboot!.ms - 1).state;
    expect(types(round(hurt(last, 3_000), 100))).toEqual(['rebootCancelled']);
  });

  it('vale todo el dano: la semilla, la quemadura, la granada y la mina', () => {
    const near = (state: MatchState) => ({ ...state, round: { ...state.round, rebootFight: { ...state.round.rebootFight!, hpAtCount: sasser(state).hp + 2_999 } } });
    const last = (state: MatchState, ms: number) => {
      let next = state;
      for (let t = 0; t < ms; t += 50) next = stepCombat(next, 50).state;
      return cancelled(round(next, 16));
    };
    const quiet = near(counting());
    expect(last(quiet, 3_500)).toBeUndefined();
    expect(last({ ...quiet, bullets: [{ id: 900, lane: 2, x: 5, damage: 20, effect: null }] }, 1_000)).toBeDefined();
    expect(last(near(counting({ burn: { dps: 50, ms: 1_000 } })), 500)).toBeDefined();
    expect(last(throwGrenade(quiet, { lane: 2, col: 6 }), 3_500)).toBeDefined();
    expect(last(sow(quiet, 2, 6, createMine('fire')), 3_500)).toBeDefined();
  });

  it('su barra: lo que lleva cancelado, de 0 a 1, y nada si no cuenta', () => {
    const fight = counting().round.rebootFight!;
    expect([FULL, FULL - 1_500, FULL - 3_000, FULL - 9_000].map((hp) => cancelProgress(fight, hp))).toEqual([0, 0.5, 1, 1]);
    expect(cancelProgress({ ...fight, cancels: 2 }, FULL - 1_000)).toBeCloseTo(0.2);
    // Con menos vida que lo que cuesta, se llena al caer.
    expect(cancelProgress({ ...fight, hpAtCount: 900 }, 450)).toBe(0.5);
    for (const stage of ['walk', 'stun'] as const) expect(cancelProgress({ ...fight, stage }, 10)).toBeNull();
    expect(cancelProgress(null, 10)).toBeNull();
  });
});

describe('al vencerlo', () => {
  it('a mitad de una cuenta caen todos, no se levanta nadie y se gana el brote', () => {
    const state = put(withFallen(counting()), 'lid', 4, 8);
    const down = stepCombat({ ...state, enemies: state.enemies.map((enemy) => (enemy.kind === 'sasser' ? { ...enemy, ...dying() } : enemy)) }, 16).state;
    expect(down.enemies).toEqual([]);
    const step = round(down, 16);
    expect(types(step)).toEqual(['roundCleared', 'won']);
    expect(step.state.enemies).toEqual([]);
    expect([step.state.round.phase, step.state.round.reboot, step.state.round.rebootFight]).toEqual(['won', null, null]);
    expect(round(step.state, REBOOT.countMs).state).toEqual(step.state);
  });

  it('tampoco si en el mismo paso se acababa la cuenta', () => {
    const state = withFallen();
    const last = round(state, state.round.reboot!.ms - 10).state;
    const down = stepCombat({ ...last, enemies: last.enemies.map((enemy) => ({ ...enemy, ...dying() })) }, 16).state;
    expect(types(round(down, 50))).toEqual(['roundCleared', 'won']);
  });
});

describe('solo es cosa suya', () => {
  it('parado, solo el: las tropas siguen andando', () => {
    const state = counting();
    expect(isHalted(sasser(state), state.round.rebootFight)).toBe(true);
    expect(isHalted({ kind: 'capper' }, state.round.rebootFight)).toBe(false);
    expect(isHalted({ kind: 'sasser' }, null)).toBe(false);
    const step = stepCombat(put(state, 'capper', 0, 6), 1_000).state;
    expect(step.enemies.find((enemy) => enemy.kind === 'capper')!.x).toBeLessThan(6);
  });

  it('las rondas 5 a 7 siguen contando por su guion, sin pelea', () => {
    const match = createMatch(5_000, 4, 'sasser');
    const attacking = put({ ...match, round: { ...createRound('sasser', 4), phase: 'attack', prepMs: 0, elapsedMs: 34_990, released: 6 } }, 'capper', 2, 8);
    const step = round(attacking, 20);
    expect(types(step)).toContain('rebootStarted');
    expect(step.state.round.rebootFight).toBeNull();
  });
});

describe('la partida guardada', () => {
  it('a mitad de la cuenta, aturdido o andando, sigue igual al cargarla', () => {
    const states = [fighting(), withFallen(), round(hurt(withFallen(), 3_000), 16).state];
    expect(states.map((state) => state.round.rebootFight!.stage)).toEqual(['walk', 'count', 'stun']);
    for (const state of states) {
      const loaded = decodeSave(encodeSave(state, null, 0))!.match;
      expect(loaded).toEqual(state);
      expect(round(loaded, 9_000)).toEqual(round(state, 9_000));
    }
  });

  it('una pelea rota no se carga', () => {
    const good: RebootFight = { stage: 'count', ms: 0, hpAtCount: 40_000, cancels: 1 };
    expect(isRebootFight(good, true)).toBe(true);
    expect(isRebootFight(good, false)).toBe(false);
    for (const change of [{ stage: 'nada' }, { ms: 5 }, { ms: -1 }, { hpAtCount: 0 }, { hpAtCount: null }, { cancels: -1 }, { cancels: 0.5 }]) {
      expect(isRebootFight({ ...good, ...change }, true), JSON.stringify(change)).toBe(false);
    }
    expect(isRebootFight({ stage: 'stun', ms: SASSER.cancel.stunMs + 1, hpAtCount: 0, cancels: 1 }, false)).toBe(false);
    const state = withFallen();
    expect(decodeSave(encodeSave({ ...state, round: { ...state.round, reboot: null } }, null, 0))).toBeNull();
  });
});
