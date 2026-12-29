/**
 * La foto de las tropas que vuelan (T-117) para la ficha y el catalogo: `flyerPieces` da a `portrait.ts` las piezas de una en reposo,
 * con todas sus cargas y en el orden en que las monta `FlyerView`, con su medallita.
 */
import type { PieceSize } from '../cityTroops/design';
import { MEDAL } from '../levelMedal';
import type { Piece } from '../portrait';
import { medalTexture } from '../textures';
import { FLYER_KIND_DESIGN, type FlyerKind } from './catalog';
import { FLYER_LOOK } from './flyerView';
import { FLYER_TEX } from './textures';

export function flyerPieces(kind: FlyerKind, level: number): Piece[] {
  const design = FLYER_KIND_DESIGN[kind];
  // El suelo de la foto es y = 0: la carga queda en el aire, sobre su sombra.
  const lift = design.hitBox.bottom + 34;
  const { id, body, head, grip, wing, wings, cargo, medal } = design;
  const at = (key: string, size: PieceSize, x: number, y: number): Piece => ({
    key,
    x,
    y: y - lift,
    scale: 1,
    ox: size.cx / size.width,
    oy: size.cy / size.height,
    width: size.width,
    height: size.height,
    own: true,
  });
  const wingsOf = (far: boolean): Piece[] =>
    wings
      .filter((mount) => (mount.far ?? false) === far)
      .map((mount) => ({ ...at(FLYER_TEX.wing(id), wing, mount.x, mount.y), angle: mount.angle, scale: mount.scale ?? 1, alpha: far ? 0.8 : 1 }));
  const rig = at(FLYER_TEX.rig(id), cargo.rig, cargo.at.x + cargo.rig.at.x, cargo.at.y + cargo.rig.at.y);
  const loads = [...cargo.spots].reverse().map((spot) => ({ ...at(FLYER_TEX.load(id), cargo.load, cargo.at.x + spot.x, cargo.at.y + spot.y), angle: spot.angle ?? 0 }));
  const pieces = [
    ...wingsOf(true),
    ...(cargo.rig.front ? [...loads, rig] : [rig, ...loads]),
    at(FLYER_TEX.body(id), body, body.at.x, body.at.y),
    at(FLYER_TEX.grip(id), grip, grip.at.x, grip.at.y),
    at(FLYER_TEX.head(id, 'idle'), head, head.at.x, head.at.y),
    ...wingsOf(false),
  ];
  if (level > 1) {
    const center: PieceSize = { width: MEDAL.size, height: MEDAL.size, cx: MEDAL.size / 2, cy: MEDAL.size / 2 };
    pieces.push({ ...at(medalTexture(level), center, head.at.x + medal.x, head.at.y + medal.y), scale: FLYER_LOOK.medalScale, own: false });
  }
  return pieces;
}
