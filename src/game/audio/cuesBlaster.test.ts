/** Lo que suena con la pelea de Blaster (T-110): brilla, apunta, dispara, duerme o rompe, se enfurece y cae. Con las reglas de verdad (`stepRound`). */
import { describe, expect, it } from 'vitest';
import { BLASTER, BOARD } from '../config/balance';
import { enemyMaxHp, type Enemy } from '../core/combat';
import { createMatch, createPlant, createWall, type MatchState } from '../core/match';
import { roundCount } from '../core/outbreaks';
import { enterRoof } from '../core/roofFight';
import { stepRound, type RoundEvent } from '../core/rounds';
import { roofRage } from './cuesBlaster';
import { combatCues, roundCues } from './cues';
import { panAt } from './voices';

const LAST = roundCount('blaster') - 1;
const RIGHT = panAt(BOARD.columns, BOARD.columns);
const HOLE_X = BOARD.columns + 0.75;
const TARGET = { lane: 1, col: 1 };

/** La pelea, con el guion ya entero en el tablero, una disparadora y, delante, lo que diga `shield`. */
function fight(shield: 'wall' | null = null): MatchState {
  const base = createMatch(0, LAST, 'blaster');
  const plants = base.plants.map((lane) => [...lane]);
  plants[TARGET.lane][TARGET.col] = createPlant();
  if (shield) plants[TARGET.lane][4] = createWall();
  const state: MatchState = { ...base, plants, round: { ...base.round, phase: 'attack', prepMs: 0, released: 99 } };
  return enterRoof(state);
}

/** Lo que suena en `ms`, paso a paso, sin lo de las tropas. */
function hear(start: MatchState, ms: number): string[] {
  let state = start;
  const heard: string[] = [];
  for (let left = ms; left > 0; left -= 50) {
    const before = state;
    const step = stepRound(state, 50, HOLE_X, () => 0);
    state = step.state;
    heard.push(...roundCues(step.events, LAST + 1, before).map((cue) => cue.id));
  }
  return heard;
}

const TURN = BLASTER.hiddenMs + BLASTER.aimMs + BLASTER.spentMs;

describe('sonidos de la pelea de Blaster', () => {
  it('en un turno: brilla el catalejo, apunta, dispara y lo que acierta se duerme', () => {
    expect(hear(fight(), TURN)).toEqual(['blasterGlint', 'blasterAim', 'blasterShot', 'blasterNap']);
  });

  it('un muro que lo para se rompe, y nadie se duerme', () => {
    expect(hear(fight('wall'), TURN)).toEqual(['blasterGlint', 'blasterAim', 'blasterShot', 'wallBreak']);
  });

  it('un bloque de hielo suena a hielo, y si falla solo suena el disparo', () => {
    const cell = { lane: 0, col: 2 };
    const event = (hit: 'broken' | 'missed'): RoundEvent => ({ type: 'roofFired', lane: 0, shots: [{ target: cell, cell, hit }], squads: [] });
    const before = createMatch(0, LAST, 'blaster');
    const plants = before.plants.map((lane) => [...lane]);
    plants[0][2] = { kind: 'ice' } as never;
    expect(roundCues([event('broken')], LAST + 1, { ...before, plants }).map((cue) => cue.id)).toEqual(['blasterShot', 'iceBreak']);
    expect(roundCues([event('missed')], LAST + 1, before)).toEqual([{ id: 'blasterShot', pan: RIGHT }]);
  });

  it('se enfurece una sola vez, al pasar de su umbral', () => {
    const boss = fight().enemies[0];
    const angry: Enemy = { ...boss, hp: enemyMaxHp('blaster') * BLASTER.enragedBelow - 1 };
    expect(roofRage(boss, angry)).toEqual([{ id: 'blasterRage', pan: RIGHT }]);
    expect(roofRage(angry, angry)).toEqual([]);
    expect(roofRage(null, angry)).toEqual([]);
    expect(roofRage(angry, null)).toEqual([]);
  });

  it('su caida tiene su propio sonido', () => {
    const state = fight();
    const cues = combatCues([{ type: 'enemyKilled', enemyId: state.enemies[0].id, kind: 'blaster', at: { x: BLASTER.x, y: 2.5 } } as never], state);
    expect(cues.map((cue) => cue.id)).toEqual(['blasterDefeated']);
  });
});
