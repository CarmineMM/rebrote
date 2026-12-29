import { describe, expect, it } from 'vitest';
import { CALTROPS, ENEMIES, GEAR_WHEEL } from '../config/balance';
import { isMatchState } from '../save';
import type { Cell } from './board';
import { enemyMaxHp, spawnEnemy, stepCombat, type CombatEvent, type Enemy } from './combat';
import {
  caltropsAt,
  caltropsBlocker,
  caltropsCells,
  caltropsDps,
  caltropsDurationMs,
  caltropsWear,
  launchWheel,
  scatterCaltrops,
  wheelBlocker,
  wheelDamage,
} from './devices';
import { cardPlay, createMatch, createPlant, plantAt, type MatchState, type Sown } from './match';
import { iceWallBlocker, powerBlocker, powerCharges, powersFromParam, relocateBlocker, type CarriedPower } from './powers';
import { carriedFeatures } from './unlocks';
import { findStatue, landStatue } from './statue';

/**
 * Los ingenios de Ada (T-081): la rueda dentada (IG-06) recorre un carril y da a cada enemigo que cruza una vez; los abrojos
 * (IG-07) se tiran como el muro de hielo y quitan vida por segundo a quien los pisa. Ninguno toca a lo que va por el aire o
 * bajo tierra (IG-05).
 */
const DEVICES: CarriedPower[] = [
  { id: 'gearWheel', level: 1 },
  { id: 'caltrops', level: 1 },
];

/** Partida del brote `outbreak` en el ataque de su ronda 1, con los dos ingenios y sin nadie por salir. */
const attacking = (state: MatchState = createMatch(0, 0, 'melissa', false, DEVICES)): MatchState => ({
  ...state,
  round: { ...state.round, phase: 'attack', prepMs: 0, elapsedMs: 0, released: 0 },
});

function put(state: MatchState, at: Cell, sown: Sown): MatchState {
  return { ...state, plants: state.plants.map((lane, l) => lane.map((p, c) => (l === at.lane && c === at.col ? sown : p))) };
}

/** Avanza el combate en pasos de 50 ms durante `ms`, juntando los eventos. */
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

const ofType = <T extends CombatEvent['type']>(events: readonly CombatEvent[], type: T) =>
  events.filter((e): e is Extract<CombatEvent, { type: T }> => e.type === type);

const byId = (state: MatchState, id: number): Enemy | undefined => state.enemies.find((e) => e.id === id);

/** Lo que tarda la rueda en cruzar el jardin, con margen. */
const CROSSING_MS = ((GEAR_WHEEL.endX - GEAR_WHEEL.startX) / GEAR_WHEEL.speed) * 1000 + 200;

describe('en el panel', () => {
  it('se llevan como los inventos y se piden por la direccion en desarrollo', () => {
    const state = createMatch(0, 0, 'creeper', false, [
      { id: 'gearWheel', level: 1 },
      { id: 'caltrops', level: 1 },
    ]);
    expect(state.powers).toEqual([
      { id: 'gearWheel', level: 1, charges: 1 },
      { id: 'caltrops', level: 1, charges: 1 },
    ]);
    expect(powersFromParam('rueda,abrojos')).toEqual(DEVICES);
  });

  it('solo en el ataque, como la granada y el muro', () => {
    const prep = createMatch(0, 0, 'creeper', false, DEVICES);
    expect(powerBlocker(prep, 'gearWheel')).toBe('attack-only');
    expect(powerBlocker(prep, 'caltrops')).toBe('attack-only');
    expect(powerBlocker(attacking(prep), 'gearWheel')).toBeNull();
    expect(powerBlocker(attacking(prep), 'caltrops')).toBeNull();
  });
});

