/**
 * Los animos al usar un invento o un ingenio (T-127): quien lo hizo lo celebra en un bocadillo pequeno, sin parar el juego.
 *
 * Cada uno, solo la primera vez que el jugador lo usa: Patty, sus inventos; Ada, sus ingenios. A toda marcha, que es de las dos, lo
 * celebran a coro y siempre: la primera vez con su frase y despues con otra al azar, nunca la misma dos veces seguidas. Sin React ni
 * Phaser: aqui solo quien habla, cuando y que frase. Los textos, en `story.praise` de `src/i18n/`; lo pone en pantalla `usePraise.ts`.
 */
import type { PowerId } from '../../game/core/powers';
import type { CharacterId } from '../../game/view/characters/design';
import type { Dictionary } from '../../i18n';
import type { RemarkPace } from './remarks';

/** Quien celebra cada uno, y quien le hace coro si lo hicieron entre dos. Uno nuevo necesita el suyo: si falta, no compila. */
export const PRAISE_BY: Readonly<Record<PowerId, readonly [CharacterId, CharacterId?]>> = {
  relocate: ['patty'],
  grenade: ['patty'],
  iceWall: ['patty'],
  gearWheel: ['ada'],
  caltrops: ['ada'],
  firecracker: ['ada'],
  fullThrottle: ['patty', 'ada'],
};

/** Los que se celebran siempre, no solo la primera vez. */
type AlwaysPraised = keyof Dictionary['story']['praise']['again'];

/** Un animo: por que invento es y, si no es el primero, cual de sus otras frases dice. */
export interface Praise {
  readonly power: PowerId;
  /** Null, la frase de la primera vez; si no, la posicion en `story.praise.again`. */
  readonly again: number | null;
}

/** Como se apunta en lo visto del jugador (`Progress.story`, junto a las viñetas y los comentarios). */
export const praiseKey = (power: PowerId): string => `praise:${power}`;

/** Las frases de despues de la primera vez, o null si solo se celebra una vez. */
function laterLines(t: Dictionary, power: PowerId): readonly string[] | null {
  const { again } = t.story.praise;
  return power in again ? again[power as AlwaysPraised] : null;
}

/**
 * El animo que toca al usar `power`, o null si ya se celebro y no es de los de siempre. `last` es la frase que salio la ultima vez, que
 * no se repite; `random` en [0, 1), como Math.random.
 */
export function praiseFor(t: Dictionary, power: PowerId, seen: readonly string[], last: number | null = null, random: () => number = Math.random): Praise | null {
  if (!seen.includes(praiseKey(power))) return { power, again: null };
  const lines = laterLines(t, power);
  if (!lines) return null;
  const options = lines.map((_, i) => i).filter((i) => i !== last);
  return { power, again: options[Math.floor(random() * options.length)] };
}

/** Lo que dice, en el idioma de `t`. */
export function praiseText(t: Dictionary, { power, again }: Praise): string {
  return again === null ? t.story.praise.first[power] : (laterLines(t, power)?.[again] ?? '');
}

/** El ritmo de un animo: sale casi en el acto y dura menos que un comentario, porque suele pillar en pleno ataque. */
export const PRAISE_PACE: RemarkPace = { delayMs: 300, onScreenMs: 3600, minHoldMs: 2000 };
