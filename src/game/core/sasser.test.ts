import { describe, expect, it } from 'vitest';
import { BOARD, OUTBREAKS, STARTING_BALANCE_FLOOR } from '../config/balance';
import type { EnemyKind } from './combat';
import { createMatch } from './match';
import { belowStartingFloor, isOutbreakOpen, isOutbreakReady, outbreakFromParam, outbreakNumber, outbreakScript, roundCount } from './outbreaks';
import { lastOutbreak, reachedEnd, routeStops } from './route';
import { bossFirstSeenRound, bossRoundIndex, carriedFeatures, newFeaturesAt, roundHaste, roundThreat, stepRound, unlockedAt } from './rounds';
import { troopVariant } from './variants';

/**
 * El brote 10, el de Sasser, en preparacion (T-099; SS-01 a SS-05 cerradas por Carmine el 23 dic 2026): existe y se juega en
 * desarrollo, pero el jugador no lo ve hasta que T-101 traiga al jefe. Las tropas de la ciudad, del nivel 1 al 3, sin reinicios (T-100).
 */
const SASSER = 'sasser' as const;
const HOLE_X = BOARD.columns + 0.75;
const BEFORE = OUTBREAKS.map((outbreak) => outbreak.id).filter((id) => id !== SASSER);
const rounds = outbreakScript(SASSER).rounds;
const LAST = rounds.length - 1;
/** La tabla de `docs/specs/15-brote-10-sasser.md`: tropas, niveles y Bricks de cada ronda. */
const TABLE = [
  { troops: 17, levels: [1], bricks: 0 },
  { troops: 23, levels: [1, 2], bricks: 0 },
  { troops: 27, levels: [1, 2], bricks: 0 },
  { troops: 34, levels: [2], bricks: 1 },
  { troops: 37, levels: [2, 3], bricks: 0 },
  { troops: 40, levels: [2, 3], bricks: 2 },
  { troops: 49, levels: [3], bricks: 3 },
  { troops: 26, levels: [3], bricks: 0 },
] as const;

const count = (round: number, kind?: EnemyKind) => rounds[round].groups.reduce((sum, group) => sum + (kind === undefined || group.kind === kind ? group.lanes.length : 0), 0);
const firstRoundOf = (kind: EnemyKind) => rounds.findIndex((round) => round.groups.some((group) => group.kind === kind));
const levelsOf = (round: number) => Object.keys(rounds[round].levels ?? {}).map(Number);

describe('brote 10 en preparacion (T-099)', () => {
  it('es el decimo de la lista, sin jefe todavia, y se pide en desarrollo con ?brote=10', () => {
    expect(outbreakNumber(SASSER)).toBe(10);
    expect(outbreakScript(SASSER).boss).toBeNull();
    expect(isOutbreakReady(SASSER)).toBe(false);
    expect(outbreakFromParam('10')).toBe(SASSER);
    expect(outbreakFromParam(SASSER)).toBe(SASSER);
  });

  it('en la ruta sale por llegar, detras de Nimda y de la torre apagada (T-097), y el aviso de beta sigue saliendo al vencer a Nimda', () => {
    expect(isOutbreakOpen(SASSER, BEFORE)).toBe(false);
    expect(routeStops(BEFORE).slice(-4)).toEqual([
      { kind: 'outbreak', id: 'nimda', standing: 'defeated', current: false },
      { kind: 'tower', act: 'journey' },
      { kind: 'soon', number: 10 },
      { kind: 'final', act: 'city', towers: 2 },
    ]);
    expect(lastOutbreak()).toBe('nimda');
    expect(reachedEnd(BEFORE)).toBe(true);
  });

  it('empieza con 700 monedas, lo presenta Ada y trae todo lo de los anteriores, sin nada nuevo', () => {
    expect(createMatch(undefined, 0, SASSER).balance).toBe(700);
    expect(STARTING_BALANCE_FLOOR.coins).toBe(700);
    expect(belowStartingFloor()).toEqual([]);
    expect(outbreakScript(SASSER).presenter).toBe('ada');
    expect(unlockedAt(SASSER, 0)).toEqual(unlockedAt('nimda', roundCount('nimda') - 1));
    for (let i = 0; i < roundCount(SASSER); i++) expect(newFeaturesAt(SASSER, i), `ronda ${i + 1}`).toEqual([]);
  });

  it('con el 10 vencido, rejugar los brotes 1 a 9 trae lo mismo que sin el', () => {
    for (const id of BEFORE) expect(carriedFeatures(id, [...BEFORE, SASSER]), id).toEqual(carriedFeatures(id, BEFORE));
  });

  it('al acabar su ultima ronda se gana, como un brote en preparacion', () => {
    const prep = createMatch(5000, LAST, SASSER);
    const attacking = stepRound(prep, prep.round.prepMs, HOLE_X, () => 0).state;
    const empty = { ...attacking, enemies: [], round: { ...attacking.round, released: rounds[LAST].groups.length, waiting: [] } };
    expect(stepRound(empty, 16, HOLE_X, () => 0).events).toContainEqual({ type: 'won' });
  });
});

