import { describe, expect, it } from 'vitest';
import { BOARD, OUTBREAKS } from '../config/balance';
import { createShooter } from './plants';
import { stepCombat, type EnemyKind } from './combat';
import { coveredIds } from './cover';
import { createMatch, type MatchState } from './match';
import { belowStartingFloor, isOutbreakOpen, isOutbreakReady, outbreakFromParam, outbreakNumber, outbreakScript, roundCount } from './outbreaks';
import { lastOutbreak, reachedEnd, routeStops } from './route';
import { bossFirstSeenRound, roundHaste, roundThreat, stepRound } from './rounds';
import { carriedFeatures, newFeaturesAt, unlockedAt } from './unlocks';
import { troopVariant } from './variants';

/**
 * El brote 11, el de Blaster: su guion (T-109, con BL-01 a BL-04 cerradas por Carmine el 26 dic 2026) y su sitio en la ruta, con su jefe
 * desde T-110 (su pelea, en `roofFight.test.ts`). Las tropas de la ciudad, con Spotter, del nivel 1 al 4, y la escolta en el 5.
 */
const BLASTER = 'blaster' as const;
const HOLE_X = BOARD.columns + 0.75;
const BEFORE = OUTBREAKS.map((outbreak) => outbreak.id).slice(0, OUTBREAKS.findIndex((outbreak) => outbreak.id === BLASTER));
const rounds = outbreakScript(BLASTER).rounds;
const LAST = rounds.length - 1;
const KINDS = ['capper', 'lid', 'sprayer', 'spotter', 'brick'] as const;
/** La tabla de `docs/specs/16-brote-11-blaster.md`: cuantas salen de cada una, en el orden de `KINDS`, y los niveles de la ronda. */
const TABLE = [
  { troops: [17, 3, 3, 0, 0], levels: [1] },
  { troops: [17, 3, 0, 5, 0], levels: [1, 2] },
  { troops: [18, 3, 4, 5, 0], levels: [1, 2] },
  { troops: [19, 3, 3, 4, 1], levels: [2] },
  { troops: [20, 4, 5, 5, 0], levels: [3] },
  { troops: [21, 4, 3, 5, 1], levels: [3, 4] },
  { troops: [21, 4, 2, 6, 2], levels: [3, 4] },
  { troops: [5, 3, 0, 2, 7], levels: [3, 4] },
] as const;

const count = (round: number, kind: EnemyKind) => rounds[round].groups.reduce((sum, group) => sum + (group.kind === kind ? group.lanes.length : 0), 0);
const levelsOf = (round: number) => Object.keys(rounds[round].levels ?? {}).map(Number);

describe('brote 11 con su jefe (T-109 y T-110)', () => {
  it('es el undecimo de la lista, con Blaster de jefe, y se pide en desarrollo con ?brote=11', () => {
    expect(outbreakNumber(BLASTER)).toBe(11);
    expect(outbreakScript(BLASTER).boss).toBe(BLASTER);
    expect(isOutbreakReady(BLASTER)).toBe(true);
    expect([outbreakFromParam('11'), outbreakFromParam(BLASTER)]).toEqual([BLASTER, BLASTER]);
  });

  it('se abre en la ruta al vencer a Sasser, y no antes; desde T-123 el aviso de beta ya no sale tras vencerlo a el', () => {
    expect(isOutbreakOpen(BLASTER, BEFORE.filter((id) => id !== 'sasser'))).toBe(false);
    expect(isOutbreakOpen(BLASTER, BEFORE)).toBe(true);
    expect(routeStops(BEFORE).slice(-4)).toEqual([
      { kind: 'outbreak', id: 'sasser', standing: 'defeated', current: false },
      { kind: 'outbreak', id: BLASTER, standing: 'open', current: true },
      { kind: 'outbreak', id: 'slammer', standing: 'locked', current: false },
      { kind: 'final', act: 'city', towers: 2 },
    ]);
    expect(lastOutbreak()).toBe('slammer');
    expect([reachedEnd(BEFORE), reachedEnd([...BEFORE, BLASTER])]).toEqual([false, false]);
  });

  it('empieza con 700 monedas, lo presenta Ada y trae todo lo de los anteriores, sin nada nuevo', () => {
    expect(createMatch(undefined, 0, BLASTER).balance).toBe(700);
    expect(belowStartingFloor()).toEqual([]);
    expect(outbreakScript(BLASTER).presenter).toBe('ada');
    expect(unlockedAt(BLASTER, 0)).toEqual(unlockedAt('sasser', roundCount('sasser') - 1));
    for (let i = 0; i < roundCount(BLASTER); i++) expect(newFeaturesAt(BLASTER, i), `ronda ${i + 1}`).toEqual([]);
  });

  it('rejugar los brotes 1 a 10 trae lo mismo con el y sin el', () => {
    for (const id of BEFORE) expect(carriedFeatures(id, [...BEFORE, BLASTER]), id).toEqual(carriedFeatures(id, BEFORE));
  });

  it('la ultima ronda no se gana solo con la escolta: falta el, que sale detras', () => {
    const prep = createMatch(5000, LAST, BLASTER);
    const attacking = stepRound(prep, prep.round.prepMs, HOLE_X, () => 0).state;
    const empty = (released: number): MatchState => ({ ...attacking, enemies: [], round: { ...attacking.round, elapsedMs: 5_000, released, waiting: [] } });
    expect(stepRound(empty(1), 16, HOLE_X, () => 0).events).not.toContainEqual({ type: 'won' });
    const escort = rounds[LAST].groups.findIndex((group) => group.kind === BLASTER);
    expect(escort).toBeGreaterThan(0);
    expect(stepRound(empty(escort), 16, HOLE_X, () => 0).events).not.toContainEqual({ type: 'won' });
    expect(stepRound(empty(rounds[LAST].groups.length), 16, HOLE_X, () => 0).events).toContainEqual({ type: 'won' });
  });
});

