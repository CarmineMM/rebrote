/**
 * Las fotos de los artilugios (T-111; la ballesta, antes en `portrait.ts`): `gadgetPieces` da sus piezas a `portrait.ts`, cargados y listos,
 * para la ficha, los tours y el Taller de Ada.
 */
import type { ElementType } from '../core/plants';
import { CROSSBOW_DRAW_FRAMES, type CrossbowLook } from './crossbowArt';
import type { Piece } from './portrait';
import { DRAWN_FRAME, SLINGSHOT_SIZE, type SlingshotLook } from './slingshotArt';
import { slingshotTexture } from './slingshotTextures';
import { CROSSBOW_SIZE, crossbowTexture } from './textures';

/** La ballesta (T-064), con las mejoras del Taller de su partida (T-073) si lleva, o el Tirachinas (T-111) con lo que tenga infundido y sus mejoras (T-113). */
export type GadgetSubject = { readonly kind: 'crossbow'; readonly look?: CrossbowLook } | { readonly kind: 'slingshot'; readonly element: ElementType | null; readonly look?: SlingshotLook };

export function isGadgetSubject(subject: { readonly kind: string }): subject is GadgetSubject {
  return subject.kind === 'crossbow' || subject.kind === 'slingshot';
}

/** Hace falta haber pintado sus texturas (las del Tirachinas, `registerSlingshotTextures`). */
export function gadgetPieces(subject: GadgetSubject): Piece[] {
  const [size, key] = subject.kind === 'slingshot' ? [SLINGSHOT_SIZE, slingshotTexture(DRAWN_FRAME, subject.element, subject.look)] : [CROSSBOW_SIZE, crossbowTexture(CROSSBOW_DRAW_FRAMES.length - 1, true, subject.look)];
  const { width, height, footX, footY } = size;
  return [{ key, x: 0, y: 0, scale: 1, ox: footX / width, oy: footY / height, width, height }];
}
