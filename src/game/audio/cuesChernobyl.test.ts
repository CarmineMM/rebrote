/**
 * Lo que suena con Chernobyl, el Fundidor (T-080): sus eventos (`combatCues`), sus pisadas (`chernobylSteps`) y el crepitar
 * de lo que funde (`meltCrackles`), con el combate de verdad; y, mas duro (T-085), la gota que escupe y su horno al rojo vivo.
 */
import { describe, expect, it } from 'vitest';
import { CHERNOBYL_STEPS, MELT_CRACKLE } from '../config/audio';
import { BOARD, CHERNOBYL, ENEMIES } from '../config/balance';
import type { Cell } from '../core/board';
import { enemyMaxHp, stepCombat, type CombatEvent, type Enemy } from '../core/combat';
import { createMatch, createPlant, type MatchState, type Sown } from '../core/match';
import { meltDps, spawnSmelter } from '../core/smelter';
import { chernobylSteps, combatCues, meltCrackles, type SfxCue } from './cues';
import { panAt } from './voices';

const ids = (cues: ReadonlyArray<{ id: string }>) => cues.map((cue) => cue.id);
const LANE = 2;
const RANDOM = () => 0.5;

/** Partida del brote 7 en el ataque, con Chernobyl y su guardia y el primero de la fila en `front` del carril 2. */
function fight(front = 8): MatchState {
  const state = createMatch(5000, 7, 'chernobyl', false, []);
  return spawnSmelter({ ...state, round: { ...state.round, phase: 'attack' } }, LANE, front);
}

const boss = (state: MatchState): Enemy => state.enemies.find((e) => e.kind === 'chernobyl') as Enemy;

/** El estado con `sown` en `at`. */
function put(state: MatchState, at: Cell, sown: Sown | null): MatchState {
  return { ...state, plants: state.plants.map((lane, l) => (l === at.lane ? lane.map((old, c) => (c === at.col ? sown : old)) : lane)) };
}

/** Su camino entero en su carril, para que no serpentee en la prueba. */
function straight(state: MatchState): MatchState {
  const path = Array(BOARD.columns).fill(LANE);
  return { ...state, enemies: state.enemies.map((e) => (e.smelter ? { ...e, smelter: { ...e.smelter, path } } : e)) };
}

/** Con Chernobyl fundiendo `cell` (antes y despues), y lo que hay ahi con `hp` antes y `next` despues. */
function melting(cell: Cell, hp: number, next: number | null): { before: MatchState; after: MatchState } {
  const state = fight();
  const melt = (s: MatchState): MatchState => ({ ...s, enemies: s.enemies.map((e) => (e.smelter ? { ...e, smelter: { ...e.smelter, melting: cell } } : e)) });
  const plant = createPlant();
  const before = melt(put(state, cell, { ...plant, hp }));
  const after = melt(put(state, cell, next === null ? null : { ...plant, hp: next }));
  return { before, after };
}