describe('sus rondas (BL-03)', () => {
  it('son 8, con las tropas de la spec y un margen de un 10 %, y ninguna mas', () => {
    expect(rounds).toHaveLength(TABLE.length);
    TABLE.forEach(({ troops }, round) =>
      KINDS.forEach((kind, i) => expect(Math.abs(count(round, kind) - troops[i]), `ronda ${round + 1}, ${kind}: ${count(round, kind)}`).toBeLessThanOrEqual(troops[i] * 0.1)),
    );
    const kinds = new Set(rounds.flatMap((round) => round.groups.map((group) => group.kind)).filter((kind) => kind !== BLASTER));
    expect([...kinds].sort()).toEqual([...KINDS].sort());
    for (const kind of kinds) expect(troopVariant(kind, BLASTER), kind).toBeNull();
  });

  it('Spotter sale por primera vez en la ronda 2, uno solo y por el centro', () => {
    const first = rounds.flatMap((round, i) => round.groups.filter((group) => group.kind === 'spotter').map((group) => ({ round: i + 1, lanes: group.lanes })))[0];
    expect(first).toEqual({ round: 2, lanes: [2] });
  });

  it('en la ronda 4, un Spotter llega a cubierto detras del Brick, tambien con el carril sembrado', () => {
    for (const planted of [false, true]) {
      const start = createMatch(5000, 3, BLASTER);
      const plants = start.plants.map((lane) => lane.map((sown, col) => (planted && col === 0 ? { kind: 'shooter' as const, shooter: createShooter(), hp: 1e6, cooldownMs: 1e9 } : sown)));
      let state: MatchState = stepRound({ ...start, plants } as MatchState, start.round.prepMs, HOLE_X, () => 0).state;
      let covered = false;
      for (let ms = 0; ms < 20_000 && !covered; ms += 50) {
        state = stepCombat(stepRound(state, 50, HOLE_X, () => 0).state, 50).state;
        const hidden = coveredIds(state.enemies);
        covered = state.enemies.some((enemy) => enemy.kind === 'spotter' && hidden.has(enemy.id));
      }
      expect(covered, planted ? 'con una planta' : 'vacio').toBe(true);
    }
  });

  it('todo llega por la derecha, en orden, sin repetir carril y sin acelerar', () => {
    rounds.forEach((round, i) => {
      expect([round.doors, round.reboots, roundHaste(BLASTER, i)], `ronda ${i + 1}`).toEqual([undefined, undefined, 1]);
      expect(round.groups.map((group) => group.atMs)).toEqual(round.groups.map((group) => group.atMs).sort((a, b) => a - b));
      for (const group of round.groups) {
        expect([group.via, group.haste]).toEqual([undefined, undefined]);
        expect(new Set(group.lanes).size).toBe(group.lanes.length);
      }
    });
  });

  it('cada ronda aprieta mas que la anterior, hasta la de la escolta', () => {
    for (let i = 1; i < LAST; i++) expect(roundThreat(BLASTER, i), `ronda ${i + 1}`).toBeGreaterThan(roundThreat(BLASTER, i - 1));
  });

  it('Blaster se prepara en la 5, la 6 y la 7: en la 5 Boxer cuenta quien fue', () => {
    expect(bossFirstSeenRound(BLASTER)).toBe(4);
    expect(rounds.map((round) => round.bossPreparing ?? false)).toEqual([false, false, false, false, true, true, true, false]);
  });
});

describe('sus niveles (BL-02)', () => {
  it('los de la tabla de la spec: del 1 al 4', () => {
    TABLE.forEach(({ levels }, round) => expect(levelsOf(round), `ronda ${round + 1}`).toEqual(levels));
  });

  it('el Brick, cuatro por encima de la tropa de mas nivel de su ronda: 6 en la 4 y 8 de la 6 en adelante, menos uno del 9 en la final', () => {
    const bricks = rounds.flatMap((round, i) => round.groups.filter((group) => group.kind === 'brick').map((group) => [i + 1, group.level]));
    expect(bricks).toEqual([[4, 6], [6, 8], [7, 8], [7, 8], [8, 9], [8, 8], [8, 8]]);
  });

  it('en la final, tres Bricks nada mas empezar y otros cuatro con Blaster ya fuera', () => {
    const { groups } = rounds[LAST];
    const bricks = groups.filter((group) => group.kind === 'brick');
    expect(bricks.map((group) => group.lanes.length)).toEqual([1, 2, 4]);
    expect(groups[0]).toBe(bricks[0]);
    expect(bricks.slice(0, 2).map((group) => group.atMs)).toEqual([1_000, 1_000]);
    expect(groups.indexOf(bricks[2])).toBeGreaterThan(groups.findIndex((group) => group.kind === BLASTER));
  });

  it('el 5 solo lo lleva la escolta, entera, en la ultima ronda', () => {
    rounds.forEach((round, i) => {
      for (const group of round.groups) if (group.kind !== 'brick' && group.kind !== BLASTER) expect(group.level, `ronda ${i + 1}, ${group.kind}`).toBe(i === LAST ? 5 : undefined);
    });
  });
});
