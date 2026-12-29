import { describe, expect, it } from 'vitest';
import { BOARD, CROWD, OUTBREAKS } from '../config/balance';
import type { Enemy } from './combat';
import { createMatch, type MatchState } from './match';
import { dueReinforcements, type Reinforcements } from './reinforcements';
import { startAttack, stepRound } from './rounds';

/** Refuerzos que no paran mientras el jefe siga en pie (0.44.6): los de Sasser. */
const LOOP: Reinforcements = {
  fromMs: 10_000,
  everyMs: 5_000,
  groups: [
    { atMs: 0, kind: 'capper', lanes: [0, 4] },
    { atMs: 3_000, kind: 'lid', lanes: [2] },
  ],
};
const kinds = (from: number, to: number) => dueReinforcements(LOOP, from, to).map((group) => group.kind);

const HOLE_X = BOARD.columns + 0.75;
const LAST = OUTBREAKS.find((outbreak) => outbreak.id === 'sasser')!.rounds.length - 1;

/** Avanza el ataque de la ronda final hasta `untilMs`. `keep` arregla el tablero tras cada paso. */
function play(untilMs: number, keep: (state: MatchState) => MatchState = (state) => state) {
  let state = startAttack(createMatch(1000, LAST, 'sasser'));
  const spawned: Enemy[] = [];
  while (state.round.phase !== 'won' && state.round.elapsedMs < untilMs) {
    const step = stepRound(state, 100, HOLE_X, () => 0.5);
    spawned.push(...step.spawned);
    state = keep(step.state);
  }
  return { state, spawned };
}
const onlyBoss = (state: MatchState): MatchState => ({ ...state, enemies: state.enemies.filter((enemy) => enemy.kind === 'sasser') });

describe('dueReinforcements', () => {
  it('nada antes de su hora, y cada oleada una sola vez, justo a la suya', () => {
    expect(kinds(-1, 9_999)).toEqual([]);
    expect(kinds(9_999, 10_000)).toEqual(['capper']);
    expect(kinds(10_000, 12_999)).toEqual([]);
    expect(kinds(12_999, 13_000)).toEqual(['lid']);
  });

  it('vuelve a empezar, y un paso largo no se salta ninguna', () => {
    expect(kinds(13_000, 15_000)).toEqual(['capper']);
    expect(kinds(0, 23_000)).toEqual(['capper', 'lid', 'capper', 'lid', 'capper', 'lid']);
  });

  it('da lo mismo a pasos cortos que de una vez', () => {
    const short: string[] = [];
    for (let ms = 0; ms < 60_000; ms += 16) short.push(...kinds(ms, Math.min(60_000, ms + 16)));
    expect(short).toEqual(kinds(0, 60_000));
  });
});

describe('los refuerzos de Sasser', () => {
  it('siguen saliendo mientras el este en pie, por mucho que dure', () => {
    const after = (ms: number) => play(ms, onlyBoss).spawned.length;
    expect(after(180_000)).toBeGreaterThan(after(120_000));
    expect(after(120_000)).toBeGreaterThan(after(62_000));
  });

  it('dejan de salir en cuanto cae, y la partida se gana al caer la ultima tropa', () => {
    const { state } = play(40_000, onlyBoss);
    const capper = { ...state.enemies[0], id: 9_999, kind: 'capper' as const };
    let next = stepRound({ ...state, enemies: [capper] }, 30_000, HOLE_X, () => 0.5);
    expect(next.spawned).toEqual([]);
    expect(next.state.round.phase).toBe('attack');
    next = stepRound({ ...next.state, enemies: [] }, 100, HOLE_X, () => 0.5);
    expect(next.state.round.phase).toBe('won');
  });

  it('el que no cabe no sale ni espera fuera', () => {
    const { state } = play(120_000);
    expect(state.enemies.length).toBeLessThanOrEqual(CROWD.max);
    expect(state.round.waiting).toEqual([]);
  });
});
