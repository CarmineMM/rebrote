/** Test de las elecciones de la pagina de sonidos: siguen al sonido, no a su numero. */
import { describe, expect, it } from 'vitest';
import { chosenIndex, currentChoices, withChoice, type Offer } from './soundChoices';

const offer = (...sources: string[]): Offer => ({ id: 'tideFall', alternatives: sources.map((source) => ({ source })) });

describe('las elecciones de la pagina de sonidos', () => {
  it('marcar una alternativa y volver al elegido', () => {
    const marked = withChoice({}, offer('agua', 'olas'), 2);
    expect(chosenIndex(marked, offer('agua', 'olas'))).toBe(2);
    expect(withChoice(marked, offer('agua', 'olas'), 0)).toEqual({});
  });

  it('si cambia el orden, la marca sigue en su sonido', () => {
    expect(chosenIndex(withChoice({}, offer('agua', 'olas'), 1), offer('olas', 'agua'))).toBe(2);
  });

  it('la que ya se puso en el juego se olvida, y no vuelve cuando otra la sustituye', () => {
    const marked = withChoice({}, offer('agua', 'olas'), 1);
    const applied = currentChoices(marked, [offer('burbujas', 'olas')]);
    expect(applied).toEqual({});
    expect(chosenIndex(applied, offer('agua', 'olas'))).toBe(0);
  });

  it('las que siguen pendientes se quedan', () => {
    const marked = withChoice({}, offer('agua', 'olas'), 2);
    expect(currentChoices(marked, [offer('agua', 'olas')])).toEqual(marked);
  });
});
