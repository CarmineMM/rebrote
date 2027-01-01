import { describe, expect, it } from 'vitest';
import { CARDS_SLOT, NO_CHOICE, parseCardChoice, readCardChoice, writeCardChoice } from './cardChoice';

describe('las cartas elegidas, en su hueco del perfil (T-112, EC-03)', () => {
  it('se guardan y se leen', () => {
    const memory = new Map<string, string>();
    const store = { getItem: (key: string) => memory.get(key) ?? null, setItem: (key: string, value: string) => void memory.set(key, value) };
    expect(readCardChoice(store)).toEqual(NO_CHOICE);
    writeCardChoice({ cards: ['fire', 'slingshot'], seen: ['shooter', 'slingshot'], returned: ['slingshot'] }, store);
    expect([...memory.keys()]).toEqual([CARDS_SLOT]);
    expect(readCardChoice(store)).toEqual({ cards: ['fire', 'slingshot'], seen: ['shooter', 'slingshot'], returned: ['slingshot'] });
  });

  it('una carta que ya no existe se ignora; lo que no se entiende cuenta como no elegido', () => {
    expect(parseCardChoice('{"cards":["fire","parasol",3,"fire"],"seen":"x"}')).toEqual({ cards: ['fire'], seen: [], returned: [] });
    // Lo guardado antes de T-122 no dice que cartas volvieron: se lee igual.
    expect(parseCardChoice('{"cards":["fire"],"seen":["fire"]}')).toEqual({ cards: ['fire'], seen: ['fire'], returned: [] });
    expect(parseCardChoice('{"cards":["parasol"]}')).toEqual(NO_CHOICE);
    for (const raw of ['no es json', 'null', '[]', '3']) expect(parseCardChoice(raw), raw).toEqual(NO_CHOICE);
    expect(readCardChoice({ getItem: () => { throw new Error('bloqueado'); }, setItem: () => {} })).toEqual(NO_CHOICE);
  });
});
