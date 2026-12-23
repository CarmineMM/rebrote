/**
 * La foto de Code Red (T-089) para la ficha, la ruta y el catalogo: `codeRedPieces` da sus piezas en reposo, con la marea alta y la
 * propuesta del juego (`CODE_RED_DESIGN`), a `portrait.ts`. Enfurecido (CE-06), con las cejas fruncidas. No tiene nivel ni aura.
 */
import { CODE_RED_DESIGN, CODE_RED_RIGS, CODE_RED_SIZE, hasBack } from './codeRedArt';
import { CODE_RED_TEX } from './codeRedTextures';
import type { Piece } from './portrait';

export function codeRedPieces(enraged: boolean): Piece[] {
  const design = CODE_RED_DESIGN;
  const rig = CODE_RED_RIGS[design];
  const { back, body, head, front } = CODE_RED_SIZE;
  const at = (key: string, p: { x: number; y: number }, size: { width: number; height: number; cx: number; cy: number }): Piece => ({
    key,
    x: p.x,
    y: p.y,
    scale: 1,
    ox: size.cx / size.width,
    oy: size.cy / size.height,
    width: size.width,
    height: size.height,
  });
  const torso = at(CODE_RED_TEX.body(design), rig.body.high, body);
  const face = at(CODE_RED_TEX.head(design, enraged ? 'angry' : 'idle'), rig.head.high, head);
  return [
    ...(hasBack(design) && rig.back ? [at(CODE_RED_TEX.back(design), rig.back.high, back)] : []),
    ...(rig.headBehind ? [face, torso] : [torso, face]),
    at(CODE_RED_TEX.front, rig.front.high, front),
  ];
}
