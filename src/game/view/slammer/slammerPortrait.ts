/**
 * La foto de Slammer y de sus copias (T-123) para la ficha, la ruta y el catalogo: `slammerPieces` da sus piezas a `portrait.ts`, con la propuesta del
 * juego (`SLAMMER_DESIGN`). Sale volando, que es como se le ve; enfurecido, con el ceno fruncido. Su copia, con su piel y sin lo que ondea.
 */
import type { PieceSize } from '../cityTroops/design';
import type { Piece } from '../portrait';
import { SLAMMER_DESIGN, type DiverKind } from './catalog';
import type { SlammerWing } from './design';
import { SLAMMER_TEX } from './textures';

export { isDiverKind } from './catalog';

export function slammerPieces(kind: DiverKind, enraged: boolean): Piece[] {
  const coat = kind === 'slammerCopy' ? 'copy' : 'boss';
  const { id, body, head, wing, wings, trail, belly } = SLAMMER_DESIGN;
  const piece = (key: string, at: { x: number; y: number }, size: PieceSize, angle = 0, scale = 1): Piece => ({
    key,
    x: at.x,
    // La foto cuenta desde el suelo.
    y: at.y - belly,
    scale,
    ox: size.cx / size.width,
    oy: size.cy / size.height,
    width: size.width,
    height: size.height,
    angle,
  });
  const wingsOf = (far: boolean) => wings.filter((mount: SlammerWing) => (mount.far ?? false) === far).map((mount) => piece(SLAMMER_TEX.wing(id, coat), mount, wing, mount.open, mount.scale ?? 1));
  const cloth = coat === 'boss' ? [piece(SLAMMER_TEX.trail(id), trail.at, trail, trail.angle)] : [];
  return [
    ...(trail.front ? [] : cloth),
    ...wingsOf(true),
    piece(SLAMMER_TEX.body(id, coat), body.at, body),
    ...(trail.front ? cloth : []),
    piece(SLAMMER_TEX.head(id, coat, enraged ? 'rage' : 'idle'), head.at, head),
    ...wingsOf(false),
  ];
}