describe('los niveles de los ingenios (0.31.0, Carmine, 19 dic 2026)', () => {
  const carrying = (level: number): CarriedPower[] => [
    { id: 'gearWheel', level },
    { id: 'caltrops', level },
  ];

  it('el dano sube un 80 % sobre el nivel anterior y un 180 % en el 5 (T-106, Carmine): igual en los dos', () => {
    const levels = [1, 2, 3, 4, 5];
    expect(levels.map(wheelDamage)).toEqual([675, 1215, 2187, 3937, 11_022]);
    expect(levels.map(caltropsDps)).toEqual([40, 72, 130, 233, 653]);
    // Lo que duran los abrojos no crece con el dano: cada nivel suma un 45 % de lo de nivel 1, y el 5, un 95 % (T-105).
    expect(levels.map(caltropsDurationMs)).toEqual([65_000, 94_000, 124_000, 153_000, 215_000]);
    // Pasado el maximo no crecen mas.
    expect(wheelDamage(6)).toBe(wheelDamage(5));
  });

  it('la partida los trae con su nivel, con una carga; uno que no existe cuenta como el 1', () => {
    expect(createMatch(undefined, 0, 'melissa', false, carrying(5)).powers).toEqual([
      { id: 'gearWheel', level: 5, charges: 1 },
      { id: 'caltrops', level: 5, charges: 1 },
    ]);
    expect(createMatch(undefined, 0, 'melissa', false, carrying(6)).powers.map((p) => p.level)).toEqual([1, 1]);
    expect(powersFromParam('rueda:4,abrojos:9')).toEqual([
      { id: 'gearWheel', level: 4 },
      { id: 'caltrops', level: 1 },
    ]);
  });

  it('la rueda y los abrojos hacen lo de su nivel', () => {
    const state = attacking(createMatch(undefined, 0, 'melissa', false, carrying(5)));
    const hit = run(launchWheel(spawnEnemy(state, 'copycat', 2, 4.5, 20_000), 2), CROSSING_MS);
    expect(ofType(hit.events, 'wheelHit').map((h) => h.damage)).toEqual([11_022]);
    const pricked = spawnEnemy(scatterCaltrops(state, { lane: 2, col: 6 }).state, 'worm', 2, 7.2, 5000);
    const worm = byId(run(pricked, 12_000).state, pricked.enemies[0].id) as Enemy;
    expect(5000 - worm.hp).toBeCloseTo(653 / ENEMIES.worm.speed, 0);
  });

  it('en la partida guardada, ninguno pasa de su maximo', () => {
    const state = createMatch(undefined, 0, 'melissa', false, carrying(5));
    expect(isMatchState(state)).toBe(true);
    expect(isMatchState({ ...state, powers: state.powers.map((p) => ({ ...p, level: 6 })) })).toBe(false);
    const thrown = scatterCaltrops(attacking(state), { lane: 2, col: 6 }).state;
    expect(isMatchState({ ...thrown, caltrops: thrown.caltrops.map(({ lane, col, ms }) => ({ lane, col, ms })) })).toBe(false);
  });
});

