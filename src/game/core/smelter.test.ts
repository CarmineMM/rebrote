import { describe, expect, it } from 'vitest';
import { BOARD, CHERNOBYL, ENEMIES, MINE } from '../config/balance';
import { isMatchState } from '../save';
import type { Cell } from './board';
import { enemyMaxHp, isBoss, isEnraged, spawnEnemy, stepCombat, type CombatEvent, type Enemy } from './combat';
import { coverGap } from './cover';
import { createCrossbow } from './gadgets';
import { cardPlay, createMatch, createMine, createPlant, type MatchState, type Sown } from './match';
import { uprootRefund, uprootSown } from './sownActions';
import { grenadeBlocker, iceWallBlocker, powerCharges, relocateBlocker, relocatePlant, relocateTargets } from './powers';
import { decidePath, glowEtaMs, glowingCell, guardOf, guardX, isMolten, laneOf, meltDps, spawnSmelter, spitTarget, type Smelter } from './smelter';

/**
 * Chernobyl, el Fundidor (T-080; CH-01 y CH-03 a CH-09 cerradas por Carmine el 16 dic 2026 con la recomendacion): entra con su
 * guardia de Bricks delante, camina lentisimo por un camino que serpentea, funde lo que para a su fila y deja fundida la casilla
 * en la que entra. Lo del guion (su ronda, su escolta), en `chernobyl.test.ts`.
 */
const LANE = 2;
const RANDOM = () => 0.5;

/** Partida del brote 7 en el ataque de su ultima ronda, sin nada sembrado. */
function fight(): MatchState {
  const state = createMatch(5000, 7, 'chernobyl', false, [
    { id: 'relocate', level: 1 },
    { id: 'iceWall', level: 1 },
    { id: 'grenade', level: 1 },
  ]);
  return { ...state, round: { ...state.round, phase: 'attack' } };
}

/** El estado con `sown` en `at`. */
function put(state: MatchState, at: Cell, sown: Sown | null): MatchState {
  return { ...state, plants: state.plants.map((lane, l) => (l === at.lane ? lane.map((old, c) => (c === at.col ? sown : old)) : lane)) };
}

/** Chernobyl con su guardia, con el primero de la fila en `front` de `lane`. */
const withSmelter = (front: number, lane = LANE, state = fight()): MatchState => spawnSmelter(state, lane, front);

const boss = (state: MatchState): Enemy => state.enemies.find((e) => e.kind === 'chernobyl') as Enemy;
const smelter = (state: MatchState): Smelter => boss(state).smelter as Smelter;

/** Su camino ya decidido entero en `lane`, para las pruebas que no miran como serpentea. */
function straight(state: MatchState, lane = LANE): MatchState {
  const path = Array(BOARD.columns).fill(lane);
  return { ...state, enemies: state.enemies.map((e) => (e.smelter ? { ...e, smelter: { ...e.smelter, path } } : e)) };
}

/** Avanza el combate en pasos de 50 ms durante `ms`, juntando los eventos. */
function run(state: MatchState, ms: number): { state: MatchState; events: CombatEvent[] } {
  const events: CombatEvent[] = [];
  let current = state;
  for (let t = 0; t < ms; t += 50) {
    const step = stepCombat(current, 50, RANDOM);
    current = step.state;
    events.push(...step.events);
  }
  return { state: current, events };
}

/** Avanza hasta que pasa `type`, como mucho `ms`. */
function until(state: MatchState, type: CombatEvent['type'], ms = 60_000): { state: MatchState; events: CombatEvent[]; at: number } {
  const events: CombatEvent[] = [];
  let current = state;
  for (let t = 0; t < ms; t += 50) {
    const step = stepCombat(current, 50, RANDOM);
    current = step.state;
    events.push(...step.events);
    if (step.events.some((e) => e.type === type)) return { state: current, events, at: t + 50 };
  }
  throw new Error(`No paso ${type}`);
}

