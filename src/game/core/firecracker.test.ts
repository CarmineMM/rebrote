import { describe, expect, it } from 'vitest';
import { BOARD, CLONE, DEVICES, FIRECRACKER, GRENADE } from '../config/balance';
import { decodeSave, encodeSave, isMatchState } from '../save';
import type { Cell } from './board';
import { enemyMaxHp, isAirborne, spawnEnemy, stepCombat, type CombatEvent, type Enemy, type EnemyKind } from './combat';
import { firecrackerBlocker, firecrackerCells, firecrackerDamage, firecrackerFromParam, isFirecrackerList, lightFirecracker } from './firecracker';
import { createMatch, createPlant, type MatchState, type Sown } from './match';
import { powerCharges, powersFromParam, throwGrenade } from './powers';
import { createShooter } from './plants';
import { landStatue } from './statue';

/**
 * La traca de Ada (T-120; TK-01 a TK-05): 3 x 3, arriba al reventar y abajo al caer las chispas, y espanta a lo que vuela.
 */
const CENTER: Cell = { lane: 2, col: 4 };

const attacking = (level = 1, outbreak: Parameters<typeof createMatch>[2] = 'melissa'): MatchState => {
  const state = createMatch(0, 0, outbreak, false, [
    { id: 'grenade', level: 1 },
    { id: 'firecracker', level },
  ]);
  return { ...state, enemies: [], round: { ...state.round, phase: 'attack', prepMs: 0, elapsedMs: 0, released: 0 } };
};

const put = (state: MatchState, at: Cell, sown: Sown): MatchState => ({
  ...state,
  plants: state.plants.map((lane, l) => lane.map((p, c) => (l === at.lane && c === at.col ? sown : p))),
});

/** Con un enemigo de `kind` en `lane` y `x`. */
const add = (state: MatchState, kind: EnemyKind, lane: number, x: number, level = 1): MatchState => spawnEnemy(state, kind, lane, x, undefined, 1, level);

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
const lost = (state: MatchState, before: Enemy): number => before.hp - (state.enemies.find((e) => e.id === before.id)?.hp ?? 0);
const last = (state: MatchState): Enemy => state.enemies[state.enemies.length - 1];

/** Enciende la traca en `CENTER` y la deja acabar. */
const blow = (state: MatchState, cell: Cell = CENTER) => run(lightFirecracker(state, cell), FIRECRACKER.sparksMs);

describe('lanzarla', () => {
  it('solo en el ataque, con una carga por partida en todos sus niveles', () => {
    const prep = createMatch(0, 0, 'creeper', false, [{ id: 'firecracker', level: 5 }]);
    expect(prep.powers).toEqual([{ id: 'firecracker', level: 5, charges: 1 }]);
    expect(firecrackerBlocker(prep, CENTER)).toBe('attack-only');
    expect(firecrackerBlocker(createMatch(), CENTER)).toBe('not-carried');
    const state = attacking();
    expect(firecrackerBlocker(state, CENTER)).toBeNull();
    const lit = lightFirecracker(state, CENTER);
    expect(powerCharges(lit, 'firecracker')).toBe(0);
    expect(firecrackerBlocker(lit, CENTER)).toBe('no-charges');
    expect(() => lightFirecracker(lit, CENTER)).toThrow();
  });

  it('en cualquier casilla del jardin, tambien encima de una planta, que no recibe nada', () => {
    expect(firecrackerBlocker(attacking(), { lane: -1, col: 0 })).toBe('off-board');
    expect(firecrackerBlocker(attacking(), { lane: 0, col: BOARD.columns })).toBe('off-board');
    const plant = createPlant(createShooter(1));
    const state = put(attacking(), CENTER, plant);
    expect(firecrackerBlocker(state, CENTER)).toBeNull();
    expect(blow(state).state.plants[CENTER.lane][CENTER.col]).toMatchObject({ hp: plant.hp });
  });

  it('alcanza 9 casillas y, en la esquina, 4', () => {
    expect(firecrackerCells(CENTER)).toHaveLength(9);
    expect(firecrackerCells(CENTER)[4]).toEqual(CENTER);
    expect(firecrackerCells({ lane: 0, col: 0 })).toEqual([
      { lane: 0, col: 0 },
      { lane: 0, col: 1 },
      { lane: 1, col: 0 },
      { lane: 1, col: 1 },
    ]);
    expect(firecrackerCells({ lane: 2, col: BOARD.columns - 1 })).toHaveLength(6);
    expect(firecrackerCells({ lane: 9, col: 0 })).toEqual([]);
  });

  it('por la direccion, en desarrollo', () => {
    expect(powersFromParam('traca:5')).toEqual([{ id: 'firecracker', level: 5 }]);
    expect(['1', '5', '0', '6', '', 'x', null].map(firecrackerFromParam)).toEqual([1, 5, null, null, null, null, null]);
  });
});

