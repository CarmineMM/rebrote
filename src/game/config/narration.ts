/**
 * Voces grabadas de las cinematicas (T-104, ADR-0032): el ritmo de cada voz y como se mezclan con la musica.
 *
 * Lo que se fabrica con cada grabacion (duracion, pausas y huella) lo escribe `npm run audio` en `narrationLines.ts`; el
 * guion grabado esta en `scripts/audio/narrationManifest.ts` y los originales, en `audio-lab/voces/`. El motor es
 * `src/game/audio/narration.ts` y las reglas, `narrationCues.ts`. Como los efectos, estos numeros no van en `balance.ts`.
 */

/** Idiomas con voz: los del juego (`Language`; un test lo comprueba). */
export type NarrationLanguage = 'es' | 'en';

/** Como se fabrica una voz. Cambiarlo pide volver a pasar `npm run audio` (un test avisa si no se hizo). */
export interface NarrationPace {
  /** Velocidad: 1, la del original. Se aplica sin cambiar el tono (`atempo`), nunca al reproducir. */
  readonly tempo: number;
  /** Lo mas que dura una pausa, en ms: las que pasan de aqui se recortan. */
  readonly maxPauseMs: number;
}

export interface NarrationVoice extends NarrationPace {
  /** Lo que cambia en un plano, por `<secuencia>.<paso>`: si al recortar se pierde una pausa hecha a proposito. */
  readonly lines?: Readonly<Record<string, Partial<NarrationPace>>>;
}

/**
 * El ritmo de cada voz, por idioma y personaje, elegido de oido por Carmine y sin acelerar. La espanola (24 dic 2026) va como
 * se grabo: ninguna de sus pausas llega al tope, porque recortarlas la hacia sonar con prisa. La inglesa, con pausas cortas (VZ-02).
 */
export const NARRATION_VOICES: Readonly<Record<NarrationLanguage, Readonly<Record<string, NarrationVoice>>>> = {
  es: { boxer: { tempo: 1, maxPauseMs: 1200 } },
  en: { boxer: { tempo: 1, maxPauseMs: 320 } },
};

/** El ritmo de un plano: el de su voz, con lo que ese plano cambie. */
export function narrationPace(language: NarrationLanguage, speaker: string, line: string): NarrationPace {
  const voice = NARRATION_VOICES[language][speaker];
  if (!voice) throw new Error(`Sin voz para ${speaker} en ${language}: anadela a NARRATION_VOICES`);
  return { tempo: voice.lines?.[line]?.tempo ?? voice.tempo, maxPauseMs: voice.lines?.[line]?.maxPauseMs ?? voice.maxPauseMs };
}

/** Mezcla y ritmo de las voces en el juego. */
export const NARRATION = {
  /** Volumen de "Voces" al empezar, de 0 a 100: por encima de los efectos y la musica, que se entienda cada palabra. */
  defaultVolume: 80,
  /** Ganancia antes del compresor final (el de los efectos), con el control al maximo. */
  gain: 1,
  /**
   * La musica mientras se ve una cinematica con voz (VZ-03, PROVISIONAL, a ajustar de oido): por cuanto se multiplica entre
   * frases y mientras habla (la mitad de lo de entre frases).
   */
  musicBetween: 1.5,
  musicSpeaking: 0.75,
  /** Lo que tarda la musica en bajar cuando empieza a hablar y en subir cuando calla (constante de tiempo, en ms). */
  duckMs: 140,
  riseMs: 420,
  /** Lo que espera a pasar de plano cuando ya se callo, en ms (VZ-04). */
  holdMs: 900,
  /** Fundido al cortarla: al pasar de plano a media frase, en pausa o al bajar "Voces" a 0. */
  fadeMs: 120,
  /** Si no avanza en este tiempo (el telefono corto el audio), ese plano sigue sin voz, en ms. */
  stalledMs: 1500,
  /** Version de como se fabrican los archivos: va en su huella. Se sube si cambia la fabrica sin cambiar el ritmo. */
  fileVersion: 1,
  /** Carpeta de los archivos, dentro de `public/`: `<idioma>/<secuencia>-<paso>.<ogg|mp3>`. */
  folder: 'audio/voz/',
} as const;
