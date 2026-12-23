/**
 * La foto de una puerta en el cesped (T-093) para su ficha: `doorPieces` da sus piezas a `portrait.ts`, cerrada si solo esta marcada
 * o abierta con su luz, con la propuesta del juego (`DOOR_DESIGN`). La trampilla sale de frente, sin la perspectiva del suelo.
 */
import { DOOR_DESIGN, DOOR_HINGE, DOOR_SIZE } from './doorArt';
import { DOOR_TEX } from './doorTextures';
import type { Piece } from './portrait';

export function doorPieces(open: boolean): Piece[] {
  const hinge = DOOR_HINGE[DOOR_DESIGN];
  const { width, height } = hinge.standing ? DOOR_SIZE.stand : DOOR_SIZE.flat;
  const footY = hinge.standing ? DOOR_SIZE.stand.footY : DOOR_SIZE.flat.height;
  const piece = (key: string): Piece => ({ key, x: 0, y: 0, scale: 1, ox: 0.5, oy: footY / height, width, height });
  const frame = piece(DOOR_TEX.frame(DOOR_DESIGN));
  return open ? [piece(DOOR_TEX.inside(DOOR_DESIGN)), frame] : [piece(DOOR_TEX.leaf(DOOR_DESIGN)), frame];
}