describe('Chernobyl, el Fundidor (T-080)', () => {
  it('tiene los numeros de CH-03: 15 400 de vida con la fuerza de todos, 0,05 casillas/s y funde a 220 por segundo', () => {
    expect(isBoss('chernobyl')).toBe(true);
    expect(ENEMIES.chernobyl).toMatchObject({ hp: 14_000, speed: 0.05, reward: 0, biteDamage: 0 });
    expect(Math.round(enemyMaxHp('chernobyl'))).toBe(15_400);
    expect(meltDps()).toBeCloseTo(220);
    expect(ENEMIES.chernobyl.speed).toBeLessThan(ENEMIES.michelangelo.speed);
    // Funde antes de entrar en la casilla de lo que tiene delante.
    expect(ENEMIES.chernobyl.reach).toBeGreaterThan(0.5);
  });

  it('sale con su guardia delante (CH-05): dos Bricks de nivel 4 en su carril, el primero donde sale cualquier tropa', () => {
    const state = withSmelter(BOARD.columns + 0.75);
    const guard = guardOf(state.enemies, boss(state).id);
    expect(guard.map((g) => [g.kind, g.level, g.lane, g.guard?.slot])).toEqual([
      ['brick', 4, LANE, 1],
      ['brick', 4, LANE, 2],
    ]);
    expect(Math.min(...guard.map((g) => g.x))).toBeCloseTo(BOARD.columns + 0.75);
    // En fila, pegados como una tropa a cubierto.
    expect(boss(state).x - guard[0].x).toBeCloseTo(coverGap({ kind: 'brick', clone: false }, { kind: 'chernobyl', clone: false }));
    expect(guard[0].x - guard[1].x).toBeCloseTo(coverGap({ kind: 'brick', clone: false }, { kind: 'brick', clone: false }));
    expect(isMatchState(JSON.parse(JSON.stringify(state)))).toBe(true);
  });

  it('camina a su paso con su guardia, que no anda ni muerde por su cuenta', () => {
    const start = straight(withSmelter(8.6));
    const { state, events } = run(start, 4000);
    expect(boss(start).x - boss(state).x).toBeCloseTo(ENEMIES.chernobyl.speed * 4, 5);
    for (const g of guardOf(state.enemies, boss(state).id)) expect(g.x).toBeCloseTo(guardX(boss(state).x, g.guard?.slot ?? 0));
    expect(events.filter((e) => e.type === 'bite')).toEqual([]);
  });
});

describe('su camino serpentea (CH-04)', () => {
  const entry = Array.from({ length: BOARD.columns }, (_, col) => (col === BOARD.columns - 1 ? LANE : null));

  it('dos columnas por carril y luego, en diagonal, al de al lado; en el borde solo puede ir hacia dentro', () => {
    expect(CHERNOBYL.turnEvery.calm).toBe(2);
    // De la columna 0 a la 8: entra por el carril 2 y, con este azar, baja hasta el borde y vuelve hacia dentro.
    expect(decidePath(entry, 0, false, RANDOM)).toEqual([4, 3, 3, 4, 4, 3, 3, 2, 2]);
    expect(decidePath(entry, 0, false, () => 0)).toEqual([0, 1, 1, 0, 0, 1, 1, 2, 2]);
  });

  it('enfurecido, cambia de carril en cada columna (CH-06)', () => {
    expect(decidePath(entry, 0, true, RANDOM)).toEqual([4, 3, 4, 3, 4, 3, 4, 3, 2]);
  });

  it('solo decide hasta donde le hace falta, y lo decidido no cambia', () => {
    const near = decidePath(entry, 6, false, RANDOM);
    expect(near).toEqual([null, null, null, null, null, null, 3, 2, 2]);
    expect(decidePath(near, 0, true, () => 0).slice(6)).toEqual([3, 2, 2]);
  });

  it('la casilla siguiente de la fila brilla desde que se decide, y cada vez queda menos para que llegue', () => {
    const start = withSmelter(7.5);
    const first = run(start, 50).state;
    expect(glowingCell(boss(first), first.enemies, boss(first).id)).toEqual({ lane: 3, col: 6 });
    const later = run(first, 2000).state;
    const eta = (s: MatchState) => glowEtaMs(boss(s), s.enemies) as number;
    expect(eta(later)).toBeLessThan(eta(first));
    expect(eta(first) - eta(later)).toBeCloseTo(2000, -2);
  });

  it('cada uno de la fila pasa al carril de la columna siguiente al entrar en ella con la punta: el primero, antes que el', () => {
    const { state } = run(withSmelter(7.5), 12_000);
    const path = smelter(state);
    const [first, second] = guardOf(state.enemies, boss(state).id).sort((a, b) => a.x - b.x);
    expect(first.x).toBeLessThan(7);
    expect(first.lane).toBe(3);
    expect(second.lane).toBe(laneOf(path, 'brick', second.x));
    expect(boss(state).lane).toBe(LANE);
  });
});

