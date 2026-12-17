import { describe, expect, it } from 'vitest';
import { BRAIN } from '../config/balance';
import { decodeSave, encodeSave } from '../save';
import { brainBit, claimBoxerHelp, isBoxerHelp, stepBoxerHelp } from './boxerHelp';
import { spawnEnemy, stepCombat, type CombatEvent, type Enemy } from './combat';
import { createMatch, createPlant, createWall, type MatchState } from './match';

/**
 * La ayuda de Boxer contra Brain (Carmine, 17 dic 2026): la primera vez que Brain se para a morder, Boxer regala monedas en
 * su bocadillo. Una vez por partida.
 */

/** Brain a punto de saltar en `x` del carril 2, que no cae en la prueba. */
function withBrain(state: MatchState, x: number): MatchState {
  const spawned = spawnEnemy(state, 'brain', 2, x, 1e9);
  const brain: Enemy = { ...spawned.enemies[spawned.enemies.length - 1], hop: { stage: 'rest', ms: 1, from: 0, to: 0 } };
  return { ...spawned, enemies: [...spawned.enemies.slice(0, -1), brain] };
}

function put(state: MatchState, lane: number, col: number, sown: ReturnType<typeof createWall> | ReturnType<typeof createPlant>): MatchState {
  return { ...state, plants: state.plants.map((row, l) => row.map((p, c) => (l === lane && c === col ? sown : p))) };
}

/** Avanza el combate con la ayuda de Boxer hasta `totalMs`. */
function run(state: MatchState, totalMs: number): MatchState {
  let current = state;
  for (let t = 0; t < totalMs; t += 16) current = stepBoxerHelp(stepCombat(current, 16)).state;
  return current;
}

describe('la ayuda de Boxer contra Brain', () => {
  it('una partida nueva empieza sin ella', () => {
    expect(createMatch().boxerHelp).toBe('none');
  });

  it('no sale mientras Brain salta por encima de las plantas que no son escudo', () => {
    const state = put(withBrain(createMatch(), 7), 2, 4, createPlant());
    expect(run(state, 6000).boxerHelp).toBe('none');
  });

  it('queda esperando en cuanto un escudo para a Brain y no cambia el saldo hasta cobrarla', () => {
    const state = put(withBrain(createMatch(), 7), 2, 4, createWall());
    let current = state;
    let steps = 0;
    while (current.boxerHelp === 'none' && steps++ < 400) current = stepBoxerHelp(stepCombat(current, 16)).state;
    expect(current.boxerHelp).toBe('pending');
    expect(current.balance).toBe(state.balance);
  });

  it(`al cobrarla suma ${BRAIN.boxerHelp.coins} monedas, una sola vez`, () => {
    const pending: MatchState = { ...createMatch(), boxerHelp: 'pending' };
    const claimed = claimBoxerHelp(pending);
    expect(claimed.balance).toBe(pending.balance + BRAIN.boxerHelp.coins);
    expect(claimed.boxerHelp).toBe('claimed');
    expect(claimBoxerHelp(claimed)).toBe(claimed);
    expect(claimBoxerHelp(createMatch())).toEqual(createMatch());
  });

  it('cobrada, no vuelve aunque Brain muerda otra vez', () => {
    const state: MatchState = { ...put(withBrain(createMatch(), 7), 2, 4, createWall()), boxerHelp: 'claimed' };
    expect(run(state, 6000).boxerHelp).toBe('claimed');
  });

  it('solo cuenta el mordisco de Brain, no el de otra tropa', () => {
    const state = spawnEnemy(createMatch(), 'worm', 2, 5);
    const bite: CombatEvent = { type: 'bite', enemyId: state.enemies[0].id, cell: { lane: 2, col: 4 } };
    expect(brainBit(state, [bite])).toBe(false);
    const brain = withBrain(createMatch(), 5);
    expect(brainBit(brain, [{ ...bite, enemyId: brain.enemies[0].id }])).toBe(true);
    expect(brainBit(brain, [{ type: 'revealed', enemyId: brain.enemies[0].id, cause: 'blast' }])).toBe(false);
  });

  it('se guarda con la partida', () => {
    const match: MatchState = { ...createMatch(), boxerHelp: 'pending' };
    expect(decodeSave(encodeSave(match, null, 1))?.match.boxerHelp).toBe('pending');
    expect(isBoxerHelp('given')).toBe(false);
  });
});
