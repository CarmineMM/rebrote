/**
 * La foto de Nimda (T-094) para la ficha, la ruta y el catalogo: `nimdaPieces` da sus piezas en reposo y a pie, entero, con la propuesta
 * del juego (`NIMDA_DESIGN`), a `portrait.ts`. Sin puertas (`enraged`), con las cejas fruncidas. No tiene nivel ni aura.
 */
import { NIMDA_DESIGN, NIMDA_RIGS, NIMDA_SIZE } from './nimdaArt';
import { NIMDA_TEX } from './nimdaTextures';
import type { Piece } from './portrait';

export function nimdaPieces(enraged: boolean): Piece[] {
  const design = NIMDA_DESIGN;
  const { heads, legs, keys } = NIMDA_RIGS[design].afoot;
  const at = (key: string, p: { x: number; y: number }, size: { width: number; height: number; cx: number; cy: number }, scale = 1): Piece => ({
    key,
    x: p.x,
    y: p.y,
    scale,
    ox: size.cx / size.width,
    oy: size.cy / size.height,
    width: size.width,
    height: size.height,
  });
  const leg = (back: boolean) => legs.filter((mount) => mount.back === back).map((mount) => at(NIMDA_TEX.leg(design), mount, NIMDA_SIZE.leg, mount.scale));
  return [
    ...leg(true),
    at(NIMDA_TEX.torso(design, 'body'), { x: 0, y: 0 }, NIMDA_SIZE.body),
    ...leg(false),
    ...heads.map((head) => at(NIMDA_TEX.head(design, enraged ? 'angry' : 'idle'), head, NIMDA_SIZE.head, head.scale)),
    ...(keys ? [at(NIMDA_TEX.keys, keys, NIMDA_SIZE.keys)] : []),
  ];
}
