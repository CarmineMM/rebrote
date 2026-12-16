import { describe, expect, it } from 'vitest';
import { RUNNER_SPEAKERS, type RunnerGift } from '../../game/core/runners';
import { LANGUAGES, text } from '../../i18n';
import { runnerLine } from './remarks';

/** Las frases del regalo de los recaderos (T-077, RC-02): como los comentarios, cortas y con el nombre si lo hay. */
describe('las frases de los recaderos', () => {
  const gift = (speaker: RunnerGift['speaker'], round: number): RunnerGift => ({ amount: 50, round, speaker });

  it('Patty y Ada tienen las mismas frases en los dos idiomas, de 80 caracteres como mucho', () => {
    for (const language of LANGUAGES) {
      const t = text(language);
      for (const speaker of RUNNER_SPEAKERS) {
        expect(t.story.runners[speaker].length).toBe(text('es').story.runners[speaker].length);
        for (let round = 0; round < t.story.runners[speaker].length; round++) {
          for (const name of [null, 'Carmencita12']) {
            const line = runnerLine(t, gift(speaker, round), name);
            expect(line.length, `${language}.${speaker}.${round}`).toBeGreaterThan(0);
            expect(line.length, `${language}.${speaker}.${round}`).toBeLessThanOrEqual(80);
          }
        }
      }
    }
  });

  it('la frase sale de la ronda del regalo, asi no cambia al recargar', () => {
    const t = text('es');
    expect(runnerLine(t, gift('patty', 0), null)).toBe('¡Hemos conseguido esto! Úsalo bien.');
    expect(runnerLine(t, gift('patty', 3), null)).toBe(runnerLine(t, gift('patty', 0), null));
  });

  it('Ada dice el nombre del jugador, y sin el no deja un hueco', () => {
    const t = text('es');
    expect(runnerLine(t, gift('ada', 0), 'Rookie')).toBe('Los recaderos han vuelto. Toma, Rookie.');
    expect(runnerLine(t, gift('ada', 0), null)).toBe('Los recaderos han vuelto. Toma.');
  });
});
