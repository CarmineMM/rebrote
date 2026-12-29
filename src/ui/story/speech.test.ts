import { describe, expect, it } from 'vitest';
import { FIRST_OUTBREAK, roundCount } from '../../game/core/outbreaks';
import { roundUnlocks } from '../../game/core/unlocks';
import { LANGUAGES, text } from '../../i18n';
import { unlockSpeech } from './speech';

describe('quien presenta lo nuevo y que dice (T-032)', () => {
  it('en el brote 1, Boxer: el primer aviso dice "Toma, esto te va a hacer falta" (VT-02) y las frases rotan', () => {
    const t = text('es');
    const noticed = Array.from({ length: roundCount(FIRST_OUTBREAK) }, (_, i) => i).filter((i) => roundUnlocks(FIRST_OUTBREAK, i).length > 0);
    // T-082: las minas en la 2, infundir en la 3 y fusionar en la 4.
    expect(noticed).toEqual([1, 2, 3]);
    const speeches = noticed.map((i) => unlockSpeech(t, FIRST_OUTBREAK, i));
    expect(speeches.every((speech) => speech.speaker === 'boxer')).toBe(true);
    expect(speeches[0].text).toBe('Toma, esto te va a hacer falta.');
    const lines = t.unlock.presenters.boxer;
    expect(speeches.map((speech) => speech.text)).toEqual([lines[0], lines[1], lines[2]]);
  });

  it('subir de nivel, en la ronda 1 del brote 2, lo presenta Boxer: no es algo que cree Patty (T-067)', () => {
    expect(unlockSpeech(text('es'), 'elkCloner', 0)).toEqual({ speaker: 'boxer', expression: 'happy', text: 'Toma, esto te va a hacer falta.' });
  });

  it('en el brote 3, Patty no dice que ha creado algo: ha reforzado el escudo (T-037, ES-01)', () => {
    expect(unlockSpeech(text('es'), 'brain', 4)).toEqual({
      speaker: 'patty',
      expression: 'happy',
      text: 'He reforzado el escudo: ahora aguanta sobre una disparadora.',
    });
    expect(unlockSpeech(text('en'), 'brain', 4).text).toBe('I reinforced the shield: now it holds on a shooter.');
    // El muro del brote 2 sigue siendo algo nuevo.
    expect(unlockSpeech(text('es'), 'elkCloner', 1).text).toBe('¡He creado algo nuevo!');
  });

  it.each(LANGUAGES)('%s: Boxer y Patty tienen sus frases, y la primera de Patty es "He creado algo nuevo" (VT-03)', (language) => {
    const { presenters } = text(language).unlock;
    for (const lines of Object.values(presenters)) {
      expect(lines.length).toBeGreaterThan(0);
      for (const line of lines) expect(line.length).toBeGreaterThan(5);
    }
    expect(presenters.patty[0]).toBe(language === 'es' ? '¡He creado algo nuevo!' : 'I made something new!');
  });
});
