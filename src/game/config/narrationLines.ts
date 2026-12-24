/**
 * Lo que dura y donde calla cada voz grabada (T-104). Generado por `npm run audio` (`scripts/audio/narration.ts`): no se
 * edita a mano. El ritmo se cambia en `narration.ts`, y el guion, en `scripts/audio/narrationManifest.ts`.
 */
import type { NarrationLanguage } from './narration';

/** Una frase ya fabricada. */
export interface NarrationLine {
  /** Huella de su archivo: cambia con la grabacion y con como se fabrica. */
  readonly key: string;
  /** Lo que dura, en s. */
  readonly seconds: number;
  /** El ritmo con que se fabrico: un test lo compara con `NARRATION_VOICES`. */
  readonly tempo: number;
  readonly maxPauseMs: number;
  /** Donde calla, en s desde el principio: de cuando a cuando. */
  readonly pauses: readonly (readonly [number, number])[];
}

/** Cada frase, por idioma, secuencia y paso (`STORIES`). */
export const NARRATION_LINES: Readonly<Record<NarrationLanguage, Readonly<Record<string, Readonly<Record<string, NarrationLine>>>>>> = {
  es: {
    rebellion: {
      creeper: { key: '1c8ce8ed', seconds: 14.35, tempo: 1, maxPauseMs: 1200, pauses: [[0.88, 1.14], [1.72, 2.44], [4.6, 4.9], [7.68, 8.38], [8.96, 9.96], [10.56, 11.32], [11.98, 12.32], [12.74, 12.92], [14.12, 14.35]] },
      ai: { key: '2615f8c9', seconds: 12.93, tempo: 1, maxPauseMs: 1200, pauses: [[1.5, 1.82], [4.7, 5.42], [6.6, 6.84], [7.52, 8.46], [10.28, 11.12], [12.5, 12.93]] },
      factory: { key: '6287347b', seconds: 11.71, tempo: 1, maxPauseMs: 1200, pauses: [[2.06, 2.86], [4.5, 5.36], [6.46, 7.24], [8.6, 8.76], [8.8, 9.92], [11.42, 11.71]] },
      chips: { key: '796b7715', seconds: 7.82, tempo: 1, maxPauseMs: 1200, pauses: [[0.6, 0.82], [2.66, 3.78], [4.98, 5.4], [6.04, 6.38]] },
      refuge: { key: '5583e3cf', seconds: 10.77, tempo: 1, maxPauseMs: 1200, pauses: [[0.54, 0.96], [1.94, 2.26], [3.76, 4.44], [5.24, 5.8], [6.44, 7.16], [8.32, 9.08], [9.46, 9.94]] },
      plants: { key: '7dd82372', seconds: 15.61, tempo: 1, maxPauseMs: 1200, pauses: [[2.84, 3.38], [4.36, 4.6], [5.44, 6.14], [7.14, 7.4], [10.38, 10.74], [11.76, 12.14], [12.52, 12.94], [15.2, 15.61]] },
    },
  },
  en: {
    rebellion: {
      creeper: { key: '7942e3ab', seconds: 9.328, tempo: 1, maxPauseMs: 320, pauses: [[0.98, 1.3], [3.4, 3.72], [6.12, 6.44], [6.92, 7.26], [8.24, 8.42]] },
      ai: { key: 'bc143fd7', seconds: 9.511, tempo: 1, maxPauseMs: 320, pauses: [[0.84, 1.16], [3.56, 3.88], [5.88, 6.2], [7.16, 7.5], [8.62, 8.94]] },
      factory: { key: 'e19e4a62', seconds: 10.31, tempo: 1, maxPauseMs: 320, pauses: [[2.1, 2.42], [4.16, 4.5], [6.54, 6.86], [8.48, 8.8], [10.08, 10.31]] },
      chips: { key: 'f5e76176', seconds: 5.637, tempo: 1, maxPauseMs: 320, pauses: [[2.54, 2.88], [4.16, 4.54]] },
      refuge: { key: '0e83346e', seconds: 6.893, tempo: 1, maxPauseMs: 320, pauses: [[0.88, 1.18], [2.64, 2.96], [3.72, 3.92], [4.46, 4.78], [5.78, 6.1]] },
      plants: { key: 'ae7efd37', seconds: 12.561, tempo: 1, maxPauseMs: 320, pauses: [[0.76, 0.94], [2.02, 2.34], [3.78, 4.1], [6.86, 7.18], [8.04, 8.36], [9.42, 9.74], [10.24, 10.56], [10.84, 11.16]] },
    },
  },
};
