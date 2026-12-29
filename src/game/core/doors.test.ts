import { describe, expect, it } from 'vitest';
import { BOARD, CROWD, DOORS, OUTBREAKS } from '../config/balance';
import { decodeSave, encodeSave } from '../save';
import type { Cell } from './board';
import { stepCombat } from './combat';
import { caltropsBlocker, caltropsCells } from './devices';
import { doorCell, doorCells, doorExit, drawDoors, groupLanes, isDoorList, isDoorOpen, type Door } from './doors';
import { cardPlay, createMatch, playCard, type MatchState } from './match';
import { uprootSown } from './sownActions';
import { grenadeBlocker, iceWallBlocker, relocateBlocker, relocatePlant, relocateTargets, throwGrenade } from './powers';
import { roundScript, stepRound, type RoundEvent, type RoundStep } from './rounds';

/** Las puertas en el cesped (T-093; PU-01 a PU-05, cerradas por Carmine el 23 dic 2026), con las rondas de Nimda. */

const HOLE_X = BOARD.columns + 0.75;
/** Con 0, los carriles salen en orden: la primera puerta, en el 0. */
const FIRST = () => 0;
const POWERS = [{ id: 'relocate' as const, level: 3 }, { id: 'grenade' as const, level: 1 }];
const ICE = [{ id: 'iceWall' as const, level: 1 }, { id: 'caltrops' as const, level: 1 }];

const start = (round = 0, loadout: Parameters<typeof createMatch>[4] = POWERS): MatchState => createMatch(20_000, round, 'nimda', false, loadout);
/** Un instante de la preparacion: las puertas ya estan marcadas. */
const marked = (round = 0, random = FIRST, loadout?: Parameters<typeof createMatch>[4]): MatchState => stepRound(start(round, loadout), 16, HOLE_X, random).state;
/** Empieza el ataque y pasan `ms`. */
const attack = (state: MatchState, ms = 0): RoundStep => stepRound(state, state.round.prepMs + ms, HOLE_X, FIRST);
const eventsOf = <T extends RoundEvent['type']>(events: readonly RoundEvent[], type: T) => events.filter((event): event is Extract<RoundEvent, { type: T }> => event.type === type);
/** Llena el carril `lane` de muros desde la columna `from`. */
const fill = (state: MatchState, lane: number, from: number): MatchState => {
  let next = state;
  for (let col = BOARD.columns - 1; col >= from; col--) next = playCard(next, 'shield', { lane, col });
  return next;
};

describe('marcarse (PU-01 y PU-03)', () => {
  it('al empezar la preparacion salen tantas como dice el guion, en su columna y en carriles distintos', () => {
    for (let round = 0; round < 7; round++) {
      const plan = roundScript('nimda', round).doors!;
      const step = stepRound(start(round), 0, HOLE_X);
      const cells = doorCells(step.state);
      expect(cells, `ronda ${round + 1}`).toHaveLength(plan.count);
      expect(new Set(cells.map((cell) => cell.lane)).size).toBe(plan.count);
      expect(cells.every((cell) => cell.col === plan.col)).toBe(true);
      expect(step.events).toContainEqual({ type: 'doorsMarked', cells });
    }
  });

  it('se eligen una vez por ronda y el carril es al azar', () => {
    const first = marked();
    const later = stepRound(first, 1_000, HOLE_X, () => 0.99);
    expect(later.state.round.doors).toEqual(first.round.doors);
    expect(eventsOf(later.events, 'doorsMarked')).toEqual([]);
    const lanes = new Set(Array.from({ length: BOARD.lanes }, (_, i) => drawDoors({ count: 1, col: 6 }, () => (i + 0.5) / BOARD.lanes)[0].lane));
    expect([...lanes].sort()).toEqual([0, 1, 2, 3, 4]);
    expect(drawDoors({ count: 5, col: 4 }, () => 0.999).map((door) => door.lane)).toEqual([0, 1, 2, 3, 4]);
  });

  it('en los brotes 1 a 8 no hay puertas, ni se gasta azar en ellas', () => {
    for (const { id, rounds } of OUTBREAKS.filter((outbreak) => outbreak.id !== 'nimda')) {
      for (let round = 0; round < rounds.length; round++) {
        expect(rounds[round].doors, id).toBeUndefined();
        expect(rounds[round].groups.every((group) => group.via === undefined), id).toBe(true);
      }
    }
    let rolls = 0;
    const step = stepRound(createMatch(undefined, 0, 'creeper'), 16, HOLE_X, () => (rolls++, 0));
    expect(step.state.round.doors).toEqual([]);
    expect(rolls).toBe(0);
  });
});

