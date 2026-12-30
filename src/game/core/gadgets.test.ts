import { describe, expect, it } from 'vitest';
import { COSTS, CROSSBOW, ENEMIES } from '../config/balance';
import { isMatchState } from '../save';
import type { Cell } from './board';
import { hasTarget, spawnEnemy, stepCombat, type CombatEvent, type Enemy } from './combat';
import { boltPierces, createBolt, createCrossbow, isFiringPiece, isGadget, movedBolt, type Bolt } from './gadgets';
import {
  cardCost,
  cardPlay,
  cardTap,
  createMatch,
  createMine,
  createPlant,
  crossbowAt,
  playCard,
  type MatchState,
  type Sown,
} from './match';
import { sownMaxHp } from './sownHp';
import { elementInfusion, fusionBlocker, levelUpOffer, uprootRefund, uprootSown } from './sownActions';
import { relocatePlant, relocateSourceBlocker, relocatedHp } from './powers';
import { availableCards, carriedFeatures, isUnlocked } from './unlocks';
import { findStatue, landStatue } from './statue';
import { emptyStatue } from './statueTopple';

/**
 * La ballesta (T-064): el primer artilugio. Se monta como se siembra una disparadora, dispara virotes que atraviesan la fila
 * (BA-01: entero al primero y un tercio a los 3 siguientes), no se infunde, ni se fusiona ni sube de nivel, se desmonta
 * (BA-04) y se recoloca (BA-08). Llega en la ronda 1 del brote 6 (BA-10).
 */
const cell: Cell = { lane: 2, col: 1 };
const THIRD = CROSSBOW.damage * CROSSBOW.pierceShare;

/** Partida del brote 6 en su ronda 1, con moneda de sobra y, si se piden, inventos. */
const melissa = (balance = 5000, powers: Parameters<typeof createMatch>[4] = [], baseLevel = 1): MatchState =>
  createMatch(balance, 0, 'melissa', false, powers, baseLevel);

/** El estado con `sown` en `at`. */
function put(state: MatchState, at: Cell, sown: Sown | null): MatchState {
  return { ...state, plants: state.plants.map((lane, l) => (l === at.lane ? lane.map((old, c) => (c === at.col ? sown : old)) : lane)) };
}

/** La ronda en curso, en su ataque. */
const attacking = (state: MatchState): MatchState => ({ ...state, round: { ...state.round, phase: 'attack' } });

/** Gusanos de mucha vida en el carril del virote, en `xs`. */
function worms(state: MatchState, xs: readonly number[], hp = 1000, lane = cell.lane): MatchState {
  return xs.reduce((s, x) => spawnEnemy(s, 'worm', lane, x, hp), state);
}

/** Avanza el combate en pasos de 50 ms durante `ms`, juntando los eventos. */
function run(state: MatchState, ms: number): { state: MatchState; events: CombatEvent[] } {
  const events: CombatEvent[] = [];
  let current = state;
  for (let t = 0; t < ms; t += 50) {
    const step = stepCombat(current, 50);
    current = step.state;
    events.push(...step.events);
  }
  return { state: current, events };
}

const boltHits = (events: readonly CombatEvent[]) =>
  events.filter((e): e is Extract<CombatEvent, { type: 'boltHit' }> => e.type === 'boltHit');

/** Un virote ya en vuelo, con la punta en `x`. */
const flying = (state: MatchState, x: number, lane = cell.lane): MatchState => ({ ...state, bolts: [{ id: 900, lane, x, hits: [] }] });

