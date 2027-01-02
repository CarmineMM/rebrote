/** Lo que suena con los picados de Slammer (T-123): cae, aplasta o rebota, se levanta, se enfurece, cruza el cielo y cae vencido. */
import { describe, expect, it } from 'vitest';
import { BOARD, SLAMMER } from '../config/balance';
import { enemyMaxHp, spawnEnemy, type CombatEvent, type Enemy } from '../core/combat';
import type { DiveHit } from '../core/diveFight';
import { createMatch } from '../core/match';
import { combatCues } from './cues';
import { slammerFlies, slammerRage } from './cuesSlammer';
import { panAt } from './voices';

const match = createMatch(0, 0, 'slammer');
const slammer = (share = 1): Enemy => {
  const { enemies } = spawnEnemy(match, 'slammer', 2, 7);
  const boss = enemies[enemies.length - 1];
  return { ...boss, hp: enemyMaxHp('slammer') * share };
};
const heard = (event: CombatEvent) => combatCues([event], match);
const CELL = { lane: 1, col: 2 };
const dived = (hit: DiveHit, kind: 'slammer' | 'slammerCopy' = 'slammer'): CombatEvent => ({ type: 'dived', enemyId: 1, kind, cell: CELL, hit, copy: null });

describe('sonidos de la pelea de Slammer', () => {
  it('silba al caer, desde la casilla que va a golpear', () => {
    expect(heard({ type: 'diveWarned', enemyId: 1, kind: 'slammer', target: CELL, warnMs: SLAMMER.warnMs })).toEqual([{ id: 'slammerDive', pan: panAt(2.5, BOARD.columns) }]);
  });

  it('aplastar, rebotar y golpear suenan distinto, y una copia que se rompe no suena aparte', () => {
    expect(heard(dived('crushed')).map((cue) => cue.id)).toEqual(['slammerCrush']);
    expect(heard(dived('bounced')).map((cue) => cue.id)).toEqual(['slammerBounce']);
    expect(heard(dived('hurt', 'slammerCopy')).map((cue) => cue.id)).toEqual(['slammerHit']);
    expect(heard(dived('missed')).map((cue) => cue.id)).toEqual(['slammerHit']);
    expect(heard(dived('broken', 'slammerCopy'))).toEqual([]);
  });

  it('tumbado por la traca suena como al rebotar, y al levantarse zumba', () => {
    expect(heard({ type: 'diveDowned', enemyId: 1, at: { x: 4, y: 1.5 } }).map((cue) => cue.id)).toEqual(['slammerBounce']);
    expect(heard({ type: 'diveRose', enemyId: 1, at: { x: 4, y: 1.5 } }).map((cue) => cue.id)).toEqual(['slammerRise']);
  });

  it('se enfurece una vez, al bajar de un tercio', () => {
    const angry = slammer(SLAMMER.enragedBelow * 0.9);
    expect(slammerRage(slammer(), angry).map((cue) => cue.id)).toEqual(['slammerRage']);
    expect(slammerRage(angry, angry)).toEqual([]);
    expect(slammerRage(null, angry)).toEqual([]);
    expect(slammerRage(slammer(), null)).toEqual([]);
  });

  it('cada pasada por el cielo suena una vez, al empezar', () => {
    const pass = { lane: 1, t: 0.1, index: 0 };
    expect(slammerFlies(null, pass).map((cue) => cue.id)).toEqual(['slammerPass']);
    expect(slammerFlies(pass, { ...pass, t: 0.5 })).toEqual([]);
    expect(slammerFlies(pass, { ...pass, index: 1 })).toHaveLength(1);
    expect(slammerFlies(pass, null)).toEqual([]);
  });

  it('cae vencido con su sonido', () => {
    const boss = slammer();
    const state = { ...match, enemies: [boss] };
    const killed = { type: 'enemyKilled', enemyId: boss.id, kind: 'slammer', at: { x: 7, y: 2.5 } } as unknown as CombatEvent;
    expect(combatCues([killed], state).map((cue) => cue.id)).toEqual(['slammerDefeated']);
  });
});
