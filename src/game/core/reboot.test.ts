import { describe, expect, it } from 'vitest';
import { BOARD, CROWD, ENEMIES, OUTBREAKS, REBOOT } from '../config/balance';
import { decodeSave, encodeSave } from '../save';
import { enemyFullHp, enemyMaxHp, enemyReward, spawnEnemy, stepCombat, type Enemy, type EnemyKind } from './combat';
import { createMatch, createMine, createPlant, createWall, type MatchState, type Sown } from './match';
import { throwGrenade } from './powers';
import { awaitsReboot, isReboot, newReboot, rebootLights, riseX, type Reboot, type RebootEvent } from './reboot';
import { createRound, stepRound, type RoundStep } from './rounds';

/** El reinicio (T-100; RE-01 a RE-05, cerradas por Carmine el 23 dic 2026), en la ronda 5 del brote 10, que cuenta a los 35 s. */

const HOLE_X = BOARD.columns + 0.75;
const MIDDLE = () => 0.5;
const ROUND = 4;
const STARTS = 35_000;
const GROUPS = OUTBREAKS.find((outbreak) => outbreak.id === 'sasser')!.rounds[ROUND].groups.length;

/** La ronda 5 en su ataque, a los `elapsedMs`, con todo el guion ya fuera y el tablero vacio. */
function fighting(elapsedMs = STARTS + 1_000, reboot: Reboot | null = newReboot(1_000)): MatchState {
  const match = createMatch(20_000, ROUND, 'sasser', false, [{ id: 'grenade', level: 10 }]);
  return { ...match, round: { ...createRound('sasser', ROUND), phase: 'attack', prepMs: 0, elapsedMs, released: GROUPS, reboot } };
}

const put = (state: MatchState, kind: EnemyKind, lane: number, x: number, change: Partial<Enemy> = {}): MatchState => {
  const next = spawnEnemy(state, kind, lane, x, undefined, 1, change.level ?? 1);
  return { ...next, enemies: next.enemies.map((enemy, i) => (i === next.enemies.length - 1 ? { ...enemy, ...change } : enemy)) };
};
const sow = (state: MatchState, lane: number, col: number, sown: Sown): MatchState => ({ ...state, plants: state.plants.map((row, l) => (l === lane ? row.map((at, c) => (c === col ? sown : at)) : row)) });
/** Una quemadura que lo tumba en el siguiente paso. */
const dying = (hp = 0.01) => ({ hp, burn: { dps: 1_000, ms: 1_000 } });
const round = (state: MatchState, ms: number): RoundStep => stepRound(state, ms, HOLE_X, MIDDLE);
const rebooted = (step: RoundStep) => step.events.find((event): event is Extract<RebootEvent, { type: 'rebooted' }> => event.type === 'rebooted');
/** Lo que queda de cuenta, de una vez. */
const finish = (state: MatchState): RoundStep => round(state, state.round.reboot!.ms);

describe('la cuenta (RE-04)', () => {
  it('empieza a la hora del guion, dura 8 s y enciende ocho luces, una por segundo', () => {
    const before = put(fighting(STARTS - 100, null), 'capper', 2, 8);
    const early = round(before, 99);
    expect(early.state.round.reboot).toBeNull();
    const step = round(early.state, 1);
    expect(step.events).toEqual([{ type: 'rebootStarted' }]);
    expect(step.state.round.reboot).toEqual({ ms: 8_000, fallen: [] });
    expect([8_000, 7_001, 7_000, 1_000, 1].map((ms) => rebootLights({ ms }))).toEqual([8, 8, 7, 1, 1]);
    // Lo que se paso de la hora ya cuenta.
    expect(round(before, 350).state.round.reboot!.ms).toBe(REBOOT.countMs - 250);
  });

  it('sin ninguna tropa en el tablero, ese reinicio no sale', () => {
    const quiet = { ...fighting(STARTS - 100, null), round: { ...fighting(STARTS - 100, null).round, released: GROUPS - 1 } };
    const step = round(quiet, 200);
    expect(step.events).toEqual([]);
    expect(step.state.round.reboot).toBeNull();
    // Y no sale tarde: su hora ya paso.
    expect(round(put(step.state, 'capper', 2, 8), 500).state.round.reboot).toBeNull();
  });

  it('solo en las rondas 5 a 7 del brote 10: en los demas no cambia nada', () => {
    const starts = OUTBREAKS.map(({ id, rounds }) => [id, rounds.map((script) => script.reboots ?? [])] as const);
    for (const [id, times] of starts) if (id !== 'sasser') expect(times.flat(), id).toEqual([]);
    expect(starts.find(([id]) => id === 'sasser')![1]).toEqual([[], [], [], [], [35_000], [20_000, 45_000], [20_000, 45_000], []]);
    // Dos cuentas de la misma ronda no se pisan, y siempre queda guion por salir cuando acaban.
    for (const { reboots = [], groups } of OUTBREAKS.at(-1)!.rounds) {
      reboots.forEach((at, i) => expect(at + REBOOT.countMs).toBeLessThan(reboots[i + 1] ?? groups.at(-1)!.atMs));
    }
  });
});

