/** Lo que suena con la pelea de Sasser (T-101): enciende las luces, se lo cancelan, se enfurece y cae. Con las reglas de verdad (`stepRound`). */
import { describe, expect, it } from 'vitest';
import { BOARD, SASSER } from '../config/balance';
import { enemyMaxHp, spawnEnemy } from '../core/combat';
import { createMatch, type MatchState } from '../core/match';
import { outbreakScript, roundCount } from '../core/outbreaks';
import { newRebootFight } from '../core/rebootFight';
import { stepRound } from '../core/rounds';
import { combatCues, rebootRage, rebootTicks, roundCues } from './cues';
import { panAt } from './voices';

const LAST = roundCount('sasser') - 1;
const X = 6;
const PAN = panAt(X, BOARD.columns);

/** La pelea con el guion ya entero en el tablero y Sasser a punto de contar. */
function aboutToCount(): MatchState {
  const base = createMatch(0, LAST, 'sasser');
  const released = outbreakScript('sasser').rounds[LAST].groups.length;
  const state = { ...base, round: { ...base.round, phase: 'attack' as const, elapsedMs: 200_000, released, rebootFight: { ...newRebootFight(), ms: 10 } } };
  return spawnEnemy(state, 'sasser', 2, X);
}

describe('sonidos de la pelea de Sasser', () => {
  it('al pararse a contar enciende sus luces, desde donde esta', () => {
    const before = aboutToCount();
    const { events } = stepRound(before, 20, BOARD.columns);
    expect(roundCues(events, LAST + 1, before)).toEqual([{ id: 'sasserCount', pan: PAN }]);
  });

  it('en las rondas de antes, donde solo se asoma, la cuenta suena con sus tics y nada mas', () => {
    const base = createMatch(0, 4, 'sasser');
    expect(roundCues([{ type: 'rebootStarted' }], LAST + 1, base)).toEqual([]);
  });

  it('cancelarle la cuenta suena una vez, sin apagon ni nadie que se levante', () => {
    const counting = stepRound(aboutToCount(), 20, BOARD.columns).state;
    const beaten = { ...counting, enemies: counting.enemies.map((enemy) => ({ ...enemy, hp: enemy.hp - SASSER.cancel.hp })) };
    const { state, events } = stepRound(beaten, 20, BOARD.columns);
    expect(roundCues(events, LAST + 1, beaten)).toEqual([{ id: 'sasserCancel', pan: PAN }]);
    expect(rebootTicks(beaten.round.reboot, state.round.reboot, X)).toEqual([]);
  });

  it('los tics de su pelea salen de donde esta', () => {
    const counting = stepRound(aboutToCount(), 20, BOARD.columns).state;
    expect(rebootTicks(null, counting.round.reboot, X)).toEqual([{ id: 'rebootTick', pan: PAN }]);
  });

  it('se enfurece una vez, al bajar de un tercio de su vida; al cargar una partida, no', () => {
    const [boss] = aboutToCount().enemies;
    const angry = { ...boss, hp: enemyMaxHp('sasser') * SASSER.enragedBelow - 1 };
    expect(rebootRage(boss, angry)).toEqual([{ id: 'sasserRage', pan: PAN }]);
    expect(rebootRage(angry, angry)).toEqual([]);
    expect(rebootRage(null, angry)).toEqual([]);
    expect(rebootRage(angry, null)).toEqual([]);
  });

  it('al caer, su sonido y no el de una tropa', () => {
    const state = aboutToCount();
    const at = { x: X, lane: 2 };
    const cues = combatCues([{ type: 'enemyKilled', enemyId: state.enemies[0].id, kind: 'sasser', at } as never], state);
    expect(cues.map((cue) => cue.id)).toEqual(['sasserDefeated']);
  });
});
