/**
 * Lo que suena con Nimda, el de las Mil Puertas (T-094): llama, se asoma, cambia de puerta, la pierde y sale a pie (`roundCues`), y su caida
 * (`combatCues`). Con las reglas de verdad (`stepRound`), que en una vuelta entera suene lo que toca y nada de mas.
 */
import { describe, expect, it } from 'vitest';
import { BOARD, NIMDA } from '../config/balance';
import { spawnEnemy, type CombatEvent } from '../core/combat';
import { doorCloseHp, enterByDoors } from '../core/doorFight';
import type { Door } from '../core/doors';
import { createMatch, type MatchState } from '../core/match';
import { outbreakScript, roundCount } from '../core/outbreaks';
import { stepRound, type RoundEvent } from '../core/rounds';
import { combatCues, roundCues, type SfxCue } from './cues';
import { panAt } from './voices';

const ids = (cues: readonly SfxCue[]) => cues.map((cue) => cue.id);
const ROUNDS = roundCount('nimda');
const SCRIPT = outbreakScript('nimda').rounds[ROUNDS - 1];
const cell = { lane: 1, col: 5 };
const pan = panAt(cell.col + 0.5, BOARD.columns);

/** La pelea recien empezada, sin nadie mas: el guion ya salio entero y sus cinco puertas estan abiertas. */
function fight(): MatchState {
  const state = createMatch(5000, ROUNDS - 1, 'nimda', false, []);
  const doors: Door[] = Array.from({ length: BOARD.lanes }, (_, lane) => ({ lane, col: NIMDA.columns[0], stage: 'marked' }));
  return enterByDoors({ ...state, round: { ...state.round, phase: 'attack', elapsedMs: 30_000, released: SCRIPT.groups.length, doors } }, () => 0);
}

/** Lo que suena de el en `ms`, sin contar las tropas que sueltan sus puertas. */
function hear(from: MatchState, ms: number): { state: MatchState; heard: string[] } {
  let state = from;
  const heard: string[] = [];
  for (let t = 0; t < ms; t += 50) {
    const step = stepRound(state, 50, BOARD.columns, () => 0);
    heard.push(...ids(roundCues(step.events, ROUNDS, state)).filter((id) => id !== 'doorUse'));
    state = step.state;
  }
  return { state, heard };
}

describe('Nimda suena (T-094)', () => {
  it('cada momento de su pelea, desde su puerta', () => {
    const cue = (event: RoundEvent) => roundCues([event], ROUNDS);
    expect(cue({ type: 'doorKnocked', cell })).toEqual([{ id: 'nimdaKnock', pan }]);
    expect(cue({ type: 'bossPeeked', cell })).toEqual([{ id: 'nimdaPeek', pan }]);
    expect(cue({ type: 'bossSlipped', cell })).toEqual([{ id: 'nimdaSlip', pan }]);
    expect(cue({ type: 'doorSlammed', cell, left: 3 })).toEqual([{ id: 'nimdaSlam', pan }]);
    expect(cue({ type: 'bossAfoot', cell })).toEqual([{ id: 'nimdaAfoot', pan }]);
  });

  it('las puertas que se mueven al perder una no suenan aparte: suena el portazo', () => {
    const events: RoundEvent[] = [{ type: 'doorSlammed', cell, left: 4 }, { type: 'doorsMoved', cells: [cell] }];
    expect(ids(roundCues(events, ROUNDS))).toEqual(['nimdaSlam']);
  });

  it('si aguanta, llama, se asoma y se va, una vez de cada', () => {
    expect(hear(fight(), NIMDA.awayMs + NIMDA.peekMs).heard).toEqual(['nimdaKnock', 'nimdaPeek', 'nimdaSlip']);
  });

  it('si se le quita lo de la puerta, el portazo; y tras la ultima, sale a pie', () => {
    const peeking = hear(fight(), NIMDA.awayMs + NIMDA.slamMs).state;
    const weaken = (state: MatchState, closed: number): MatchState => ({
      ...state,
      enemies: state.enemies.map((enemy) => (enemy.doorFight ? { ...enemy, hp: doorCloseHp(enemy, closed + 1), doorFight: { ...enemy.doorFight, closed } } : enemy)),
    });
    expect(hear(weaken(peeking, 0), 50).heard).toEqual(['nimdaSlam']);
    const last = weaken(peeking, BOARD.lanes - 1);
    const lane = last.enemies.find((enemy) => enemy.doorFight)?.lane;
    const doors = last.round.doors.map((door): Door => (door.lane === lane ? door : { ...door, stage: 'shut' }));
    expect(hear({ ...last, round: { ...last.round, doors } }, 50).heard).toEqual(['nimdaSlam', 'nimdaAfoot']);
  });

  it('al caer suena su derrota, y no la de una tropa', () => {
    const state = spawnEnemy(createMatch(5000, ROUNDS - 1, 'nimda', false, []), 'nimda', 2, 4);
    const killed: CombatEvent = { type: 'enemyKilled', enemyId: state.enemies[0].id, kind: 'nimda', clone: false, at: { x: 4, y: 2.5 } };
    expect(combatCues([killed], state)).toEqual([{ id: 'nimdaDefeated', pan: panAt(4, BOARD.columns) }]);
  });
});