describe('la rueda dentada (IG-06)', () => {
  it('nace en el camino de la izquierda, gasta su carga y no sale dos veces', () => {
    const state = launchWheel(attacking(), 2);
    expect(state.wheels).toEqual([{ id: 1, lane: 2, x: GEAR_WHEEL.startX, damage: GEAR_WHEEL.damage, hit: [] }]);
    expect(powerCharges(state, 'gearWheel')).toBe(0);
    expect(wheelBlocker(state, 2)).toBe('no-charges');
    expect(() => launchWheel(state, 2)).toThrow();
    expect(wheelBlocker(attacking(), 5)).toBe('off-board');
  });

  it('recorre el carril entero y a cada enemigo que cruza le quita lo suyo, una vez (seis Copycat de 900: 675 cada uno)', () => {
    expect(GEAR_WHEEL.damage).toBe(675);
    let state = attacking();
    for (const x of [2.5, 3.5, 4.5, 5.5, 6.5, 7.5]) state = spawnEnemy(state, 'copycat', 2, x, 900);
    state = spawnEnemy(state, 'copycat', 1, 4.5, 900);
    const ids = state.enemies.map((e) => e.id);
    const { state: after, events } = run(launchWheel(state, 2), CROSSING_MS);
    const hits = ofType(events, 'wheelHit');
    expect(hits.map((h) => h.enemyId).sort()).toEqual(ids.slice(0, 6).sort());
    expect(hits.every((h) => h.damage === GEAR_WHEEL.damage)).toBe(true);
    for (const id of ids.slice(0, 6)) expect(byId(after, id)?.hp).toBe(900 - GEAR_WHEEL.damage);
    // El de otro carril, nada.
    expect(byId(after, ids[6])?.hp).toBe(900);
    expect(ofType(events, 'wheelGone')).toHaveLength(1);
    expect(after.wheels).toEqual([]);
  });

  it('no dana ni mueve lo sembrado del carril', () => {
    let state = attacking();
    for (const col of [0, 3, 6]) state = put(state, { lane: 2, col }, createPlant());
    const after = run(launchWheel(state, 2), CROSSING_MS).state;
    for (const col of [0, 3, 6]) expect(plantAt(after, { lane: 2, col })?.hp).toBe(createPlant().hp);
  });

  it('no frena ni empuja: el enemigo sigue a su paso', () => {
    const state = spawnEnemy(attacking(), 'worm', 2, 5, 1000);
    const alone = run(state, 2000).state.enemies[0].x;
    const rolled = run(launchWheel(state, 2), 2000).state.enemies[0].x;
    expect(rolled).toBeCloseTo(alone, 9);
  });

  it('la copia que deja un Copycat que cae no se lleva otro golpe: nace detras de la rueda', () => {
    const state = spawnEnemy(attacking(), 'copycat', 2, 4.5, 100);
    const { state: after, events } = run(launchWheel(state, 2), CROSSING_MS);
    expect(ofType(events, 'wheelHit')).toHaveLength(1);
    const clone = after.enemies.find((e) => e.clone) as Enemy;
    expect(clone.hp).toBeCloseTo(enemyMaxHp('copycat', 1, true), 6);
  });

  it('no le da a lo que va por el aire ni bajo tierra (IG-05); al oculto si', () => {
    let state = attacking();
    state = spawnEnemy(state, 'skipper', 2, 4, 1000);
    const [skipper] = state.enemies;
    state = { ...state, enemies: [{ ...skipper, hop: { stage: 'air', ms: 0, from: 4.5, to: 0.5 } }] };
    state = spawnEnemy(state, 'worm', 2, 6, 1000);
    const buried = state.enemies[1];
    state = { ...state, enemies: [state.enemies[0], { ...buried, retreat: { stage: 'burrow', ms: 0, from: 7, to: 5, fromLane: 2, toLane: 2 } }] };
    state = spawnEnemy(state, 'lurker', 2, 7.5, 1000);
    const lurker = state.enemies[2];
    const hits = ofType(run(launchWheel(state, 2), CROSSING_MS).events, 'wheelHit');
    expect(hits.map((h) => h.enemyId)).toEqual([lurker.id]);
  });

  it('a la estatua de Michelangelo le da su golpe y sigue', () => {
    const carried = carriedFeatures('michelangelo', ['melissa']);
    const landed = landStatue(createMatch(5000, 1, 'michelangelo', true, DEVICES, 1, carried), { lane: 2, col: 4 }).state;
    const state = spawnEnemy(attacking(landed), 'worm', 2, 7.5, 1000);
    const statue = findStatue(state) as Enemy;
    const hits = ofType(run(launchWheel(state, 2), CROSSING_MS).events, 'wheelHit');
    expect(hits.map((h) => h.enemyId)).toEqual([statue.id, state.enemies[1].id]);
  });

  it('al escudo de Melissa le da su golpe y sigue (regla 15)', () => {
    const landed = landStatue(createMatch(5000, 1, 'melissa', false, DEVICES), { lane: 2, col: 5 }).state;
    const state = attacking(landed);
    const melissa = findStatue(state) as Enemy;
    const hits = ofType(run(launchWheel(state, 2), CROSSING_MS).events, 'wheelHit');
    expect(hits.map((h) => h.enemyId)).toEqual([melissa.id]);
  });

  it('a Creeper en pleno salto no le da: pasa por debajo (regla 15)', () => {
    let state = attacking(createMatch(0, 0, 'creeper', false, DEVICES));
    state = spawnEnemy(state, 'creeper', 2, 5);
    const [creeper] = state.enemies;
    state = { ...state, enemies: [{ ...creeper, jump: { stage: 'air', from: 2, to: 2, ms: 60_000, stageMs: 60_000 } }] };
    expect(ofType(run(launchWheel(state, 2), CROSSING_MS).events, 'wheelHit')).toEqual([]);
  });

  it('va en la partida guardada', () => {
    const state = run(launchWheel(attacking(), 2), 500).state;
    expect(state.wheels).toHaveLength(1);
    expect(isMatchState(JSON.parse(JSON.stringify(state)))).toBe(true);
    expect(isMatchState({ ...state, wheels: [{ ...state.wheels[0], lane: 9 }] })).toBe(false);
  });
});

