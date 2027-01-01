/**
 * Las cartas que se llevan a un brote (T-112, ADR-0034): cuales hay, cuales tiene el jugador, cuales elige y que deja hacer la
 * partida sin una de ellas. Caben `LIMITS.maxCards`; quien tiene mas elige las que quiera, de una a ese tope, y ninguna es
 * obligatoria (EC-01), salvo lo que mande un brote hasta vencer a su jefe (`outbreakKit.ts`, T-122). Quien no, las lleva todas y no elige nada (EC-02).
 *
 * La partida guarda las suyas (`MatchState.cards`): lo que se cambie despues en el Invernadero no la toca. Lo elegido se
 * recuerda en el perfil (`src/game/cardChoice.ts`).
 */
import { LIMITS } from '../config/balance';
import type { CardId } from './match';
import type { Feature } from './rounds';

/**
 * Cartas de la bandeja, en orden. La del escudo (T-024) va detras de las plantas: llega en el brote 2. La de la ballesta
 * (T-064, BA-06), la quinta, y la del Tirachinas (T-111), la sexta. La de la antiaerea
 * (T-118) y la del paraguas (T-119), las ultimas: asi no cambian las de siempre (`usualCards`) de quien ya tenia seis.
 */
export const CARDS: readonly CardId[] = ['shooter', 'fire', 'ice', 'shield', 'crossbow', 'slingshot', 'antiair', 'umbrella'];

/** De que carta es cada cosa que se desbloquea, o null si es del tablero (fusionar, subir de nivel, arrancar) y no de una carta. */
export const CARD_OF_FEATURE: Record<Feature, CardId | null> = {
  shooter: 'shooter',
  fireMine: 'fire',
  fireInfuse: 'fire',
  iceMine: 'ice',
  iceInfuse: 'ice',
  shield: 'shield',
  shieldInfuse: 'shield',
  crossbow: 'crossbow',
  slingshot: 'slingshot',
  antiair: 'antiair',
  umbrella: 'umbrella',
  fuse: null,
  levelUp: null,
  uproot: null,
};

/** Lo desbloqueado que la partida puede usar: sin la carta de fuego no hay mina de fuego ni se infunde fuego. */
export function withCards(features: Iterable<Feature>, cards: readonly CardId[]): Set<Feature> {
  return new Set(
    [...features].filter((feature) => {
      const card = CARD_OF_FEATURE[feature];
      return card === null || cards.includes(card);
    }),
  );
}

/** Las cartas que ya son del jugador: las de lo que desbloquearon sus brotes vencidos (`ownedSoFar`) y el Tirachinas, si lo tiene (T-113). */
export function ownedCards(features: ReadonlySet<Feature>, slingshot = false): CardId[] {
  const mine = new Set([...features].map((feature) => CARD_OF_FEATURE[feature]));
  if (slingshot) mine.add('slingshot');
  return CARDS.filter((card) => mine.has(card));
}

/** ¿Elige sus cartas antes de un brote? Desde que tiene mas de las que caben (EC-02). */
export function choosesCards(owned: readonly CardId[]): boolean {
  return owned.length > LIMITS.maxCards;
}

/** Las de siempre: las primeras que caben, en el orden de la bandeja. Son las que salen marcadas la primera vez (EC-05). */
export function usualCards(owned: readonly CardId[]): CardId[] {
  return owned.slice(0, LIMITS.maxCards);
}

/**
 * Las cartas elegidas que valen: de las recordadas, las que el jugador tiene. Sin nada recordado, o si no queda ninguna, las
 * de siempre. Quien no elige, todas las suyas.
 */
export function chosenCards(remembered: readonly string[] | null, owned: readonly CardId[]): CardId[] {
  if (!choosesCards(owned)) return [...owned];
  const valid = owned.filter((card) => remembered?.includes(card)).slice(0, LIMITS.maxCards);
  return valid.length > 0 ? valid : usualCards(owned);
}

/** ¿Caben mas? Con el tope puesto hay que dejar una antes de poner otra. */
export function cardsFull(chosen: readonly CardId[]): boolean {
  return chosen.length >= LIMITS.maxCards;
}

/** Pone la carta o, si ya estaba, la quita. Todas se pueden quitar. Con el tope puesto no entra ninguna mas: lo mismo de antes. */
export function toggleCard(chosen: readonly CardId[], card: CardId): readonly CardId[] {
  if (chosen.includes(card)) return chosen.filter((other) => other !== card);
  if (cardsFull(chosen)) return chosen;
  return CARDS.filter((other) => other === card || chosen.includes(other));
}

/** Las que dicen "¡Nuevo!": las que tiene y aun no vio en el panel. Sin nada visto, las que no son las de siempre. */
export function freshCards(seen: readonly string[], owned: readonly CardId[]): CardId[] {
  const known: readonly string[] = seen.length > 0 ? seen : usualCards(owned);
  return owned.filter((card) => !known.includes(card));
}

/**
 * Las cartas de la partida nueva: las elegidas y las que el jugador aun no tiene. Estas no se eligieron porque no estaban: si
 * el brote las ensena, llegan en su ronda.
 */
export function matchCards(chosen: readonly CardId[], owned: readonly CardId[]): CardId[] {
  return CARDS.filter((card) => chosen.includes(card) || !owned.includes(card));
}

/** Las cartas que la partida no lleva: nada de lo que se le dice al jugador las pide (`noticeWithout`, tours, comentarios). */
export function leftBehind(cards: readonly CardId[]): CardId[] {
  return CARDS.filter((card) => !cards.includes(card));
}

export const isCardId = (value: unknown): value is CardId => CARDS.includes(value as CardId);

/** ¿Son unas cartas validas para una partida guardada? Al menos una, sin repetir y en el orden de la bandeja. */
export function isMatchCards(value: unknown): value is readonly CardId[] {
  return Array.isArray(value) && value.length > 0 && value.every((card, i) => isCardId(card) && (i === 0 || CARDS.indexOf(value[i - 1]) < CARDS.indexOf(card)));
}