describe('empujarla (PU-02 y PU-04)', () => {
  it('sembrar en la casilla marcada la mueve en el acto a la primera libre de la derecha', () => {
    const state = marked(5);
    const door = state.round.doors[0];
    expect(doorCell(state, door)).toEqual({ lane: 0, col: 4 });
    for (const card of ['shooter', 'shield', 'fire', 'crossbow'] as const) {
      expect(cardPlay(state, card, { lane: 0, col: 4 }).blocker, card).toBeNull();
      expect(doorCell(playCard(state, card, { lane: 0, col: 4 }), door), card).toEqual({ lane: 0, col: 5 });
    }
    const next = playCard(playCard(state, 'shield', { lane: 0, col: 5 }), 'shield', { lane: 0, col: 4 });
    expect(doorCell(next, door)).toEqual({ lane: 0, col: 6 });
  });

  it('sembrar detras o en otro carril no la mueve, y arrancar la devuelve', () => {
    const state = marked(5);
    const door = state.round.doors[0];
    expect(doorCell(playCard(state, 'shield', { lane: 0, col: 3 }), door)).toEqual({ lane: 0, col: 4 });
    expect(doorCell(playCard(state, 'shield', { lane: 1, col: 4 }), door)).toEqual({ lane: 0, col: 4 });
    const pushed = playCard(state, 'shield', { lane: 0, col: 4 });
    expect(doorCell(uprootSown(pushed, { lane: 0, col: 4 }), door)).toEqual({ lane: 0, col: 4 });
  });

  it('con el carril lleno no hay puerta, y sus tropas salen por la derecha', () => {
    const state = fill(marked(), 0, 6);
    expect(doorCells(state)).toEqual([]);
    const step = attack(state, 8_000);
    expect(step.state.round.doors).toEqual([{ lane: 0, col: 6, stage: 'shut' }]);
    expect(eventsOf(step.events, 'doorUsed')).toEqual([]);
    const worms = step.spawned.filter((enemy) => enemy.lane === 0);
    expect(worms).toHaveLength(1);
    expect(worms[0].x).toBe(HOLE_X);
    // Arrancar en el ataque no la abre: ya se cerro.
    expect(doorCells(uprootSown(step.state, { lane: 0, col: 6 }))).toEqual([]);
  });
});

