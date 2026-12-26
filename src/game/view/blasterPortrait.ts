/**
 * La foto de Blaster (T-110) para la ficha, la ruta y el catalogo: `blasterPieces` da sus piezas a `portrait.ts`, con la propuesta del
 * juego (`BLASTER_DESIGN`). Sale asomado en su azotea y apuntando, que es como se le reconoce. Enfurecido, con las cejas fruncidas. No
 * tiene nivel ni aura.
 */
import { BLASTER_DESIGN, BLASTER_RIGS, BLASTER_SIZE, hasBlasterBody } from './blasterArt';
import { BLASTER_TEX } from './blasterTextures';
import type { Piece } from './portrait';
import { ROOF_PARTS, ROOF_SIZE, type RoofPart } from './roofArt';

/** Lo que baja la punta de su trasto, en grados. */
const AIM = -4;

export function blasterPieces(enraged: boolean): Piece[] {
  const design = BLASTER_DESIGN;
  const rig = BLASTER_RIGS[design];
  const { body, head, gun, coil, scarf } = BLASTER_SIZE;
  const piece = (key: string, at: { x: number; y: number }, size: { width: number; height: number; cx: number; cy: number }, angle = 0): Piece => ({
    key,
    x: at.x,
    y: at.y,
    scale: 1,
    ox: size.cx / size.width,
    oy: size.cy / size.height,
    width: size.width,
    height: size.height,
    angle,
  });
  const feet = { x: 0, y: 0 };
  const roof = (part: RoofPart): Piece[] => (ROOF_PARTS[design].includes(part) ? [piece(BLASTER_TEX.roof(design, part), feet, ROOF_SIZE)] : []);
  const face = piece(BLASTER_TEX.head(design, enraged ? 'rage' : 'aim'), rig.head, head);
  const tool = piece(BLASTER_TEX.gun(design), rig.gun, gun, AIM);
  return [
    ...roof('back'),
    ...(rig.scarf ? [piece(BLASTER_TEX.scarf, rig.scarf, scarf, 6)] : []),
    ...(hasBlasterBody(design) ? [piece(BLASTER_TEX.body(design), feet, body)] : []),
    ...(rig.gun.behindHead ? [tool, face] : [face, tool]),
    ...roof('front'),
    ...(rig.coil ? [piece(BLASTER_TEX.coil, rig.coil, coil)] : []),
    ...roof('base'),
  ];
}
