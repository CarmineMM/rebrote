/**
 * La ayuda de Boxer (pedida por Carmine el 17 dic 2026): una vez por partida, Boxer regala monedas en los brotes que lo dicen.
 *
 * Cuando y cuantas es un dato del brote (`OutbreakScript.boxerHelp`). En el 3, la primera vez que Brain llega a lo sembrado y se para a morder
 * (un escudo lo descubre o le da su primer mordisco). En el 12 (T-121), nada mas empezar: la partida nace con la ayuda esperando.
 * Boxer asoma con su frase y las monedas, en el bocadillo de los comentarios, sin parar el juego.
 * Como el regalo de los recaderos (`runners.ts`), espera en la partida (`MatchState.boxerHelp`) hasta que el bocadillo sale
 * de verdad: entonces se cobra (`claimBoxerHelp`). Queda en la partida guardada, asi que recargar no la da dos veces.
 */
import type { CombatEvent } from './combatEvents';
import type { CombatStep } from './combat';
import type { MatchState } from './match';
import { outbreakScript, type OutbreakId } from './outbreaks';

/** Sin dar aun, esperando a que salga el bocadillo o ya cobrada. */
export type BoxerHelp = 'none' | 'pending' | 'claimed';

export const BOXER_HELP_STATES: readonly BoxerHelp[] = ['none', 'pending', 'claimed'];

/** Las monedas que regala en ese brote. En los que no ayuda, 0. */
export const boxerHelpCoins = (outbreak: OutbreakId): number => outbreakScript(outbreak).boxerHelp?.coins ?? 0;

/** Como empieza la ayuda en una partida nueva: esperando si su brote la da al empezar y es la ronda 1 (`roundIndex` 0); si no, sin dar. */
export function initialBoxerHelp(outbreak: OutbreakId, roundIndex: number): BoxerHelp {
  return outbreakScript(outbreak).boxerHelp?.when === 'start' && roundIndex === 0 ? 'pending' : 'none';
}

/** ¿Se paro Brain a morder en este paso? Un escudo lo descubre al pararlo y luego lo muerde: vale lo que llegue antes. */
export function brainBit(state: MatchState, events: readonly CombatEvent[]): boolean {
  const isBrain = (id: number) => state.enemies.some((enemy) => enemy.id === id && enemy.kind === 'brain');
  return events.some((event) => (event.type === 'bite' || (event.type === 'revealed' && event.cause === 'shield')) && isBrain(event.enemyId));
}

/** Tras un paso del combate: si Brain se paro a morder por primera vez, la ayuda queda esperando. No modifica el paso recibido. */
export function stepBoxerHelp(step: CombatStep): CombatStep {
  if (step.state.boxerHelp !== 'none' || outbreakScript(step.state.outbreak).boxerHelp?.when !== 'brainBite' || !brainBit(step.state, step.events)) return step;
  return { ...step, state: { ...step.state, boxerHelp: 'pending' } };
}

/** El bocadillo de Boxer ya se ve: sus monedas pasan al saldo. Sin ayuda esperando, el mismo estado. */
export function claimBoxerHelp(state: MatchState): MatchState {
  if (state.boxerHelp !== 'pending') return state;
  return { ...state, balance: state.balance + boxerHelpCoins(state.outbreak), boxerHelp: 'claimed' };
}

/** ¿Es una ayuda valida para una partida guardada? */
export const isBoxerHelp = (value: unknown): value is BoxerHelp => BOXER_HELP_STATES.includes(value as BoxerHelp);
