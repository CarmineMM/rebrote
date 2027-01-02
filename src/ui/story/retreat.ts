/**
 * El ritmo de la derrota obligada en pantalla (T-124, `RETREAT`): lo que se queda el grito de Boxer, lo que tarda el negro y lo que tarda en abrirse.
 *
 * Lo pinta `RetreatCall`. Los estilos usan las mismas duraciones (`.retreat-veil`, en `src/styles/story.css`).
 */
import { typingDuration } from './typewriter';

/** `shout`: el grito. `dark`: se va a negro. `gone`: negro, a la espera del Invernadero. `light`: se abre. */
export type RetreatPhase = 'idle' | 'shout' | 'dark' | 'gone' | 'light';

export const RETREAT = {
  /** Lo que tarda en empezar a hablar: antes suena la llamada. */
  speakMs: 260,
  /** Lo que se queda el grito, ya dicho entero. */
  holdMs: 1_500,
  darkMs: 900,
  lightMs: 700,
} as const;

/** Lo que dura el grito antes de empezar a oscurecer: se dice entero y queda tiempo de leerlo. */
export function retreatShoutMs(line: string): number {
  return RETREAT.speakMs + typingDuration(line) + RETREAT.holdMs;
}
