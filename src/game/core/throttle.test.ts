import { describe, expect, it } from 'vitest';
import { CROSSBOW, FIRE, FULL_THROTTLE, SHOOTER } from '../config/balance';
import { isMatchState } from '../save';
import type { Cell } from './board';
import { boostedDamage, boostedRate } from './boost';
import { bulletDamage, fireIntervalMs, spawnEnemy, stepCombat, type CombatEvent } from './combat';
import { createCrossbow } from './gadgets';
import { createMatch, createMine, createPlant, createWall, sownAt, type MatchState, type Sown } from './match';
import { chargesAt, maxLevelOf, powerCharges, powersFromParam } from './powers';
import { RESEARCH_STEPS } from './research';
import { fullThrottleAt, goFullThrottle, throttleBlocker, wearThrottle } from './throttle';

/**
 * A toda marcha (T-106, Carmine, 25 dic 2026): cada nivel suma un 70 % de dano y un 20 % de cadencia a todo lo que dispara,
 * 20 s en el 1 y 15 s mas por nivel. Una vez por partida, solo en el ataque.
 */
const at: Cell = { lane: 2, col: 3 };

/** Partida con lo de `cells` sembrado, A toda marcha en el nivel `level` y sin nadie por salir. */
function match(cells: ReadonlyArray<readonly [Cell, Sown]>, level = 1, phase: 'prep' | 'attack' = 'attack'): MatchState {
  const state = createMatch(5000, 0, 'melissa', true, [{ id: 'fullThrottle', level }]);
  const plants = state.plants.map((row, lane) => row.map((p, col) => cells.find(([c]) => c.lane === lane && c.col === col)?.[1] ?? p));
  return { ...state, plants, round: { ...state.round, phase, prepMs: phase === 'prep' ? 600_000 : 0, elapsedMs: 0, released: 0 } };
}

function run(state: MatchState, ms: number): { state: MatchState; events: CombatEvent[] } {
  const step = stepCombat(state, ms, () => 0.5);
  return { state: step.state, events: [...step.events] };
}
/** Un enemigo que no cae ni llega, en el carril. */
const target = (state: MatchState) => spawnEnemy(state, 'worm', at.lane, 8.5, 1e9);

