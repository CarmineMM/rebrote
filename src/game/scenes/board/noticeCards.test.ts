import { describe, expect, it } from 'vitest';
import { OUTBREAKS } from '../../config/balance';
import { CARDS } from '../../core/cards';
import type { CardId } from '../../core/match';
import { LANGUAGES, text } from '../../../i18n';
import { cardsNamed, noticeWithout } from './noticeCards';

const es = text('es').round;
const without = (outbreak: (typeof OUTBREAKS)[number]['id'], round: number, ...cards: CardId[]) => noticeWithout(es.notices[outbreak][round - 1], cards, es.cardWords);

describe('el aviso de la ronda sin lo que pide una carta que no se lleva (T-112)', () => {
  it('se va la frase que la nombra; quien llega sigue saliendo', () => {
    expect(without('blaster', 6, 'shield')).toBe('Blaster dispara desde las azoteas y duerme a tu mejor planta');
    expect(without('chernobyl', 1, 'crossbow')).toBe('¡Llega el Brick! Vuelven también los Copycat');
  });

  it('el primer intento de Slammer (T-122) no nombra las piezas que aun no existen, y cada ronda sigue avisando de algo', () => {
    for (let round = 1; round <= 5; round++) {
      const notice = without('slammer', round, 'slingshot', 'antiair', 'umbrella');
      expect(notice).not.toMatch(/dionea|paraguas|Tirachinas/);
      expect(notice).not.toBe('');
    }
  });

  it('nombrada tras dos puntos, solo se va el consejo', () => {
    expect(without('morris', 4, 'shield')).toBe('Vuelve el Minstrel');
    expect(without('morris', 6, 'shield')).toBe('Vuelve el Skipper');
  });

  it('sin nada mas que decir, no hay aviso', () => {
    expect(without('elkCloner', 2, 'shield')).toBe('');
  });

  it('las minas son de fuego o de hielo: se quitan sin ninguna de las dos', () => {
    expect(without('sasser', 6, 'fire')).toBe(es.notices.sasser[5]);
    expect(without('sasser', 6, 'fire', 'ice')).toBe('Dos Bricks a la vez');
  });

  it('el escudo de Melissa y las puertas de Nimda no son de ninguna carta', () => {
    expect(without('melissa', 1, 'shield')).toBe(es.notices.melissa[0]);
    expect(without('melissa', 7, 'shield')).toBe(es.notices.melissa[6]);
    expect(without('nimda', 7, 'shield')).toBe(es.notices.nimda[6]);
  });

  it('en los dos idiomas: sin cartas que falten no cambia nada y nunca queda una que falta', () => {
    for (const language of LANGUAGES) {
      const { notices, cardWords } = text(language).round;
      for (const { id } of OUTBREAKS) {
        for (const notice of notices[id]) {
          expect(noticeWithout(notice, [], cardWords)).toBe(notice);
          for (const card of CARDS) expect(cardsNamed(noticeWithout(notice, [card], cardWords), cardWords), `${language}: ${notice}`).not.toContain(card);
        }
      }
    }
  });

  it('un aviso nombra las mismas cartas en los dos idiomas: no falta ninguna palabra en la lista', () => {
    for (const { id } of OUTBREAKS) {
      es.notices[id].forEach((notice, i) => {
        const english = text('en').round;
        expect(cardsNamed(english.notices[id][i], english.cardWords), `${id} ${i + 1}: ${notice}`).toEqual(cardsNamed(notice, es.cardWords));
      });
    }
  });
});
