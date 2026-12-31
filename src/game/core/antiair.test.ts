/** Test de la antiaerea (T-118): a quien da y a quien no, sus tres carriles, sembrarla y arrancarla, y sus tiros en vuelo. */
import { describe, expect, it } from 'vitest';
import { ANTIAIR, BLASTER, BOARD, OUTBREAKS, UPROOT } from '../config/balance';
import { decodeSave, encodeSave } from '../save';
import { flies } from './flyers';
import { antiairDamage, antiairLanes, antiairLevel, antiairTarget, createAntiair, type Antiair } from './antiair';
import { enemyMaxHp, spawnEnemy, stepCombat, type CombatEvent, type EnemyKind } from './combat';
import { antiairAt, cardPlay, createMatch, createWall, playCard, sownAt, type MatchState, type Sown } from './match';
import { napped } from './nap';
import { NO_JOBS } from './refuge';
import { pickTargets } from './roofFight';
import { elementInfusion, fusionBlocker, levelUpOffer, uprootRefund, uprootSown } from './sownActions';
import { firePower, snipeTarget } from './snipe';
import { createPlant } from './match';
import { relocateBlocker, relocatePlant } from './powers';
import { NO_UPGRADES } from './workshop';

/** Partida en pleno ataque, sin nada por salir: solo esta lo que ponga el test. */
function fight(sown: ReadonlyArray<readonly [number, number, Sown]> = [], change: Partial<MatchState> = {}): MatchState {
  const state = createMatch(5000, 6, 'blaster', false, [{ id: 'relocate', level: 5 }], 1, ['antiair'], NO_UPGRADES, NO_JOBS);
  const plants = state.plants.map((lane, l) => lane.map((_, c) => sown.find(([lane2, col]) => lane2 === l && col === c)?.[2] ?? null));
  return { ...state, plants, round: { ...state.round, phase: 'attack', released: 999 }, ...change };
}

const put = (state: MatchState, kind: EnemyKind, lane: number, x: number, level = 1, hp?: number) => spawnEnemy(state, kind, lane, x, hp, 1, level);

function run(state: MatchState, ms: number): { state: MatchState; events: CombatEvent[] } {
  const events: CombatEvent[] = [];
  let current = state;
  for (let t = 0; t < ms; t += 50) {
    const step = stepCombat(current, 50, () => 0.5);
    current = step.state;
    events.push(...step.events);
  }
  return { state: current, events };
}

const of = <T extends CombatEvent['type']>(events: readonly CombatEvent[], type: T) => events.filter((e): e is Extract<CombatEvent, { type: T }> => e.type === type);

describe('sembrar la antiaerea', () => {
  it('se siembra en una casilla vacia, cobra lo suyo y se arranca por la mitad', () => {
    const state = createMatch(400, 0, 'blaster', false, undefined, 5, ['antiair']);
    const sown = playCard(state, 'antiair', { lane: 1, col: 2 });
    expect(sown.balance).toBe(400 - ANTIAIR.cost);
    expect(antiairAt(sown, { lane: 1, col: 2 })).toEqual(createAntiair());
    expect(uprootRefund(sown, { lane: 1, col: 2 })).toBe(ANTIAIR.cost * UPROOT.refund);
    expect(sownAt(uprootSown(sown, { lane: 1, col: 2 }), { lane: 1, col: 2 })).toBeNull();
  });

  it('sin tenerla o sin su carta, no', () => {
    expect(cardPlay(createMatch(400, 0, 'blaster'), 'antiair', { lane: 1, col: 2 }).blocker).toBe('locked');
    const without = { ...createMatch(400, 0, 'blaster', false, undefined, 1, ['antiair']), cards: ['shooter'] as const };
    expect(cardPlay(without, 'antiair', { lane: 1, col: 2 }).blocker).toBe('locked');
  });

  it('ni se infunde, ni se fusiona, ni sube de nivel en la partida (AE-02, AE-03)', () => {
    const cell = { lane: 1, col: 2 };
    const state = fight([[1, 2, createAntiair()], [1, 3, createAntiair()], [0, 0, createWall()], [2, 2, createPlant()]]);
    for (const card of ['fire', 'ice', 'shield'] as const) expect(cardPlay(state, card, cell).blocker).toBe('occupied');
    expect(elementInfusion(state, { lane: 0, col: 0 }, cell).blocker).toBe('no-plant');
    expect(fusionBlocker(state, { lane: 1, col: 3 }, cell)).toBe('no-plant');
    expect(fusionBlocker(state, { lane: 2, col: 2 }, cell)).toBe('no-plant');
    expect(levelUpOffer(state, cell)).toBeNull();
  });

  it('se recoloca, curada e impulsada', () => {
    const state = fight([[1, 2, { ...createAntiair(), hp: 10 }]]);
    expect(relocateBlocker(state, { lane: 1, col: 2 }, { lane: 3, col: 0 })).toBeNull();
    const moved = antiairAt(relocatePlant(state, { lane: 1, col: 2 }, { lane: 3, col: 0 }), { lane: 3, col: 0 }) as Antiair;
    expect(moved.hp).toBe(ANTIAIR.hp);
    expect(moved.boost).toBeDefined();
  });
});