describe('caer mientras cuenta (RE-01 y RE-03)', () => {
  it('da sus monedas y deja la silueta en su sitio, con su nivel', () => {
    const state = put(fighting(), 'lid', 1, 5.3, { ...dying(), level: 3 });
    const [enemy] = state.enemies;
    const step = stepCombat(state, 16);
    const killed = step.events.find((event) => event.type === 'enemyKilled')!;
    expect(killed).toMatchObject({ enemyId: enemy.id, kind: 'lid', risen: false });
    expect(enemyReward(killed)).toBe(ENEMIES.lid.reward);
    expect(step.state.enemies).toEqual([]);
    expect(step.state.round.reboot!.fallen).toEqual([{ id: enemy.id, kind: 'lid', lane: 1, x: 5.3, level: 3, haste: 1, variant: null }]);
  });

  it('un instante antes de la cuenta, cae para siempre', () => {
    const fell = stepCombat(put(put(fighting(STARTS - 20, null), 'capper', 2, 6, dying()), 'capper', 3, 8), 16).state;
    const step = round(fell, 40);
    expect(step.events).toEqual([{ type: 'rebootStarted' }]);
    expect(finish(step.state).state.enemies).toHaveLength(1);
  });

  it('no dejan silueta las copias, los jefes, quien ya se levanto ni quien cruza el jardin, y la vida perdida no vuelve', () => {
    let state = put(fighting(), 'copycat', 0, 6, { ...dying(), clone: true });
    state = put(state, 'capper', 1, 6, { ...dying(), risen: true });
    state = put(state, 'capper', 2, 0.001);
    const step = stepCombat(state, 50);
    expect(step.state.round.reboot!.fallen).toEqual([]);
    expect(step.state.lives).toBe(state.lives - 1);
    expect(finish(step.state).state.lives).toBe(state.lives - 1);
    expect(stepCombat(put(fighting(), 'creeper', 2, 6, dying()), 16).state.round.reboot!.fallen).toEqual([]);
  });

  it('cae como caiga: tambien de una granada, y varias a la vez', () => {
    let state = fighting();
    for (const lane of [1, 2, 3]) state = put(state, 'capper', lane, 5.5);
    state = throwGrenade(state, { lane: 2, col: 5 });
    for (let ms = 0; ms < 3_500; ms += 50) state = stepCombat(state, 50).state;
    expect(state.enemies).toEqual([]);
    expect(state.round.reboot!.fallen.map((silhouette) => silhouette.lane).sort()).toEqual([1, 2, 3]);
  });
});

