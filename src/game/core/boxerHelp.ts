/**
 * La ayuda de Boxer contra Brain (pedida por Carmine el 17 dic 2026): una vez por partida, Boxer regala monedas.
 *
 * Sale la primera vez que Brain llega a lo sembrado y se para a morder (un escudo lo descubre o le da su primer mordisco):
 * Boxer asoma con su frase y regala `BRAIN.boxerHelp.coins` monedas, en el bocadillo de los comentarios, sin parar el juego.
 * Como el regalo de los recaderos (`runners.ts`), espera en la partida (`MatchState.boxerHelp`) hasta que el bocadillo sale
 * de verdad: entonces se cobra (`claimBoxerHelp`). Queda en la partida guardada, asi que recargar no la da dos veces.
 */
import { BRAIN } from '../config/balance';
import type { CombatEvent } from './combatEvents';
import type { CombatStep } from './combat';
import type { MatchState } from './match';

/** Sin dar aun, esperando a que salga el bocadillo o ya cobrada. */
export type BoxerHelp = 'none' | 'pending' | 'claimed';

export const BOXER_HELP_STATES: readonly BoxerHelp[] = ['none', 'pending', 'claimed'];

/** ¿Se paro Brain a morder en este paso? Un escudo lo descubre al pararlo y luego lo muerde: vale lo que llegue antes. */
export function brainBit(state: MatchState, events: readonly CombatEvent[]): boolean {
  const isBrain = (id: number) => state.enemies.some((enemy) => enemy.id === id && enemy.kind === 'brain');
  return events.some((event) => (event.type === 'bite' || (event.type === 'revealed' && event.cause === 'shield')) && isBrain(event.enemyId));
}

/** Tras un paso del combate: si Brain se paro a morder por primera vez, la ayuda queda esperando. No modifica el paso recibido. */
export function stepBoxerHelp(step: CombatStep): CombatStep {
  if (step.state.boxerHelp !== 'none' || !brainBit(step.state, step.events)) return step;
  return { ...step, state: { ...step.state, boxerHelp: 'pending' } };
}

/** El bocadillo de Boxer ya se ve: sus monedas pasan al saldo. Sin ayuda esperando, el mismo estado. */
export function claimBoxerHelp(state: MatchState): MatchState {
  if (state.boxerHelp !== 'pending') return state;
  return { ...state, balance: state.balance + BRAIN.boxerHelp.coins, boxerHelp: 'claimed' };
}

/** ¿Es una ayuda valida para una partida guardada? */
export const isBoxerHelp = (value: unknown): value is BoxerHelp => BOXER_HELP_STATES.includes(value as BoxerHelp);
