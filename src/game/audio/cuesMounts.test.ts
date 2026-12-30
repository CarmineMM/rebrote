/** Test de lo que suena con el paraguas de Ada (T-119): cubrir, parar, romperse, y que lo parado no suena ademas contra la planta. */
import { describe, expect, it } from 'vitest';
import { SFX } from '../config/audio';
import type { CombatEvent } from '../core/combat';
import { createMatch } from '../core/match';
import type { RoundEvent } from '../core/rounds';
import { actionCue, combatCues, roundCues, type SfxCue } from './cues';

const cell = { lane: 2, col: 1 };
const ids = (cues: readonly SfxCue[]) => cues.map((cue) => cue.id);
const heard = (...events: CombatEvent[]) => ids(combatCues(events, createMatch()));

describe('el paraguas', () => {
  it('cubrir suena a chapa que se abre', () => {
    expect(actionCue({ type: 'cover' }, 1)?.id).toBe('umbrellaOpen');
  });

  it('parar y romperse suenan distinto, desde su casilla', () => {
    expect(heard({ type: 'mountHit', cell, hp: 50 })).toEqual(['umbrellaHit']);
    expect(heard({ type: 'mountHit', cell, hp: 0 })).toEqual(['umbrellaBreak']);
    expect(combatCues([{ type: 'mountHit', cell, hp: 50 }], createMatch())[0].pan).toBeLessThan(0);
  });

  it('lo que para no suena ademas contra la planta ni como casilla fundida', () => {
    const load = { type: 'payloadLanded', id: 1, enemyId: 1, cell, hit: false, sheltered: true } as unknown as CombatEvent;
    const slag = { type: 'spitLanded', enemyId: 1, cell, lost: false, sheltered: true } as unknown as CombatEvent;
    expect(heard({ type: 'mountHit', cell, hp: 50 }, load)).toEqual(['umbrellaHit']);
    expect(heard({ type: 'mountHit', cell, hp: 0 }, slag)).toEqual(['umbrellaBreak']);
  });

  it('un jefe que rebota entre rondas suena al caer y contra la chapa', () => {
    const landed = { type: 'statueLanded', enemyId: 1, from: null, to: cell, crushed: null, bounced: { cell, hp: 50 } } as unknown as RoundEvent;
    expect(ids(roundCues([landed], 5))).toContain('umbrellaHit');
  });

  it('romperse se oye por encima de parar', () => {
    expect(SFX.umbrellaBreak.volume).toBeGreaterThan(SFX.umbrellaHit.volume);
  });
});