describe('abrirse', () => {
  it('al empezar el ataque se queda donde esta y no destruye nada', () => {
    const state = playCard(marked(), 'shield', { lane: 0, col: 6 });
    const step = attack(state);
    expect(step.state.round.doors).toEqual([{ lane: 0, col: 7, stage: 'open' }]);
    expect(step.state.plants).toEqual(state.plants);
    expect(eventsOf(step.events, 'doorsRaised')).toEqual([{ type: 'doorsRaised', cells: [{ lane: 0, col: 7 }] }]);
    // Desde ahora no se mueve, aunque quede libre la de antes.
    expect(doorCells(uprootSown(step.state, { lane: 0, col: 6 }))).toEqual([{ lane: 0, col: 7 }]);
  });

  it('se abre de par en par un segundo antes de su primera tropa, una vez', () => {
    const first = roundScript('nimda', 0).groups.find((group) => group.via === 'door')!.atMs;
    const before = attack(marked(), first - DOORS.openLeadMs - 1);
    expect(eventsOf(before.events, 'doorsOpened')).toEqual([]);
    const opened = stepRound(before.state, 1, HOLE_X, FIRST);
    expect(eventsOf(opened.events, 'doorsOpened')).toHaveLength(1);
    expect(eventsOf(stepRound(opened.state, 500, HOLE_X, FIRST).events, 'doorsOpened')).toEqual([]);
  });

  it('sus tropas salen por ella, en el centro de la casilla, y andan como las demas', () => {
    const step = attack(marked(), 8_000);
    const out = eventsOf(step.events, 'doorUsed');
    expect(out).toHaveLength(1);
    const enemy = step.spawned.find((e) => e.id === out[0].enemyId)!;
    expect(enemy).toMatchObject({ kind: 'worm', lane: 0, x: 6.5 });
    expect(out[0].cell).toEqual({ lane: 0, col: 6 });
    // Los de la derecha, por su agujero.
    expect(step.spawned.filter((e) => e !== enemy).every((e) => e.x === HOLE_X)).toBe(true);
    const later = stepCombat(step.state, 50, FIRST).state.enemies.find((e) => e.id === enemy.id)!;
    expect(later.x).toBeLessThan(6.5);
  });

  it('en la ronda 6, el Brick y los suyos llegan por el carril que se quedo sin puerta, sea cual sea', () => {
    for (const roll of [0, 0.3, 0.6, 0.999]) {
      const step = attack(marked(5, () => roll), 20_000);
      const gap = [0, 1, 2, 3, 4].filter((lane) => !step.state.round.doors.some((door) => door.lane === lane));
      expect(gap).toHaveLength(1);
      expect(step.spawned.filter((enemy) => ['brick', 'armored', 'copycatSpitter'].includes(enemy.kind)).map((enemy) => enemy.lane)).toEqual([gap[0], gap[0], gap[0]]);
    }
    const doors: Door[] = [0, 1, 2, 4].map((lane) => ({ lane, col: 4, stage: 'open' }));
    expect(groupLanes({ lanes: [0], via: 'gap' }, doors)).toEqual([3]);
    expect(groupLanes({ lanes: [0, 1, 2, 3], via: 'door' }, doors)).toEqual([0, 1, 2, 4]);
    expect(groupLanes({ lanes: [1, 3] }, doors)).toEqual([1, 3]);
  });
});

describe('su casilla, mientras esta abierta', () => {
  const at: Cell = { lane: 0, col: 6 };
  const open = (loadout: Parameters<typeof createMatch>[4] = POWERS): MatchState => attack(marked(0, FIRST, loadout)).state;

  it('ahi no se siembra ni se monta, y no caben el muro de hielo ni los abrojos; la granada si', () => {
    for (const card of ['shooter', 'fire', 'ice', 'shield', 'crossbow'] as const) expect(cardPlay(open(), card, at).blocker, card).toBe('door');
    const icy = open(ICE);
    expect(iceWallBlocker(icy, at)).toBe('occupied');
    expect(iceWallBlocker(icy, { lane: 0, col: 5 })).toBeNull();
    expect(caltropsCells({ lane: 1, col: 6 })).toContainEqual(at);
    expect(caltropsBlocker(icy, { lane: 1, col: 6 })).toBe('occupied');
    expect(grenadeBlocker(open(), at)).toBeNull();
    expect(throwGrenade(open(), at).grenades).toHaveLength(1);
  });

  it('al acabar la ronda se cierra y la casilla queda libre', () => {
    const state = open();
    const cleared = stepRound({ ...state, enemies: [], round: { ...state.round, released: roundScript('nimda', 0).groups.length } }, 16, HOLE_X, FIRST);
    expect(eventsOf(cleared.events, 'doorsClosed')).toEqual([{ type: 'doorsClosed', cells: [at] }]);
    expect(cleared.state.round).toMatchObject({ index: 1, phase: 'prep', doors: [] });
    expect(cardPlay(cleared.state, 'shield', at).blocker).toBeNull();
  });
});

