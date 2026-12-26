/**
 * Las cartas que el jugador eligio para sus brotes (T-112, EC-03): va en el hueco `cartas` de su perfil (ADR-0018), como los
 * tours vistos. No va en `Progress`, que al cambiar de forma se descartaria entero (ADR-0014).
 *
 * Aqui solo se lee y se escribe; las reglas (cuales valen, cuantas caben) estan en `core/cards.ts`. Lo que no se entiende
 * cuenta como no elegido: salen las de siempre.
 */
import { chosenCards, isCardId, matchCards } from './core/cards';
import type { CardId } from './core/match';
import { profiles } from './profiles';
import type { SaveStore } from './storage';

export const CARDS_SLOT = 'cartas';

export interface CardChoice {
  /** Las ultimas con las que quiso jugar, o null si nunca eligio. */
  readonly cards: readonly CardId[] | null;
  /** Las que ya vio en el panel al empezar un brote: dejan de decir "¡Nuevo!". */
  readonly seen: readonly CardId[];
}

export const NO_CHOICE: CardChoice = { cards: null, seen: [] };

const cardList = (value: unknown): CardId[] => (Array.isArray(value) ? [...new Set(value.filter(isCardId))] : []);

export function parseCardChoice(raw: string | null): CardChoice {
  if (!raw) return NO_CHOICE;
  try {
    const data = JSON.parse(raw) as { cards?: unknown; seen?: unknown } | null;
    const cards = cardList(data?.cards);
    return { cards: cards.length > 0 ? cards : null, seen: cardList(data?.seen) };
  } catch {
    return NO_CHOICE;
  }
}

type Store = Pick<SaveStore, 'getItem' | 'setItem'>;

/** Lo elegido por el jugador; sin almacen, el del jugador activo. */
export function readCardChoice(store: Store | null = profiles.store()): CardChoice {
  try {
    return parseCardChoice(store?.getItem(CARDS_SLOT) ?? null);
  } catch {
    return NO_CHOICE;
  }
}

export function writeCardChoice(choice: CardChoice, store: Store | null = profiles.store()): void {
  try {
    store?.setItem(CARDS_SLOT, JSON.stringify({ cards: choice.cards, seen: choice.seen }));
  } catch {
    // El almacen del perfil ya guarda en memoria lo que no cabe: dura al menos esta sesion.
  }
}

/** Las cartas de una partida nueva del jugador: las que eligio de las que tiene (`owned`). */
export function newMatchCards(owned: readonly CardId[]): CardId[] {
  return matchCards(chosenCards(readCardChoice().cards, owned), owned);
}
