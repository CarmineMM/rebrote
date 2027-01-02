/** Test del ritmo de la derrota obligada en pantalla (T-124) y de que los estilos llevan las mismas duraciones. */
import { describe, expect, it } from 'vitest';
import { LANGUAGES, text } from '../../i18n';
import { RETREAT, retreatShoutMs } from './retreat';
import { typingDuration } from './typewriter';

const [CSS] = Object.values(import.meta.glob<string>('/src/styles/story.css', { query: '?raw', import: 'default', eager: true }));
const seconds = (ms: number) => `${ms / 1000}s`;

describe('el grito de Boxer y el fundido (T-124)', () => {
  it('se dice entero y se puede leer, sin pasar de 5 s, en los dos idiomas', () => {
    for (const language of LANGUAGES) {
      const line = text(language).story.retreat;
      expect(retreatShoutMs(line) - typingDuration(line), language).toBeGreaterThanOrEqual(1_500);
      expect(retreatShoutMs(line), language).toBeLessThan(5_000);
    }
  });

  it('el negro de los estilos dura lo que dice RETREAT', () => {
    expect(CSS).toContain(`.retreat-veil { position: absolute; inset: 0; background: #000; opacity: 0; transition: opacity ${seconds(RETREAT.darkMs)}`);
    expect(CSS).toContain(`.retreat.is-light .retreat-veil { transition: opacity ${seconds(RETREAT.lightMs)}`);
  });
});
