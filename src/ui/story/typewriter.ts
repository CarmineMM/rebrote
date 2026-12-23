/**
 * Ritmo del texto de las viñetas (T-031, Y-07): sale letra a letra, con una pausa tras cada signo que corta la frase, y
 * un toque lo completa de golpe. Sin React: la viñeta pregunta cuantas letras se ven segun el tiempo que lleva. Con una
 * voz grabada (T-104), el texto va al paso de la voz (`voicedTimes`).
 */
import { spokenSpans } from '../../game/audio/narrationCues';
import type { NarrationLine } from '../../game/config/narrationLines';

export const TYPEWRITER = {
  /** Lo que tarda cada letra en salir, en ms. */
  msPerChar: 30,
  /** Pausa extra tras un signo seguido de espacio (o al final), en ms. */
  pauseMs: { '.': 280, '!': 280, '?': 280, '…': 320, ',': 130, ':': 170, ';': 170 } as Readonly<Record<string, number>>,
} as const;

/** Las letras de un texto como las ve el jugador (un emoji o una letra con tilde compuesta cuentan como una). */
export function glyphs(text: string): string[] {
  return Array.from(text);
}

/** Cuando sale cada letra, en ms desde que empieza la viñeta: la primera, enseguida. */
export function revealTimes(text: string): number[] {
  const chars = glyphs(text);
  const times: number[] = [];
  let t = 0;
  chars.forEach((char, i) => {
    times.push(t);
    t += TYPEWRITER.msPerChar;
    const next = chars[i + 1];
    if (next === undefined || next === ' ') t += TYPEWRITER.pauseMs[char] ?? 0;
  });
  return times;
}

/** Lo que cuenta cada cifra al repartir el texto en la voz: "1971" se dice "mil novecientos setenta y uno". */
const DIGIT_WEIGHT = 6;

/**
 * Cuando sale cada letra si la frase la dice una voz grabada, en ms desde que empieza a hablar: repartidas en los tramos en
 * que habla, asi que en sus pausas el texto espera, y la ultima sale con la ultima palabra.
 */
export function voicedTimes(text: string, line: NarrationLine): number[] {
  const weights = glyphs(text).map((char) => (/\d/.test(char) ? DIGIT_WEIGHT : 1));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const spans = spokenSpans(line);
  const speaking = spans.reduce((sum, [from, to]) => sum + to - from, 0);
  let before = 0;
  return weights.map((weight) => {
    let left = (before / total) * speaking;
    before += weight;
    for (const [from, to] of spans) {
      if (left < to - from) return from + left;
      left -= to - from;
    }
    return spans.at(-1)?.[1] ?? 0;
  });
}

/** Cuantas letras se ven al cabo de `elapsedMs`. */
export function typedLength(text: string, elapsedMs: number): number {
  return shownAt(revealTimes(text), elapsedMs);
}

/** Cuantas letras se ven al cabo de `elapsedMs`, con lo que tarda cada una en `times`. */
export function shownAt(times: readonly number[], elapsedMs: number): number {
  let count = 0;
  while (count < times.length && times[count] <= elapsedMs) count++;
  return count;
}

/** Lo que tarda en salir el texto entero, en ms. */
export function typingDuration(text: string): number {
  const times = revealTimes(text);
  return times.length ? times[times.length - 1] : 0;
}
