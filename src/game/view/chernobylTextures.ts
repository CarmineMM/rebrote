/**
 * Texturas de Chernobyl (T-080): las piezas del bicho (`chernobylArt.ts`) y lo que deja en el suelo (`slagArt.ts`). Las pinta
 * `registerTextures` (`textures.ts`) con la propuesta del juego (`CHERNOBYL_DESIGN`); la galeria `/proposals/jefes.html`, todas.
 */
import type * as Phaser from 'phaser';
import { CHERNOBYL_DESIGN, CHERNOBYL_MOODS, CHERNOBYL_SIZE, hasLegs, paintChernobylBody, paintChernobylHead, paintChernobylLeg, type ChernobylDesign, type ChernobylMood } from './chernobylArt';
import { SLAG_SIZE, paintHeat, paintHotBeam, paintHotMarker, paintHotCell, paintMoltenBubble, paintMoltenDrop, paintMoltenGlob, paintMoltenPuddle, paintSlag, paintSlagGlow } from './slagArt';
import { paintArt } from './textures';

export const CHERNOBYL_TEX = {
  body: (design: ChernobylDesign) => `chernobyl-${design}-body`,
  head: (design: ChernobylDesign, mood: ChernobylMood) => `chernobyl-${design}-head-${mood}`,
  leg: (design: ChernobylDesign) => `chernobyl-${design}-leg`,
  slag: 'chernobyl-slag',
  slagGlow: 'chernobyl-slag-glow',
  hot: 'chernobyl-hot',
  drop: 'chernobyl-drop',
  heat: 'chernobyl-heat',
  marker: 'chernobyl-hot-marker',
  beam: 'chernobyl-hot-beam',
  /** El metal que escupe (T-085, CH-11): el pegote en vuelo, el charco donde cae y sus burbujas. */
  glob: 'chernobyl-glob',
  puddle: 'chernobyl-puddle',
  bubble: 'chernobyl-bubble',
} as const;

/** Pinta a Chernobyl en las propuestas `designs` y lo del suelo. Llamar despues de `registerTextures`, que fija la resolucion. */
export function registerChernobylTextures(scene: Phaser.Scene, designs: readonly ChernobylDesign[] = [CHERNOBYL_DESIGN]): void {
  const { body, head, leg } = CHERNOBYL_SIZE;
  for (const design of designs) {
    paintArt(scene, CHERNOBYL_TEX.body(design), body.width, body.height, (ctx) => paintChernobylBody(ctx, design));
    if (hasLegs(design)) paintArt(scene, CHERNOBYL_TEX.leg(design), leg.width, leg.height, (ctx) => paintChernobylLeg(ctx, design));
    for (const mood of CHERNOBYL_MOODS) paintArt(scene, CHERNOBYL_TEX.head(design, mood), head.width, head.height, (ctx) => paintChernobylHead(ctx, design, mood));
  }
  const { cell, drop, heat, marker, beam, glob, bubble } = SLAG_SIZE;
  paintArt(scene, CHERNOBYL_TEX.slag, cell.width, cell.height, paintSlag);
  paintArt(scene, CHERNOBYL_TEX.slagGlow, cell.width, cell.height, paintSlagGlow);
  paintArt(scene, CHERNOBYL_TEX.hot, cell.width, cell.height, paintHotCell);
  paintArt(scene, CHERNOBYL_TEX.drop, drop, drop, paintMoltenDrop);
  paintArt(scene, CHERNOBYL_TEX.heat, heat, heat, paintHeat);
  paintArt(scene, CHERNOBYL_TEX.marker, marker.width, marker.height, paintHotMarker);
  paintArt(scene, CHERNOBYL_TEX.beam, beam.width, beam.height, paintHotBeam);
  paintArt(scene, CHERNOBYL_TEX.glob, glob, glob, paintMoltenGlob);
  paintArt(scene, CHERNOBYL_TEX.puddle, cell.width, cell.height, paintMoltenPuddle);
  paintArt(scene, CHERNOBYL_TEX.bubble, bubble, bubble, paintMoltenBubble);
}
