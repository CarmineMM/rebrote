import { describe, expect, it } from 'vitest';
import { BOARD, OUTBREAKS, STARTING_BALANCE_FLOOR } from '../config/balance';
import { NIMDA_PLAN } from '../config/balance/nimdaRounds';
import { actOf } from './acts';
import { stepCombat, type EnemyKind } from './combat';
import { createMatch, type MatchState } from './match';
import { belowStartingFloor, isOutbreakOpen, isOutbreakReady, outbreakFromParam, outbreakNumber, outbreakScript, roundCount } from './outbreaks';
import { lastOutbreak, routeStops } from './route';
import { bossFirstSeenRound, bossRoundIndex, isBossPreparing, roundHaste, roundThreat, stepRound } from './rounds';
import { carriedFeatures, newFeaturesAt, unlockedAt } from './unlocks';
import { troopVariant } from './variants';

/**
 * El brote 9, el de Nimda (T-092; NI-02, NI-03 y NI-05 cerradas por Carmine el 23 dic 2026), con su jefe desde T-094. Las doce tropas de
 * los brotes 1 a 7, del nivel 5 al 8, y sus puertas en el cesped (T-093, PU-01). La regla de las puertas, en `doors.test.ts`; la pelea
 * del jefe, en `doorFight.test.ts`.
 */

const NIMDA = 'nimda' as const;
const HOLE_X = BOARD.columns + 0.75;
const BEFORE = OUTBREAKS.map((outbreak) => outbreak.id).slice(0, outbreakNumber(NIMDA) - 1);
const rounds = outbreakScript(NIMDA).rounds;
const LAST = rounds.length - 1;
/** La tabla de rondas de `docs/specs/14-brote-9-nimda.md`: tropas, las que van por puertas, cuantas puertas y su columna, contando desde 1. */
const TABLE = [
  [15, 4, 1, 7],
  [24, 8, 2, 7],
  [28, 8, 2, 7],
  [27, 15, 3, 6],
  [29, 12, 3, 6],
  [32, 16, 4, 5],
  [39, 25, 5, 5],
  [11, 0, 5, 7],
] as const;
/** Las doce tropas de los brotes 1 a 7. */
const TROOPS: EnemyKind[] = [
  'worm', 'armored', 'spitter', 'copycat', 'copycatArmored', 'copycatSpitter', 'minstrel', 'lurker', 'lurkerArmored', 'lurkerSpitter', 'skipper', 'brick',
];

const kindsIn = (round: number) => new Set(rounds[round].groups.map((group) => group.kind));
const total = (round: number) => rounds[round].groups.reduce((sum, group) => sum + (group.kind === NIMDA ? 0 : group.lanes.length), 0);

