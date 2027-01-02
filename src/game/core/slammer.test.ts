import { describe, expect, it } from 'vitest';
import { BOARD, CROWD, OUTBREAKS } from '../config/balance';
import { spawnEnemy, type EnemyKind } from './combat';
import { createMatch, type MatchState } from './match';
import { belowStartingFloor, isOutbreakOpen, isOutbreakReady, outbreakFromParam, outbreakNumber, outbreakScript, roundCount } from './outbreaks';
import { lastOutbreak, routeStops } from './route';
import { bossFirstSeenRound, roundHaste, stepRound } from './rounds';
import { carriedFeatures, isUnlocked, newFeaturesAt, unlockedAt } from './unlocks';
import { troopVariant } from './variants';

/**
 * El brote 12, el de Slammer (T-121; SM-02, SM-04, SM-05 y SM-07, Carmine, 28 y 31 dic 2026), con su jefe desde T-123 (su pelea, en
 * `diveFight.test.ts`). Cinco rondas del nivel 10 al 13, la escolta en el 14, y Dropper, la primera que vuela.
 */
const SLAMMER = 'slammer' as const;
const HOLE_X = BOARD.columns + 0.75;
const BEFORE = OUTBREAKS.map((outbreak) => outbreak.id).filter((id) => id !== SLAMMER);
const rounds = outbreakScript(SLAMMER).rounds;
const LAST = rounds.length - 1;
const KINDS = ['worm', 'armored', 'copycat', 'skipper', 'dropper', 'brick'] as const;
/** La tabla de `docs/specs/18-brote-12-slammer.md`: cuantas salen de cada una, en el orden de `KINDS`, y los niveles de la ronda. */
const TABLE = [
  { troops: [12, 3, 5, 0, 1, 0], levels: [10] },
  { troops: [13, 3, 4, 2, 2, 0], levels: [10, 11] },
  { troops: [15, 4, 3, 2, 3, 1], levels: [11] },
  { troops: [15, 5, 6, 2, 5, 1], levels: [12, 13] },
  { troops: [5, 1, 2, 0, 0, 1], levels: [11, 12] },
] as const;

const count = (round: number, kind: EnemyKind) => rounds[round].groups.reduce((sum, group) => sum + (group.kind === kind ? group.lanes.length : 0), 0);

describe('brote 12 con su jefe (T-121 y T-123)', () => {
  it('es el duodecimo de la lista, con Slammer, y se pide en desarrollo con ?brote=12', () => {
    expect(outbreakNumber(SLAMMER)).toBe(12);
    expect(outbreakScript(SLAMMER).boss).toBe(SLAMMER);
    expect(isOutbreakReady(SLAMMER)).toBe(true);
    expect([outbreakFromParam('12'), outbreakFromParam(SLAMMER)]).toEqual([SLAMMER, SLAMMER]);
  });

  it('se abre en la ruta al vencer a Blaster, y no antes; el final del juego pasa a ser el 12, y con el el aviso de beta', () => {
    expect(isOutbreakOpen(SLAMMER, BEFORE.filter((id) => id !== 'blaster'))).toBe(false);
    expect(isOutbreakOpen(SLAMMER, BEFORE)).toBe(true);
    const stops = routeStops(BEFORE);
    const blaster = stops.findIndex((stop) => stop.kind === 'outbreak' && stop.id === 'blaster');
    expect(stops[blaster]).toMatchObject({ standing: 'defeated' });
    expect(stops[blaster + 1]).toEqual({ kind: 'outbreak', id: SLAMMER, standing: 'open', current: true });
    expect(lastOutbreak()).toBe(SLAMMER);
  });

  it('empieza con 2000 monedas (SM-05), lo presenta Ada y trae todo lo de los anteriores', () => {
    expect(createMatch(undefined, 0, SLAMMER).balance).toBe(2000);
    expect(belowStartingFloor()).toEqual([]);
    expect(outbreakScript(SLAMMER).presenter).toBe('ada');
    for (const feature of unlockedAt('blaster', roundCount('blaster') - 1)) expect(unlockedAt(SLAMMER, 0)).toContain(feature);
  });

  it('la ultima ronda no se gana con la escolta: hay que vencerlo a el, aunque falte el Brick por salir', () => {
    const prep = createMatch(5000, LAST, SLAMMER);
    const attacking = stepRound(prep, prep.round.prepMs, HOLE_X, () => 0).state;
    const bossGroup = rounds[LAST].groups.findIndex((group) => group.kind === SLAMMER);
    const empty = (released: number): MatchState => ({ ...attacking, enemies: [], round: { ...attacking.round, elapsedMs: 5_000, released, waiting: [] } });
    expect(bossGroup).toBe(rounds[LAST].groups.length - 2);
    expect(stepRound(empty(bossGroup), 16, HOLE_X, () => 0).events).not.toContainEqual({ type: 'won' });
    expect(stepRound(empty(bossGroup + 1), 16, HOLE_X, () => 0).events).toContainEqual({ type: 'won' });
  });
});

