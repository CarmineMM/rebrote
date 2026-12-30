/**
 * Lo que pasa cuando un jefe dormido en el tablero se vacia (T-056, MI-03: la estatua de Michelangelo; T-065, ML-05: el escudo
 * de Melissa): vuelve lleno, con un poco mas por cada pieza que dispara, y paga. Antes de la ronda final, durante el ataque,
 * ademas lo tumba (T-061; MT-01 a MT-03, decididas por Carmine el 13 dic 2026, y ML-05 igual): la ronda se acaba en el acto,
 * los enemigos del tablero caen con su moneda de siempre (eso lo hace `stepCombat`), lo que faltaba por salir ya no sale y se
 * paga de golpe con `sleep.toppleBonusPercent` mas. En la ronda final, o en la preparacion, suelta su moneda de siempre
 * (`sleep.reward`). Los numeros, los de cada uno (`SLEEPERS`).
 */
import { ENEMIES } from '../config/balance';
import type { Enemy, EnemyKind } from './combat';
import type { CombatEvent } from './combatEvents';
import { isFiringPiece } from './gadgets';
import type { MatchState, Sown } from './match';
import { outbreakScript, roundCount } from './outbreaks';
import type { RoundState } from './rounds';
import { SLEEPERS, type SleeperKind, type SleeperRules, type Statue } from './sleepers';

/**
 * Vida entera al vaciarse dormido con `shooters` piezas que disparan (la ballesta cuenta, BA-07), con `sleep.growthPerPlant`
 * mas por cada una: la estatua de Michelangelo, sobre la que tenia, `maxHp`, en compuesto y sin tope (MI-03); el escudo de
 * Melissa, sobre su vida de partida, `startHp`, cada vez desde ella y nunca mas de `sleep.maxGrowth` veces ella (ML-16).
 */
export function refilledMaxHp(rules: Pick<SleeperRules, 'sleep'>, maxHp: number, startHp: number, shooters: number): number {
  const { growth, growthPerPlant, maxGrowth } = rules.sleep;
  const grown = (growth === 'start' ? startHp : maxHp) * (1 + growthPerPlant * shooters);
  return maxGrowth === null ? grown : Math.min(grown, startHp * maxGrowth);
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
 * Lo que paga tumbarlo (MT-01, ML-05): la moneda de lo que faltaba por salir, con `toppleBonusPercent` mas (el de `kind`),
 * redondeado hacia arriba. Si ya salio todo, 0. Se opera en enteros, como `droppedCoinValue`.
 */
export function toppleReward(state: Pick<MatchState, 'outbreak' | 'round'>, kind: SleeperKind = 'michelangelo'): number {
  const base = pendingKinds(state).reduce((sum, pending) => sum + ENEMIES[pending].reward, 0);
  return Math.ceil((base * (100 + SLEEPERS[kind].sleep.toppleBonusPercent)) / 100);
}

/**
 * La ronda tras tumbarla: ya no sale nada mas, ni lo del guion ni lo que esperaba fuera. Como solo queda la estatua dormida,
 * `stepRound` la da por superada en su siguiente paso.
 */
export function cutRound(state: Pick<MatchState, 'outbreak' | 'round'>): RoundState {
  return { ...state.round, released: outbreakScript(state.outbreak).rounds[state.round.index].groups.length, waiting: [] };
}

/** El jefe dormido tras vaciarse: su vida y su estado nuevos, y el evento que lo cuenta (con lo que paga y si lo tumbo). */
export interface EmptiedStatue {
  readonly hp: number;
  readonly statue: Statue;
  readonly event: Extract<CombatEvent, { type: 'statueRefilled' }>;
}

/**
 * El jefe dormido `enemy` (`startHp`, su vida al aparecer) se vacia con `plants` sembradas: vuelve lleno y crece por cada pieza
 * que dispara (cada disparadora y, desde T-064, BA-07, cada ballesta; `isFiringPiece`, menos la antiaerea, que a el no le hace nada, T-118) como diga su regla (`refilledMaxHp`),
 * y paga lo suyo: lo que faltaba por salir con el extra si lo tumba (`toppleEndsRound`) o, si no, su `sleep.reward`.
 */
export function emptyStatue(
  state: Pick<MatchState, 'outbreak' | 'round'>,
  enemy: Enemy & { readonly kind: SleeperKind },
  startHp: number,
  plants: readonly (readonly (Sown | null)[])[],
): EmptiedStatue {
  const current = enemy.statue as Statue;
  const rules = SLEEPERS[enemy.kind];
  const shooters = plants.reduce((sum, lane) => sum + lane.filter((sown) => isFiringPiece(sown) && sown.kind !== 'antiair').length, 0);
  const maxHp = refilledMaxHp(rules, current.maxHp, startHp, shooters);
  const toppled = toppleEndsRound(state);
  const reward = toppled ? toppleReward(state, enemy.kind) : rules.sleep.reward;
  const at = { x: enemy.x, y: enemy.lane + 0.5 };
  return { hp: maxHp, statue: { ...current, maxHp, refills: current.refills + 1 }, event: { type: 'statueRefilled', enemyId: enemy.id, maxHp, reward, toppled, at } };
}