describe('al llegar a cero (RE-01 y RE-02)', () => {
  const laid = () => stepCombat(put(put(fighting(), 'capper', 3, 4.2, { ...dying(), level: 2 }), 'lid', 1, 7, { hp: 200, slow: { amount: 0.4, ms: 60_000 } }), 16).state;

  it('se levanta en su carril y su sitio, con su nivel, toda la vida y sin fuego ni hielo', () => {
    const before = laid();
    const step = finish(before);
    const { risen } = rebooted(step)!;
    expect(risen).toHaveLength(1);
    expect(risen[0].from.id).toBe(before.round.reboot!.fallen[0].id);
    expect(risen[0].enemy).toMatchObject({ kind: 'capper', lane: 3, x: 4.2, level: 2, hp: enemyMaxHp('capper', 2), burn: null, slow: null, risen: true });
    expect(step.state.enemies).toContainEqual(risen[0].enemy);
    expect(step.state.enemies.filter((enemy) => enemy.id === risen[0].enemy.id)).toHaveLength(1);
    expect(step.state.round.reboot).toBeNull();
    // No sale por el agujero: la vista lo levanta de su silueta.
    expect(step.spawned).toEqual([]);
  });

  it('ni un instante antes', () => {
    const before = laid();
    const step = round(before, before.round.reboot!.ms - 1);
    expect(step.events).toEqual([]);
    expect(step.state.enemies).toHaveLength(1);
  });

  it('las que siguen de pie no cambian, ni lo sembrado, las monedas ni los inventos gastados', () => {
    const before = sow(laid(), 0, 2, { ...createPlant(), hp: 17 });
    const after = finish(before).state;
    expect(after.enemies[0]).toEqual(before.enemies[0]);
    expect(after.enemies[0].hp).toBe(200);
    expect(after.plants).toEqual(before.plants);
    expect([after.balance, after.powers, after.lives]).toEqual([before.balance, before.powers, before.lives]);
  });

  it('la que ya se levanto una vez cae para siempre y no paga, tambien en otra cuenta', () => {
    const up = finish(laid()).state;
    const again = { ...up, enemies: up.enemies.map((enemy) => (enemy.risen ? { ...enemy, ...dying() } : enemy)), round: { ...up.round, reboot: newReboot() } };
    const step = stepCombat(again, 16);
    const killed = step.events.find((event) => event.type === 'enemyKilled')!;
    expect(killed).toMatchObject({ kind: 'capper', risen: true });
    expect(enemyReward(killed)).toBe(0);
    expect(step.state.round.reboot!.fallen).toEqual([]);
  });

  it('las que se levantan pueden pasar del tope de enemigos, como las copias', () => {
    let state = put(fighting(), 'capper', 0, 5, dying());
    for (let i = 0; i < CROWD.max; i++) state = put(state, 'lid', i % BOARD.lanes, 8);
    state = stepCombat(state, 16).state;
    expect(finish(state).state.enemies).toHaveLength(CROWD.max + 1);
  });
});

describe('sembrar encima (RE-05)', () => {
  const at = (x: number, lane = 2) => stepCombat(put(fighting(), 'capper', lane, x, { ...dying(), level: 3 }), 16).state;
  const wake = (state: MatchState) => rebooted(finish(state))!.risen[0].enemy;

  it('con una planta o un muro encima, se levanta en la primera casilla vacia a la derecha', () => {
    for (const sown of [createPlant(), createWall()]) {
      expect(wake(sow(at(4.2), 2, 4, sown))).toMatchObject({ lane: 2, hp: enemyMaxHp('capper', 3) });
      expect(wake(sow(at(4.2), 2, 4, sown)).x).toBeCloseTo(5.2);
    }
    // Una mina en la siguiente tambien la ocupa: ahi no se levanta nadie.
    const busy = sow(sow(sow(at(4.2), 2, 4, createWall()), 2, 5, createMine('fire')), 2, 6, createWall());
    expect(wake(busy).x).toBeCloseTo(7.2);
    // Lo de los lados no estorba.
    expect(wake(sow(sow(at(4.2), 2, 3, createWall()), 1, 4, createWall())).x).toBe(4.2);
  });

  it('con todo el carril ocupado a su derecha, en el agujero de salida', () => {
    let state = at(4.2);
    for (let col = 4; col < BOARD.columns; col++) state = sow(state, 2, col, createWall());
    expect(wake(state).x).toBe(HOLE_X);
    // Y la que cayo sin llegar a pisar el cesped, donde cayo.
    expect(riseX(state, { lane: 2, x: 9.3 }, HOLE_X)).toBe(9.3);
  });

  it('una mina se queda debajo y le estalla al levantarse, antes de que la muerda', () => {
    // A los dos lados del centro de la casilla: con la mina delante la romperia de un mordisco a los 450 ms.
    for (const x of [4.2, 4.5, 4.9]) {
      const mined = sow(at(x), 2, 4, createMine('fire'));
      const counting = round(mined, 5_000).state;
      expect(counting.plants[2][4]).toEqual(createMine('fire'));
      let state = finish(counting).state;
      const up = state.enemies[0];
      expect(up.x).toBe(x);
      const events = [];
      for (let ms = 0; ms < 500; ms += 50) {
        const step = stepCombat(state, 50);
        state = step.state;
        events.push(...step.events);
      }
      expect(events).toContainEqual({ type: 'mineExploded', cell: { lane: 2, col: 4 }, element: 'fire', enemyIds: [up.id] });
      expect(events.some((event) => event.type === 'plantDestroyed')).toBe(false);
      expect(state.enemies[0].hp).toBeLessThan(enemyFullHp(up));
    }
    // Las demas minas siguen con su cuenta de siempre.
    const other = finish(sow(at(4.2), 0, 8, createMine('fire'))).state;
    expect(other.plants[0][8]).toEqual(createMine('fire'));
  });
});

