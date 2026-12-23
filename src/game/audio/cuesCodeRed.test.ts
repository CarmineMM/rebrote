/**
 * Lo que suena con Code Red, la Marea Roja (T-089): el aviso, la pleamar y la bajamar, cada oleada, enfurecerse (`roundCues`) y su
 * caida (`combatCues`). Con las reglas de verdad (`stepRound`), que en una marea entera suene lo que toca y nada de mas.
 */
import { describe, expect, it } from 'vitest';
import { BOARD, CODE_RED } from '../config/balance';
import { spawnEnemy, type CombatEvent } from '../core/combat';
import { createMatch, type MatchState } from '../core/match';
import { outbreakScript, roundCount } from '../core/outbreaks';
import { stepRound, type RoundEvent } from '../core/rounds';
import { newTide } from '../core/tide';
import { combatCues, roundCues, type SfxCue } from './cues';
import { panAt } from './voices';

const ids = (cues: readonly SfxCue[]) => cues.map((cue) => cue.id);
const ROUNDS = roundCount('codeRed');
const SCRIPT = outbreakScript('codeRed').rounds[ROUNDS - 1];

/** La pelea de Code Red sin nadie mas: el guion ya salio entero, el en `x` del carril del centro y la marea recien subida. */
function fight(x = 6): MatchState {
  const state = createMatch(5000, ROUNDS - 1, 'codeRed', false, []);
  const attack: MatchState = { ...state, round: { ...state.round, phase: 'attack', elapsedMs: 16_000, released: SCRIPT.groups.length, tide: newTide() } };
  return spawnEnemy(attack, 'codeRed', 2, x);
}

describe('Code Red suena (T-089)', () => {
  it('el aviso, el cambio y la oleada salen de donde esta el', () => {
    const state = fight(6);
    const pan = panAt(6, BOARD.columns);
    const cue = (event: RoundEvent) => roundCues([event], ROUNDS, state);
    expect(cue({ type: 'tideWarned', to: 'low' })).toEqual([{ id: 'tideWarn', pan }]);
    expect(cue({ type: 'tideTurned', stage: 'low' })).toEqual([{ id: 'tideFall', pan }]);
    expect(cue({ type: 'tideTurned', stage: 'high' })).toEqual([{ id: 'tideRise', pan }]);
    expect(cue({ type: 'tideWave', kind: 'worm' })).toEqual([{ id: 'tideWave', pan }]);
    expect(cue({ type: 'tideEnraged' })).toEqual([{ id: 'codeRedRage', pan }]);
  });

  it('la oleada que llega con la pleamar no suena aparte: suena la ola grande', () => {
    const events: RoundEvent[] = [{ type: 'tideTurned', stage: 'high' }, { type: 'tideWave', kind: 'worm' }];
    expect(ids(roundCues(events, ROUNDS, fight()))).toEqual(['tideRise']);
  });

  it('al caer suena su derrota, y no la de una tropa', () => {
    const state = fight(4);
    const boss = state.enemies[0];
    const killed: CombatEvent = { type: 'enemyKilled', enemyId: boss.id, kind: 'codeRed', clone: false, at: { x: 4, y: 2.5 } };
    expect(combatCues([killed], state)).toEqual([{ id: 'codeRedDefeated', pan: panAt(4, BOARD.columns) }]);
  });

  it('en una marea entera avisa y cambia una vez de cada, y solo chapotea con la marea alta', () => {
    let state = fight();
    const heard: Array<{ id: string; low: boolean }> = [];
    const total = CODE_RED.highMs.calm + CODE_RED.lowMs.calm + 100;
    for (let ms = 0; ms < total; ms += 50) {
      const step = stepRound(state, 50, BOARD.columns);
      const low = state.round.tide?.stage === 'low';
      heard.push(...ids(roundCues(step.events, ROUNDS, state)).map((id) => ({ id, low })));
      state = step.state;
    }
    const count = (id: string) => heard.filter((cue) => cue.id === id).length;
    expect([count('tideWarn'), count('tideFall'), count('tideRise')]).toEqual([2, 1, 1]);
    expect(count('tideWave')).toBeGreaterThanOrEqual(Math.floor(CODE_RED.highMs.calm / CODE_RED.waveEveryMs.calm) - 1);
    expect(heard.some((cue) => cue.id === 'tideWave' && cue.low)).toBe(false);
  });
});