describe('Chernobyl suena (T-080)', () => {
  it('al empezar a fundir sisea y la casilla fundida cruje, las dos desde su columna', () => {
    const state = fight();
    const id = boss(state).id;
    const cell = { lane: LANE, col: 4 };
    const melt: CombatEvent = { type: 'meltStarted', enemyId: id, cell };
    const molten: CombatEvent = { type: 'cellMolten', enemyId: id, cell, lost: false };
    expect(combatCues([melt, molten], state)).toEqual([
      { id: 'chernobylMelt', pan: panAt(4.5, BOARD.columns) },
      { id: 'chernobylSlag', pan: panAt(4.5, BOARD.columns) },
    ]);
  });

  it('si en la casilla fundida se pierde algo, suena tambien lo que se rompe', () => {
    const cell = { lane: LANE, col: 4 };
    const state = put(fight(), cell, createPlant());
    const id = boss(state).id;
    const events: CombatEvent[] = [
      { type: 'cellMolten', enemyId: id, cell, lost: true },
      { type: 'plantDestroyed', cell },
    ];
    expect(ids(combatCues(events, state))).toEqual(['chernobylSlag', 'plantDestroyed']);
  });

  it('forjar suena a yunque y enfurecerse a horno, desde donde esta el', () => {
    const state = fight();
    const chernobyl = boss(state);
    const guard = state.enemies.find((e) => e.guard) as Enemy;
    const events: CombatEvent[] = [
      { type: 'guardForged', enemyId: chernobyl.id, guard },
      { type: 'smelterEnraged', enemyId: chernobyl.id },
    ];
    expect(combatCues(events, state)).toEqual([
      { id: 'chernobylForge', pan: panAt(chernobyl.x, BOARD.columns) },
      { id: 'chernobylRage', pan: panAt(chernobyl.x, BOARD.columns) },
    ]);
  });

  it('al caer suena su derrota y no la de los que caen con el', () => {
    const state = fight();
    const killed: CombatEvent[] = state.enemies.map((e) => ({ type: 'enemyKilled', enemyId: e.id, kind: e.kind, clone: false, at: { x: e.x, y: LANE + 0.5 } }));
    expect(ids(combatCues(killed, state))).toEqual(['chernobylDefeated']);
  });

  it('pisa una vez por cada una de sus pisadas por casilla, una cada 1,3 s mas o menos, desde donde esta', () => {
    expect(1 / (ENEMIES.chernobyl.speed * CHERNOBYL_STEPS.perCell)).toBeCloseTo(1.3, 0);
    let state = straight(fight(8));
    const heard: ReturnType<typeof chernobylSteps> = [];
    // Anda una casilla entera con el jardin vacio: 1 / 0,05 = 20 s.
    const ms = Math.ceil(1000 / ENEMIES.chernobyl.speed);
    for (let t = 0; t < ms; t += 50) {
      const next = stepCombat(state, 50, RANDOM).state;
      heard.push(...chernobylSteps(state, next));
      state = next;
    }
    expect(heard.length).toBeGreaterThanOrEqual(CHERNOBYL_STEPS.perCell - 1);
    expect(heard.length).toBeLessThanOrEqual(CHERNOBYL_STEPS.perCell + 1);
    expect(new Set(ids(heard))).toEqual(new Set(['chernobylStep']));
    expect(heard.at(-1)?.pan).toBeCloseTo(panAt(boss(state).x, BOARD.columns), 1);
  });

  it('parado no pisa, y su guardia suena con sus propias pisadas (las del Brick), no con las suyas', () => {
    const state = fight();
    expect(chernobylSteps(state, state)).toEqual([]);
    const guardMoved: MatchState = { ...state, enemies: state.enemies.map((e) => (e.guard ? { ...e, x: e.x - 0.5 } : e)) };
    expect(chernobylSteps(state, guardMoved)).toEqual([]);
    expect(chernobylSteps(createMatch(), state)).toEqual([]);
  });

  it('mientras funde crepita cada tanto, contado por la vida que le quita, desde la columna de lo que funde', () => {
    const chunk = (meltDps() * MELT_CRACKLE.everyMs) / 1000;
    const cell = { lane: LANE, col: 3 };
    const across = melting(cell, 3 * chunk + 1, 3 * chunk - 1);
    expect(meltCrackles(across.before, across.after)).toEqual([{ id: 'chernobylCrackle', pan: panAt(3.5, BOARD.columns) }]);
    const within = melting(cell, 3 * chunk - 1, 3 * chunk - 50);
    expect(meltCrackles(within.before, within.after)).toEqual([]);
  });

  it('no crepita al empezar (suena el siseo), ni si lo que fundia cae', () => {
    const chunk = (meltDps() * MELT_CRACKLE.everyMs) / 1000;
    const cell = { lane: LANE, col: 3 };
    const { before, after } = melting(cell, 3 * chunk + 1, 3 * chunk - 1);
    const starting: MatchState = { ...before, enemies: before.enemies.map((e) => (e.smelter ? { ...e, smelter: { ...e.smelter, melting: null } } : e)) };
    expect(meltCrackles(starting, after)).toEqual([]);
    const gone = melting(cell, chunk - 1, null);
    expect(meltCrackles(gone.before, gone.after)).toEqual([]);
  });

  it('en el combate de verdad, delante de un muro sisea una vez y luego crepita cada `everyMs` mas o menos', () => {
    const cell = { lane: LANE, col: 5 };
    // Un muro con mucha vida para que dure: asi se oye el crepitar varias veces.
    let state = put(straight(fight(7)), cell, { kind: 'wall', hp: meltDps() * 20 });
    const heard: string[] = [];
    let meltingMs = 0;
    for (let t = 0; t < 40_000; t += 50) {
      const step = stepCombat(state, 50, RANDOM);
      heard.push(...ids(combatCues(step.events, state)), ...ids(meltCrackles(state, step.state)));
      if (boss(step.state)?.smelter?.melting) meltingMs += 50;
      state = step.state;
    }
    expect(heard.filter((id) => id === 'chernobylMelt')).toHaveLength(1);
    expect(meltingMs).toBeGreaterThan(MELT_CRACKLE.everyMs * 3);
    const crackles = heard.filter((id) => id === 'chernobylCrackle').length;
    expect(crackles).toBeGreaterThanOrEqual(Math.floor(meltingMs / MELT_CRACKLE.everyMs) - 1);
    expect(crackles).toBeLessThanOrEqual(Math.ceil(meltingMs / MELT_CRACKLE.everyMs) + 1);
  });
});