describe('las dos piezas del aire (T-121)', () => {
  it('la antiaerea llega en la ronda 1, de Patty, y el paraguas en la 3, de Ada; nada mas', () => {
    expect(rounds.map((_, i) => newFeaturesAt(SLAMMER, i))).toEqual([['antiair'], [], ['umbrella'], [], []]);
    expect(rounds[0].presenter).toBe('patty');
    // Sin decirlo, lo presenta quien presenta el brote.
    expect([rounds[2].presenter, outbreakScript(SLAMMER).presenter]).toEqual([undefined, 'ada']);
  });

  it('en una partida nueva, la antiaerea esta desde la ronda 1 y el paraguas, no', () => {
    const at = (round: number) => createMatch(undefined, round, SLAMMER);
    expect([isUnlocked(at(0), 'antiair'), isUnlocked(at(0), 'umbrella')]).toEqual([true, false]);
    expect([isUnlocked(at(1), 'umbrella'), isUnlocked(at(2), 'umbrella')]).toEqual([false, true]);
  });

  it('vencido el brote, las dos valen en todos desde su ronda 1 (regla 15), tambien en el suyo (EC-06)', () => {
    for (const id of OUTBREAKS.map((outbreak) => outbreak.id)) {
      const carried = carriedFeatures(id, [...BEFORE, SLAMMER]);
      const match = createMatch(undefined, 0, id, true, undefined, 1, carried);
      expect([isUnlocked(match, 'antiair'), isUnlocked(match, 'umbrella')], id).toEqual([true, true]);
    }
  });

  it('sin vencerlo, los brotes 1 a 11 no las traen', () => {
    for (const id of BEFORE) for (const feature of ['antiair', 'umbrella'] as const) expect(carriedFeatures(id, BEFORE), id).not.toContain(feature);
  });
});

describe('sus rondas (SM-02, SM-05)', () => {
  it('son 5, con las tropas de la spec y un margen de un 10 %, y ninguna mas', () => {
    expect(rounds).toHaveLength(TABLE.length);
    TABLE.forEach(({ troops }, round) =>
      KINDS.forEach((kind, i) => expect(Math.abs(count(round, kind) - troops[i]), `ronda ${round + 1}, ${kind}: ${count(round, kind)}`).toBeLessThanOrEqual(troops[i] * 0.1)),
    );
    expect([...new Set(rounds.flatMap((round) => round.groups.map((group) => group.kind)))].sort()).toEqual([...KINDS, SLAMMER].sort());
    expect(count(LAST, SLAMMER)).toBe(1);
  });

  it('las que vuelven llevan su color (ADR-0024); Dropper, que es de aqui, el suyo', () => {
    for (const kind of KINDS) expect(troopVariant(kind, SLAMMER), kind).toBe(kind === 'dropper' ? null : SLAMMER);
    expect(spawnEnemy(createMatch(undefined, 0, SLAMMER), 'worm', 2, 6).enemies.at(-1)?.variant).toBe(SLAMMER);
  });

  it('la primera Dropper sale sola, por el centro, en la ronda 1', () => {
    expect(rounds[0].groups.filter((group) => group.kind === 'dropper').map((group) => group.lanes)).toEqual([[2]]);
  });

  it('en la ronda 2 salen dos a la vez, por carriles distintos', () => {
    const [pair, ...rest] = rounds[1].groups.filter((group) => group.kind === 'dropper');
    expect(rest).toEqual([]);
    expect(new Set(pair.lanes).size).toBe(2);
  });

  it('todo llega por la derecha, en orden, sin repetir carril; solo el Brick corre mas (SM-04)', () => {
    rounds.forEach((round, i) => {
      expect([round.doors, round.reboots, roundHaste(SLAMMER, i)], `ronda ${i + 1}`).toEqual([undefined, undefined, 1]);
      expect(round.groups.map((group) => group.atMs)).toEqual(round.groups.map((group) => group.atMs).sort((a, b) => a - b));
      for (const group of round.groups) {
        expect([group.via, group.haste], `ronda ${i + 1}, ${group.kind}`).toEqual([undefined, group.kind === 'brick' ? 1.5 : undefined]);
        expect(new Set(group.lanes).size).toBe(group.lanes.length);
      }
    });
  });

  it('ni con todas a la vez, y la copia de cada Copycat, se llega al tope de 60 (CROWD)', () => {
    for (const { groups } of rounds) {
      const most = groups.reduce((sum, group) => sum + group.lanes.length * (group.kind === 'copycat' ? 2 : 1), 0);
      expect(most).toBeLessThan(CROWD.max);
    }
  });

  it('Slammer se prepara en la 4: ahi Boxer cuenta quien fue', () => {
    expect(bossFirstSeenRound(SLAMMER)).toBe(3);
    expect(rounds.map((round) => round.bossPreparing ?? false)).toEqual([false, false, false, true, false]);
  });
});

describe('sus niveles (SM-07)', () => {
  it('los de la tabla de la spec: del 10 al 13 en las rondas 1 a 4', () => {
    TABLE.forEach(({ levels }, round) => expect(Object.keys(rounds[round].levels ?? {}).map(Number), `ronda ${round + 1}`).toEqual(levels));
    for (const round of rounds.slice(0, LAST)) for (const group of round.groups) if (group.kind !== 'brick') expect(group.level).toBeUndefined();
  });

  it('el 14 solo lo lleva la escolta: 5 gusanos, 1 acorazado y 2 Copycat', () => {
    const escort = rounds.flatMap((round, i) => round.groups.filter((group) => group.level === 14).map((group) => [i, group.kind, group.lanes.length]));
    expect(escort).toEqual([[LAST, 'worm', 5], [LAST, 'armored', 1], [LAST, 'copycat', 2]]);
  });

  it('ningun Brick baja del 10 ni pasa del 13', () => {
    const bricks = rounds.flatMap((round, i) => round.groups.filter((group) => group.kind === 'brick').map((group) => [i + 1, group.level]));
    expect(bricks).toEqual([[3, 11], [4, 13], [5, 13]]);
  });
});