describe('montarla (T-064)', () => {
  it('llega en la ronda 1 del brote 6 y su carta va la quinta, al final de la bandeja (BA-06, BA-10)', () => {
    const state = melissa();
    expect(isUnlocked(state, 'crossbow')).toBe(true);
    expect(availableCards(state)).toEqual(['shooter', 'fire', 'ice', 'shield', 'crossbow']);
  });

  it('antes del brote 6 no esta; con el brote 6 vencido viaja a los brotes 1 a 5 desde su ronda 1 (regla 15)', () => {
    expect(availableCards(createMatch(5000, 0, 'michelangelo'))).not.toContain('crossbow');
    for (const outbreak of ['creeper', 'elkCloner', 'brain', 'morris', 'michelangelo'] as const) {
      const carried = carriedFeatures(outbreak, ['melissa']);
      expect(carried).toContain('crossbow');
      expect(availableCards(createMatch(5000, 0, outbreak, true, [], 1, carried))).toContain('crossbow');
    }
  });

  it('se monta en una casilla vacia y cuesta 150 (BA-02); el nivel base del vivero no le toca', () => {
    const play = cardPlay(melissa(), 'crossbow', cell);
    expect(play).toEqual({ action: 'sow', cost: COSTS.crossbow, multiplier: 1, blocker: null });
    expect(COSTS.crossbow).toBe(150);
    const state = playCard(melissa(), 'crossbow', cell);
    expect(state.balance).toBe(5000 - 150);
    expect(crossbowAt(state, cell)).toEqual(createCrossbow());
    expect(crossbowAt(playCard(melissa(5000, [], 5), 'crossbow', cell), cell)).toEqual(createCrossbow());
    expect(sownMaxHp(createCrossbow())).toBe(CROSSBOW.hp);
  });

  it('no se monta donde no se siembra: ocupada, la casilla de la estatua, fuera del cesped, sin moneda o aun bloqueada', () => {
    const sown = put(melissa(), cell, createPlant());
    expect(cardPlay(sown, 'crossbow', cell).blocker).toBe('occupied');
    expect(cardPlay(melissa(), 'crossbow', { lane: 2, col: 9 }).blocker).toBe('off-board');
    expect(cardPlay(melissa(100), 'crossbow', cell).blocker).toBe('insufficient-funds');
    expect(cardPlay(createMatch(5000, 0, 'michelangelo'), 'crossbow', cell).blocker).toBe('locked');
    const carried = carriedFeatures('michelangelo', ['melissa']);
    const statue = landStatue(createMatch(5000, 1, 'michelangelo', true, [], 1, carried), { lane: 2, col: 4 }).state;
    expect(cardPlay(statue, 'crossbow', { lane: 2, col: 4 }).blocker).toBe('occupied');
  });

  it('fuego, hielo o escudo sobre ella no hacen nada ni cobran; otra ballesta encima tampoco (BA-05)', () => {
    const state = playCard(melissa(), 'crossbow', cell);
    for (const card of ['fire', 'ice', 'shield', 'crossbow'] as const) {
      expect(cardPlay(state, card, cell).blocker).toBe('occupied');
      expect(cardTap(state, card, cell)).toBe('release');
      expect(() => playCard(state, card, cell)).toThrow();
    }
  });

  it('no se infunde, no se fusiona ni sube de nivel', () => {
    let state = playCard(melissa(), 'crossbow', cell);
    state = put(state, { lane: 0, col: 0 }, createMine('fire'));
    state = put(state, { lane: 0, col: 1 }, createPlant());
    expect(levelUpOffer(state, cell)).toBeNull();
    expect(elementInfusion(state, { lane: 0, col: 0 }, cell).blocker).toBe('no-plant');
    expect(fusionBlocker(state, { lane: 0, col: 1 }, cell)).toBe('no-plant');
    expect(fusionBlocker(state, cell, { lane: 0, col: 1 })).toBe('no-plant');
  });

  it('es un artilugio y una pieza que dispara; la disparadora dispara pero no es un artilugio', () => {
    expect(isGadget(createCrossbow())).toBe(true);
    expect(isFiringPiece(createCrossbow())).toBe(true);
    expect(isGadget(createPlant())).toBe(false);
    expect(isFiringPiece(createPlant())).toBe(true);
    expect(isFiringPiece(createMine('ice'))).toBe(false);
  });
});

describe('desmontarla y recolocarla (BA-04, BA-08)', () => {
  it('desmontar devuelve la mitad, 75, este como este de vida, y deja la casilla libre', () => {
    const state = playCard(melissa(), 'crossbow', cell);
    expect(uprootRefund(state, cell)).toBe(75);
    expect(uprootRefund(put(state, cell, { ...createCrossbow(), hp: 10 }), cell)).toBe(75);
    const after = uprootSown(state, cell);
    expect(after.plants[cell.lane][cell.col]).toBeNull();
    expect(after.balance).toBe(state.balance + 75);
  });

  it('con el virote y la cuerda al maximo cuesta 300, y desmontarla devuelve 150 (0.37.8)', () => {
    const rich = (balance: number) => ({ ...melissa(balance), upgrades: { cord: 5, bolt: 5 } });
    expect(cardCost('crossbow', rich(0).upgrades)).toBe(300);
    expect(cardCost('shooter', rich(0).upgrades)).toBe(COSTS.shooter);
    expect(cardPlay(rich(299), 'crossbow', cell)).toEqual({ action: 'sow', cost: 300, multiplier: 1, blocker: 'insufficient-funds' });
    const state = playCard(rich(300), 'crossbow', cell);
    expect(state.balance).toBe(0);
    expect(uprootRefund(state, cell)).toBe(150);
    expect(uprootSown(state, cell).balance).toBe(150);
  });

  it('se recoloca con el invento con su recarga, y llega con la vida llena (0.30.15)', () => {
    let state = playCard(melissa(5000, [{ id: 'relocate', level: 1 }]), 'crossbow', cell);
    state = put(state, cell, { kind: 'crossbow', hp: 120, reloadMs: 800 });
    expect(relocateSourceBlocker(state, cell)).toBeNull();
    const to = { lane: 4, col: 6 };
    const moved = relocatePlant(state, cell, to);
    expect(crossbowAt(moved, cell)).toBeNull();
    expect(crossbowAt(moved, to)).toEqual({ kind: 'crossbow', hp: CROSSBOW.hp, reloadMs: 800 });
    expect(relocatedHp({ kind: 'crossbow', hp: 120, reloadMs: 0 }, 1)).toBe(CROSSBOW.hp);
    expect(relocatedHp({ kind: 'crossbow', hp: 290, reloadMs: 0 }, 10)).toBe(CROSSBOW.hp);
  });
});