/** Chernobyl a `fraction` de su vida: con la mitad o menos, enfurecido; con un 30 % o menos, ademas al rojo vivo. */
function atHealth(state: MatchState, fraction: number): MatchState {
  return { ...state, enemies: state.enemies.map((e) => (e.kind === 'chernobyl' ? { ...e, hp: enemyMaxHp('chernobyl') * fraction } : e)) };
}

/** Avanza el combate de verdad en pasos de 50 ms durante `ms`, con lo que pasa y lo que suena en cada paso. */
function listen(state: MatchState, ms: number): Array<{ events: readonly CombatEvent[]; cues: SfxCue[] }> {
  const steps: Array<{ events: readonly CombatEvent[]; cues: SfxCue[] }> = [];
  let current = state;
  for (let t = 0; t < ms; t += 50) {
    const step = stepCombat(current, 50, RANDOM);
    steps.push({ events: step.events, cues: combatCues(step.events, current) });
    current = step.state;
  }
  return steps;
}

describe('Chernobyl mas duro suena (T-085)', () => {
  it('la gota que escupe suena desde el, y la casilla en la que cae cruje desde su columna, como la que funde al entrar', () => {
    const state = fight();
    const chernobyl = boss(state);
    const cell = { lane: LANE, col: 5 };
    expect(combatCues([{ type: 'spitThrown', enemyId: chernobyl.id, cell }], state)).toEqual([{ id: 'chernobylSpit', pan: panAt(chernobyl.x, BOARD.columns) }]);
    expect(combatCues([{ type: 'spitLanded', enemyId: chernobyl.id, cell, lost: false }], state)).toEqual([{ id: 'chernobylSlag', pan: panAt(5.5, BOARD.columns) }]);
  });

  it('si la gota cae sobre algo, suena tambien lo que se rompe, una vez cada cosa', () => {
    const cell = { lane: LANE, col: 5 };
    const plant = put(fight(), cell, createPlant());
    const events: CombatEvent[] = [
      { type: 'spitLanded', enemyId: boss(plant).id, cell, lost: true },
      { type: 'plantDestroyed', cell },
    ];
    expect(ids(combatCues(events, plant))).toEqual(['chernobylSlag', 'plantDestroyed']);
    const wall = put(fight(), cell, { kind: 'wall', hp: 100 });
    expect(ids(combatCues(events, wall))).toEqual(['chernobylSlag', 'wallBreak']);
  });

  it('al rojo vivo ruge su horno otra vez: una sola si se enfurece en el mismo paso, y nada si cae', () => {
    const state = fight();
    const chernobyl = boss(state);
    const rushing: CombatEvent = { type: 'smelterRushing', enemyId: chernobyl.id };
    expect(combatCues([rushing], state)).toEqual([{ id: 'chernobylRage', pan: panAt(chernobyl.x, BOARD.columns) }]);
    expect(ids(combatCues([{ type: 'smelterEnraged', enemyId: chernobyl.id }, rushing], state))).toEqual(['chernobylRage']);
    const killed: CombatEvent = { type: 'enemyKilled', enemyId: chernobyl.id, kind: 'chernobyl', clone: false, at: { x: chernobyl.x, y: LANE + 0.5 } };
    expect(ids(combatCues([rushing, killed], state))).toEqual(['chernobylDefeated']);
  });

  it('en el combate de verdad, de golpe al rojo vivo (y enfurecido a la vez), el horno ruge una sola vez', () => {
    const heard = listen(atHealth(straight(fight(8.6)), CHERNOBYL.rush.below), 2000).flatMap((step) => ids(step.cues));
    expect(heard.filter((id) => id === 'chernobylRage')).toHaveLength(1);
  });

  it('en el combate de verdad, enfurecido escupe a lo sembrado: el blorp al escupir y, al caer, el crujido y lo que se pierde', () => {
    const cell = { lane: LANE, col: 5 };
    const start = put(atHealth(straight(fight(7.6)), 0.45), cell, createPlant());
    const steps = listen(start, CHERNOBYL.spit.firstMs + CHERNOBYL.spit.warnMs + 500);
    const thrown = steps.filter((step) => step.events.some((e) => e.type === 'spitThrown'));
    const landed = steps.filter((step) => step.events.some((e) => e.type === 'spitLanded'));
    expect(thrown).toHaveLength(1);
    expect(landed).toHaveLength(1);
    expect(ids(thrown[0].cues)).toContain('chernobylSpit');
    expect(landed[0].cues).toEqual(expect.arrayContaining([{ id: 'chernobylSlag', pan: panAt(5.5, BOARD.columns) }]));
    expect(ids(landed[0].cues).filter((id) => id === 'chernobylSlag' || id === 'plantDestroyed')).toEqual(['chernobylSlag', 'plantDestroyed']);
    expect(steps.flatMap((step) => ids(step.cues)).filter((id) => id === 'chernobylSpit')).toHaveLength(1);
  });
});
