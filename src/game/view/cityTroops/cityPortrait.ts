/**
 * La foto de las tropas de la ciudad (T-098) para la ficha y el catalogo: `cityPieces` da a `portrait.ts` las piezas de una en
 * reposo, en el orden en que las monta `CityTroopView`, con su medallita.
 */
import { MEDAL } from '../levelMedal';
import type { Piece } from '../portrait';
import { medalTexture } from '../textures';
import { CITY_LOOK } from './cityTroopView';
import type { PieceSize } from './design';
import { CITY_KIND_DESIGN, type CityKind } from './kinds';
import { CITY_TEX } from './textures';

export function cityPieces(kind: CityKind, level: number): Piece[] {
  const design = CITY_KIND_DESIGN[kind];
  const { id, body, head, gear, tool, leg, legs, medal } = design;
  const at = (key: string, size: PieceSize, x: number, y: number): Piece => ({
    key,
    x,
    y,
    scale: 1,
    ox: size.cx / size.width,
    oy: size.cy / size.height,
    width: size.width,
    height: size.height,
    own: true,
  });
  const legsOf = (far: boolean): Piece[] =>
    leg
      ? legs
          .filter((mount) => mount.far === far)
          .map((mount) => ({ ...at(CITY_TEX.leg(id), leg, mount.x, mount.y), angle: mount.angle ?? 0, flipX: mount.flip ?? false, alpha: far ? 0.8 : 1 }))
      : [];
  const base = gear.follows === 'head' ? head.at : body.at;
  const gearOn = (layer: typeof gear.layer): Piece[] => (gear.layer === layer ? [at(CITY_TEX.gear(id, 0), gear, base.x + gear.at.x, base.y + gear.at.y)] : []);
  const pieces = [
    ...legsOf(true),
    ...gearOn('behind'),
    at(CITY_TEX.body(id), body, body.at.x, body.at.y),
    ...legsOf(false),
    ...gearOn('middle'),
    at(CITY_TEX.head(id, 'idle'), head, head.at.x, head.at.y),
    ...gearOn('front'),
    ...(tool ? [at(CITY_TEX.tool(id), tool, body.at.x + tool.at.x, body.at.y + tool.at.y)] : []),
  ];
  if (level > 1) {
    const center: PieceSize = { width: MEDAL.size, height: MEDAL.size, cx: MEDAL.size / 2, cy: MEDAL.size / 2 };
    pieces.push({ ...at(medalTexture(level), center, head.at.x + medal.x, head.at.y + medal.y), scale: CITY_LOOK.medalScale, own: false });
  }
  return pieces;
}