describe('a quien da', () => {
  it('cubre su carril y los de al lado; en los de fuera, dos', () => {
    expect(antiairLanes(0)).toEqual([0, 1]);
    expect(antiairLanes(2)).toEqual([1, 2, 3]);
    expect(antiairLanes(BOARD.lanes - 1)).toEqual([BOARD.lanes - 2, BOARD.lanes - 1]);
    expect(new Set([...antiairLanes(1), ...antiairLanes(3)]).size).toBe(BOARD.lanes);
  });

  it('da a Dropper en sus tres carriles, tambien si ya la paso, y en los demas no', () => {
    for (const lane of [0, 1, 2, 3, 4]) {
      const { events } = run(put(fight([[1, 6, createAntiair()]]), 'dropper', lane, 3, 1), 600);
      expect(of(events, 'enemyKilled').length, `carril ${lane}`).toBe(lane <= 2 ? 1 : 0);
    }
  });

  it('a lo que va por el suelo, y a lo que salta, nada', () => {
    let state = fight([[2, 0, createAntiair()]]);
    for (const [kind, lane] of [['worm', 1], ['armored', 2], ['skipper', 3], ['spotter', 2], ['copycat', 1]] as const) state = put(state, kind, lane, 8);
    const flying = { ...state, enemies: state.enemies.map((e) => (e.kind === 'skipper' && e.hop ? { ...e, hop: { ...e.hop, stage: 'air' as const } } : e)) };
    for (const s of [state, flying]) expect(antiairTarget(s.enemies, 2)).toBeNull();
    const after = run(state, 3000);
    expect(of(after.events, 'jetShot')).toEqual([]);
    expect(antiairAt(after.state, { lane: 2, col: 0 })?.reloadMs).toBe(0);
  });

  it('en los brotes 1 a 11 no vuela nadie, asi que en ellos no hace nada (T-118); en el 12, Dropper (T-121)', () => {
    for (const { id, boss, rounds } of OUTBREAKS) {
      const kinds = [boss, ...rounds.flatMap((round) => [...round.groups, ...(round.reinforcements?.groups ?? [])].map((group) => group.kind))];
      expect([...new Set(kinds.filter((kind) => kind && flies(kind)))], id).toEqual(id === 'slammer' ? ['dropper'] : []);
    }
  });

  it('primero la mas cercana a la salida, sea del carril que sea; al jefe, el ultimo', () => {
    const state = put(put(put(fight(), 'dropper', 1, 6), 'dropper', 3, 4), 'dropper', 2, 5);
    expect(antiairTarget(state.enemies, 2)?.lane).toBe(3);
  });

  it('no dispara a la que aun no entro en el jardin', () => {
    expect(antiairTarget(put(fight(), 'dropper', 2, BOARD.columns + 1.5).enemies, 2)).toBeNull();
  });
});

