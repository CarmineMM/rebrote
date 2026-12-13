/**
 * Lo que pasa cuando la estatua dormida de Michelangelo se vacia (T-056, MI-03; T-061): vuelve llena, con un poco mas por cada
 * disparadora sembrada, y paga. Antes de la ronda final, durante el ataque, ademas la tumba (MT-01 a MT-03, decididas por Carmine
 * el 13 dic 2026): la ronda se acaba en el acto, los enemigos del tablero caen con su moneda de siempre (eso lo hace
 * `stepCombat`), lo que faltaba por salir ya no sale y se paga de golpe con `MICHELANGELO.sleep.toppleBonusPercent` mas. En la
 * ronda final, o en la preparacion, suelta su moneda de siempre (`MICHELANGELO.sleep.reward`).
 */
import { ENEMIES, MICHELANGELO } from '../config/balance';
import type { CombatEvent, Enemy, EnemyKind, Statue } from './combat';
import { isFiringPiece } from './gadgets';
import type { MatchState, Sown } from './match';
import { outbreakScript, roundCount } from './outbreaks';
import type { RoundState } from './rounds';

/**
 * Vida entera de la estatua dormida al vaciarse con `shooters` piezas que disparan (MI-03; la ballesta cuenta, BA-07): la
 * que tenia, `maxHp`, con un `MICHELANGELO.sleep.growthPerPlant` mas por cada una.
 */
export function refilledMaxHp(maxHp: number, shooters: number): number {
  return maxHp * (1 + MICHELANGELO.sleep.growthPerPlant * shooters);
}

/** ¿Tumba a la estatua vaciarla ahora? Durante el ataque de una ronda que no es la ultima del brote (MT-02). */
export function toppleEndsRound(state: Pick<MatchState, 'outbreak' | 'round'>): boolean {
  return state.round.phase === 'attack' && state.round.index + 1 < roundCount(state.outbreak);
}

/** Lo que faltaba por salir en la ronda: lo que espera fuera y, de los grupos del guion que no salieron, uno por carril. */
export function pendingKinds(state: Pick<MatchState, 'outbreak' | 'round'>): EnemyKind[] {
  const { groups } = outbreakScript(state.outbreak).rounds[state.round.index];
  const unreleased = groups.slice(state.round.released).flatMap((group) => group.lanes.map(() => group.kind));
  return [...state.round.waiting.map((waiting) => waiting.kind), ...unreleased];
}

/**
 * Lo que paga tumbarla (MT-01): la moneda de lo que faltaba por salir, con `toppleBonusPercent` mas, redondeado hacia arriba.
 * Si ya salio todo, 0. Se opera en enteros, como `droppedCoinValue`.
 */
export function toppleReward(state: Pick<MatchState, 'outbreak' | 'round'>): number {
  const base = pendingKinds(state).reduce((sum, kind) => sum + ENEMIES[kind].reward, 0);
  return Math.ceil((base * (100 + MICHELANGELO.sleep.toppleBonusPercent)) / 100);
}

/**
 * La ronda tras tumbarla: ya no sale nada mas, ni lo del guion ni lo que esperaba fuera. Como solo queda la estatua dormida,
 * `stepRound` la da por superada en su siguiente paso.
 */
export function cutRound(state: Pick<MatchState, 'outbreak' | 'round'>): RoundState {
  return { ...state.round, released: outbreakScript(state.outbreak).rounds[state.round.index].groups.length, waiting: [] };
}

/** La estatua tras vaciarse: su vida y su estado nuevos, y el evento que lo cuenta (con lo que paga y si la tumbo). */
export interface EmptiedStatue {
  readonly hp: number;
  readonly statue: Statue;
  readonly event: Extract<CombatEvent, { type: 'statueRefilled' }>;
}

/**
 * La estatua dormida `enemy` se vacia con `plants` sembradas: vuelve llena y crece por cada pieza que dispara (MI-03: cada
 * disparadora y, desde T-064, BA-07, cada ballesta; `isFiringPiece`), y paga lo suyo:
 * lo que faltaba por salir con el extra si la tumba (`toppleEndsRound`) o, si no, `MICHELANGELO.sleep.reward`.
 */
export function emptyStatue(state: Pick<MatchState, 'outbreak' | 'round'>, enemy: Enemy, plants: readonly (readonly (Sown | null)[])[]): EmptiedStatue {
  const current = enemy.statue as Statue;
  const shooters = plants.reduce((sum, lane) => sum + lane.filter(isFiringPiece).length, 0);
  const maxHp = refilledMaxHp(current.maxHp, shooters);
  const toppled = toppleEndsRound(state);
  const reward = toppled ? toppleReward(state) : MICHELANGELO.sleep.reward;
  const at = { x: enemy.x, y: enemy.lane + 0.5 };
  return { hp: maxHp, statue: { ...current, maxHp, refills: current.refills + 1 }, event: { type: 'statueRefilled', enemyId: enemy.id, maxHp, reward, toppled, at } };
}
