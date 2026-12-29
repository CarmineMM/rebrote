import { describe, expect, it } from 'vitest';
import { BOARD, ENEMIES, OUTBREAKS, OVERLOAD, STARTING_BALANCE_FLOOR } from '../config/balance';
import { overloadFill, spawnEnemy, stepCombat, type EnemyKind } from './combat';
import { coveredIds } from './cover';
import { createMatch, type MatchState } from './match';
import { belowStartingFloor, hasOverload, isOutbreakOpen, isOutbreakReady, outbreakFromParam, outbreakNumber, outbreakScript, overloadFullAt, roundCount, type OutbreakId } from './outbreaks';
import { lastOutbreak, routeStops } from './route';
import { bossFirstSeenRound, bossRoundIndex, isBossPreparing, roundHaste, stepRound } from './rounds';
import { newFeaturesAt, unlockedAt } from './unlocks';
import { troopVariant } from './variants';

/**
 * El brote 8, el de Code Red (T-087; CR-01 a CR-05 cerradas por Carmine el 23 dic 2026). Gusanos, acorazados y Bricks de nivel 5,
 * con la sobrecarga del brote 4 a otro umbral y el jefe asomado, acelerando, desde la ronda 4. Desde T-089 tiene a su jefe y es el
 * ultimo de la ruta. Las reglas del jefe, en `tide.test.ts`.
 */

const CODE_RED = 'codeRed' as const;
const HOLE_X = BOARD.columns + 0.75;
const RECRUITED: EnemyKind[] = ['worm', 'armored', 'brick'];
const BEFORE = OUTBREAKS.map((outbreak) => outbreak.id).slice(0, outbreakNumber(CODE_RED) - 1);
const rounds = outbreakScript(CODE_RED).rounds;
/** La tabla de rondas de `docs/specs/12-brote-8-code-red.md`: gusanos, acorazados y Bricks. */
const TABLE = [
  [17, 0, 0],
  [19, 5, 0],
  [36, 4, 1],
  [52, 9, 0],
  [75, 8, 2],
  [96, 24, 3],
  [117, 36, 4],
  // Lo que sale antes que el jefe (T-089): lo demas lo trae la marea.
  [15, 5, 2],
] as const;

const count = (round: number, kind: EnemyKind) => rounds[round].groups.reduce((sum, group) => sum + (group.kind === kind ? group.lanes.length : 0), 0);

/** Una partida en el ataque de la ronda `index` con `n` gusanos en el cesped, repartidos por los carriles. */
function crowd(outbreak: OutbreakId, index: number, n: number, haste = 1): MatchState {
  let state = createMatch(0, index, outbreak);
  state = { ...state, round: { ...state.round, phase: 'attack' } };
  for (let i = 0; i < n; i++) state = spawnEnemy(state, 'worm', i % BOARD.lanes, 7.5, undefined, haste);
  return state;
}

describe('brote 8 con su jefe (T-087 y T-089)', () => {
  it('es el octavo de la lista, con Code Red de jefe (T-089), y se pide en desarrollo con ?brote=8', () => {
    expect(outbreakNumber(CODE_RED)).toBe(8);
    expect(outbreakScript(CODE_RED).boss).toBe('codeRed');
    expect(isOutbreakReady(CODE_RED)).toBe(true);
    expect(outbreakFromParam('8')).toBe(CODE_RED);
    expect(outbreakFromParam(CODE_RED)).toBe(CODE_RED);
    expect(outbreakFromParam('9')).toBe('nimda');
  });

  it('se abre en la ruta al vencer a Chernobyl, y no antes', () => {
    expect(isOutbreakOpen(CODE_RED, BEFORE.filter((id) => id !== 'chernobyl'))).toBe(false);
    expect(isOutbreakOpen(CODE_RED, BEFORE)).toBe(true);
    expect(routeStops(BEFORE).slice(-4)).toEqual([
      { kind: 'outbreak', id: 'chernobyl', standing: 'defeated', current: false },
      { kind: 'outbreak', id: CODE_RED, standing: 'open', current: true },
      { kind: 'outbreak', id: 'nimda', standing: 'locked', current: false },
      { kind: 'final', act: 'journey', towers: 1 },
    ]);
  });

  it('el aviso de beta ya no sale al vencerlo: desde T-110 el ultimo brote es el de Blaster', () => {
    expect(lastOutbreak()).toBe('blaster');
  });

  it('empieza con 700 monedas y trae todo lo de los anteriores, sin nada nuevo', () => {
    expect(createMatch(undefined, 0, CODE_RED).balance).toBe(700);
    expect(STARTING_BALANCE_FLOOR.coins).toBe(700);
    expect(belowStartingFloor()).toEqual([]);
    expect(unlockedAt(CODE_RED, 0)).toEqual(unlockedAt('chernobyl', roundCount('chernobyl') - 1));
    for (let i = 0; i < roundCount(CODE_RED); i++) expect(newFeaturesAt(CODE_RED, i), `ronda ${i + 1}`).toEqual([]);
  });
});

