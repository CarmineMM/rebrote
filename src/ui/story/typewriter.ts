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

/** Fin de frase o de media frase: ahi la voz se para de verdad. */
const STOPS = '.…:!?';
/** Una pausa es la de un signo si dura esto como poco y cae cerca de donde tocaria, en ms. */
const STOP_PAUSE_MS = 250;
const STOP_REACH_MS = 1300;

/**
 * Cuando sale cada letra si la frase la dice una voz grabada, en ms desde que empieza a hablar: repartidas en los tramos en
 * que habla, asi que en sus pausas el texto espera, y la ultima sale con la ultima palabra. Cada signo que corta la frase se
 * ata a su pausa, para que el texto no se adelante a una voz que va a ratos mas despacio.
 */
export function voicedTimes(text: string, line: NarrationLine): number[] {
  const chars = glyphs(text);
  /** Lo que pesa el texto hasta cada letra. */
  const before: number[] = [0];
  for (const char of chars) before.push(before[before.length - 1] + (/\d/.test(char) ? DIGIT_WEIGHT : 1));
  const spans = spokenSpans(line);
  if (spans.length === 0) return chars.map(() => 0);
  /** Lo hablado hasta el final de cada tramo, y al reves: a que hora se llega a algo hablado. */
  const spokenUntil = (ms: number) => spans.reduce((sum, [from, to]) => sum + Math.max(0, Math.min(ms, to) - from), 0);
  const timeOf = (spoken: number) => {
    let left = spoken;
    for (const [from, to] of spans) {
      if (left < to - from) return from + left;
      left -= to - from;
    }
    return spans[spans.length - 1][1];
  };
  const speaking = spokenUntil(Infinity);
  const total = before[chars.length];

  // Los puntos en que texto y voz coinciden: el principio, cada signo con su pausa y el final.
  const anchors = [{ weight: 0, spoken: 0 }];
  let lastPause = 0;
  chars.forEach((char, i) => {
    if (!STOPS.includes(char) || chars[i + 1] !== ' ') return;
    const expected = timeOf((before[i + 1] / total) * speaking);
    const pause = line.pauses
      .map(([from, to]) => ({ at: from * 1000, ms: (to - from) * 1000 }))
      .filter(({ at, ms }) => at > lastPause && ms >= STOP_PAUSE_MS && Math.abs(at - expected) <= STOP_REACH_MS)
      .sort((a, b) => Math.abs(a.at - expected) - Math.abs(b.at - expected))[0];
    if (!pause || spokenUntil(pause.at) >= speaking) return;
    lastPause = pause.at;
    anchors.push({ weight: before[i + 1], spoken: spokenUntil(pause.at) });
  });
  anchors.push({ weight: total, spoken: speaking });

  let k = 1;
  return chars.map((_, i) => {
    while (before[i] >= anchors[k].weight && k < anchors.length - 1) k++;
    const [a, b] = [anchors[k - 1], anchors[k]];
    return timeOf(a.spoken + ((before[i] - a.weight) / (b.weight - a.weight)) * (b.spoken - a.spoken));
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
