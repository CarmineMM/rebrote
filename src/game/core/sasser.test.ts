import { describe, expect, it } from 'vitest';
import { BOARD, OUTBREAKS, STARTING_BALANCE_FLOOR } from '../config/balance';
import type { EnemyKind } from './combat';
import { createMatch } from './match';
import { belowStartingFloor, isOutbreakOpen, isOutbreakReady, outbreakFromParam, outbreakNumber, outbreakScript, roundCount } from './outbreaks';
import { lastOutbreak, reachedEnd, routeStops } from './route';
import { dueReinforcements } from './reinforcements';
import { bossFirstSeenRound, bossRoundIndex, roundHaste, roundThreat, stepRound } from './rounds';
import { carriedFeatures, newFeaturesAt, unlockedAt } from './unlocks';
import { troopVariant } from './variants';

/**
 * El brote 10, el de Sasser, el Reinicio (T-099, con SS-01 a SS-05 cerradas por Carmine el 23 dic 2026; T-101, con su jefe): el primero de
 * la ciudad, abierto en la ruta tras Nimda. Las tropas de la ciudad, del nivel 1 al 3. Los reinicios, en `reboot.test.ts`; su pelea, en
 * `rebootFight.test.ts`.
 */
const SASSER = 'sasser' as const;
const HOLE_X = BOARD.columns + 0.75;
const BEFORE = OUTBREAKS.map((outbreak) => outbreak.id).slice(0, OUTBREAKS.findIndex((outbreak) => outbreak.id === SASSER));
const rounds = outbreakScript(SASSER).rounds;
const LAST = rounds.length - 1;
/** La tabla de `docs/specs/15-brote-10-sasser.md`: tropas (sin contar a Sasser), niveles y Bricks de cada ronda. De la ultima, la escolta: los refuerzos van aparte. */
const TABLE = [
  { troops: 17, levels: [1], bricks: 0 },
  { troops: 23, levels: [1, 2], bricks: 0 },
  { troops: 27, levels: [1, 2], bricks: 0 },
  { troops: 34, levels: [2], bricks: 1 },
  { troops: 37, levels: [2, 3], bricks: 0 },
  { troops: 40, levels: [2, 3], bricks: 2 },
  { troops: 49, levels: [3], bricks: 3 },
  { troops: 8, levels: [3], bricks: 0 },
] as const;

const count = (round: number, kind?: EnemyKind) => rounds[round].groups.reduce((sum, group) => sum + ((kind === undefined ? group.kind !== SASSER : group.kind === kind) ? group.lanes.length : 0), 0);
const firstRoundOf = (kind: EnemyKind) => rounds.findIndex((round) => round.groups.some((group) => group.kind === kind));
const levelsOf = (round: number) => Object.keys(rounds[round].levels ?? {}).map(Number);