describe('los abrojos (IG-07)', () => {
  const at: Cell = { lane: 2, col: 6 };

  it('se tiran como el muro de hielo, en tres casillas vacias de una columna, y gastan su carga', () => {
    const { state, cells } = scatterCaltrops(attacking(), at);
    expect(cells).toEqual(caltropsCells(at));
    expect(cells).toEqual([
      { lane: 1, col: 6 },
      { lane: 2, col: 6 },
      { lane: 3, col: 6 },
    ]);
    expect(state.caltrops.map((c) => c.ms)).toEqual([CALTROPS.durationMs, CALTROPS.durationMs, CALTROPS.durationMs]);
    expect(powerCharges(state, 'caltrops')).toBe(0);
    expect(caltropsBlocker(state, { lane: 2, col: 2 })).toBe('no-charges');
  });

  it('no caben sobre lo sembrado, el jefe que espera, una casilla fundida ni otros abrojos; los enemigos no estorban', () => {
    expect(caltropsBlocker(put(attacking(), { lane: 3, col: 6 }, createPlant()), at)).toBe('occupied');
    expect(caltropsBlocker({ ...attacking(), slag: [{ lane: 1, col: 6 }] }, at)).toBe('molten');
    expect(caltropsBlocker(spawnEnemy(attacking(), 'worm', 2, 6.5), at)).toBeNull();
    const twice = { ...attacking(), caltrops: [{ lane: 3, col: 6, dps: CALTROPS.dps, ms: 1000, fullMs: 1000 }] };
    expect(caltropsBlocker(twice, at)).toBe('occupied');
  });

  it('mientras estan, ahi no se siembra, no se monta, no se recoloca ni cabe el muro de hielo', () => {
    let state = scatterCaltrops(attacking(createMatch(5000, 0, 'melissa', false, [...DEVICES])), at).state;
    expect(cardPlay(state, 'shooter', at).blocker).toBe('occupied');
    expect(cardPlay(state, 'crossbow', at).blocker).toBe('occupied');
    state = put(state, { lane: 0, col: 0 }, createPlant());
    state = { ...state, powers: [...state.powers, { id: 'relocate', level: 1, charges: 1 }, { id: 'iceWall', level: 1, charges: 1 }] };
    expect(relocateBlocker(state, { lane: 0, col: 0 }, at)).toBe('occupied');
    expect(iceWallBlocker(state, { lane: 2, col: 6 })).toBe('occupied');
  });

  it('a quien camina por encima le quitan lo suyo por segundo sin pararlo: un gusano, unos 160 al cruzar', () => {
    const state = spawnEnemy(scatterCaltrops(attacking(), at).state, 'worm', 2, 7.2, 1000);
    const id = state.enemies[0].id;
    const { state: after, events } = run(state, 12_000);
    const worm = byId(after, id) as Enemy;
    expect(1000 - worm.hp).toBeCloseTo(CALTROPS.dps / ENEMIES.worm.speed, 0);
    expect(worm.x).toBeLessThan(at.col);
    expect(ofType(events, 'caltropsStepped')).toEqual([{ type: 'caltropsStepped', enemyId: id, cell: at }]);
  });

  it('al Brick le hacen el dano entero, que va despacio: unos 500', () => {
    const state = spawnEnemy(scatterCaltrops(attacking(createMatch(0, 0, 'chernobyl', false, DEVICES)), at).state, 'brick', 2, 7.2, 10_000);
    const id = state.enemies[0].id;
    const after = run(state, 30_000).state;
    expect(10_000 - (byId(after, id) as Enemy).hp).toBeCloseTo(CALTROPS.dps / ENEMIES.brick.speed, 0);
  });

  it('nadie los muerde ni se para delante', () => {
    const state = spawnEnemy(scatterCaltrops(attacking(), at).state, 'worm', 2, 7.2, 1000);
    const { events } = run(state, 8000);
    expect(ofType(events, 'bite')).toEqual([]);
  });

  it('no tocan a lo que va bajo tierra', () => {
    let state = spawnEnemy(scatterCaltrops(attacking(), at).state, 'worm', 2, 6.5, 1000);
    const [buried] = state.enemies;
    state = { ...state, enemies: [{ ...buried, retreat: { stage: 'burrow', ms: 0, from: 6.5, to: 6.5, fromLane: 2, toLane: 2 } }] };
    const after = run(state, 200).state;
    expect(byId(after, buried.id)?.hp).toBe(1000);
  });

  it('se gastan a los 65 s y dejan la casilla libre', () => {
    const state = scatterCaltrops(attacking(), at).state;
    expect(caltropsWear(state.caltrops[0])).toBe(1);
    const half = run(state, CALTROPS.durationMs / 2).state;
    expect(caltropsWear(half.caltrops[0])).toBeCloseTo(0.5, 2);
    const { state: after, events } = run(state, CALTROPS.durationMs + 100);
    expect(after.caltrops).toEqual([]);
    expect(ofType(events, 'caltropsGone')).toHaveLength(3);
    expect(caltropsAt(after, at)).toBeNull();
    expect(cardPlay({ ...after, balance: 1000 }, 'shooter', at).blocker).toBeNull();
  });

  it('se funden con su casilla (Chernobyl)', () => {
    const state = { ...scatterCaltrops(attacking(), at).state, slag: [at] };
    const { state: after, events } = run(state, 50);
    expect(caltropsAt(after, at)).toBeNull();
    expect(after.caltrops).toHaveLength(2);
    expect(ofType(events, 'caltropsGone')).toEqual([{ type: 'caltropsGone', cell: at, molten: true }]);
  });

  it('van en la partida guardada', () => {
    const state = scatterCaltrops(attacking(), at).state;
    expect(isMatchState(JSON.parse(JSON.stringify(state)))).toBe(true);
    expect(isMatchState({ ...state, caltrops: [...state.caltrops, state.caltrops[0]] })).toBe(false);
  });
});
