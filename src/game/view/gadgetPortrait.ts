/**
 * Las fotos de los artilugios y de la antiaerea (T-111, T-118; la ballesta, antes en `portrait.ts`): `gadgetPieces` da sus piezas a `portrait.ts`, cargados y listos,
 * para la ficha, los tours y el Taller de Ada.
 */
import type { ElementType } from '../core/plants';
import { CUCUMBER_SIZE } from './cucumber/kit';
import { CUCUMBER_TEX } from './cucumber/textures';
import { CROSSBOW_DRAW_FRAMES, type CrossbowLook } from './crossbowArt';
import type { Piece } from './portrait';
import { DRAWN_FRAME, SLINGSHOT_SIZE, type SlingshotLook } from './slingshotArt';
import { slingshotTexture } from './slingshotTextures';
import { CROSSBOW_SIZE, crossbowTexture } from './textures';
import { UMBRELLA_TEX, WHOLE_SIZE } from './umbrella/textures';

/** La ballesta (T-064), con las mejoras del Taller de su partida (T-073) si lleva, o el Tirachinas (T-111) con lo que tenga infundido y sus mejoras (T-113). Y la antiaerea (T-118) y el paraguas solo (T-119). */
export type GadgetSubject = { readonly kind: 'crossbow'; readonly look?: CrossbowLook } | { readonly kind: 'slingshot'; readonly element: ElementType | null; readonly look?: SlingshotLook } | { readonly kind: 'antiair' } | { readonly kind: 'umbrella' };

export function isGadgetSubject(subject: { readonly kind: string }): subject is GadgetSubject {
  return subject.kind === 'crossbow' || subject.kind === 'slingshot' || subject.kind === 'antiair' || subject.kind === 'umbrella';
}

/** Hace falta haber pintado sus texturas (las del Tirachinas, `registerSlingshotTextures`; la de la antiaerea, `registerCucumberPhoto`, y la del paraguas, `registerUmbrellaPhoto`). */
export function gadgetPieces(subject: GadgetSubject): Piece[] {
  const [size, key] = photoOf(subject);
  const { width, height, footX, footY } = size;
  return [{ key, x: 0, y: 0, scale: 1, ox: footX / width, oy: footY / height, width, height }];
}

function photoOf(subject: GadgetSubject) {
  if (subject.kind === 'umbrella') return [{ ...WHOLE_SIZE, footX: WHOLE_SIZE.cx }, UMBRELLA_TEX.whole] as const;
  if (subject.kind === 'antiair') return [CUCUMBER_SIZE, CUCUMBER_TEX.whole] as const;
  if (subject.kind === 'slingshot') return [SLINGSHOT_SIZE, slingshotTexture(DRAWN_FRAME, subject.element, subject.look)] as const;
  return [CROSSBOW_SIZE, crossbowTexture(CROSSBOW_DRAW_FRAMES.length - 1, true, subject.look)] as const;
}