describe('funde lo que para a su fila (CH-09)', () => {
  const glow = { lane: 3, col: 6 };

  it('la fila se para cuando el primero lo toca y el lo funde, a 220 por segundo; los Bricks no muerden', () => {
    const start = put(withSmelter(7.5), glow, createPlant());
    const touched = until(start, 'meltStarted');
    expect(touched.events).toContainEqual({ type: 'meltStarted', enemyId: boss(start).id, cell: glow });
    // El primero se paro a su alcance de la disparadora.
    const front = Math.min(...guardOf(touched.state.enemies, boss(start).id).map((g) => g.x));
    expect(front).toBeCloseTo(glow.col + 0.5 + ENEMIES.brick.reach, 2);
    const hp = (s: MatchState) => (s.plants[glow.lane][glow.col] as Sown).hp;
    const melting = run(touched.state, 1000);
    expect(hp(touched.state) - hp(melting.state)).toBeCloseTo(meltDps(), -1);
    expect(boss(melting.state).x).toBeCloseTo(boss(touched.state).x);
    expect(melting.events.filter((e) => e.type === 'bite')).toEqual([]);
    // Al acabar de fundirla, la fila sigue.
    const gone = until(melting.state, 'plantDestroyed');
    const after = run(gone.state, 2000).state;
    expect(boss(after).x).toBeLessThan(boss(gone.state).x);
    expect(smelter(after).melting).toBeNull();
  });

  it('un muro aguanta mas que una disparadora: compra tiempo', () => {
    const shooter = until(until(put(withSmelter(7.5), glow, createPlant()), 'meltStarted').state, 'plantDestroyed').at;
    const wall = until(until(put(withSmelter(7.5), glow, { kind: 'wall', hp: 1200 }), 'meltStarted').state, 'plantDestroyed').at;
    expect(wall).toBeGreaterThan(shooter * 3);
  });

  it('lo que brilla se puede arrancar hasta que se funde: devuelve la mitad y la fila no se para', () => {
    const start = put(withSmelter(7.5), glow, createPlant());
    const touched = until(start, 'meltStarted').state;
    expect(uprootRefund(touched, glow)).toBeGreaterThan(0);
    const uprooted = uprootSown(touched, glow);
    const after = run(uprooted, 2000).state;
    expect(boss(after).x).toBeLessThan(boss(touched).x);
  });

  it('una mina no la funde: estalla al llegar la fila, como con cualquiera', () => {
    const start = put(withSmelter(7.5), glow, createMine('fire'));
    const blast = until(start, 'mineExploded');
    expect(blast.events.filter((e) => e.type === 'plantDestroyed')).toEqual([]);
    const blasted = blast.events.find((e) => e.type === 'mineExploded') as Extract<CombatEvent, { type: 'mineExploded' }>;
    expect(blasted.enemyIds.length).toBeGreaterThan(0);
    expect(MINE.detectRadius).toBeGreaterThan(ENEMIES.brick.reach);
  });
});

