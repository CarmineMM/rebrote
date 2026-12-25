/**
 * A toda marcha (T-106, Carmine, 25 dic 2026): el poder que se investiga en la mesa de Patty y Ada (`RESEARCH`, cinco niveles,
 * semillas y engranajes) y se lleva al brote como un invento. Usarlo (`goFullThrottle`) no apunta a ninguna casilla: durante un
 * rato, todo lo que dispara, disparadoras y ballestas, tambien lo que se siembre mientras dura, pega mas y dispara mas seguido.
 *
 * Va en la partida (`MatchState.throttle`), no en cada planta. Su tiempo solo corre en el ataque, como el impulso de recolocar
 * (IP-03), y los dos se suman (`boostedRate` y `boostedDamage`, en `boost.ts`). Lo gasta `stepCombat`. Funciones puras.
 */
import { FULL_THROTTLE } from '../config/balance';
import { isFiringPiece } from './gadgets';
import type { MatchState } from './match';
import { powerBlocker, powerLevel, spend, type PowerBlocker } from './powers';

/** Lo que da mientras dura. */
export interface Throttle {
  /** Lo que le queda, en milisegundos de ataque. */
  readonly ms: number;
  /** Lo que dura entero, lo de su nivel: la vista mide con ello lo que queda. */
  readonly fullMs: number;
  /** Cadencia y dano de mas, en fraccion (0,7 pega un 70 % mas). */
  readonly fireRate: number;
  readonly damage: number;
}

/** Una fraccion en centesimas: 0,7 por 3 es 2,1, sin restos. */
const hundredths = (value: number): number => Math.round(value * 100) / 100;

/** Lo que da en el nivel `level`, recien usado: cada nivel suma lo mismo que el 1, y su tiempo sube `msPerLevel`. */
export function fullThrottleAt(level: number): Throttle {
  const ms = FULL_THROTTLE.ms + (level - 1) * FULL_THROTTLE.msPerLevel;
  return { ms, fullMs: ms, fireRate: hundredths(level * FULL_THROTTLE.fireRatePerLevel), damage: hundredths(level * FULL_THROTTLE.damagePerLevel) };
}

/** Por que no se puede usar: lo del poder, o no hay nada que dispare (asi no se pierde la unica carga). */
export type ThrottleBlocker = PowerBlocker | 'no-plant';

export function throttleBlocker(state: MatchState): ThrottleBlocker | null {
  return powerBlocker(state, 'fullThrottle') ?? (state.plants.some((lane) => lane.some(isFiringPiece)) ? null : 'no-plant');
}

/** Lo pone en marcha con lo de su nivel. Gasta una carga. */
export function goFullThrottle(state: MatchState): MatchState {
  const blocker = throttleBlocker(state);
  if (blocker) throw new Error(`No se puede ir a toda marcha: ${blocker}`);
  return spend({ ...state, throttle: fullThrottleAt(powerLevel(state, 'fullThrottle')) }, 'fullThrottle');
}

/** Lo que queda tras `dtMs`: solo se gasta en el ataque. Null sin el, o al acabarse. */
export function wearThrottle({ throttle, round }: Pick<MatchState, 'throttle' | 'round'>, dtMs: number): Throttle | null {
  if (!throttle || round.phase !== 'attack') return throttle;
  const ms = throttle.ms - dtMs;
  return ms > 0 ? { ...throttle, ms } : null;
}

/** ¿Es el de una partida guardada? Con tiempo por delante, sin pasar del entero, y lo que da. */
export function isThrottle(value: unknown): value is Throttle {
  if (typeof value !== 'object' || value === null) return false;
  const { ms, fullMs, fireRate, damage } = value as Record<string, unknown>;
  const amount = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0;
  return amount(ms) && ms > 0 && amount(fullMs) && ms <= fullMs && amount(fireRate) && amount(damage);
}
