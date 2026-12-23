import { describe, expect, it } from 'vitest';
import { LANGUAGES } from '../../i18n';
import { MUSIC_URL_PATTERN, NARRATION_CACHE, MUSIC_CACHE, NARRATION_URL_PATTERN, PRECACHE_GLOBS } from '../../pwa/manifest';
import { NARRATION, NARRATION_VOICES } from '../config/narration';
import { NARRATION_LINES, type NarrationLine } from '../config/narrationLines';
import {
  allNarrationPaths,
  hasNarration,
  isSpeaking,
  narrationAdvances,
  narrationLinesOf,
  narrationMix,
  narrationNeed,
  narrationPath,
  sampleSeconds,
  spokenEnd,
  spokenSpans,
} from './narrationCues';

const line: NarrationLine = { key: 'k', seconds: 4, tempo: 1, maxPauseMs: 320, pauses: [[0, 0.2], [1, 1.3], [3.8, 4]] };

describe('las voces de las cinematicas (T-104)', () => {
  it('habla entre pausa y pausa, y acaba con la ultima palabra, no con el silencio de detras', () => {
    expect(spokenSpans(line)).toEqual([[200, 1000], [1300, 3800]]);
    expect(spokenEnd(line)).toBe(3800);
    expect([100, 500, 1100, 2000, 3900].map((ms) => isSpeaking(line, ms))).toEqual([false, true, false, true, false]);
  });

  it('pasa de plano 0,9 s despues de callarse (VZ-04), y nunca antes de que acabe lo que pasa en el plano', () => {
    expect(NARRATION.holdMs).toBe(900);
    expect(narrationAdvances(line, 4699, 9000, 0)).toBe(false);
    expect(narrationAdvances(line, 4700, 9000, 0)).toBe(true);
    expect(narrationAdvances(line, 4700, 7000, 7900)).toBe(false);
  });

  it('la musica sube entre frases y baja a la mitad de eso al hablar (VZ-03); sin voz, como siempre', () => {
    expect(narrationMix('off').level).toBe(1);
    expect(narrationMix('between').level).toBe(1.5);
    expect(narrationMix('speaking').level).toBe(narrationMix('between').level / 2);
  });

  it('prepara la secuencia en pantalla o la que puede salir pronto, solo en el idioma del juego', () => {
    const none = { playing: null, ahead: [], replayable: [] };
    const all = narrationLinesOf('rebellion', 'en');
    expect(all).toHaveLength(6);
    expect(narrationNeed(none, 'en')).toEqual({ ready: [], download: [] });
    expect(narrationNeed({ ...none, playing: 'rebellion' }, 'en')).toEqual({ ready: all, download: [] });
    expect(narrationNeed({ ...none, ahead: ['rebellion', 'creeperDown'] }, 'en').ready).toEqual(all);
    // Las que se pueden volver a ver se bajan, sin decodificarlas; las que no tienen voz, nada.
    expect(narrationNeed({ ...none, replayable: ['opening', 'rebellion'] }, 'en')).toEqual({ ready: [], download: all });
    expect(narrationNeed({ ...none, playing: 'leaving' }, 'en').ready).toEqual([]);
    expect(hasNarration('leaving', 'es')).toBe(false);
  });

  it('cada idioma del juego tiene su voz, y la muestra de los ajustes es la primera frase', () => {
    expect(Object.keys(NARRATION_VOICES).sort()).toEqual([...LANGUAGES].sort());
    for (const language of LANGUAGES) {
      const seconds = sampleSeconds(NARRATION_LINES[language].rebellion.creeper);
      expect(seconds).toBeGreaterThan(0.8);
      expect(seconds).toBeLessThan(2);
    }
  });

  it('cada archivo lleva su huella, en su cache y fuera de lo que se baja al instalar', () => {
    const paths = allNarrationPaths();
    expect(paths).toHaveLength(24);
    expect(new Set(paths).size).toBe(24);
    for (const path of paths) {
      expect(path).toMatch(/\?v=[0-9a-f]{8}$/);
      expect(`https://x/${path}`).toMatch(NARRATION_URL_PATTERN);
      expect(`https://x/${path}`).not.toMatch(MUSIC_URL_PATTERN);
    }
    expect(narrationPath({ language: 'es', story: 'rebellion', step: 'ai' }, 'ogg')).toMatch(/^audio\/voz\/es\/rebellion-ai\.ogg\?v=/);
    expect(NARRATION_CACHE).not.toBe(MUSIC_CACHE);
    expect(PRECACHE_GLOBS.some((glob) => glob.includes('voz') || glob.startsWith('audio/**'))).toBe(false);
  });
});
