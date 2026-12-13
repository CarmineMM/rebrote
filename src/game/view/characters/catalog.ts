/**
 * Catalogo de los dibujos de personajes para la galeria (T-031): `BOXER_DESIGNS` (el elegido y las tres propuestas de la
 * segunda ronda) y `CHARACTER_PROPOSALS` (todos, con los de Patty y, desde T-062, los de Ada).
 *
 * Solo lo usan la galeria de desarrollo (`/proposals/personajes.html`) y los tests: el juego importa solo los elegidos
 * (`CAST` en `cast.ts`).
 */
import { ADA_PROPOSALS } from './ada';
import { BOXER_MIX, BOXER_PROPOSALS } from './boxer';
import type { CharacterDesign } from './design';
import { PATTY_PROPOSALS } from './patty';

/** Boxer: el elegido (la mezcla de a y b, Y-01) y las tres propuestas de la segunda ronda, como referencia. */
export const BOXER_DESIGNS: readonly CharacterDesign[] = [BOXER_MIX, ...BOXER_PROPOSALS];

/**
 * Todos los dibujos de personajes (T-031): Boxer y las propuestas de los tres. Solo lo usan la galeria de desarrollo
 * (`/proposals/personajes.html`) y los tests: el juego importa solo los elegidos (`CAST` en `cast.ts`).
 */
export const CHARACTER_PROPOSALS: readonly CharacterDesign[] = [...BOXER_DESIGNS, ...PATTY_PROPOSALS, ...ADA_PROPOSALS];

export { ADA_PROPOSALS, BOXER_PROPOSALS, PATTY_PROPOSALS };
