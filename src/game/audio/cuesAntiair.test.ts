/** Test de lo que suena con la antiaerea (T-118): el chorro, el golpe en lo que vuela y Dropper al caer. */
import { describe, expect, it } from 'vitest';
import { SFX } from '../config/audio';
import { ANTIAIR, BOARD } from '../config/balance';
import { createAntiair } from '../core/antiair';
import { spawnEnemy, stepCombat, type CombatEvent } from '../core/combat';
import { createMatch, type MatchState } from '../core/match';
import { actionCue, combatCues, type SfxCue } from './cues';

const cell = { lane: 2, col: 1 };
const ids = (cues: readonly SfxCue[]) => cues.map((cue) => cue.id);

/** Una partida en ataque con la antiaerea ya cargada y una Dropper en su carril. */
function ready(): MatchState {
  const state = createMatch();
  const plants = state.plants.map((row, l) => row.map((old, c) => (l === cell.lane && c === cell.col ? { ...createAntiair(), reloadMs: 0 } : old)));
  return spawnEnemy({ ...state, plants, round: { ...state.round, phase: 'attack' } }, 'dropper', cell.lane, 6);
}

describe('la antiaerea', () => {
  it('sembrarla suena como una planta', () => {
    expect(actionCue({ type: 'sow', card: 'antiair' }, 1)?.id).toBe('sow');
  });

  it('el chorro suena desde su casilla y el golpe, desde lo que vuela', () => {
    let state = ready();
    const heard: SfxCue[] = [];
    for (let ms = 0; ms < ANTIAIR.flightMs + 200; ms += 16) {
      const next = stepCombat(state, 16);
      heard.push(...combatCues(next.events, state));
      state = next.state;
    }
    const jet = heard.filter((cue) => cue.id === 'cucumberSquirt' || cue.id === 'jetHit');
    expect(ids(jet)).toEqual(['cucumberSquirt', 'jetHit']);
    expect(jet[0].pan).toBeLessThan(jet[1].pan);
  });

  it('el chorro que se queda sin blanco no suena', () => {
    expect(combatCues([{ type: 'jetLost', jetId: 3 }], createMatch())).toEqual([]);
  });

  it('Dropper cae con sus tuercas, y no con el pop de siempre', () => {
    const killed = { type: 'enemyKilled', enemyId: 1, kind: 'dropper', at: { x: BOARD.columns / 2, y: 2.5 } } as Extract<CombatEvent, { type: 'enemyKilled' }>;
    expect(ids(combatCues([killed], createMatch()))).toEqual(['dropperFall']);
  });

  it('se repite cada poco: el chorro va mas bajo que el golpe, y el golpe, que la caida', () => {
    expect(SFX.cucumberSquirt.volume).toBeLessThan(SFX.jetHit.volume);
    expect(SFX.jetHit.volume).toBeLessThan(SFX.dropperFall.volume);
  });
});
