import { describe, expect, it } from 'vitest';
import { FIRECRACKER } from '../config/balance';
import { spawnEnemy, stepCombat } from '../core/combat';
import { lightFirecracker } from '../core/firecracker';
import { createMatch, type MatchState } from '../core/match';
import { actionCue, combatCues } from './cues';

/** Lo que suena con la traca de Ada (T-120). */
describe('la traca', () => {
  const CELL = { lane: 2, col: 7 };
  const lit = (kinds: ReadonlyArray<'worm' | 'dropper'>): MatchState => {
    const match = createMatch(0, 0, 'melissa', false, [{ id: 'firecracker', level: 1 }]);
    let state: MatchState = { ...match, enemies: [], round: { ...match.round, phase: 'attack', prepMs: 0, elapsedMs: 0, released: 0 } };
    for (const kind of kinds) state = spawnEnemy(state, kind, CELL.lane, 7.9);
    return lightFirecracker(state, CELL);
  };
  /** Todo lo que suena hasta que se acaba. */
  const heard = (start: MatchState) => {
    const cues = [];
    let state = start;
    for (let ms = 0; ms < FIRECRACKER.sparksMs; ms += 50) {
      const step = stepCombat(state, 50, () => 0.5);
      cues.push(...combatCues(step.events, state));
      state = step.state;
    }
    return cues.filter((cue) => cue.id !== 'hit');
  };

  it('al encenderla, la mecha, desde donde se lanza', () => {
    expect(actionCue({ type: 'power', power: 'firecracker' }, CELL.col)?.id).toBe('firecrackerLight');
    expect(actionCue({ type: 'power', power: 'firecracker' }, CELL.col)?.pan).toBeGreaterThan(0);
  });

  it('revienta y despues caen las chispas, una vez cada cosa, aunque no haya nadie', () => {
    const cues = heard(lit([]));
    expect(cues.map((cue) => cue.id)).toEqual(['firecrackerBurst', 'firecrackerSparks']);
    for (const cue of cues) expect(cue.pan).toBeGreaterThan(0);
  });

  it('a quien le da no suena aparte: ni al caer ni al espantarse', () => {
    expect(heard(lit(['worm', 'worm', 'dropper'])).map((cue) => cue.id)).toEqual(['firecrackerBurst', 'firecrackerSparks']);
  });
});
