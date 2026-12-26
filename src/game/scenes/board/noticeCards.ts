/**
 * El aviso de la ronda sin lo que pide una carta que la partida no lleva (T-112): el jugador eligio dejarla y el juego no se la
 * recuerda. Se quita la frase que la nombra o, si la nombra tras dos puntos ("Vuelve el Minstrel: escudos delante"), solo esa
 * parte. Lo demas del aviso, quien llega y que hace, sigue saliendo.
 *
 * Que palabras son de cada carta lo dice cada idioma, al lado de sus avisos (`round.cardWords` de `src/i18n/`).
 */
import type { CardId } from '../../core/match';

/** Palabras de cada carta en un idioma, separadas con `|`. `mine`, que es de fuego o de hielo; `not`, lo que se escribe igual y no es de una carta. */
export type CardWords = Readonly<Record<CardId | 'mine' | 'not', string>>;

const escaped = (word: string) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const mentions = (text: string, words: string) => words.split('|').some((word) => new RegExp(`(?<![\\p{L}])${escaped(word)}(?![\\p{L}])`, 'iu').test(text));

/** Lo que nombra un trozo de aviso: sus cartas y si habla de minas. */
export function cardsNamed(text: string, words: CardWords): (CardId | 'mine')[] {
  const bare = words.not.split('|').reduce((left, phrase) => left.replace(new RegExp(escaped(phrase), 'giu'), ' '), text);
  return (Object.keys(words) as (keyof CardWords)[]).filter((name): name is CardId | 'mine' => name !== 'not' && mentions(bare, words[name]));
}

/** El aviso sin lo que pide las cartas de `missing`. Vacio si no queda nada que decir; sin cartas que falten, tal cual. */
export function noticeWithout(notice: string, missing: readonly CardId[], words: CardWords): string {
  if (missing.length === 0) return notice;
  const asks = (text: string) =>
    cardsNamed(text, words).some((name) => (name === 'mine' ? missing.includes('fire') && missing.includes('ice') : missing.includes(name)));
  const kept = notice.split(/(?<=[.!?])\s+/).flatMap((sentence) => {
    if (!asks(sentence)) return [sentence];
    const colon = sentence.indexOf(': ');
    const head = colon < 0 ? '' : sentence.slice(0, colon);
    return head && !asks(head) ? [`${head}.`] : [];
  });
  // Los avisos acaban sin punto.
  return kept.length === 0 ? '' : kept.join(' ').replace(/(?<!\.)\.$/, '');
}
