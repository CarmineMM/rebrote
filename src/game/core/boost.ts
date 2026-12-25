/**
 * El impulso de recolocar (T-105, Carmine, 24 dic 2026): lo que se recoloca con el invento en el nivel 5 o mas dispara mas
 * seguido un rato y, en el 10, tambien pega mas (`RELOCATE.boost`). Lo llevan la disparadora y la ballesta (`Plant.boost`,
 * `Crossbow.boost`).
 *
 * Su tiempo solo corre durante el ataque (IP-03): recolocar en la preparacion no lo gasta, y lo que sobra al acabar la ronda
 * vale en la siguiente. Funciones puras; las usan `powers.ts` (lo da), `combat.ts` (lo aplica y lo gasta) y `match.ts` (al
 * fusionar).
 */
import { RELOCATE } from '../config/balance';

/** Un impulso en marcha. */
export interface Boost {
  /** Lo que le queda, en milisegundos de ataque. */
  readonly ms: number;
  /** Cadencia de mas, en fraccion: 0,4 dispara un 40 % mas seguido. */
  readonly fireRate: number;
  /** Dano de mas, en fraccion. 0 si solo da cadencia. */
  readonly damage: number;
}

/** Lo que puede llevar impulso. */
export interface Boosted {
  readonly boost?: Boost;
}

/** El impulso con `milestones` niveles con premio alcanzados (0 antes del 5, 1 desde el 5 y 2 desde el 10), o null si no da. */
export function boostAt(milestones: number): Boost | null {
  if (milestones <= 0) return null;
  const last = RELOCATE.boost.tiers.length;
  return { ms: RELOCATE.boost.ms, ...RELOCATE.boost.tiers[Math.min(milestones, last) - 1] };
}

/** Lo que da A toda marcha a todo lo que dispara (T-106, `throttle.ts`), o null si no esta en marcha. */
type Garden = Pick<Boost, 'fireRate' | 'damage'> | null;

/** Por cuanto se multiplica la cadencia de `piece`: 1 sin impulso. Lo de A toda marcha (`garden`) se suma, no multiplica. */
export function boostedRate(piece: Boosted, garden: Garden = null): number {
  return 1 + (piece.boost?.fireRate ?? 0) + (garden?.fireRate ?? 0);
}

/** Por cuanto se multiplica el dano de `piece`: 1 sin impulso. Lo de A toda marcha (`garden`) se suma, no multiplica. */
export function boostedDamage(piece: Boosted, garden: Garden = null): number {
  return 1 + (piece.boost?.damage ?? 0) + (garden?.damage ?? 0);
}

/** `piece` tras `dtMs` de ataque: su impulso dura menos o, si se acaba, ya no lo lleva. Sin impulso, la misma. */
export function wearBoost<T extends Boosted>(piece: T, dtMs: number): T {
  if (!piece.boost) return piece;
  const ms = piece.boost.ms - dtMs;
  if (ms > 0) return { ...piece, boost: { ...piece.boost, ms } };
  const { boost: _spent, ...rest } = piece;
  return rest as T;
}

/** El impulso que se queda una fusion: de los de las dos plantas, el que mas dura. No se suman. */
export function longestBoost(a: Boosted, b: Boosted): Boost | undefined {
  if (!a.boost || !b.boost) return a.boost ?? b.boost;
  return a.boost.ms >= b.boost.ms ? a.boost : b.boost;
}

/** ¿Es un impulso de la partida guardada? Con tiempo por delante, sin pasar del entero. */
export function isBoost(value: unknown): value is Boost {
  if (typeof value !== 'object' || value === null) return false;
  const { ms, fireRate, damage } = value as Record<string, unknown>;
  const fraction = (n: unknown): boolean => typeof n === 'number' && Number.isFinite(n) && n >= 0;
  return typeof ms === 'number' && ms > 0 && ms <= RELOCATE.boost.ms && fraction(fireRate) && fraction(damage);
}