describe('la casilla fundida (CH-07)', () => {
  /** Hasta que deja fundida la primera casilla: la de la columna 8 de su carril. */
  const molten = () => until(withSmelter(8.2), 'cellMolten').state;
  const cell = { lane: LANE, col: BOARD.columns - 1 };

  it('la casilla en la que entra queda fundida', () => {
    const state = molten();
    expect(state.slag).toEqual([cell]);
    expect(isMolten(state, cell)).toBe(true);
    expect(boss(state).x).toBeLessThan(BOARD.columns);
  });

  it('una por columna y la de su camino: al cambiar de carril no funde la de al lado, y cada una brillo antes', () => {
    let state = withSmelter(8.2);
    const glowed = new Set<string>();
    const events: CombatEvent[] = [];
    while (boss(state).x > 1.5) {
      const glow = glowingCell(boss(state), state.enemies, boss(state).id);
      if (glow) glowed.add(`${glow.lane}:${glow.col}`);
      const step = stepCombat(state, 50, () => 0);
      state = step.state;
      events.push(...step.events);
    }
    const { path } = smelter(state);
    expect(new Set(path.filter((lane) => lane !== null)).size).toBeGreaterThan(1);
    expect(new Set(state.slag.map((c) => c.col)).size).toBe(state.slag.length);
    for (const c of state.slag) {
      expect(path[c.col]).toBe(c.lane);
      // La de su entrada no brilla: ahi sale.
      if (c.col < BOARD.columns - 1) expect(glowed.has(`${c.lane}:${c.col}`)).toBe(true);
    }
    expect(events.some((e) => e.type === 'cellMolten' && e.lost)).toBe(false);
  });

  it('ahi no se siembra, no se monta ni cabe el muro de hielo; la granada si, que no ocupa nada', () => {
    const state = put(molten(), { lane: 0, col: 0 }, createPlant());
    expect(cardPlay(state, 'shooter', cell).blocker).toBe('molten');
    expect(cardPlay(state, 'fire', cell).blocker).toBe('molten');
    expect(cardPlay(state, 'crossbow', cell).blocker).toBe('molten');
    expect(iceWallBlocker(state, cell)).toBe('molten');
    expect(grenadeBlocker(state, cell)).toBeNull();
    // Las de al lado, sin fundir, como siempre.
    expect(cardPlay(state, 'shooter', { lane: LANE, col: 0 }).blocker).toBeNull();
  });

  describe('recolocar la repara (0.31.4)', () => {
    const from = { lane: 0, col: 0 };
    /** Fundida la columna 8 y Chernobyl ya en la 7, con una disparadora en `from`. */
    const passed = () => {
      let state = put(molten(), from, createPlant());
      while (boss(state).x >= cell.col) state = stepCombat(state, 50, RANDOM).state;
      return state;
    };

    it('lleva la planta a la casilla fundida, la deja reparada y gasta un uso', () => {
      const state = passed();
      expect(relocateBlocker(state, from, cell)).toBeNull();
      expect(relocateTargets(state, from)).toContainEqual(cell);
      const moved = relocatePlant(state, from, cell);
      expect(moved.plants[cell.lane][cell.col]).toMatchObject({ kind: 'shooter' });
      expect(isMolten(moved, cell)).toBe(false);
      // Solo esa: las demas siguen fundidas.
      expect(moved.slag).toEqual(state.slag.filter((c) => c.col !== cell.col));
      expect(moved.slag.length).toBe(state.slag.length - 1);
      expect(powerCharges(moved, 'relocate')).toBe(0);
      expect(isMatchState(JSON.parse(JSON.stringify(moved)))).toBe(true);
    });

    it('la planta sigue ahi cuando el sigue andando, y sin ella la casilla admite de todo', () => {
      const moved = relocatePlant(passed(), from, cell);
      expect(run(moved, 2000).state.plants[cell.lane][cell.col]).not.toBeNull();
      const empty = put(moved, cell, null);
      expect(cardPlay(empty, 'shooter', cell).blocker).toBeNull();
      expect(cardPlay(empty, 'fire', cell).blocker).toBeNull();
    });

    it('la que el pisa ahora no, que la volveria a fundir en el acto; caido el, si', () => {
      const state = put(molten(), from, createPlant());
      expect(relocateBlocker(state, from, cell)).toBe('molten');
      expect(relocateTargets(state, from)).not.toContainEqual(cell);
      expect(relocateBlocker({ ...state, enemies: [] }, from, cell)).toBeNull();
    });
  });

  it('dura hasta que acaba la partida y se guarda con ella', () => {
    const state = run(molten(), 30_000).state;
    expect(state.slag.length).toBeGreaterThan(1);
    expect(state.slag[0]).toEqual(cell);
    expect(isMatchState(JSON.parse(JSON.stringify(state)))).toBe(true);
    expect(isMatchState({ ...state, slag: [{ lane: LANE, col: BOARD.columns }] })).toBe(false);
  });

  it('las tropas pasan por encima sin mas', () => {
    const state = spawnEnemy({ ...molten(), enemies: [] }, 'copycat', LANE, BOARD.columns - 0.5);
    const after = run(state, 2000).state;
    expect(after.enemies[0].x).toBeLessThan(BOARD.columns - 0.5);
  });
});

