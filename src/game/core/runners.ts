/**
 * Los recaderos del Refugio (T-077): en la preparacion de una ronda, quiza vuelven con monedas y Patty o Ada asoman a
 * decirlo. La tirada se hace al empezar la preparacion (`stepRound`) y el regalo espera en la partida (`MatchState.runners`)
 * hasta que el bocadillo sale de verdad: entonces se cobra (`claimRunnerGift`). Todo queda en la partida guardada, asi que
 * recargar no vuelve a tirar la misma preparacion ni quita un regalo que aun no se vio.
 *
 * Decidido por Carmine el 15 y el 16 dic 2026 (`docs/specs/10-taller-y-refugio.md`, parte 3; RF-11 y RC-01 a RC-04 de
 * T-077), con los numeros en `REFUGE.runners`:
 * - Con n recaderos al empezar el brote (`MatchState.jobs`): un % de posibilidades por cada uno, hasta un tope, y unas
 *   monedas por cada uno, hasta otro tope. Como mucho, unos regalos por brote. Sin nadie, nunca.
 * - Se tira en cada preparacion menos la de la ronda 1, que empieza con el saldo entero (RC-03).
 * - Lo traen Patty y Ada por turnos: el primero del brote, Patty (RC-01).
 * - El regalo sale despues de un comentario de la historia, nunca encima (RC-04): eso lo decide la interfaz. Si el ataque
 *   empieza antes de que se vea, sigue esperando a la preparacion siguiente; mientras espera, no se tira otro.
 */
import { REFUGE } from '../config/balance';
import type { MatchState } from './match';
import { workers, type Jobs } from './refuge';

/** Quien trae el regalo (RC-01). */
export type RunnerSpeaker = 'patty' | 'ada';

/** Por turnos, en este orden: el primer regalo del brote lo trae Patty y el segundo, Ada. */
export const RUNNER_SPEAKERS: readonly RunnerSpeaker[] = ['patty', 'ada'];

/** Un regalo de los recaderos que espera a salir. */
export interface RunnerGift {
  /** Monedas que trae. */
  readonly amount: number;
  /** Ronda (desde 0) en cuya preparacion se tiro. */
  readonly round: number;
  readonly speaker: RunnerSpeaker;
}

/** Los recaderos en una partida: lo tirado y lo dado. */
export interface Runners {
  /** Regalos del brote, cobrados o esperando: nunca mas de `REFUGE.runners.perOutbreak`. */
  readonly given: number;
  /** Ultima ronda (desde 0) en cuya preparacion ya se tiro; -1 si aun no se tiro ninguna. */
  readonly rolled: number;
  /** El regalo que espera a salir, o null. */
  readonly pending: RunnerGift | null;
}

export const NO_RUNNERS: Runners = { given: 0, rolled: -1, pending: null };

/** Posibilidades (en %) de que vuelvan con algo, con `count` recaderos. */
export function runnerChance(count: number): number {
  return Math.min(REFUGE.runners.maxChance, Math.max(0, count) * REFUGE.runners.chancePer);
}

/** Monedas que traen `count` recaderos. */
export function runnerCoins(count: number): number {
  return Math.min(REFUGE.runners.maxCoins, Math.max(0, count) * REFUGE.runners.coinsPer);
}

/** Quien trae el regalo numero `given` del brote (desde 0): Patty y Ada por turnos. */
export function runnerSpeaker(given: number): RunnerSpeaker {
  return RUNNER_SPEAKERS[Math.max(0, given) % RUNNER_SPEAKERS.length];
}

/**
 * ¿Se tira en la preparacion de la ronda `index`? Con alguien en los recaderos, desde la ronda que dice
 * `REFUGE.runners.fromRound` (RC-03), sin haber tirado ya en ella, sin pasar del tope de regalos y sin otro esperando.
 */
export function runnersRoll(jobs: Jobs, runners: Runners, index: number): boolean {
  return (
    workers(jobs, 'runners') > 0 &&
    index >= REFUGE.runners.fromRound &&
    index > runners.rolled &&
    runners.given < REFUGE.runners.perOutbreak &&
    runners.pending === null
  );
}

/**
 * Empieza la preparacion de la ronda `index`: si toca (`runnersRoll`), se tira el azar y, si sale, el regalo queda
 * esperando a salir. Si no toca, el mismo estado: sin recaderos no se gasta azar (la simulacion da lo mismo). No modifica
 * el estado recibido.
 */
export function rollRunners(state: MatchState, index: number, random: () => number = Math.random): MatchState {
  const { runners } = state;
  if (!runnersRoll(state.jobs, runners, index)) return state;
  const count = workers(state.jobs, 'runners');
  if (random() * 100 >= runnerChance(count)) return { ...state, runners: { ...runners, rolled: index } };
  const pending: RunnerGift = { amount: runnerCoins(count), round: index, speaker: runnerSpeaker(runners.given) };
  return { ...state, runners: { given: runners.given + 1, rolled: index, pending } };
}

/** El bocadillo del regalo ya se ve: sus monedas pasan al saldo. Sin regalo esperando, el mismo estado. */
export function claimRunnerGift(state: MatchState): MatchState {
  const gift = state.runners.pending;
  if (!gift) return state;
  return { ...state, balance: state.balance + gift.amount, runners: { ...state.runners, pending: null } };
}

// ---------------------------------------------------------------------------
// Lo guardado

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const isInt = (value: unknown, min: number, max: number): value is number => Number.isInteger(value) && (value as number) >= min && (value as number) <= max;

/** ¿Son unos recaderos validos para una partida guardada de un brote de `rounds` rondas? */
export function isRunners(value: unknown, rounds: number): value is Runners {
  if (!isRecord(value) || !isInt(value.given, 0, REFUGE.runners.perOutbreak) || !isInt(value.rolled, -1, rounds - 1)) return false;
  const { pending } = value;
  if (pending === null) return true;
  return (
    isRecord(pending) &&
    isInt(pending.amount, 1, REFUGE.runners.maxCoins) &&
    isInt(pending.round, 0, rounds - 1) &&
    RUNNER_SPEAKERS.includes(pending.speaker as RunnerSpeaker) &&
    value.given > 0
  );
}
