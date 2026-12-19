import { describe, expect, it } from 'vitest';
import { OUTBREAKS, REPLAY_REWARD, SEEDS } from '../config/balance';
import { createMatch } from './match';
import { outbreakNumber, roundCount, type OutbreakId } from './outbreaks';
import { replayRewardPercent } from './replayReward';
import { creditRound, rollReward, seedCaps, settleSeeds } from './seeds';

/** Lo que da volver a ganar un brote desde el 5 (0.30.16, Carmine, 19 dic 2026): el 75 % la primera vez y el 45 % despues. */
const LOW = () => 0;
const HIGH = () => 0.999_999;
const FIRST = { replay: false, replayed: false };
const AGAIN = { replay: true, replayed: false };
const LATER = { replay: true, replayed: true };

/** Semillas de ganar `outbreak` entero con una vida, con el azar de `random`. */
function total(outbreak: OutbreakId, { replay, replayed }: typeof FIRST, random: () => number): number {
  let state = { ...createMatch(undefined, 0, outbreak, replay, undefined, 1, [], {}, {}, [], replayed), lives: 1 };
  for (let round = 1; round < roundCount(outbreak); round++) state = { ...creditRound(state, random).state, lives: 1 };
  return settleSeeds({ ...state, round: { ...state.round, phase: 'won' } }, random).seeds.payout?.total ?? 0;
}

describe('repetir un brote desde el 5 (0.30.16)', () => {
  it('la parte: 75 % la primera repeticion y 45 % las demas; ganar por primera vez y los brotes 1 a 4, la suya de siempre', () => {
    expect(REPLAY_REWARD).toEqual({ from: 5, first: 75, after: 45 });
    for (const { id } of OUTBREAKS) {
      const late = outbreakNumber(id) >= 5;
      expect(replayRewardPercent(id, FIRST)).toBeNull();
      expect(replayRewardPercent(id, AGAIN)).toBe(late ? 75 : null);
      expect(replayRewardPercent(id, LATER)).toBe(late ? 45 : null);
    }
  });

  it('cada recompensa es la de la primera vez, con su azar, por esa parte', () => {
    const cap = seedCaps('melissa').boss;
    expect(rollReward('melissa', cap, AGAIN, HIGH)).toBe(Math.floor(cap * 0.75));
    expect(rollReward('melissa', cap, LATER, HIGH)).toBe(Math.floor(cap * 0.45));
    expect(rollReward('melissa', cap, AGAIN, LOW)).toBe(Math.floor((cap * SEEDS.firstPercent.min * 75) / 10_000));
    expect(rollReward('brain', 1000, LATER, HIGH)).toBe((1000 * SEEDS.replayPercent.max) / 100);
  });

  it.each<OutbreakId>(['michelangelo', 'melissa', 'chernobyl'])('ganar %s otra vez da esa parte de lo que dio la primera', (outbreak) => {
    for (const random of [LOW, HIGH]) {
      const first = total(outbreak, FIRST, random);
      expect(Math.abs(total(outbreak, AGAIN, random) / first - 0.75)).toBeLessThan(0.02);
      expect(Math.abs(total(outbreak, LATER, random) / first - 0.45)).toBeLessThan(0.02);
    }
  });
});
