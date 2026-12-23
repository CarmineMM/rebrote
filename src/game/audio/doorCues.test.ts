import { describe, expect, it } from 'vitest';
import { BOARD } from '../config/balance';
import type { Door } from '../core/doors';
import { createMatch, type MatchState } from '../core/match';
import { relocatePlant } from '../core/powers';
import { stepRound, type RoundEvent } from '../core/rounds';
import { doorSlams, roundCues } from './cues';
import { panAt } from './voices';

/** Lo que suena con las puertas en el cesped (T-093). Aparte de `cues.test.ts`, que ya es largo. */

const HOLE_X = BOARD.columns + 0.75;
const pan = (col: number) => panAt(col + 0.5, BOARD.columns);
const marked = stepRound(createMatch(5000, 1, 'nimda', false, [{ id: 'relocate', level: 1 }]), 16, HOLE_X, () => 0);
const col = marked.state.round.doors[0].col;

describe('las puertas en el cesped (T-093)', () => {
  it('cada una que se marca da sus dos toques, desde su columna', () => {
    const cue = { id: 'doorMark', pan: pan(col) };
    expect(roundCues(marked.events, 8)).toEqual([cue, cue]);
  });

  it('se levantan con la llamada del ataque, sin sonido propio; despues se abren y sale gente', () => {
    const cells = [{ lane: 0, col }];
    expect(roundCues([{ type: 'attackStarted', index: 1 }, { type: 'doorsRaised', cells }], 8).map((cue) => cue.id)).toEqual(['attackStarted']);
    const events: RoundEvent[] = [{ type: 'doorsOpened', cells }, { type: 'doorUsed', cell: cells[0], enemyId: 1 }];
    expect(roundCues(events, 8)).toEqual([{ id: 'doorOpen', pan: pan(col) }, { id: 'doorUse', pan: pan(col) }]);
  });

  it('al acabar la ronda, el portazo de las que seguian abiertas, y nada mas al irse del estado', () => {
    expect(roundCues([{ type: 'doorsClosed', cells: [{ lane: 2, col: 4 }] }], 8)).toEqual([{ id: 'doorClose', pan: pan(4) }]);
    const open: Door[] = [{ lane: 2, col: 4, stage: 'open' }];
    expect(doorSlams(open, [])).toEqual([]);
    expect(doorSlams(open, [{ lane: 2, col: 5, stage: 'marked' }])).toEqual([]);
  });

  it('recolocar una planta encima da un portazo, una vez', () => {
    const attack = stepRound(marked.state, marked.state.round.prepMs, HOLE_X, () => 0).state;
    const plants = attack.plants.map((row, lane) => row.map((sown, c) => (lane === 4 && c === 0 ? { kind: 'shooter' as const, shooter: { cannons: 1 as const, element: null, level: 1 }, hp: 100, reloadMs: 0, spent: 0 } : sown)));
    const before: MatchState = { ...attack, plants };
    const after = relocatePlant(before, { lane: 4, col: 0 }, { lane: 0, col });
    expect(doorSlams(before.round.doors, after.round.doors)).toEqual([{ id: 'doorClose', pan: pan(col) }]);
    expect(doorSlams(after.round.doors, after.round.doors)).toEqual([]);
  });
});