describe('brote 9 con su jefe (T-092 y T-094)', () => {
  it('es el noveno de la lista, con Nimda de jefe (T-094), y se pide en desarrollo con ?brote=9', () => {
    expect(outbreakNumber(NIMDA)).toBe(9);
    expect(outbreakScript(NIMDA).boss).toBe(NIMDA);
    expect(isOutbreakReady(NIMDA)).toBe(true);
    expect(outbreakFromParam('9')).toBe(NIMDA);
    expect(outbreakFromParam(NIMDA)).toBe(NIMDA);
    expect(outbreakFromParam('10')).toBe('sasser');
  });

  it('se abre en la ruta al vencer a Code Red, y no antes; el aviso de beta ya no sale al vencerlo: desde T-110 el ultimo brote es el de Blaster', () => {
    expect(isOutbreakOpen(NIMDA, BEFORE.filter((id) => id !== 'codeRed'))).toBe(false);
    expect(isOutbreakOpen(NIMDA, BEFORE)).toBe(true);
    // Tras el, solo la torre: el brote 10 no se ensena hasta vencerlo, para no contar que no era la ultima (T-097).
    expect(routeStops(BEFORE).slice(-3)).toEqual([
      { kind: 'outbreak', id: 'codeRed', standing: 'defeated', current: false },
      { kind: 'outbreak', id: NIMDA, standing: 'open', current: true },
      { kind: 'final', act: 'journey', towers: 1 },
    ]);
    expect(lastOutbreak()).toBe('blaster');
  });

  it('empieza con 700 monedas, en el viaje, y trae todo lo de los anteriores, sin nada nuevo', () => {
    expect(createMatch(undefined, 0, NIMDA).balance).toBe(700);
    expect(STARTING_BALANCE_FLOOR.coins).toBe(700);
    expect(belowStartingFloor()).toEqual([]);
    expect(actOf(NIMDA)).toBe('journey');
    expect(unlockedAt(NIMDA, 0)).toEqual(unlockedAt('codeRed', roundCount('codeRed') - 1));
    for (let i = 0; i < roundCount(NIMDA); i++) expect(newFeaturesAt(NIMDA, i), `ronda ${i + 1}`).toEqual([]);
  });

  it('con el 9 vencido, rejugar los brotes 1 a 8 trae lo mismo que sin el', () => {
    for (const id of BEFORE) expect(carriedFeatures(id, [...BEFORE, NIMDA]), id).toEqual(carriedFeatures(id, BEFORE));
  });

  it('al acabar su ultima ronda se gana', () => {
    const prep = createMatch(5000, LAST, NIMDA);
    const attacking = stepRound(prep, prep.round.prepMs, HOLE_X, () => 0).state;
    const empty = { ...attacking, enemies: [], round: { ...attacking.round, released: rounds[LAST].groups.length, waiting: [] } };
    expect(stepRound(empty, 16, HOLE_X, () => 0).events).toContainEqual({ type: 'won' });
  });
});

describe('sus rondas (NI-02)', () => {
  it('son 8, con las cantidades de la spec y un margen de un 10 %', () => {
    expect(rounds).toHaveLength(8);
    TABLE.forEach(([troops], round) => expect(Math.abs(total(round) - troops), `ronda ${round + 1}: ${total(round)}`).toBeLessThanOrEqual(troops * 0.1));
  });

  it('las puertas de la spec, cada vez mas cerca, y una tropa por puerta en cada oleada (T-093, PU-01)', () => {
    TABLE.forEach(([, byDoor, doors, column], round) => {
      expect(rounds[round].doors, `puertas de la ronda ${round + 1}`).toEqual({ count: doors, col: column - 1, ...(round === LAST ? { byBoss: true } : {}) });
      const groups = rounds[round].groups.filter((group) => group.via === 'door');
      expect(groups.reduce((sum, group) => sum + group.lanes.length, 0), `ronda ${round + 1}`).toBe(byDoor);
      for (const group of groups) expect(group.lanes).toHaveLength(doors);
    });
  });

  it('por las puertas nunca salen los Skipper, los Lurker, el Minstrel, los acorazados ni el Brick', () => {
    const byDoor = new Set(rounds.flatMap((round) => round.groups.filter((group) => group.via === 'door').map((group) => group.kind)));
    expect([...byDoor].sort()).toEqual(['copycat', 'copycatSpitter', 'spitter', 'worm']);
  });

  it('es una despedida: salen las doce tropas, todas con el color de Nimda, y en la 7, ocho tipos', () => {
    const shown = new Set(rounds.flatMap((round) => round.groups.map((group) => group.kind)).filter((kind) => kind !== NIMDA));
    expect([...shown].sort()).toEqual([...TROOPS].sort());
    for (const kind of TROOPS) expect(troopVariant(kind, NIMDA), kind).toBe(NIMDA);
    expect(kindsIn(6).size).toBe(8);
  });

  it('cada ronda ensena lo suyo', () => {
    expect([...kindsIn(0)].sort()).toEqual(['copycat', 'worm']);
    expect(NIMDA_PLAN[1].doors.waves.every((wave) => wave.kind === 'spitter')).toBe(true);
    const fromRight = (round: number) => NIMDA_PLAN[round].right.map((wave) => wave.kind);
    expect(fromRight(1)).toContain('armored');
    expect(fromRight(2)).toContain('minstrel');
    for (const kind of ['lurker', 'lurkerArmored', 'lurkerSpitter']) expect(fromRight(3)).toContain(kind);
    expect(fromRight(4)).toContain('skipper');
  });

  it('en la ronda 6 su unico Brick llega por el carril sin puerta, con tropas detras', () => {
    const bricks = rounds.flatMap((round, index) => round.groups.filter((group) => group.kind === 'brick').map((group) => ({ index, group })));
    expect(bricks.map(({ index }) => index)).toEqual([5, LAST]);
    expect(rounds[5].doors?.count).toBe(BOARD.lanes - 1);
    expect(bricks[0].group).toMatchObject({ via: 'gap', lanes: [0] });
    expect(rounds[5].groups.filter((group) => group.atMs > bricks[0].group.atMs && group.via === 'gap').length).toBeGreaterThanOrEqual(3);
  });

  it('ninguna ronda acelera a las tropas', () => {
    rounds.forEach((round, i) => {
      expect(roundHaste(NIMDA, i), `ronda ${i + 1}`).toBe(1);
      expect(round.groups.every((group) => group.haste === undefined)).toBe(true);
    });
  });

  it('cada ronda aprieta mas que la anterior', () => {
    for (let i = 1; i < rounds.length; i++) expect(roundThreat(NIMDA, i), `ronda ${i + 1}`).toBeGreaterThan(roundThreat(NIMDA, i - 1));
  });

  it('Nimda se asoma en la 7 y pelea en la 8, tras su escolta', () => {
    expect(bossFirstSeenRound(NIMDA)).toBe(6);
    expect(bossRoundIndex(NIMDA)).toBe(LAST);
    rounds.forEach((_, i) => expect(isBossPreparing(createMatch(0, i, NIMDA)), `ronda ${i + 1}`).toBe(false));
    expect(rounds[LAST].groups[rounds[LAST].groups.length - 1].kind).toBe(NIMDA);
  });
});

