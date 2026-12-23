/** Test de lo que suena con el reinicio (T-100): un tic por farolillo, el apagon y cada tropa que se levanta. */
import { describe, expect, it } from 'vitest';
import { BOARD, REBOOT } from '../config/balance';
import { createMatch } from '../core/match';
import { awaitsReboot, newReboot, type Reboot, type Silhouette } from '../core/reboot';
import { stepRound } from '../core/rounds';
import { rebootTicks, roundCues } from './cues';
import { panAt } from './voices';

const silhouette: Silhouette = { id: 7, kind: 'capper', lane: 2, x: 4.5, level: 2, haste: 1, variant: null };

/** Lo que suena en toda una cuenta, de 100 en 100 ms. */
function heard(fallen: readonly Silhouette[]): string[] {
  const ids: string[] = [];
  let before: Reboot | null = null;
  for (let ms: number = REBOOT.countMs; ms > 0; ms -= 100) {
    const after: Reboot = { ms, fallen };
    ids.push(...rebootTicks(before, after).map((cue) => cue.id));
    before = after;
  }
  return [...ids, ...rebootTicks(before, null).map((cue) => cue.id)];
}

describe('sonidos del reinicio', () => {
  it('da un tic por segundo, por la derecha, y otro al empezar cuenta como el primero', () => {
    expect(heard([])).toEqual(Array(REBOOT.countMs / 1000).fill('rebootTick'));
    expect(rebootTicks(null, newReboot())).toEqual([{ id: 'rebootTick', pan: panAt(BOARD.columns, BOARD.columns) }]);
  });

  it('se va la luz una sola vez, al final, y solo si hay alguien que levantar', () => {
    const ids = heard([silhouette]);
    expect(ids.filter((id) => id === 'rebootDark')).toHaveLength(1);
    expect(ids.at(-1)).toBe('rebootDark');
  });

  it('en pausa no suena: el estado no cambia', () => {
    const reboot: Reboot = { ms: 5_200, fallen: [silhouette] };
    expect(rebootTicks(reboot, reboot)).toEqual([]);
  });

  it('cada tropa se levanta desde su columna', () => {
    const base = createMatch(1_000, 0, 'sasser');
    const state = { ...base, round: { ...base.round, index: 4, phase: 'attack' as const, elapsedMs: 42_990, released: 7, reboot: { ms: 10, fallen: [silhouette] } } };
    expect(awaitsReboot(state.round)).toBe(true);
    const { events } = stepRound(state, 20, 9.75);
    expect(roundCues(events, 8, state)).toEqual([{ id: 'rebootRise', pan: panAt(4.5, BOARD.columns) }]);
  });
});
