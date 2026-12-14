/**
 * Los jefes que esperan en el tablero desde la ronda 1 de su brote (T-056, T-061 y T-065): la estatua de Michelangelo y Melissa
 * tras su escudo. Aqui esta lo que los distingue, leido de sus numeros (`MICHELANGELO` y `MELISSA` de `balance/bosses.ts`), y
 * su estado en la partida (`Statue`). Las reglas que comparten estan en `statue.ts` (donde aparecen, a donde vuelan y que
 * aplastan) y `statueTopple.ts` (lo que pasa al vaciarse). En el codigo, "estatua" es la forma dormida de cualquiera de ellos.
 */
import { BOARD, MELISSA, MICHELANGELO } from '../config/balance';
import type { Cell } from './board';
import type { Sown } from './match';

/** Los jefes que esperan en el tablero. */
export type SleeperKind = 'michelangelo' | 'melissa';

/** Lo propio de cada uno: lo que hay en sus numeros y aqui se lee igual para los dos. */
export interface SleeperRules {
  /** Columna en la que aparece en la ronda 1, desde 0 en la salida. */
  readonly startColumn: number;
  /** Cada cuantas rondas avanza una columna: 1, en cada cambio de ronda; 2, en las rondas pares. */
  readonly advanceEvery: number;
  /** A que carriles vuela: el de arriba o el de abajo (`adjacent`) o cualquier otro (`other`). Nunca se queda en el suyo. */
  readonly lanes: 'adjacent' | 'other';
  /** ¿Busca una casilla libre en su columna antes de aplastar? */
  readonly prefersFree: boolean;
  readonly sleep: {
    /** Vida al aparecer, sin la fuerza de todos. */
    readonly hp: number;
    /** Lo que crece al vaciarse por cada pieza que dispara... */
    readonly growthPerPlant: number;
    /** ...sobre la vida entera que tenia (`current`, en compuesto) o sobre la de partida (`start`)... */
    readonly growth: 'current' | 'start';
    /** ...y como mucho estas veces la de partida, o sin tope (null). */
    readonly maxGrowth: number | null;
    /** Lo que suelta al vaciarse si no la tumba. */
    readonly reward: number;
    /** Al tumbarla, lo que faltaba por salir se paga con este tanto por ciento mas. */
    readonly toppleBonusPercent: number;
  };
}

export const SLEEPERS: Readonly<Record<SleeperKind, SleeperRules>> = { michelangelo: MICHELANGELO, melissa: MELISSA };

/** ¿Es un jefe que espera en el tablero desde la ronda 1? Michelangelo y Melissa. */
export function sleepsOnBoard(kind: string | null): kind is SleeperKind {
  return kind !== null && Object.hasOwn(SLEEPERS, kind);
}

/**
 * La pelea a saltos de Melissa (T-065, ML-10): en tierra descansa (`rest`), con su sombra ya en la casilla a la que va avisa
 * (`warn`) y vuela (`air`: ya esta en su carril y su columna nuevos, pero no le dan las balas ni las minas).
 */
export interface Flight {
  readonly stage: 'rest' | 'warn' | 'air';
  /** Lo que le queda a la etapa. */
  readonly ms: number;
  /** De donde despego (en el aire) o donde esta (en tierra). */
  readonly from: Cell;
  /** Avisando o en el aire, la casilla a la que vuela; null si sale del jardin por la izquierda (se pierde) o en reposo. */
  readonly to: Cell | null;
}

/**
 * Su estado en la partida (`Enemy.statue`): dormido desde que aparece en la ronda 1 hasta que su guion lo despierta en la ronda
 * del combate. Dormido no anda ni ataca, las minas no lo detectan y, al vaciarse, recupera la vida entera y crece (`maxHp`).
 * Despierto es un jefe mas: su vida entera es la de `ENEMIES` y ya no se recupera.
 */
export interface Statue {
  readonly awake: boolean;
  /** Su vida entera ahora: dormido, la que tenia al aparecer y lo que crecio al vaciarse; despierto, la suya. */
  readonly maxHp: number;
  /** Las veces que se vacio dormido. */
  readonly refills: number;
  /** Despierta, la pelea a saltos de Melissa (ML-10); null dormido y en Michelangelo, que camina. */
  readonly flight: Flight | null;
}

/** ¿Esta dormido (T-056)? No anda ni ataca, las minas no lo detectan, al vaciarse recupera la vida y no cuenta para acabar la ronda. */
export function isAsleep(enemy: Pick<{ readonly statue: Statue | null }, 'statue'>): boolean {
  return enemy.statue != null && !enemy.statue.awake;
}

/** ¿Esta en el aire, a mitad de un salto de su pelea (Melissa, ML-10)? */
export function isFlying(enemy: { readonly statue?: Statue | null }): boolean {
  return enemy.statue?.flight?.stage === 'air';
}

/** ¿Ocupa su casilla? Dormido, si; Melissa despierta, mientras esta posada. Michelangelo despierto anda y no la ocupa. */
export function occupiesCell(enemy: { readonly statue: Statue | null }): boolean {
  return isAsleep(enemy) || (enemy.statue?.flight != null && enemy.statue.flight.stage !== 'air');
}

/** Melissa recien despierta (ML-10), posada en `at`: descansa hasta su primer aviso. */
export function restingFlight(at: Cell): Flight {
  return { stage: 'rest', ms: MELISSA.fight.everyMs - MELISSA.fight.warnMs, from: at, to: null };
}

/** Su estado al despertar con la vida entera `maxHp`, en `at`: Melissa empieza a saltar; Michelangelo, a andar. */
export function awakeStatue(kind: SleeperKind, maxHp: number, refills: number, at: Cell): Statue {
  return { awake: true, maxHp, refills, flight: kind === 'melissa' ? restingFlight(at) : null };
}

/**
 * Carriles a los que puede volar desde `lane`: con `adjacent` (Michelangelo, MI-07), el de arriba y el de abajo (en un borde,
 * solo el que tiene al lado); con `other` (Melissa, ML-03), cualquier otro. Si aun no esta en el tablero (null), cualquiera.
 */
export function landingLanes(rules: Pick<SleeperRules, 'lanes'>, lane: number | null): number[] {
  const all = Array.from({ length: BOARD.lanes }, (_, l) => l);
  if (lane === null) return all;
  if (rules.lanes === 'adjacent') return [lane - 1, lane + 1].filter((next) => next >= 0 && next < BOARD.lanes);
  return all.filter((next) => next !== lane);
}

/**
 * La casilla de la columna `col` en la que se posa, entre los carriles `lanes`, al azar: con `prefersFree` (Melissa, ML-04),
 * una libre si la hay; si no hay ninguna (o si no busca, como Michelangelo), una cualquiera, y aplasta lo que haya.
 * `random` en [0, 1), como Math.random: una sola tirada.
 */
export function pickLanding(
  plants: readonly (readonly (Sown | null)[])[],
  col: number,
  lanes: readonly number[],
  prefersFree: boolean,
  random: () => number,
): Cell {
  const free = prefersFree ? lanes.filter((lane) => plants[lane][col] === null) : [];
  const pool = free.length > 0 ? free : lanes;
  return { lane: pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))], col };
}