describe('sus niveles (TK-03, regla 14)', () => {
  it('300, 540, 972, 1750 y 4899: en el 5, el dano salta', () => {
    expect([1, 2, 3, 4, 5].map(firecrackerDamage)).toEqual([300, 540, 972, 1750, 4899]);
    expect(firecrackerDamage(DEVICES.maxLevel + 1)).toBe(4899);
    expect(FIRECRACKER.damage).toBe(GRENADE.damage / 2);
  });

  it('hace el dano del nivel con que se encendio', () => {
    const state = add(attacking(3), 'brick', 2, 4.5, 10);
    expect(lost(blow(state).state, last(state))).toBe(972);
  });
});

describe('abajo', () => {
  it('da una vez a todo lo que hay en sus casillas al caer las chispas, y a nadie mas', () => {
    let state = attacking();
    const spots: ReadonlyArray<readonly [number, number, boolean]> = [
      [1, 3.4, true],
      [2, 4.5, true],
      [3, 5.8, true],
      [0, 4.5, false],
      [4, 4.5, false],
      [2, 2.7, false],
      [2, 6.4, false],
    ];
    for (const [lane, x] of spots) state = add(state, 'brick', lane, x, 10);
    const { state: after, events } = blow(state);
    spots.forEach(([, , inside], i) => expect(lost(after, state.enemies[i]), `${i}`).toBe(inside ? 300 : 0));
    expect(of(events, 'firecrackerBurst')[0].enemyIds).toEqual([]);
    expect(of(events, 'firecrackerSparks')[0].enemyIds).toEqual([0, 1, 2].map((i) => state.enemies[i].id));
    expect(after.firecrackers).toEqual([]);
  });

  it('antes de las chispas no les hace nada', () => {
    const state = add(attacking(), 'brick', 2, 4.5, 10);
    const { state: burst, events } = run(lightFirecracker(state, CENTER), FIRECRACKER.burstMs);
    expect(of(events, 'firecrackerBurst')).toHaveLength(1);
    expect(lost(burst, last(state))).toBe(0);
    expect(burst.firecrackers).toMatchObject([{ ms: FIRECRACKER.burstMs, hit: [] }]);
  });

  it('un gusano de nivel 10 pierde 300; uno de nivel 1 cae y da su moneda', () => {
    const tough = add(attacking(), 'worm', 2, 4.5, 10);
    expect(lost(blow(tough).state, last(tough))).toBe(300);
    const { state, events } = blow(add(attacking(), 'worm', 2, 4.5));
    expect(state.enemies).toEqual([]);
    expect(of(events, 'enemyKilled')).toHaveLength(1);
  });

  it('tambien a ocultos y a jefes, y a los que duermen en el tablero', () => {
    const hidden = add(attacking(), 'lurker', 2, 5.4, 10);
    expect(lost(blow(hidden).state, last(hidden))).toBe(300);
    const boss = add(attacking(), 'elkCloner', 2, 5.2);
    expect(lost(blow(boss).state, last(boss))).toBe(300);
    const { state: landed } = landStatue(attacking(1, 'melissa'), CENTER);
    const statue = last(landed);
    expect(lost(blow(landed).state, statue)).toBe(300);
  });

  it('a Brain lo dana sin descubrirlo, como los demas ingenios', () => {
    const state = add(attacking(1, 'brain'), 'brain', 2, 5.4);
    const { state: after, events } = blow(state);
    expect(lost(after, last(state))).toBe(300);
    expect(of(events, 'revealed')).toEqual([]);
  });

  it('de los copiones que tumba, solo los primeros dejan copia, como la granada', () => {
    let state = attacking();
    for (let i = 0; i < CLONE.maxPerBlast + 2; i++) state = add(state, 'copycat', 1 + (i % 3), 4.2 + i * 0.1);
    expect(of(blow(state).events, 'cloned')).toHaveLength(CLONE.maxPerBlast);
  });

  it('no alcanza a lo que esta bajo tierra', () => {
    const state = add(attacking(), 'morris', 2, 4.5);
    const buried: MatchState = { ...state, enemies: state.enemies.map((e) => ({ ...e, retreat: { stage: 'burrow', from: 2, to: 2, ms: 99_000, stageMs: 99_000 } as unknown as Enemy['retreat'] })) };
    expect(lost(blow(buried).state, last(buried))).toBe(0);
  });
});

