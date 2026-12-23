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
      creeper: { key: '519c2c56', seconds: 9.777, tempo: 1, maxPauseMs: 320, pauses: [[0.62, 0.78], [1.2, 1.52], [3.82, 4.14], [6.3, 6.62], [7.18, 7.5], [8.34, 8.66]] },
      ai: { key: '8f897bfe', seconds: 8.764, tempo: 1, maxPauseMs: 320, pauses: [[1.38, 1.7], [4.06, 4.4], [5.52, 5.86], [7.6, 7.92], [8.58, 8.764]] },
      factory: { key: '1b3c7818', seconds: 10.174, tempo: 1, maxPauseMs: 320, pauses: [[0.48, 0.7], [2.3, 2.62], [3.14, 3.46], [3.92, 4.24], [5.28, 5.6], [6.86, 7.18], [8.54, 8.86]] },
      chips: { key: '104d5a41', seconds: 5.441, tempo: 1, maxPauseMs: 320, pauses: [[0.66, 0.98], [2.28, 2.6], [3.72, 4.06]] },
      refuge: { key: 'f934de4c', seconds: 7.427, tempo: 1, maxPauseMs: 320, pauses: [[0, 0.3], [1.72, 1.94], [3.12, 3.46], [4, 4.32], [4.8, 5.12], [6, 6.32], [7.2, 7.427]] },
      plants: { key: 'ea145883', seconds: 12.805, tempo: 1, maxPauseMs: 320, pauses: [[0, 0.34], [2.62, 2.96], [3.74, 4.06], [4.76, 5.08], [6.14, 6.46], [7.5, 7.82], [8.76, 9.1], [9.96, 10.3], [10.62, 10.96], [12.62, 12.805]] },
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
