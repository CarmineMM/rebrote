import { describe, expect, it } from 'vitest';
import { SFX } from '../config/audio';
import { BOARD } from '../config/balance';
import type { CombatEvent } from '../core/combat';
import { createMatch } from '../core/match';
import { combatCues } from './cues';
import { VoiceGate, panAt } from './voices';

/** El sonido de la inmunidad (T-088): el hielo que se parte contra una tropa a la que no frena. */
describe('la inmunidad suena', () => {
  const resisted = (enemyId: number, x: number): CombatEvent => ({ type: 'resisted', enemyId, effect: 'slow', at: { x, y: 1.5 } });

  it('desde la columna de la tropa', () => {
    expect(combatCues([resisted(1, 6.5)], createMatch())).toEqual([{ id: 'resist', pan: panAt(6.5, BOARD.columns) }]);
  });

  it('veinte a la vez suenan una sola, y la siguiente tarda unas decimas', () => {
    expect(SFX.resist).toMatchObject({ maxVoices: 1, burst: 0 });
    expect(SFX.resist.minGapMs).toBeGreaterThanOrEqual(300);
    const gate = new VoiceGate();
    expect(gate.allows('resist', 0)).toBe(true);
    gate.started('resist', 0, 200);
    expect(gate.allows('resist', 10)).toBe(false);
    expect(gate.allows('resist', SFX.resist.minGapMs)).toBe(true);
  });
});