describe('a lo que salta (TK-05)', () => {
  it('al Skipper en el aire le da una vez y sigue su salto', () => {
    const skipper = add(attacking(), 'skipper', 2, 4.9, 10);
    const airborne: MatchState = { ...skipper, enemies: skipper.enemies.map((e) => ({ ...e, hop: { stage: 'air', ms: 0, from: 5.5, to: 3.2 } })) };
    const lit = lightFirecracker(airborne, CENTER);
    const near: MatchState = { ...lit, firecrackers: lit.firecrackers.map((f) => ({ ...f, ms: FIRECRACKER.burstMs - 50 })) };
    const { state: burst, events } = run(near, 50);
    expect(of(events, 'firecrackerBurst')[0].enemyIds).toEqual([last(airborne).id]);
    expect(lost(burst, last(airborne))).toBe(300);
    expect(isAirborne(last(burst))).toBe(true);
    expect(of(events, 'flewOff')).toEqual([]);
    const { state: after } = run(burst, FIRECRACKER.sparksMs - FIRECRACKER.burstMs);
    expect(lost(after, last(airborne))).toBe(300);
  });

  it('a quien despega entre el reventon y las chispas tambien le da', () => {
    const skipper = add(attacking(), 'skipper', 2, 4.9, 10);
    const lit = lightFirecracker(skipper, CENTER);
    const jumping: MatchState = {
      ...lit,
      firecrackers: lit.firecrackers.map((f) => ({ ...f, ms: FIRECRACKER.sparksMs - 50 })),
      enemies: lit.enemies.map((e) => ({ ...e, hop: { stage: 'air', ms: 0, from: 5.5, to: 3.2 } })),
    };
    expect(lost(run(jumping, 50).state, last(skipper))).toBe(300);
  });
});

describe('a lo que vuela (TK-02)', () => {
  it('tres Dropper de nivel 13 se van con lo que les quedaba, sin dar monedas ni quitar vidas', () => {
    let state = attacking();
    for (const lane of [1, 2, 3]) state = add(state, 'dropper', lane, 5.3, 13);
    const { state: after, events } = blow(state);
    expect(after.enemies).toEqual([]);
    expect(of(events, 'flewOff').map((e) => e.scared)).toEqual([true, true, true]);
    expect(of(events, 'enemyKilled')).toEqual([]);
    expect(of(events, 'enemyEscaped')).toEqual([]);
    expect(after.lives).toBe(state.lives);
  });

  it('vale igual en el nivel 1 que en el 5, pero la que muere por el dano si da su moneda', () => {
    const state = add(attacking(), 'dropper', 2, 5.3);
    const { events } = blow(state);
    expect(of(events, 'enemyKilled')).toHaveLength(1);
    expect(of(events, 'flewOff')).toEqual([]);
    expect(enemyMaxHp('dropper', 1)).toBeLessThanOrEqual(firecrackerDamage(1));
  });

  it('deja de soltar, y lo que ya solto cae', () => {
    let state = attacking();
    for (const col of [5, 4, 3]) state = put(state, { lane: 2, col }, createPlant(createShooter(10)));
    state = lightFirecracker(add(state, 'dropper', 2, 5.6, 13), CENTER);
    const { events } = run(state, 4000);
    expect(of(events, 'payloadDropped')).toHaveLength(1);
    expect(of(events, 'payloadLanded')).toMatchObject([{ cell: { lane: 2, col: 5 }, hit: true }]);
  });

  it('la que llega cuando ya revento pasa por encima de las chispas', () => {
    const lit = lightFirecracker(attacking(), CENTER);
    const { state: burst } = run(lit, FIRECRACKER.burstMs);
    const late = add(burst, 'dropper', 2, 5.5, 13);
    expect(lost(run(late, FIRECRACKER.sparksMs - FIRECRACKER.burstMs).state, last(late))).toBe(0);
  });

  it('la que esta fuera de sus casillas ni se entera, y la granada sigue sin darles', () => {
    const far = add(attacking(), 'dropper', 4, 5.3, 13);
    expect(lost(blow(far).state, last(far))).toBe(0);
    const near = add(attacking(), 'dropper', 2, 5.3, 13);
    const { state } = run(throwGrenade(near, CENTER), GRENADE.flightMs + GRENADE.fuseMs);
    expect(lost(state, last(near))).toBe(0);
  });
});

describe('la partida guardada', () => {
  it('se guarda encendida y sigue donde iba', () => {
    const lit = run(lightFirecracker(add(attacking(), 'brick', 2, 4.5, 10), CENTER), 300).state;
    expect(isMatchState(lit)).toBe(true);
    const loaded = decodeSave(encodeSave(lit, null, 0));
    expect(loaded?.match.firecrackers).toEqual(lit.firecrackers);
  });

  it('una lista rota no carga', () => {
    const good = { id: 1, cell: CENTER, ms: 300, damage: 300, hit: [4] };
    expect(isFirecrackerList([])).toBe(true);
    expect(isFirecrackerList([good])).toBe(true);
    for (const bad of [null, { ...good, cell: null }, { ...good, cell: { lane: 9, col: 0 } }, { ...good, ms: FIRECRACKER.sparksMs }, { ...good, damage: 0 }, { ...good, hit: ['x'] }]) {
      expect(isFirecrackerList([bad])).toBe(false);
    }
    expect(isFirecrackerList({})).toBe(false);
  });
});
