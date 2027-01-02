import { describe, expect, it } from 'vitest';
import { SFX, SLING_CREAK_AT } from '../config/audio';
import { SLINGSHOT } from '../config/balance';
import { spawnEnemy, type CombatEvent } from '../core/combat';
import { createMatch, type MatchState } from '../core/match';
import { createSlingshot, slingshotStats, type Slingshot } from '../core/slingshot';
import { NO_UPGRADES } from '../core/workshop';
import { actionCue, combatCues, type SfxCue } from './cues';
import { slingCreaks, slingshotUpgradeCue, unveilCue } from './cuesSlingshot';

const ids = (cues: readonly SfxCue[]) => cues.map((cue) => cue.id);
const cell = { lane: 2, col: 1 };
const withSling = (patch: Partial<Slingshot> = {}): MatchState => {
  const state = createMatch();
  return { ...state, plants: state.plants.map((row, l) => row.map((sown, c) => (l === cell.lane && c === cell.col ? { ...createSlingshot(1), ...patch } : sown))) };
};
const burst = (element: 'fire' | 'ice' | null, hits: number[] = [7]): CombatEvent => ({
  type: 'podBurst',
  podId: 1,
  at: { x: 6, y: 2.5 },
  element,
  hits: hits.map((enemyId, i) => ({ enemyId, damage: 10, main: i === 0, aloft: false })),
});

describe('el Tirachinas (T-111)', () => {
  it('montarlo suena a el, y desmontarlo o romperse, a madera, como la ballesta', () => {
    expect(actionCue({ type: 'sow', card: 'slingshot' }, 2)?.id).toBe('slingSetUp');
    expect(actionCue({ type: 'dismantle' }, 2)?.id).toBe('dismantle');
    expect(ids(combatCues([{ type: 'plantDestroyed', cell }], withSling()))).toEqual(['wallBreak']);
  });

  it('suelta la vaina desde su casilla y revienta donde cae; con fuego o hielo suena tambien su elemento', () => {
    const pod = { id: 1, lane: 2, from: 1.5, x: 6, target: 7, ms: SLINGSHOT.flightMs, damage: 150, effect: null };
    const [release] = combatCues([{ type: 'podLaunched', cell, pod }], withSling());
    const [boom] = combatCues([burst(null)], withSling());
    expect([release.id, boom.id]).toEqual(['slingRelease', 'podBurst']);
    expect(release.pan).toBeLessThan(boom.pan);
    expect(ids(combatCues([burst('fire')], withSling()))).toEqual(['podBurst', 'hitFire']);
    expect(ids(combatCues([burst('ice')], withSling()))).toEqual(['podBurst', 'hitIce']);
  });

  it('los que caen en su zona no suenan aparte: suena la vaina', () => {
    const killed = (enemyId: number): CombatEvent => ({ type: 'enemyKilled', enemyId, kind: 'worm', at: { x: 6, y: 2.5 }, clone: false });
    expect(ids(combatCues([burst(null, [7, 8]), killed(7), killed(8)], withSling()))).toEqual(['podBurst']);
    expect(ids(combatCues([burst(null, [7]), killed(9)], withSling()))).toEqual(['podBurst', 'enemyKilled']);
  });

  it('la liana cruje una vez por recarga, al pasar de su punto; ni dormido ni con todo pegado', () => {
    const left = (1 - SLING_CREAK_AT) * slingshotStats(1, NO_UPGRADES).fireIntervalMs;
    const [before, after] = [{ reloadMs: left + 10 }, { reloadMs: left - 10 }];
    expect(ids(slingCreaks(withSling(before), withSling(after)))).toEqual(['slingStretch']);
    expect(slingCreaks(withSling(after), withSling({ reloadMs: left - 30 }))).toEqual([]);
    expect(slingCreaks(withSling(before), withSling({ ...after, napMs: 4000 }))).toEqual([]);
    expect(slingCreaks(withSling(before), spawnEnemy(withSling(after), 'worm', cell.lane, cell.col + 1.2))).toEqual([]);
  });

  it('tensar es lo mas bajo: se repite en cada recarga', () => {
    expect(SFX.slingStretch.volume).toBeLessThan(SFX.slingRelease.volume);
    expect(SFX.slingRelease.volume).toBeLessThan(SFX.podBurst.volume);
  });

  it('en la mesa (T-113) cada mejora suena a quien la hace, y el ultimo paso, a desbloqueo', () => {
    expect([1, 4].map((step) => slingshotUpgradeCue('fork', step, 5).id)).toEqual(['forkUpgrade', 'forkUpgrade']);
    expect([1, 4].map((step) => slingshotUpgradeCue('vine', step, 5).id)).toEqual(['vineUpgrade', 'vineUpgrade']);
    expect([slingshotUpgradeCue('fork', 5, 5).id, slingshotUpgradeCue('vine', 5, 5).id]).toEqual(['unlock', 'unlock']);
  });

  it('la tela y las mejoras son del menu: suenan con el tablero en pausa', () => {
    for (const id of [unveilCue().id, 'forkUpgrade', 'vineUpgrade'] as const) expect(SFX[id].bus).toBe('ui');
  });
});
