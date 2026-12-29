/**
 * Lo que dicen Boxer y Patty fuera de las vinetas (T-032): quien presenta cada desbloqueo con que frase. Sin React: los
 * textos estan en `src/i18n/` y aqui solo se elige cual toca. Lo que dice cada uno en su sitio del Invernadero, en
 * `src/ui/greenhouse/hosts.ts` (T-074).
 */
import type { OutbreakId } from '../../game/core/outbreaks';
import { newFeaturesAt, roundUnlocks, unlockPresenter } from '../../game/core/unlocks';
import type { CharacterId, Expression } from '../../game/view/characters/design';
import type { Dictionary } from '../../i18n';

/** Una frase suelta de un personaje, con su cara. */
export interface Speech {
  readonly speaker: CharacterId;
  readonly expression: Expression;
  readonly text: string;
}

/**
 * Quien presenta lo nuevo de la ronda `index` (desde 0) del brote en "¡YA LO TIENES!" y que dice (VT-02, VT-03): Boxer
 * en el brote 1 ("Toma, esto te va a hacer falta") y Patty en los siguientes ("¡He creado algo nuevo!"), segun el guion
 * (`unlockPresenter`). Sus frases rotan por el orden de los avisos que presenta en el brote: el primero, la primera. Lo que
 * tiene frase propia (`unlock.featureLines`, T-037: Patty refuerza el escudo, ES-01) la dice en vez de esas.
 */
export function unlockSpeech(t: Dictionary, outbreak: OutbreakId, index: number): Speech {
  const speaker = unlockPresenter(outbreak, index);
  const featureLines: Readonly<Partial<Record<string, string>>> = t.unlock.featureLines;
  const own = newFeaturesAt(outbreak, index)
    .map((feature) => featureLines[feature])
    .find((line) => line !== undefined);
  if (own) return { speaker, expression: 'happy', text: own };
  const lines = t.unlock.presenters[speaker];
  let before = 0;
  for (let i = 0; i < index; i++) {
    if (roundUnlocks(outbreak, i).length > 0 && unlockPresenter(outbreak, i) === speaker) before++;
  }
  return { speaker, expression: 'happy', text: lines[before % lines.length] };
}
