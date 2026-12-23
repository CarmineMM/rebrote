/**
 * La foto de Sasser (T-101) para la ficha, la ruta y el catalogo: `sasserPieces` da sus piezas a `portrait.ts`, con la propuesta del juego
 * (`SASSER_DESIGN`). Sale erguido y con todas las luces encendidas, como cuando cuenta, que es como se le reconoce. Enfurecido, con las
 * cejas fruncidas. No tiene nivel ni aura.
 */
import type { Piece } from './portrait';
import { RING_RADIUS, SASSER_DESIGN, SASSER_LIGHTS, SASSER_SIZE } from './sasserArt';
import { SASSER_RIGS, headSpot, lightSpots, spineAt } from './sasserRig';
import { SASSER_TEX } from './sasserTextures';

/** Lo erguido que sale: algo menos que contando, para que quepa mas grande. */
const UP = 0.8;

export function sasserPieces(enraged: boolean): Piece[] {
  const design = SASSER_DESIGN;
  const rig = SASSER_RIGS[design];
  const { ring, head, light, pack, plug } = SASSER_SIZE;
  const piece = (key: string, p: { x: number; y: number; angle?: number }, size: { width: number; height: number; cx: number; cy: number }, scale = 1): Piece => ({
    key,
    x: p.x,
    y: p.y,
    scale,
    ox: size.cx / size.width,
    oy: size.cy / size.height,
    width: size.width,
    height: size.height,
    angle: p.angle ?? 0,
  });
  const rings = Array.from({ length: rig.rings }, (_, i) => {
    const { x, y, r, angle } = spineAt(rig, i / (rig.rings - 1), UP);
    return piece(SASSER_TEX.ring(design), { x, y, angle: rig.plug ? angle : 0 }, ring, r / RING_RADIUS);
  });
  const seat = rig.pack ? spineAt(rig, rig.pack.at, UP) : null;
  const base = seat ? { x: seat.x, y: seat.y - seat.r * 0.72 } : { x: 0, y: 0 };
  const lights = lightSpots(rig, UP, SASSER_LIGHTS).map((spot) => piece(SASSER_TEX.light(design, true), { x: base.x + spot.x, y: base.y + spot.y, angle: spot.angle }, light, rig.lightScale));
  const behind = rig.lights.on === 'spine' && rig.lights.behind;
  const tail = spineAt(rig, 0, UP);
  return [
    ...(rig.plug ? [piece(SASSER_TEX.plug, { x: tail.x + 12, y: tail.y }, plug)] : []),
    ...(behind ? lights : []),
    ...(rig.pack ? [piece(SASSER_TEX.pack, base, pack), ...lights] : []),
    ...rings,
    ...(behind || rig.pack ? [] : lights),
    piece(SASSER_TEX.head(design, enraged ? 'angry' : 'idle'), headSpot(rig, UP), head),
  ];
}
