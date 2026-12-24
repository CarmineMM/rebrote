import { describe, expect, it } from 'vitest';
import { NARRATION_LANGUAGES, NARRATION_MANIFEST, recordingFile } from '../../../scripts/audio/narrationManifest';
import { narrationPath, spokenEnd } from '../../game/audio/narrationCues';
import { narrationPace } from '../../game/config/narration';
import { NARRATION_LINES } from '../../game/config/narrationLines';
import { text } from '../../i18n';
import { STORIES, isSpoken, stepText, type StoryId } from './stories';
import { glyphs, shownAt, voicedTimes } from './typewriter';

/** Los archivos que hay (solo sus nombres) y lo que pesan los del juego, en base64. */
const RECORDINGS = Object.keys(import.meta.glob('../../../audio-lab/voces/*.wav'));
const BUILT = import.meta.glob<string>('../../../public/audio/voz/**/*.{ogg,mp3}', { query: '?inline', import: 'default', eager: true });

const lines = NARRATION_LANGUAGES.flatMap((language) =>
  Object.entries(NARRATION_MANIFEST).flatMap(([story, steps]) => steps.map((recorded, index) => ({ language, story: story as StoryId, index, recorded, name: `${language} ${story}.${recorded.step}` }))),
);

describe('el guion grabado (T-104)', () => {
  it.each(lines)('$name: se grabo lo que dice el texto del juego, y lo dice quien debe', ({ language, story, index, recorded }) => {
    const step = STORIES[story as keyof typeof STORIES][index];
    expect(step.id).toBe(recorded.step);
    expect(isSpoken(step) && step.speaker).toBe(recorded.speaker);
    // Si falla: el texto cambio y la voz sigue diciendo lo de antes. Hay que volver a grabar ese plano ("Voz nueva", sonido.md).
    expect(stepText(text(language), story, step, null)).toBe(recorded.text[language]);
  });

  it.each(lines)('$name: esta su original, se fabrico con el ritmo de ahora y estan sus archivos', ({ language, story, index, recorded }) => {
    expect(RECORDINGS.some((path) => path.endsWith(`/${recordingFile(language, story, index)}`))).toBe(true);
    const line = NARRATION_LINES[language][story][recorded.step];
    // Si falla: cambio NARRATION_VOICES y falta pasar `npm run audio`.
    expect({ tempo: line.tempo, maxPauseMs: line.maxPauseMs }).toEqual(narrationPace(language, recorded.speaker, `${story}.${recorded.step}`));
    for (const format of ['ogg', 'mp3'] as const) {
      const file = narrationPath({ language, story, step: recorded.step }, format).split('?')[0];
      expect(BUILT[`../../../public/${file}`], file).toBeDefined();
    }
  });

  it('una secuencia con voz la tiene en todos sus pasos', () => {
    for (const [story, steps] of Object.entries(NARRATION_MANIFEST)) expect(steps.map((s) => s.step)).toEqual(STORIES[story as keyof typeof STORIES].map((s) => s.id));
  });

  it('los planos de un idioma pesan menos de 1 MB en cada formato', () => {
    for (const language of NARRATION_LANGUAGES) {
      for (const format of ['ogg', 'mp3']) {
        const files = Object.entries(BUILT).filter(([path]) => path.includes(`/voz/${language}/`) && path.endsWith(format));
        const bytes = files.reduce((sum, [, data]) => sum + (data.length - data.indexOf(',') - 1) * 0.75, 0);
        expect(bytes).toBeGreaterThan(0);
        expect(bytes).toBeLessThan(1_000_000);
      }
    }
  });
});

describe('el texto al paso de la voz (T-104)', () => {
  it.each(lines)('$name: las letras salen en orden y la ultima, con la ultima palabra', ({ language, story, recorded }) => {
    const line = NARRATION_LINES[language][story][recorded.step];
    const said = recorded.text[language];
    const times = voicedTimes(said, line);
    expect(times).toHaveLength(glyphs(said).length);
    for (let i = 1; i < times.length; i++) expect(times[i]).toBeGreaterThanOrEqual(times[i - 1]);
    expect(Math.abs((times.at(-1) ?? 0) - spokenEnd(line))).toBeLessThan(500);
    expect(shownAt(times, spokenEnd(line))).toBe(times.length);
    expect(shownAt(times, 0)).toBeLessThanOrEqual(1);
  });

  it('cada fin de frase espera a su pausa: el texto no se adelanta a la voz', () => {
    // Primera frase dicha despacio: sin atarla a su pausa, el texto ya iria por la segunda.
    const line = { key: '', seconds: 4, tempo: 1, maxPauseMs: 320, pauses: [[2, 2.5]] as const };
    const times = voicedTimes('Hola a ti. Y ahora, todo lo demas.', line);
    expect(shownAt(times, 2200)).toBe('Hola a ti.'.length);
  });

  it('en una pausa el texto espera, y un ano escrito en cifras tarda lo que se tarda en decirlo', () => {
    const line = { key: '', seconds: 3, tempo: 1, maxPauseMs: 320, pauses: [[1, 2]] as const };
    const times = voicedTimes('abcdefgh', line);
    expect(shownAt(times, 1100)).toBe(shownAt(times, 1900));
    const digits = voicedTimes('ab 1971 cd', { ...line, pauses: [] });
    expect(digits[4] - digits[3]).toBeGreaterThan(4 * (digits[1] - digits[0]));
  });
});