describe('disparar (BA-02)', () => {
  it('dispara un virote cuando tiene delante un enemigo visible ya en el cesped, cada 4 s', () => {
    const state = worms(attacking(playCard(melissa(), 'crossbow', cell)), [7]);
    const first = stepCombat(state, 50);
    expect(first.events).toContainEqual({ type: 'boltShot', cell, bolt: expect.objectContaining({ lane: 2, x: 1.5, hits: [] }) });
    expect(first.state.bolts).toHaveLength(1);
    expect(crossbowAt(first.state, cell)?.reloadMs).toBe(CROSSBOW.fireIntervalMs);
    const { events } = run(first.state, CROSSBOW.fireIntervalMs);
    expect(events.filter((e) => e.type === 'boltShot')).toHaveLength(1);
  });

  it('a la estatua dormida, solo durante el ataque, como una disparadora; solo hacia delante y no a los ocultos', () => {
    const carried = carriedFeatures('michelangelo', ['melissa']);
    const prep = landStatue(createMatch(5000, 1, 'michelangelo', true, [], 1, carried), { lane: 2, col: 6 }).state;
    const aimed = playCard(prep, 'crossbow', cell);
    expect(stepCombat(aimed, 50).events.some((e) => e.type === 'boltShot')).toBe(false);
    expect(stepCombat(attacking(aimed), 50).events.some((e) => e.type === 'boltShot')).toBe(true);
    const mounted = playCard(melissa(), 'crossbow', { lane: 2, col: 4 });
    expect(stepCombat(worms(attacking(mounted), [2]), 50).events.some((e) => e.type === 'boltShot')).toBe(false);
    // Lejos de lo sembrado, para que no se descubra (LK-02).
    const far = { lane: 2, col: 0 };
    const hidden = spawnEnemy(attacking(playCard(melissa(), 'crossbow', far)), 'lurker', 2, 8);
    expect(hasTarget(hidden.enemies, far)).toBe(false);
    expect(stepCombat(hidden, 50).events.some((e) => e.type === 'boltShot')).toBe(false);
  });

  it('una detras de un muro propio dispara igual, por encima', () => {
    let state = attacking(playCard(melissa(), 'crossbow', cell));
    state = playCard(state, 'shield', { lane: 2, col: 2 });
    expect(stepCombat(worms(state, [7]), 50).events.some((e) => e.type === 'boltShot')).toBe(true);
  });
});

