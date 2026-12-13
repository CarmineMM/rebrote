/**
 * Que dibujo de cada personaje usa el juego (T-031), como `SHOOTER` para la disparadora: cambiar una linea cambia el
 * personaje en todas las vinetas. Las propuestas se comparan en la galeria de desarrollo (`/proposals/personajes.html`).
 *
 * Elegidos por Carmine el 21 nov 2026: Boxer, la mezcla de las propuestas a) y b) de la segunda ronda (Y-01), y Patty, la
 * de la bata con una flor en el pelo (Y-02). Ada (T-062, IN-02), la a), la del peto (elegida por Carmine el 13 dic 2026).
 */
import { ADA_OVERALLS } from './ada';
import { BOXER_MIX } from './boxer';
import type { CharacterDesign, CharacterId } from './design';
import { PATTY_COAT } from './patty';

export const CAST: Readonly<Record<CharacterId, CharacterDesign>> = {
  boxer: BOXER_MIX,
  patty: PATTY_COAT,
  ada: ADA_OVERALLS,
};

/** Si el dibujo de cada personaje ya esta elegido: la galeria marca los provisionales. */
export const CAST_CHOSEN: Readonly<Record<CharacterId, boolean>> = { boxer: true, patty: true, ada: true };