describe('A toda marcha', () => {
  it('cada nivel suma lo mismo: un 70 % de dano, un 20 % de cadencia y 15 s mas', () => {
    expect([1, 2, 3, 4, 5].map(fullThrottleAt)).toEqual([
      { ms: 20_000, fullMs: 20_000, fireRate: 0.2, damage: 0.7 },
      { ms: 35_000, fullMs: 35_000, fireRate: 0.4, damage: 1.4 },
      { ms: 50_000, fullMs: 50_000, fireRate: 0.6, damage: 2.1 },
      { ms: 65_000, fullMs: 65_000, fireRate: 0.8, damage: 2.8 },
      { ms: 80_000, fullMs: 80_000, fireRate: 1, damage: 3.5 },
    ]);
    expect(FULL_THROTTLE.maxLevel).toBe(RESEARCH_STEPS.throttle.length);
    expect(maxLevelOf('fullThrottle')).toBe(5);
  });

  it('una carga por partida en todos sus niveles; se pide con ?poderes=marcha:3', () => {
    for (const level of [1, 5]) expect(chargesAt('fullThrottle', level)).toBe(1);
    expect(powersFromParam('marcha:3')).toEqual([{ id: 'fullThrottle', level: 3 }]);
    const used = goFullThrottle(match([[at, createPlant()]], 3));
    expect(used.throttle).toEqual(fullThrottleAt(3));
    expect(powerCharges(used, 'fullThrottle')).toBe(0);
    expect(throttleBlocker(used)).toBe('no-charges');
    expect(() => goFullThrottle(used)).toThrow();
  });

  it('solo en el ataque, y con algo que dispare: sin nada, no se pierde la carga', () => {
    expect(throttleBlocker(match([[at, createPlant()]], 1, 'prep'))).toBe('attack-only');
    expect(throttleBlocker(match([]))).toBe('no-plant');
    expect(throttleBlocker(match([[at, createWall()], [{ lane: 0, col: 0 }, createMine('fire')]]))).toBe('no-plant');
    expect(throttleBlocker(match([[at, createCrossbow()]]))).toBeNull();
    expect(throttleBlocker(match([[at, createPlant()]]))).toBeNull();
    expect(throttleBlocker(createMatch(0, 0, 'melissa'))).toBe('not-carried');
  });

  it('una disparadora pega un 70 % mas y dispara un 20 % mas seguido, y su quemadura tambien', () => {
    const plant = createPlant({ element: 'fire', cannons: 1, level: 1 });
    const { state, events } = run(target(goFullThrottle(match([[at, plant]]))), 50);
    const shot = events.find((e) => e.type === 'shot');
    if (shot?.type !== 'shot' || shot.bullet.effect?.element !== 'fire') throw new Error('no disparo fuego');
    expect(shot.bullet.damage).toBeCloseTo(SHOOTER.damage * FIRE.damageMultiplier * 1.7);
    expect(shot.bullet.effect.burn.dps).toBeCloseTo(FIRE.burnDps * 1.7);
    const sown = sownAt(state, at);
    expect(sown?.kind === 'shooter' && sown.reloadMs).toBeCloseTo(fireIntervalMs(plant.shooter) / 1.2);
  });

  it('la ballesta tambien: virote mas fuerte y recarga antes', () => {
    const { state, events } = run(target(goFullThrottle(match([[at, createCrossbow()]], 5))), 1900);
    const hit = events.find((e) => e.type === 'boltHit');
    expect(hit?.type === 'boltHit' && hit.damage).toBeCloseTo(CROSSBOW.damage * 4.5);
    const sown = sownAt(state, at);
    expect(sown?.kind === 'crossbow' && sown.reloadMs).toBeCloseTo(CROSSBOW.fireIntervalMs / 2 - 1850);
  });

  it('lo que se siembra mientras dura tambien va a toda marcha', () => {
    const going = goFullThrottle(match([[{ lane: 0, col: 0 }, createPlant()]]));
    const later = { ...going, plants: going.plants.map((row, lane) => row.map((p, col) => (lane === at.lane && col === at.col ? createPlant() : p))) };
    const shot = run(target(later), 50).events.find((e) => e.type === 'shot');
    expect(shot?.type === 'shot' && shot.bullet.damage).toBeCloseTo(bulletDamage(createPlant().shooter) * 1.7);
  });

  it('se suma al impulso de recolocar, no lo multiplica', () => {
    const boost = { ms: 1000, fireRate: 0.4, damage: 0.8 };
    expect(boostedDamage({ boost }, fullThrottleAt(1))).toBeCloseTo(2.5);
    expect(boostedRate({ boost }, fullThrottleAt(1))).toBeCloseTo(1.6);
    expect(boostedDamage({}, null)).toBe(1);
  });

  it('solo corre en el ataque: lo que sobra sigue en la ronda siguiente, y al acabarse vuelve a lo de siempre', () => {
    const going = goFullThrottle(match([[at, createPlant()]]));
    expect(run(going, 5000).state.throttle?.ms).toBe(15_000);
    const resting = { ...going, round: { ...going.round, phase: 'prep' as const, prepMs: 600_000 } };
    expect(wearThrottle(resting, 5000)).toBe(going.throttle);
    expect(run(going, 20_000).state.throttle).toBeNull();
  });

  it('va en la partida guardada', () => {
    const going = run(goFullThrottle(match([[at, createPlant()]], 2)), 5000).state;
    expect(isMatchState(JSON.parse(JSON.stringify(going)))).toBe(true);
    for (const bad of [undefined, 3, { ...going.throttle, ms: 0 }, { ...going.throttle, ms: 99_000 }, { ...going.throttle, damage: 'x' }]) {
      expect(isMatchState({ ...going, throttle: bad })).toBe(false);
    }
  });
});
