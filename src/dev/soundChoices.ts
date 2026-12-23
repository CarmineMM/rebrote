/**
 * Las elecciones de la pagina de sonidos (`soundLab.tsx`): con que alternativa de cada efecto se queda Carmine. Se recuerda el sonido (su
 * origen, como sale en el catalogo) y no su numero: al ponerlo en el juego, las alternativas cambian de orden.
 */
import type { SfxId } from '../game/config/audio';

/** De cada efecto, el origen de la alternativa marcada. Sin entrada, el que ya suena en el juego. */
export type Choices = Partial<Record<SfxId, string>>;

/** Lo que hace falta del catalogo. */
export interface Offer {
  readonly id: SfxId;
  readonly alternatives: ReadonlyArray<{ readonly source: string }>;
}

/** El numero de la alternativa marcada, desde 1, o 0 si es el elegido. */
export function chosenIndex(choices: Choices, offer: Offer | undefined): number {
  return (offer?.alternatives.findIndex((alt) => alt.source === choices[offer.id]) ?? -1) + 1;
}

/** Las elecciones con `index` marcado en ese efecto; el 0 borra la marca. */
export function withChoice(choices: Choices, offer: Offer, index: number): Choices {
  const next = { ...choices };
  delete next[offer.id];
  const source = offer.alternatives[index - 1]?.source;
  return source === undefined ? next : { ...next, [offer.id]: source };
}

/** Solo las marcas que siguen siendo una alternativa: la que ya se puso en el juego se olvida, y no vuelve si un dia deja de sonar. */
export function currentChoices(choices: Choices, offers: readonly Offer[]): Choices {
  const kept = offers.filter((offer) => chosenIndex(choices, offer) > 0).map((offer) => [offer.id, choices[offer.id]]);
  return Object.fromEntries(kept) as Choices;
}
