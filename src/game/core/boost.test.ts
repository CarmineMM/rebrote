import { describe, expect, it } from 'vitest';
import { CROSSBOW, FIRE, RELOCATE, SHOOTER } from '../config/balance';
import { isMatchState } from '../save';
import type { Cell } from './board';
import { boostAt, longestBoost, wearBoost } from './boost';
import { bulletDamage, fireIntervalMs, spawnEnemy, stepCombat, type CombatEvent } from './combat';
import { createCrossbow } from './gadgets';
import { createMatch, createPlant, sownAt, type MatchState, type Sown } from './match';
import { fusedPlant } from './sownActions';
import { relocateAt, relocatePlant } from './powers';

/**
 * El impulso de recolocar (T-105, Carmine, 24 dic 2026): desde el nivel 5, un 40 % mas de cadencia; en el 10, ademas un 80 %
 * mas de dano; 60 s que solo corren en el ataque.
 */
const from: Cell = { lane: 2, col: 0 };
const to: Cell = { lane: 2, col: 3 };

/** Partida con `sown` en `from`, recolocar en el nivel `level` y sin nadie por salir. */
function match(sown: Sown, level: number, phase: 'prep' | 'attack' = 'attack'): MatchState {
  const state = createMatch(0, 0, 'melissa', true, [{ id: 'relocate', level }]);
  const plants = state.plants.map((row, lane) => row.map((p, col) => (lane === from.lane && col === from.col ? sown : p)));
  return { ...state, plants, round: { ...state.round, phase, prepMs: phase === 'prep' ? 600_000 : 0, elapsedMs: 0, released: 0 } };
}

function run(state: MatchState, ms: number): { state: MatchState; events: CombatEvent[] } {
  const step = stepCombat(state, ms, () => 0.5);
  return { state: step.state, events: [...step.events] };
}

const boostIn = (state: MatchState) => {
  const sown = sownAt(state, to);
  return sown?.kind === 'shooter' || sown?.kind === 'crossbow' ? sown.boost : undefined;
};
const count = (events: readonly CombatEvent[], type: CombatEvent['type']) => events.filter((e) => e.type === type).length;
/** Un enemigo que no cae ni llega, en el carril. */
const target = (state: MatchState) => spawnEnemy(state, 'worm', to.lane, 8.5, 1e9);

describe('el impulso de recolocar', () => {
  it('nada hasta el nivel 4; cadencia del 5 al 9; cadencia y dano en el 10', () => {
    expect(boostAt(0)).toBeNull();
    for (const level of [1, 4]) expect(relocateAt(level).boost).toBeNull();
    for (const level of [5, 9]) expect(relocateAt(level).boost).toEqual({ ms: 60_000, fireRate: 0.4, damage: 0 });
    expect(relocateAt(10).boost).toEqual({ ms: 60_000, fireRate: 0.4, damage: 0.8 });
    expect(boostIn(relocatePlant(match(createPlant(), 4), from, to))).toBeUndefined();
    expect(boostIn(relocatePlant(match(createPlant(), 5), from, to))).toEqual(relocateAt(5).boost);
  });

  it('una disparadora de nivel 5 del invento dispara un 40 % mas seguido, con el mismo dano', () => {
    const { shooter } = createPlant();
    const { state, events } = run(target(relocatePlant(match(createPlant(), 5), from, to)), 50);
    const shot = events.find((e) => e.type === 'shot');
    expect(shot?.type === 'shot' && shot.bullet.damage).toBeCloseTo(bulletDamage(shooter));
    const sown = sownAt(state, to);
    expect(sown?.kind === 'shooter' && sown.reloadMs).toBeCloseTo(fireIntervalMs(shooter) / 1.4);
  });

  it('en el 10, el disparo y la quemadura hacen un 80 % mas', () => {
    const plant = createPlant({ element: 'fire', cannons: 1, level: 1 });
    const { events } = run(target(relocatePlant(match(plant, 10), from, to)), 50);
    const shot = events.find((e) => e.type === 'shot');
    if (shot?.type !== 'shot' || shot.bullet.effect?.element !== 'fire') throw new Error('no disparo fuego');
    expect(shot.bullet.damage).toBeCloseTo(SHOOTER.damage * FIRE.damageMultiplier * 1.8);
    expect(shot.bullet.effect.burn.dps).toBeCloseTo(FIRE.burnDps * 1.8);
  });

  it('la ballesta tambien: recarga antes y su virote pega mas', () => {
    const { state, events } = run(target(relocatePlant(match(createCrossbow(), 10), from, to)), 2000);
    expect(count(events, 'boltShot')).toBe(1);
    const hit = events.find((e) => e.type === 'boltHit');
    expect(hit?.type === 'boltHit' && hit.damage).toBeCloseTo(CROSSBOW.damage * 1.8);
    const sown = sownAt(state, to);
    expect(sown?.kind === 'crossbow' && sown.reloadMs).toBeCloseTo(CROSSBOW.fireIntervalMs / 1.4 - 1950);
  });

  it('dura 60 s de ataque; en la preparacion no corre (IP-03)', () => {
    const waiting = run(relocatePlant(match(createPlant(), 5, 'prep'), from, to), 20_000).state;
    expect(boostIn(waiting)?.ms).toBe(RELOCATE.boost.ms);
    const attacking = { ...waiting, round: { ...waiting.round, phase: 'attack' as const } };
    expect(boostIn(run(attacking, 59_950).state)?.ms).toBeCloseTo(50);
    const over = run(attacking, 60_000).state;
    expect(boostIn(over)).toBeUndefined();
    expect(sownAt(over, to)).not.toHaveProperty('boost');
  });

  it('recolocar otra vez lo empieza de nuevo; no se suma', () => {
    const worn = run(relocatePlant(match(createPlant(), 10), from, to), 30_000).state;
    const again = relocatePlant(worn, to, from);
    const sown = sownAt(again, from);
    expect(sown?.kind === 'shooter' && sown.boost).toEqual(relocateAt(10).boost);
  });

  it('al fusionar sigue el que mas dure', () => {
    const boost = { ms: 1000, fireRate: 0.4, damage: 0 };
    const longer = { ...boost, ms: 2000 };
    expect(longestBoost({ boost }, { boost: longer })).toBe(longer);
    expect(fusedPlant({ ...createPlant(), boost }, createPlant()).boost).toBe(boost);
    expect(fusedPlant(createPlant(), createPlant())).not.toHaveProperty('boost');
  });

  it('sin impulso, gastarlo no cambia nada', () => {
    const plant = createPlant();
    expect(wearBoost(plant, 1000)).toBe(plant);
  });

  it('va en la partida guardada; uno imposible no se carga', () => {
    const state = relocatePlant(match(createPlant(), 10), from, to);
    const at = (boost: unknown) => ({ ...state, plants: state.plants.map((row) => row.map((p) => (p ? { ...p, boost } : p))) });
    expect(isMatchState(JSON.parse(JSON.stringify(state)))).toBe(true);
    for (const bad of [null, { ms: 0, fireRate: 0.4, damage: 0 }, { ms: 99_999, fireRate: 0.4, damage: 0 }, { ms: 10 }]) expect(isMatchState(at(bad))).toBe(false);
  });
});
