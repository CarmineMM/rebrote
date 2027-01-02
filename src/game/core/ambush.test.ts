import { describe, expect, it } from 'vitest';
import { BOARD, LIVES, OUTBREAKS, SLAMMER } from '../config/balance';
import { isSavable } from '../save';
import { isAmbush, isAmbushed, isCutShort, newAmbush, springAmbush, stepAmbush } from './ambush';
import { enemyMaxHp, isDefeated, newEnemy, stepCombat, type CombatEvent, type Enemy } from './combat';
import { caltropsBlocker, launchWheel, scatterCaltrops } from './devices';
import { isDown } from './diveFight';
import { createCrossbow } from './gadgets';
import { createMatch, createMine, createPlant, type MatchState, type Sown } from './match';
import { outbreakScript } from './outbreaks';
import { createShooter, type ElementType } from './plants';
import { throwGrenade } from './powers';
import { createRound, stepRound } from './rounds';

/** La derrota obligada ante Slammer (T-124; SL-06 a SL-09 y DO-03 a DO-06, cerradas por Carmine entre el 22 dic 2026 y el 2 ene 2027). */
const SPAWN_X = BOARD.columns + 0.75;
const SCRIPT = outbreakScript('slammer').trial!.ambush;
const FULL = enemyMaxHp('slammer');
const FIRST = () => 0;
const STEP = 50;

const shooter = (level = 1, element: ElementType | null = null): Sown => createPlant({ ...createShooter(level), element });
const POWERS = ['grenade', 'iceWall', 'relocate', 'gearWheel', 'caltrops', 'fullThrottle'] as const;
/** El primer intento, al empezar el ataque de esa ronda. */
const attempt = (round: number = SCRIPT.round, firstTry = true): MatchState => {
  const match = createMatch(20_000, round, 'slammer', false, POWERS.map((id) => ({ id, level: 1 })), 1, undefined, undefined, undefined, undefined, false, undefined, firstTry);
  return { ...match, round: { ...createRound('slammer', round), phase: 'attack', prepMs: 0, elapsedMs: 0 } };
};
const GROUPS = OUTBREAKS.find(({ id }) => id === 'slammer')!.rounds[SCRIPT.round].groups;
/** Una que nunca llega: con ella la ronda no acaba sola. */
const FAR = newEnemy(900, 'worm', 4, 10_000, 1e9, 1, 1, null);
/** Sin tropas: para mirar solo al jefe. */
const alone = (state: MatchState): MatchState => ({ ...state, round: { ...state.round, released: GROUPS.length }, enemies: [FAR], nextId: 1_000 });
const fill = (state: MatchState, sown: (lane: number, col: number) => Sown | null): MatchState => ({ ...state, plants: state.plants.map((row, lane) => row.map((_, col) => sown(lane, col))) });
const boss = (state: MatchState): Enemy | undefined => state.enemies.find((enemy) => enemy.kind === 'slammer');

/** La partida como la avanza la escena, hasta `ms` o hasta que Boxer manda retirarse. */
function play(state: MatchState, ms: number, random = FIRST) {
  const events: CombatEvent[] = [];
  let now = state;
  let spent = 0;
  for (; spent < ms && !isCutShort(now) && now.lives > 0; spent += STEP) {
    now = stepRound(now, STEP, SPAWN_X, random).state;
    const step = stepAmbush(stepCombat(now, STEP, random), STEP);
    now = step.state;
    events.push(...step.events);
  }
  return { state: now, events, spent };
}
const dives = (events: readonly CombatEvent[]) => events.filter((event): event is Extract<CombatEvent, { type: 'dived' }> => event.type === 'dived');