describe('el tiro', () => {
  it('no lo para nada: ni un muro ni un Brick', () => {
    const state = put(put(fight([[2, 0, createAntiair()], [2, 1, createWall()]]), 'brick', 2, 5), 'dropper', 2, 7, 1);
    const { events } = run(state, 500);
    expect(of(events, 'jetHit')).toHaveLength(1);
    expect(of(events, 'enemyKilled').map((e) => e.kind)).toEqual(['dropper']);
  });

  it('en el nivel 1 tumba una Dropper de nivel 10 en 3 tiros, en unos 3 segundos', () => {
    expect(Math.round(enemyMaxHp('dropper', 10))).toBe(5476);
    const { events } = run(put(fight([[1, 0, createAntiair()]]), 'dropper', 2, 8, 10), 3000);
    expect(of(events, 'jetHit')).toHaveLength(3);
    expect(of(events, 'enemyKilled')).toHaveLength(1);
  });

  it('dos sobre la misma no se la reparten: el tiro que sobra se pierde', () => {
    const { events, state } = run(put(fight([[1, 0, createAntiair()], [2, 0, createAntiair()]]), 'dropper', 1, 6, 1), 600);
    expect(of(events, 'jetShot')).toHaveLength(2);
    expect(of(events, 'jetHit')).toHaveLength(1);
    expect(of(events, 'jetLost')).toHaveLength(1);
    expect(state.jets).toEqual([]);
  });

  it('su nivel sale de las mejoras de la partida y sube su dano; el nivel base no', () => {
    const shot = (change: Partial<MatchState>) => of(run(put(fight([[1, 0, createAntiair()]], change), 'dropper', 1, 6, 10), 100).events, 'jetShot')[0].jet.damage;
    expect(shot({})).toBe(ANTIAIR.damage);
    expect(shot({ baseLevel: 10 })).toBe(ANTIAIR.damage);
    expect(antiairLevel({ antiair: 9 })).toBe(10);
    expect(shot({ upgrades: { antiair: 9 } })).toBeCloseTo(antiairDamage(10));
    expect(shot({ throttle: { ms: 5000, damage: 1, fireRate: 0 } as MatchState['throttle'] })).toBe(ANTIAIR.damage * 2);
  });
});

describe('para Blaster, Spotter y Dropper', () => {
  it('se duerme: ni dispara ni recarga hasta despertar', () => {
    const asleep = napped({ ...createAntiair(), reloadMs: 500 }, BLASTER.napMs);
    const { events, state } = run(put(fight([[1, 0, asleep]]), 'dropper', 1, 8, 13), 1000);
    expect(of(events, 'jetShot')).toEqual([]);
    expect(antiairAt(state, { lane: 1, col: 0 })).toMatchObject({ reloadMs: 500, napMs: BLASTER.napMs - 1000 });
  });

  it('no la eligen si hay otra cosa que dispare, y Dropper no le suelta nada', () => {
    const lane = [createPlant(), null, createAntiair(), null, null, null, null, null, null];
    expect(firePower(createAntiair(), NO_UPGRADES)).toBe(0);
    expect(snipeTarget(lane, 8, NO_UPGRADES)).toBe(0);
    const garden = fight([[1, 0, createPlant()], [3, 4, createAntiair()]]);
    expect(pickTargets(garden, null, 1).targets).toEqual([{ lane: 1, col: 0 }]);
    const alone = run(put(fight([[4, 3, createAntiair()]]), 'dropper', 4, 3.7, 1, 1e9), 1000);
    expect(of(alone.events, 'payloadDropped')).toEqual([]);
  });
});

describe('la partida guardada', () => {
  it('guarda la antiaerea y sus tiros, y no acepta los rotos', () => {
    const state = run(put(fight([[1, 0, createAntiair(200)]]), 'dropper', 1, 6, 10), 100).state;
    expect(state.jets).toHaveLength(1);
    const raw = encodeSave(state, null, 0);
    expect(decodeSave(raw)?.match).toEqual(state);
    const broken = (change: (match: MatchState) => unknown) => decodeSave(JSON.stringify({ ...JSON.parse(raw), match: change(state) }));
    expect(broken((m) => ({ ...m, jets: [{ ...m.jets[0], ms: -1 }] }))).toBeNull();
    expect(broken((m) => ({ ...m, jets: undefined }))).toBeNull();
    expect(broken((m) => ({ ...m, upgrades: { antiair: ANTIAIR.maxLevel } }))).toBeNull();
    expect(broken((m) => ({ ...m, plants: m.plants.map((row) => row.map((s) => s && { ...s, hp: 501 })) }))).toBeNull();
  });
});