describe('sus rondas (SS-02)', () => {
  it('son 8, con las cantidades de la spec y un margen de un 10 %', () => {
    expect(rounds).toHaveLength(TABLE.length);
    TABLE.forEach(({ troops }, round) => expect(Math.abs(count(round) - troops), `ronda ${round + 1}: ${count(round)}`).toBeLessThanOrEqual(troops * 0.1));
  });

  it('una tropa nueva por ronda hasta la cuarta: Capper, Lid, Sprayer y el Brick', () => {
    expect((['capper', 'lid', 'sprayer', 'brick'] as const).map(firstRoundOf)).toEqual([0, 1, 2, 3]);
    expect(TABLE.map((_, round) => count(round, 'brick'))).toEqual(TABLE.map(({ bricks }) => bricks));
  });

  it('no sale ninguna otra, y todas van con su color, sin tinte (SS-05)', () => {
    const kinds = new Set(rounds.flatMap((round) => round.groups.map((group) => group.kind)));
    expect([...kinds].sort()).toEqual(['brick', 'capper', 'lid', 'sprayer']);
    for (const kind of kinds) expect(troopVariant(kind, SASSER), kind).toBeNull();
  });

  it('todo llega por la derecha y nada va acelerado', () => {
    rounds.forEach((round, i) => {
      expect(round.doors, `ronda ${i + 1}`).toBeUndefined();
      expect(roundHaste(SASSER, i), `ronda ${i + 1}`).toBe(1);
      expect(round.groups.every((group) => group.via === undefined && group.haste === undefined)).toBe(true);
    });
  });

  it('los grupos van en orden y sin repetir carril', () => {
    for (const { groups } of rounds) {
      expect(groups.map((group) => group.atMs)).toEqual(groups.map((group) => group.atMs).sort((a, b) => a - b));
      for (const group of groups) expect(new Set(group.lanes).size).toBe(group.lanes.length);
    }
  });

  it('cada ronda aprieta mas que la anterior, hasta la del jefe', () => {
    for (let i = 1; i < LAST; i++) expect(roundThreat(SASSER, i), `ronda ${i + 1}`).toBeGreaterThan(roundThreat(SASSER, i - 1));
  });

  it('Sasser se asoma en la 5, la 6 y la 7, aunque su combate no este todavia', () => {
    expect(bossFirstSeenRound(SASSER)).toBe(4);
    expect(bossRoundIndex(SASSER)).toBeNull();
    expect(rounds.map((round) => round.bossPreparing ?? false)).toEqual([false, false, false, false, true, true, true, false]);
  });
});

describe('sus niveles (SS-03)', () => {
  it('del 1 al 3, los de la tabla de la spec', () => {
    TABLE.forEach(({ levels }, round) => expect(levelsOf(round), `ronda ${round + 1}`).toEqual(levels));
  });

  it('el Brick, cuatro por encima de la tropa de mas nivel de su ronda: 6 en la 4 y 7 en la 6 y la 7', () => {
    const bricks = rounds.flatMap((round, i) => round.groups.filter((group) => group.kind === 'brick').map((group) => [i + 1, group.level, Math.max(...levelsOf(i)) + 4]));
    expect(bricks).toEqual([[4, 6, 6], [6, 7, 7], [7, 7, 7], [7, 7, 7]]);
  });

  it('solo los Lid de la ultima ronda, la escolta, llevan el 4; las demas, el de su ronda', () => {
    rounds.forEach((round, i) => {
      for (const group of round.groups) if (group.kind !== 'brick') expect(group.level, `ronda ${i + 1}, ${group.kind}`).toBe(i === LAST && group.kind === 'lid' ? 4 : undefined);
    });
    expect(count(LAST, 'lid')).toBeGreaterThan(0);
  });
});