describe('su guardia (CH-05) y la fila', () => {
  it('si le falta un Brick, lo forja a los 12 s en su sitio (T-085; eran 20)', () => {
    const start = straight(withSmelter(8.6));
    const slot1 = guardOf(start.enemies, boss(start).id).find((g) => g.guard?.slot === 1) as Enemy;
    const missing = { ...start, enemies: start.enemies.filter((e) => e.id !== slot1.id) };
    const forged = until(missing, 'guardForged');
    expect(forged.at).toBeGreaterThanOrEqual(CHERNOBYL.guard.forgeMs.calm);
    expect(forged.at).toBeLessThan(CHERNOBYL.guard.forgeMs.calm + 100);
    const brick = guardOf(forged.state.enemies, boss(start).id).find((g) => g.guard?.slot === 1) as Enemy;
    expect(brick).toMatchObject({ kind: 'brick', level: CHERNOBYL.guard.level });
    expect(brick.x).toBeCloseTo(guardX(boss(forged.state).x, 1));
    expect(smelter(forged.state).forgeMs).toBeNull();
  });

  it('las semillas le dan a la guardia; el virote le llega con su tercio', () => {
    const start = put(put(straight(withSmelter(7.2)), { lane: LANE, col: 0 }, createPlant()), { lane: LANE, col: 1 }, createCrossbow());
    const { events } = run(start, 6000);
    const id = boss(start).id;
    const hit = events.filter((e): e is Extract<CombatEvent, { type: 'hit' }> => e.type === 'hit');
    expect(hit.length).toBeGreaterThan(0);
    expect(hit.some((e) => e.enemyId === id)).toBe(false);
    const bolts = events.filter((e): e is Extract<CombatEvent, { type: 'boltHit' }> => e.type === 'boltHit' && e.enemyId === id);
    expect(bolts.length).toBeGreaterThan(0);
    expect(bolts.every((e) => e.order === 2)).toBe(true);
  });

  it('quien llega por detras se queda detras de el: no se cuela en su fila', () => {
    const start = spawnEnemy(straight(withSmelter(6)), 'copycat', LANE, 8.9);
    const { state } = run(start, 10_000);
    const copycat = state.enemies.find((e) => e.kind === 'copycat') as Enemy;
    expect(copycat.x).toBeGreaterThanOrEqual(boss(state).x + coverGap({ kind: 'chernobyl', clone: false }, copycat) - 1e-6);
  });
});