describe('sus niveles (NI-03 y NI-05)', () => {
  it('del 5 al 8 en las rondas 1 a 7, con los pesos decididos', () => {
    expect(rounds.slice(0, LAST).map((round) => round.levels)).toEqual([{ 5: 1 }, { 5: 1 }, { 5: 2, 6: 1 }, { 5: 1, 6: 1 }, { 5: 2, 6: 2, 7: 1 }, { 5: 1, 6: 2, 7: 1 }, { 5: 2, 6: 2, 7: 1, 8: 1 }]);
    for (const round of rounds.slice(0, LAST)) expect(round.groups.every((group) => group.level === undefined)).toBe(true);
  });

  it('la escolta: siete acorazados y dos Copycat, los nueve del 9 (T-107), y dos Bricks del 8', () => {
    const count = (kind: EnemyKind) => rounds[LAST].groups.reduce((sum, group) => sum + (group.kind === kind ? group.lanes.length : 0), 0);
    expect([count('armored'), count('copycat'), count('brick'), total(LAST)]).toEqual([7, 2, 2, 11]);
    expect(rounds[LAST].groups.every((group) => group.level === (group.kind === 'brick' ? 8 : 9) || group.kind === NIMDA)).toBe(true);
    expect(rounds[LAST].groups[0].shout).toBe('escort');
  });

  it('las copias de los Copycat son del 2 al 4 en todas las rondas, tambien las de la escolta', () => {
    for (const round of rounds) expect(Object.keys(round.copyLevels ?? {}).map(Number)).toEqual([2, 3, 4]);
    // Una de la escolta, del 9, cae y deja una copia del 2 al 4.
    let state: MatchState = createMatch(0, LAST, NIMDA);
    state = stepRound(state, state.round.prepMs, HOLE_X, () => 0).state;
    state = stepRound(state, 12_000, HOLE_X, () => 0).state;
    const parent = state.enemies.find((enemy) => enemy.kind === 'copycat');
    expect(parent).toMatchObject({ level: 9, variant: NIMDA });
    state = { ...state, enemies: state.enemies.map((enemy) => (enemy === parent ? { ...enemy, x: 5, hp: 1, burn: { dps: 1_000, ms: 1_000 } } : enemy)) };
    for (let i = 0; i < 20; i++) state = stepCombat(state, 50, () => 0.99).state;
    const copy = state.enemies.find((enemy) => enemy.clone);
    expect(copy).toMatchObject({ kind: 'copycat', level: 4, variant: NIMDA });
  });
});
