import { describe, expect, it } from 'vitest';
import { DROPPER_WINGS, SFX } from '../config/audio';
import { BOARD, ENEMIES } from '../config/balance';
import { spawnEnemy, stepCombat, type CombatEvent } from '../core/combat';
import type { Payload } from '../core/flyers';
import { createMatch, createPlant, createWall, type MatchState, type Sown } from '../core/match';
import { combatCues, type SfxCue } from './cues';
import { wingBeats } from './cuesFlyers';

/** Dropper (T-117): el aleteo, soltar y el golpe. */
const cell = { lane: 2, col: 4 };
const payload: Payload = { id: 9, cell, ms: ENEMIES.dropper.fallMs, damage: 10 };
const ids = (cues: readonly SfxCue[]) => cues.map((cue) => cue.id);
const withSown = (sown: Sown | null): MatchState => {
  const state = createMatch();
  return { ...state, plants: state.plants.map((row, l) => row.map((old, c) => (l === cell.lane && c === cell.col ? sown : old))) };
};
const landed = (hit: boolean): CombatEvent => ({ type: 'payloadLanded', payloadId: 9, cell, hit });
const attacking = (state: MatchState): MatchState => ({ ...state, round: { ...state.round, phase: 'attack' } });

describe('la carga', () => {
  it('al soltarla silba desde su columna', () => {
    const [cue] = combatCues([{ type: 'payloadDropped', enemyId: 1, payload }], createMatch());
    expect(cue.id).toBe('dropperDrop');
    expect(cue.pan).toBeCloseTo(0, 0);
    const left = combatCues([{ type: 'payloadDropped', enemyId: 1, payload: { ...payload, cell: { lane: 0, col: 0 } } }], createMatch());
    expect(left[0].pan).toBeLessThan(cue.pan);
  });

  it('suena a lo que da: una planta, un muro o, si falla, el suelo', () => {
    expect(ids(combatCues([landed(true)], withSown(createPlant())))).toEqual(['dropperHit']);
    expect(ids(combatCues([landed(true)], withSown(createWall())))).toEqual(['wallHit']);
    expect(ids(combatCues([landed(false)], withSown(null)))).toEqual(['dropperHit']);
  });

  it('irse no suena, ni como una vida perdida', () => {
    expect(combatCues([{ type: 'flewOff', enemyId: 1, kind: 'dropper', at: { x: 0, y: 2.5 } }], createMatch())).toEqual([]);
  });
});

describe('el aleteo', () => {
  const beatsOf = (kind: 'dropper' | 'worm', ms: number): SfxCue[] => {
    let state = spawnEnemy(attacking(createMatch()), kind, 2, BOARD.columns);
    const cues: SfxCue[] = [];
    for (let t = 0; t < ms; t += 16) {
      const next = stepCombat(state, 16).state;
      cues.push(...wingBeats(state, next));
      state = next;
    }
    return cues;
  };

  it('uno cada poco mientras cruza, cada vez mas a la izquierda', () => {
    const cues = beatsOf('dropper', 10_000);
    const expected = 10 * ENEMIES.dropper.speed * DROPPER_WINGS.perCell;
    expect(Math.abs(cues.length - expected)).toBeLessThanOrEqual(1);
    expect(new Set(ids(cues))).toEqual(new Set(['dropperWings']));
    expect(cues[cues.length - 1].pan).toBeLessThan(cues[0].pan);
  });

  it('solo de las que vuelan, y callado si no avanza', () => {
    expect(beatsOf('worm', 10_000)).toEqual([]);
    const still = spawnEnemy(createMatch(), 'dropper', 2, 6);
    expect(wingBeats(still, still)).toEqual([]);
  });

  it('bajo: se repite mucho y no tapa a los avisos', () => {
    expect(SFX.dropperWings.volume).toBeLessThan(SFX.dropperDrop.volume);
  });
});