describe('enfurecido (CH-06)', () => {
  it('por debajo de la mitad de su vida se enfurece una vez y forja en 8 s (T-085; eran 12)', () => {
    const start = straight(withSmelter(8.6));
    const half = { ...start, enemies: start.enemies.map((e) => (e.kind === 'chernobyl' ? { ...e, hp: enemyMaxHp('chernobyl') / 2 } : e)) };
    const slot2 = guardOf(half.enemies, boss(half).id).find((g) => g.guard?.slot === 2) as Enemy;
    const missing = { ...half, enemies: half.enemies.filter((e) => e.id !== slot2.id) };
    const forged = until(missing, 'guardForged');
    expect(forged.events.filter((e) => e.type === 'smelterEnraged')).toHaveLength(1);
    expect(isEnraged(boss(forged.state))).toBe(true);
    expect(forged.at).toBeGreaterThanOrEqual(CHERNOBYL.guard.forgeMs.enraged);
    expect(forged.at).toBeLessThan(CHERNOBYL.guard.forgeMs.enraged + 100);
  });
});

describe('cruzar o caer', () => {
  it('si cruza el jardin, se pierde la partida', () => {
    const state = straight(withSmelter(0.5));
    const near = { ...state, enemies: state.enemies.filter((e) => !e.guard).map((e) => ({ ...e, x: 0.01 })) };
    const { state: after, events } = run(near, 500);
    expect(after.lives).toBe(0);
    expect(events).toContainEqual(expect.objectContaining({ type: 'enemyEscaped', kind: 'chernobyl' }));
  });

  it('un Brick de su guardia que cruza resta una vida, como cualquier tropa', () => {
    const state = straight(withSmelter(0.05));
    const { state: after } = run(state, 2000);
    expect(after.lives).toBe(state.lives - 1);
    expect(guardOf(after.enemies, boss(state).id)).toHaveLength(1);
  });

  it('al caer el, cae su guardia con el', () => {
    const state = straight(withSmelter(6));
    const dying = { ...state, enemies: state.enemies.map((e) => (e.kind === 'chernobyl' ? { ...e, hp: 1, burn: { dps: 100, ms: 1000 } } : e)) };
    const { state: after, events } = run(dying, 100);
    expect(after.enemies).toEqual([]);
    expect(events.filter((e) => e.type === 'enemyKilled')).toHaveLength(3);
  });
});

/** El estado con Chernobyl a `fraction` de su vida. */
function atHealth(state: MatchState, fraction: number): MatchState {
  return { ...state, enemies: state.enemies.map((e) => (e.kind === 'chernobyl' ? { ...e, hp: enemyMaxHp('chernobyl') * fraction } : e)) };
}