describe('sus rondas (CR-01)', () => {
  it('son 8, con las cantidades de la spec y un margen de un 10 %', () => {
    expect(rounds).toHaveLength(8);
    TABLE.forEach((row, round) =>
      RECRUITED.forEach((kind, i) => {
        expect(Math.abs(count(round, kind) - row[i]), `ronda ${round + 1}: ${count(round, kind)} ${kind}`).toBeLessThanOrEqual(row[i] * 0.1);
      }),
    );
  });

  it('solo gusanos, acorazados y Bricks, de nivel 5 y con el color de Code Red', () => {
    for (const group of rounds.flatMap((round) => round.groups).filter(({ kind }) => kind !== CODE_RED)) {
      expect(RECRUITED).toContain(group.kind);
      expect(group.level).toBe(5);
    }
    for (const kind of RECRUITED) expect(troopVariant(kind, CODE_RED), kind).toBe(CODE_RED);
    // En su brote de origen, el Brick se ve como siempre.
    expect(troopVariant('brick', 'chernobyl')).toBeNull();
  });

  it('en la ronda 3 el primer Brick llega por el centro y los gusanos que salen despues por su carril se ponen a cubierto', () => {
    const brick = rounds[2].groups.filter((group) => group.kind === 'brick');
    expect(brick.map((group) => group.lanes)).toEqual([[2]]);
    let state = createMatch(0, 2, CODE_RED);
    state = stepRound(state, state.round.prepMs, HOLE_X, () => 0).state;
    let covered = 0;
    for (let ms = 0; ms < 40_000; ms += 50) {
      state = stepCombat(stepRound(state, 50, HOLE_X, () => 0).state, 50, () => 0).state;
      const ids = coveredIds(state.enemies);
      covered = Math.max(covered, state.enemies.filter((enemy) => enemy.lane === 2 && enemy.kind === 'worm' && ids.has(enemy.id)).length);
    }
    expect(covered).toBeGreaterThanOrEqual(2);
  });
});

describe('Code Red se asoma (CR-02)', () => {
  it('las rondas 1 a 3 van a velocidad normal; de la 4 a la 6, +25 %, y la 7 y la 8, +45 %', () => {
    expect(rounds.map((_, i) => roundHaste(CODE_RED, i))).toEqual([1, 1, 1, 1.25, 1.25, 1.25, 1.45, 1.45]);
    // Solo el jefe dice otra, la suya: anda a su paso (T-089).
    expect(rounds.flatMap((round) => round.groups).filter((group) => group.haste !== undefined)).toEqual([expect.objectContaining({ kind: 'codeRed', haste: 1 })]);
  });

  it('se asoma desde la ronda 4 y pelea en la 8', () => {
    expect(bossFirstSeenRound(CODE_RED)).toBe(3);
    expect(bossRoundIndex(CODE_RED)).toBe(7);
    rounds.forEach((_, i) => expect(isBossPreparing(createMatch(0, i, CODE_RED)), `ronda ${i + 1}`).toBe(i >= 3));
  });
});

describe('su sobrecarga (CR-03)', () => {
  it('se llena con 14 en el brote 8 y con 24, como siempre, en el 4; en los demas, nunca', () => {
    expect(overloadFullAt(CODE_RED)).toBe(14);
    expect(overloadFullAt('morris')).toBe(24);
    expect(overloadFill(crowd(CODE_RED, 0, 14))).toBe(1);
    expect(overloadFill(crowd(CODE_RED, 0, 13))).toBeLessThan(1);
    expect(overloadFill(crowd('morris', 0, 14))).toBeCloseTo(14 / 24);
    expect(hasOverload('chernobyl')).toBe(false);
    expect(overloadFill(crowd('chernobyl', 0, 60))).toBe(0);
  });

  it('con 14 enemigos se enciende en el brote 8 y no en el 4', () => {
    expect(stepCombat(crowd(CODE_RED, 0, 14), 50, () => 0).state.overload).toBe(true);
    expect(stepCombat(crowd('morris', 0, 14), 50, () => 0).state.overload).toBe(false);
  });

  it('se apaga al bajar del 60 % de su umbral: sigue con 9 y se apaga con 8', () => {
    const lit = (n: number) => stepCombat({ ...crowd(CODE_RED, 0, n), overload: true }, 50, () => 0).state.overload;
    expect(OVERLOAD.offBelow * 14).toBeCloseTo(8.4);
    expect(lit(9)).toBe(true);
    expect(lit(8)).toBe(false);
  });

  it('se multiplica con lo que acelera la ronda: 1,45 por 1,25 es 1,81', () => {
    const start = { ...crowd(CODE_RED, 6, 14, roundHaste(CODE_RED, 6)), overload: true };
    const moved = start.enemies[0].x - stepCombat(start, 1000, () => 0).state.enemies[0].x;
    expect(moved / ENEMIES.worm.speed).toBeCloseTo(1.8125, 3);
  });
});
