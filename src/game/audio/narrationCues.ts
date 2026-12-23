/**
 * Las reglas de las voces grabadas de las cinematicas (T-104, ADR-0032), sin Web Audio: que frase hay, cuando habla y
 * cuando calla, cuando pasa de plano, como baja la musica y que se prepara. El motor es `narration.ts`.
 */
import { NARRATION, type NarrationLanguage } from '../config/narration';
import { NARRATION_LINES, type NarrationLine } from '../config/narrationLines';
import type { AudioFormat } from './voices';

/** Una frase grabada: el paso de una secuencia (`STORIES`) en un idioma. */
export interface NarrationId {
  readonly language: NarrationLanguage;
  readonly story: string;
  readonly step: string;
}

export const narrationKey = ({ language, story, step }: NarrationId): string => `${language}/${story}-${step}`;

/** Lo que se sabe de una frase, o null si no esta grabada. */
export const narrationLine = ({ language, story, step }: NarrationId): NarrationLine | null => NARRATION_LINES[language]?.[story]?.[step] ?? null;

/** Las frases de una secuencia en un idioma, en orden; ninguna si no tiene voz. */
export const narrationLinesOf = (story: string, language: NarrationLanguage): NarrationId[] =>
  Object.keys(NARRATION_LINES[language]?.[story] ?? {}).map((step) => ({ language, story, step }));

export const hasNarration = (story: string, language: NarrationLanguage): boolean => narrationLinesOf(story, language).length > 0;

/** Ruta de una frase dentro de la web (sin la base de Vite), con su huella. */
export function narrationPath(id: NarrationId, format: AudioFormat): string {
  return `${NARRATION.folder}${narrationKey(id)}.${format}?v=${narrationLine(id)?.key ?? ''}`;
}

/** Todas las frases de ahora, en todos los idiomas y formatos: lo guardado que no sea una de estas, sobra. */
export function allNarrationPaths(): string[] {
  return (Object.keys(NARRATION_LINES) as NarrationLanguage[]).flatMap((language) =>
    Object.keys(NARRATION_LINES[language]).flatMap((story) =>
      narrationLinesOf(story, language).flatMap((id) => (['ogg', 'mp3'] as const).map((format) => narrationPath(id, format))),
    ),
  );
}

/** Los tramos en que habla, en ms: lo que queda entre pausa y pausa. */
export function spokenSpans(line: NarrationLine): [number, number][] {
  const spans: [number, number][] = [];
  let from = 0;
  for (const [start, end] of line.pauses) {
    if (start > from) spans.push([from * 1000, start * 1000]);
    from = end;
  }
  if (from < line.seconds) spans.push([from * 1000, line.seconds * 1000]);
  return spans;
}

/** Cuando dice la ultima palabra, en ms desde el principio. */
export const spokenEnd = (line: NarrationLine): number => spokenSpans(line).at(-1)?.[1] ?? 0;

/** Si esta hablando a los `ms`: en las pausas largas la boca se cierra. */
export const isSpeaking = (line: NarrationLine, ms: number): boolean => spokenSpans(line).some(([from, to]) => ms >= from && ms < to);

/**
 * Si ya toca pasar de plano (VZ-04): se callo hace `NARRATION.holdMs`. `ms` es lo que lleva la voz; `shotMs`, lo que lleva
 * el plano, que tampoco pasa antes de `actionMs`, cuando acaba lo que se ve y suena en el.
 */
export const narrationAdvances = (line: NarrationLine, ms: number, shotMs: number, actionMs: number): boolean =>
  ms >= spokenEnd(line) + NARRATION.holdMs && shotMs >= actionMs;

/** La musica durante una cinematica: sin voz (`off`), entre frases o con alguien hablando. */
export type NarrationMood = 'off' | 'between' | 'speaking';

/** Por cuanto se multiplica la musica y lo que tarda en llegar ahi, en ms (VZ-03). */
export function narrationMix(mood: NarrationMood): { readonly level: number; readonly ms: number } {
  if (mood === 'speaking') return { level: NARRATION.musicSpeaking, ms: NARRATION.duckMs };
  return { level: mood === 'between' ? NARRATION.musicBetween : 1, ms: NARRATION.riseMs };
}

/** Lo que hay que tener a mano: lo que va a sonar ya, decodificado; lo que quiza suene, solo descargado. */
export interface NarrationNeed {
  readonly ready: readonly NarrationId[];
  readonly download: readonly NarrationId[];
}

/**
 * Que voces se preparan. `playing` es la secuencia en pantalla; `ahead`, las que pueden salir pronto (al vencer al jefe, en
 * su ronda; las pendientes, al entrar al Invernadero), y `replayable`, las ya vistas que se pueden volver a ver desde donde
 * esta. Solo las del idioma del juego.
 */
export function narrationNeed(
  { playing, ahead, replayable }: { playing: string | null; ahead: readonly string[]; replayable: readonly string[] },
  language: NarrationLanguage,
): NarrationNeed {
  const soon = [...(playing ? [playing] : []), ...ahead].find((story) => hasNarration(story, language)) ?? null;
  return {
    ready: soon ? narrationLinesOf(soon, language) : [],
    download: replayable.filter((story) => story !== soon).flatMap((story) => narrationLinesOf(story, language)),
  };
}

/** Lo que dura la muestra de "Voces" en los ajustes, en s: hasta la primera pausa de fin de frase. */
export function sampleSeconds(line: NarrationLine): number {
  const stop = line.pauses.find(([from, to]) => from > 0 && to - from >= 0.25);
  return stop ? stop[0] + 0.1 : line.seconds;
}