describe('mas duro (T-085, Carmine, 16 dic 2026)', () => {
  it('forja antes: 12 s en calma y 8 enfurecido', () => {
    expect(CHERNOBYL.guard.forgeMs).toEqual({ calm: 12_000, enraged: 8_000 });
  });

  it('al rojo vivo (CH-10): con un 30 % de vida o menos anda un 50 % mas deprisa, y lo avisa una vez', () => {
    const walked = (fraction: number) => {
      const start = atHealth(straight(withSmelter(8.6)), fraction);
      const { state, events } = run(start, 2000);
      return { distance: boss(start).x - boss(state).x, events, state };
    };
    const calm = walked(0.31);
    const rush = walked(CHERNOBYL.rush.below);
    expect(rush.distance).toBeCloseTo(calm.distance * CHERNOBYL.rush.pace);
    expect(rush.events.filter((e) => e.type === 'smelterRushing')).toHaveLength(1);
    expect(calm.events.some((e) => e.type === 'smelterRushing')).toBe(false);
    expect(smelter(rush.state).rushing).toBe(true);
    expect(isMatchState(rush.state)).toBe(true);
  });

  it('en calma no escupe', () => {
    const { events } = run(straight(withSmelter(8.6)), 15_000);
    expect(events.some((e) => e.type === 'spitThrown')).toBe(false);
  });

  it('enfurecido escupe metal (CH-11) a 2 o 3 columnas por delante de su fila, mejor donde hay algo sembrado', () => {
    const start = put(atHealth(straight(withSmelter(7.6)), 0.45), { lane: LANE, col: 5 }, createPlant());
    const thrown = until(start, 'spitThrown');
    expect(thrown.at).toBeGreaterThanOrEqual(CHERNOBYL.spit.firstMs);
    expect(thrown.at).toBeLessThan(CHERNOBYL.spit.firstMs + 100);
    expect(thrown.events.find((e) => e.type === 'spitThrown')).toMatchObject({ cell: { lane: LANE, col: 5 } });
    expect(smelter(thrown.state).spit).toMatchObject({ cell: { lane: LANE, col: 5 } });
    expect(isMatchState(thrown.state)).toBe(true);
    // Sin nada sembrado, una de las dos al azar.
    const empty = { path: Array(BOARD.columns).fill(LANE) };
    expect(spitTarget(empty, 7.6, fight().plants, [], () => 0)).toEqual({ lane: LANE, col: 5 });
    expect(spitTarget(empty, 7.6, fight().plants, [], () => 0.99)).toEqual({ lane: LANE, col: 4 });
    // Ni en una casilla ya fundida, ni fuera del tablero.
    expect(spitTarget(empty, 7.6, fight().plants, [{ lane: LANE, col: 5 }, { lane: LANE, col: 4 }], () => 0)).toBeNull();
    expect(spitTarget(empty, 1.5, fight().plants, [], () => 0)).toBeNull();
  });

  it('el metal brilla 3 s y luego funde la casilla: lo que haya se pierde', () => {
    const start = put(atHealth(straight(withSmelter(7.6)), 0.45), { lane: LANE, col: 5 }, createPlant());
    const thrown = until(start, 'spitThrown');
    const landed = until(thrown.state, 'spitLanded');
    expect(landed.at).toBeGreaterThanOrEqual(CHERNOBYL.spit.warnMs - 50);
    expect(landed.at).toBeLessThan(CHERNOBYL.spit.warnMs + 100);
    expect(landed.events.find((e) => e.type === 'spitLanded')).toMatchObject({ cell: { lane: LANE, col: 5 }, lost: true });
    expect(landed.events.some((e) => e.type === 'plantDestroyed')).toBe(true);
    expect(landed.state.plants[LANE][5]).toBeNull();
    expect(isMolten(landed.state, { lane: LANE, col: 5 })).toBe(true);
    expect(smelter(landed.state).spit).toBeNull();
  });

  it('lo que tiene la gota encima se puede arrancar a tiempo: funde la casilla vacia y no se pierde nada', () => {
    const start = put(atHealth(straight(withSmelter(7.6)), 0.45), { lane: LANE, col: 5 }, createPlant());
    const thrown = until(start, 'spitThrown');
    expect(uprootRefund(thrown.state, { lane: LANE, col: 5 })).toBeGreaterThan(0);
    const uprooted = uprootSown(thrown.state, { lane: LANE, col: 5 });
    const landed = until(uprooted, 'spitLanded');
    expect(landed.events.find((e) => e.type === 'spitLanded')).toMatchObject({ lost: false });
    expect(landed.events.some((e) => e.type === 'plantDestroyed')).toBe(false);
  });

  it('uno cada vez, cada 9 s', () => {
    const start = atHealth(straight(withSmelter(8.6)), 0.45);
    const first = until(start, 'spitThrown');
    const second = until(first.state, 'spitThrown');
    expect(second.at).toBeGreaterThanOrEqual(CHERNOBYL.spit.everyMs - 50);
    expect(second.at).toBeLessThan(CHERNOBYL.spit.everyMs + 100);
    expect(CHERNOBYL.spit.everyMs).toBeGreaterThan(CHERNOBYL.spit.warnMs);
  });
});