describe('el final de la ronda', () => {
  const alone = () => stepCombat(put(fighting(), 'capper', 2, 5, dying()), 16).state;

  it('no acaba mientras quedan siluetas, y si, cuando cae la que se levanto', () => {
    const state = alone();
    expect(state.enemies).toEqual([]);
    expect(awaitsReboot(state.round)).toBe(true);
    const waiting = round(state, 1_000);
    expect(waiting.events).toEqual([]);
    const up = finish(waiting.state).state;
    expect(up.round.phase).toBe('attack');
    const down = stepCombat({ ...up, enemies: up.enemies.map((enemy) => ({ ...enemy, ...dying() })) }, 16).state;
    const cleared = round(down, 16);
    expect(cleared.events.map((event) => event.type)).toEqual(['roundCleared', 'roundStarted']);
    expect(cleared.state.round.reboot).toBeNull();
  });

  it('si la cuenta termina sin ninguna silueta, no pasa nada mas', () => {
    const step = finish(put(fighting(), 'capper', 2, 8));
    expect(step.events).toEqual([]);
    expect(step.state.round.reboot).toBeNull();
    expect(step.state.enemies).toHaveLength(1);
  });

  it('sin siluetas ni tropas, acaba aunque siga contando', () => {
    expect(round(fighting(), 16).events.map((event) => event.type)).toEqual(['roundCleared', 'roundStarted']);
  });
});

describe('la partida guardada', () => {
  it('a mitad de la cuenta sigue igual al cargarla', () => {
    const state = stepCombat(put(put(fighting(), 'capper', 2, 5, dying()), 'lid', 1, 8), 16).state;
    const loaded = decodeSave(encodeSave(state, null, 0))!.match;
    expect(loaded).toEqual(state);
    expect(finish(loaded).state).toEqual(finish(state).state);
  });

  it('una cuenta rota no se carga', () => {
    const good: Reboot = { ms: 100, fallen: [{ id: 1, kind: 'capper', lane: 0, x: 4, level: 2, haste: 1, variant: null }] };
    expect(isReboot(good)).toBe(true);
    const [silhouette] = good.fallen;
    for (const change of [{ kind: 'creeper' }, { kind: 'nadie' }, { lane: 5 }, { x: null }, { level: 0 }, { haste: 0 }, { variant: 'nadie' }]) {
      expect(isReboot({ ...good, fallen: [{ ...silhouette, ...change }] }), JSON.stringify(change)).toBe(false);
    }
    for (const ms of [0, REBOOT.countMs + 1, null]) expect(isReboot({ ...good, ms }), String(ms)).toBe(false);
    const state = fighting();
    expect(decodeSave(encodeSave({ ...state, round: { ...state.round, reboot: { ...good, ms: -1 } } }, null, 0))).toBeNull();
  });
});