describe('el virote atraviesa (BA-01)', () => {
  it('entero al primero y un tercio a cada uno de los 3 siguientes; el quinto y el sexto, nada', () => {
    const state = worms(flying(attacking(melissa()), 3), [4, 4.6, 5.2, 5.8, 6.4, 7]);
    const { state: after, events } = run(state, 1000);
    const hits = boltHits(events);
    expect(hits.map((h) => h.order)).toEqual([0, 1, 2, 3]);
    expect(hits.map((h) => h.damage)).toEqual([CROSSBOW.damage, THIRD, THIRD, THIRD]);
    expect(Math.round(THIRD)).toBe(17);
    const ids = state.enemies.map((e) => e.id);
    expect(hits.map((h) => h.enemyId)).toEqual(ids.slice(0, 4));
    expect(events).toContainEqual({ type: 'boltGone', boltId: 900 });
    expect(after.bolts).toEqual([]);
    for (const e of after.enemies.slice(4)) expect(e.hp).toBe(1000);
  });

  it('dos en el mismo punto cuentan los dos, uno tras otro, y ninguno recibe dos golpes', () => {
    const state = worms(flying(attacking(melissa()), 3), [5, 5]);
    const hits = boltHits(run(state, 1000).events);
    expect(hits.map((h) => [h.enemyId, h.order])).toEqual([
      [state.enemies[0].id, 0],
      [state.enemies[1].id, 1],
    ]);
  });

  it('si el primero muere con el virote, los de detras reciben su tercio igual', () => {
    let state = worms(flying(attacking(melissa()), 3), [4], 10);
    state = worms(state, [5, 6]);
    const { state: after, events } = run(state, 1000);
    expect(events).toContainEqual(expect.objectContaining({ type: 'enemyKilled', enemyId: state.enemies[0].id }));
    expect(boltHits(events).map((h) => h.damage)).toEqual([CROSSBOW.damage, THIRD, THIRD]);
    expect(after.enemies.map((e) => e.hp)).toEqual([1000 - THIRD, 1000 - THIRD]);
  });

  it('al oculto que ya vuela le da, como una bala (LK-04)', () => {
    const state = spawnEnemy(flying(attacking(melissa()), 3), 'lurker', 2, 5, 1000);
    expect(boltHits(run(state, 600).events)).toEqual([expect.objectContaining({ enemyId: state.enemies[0].id, order: 0 })]);
  });

  it('a los que estan en el aire no les da: los pasa y el siguiente se lleva el golpe entero', () => {
    let state = spawnEnemy(flying(attacking(melissa()), 3), 'skipper', 2, 5, 1000);
    const skipper = state.enemies[0];
    state = { ...state, enemies: [{ ...skipper, hop: { stage: 'air', ms: 0, from: 5.5, to: 2 } }] };
    state = worms(state, [6.5]);
    const hits = boltHits(stepCombat(state, 50).events.concat(run(stepCombat(state, 50).state, 500).events));
    expect(hits.every((h) => h.enemyId !== skipper.id)).toBe(true);
    expect(hits.find((h) => h.enemyId === state.enemies[1].id)?.order).toBe(0);
  });

  it('a los que van bajo tierra (Morris) tampoco: los pasa', () => {
    let state = worms(flying(attacking(melissa()), 3), [5, 6.5]);
    const [buried] = state.enemies;
    state = { ...state, enemies: [{ ...buried, retreat: { stage: 'burrow', ms: 0, from: 7, to: 5, fromLane: 2, toLane: 2 } }, ...state.enemies.slice(1)] };
    const hits = boltHits(run(state, 600).events);
    expect(hits.every((h) => h.enemyId !== buried.id)).toBe(true);
    expect(hits.find((h) => h.enemyId === state.enemies[1].id)?.order).toBe(0);
  });

  it('una copia que nace mas adelante en su camino tambien cuenta para la fila', () => {
    const bolt: Bolt = { ...createBolt(1, cell), x: 4, hits: [7] };
    const pierced = boltPierces(bolt, [{ id: 8, front: 4.2, x: 4.6 }, { id: 9, front: 3.5, x: 3.9 }], 4.45);
    expect(pierced).toEqual([{ id: 8, damage: THIRD, order: 1 }]);
    expect(movedBolt(bolt, pierced, 4.45)).toEqual({ ...bolt, x: 4.45, hits: [7, 8] });
    expect(movedBolt({ ...bolt, hits: [1, 2, 3] }, pierced, 4.45)).toBeNull();
    expect(movedBolt(bolt, [], 9.1)).toBeNull();
  });
});