describe('cuando llega', () => {
  it('a los 15 s de la ronda 3, de una en una y con toda su vida', () => {
    expect([SCRIPT.round + 1, SCRIPT.atMs]).toEqual([3, 15_000]);
    const before = play(attempt(), SCRIPT.atMs - STEP).state;
    expect([boss(before), isAmbushed(before)]).toEqual([undefined, false]);
    const { state, spawned } = stepRound(before, STEP, SPAWN_X, FIRST);
    expect(boss(state)).toMatchObject({ hp: FULL, dive: { ambush: true, stage: 'circling' } });
    expect(spawned.at(-1)?.kind).toBe('slammer');
    expect(stepRound(state, STEP, SPAWN_X, FIRST).state.enemies.filter((enemy) => enemy.kind === 'slammer')).toHaveLength(1);
  });

  it('la ronda no puede acabar antes de que llegue: su guion sigue sacando tropas', () => {
    expect(Math.max(...GROUPS.map((group) => group.atMs))).toBeGreaterThan(SCRIPT.atMs);
  });

  it('en las rondas 1 y 2, nunca; y las tropas son las de la revancha (DO-04)', () => {
    for (const round of [0, 1]) expect(boss(play(attempt(round), 40_000).state), `ronda ${round + 1}`).toBeUndefined();
    const troops = (state: MatchState) => state.enemies.filter((enemy) => enemy.kind !== 'slammer').map(({ kind, lane, level }) => [kind, lane, level]);
    const run = (firstTry: boolean) => troops(stepRound(attempt(SCRIPT.round, firstTry), 20_000, SPAWN_X, FIRST).state);
    expect(run(true).length).toBeGreaterThan(0);
    expect(run(true)).toEqual(run(false));
  });

  it('en la revancha no llega antes de su ronda, y ningun otro brote obliga a perder', () => {
    expect(boss(play(attempt(SCRIPT.round, false), 30_000).state)).toBeUndefined();
    for (const { id } of OUTBREAKS) expect(newAmbush(id) !== null, id).toBe(id === 'slammer');
    expect(createMatch(0, 0, 'blaster', false, [], 1, undefined, undefined, undefined, undefined, false, undefined, true).ambush).toBeNull();
    expect(springAmbush(attempt(SCRIPT.round, false), SCRIPT.round, 99_000, SPAWN_X)).toBeNull();
  });
});

describe('como ataca (DO-06)', () => {
  it('se lanza cada 3 s, aplasta lo que sea y sube al momento, sin dejar copias', () => {
    const { state, events } = play(fill(alone(attempt()), (_, col) => (col < 2 ? shooter(20) : null)), SCRIPT.atMs + 10_000);
    const hits = dives(events);
    expect([SLAMMER.everyMs.ambush, hits.length]).toEqual([3_000, 3]);
    for (const hit of hits) expect(hit.hit).toBe('crushed');
    expect(state.plants.flat().filter(Boolean)).toHaveLength(BOARD.lanes * 2 - 3);
    expect(state.enemies.some((enemy) => enemy.kind === 'slammerCopy')).toBe(false);
  });

  it('nunca pisa el suelo', () => {
    let now = fill(alone(attempt()), (_, col) => (col < 2 ? shooter() : null));
    for (let ms = 0; ms < SCRIPT.atMs + 20_000 && !isCutShort(now); ms += STEP) {
      now = stepAmbush(stepCombat(stepRound(now, STEP, SPAWN_X, FIRST).state, STEP, FIRST), STEP).state;
      const slammer = boss(now);
      if (slammer) expect(isDown(slammer)).toBe(false);
    }
    expect(isAmbushed(now)).toBe(true);
  });

  it('le disparan aunque no le lleguen: las semillas pasan por debajo', () => {
    const arrived = play(fill(alone(attempt()), (_, col) => (col === 0 ? shooter(20) : null)), SCRIPT.atMs + STEP);
    expect(arrived.events.some((event) => event.type === 'shot')).toBe(false);
    const { events } = play(arrived.state, 4_000);
    expect(events.some((event) => event.type === 'shot')).toBe(true);
    expect(events.some((event) => event.type === 'hit')).toBe(false);
  });

  it('nada de lo que lleva el jugador le quita vida, en ningun momento', () => {
    const sown = (lane: number, col: number): Sown | null => {
      if (col === 0) return shooter(20, 'fire');
      if (col === 1) return shooter(20, 'ice');
      if (col === 2) return createCrossbow();
      return col === 5 ? createMine(lane % 2 ? 'fire' : 'ice') : null;
    };
    let now: MatchState = { ...fill(alone(attempt()), sown), powers: POWERS.map((id) => ({ id, level: 5, charges: 99 })) as never };
    for (let ms = 0; !isCutShort(now); ms += STEP) {
      now = stepRound(now, STEP, SPAWN_X, FIRST).state;
      if (ms % 1_000 === 0) {
        now = throwGrenade(now, { lane: (ms / 1_000) % BOARD.lanes, col: (ms / 1_000) % BOARD.columns });
        now = launchWheel(now, (ms / 1_000) % BOARD.lanes);
        const cell = { lane: (ms / 1_000) % BOARD.lanes, col: 7 };
        if (!caltropsBlocker(now, cell)) now = scatterCaltrops(now, cell).state;
      }
      now = stepAmbush(stepCombat(now, STEP, FIRST), STEP).state;
      const slammer = boss(now);
      if (slammer) expect([slammer.hp, slammer.burn, slammer.slow]).toEqual([FULL, null, null]);
    }
    expect(now.ambush?.over).toBe(true);
  });
});