describe('recolocar encima la cierra (PU-05, regla 19)', () => {
  const at: Cell = { lane: 0, col: 6 };
  const from: Cell = { lane: 2, col: 1 };

  it('una planta o un artilugio caben, la puerta se cierra lo que queda de ronda y sus tropas salen por la derecha', () => {
    for (const card of ['shooter', 'crossbow'] as const) {
      const state = attack(playCard(marked(), card, from)).state;
      expect(relocateBlocker(state, from, at), card).toBeNull();
      expect(relocateTargets(state, from)).toContainEqual(at);
      const moved = relocatePlant(state, from, at);
      expect(moved.plants[0][6]?.kind).toBe(card);
      expect(moved.round.doors).toEqual([{ ...at, stage: 'shut' }]);
      expect(isDoorOpen(moved, at)).toBe(false);
      const step = stepRound(moved, 8_000, HOLE_X, FIRST);
      expect(eventsOf(step.events, 'doorUsed')).toEqual([]);
      expect(step.spawned.filter((enemy) => enemy.lane === 0).map((enemy) => enemy.x)).toEqual([HOLE_X]);
      // Cerrada se queda aunque luego se quite la planta.
      expect(cardPlay({ ...step.state, plants: state.plants.map((lane, l) => (l === 0 ? lane.map(() => null) : lane)) }, 'shield', at).blocker).toBeNull();
    }
  });

  it('recolocar en otra casilla no la toca, y en la preparacion la empuja', () => {
    const open = attack(playCard(marked(), 'shooter', from)).state;
    expect(relocatePlant(open, from, { lane: 0, col: 3 }).round.doors).toEqual(open.round.doors);
    const prep = playCard(marked(), 'shooter', from);
    expect(doorCells(relocatePlant(prep, from, at))).toEqual([{ lane: 0, col: 7 }]);
  });
});

describe('con el tope de enemigos (MR-10)', () => {
  /** La puerta abierta y el tablero lleno cuando le toca salir a su primera tropa. */
  const crowded = (): MatchState => {
    const open = attack(marked(), 7_999).state;
    const [any] = open.enemies;
    return { ...open, enemies: Array.from({ length: CROWD.max }, (_, i) => ({ ...any, id: 1_000 + i, lane: 4, x: 8 })) };
  };

  it('lo que espera sale despues por su puerta, o por la derecha si ya se cerro', () => {
    const full = stepRound(crowded(), 1, HOLE_X, FIRST).state;
    expect(full.round.waiting).toMatchObject([{ kind: 'worm', lane: 0, door: true }]);
    const room = { ...full, enemies: full.enemies.slice(1) };
    expect(stepRound(room, 16, HOLE_X, FIRST).spawned).toMatchObject([{ lane: 0, x: 6.5 }]);
    const shut = { ...room, round: { ...room.round, doors: room.round.doors.map((door) => ({ ...door, stage: 'shut' as const })) } };
    expect(doorExit(shut.round.doors, 0)).toBeNull();
    expect(stepRound(shut, 16, HOLE_X, FIRST).spawned).toMatchObject([{ lane: 0, x: HOLE_X }]);
  });
});

describe('la partida guardada (regla 8)', () => {
  const back = (state: MatchState) => decodeSave(encodeSave(state, null, 0))?.match;

  it('con puertas marcadas, abiertas o cerradas, y con alguien esperando, sigue igual', () => {
    const prep = marked(6);
    expect(back(prep)).toEqual(prep);
    const open = attack(prep, 6_000).state;
    expect(back(open)).toEqual(open);
    const waiting = { ...open, round: { ...open.round, doors: [{ lane: 0, col: 4, stage: 'shut' as const }], waiting: [{ kind: 'worm' as const, lane: 0, level: 5, haste: 1, door: true }] } };
    expect(back(waiting)).toEqual(waiting);
  });

  it('una lista que no puede ser se descarta', () => {
    expect(isDoorList([])).toBe(true);
    for (const bad of [null, [null], [{ lane: 5, col: 4, stage: 'open' }], [{ lane: 0, col: 10, stage: 'open' }], [{ lane: 0, col: 9, stage: 'marked' }], [{ lane: 0, col: 4, stage: 'x' }], [{ lane: 0, col: 4, stage: 'open' }, { lane: 0, col: 5, stage: 'open' }]]) {
      expect(isDoorList(bad)).toBe(false);
    }
  });
});