describe('con lo que ya existe', () => {
  const statueMatch = (): MatchState => {
    const carried = carriedFeatures('michelangelo', ['melissa']);
    const landed = landStatue(createMatch(5000, 1, 'michelangelo', true, [], 1, carried), { lane: 2, col: 4 }).state;
    return attacking(landed);
  };

  it('atraviesa la estatua de Michelangelo: entera a ella y un tercio a los de detras, aunque esten ocultos', () => {
    let state = statueMatch();
    state = spawnEnemy(state, 'lurker', 2, 6.5, 1000, 1, 4);
    state = spawnEnemy(state, 'lurker', 2, 7.2, 1000, 1, 4);
    const statue = findStatue(state) as Enemy;
    const hits = boltHits(run(flying(state, 3.9), 600).events);
    expect(hits.map((h) => [h.enemyId, h.damage])).toEqual([
      [statue.id, CROSSBOW.damage],
      [state.enemies[1].id, THIRD],
      [state.enemies[2].id, THIRD],
    ]);
  });

  it('cuenta como pieza que dispara para lo que crece la estatua al vaciarse (BA-07)', () => {
    let state = statueMatch();
    state = put(state, { lane: 0, col: 0 }, createCrossbow());
    state = put(state, { lane: 1, col: 0 }, createCrossbow());
    state = put(state, { lane: 3, col: 0 }, createPlant());
    const statue = findStatue(state) as Enemy;
    const maxHp = statue.statue?.maxHp ?? 0;
    expect(emptyStatue(state, { ...statue, kind: 'michelangelo' }, maxHp, state.plants).hp).toBeCloseTo(maxHp * 1.24, 6);
  });

  it('la muerden como a todo lo sembrado', () => {
    const at = { lane: 2, col: 3 };
    const state = spawnEnemy(attacking(playCard(melissa(), 'crossbow', at)), 'worm', 2, at.col + 0.5 + ENEMIES.worm.reach, 1000);
    const { state: after, events } = run(state, 3000);
    expect(events).toContainEqual(expect.objectContaining({ type: 'bite', cell: at }));
    expect(crossbowAt(after, at)?.hp ?? 0).toBeLessThan(CROSSBOW.hp);
  });

  it('le escupen y le recitan como a todo lo sembrado', () => {
    const at = { lane: 2, col: 1 };
    for (const kind of ['spitter', 'minstrel'] as const) {
      const state = spawnEnemy(attacking(playCard(melissa(), 'crossbow', at)), kind, 2, at.col + 2.5, 100000);
      const { state: after } = run(state, 8000);
      expect(crossbowAt(after, at)?.hp ?? 0, kind).toBeLessThan(CROSSBOW.hp);
    }
  });

  it('Michelangelo la aplasta al caer en su casilla, sin devolver nada (MI-08)', () => {
    const at = { lane: 2, col: 4 };
    const before = playCard(melissa(), 'crossbow', at);
    const landing = landStatue(before, at);
    expect(landing.crushed).toMatchObject({ kind: 'crossbow' });
    expect(crossbowAt(landing.state, at)).toBeNull();
    expect(landing.state.balance).toBe(before.balance);
  });

  it('la partida guardada lleva la ballesta y sus virotes; uno que ya atraveso a todos no vale', () => {
    const state = { ...playCard(melissa(), 'crossbow', cell), bolts: [{ ...createBolt(5, cell), hits: [1, 2] }] };
    expect(isMatchState(JSON.parse(JSON.stringify(state)))).toBe(true);
    expect(isMatchState({ ...state, bolts: [{ ...createBolt(5, cell), hits: [1, 2, 3, 4] }] })).toBe(false);
    expect(isMatchState(put(state, cell, { kind: 'crossbow', hp: CROSSBOW.hp + 1, reloadMs: 0 }))).toBe(false);
    expect(isMatchState({ ...state, bolts: undefined })).toBe(false);
  });
});

describe('con las mejoras del Taller de Ada (T-073)', () => {
  /** La partida del brote 6 con las mejoras `upgrades` copiadas al empezar (EN-09). */
  const upgraded = (upgrades: Parameters<typeof createMatch>[7]) => createMatch(5000, 0, 'melissa', false, [], 1, [], upgrades);

  it('la cuerda acorta la recarga: con los 5 pasos, un virote cada 2,03 s', () => {
    const state = worms(attacking(playCard(upgraded({ cord: 5 }), 'crossbow', cell)), [7]);
    const first = stepCombat(state, 50);
    expect(crossbowAt(first.state, cell)?.reloadMs).toBe(2025);
    const { events } = run(first.state, 2050);
    expect(events.filter((e) => e.type === 'boltShot')).toHaveLength(1);
  });

  it('el virote pega mas: entero al primero y un tercio de lo nuevo a los de detras', () => {
    const state = worms(flying(attacking(upgraded({ bolt: 5 })), 3), [4, 4.6, 5.2, 5.8]);
    const hits = boltHits(run(state, 1000).events);
    expect(hits.map((h) => h.damage)).toEqual([1470, 490, 490, 490]);
  });

  it('no cambian lo que cuesta ni su vida (EN-04), y la partida guardada las lleva', () => {
    const state = playCard(upgraded({ cord: 3, bolt: 2 }), 'crossbow', cell);
    expect(state.balance).toBe(5000 - COSTS.crossbow);
    expect(crossbowAt(state, cell)).toEqual(crossbowAt(playCard(melissa(), 'crossbow', cell), cell));
    expect(isMatchState(JSON.parse(JSON.stringify(state)))).toBe(true);
    expect(isMatchState({ ...state, upgrades: { cord: 6 } })).toBe(false);
    expect(isMatchState({ ...state, upgrades: undefined })).toBe(false);
  });

  it('unas mejoras que no existen no empiezan partida', () => {
    expect(() => upgraded({ cord: 9 })).toThrow();
  });
});