describe('brote 10 con su jefe (T-099 y T-101)', () => {
  it('es el decimo de la lista, con Sasser de jefe, y se pide en desarrollo con ?brote=10', () => {
    expect(outbreakNumber(SASSER)).toBe(10);
    expect(outbreakScript(SASSER).boss).toBe(SASSER);
    expect(isOutbreakReady(SASSER)).toBe(true);
    expect(outbreakFromParam('10')).toBe(SASSER);
    expect(outbreakFromParam(SASSER)).toBe(SASSER);
  });

  it('se abre en la ruta al vencer a Nimda, tras la torre apagada (T-097), y no antes; detras viene el de Blaster (T-110)', () => {
    expect(isOutbreakOpen(SASSER, BEFORE.filter((id) => id !== 'nimda'))).toBe(false);
    expect(isOutbreakOpen(SASSER, BEFORE)).toBe(true);
    expect(routeStops(BEFORE).slice(-5)).toEqual([
      { kind: 'outbreak', id: 'nimda', standing: 'defeated', current: false },
      { kind: 'tower', act: 'journey' },
      { kind: 'outbreak', id: SASSER, standing: 'open', current: true },
      { kind: 'outbreak', id: 'blaster', standing: 'locked', current: false },
      { kind: 'final', act: 'city', towers: 2 },
    ]);
    expect(routeStops([...BEFORE, SASSER]).slice(-4)).toEqual([
      { kind: 'outbreak', id: SASSER, standing: 'defeated', current: false },
      { kind: 'outbreak', id: 'blaster', standing: 'open', current: true },
      { kind: 'outbreak', id: 'slammer', standing: 'locked', current: false },
      { kind: 'final', act: 'city', towers: 2 },
    ]);
    expect(lastOutbreak()).toBe('slammer');
    expect(reachedEnd([...BEFORE, SASSER])).toBe(false);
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

  it('su ultima ronda se gana sin el jefe en el tablero, aunque falten refuerzos', () => {
    const prep = createMatch(5000, LAST, SASSER);
    const attacking = stepRound(prep, prep.round.prepMs, HOLE_X, () => 0).state;
    const empty = { ...attacking, enemies: [], round: { ...attacking.round, released: rounds[LAST].groups.findIndex((group) => group.kind === SASSER) + 1, waiting: [] } };
    expect(stepRound(empty, 16, HOLE_X, () => 0).events).toContainEqual({ type: 'won' });
  });
});

describe('sus rondas (SS-02)', () => {
  it('son 8, con las cantidades de la spec y un margen de un 10 %', () => {
    expect(rounds).toHaveLength(TABLE.length);
    TABLE.forEach(({ troops }, round) => expect(Math.abs(count(round) - troops), `ronda ${round + 1}: ${count(round)}`).toBeLessThanOrEqual(troops * 0.1));
  });

  it('en la final, los refuerzos no paran y a los 62 s ya salio el doble que antes: 52 en vez de 26 (0.44.6)', () => {
    const loop = rounds[LAST].reinforcements!;
    const boss = rounds[LAST].groups.find((group) => group.kind === SASSER)!;
    expect(loop.fromMs).toBeGreaterThan(boss.atMs);
    expect(loop.groups.every((group) => group.atMs < loop.everyMs)).toBe(true);
    const troops = dueReinforcements(loop, 0, 62_000 - 1).reduce((sum, group) => sum + group.lanes.length, 0);
    expect(count(LAST) + troops).toBe(52);
    expect(rounds.slice(0, LAST).every((round) => round.reinforcements === undefined)).toBe(true);
  });

  it('una tropa nueva por ronda hasta la cuarta: Capper, Lid, Sprayer y el Brick', () => {
    expect((['capper', 'lid', 'sprayer', 'brick'] as const).map(firstRoundOf)).toEqual([0, 1, 2, 3]);
    expect(TABLE.map((_, round) => count(round, 'brick'))).toEqual(TABLE.map(({ bricks }) => bricks));
  });

  it('no sale ninguna otra, y todas van con su color, sin tinte (SS-05)', () => {
    const kinds = new Set(rounds.flatMap((round) => round.groups.map((group) => group.kind)).filter((kind) => kind !== SASSER));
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

  it('Sasser se asoma en la 5, la 6 y la 7, y pelea en la 8', () => {
    expect(bossFirstSeenRound(SASSER)).toBe(4);
    expect(bossRoundIndex(SASSER)).toBe(LAST);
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

  it('solo los Lid de la ultima ronda, los de la escolta y los refuerzos, llevan el 4; las demas, el de su ronda', () => {
    rounds.forEach((round, i) => {
      for (const group of [...round.groups, ...(round.reinforcements?.groups ?? [])]) if (group.kind !== 'brick') expect(group.level, `ronda ${i + 1}, ${group.kind}`).toBe(i === LAST && group.kind === 'lid' ? 4 : undefined);
    });
    expect(count(LAST, 'lid')).toBeGreaterThan(0);
  });
});