describe('cuando se corta', () => {
  it('a los 25 s de llegar, tenga lo que tenga el jardin', () => {
    const { state, spent } = play(alone(attempt()), 90_000);
    expect(state.ambush).toMatchObject({ crushed: 0, over: true });
    expect(Math.abs(spent - (SCRIPT.atMs + 25_000))).toBeLessThanOrEqual(STEP);
    expect(state.lives).toBe(LIVES.start);
  });

  it('o al aplastar 6, lo que pase antes', () => {
    const { state, spent } = play(fill(alone(attempt()), () => shooter()), 90_000);
    expect(state.ambush).toMatchObject({ crushed: 6, over: true });
    expect(spent).toBeLessThan(SCRIPT.atMs + 25_000);
  });

  it('lo que se coman las tropas no cuenta', () => {
    const start = { ...play(alone(attempt()), SCRIPT.atMs + STEP).state };
    const eaten = { type: 'plantDied' } as unknown as CombatEvent;
    const step = stepAmbush({ state: start, events: Array.from({ length: 9 }, () => eaten) } as never, STEP);
    expect(step.state.ambush).toMatchObject({ crushed: 0, over: false });
  });

  it('con el en el jardin, la ultima vida cruzada es el corte y no se pierde', () => {
    const arrived = play(alone(attempt()), SCRIPT.atMs + STEP).state;
    const crossing = newEnemy(500, 'worm', 0, 0.02, 1e6, 1, 1, null);
    const { state } = play({ ...arrived, lives: 1, enemies: [...arrived.enemies, crossing] }, 10_000);
    expect([state.lives, state.ambush?.over, isDefeated(state)]).toEqual([1, true, false]);
  });

  it('antes de que llegue, se pierde de verdad', () => {
    const start = { ...alone(attempt()), lives: 1, enemies: [newEnemy(500, 'worm', 0, 0.02, 1e6, 1, 1, null)] };
    const { state } = play(start, SCRIPT.atMs - STEP);
    expect([state.lives, isDefeated(state), isCutShort(state)]).toEqual([0, true, false]);
  });

  it('cortada, ya no avanza ni se guarda', () => {
    const { state } = play(alone(attempt()), 90_000);
    const again = { state, events: [] } as never;
    expect(stepAmbush(again, STEP)).toBe(again);
    expect([isSavable(attempt()), isSavable(state)]).toEqual([true, false]);
  });
});

describe('la guardada', () => {
  it('vale la que no ha llegado y la que va por la mitad; no la cortada, ni en un brote sin derrota obligada, ni con numeros rotos', () => {
    const good = { sinceMs: 1_200, crushed: 2, over: false };
    expect([newAmbush('slammer'), good].map((value) => isAmbush(value, 'slammer'))).toEqual([true, true]);
    expect(isAmbush(good, 'blaster')).toBe(false);
    for (const bad of [{ ...good, over: true }, { ...good, sinceMs: -1 }, { ...good, sinceMs: '9' }, { ...good, crushed: 1.5 }, { ...good, crushed: -1 }, null, 3]) {
      expect(isAmbush(bad, 'slammer'), JSON.stringify(bad)).toBe(false);
    }
  });
});
