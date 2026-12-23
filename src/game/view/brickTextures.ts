/**
 * Texturas del Brick (T-079): las piezas del bicho (`brickArt.ts`), su escudo con cada abolladura (`brickShieldArt.ts`) y la
 * chispa y el "½" del rebote. `registerTextures` (`textures.ts`) pinta la propuesta del juego (`BRICK_DESIGN`); la galeria
 * `/proposals/bichos.html`, todas.
 */
import type * as Phaser from 'phaser';
import { BRICK_DESIGN, BRICK_MOODS, BRICK_SIZE, paintBrickBody, paintBrickHead, paintBrickLeg, type BrickDesign, type BrickMood } from './brickArt';
import { BRICK_DENTS, BRICK_SPARK, paintBrickHalfBadge, paintBrickShield, paintBrickSpark, type BrickDent } from './brickShieldArt';
import { paintArt } from './textures';

export const BRICK_TEX = {
  body: (design: BrickDesign) => `brick-${design}-body`,
  head: (design: BrickDesign, mood: BrickMood) => `brick-${design}-head-${mood}`,
  leg: (design: BrickDesign) => `brick-${design}-leg`,
  shield: (design: BrickDesign, dent: BrickDent) => `brick-${design}-shield-${dent}`,
  spark: 'brick-spark',
  half: 'brick-half',
} as const;

/** Las texturas del Brick del juego que llevan el color del brote que lo recluta (T-087): todas menos la chispa y el "½". */
export function brickPieceKeys(): string[] {
  const { body, head, leg, shield } = BRICK_TEX;
  return [body(BRICK_DESIGN), leg(BRICK_DESIGN), ...BRICK_MOODS.map((mood) => head(BRICK_DESIGN, mood)), ...BRICK_DENTS.map((dent) => shield(BRICK_DESIGN, dent))];
}

/** Pinta el Brick en las propuestas `designs`. Llamar despues de `registerTextures`, que fija la resolucion. */
export function registerBrickTextures(scene: Phaser.Scene, designs: readonly BrickDesign[] = [BRICK_DESIGN]): void {
  const { body, head, leg, shield } = BRICK_SIZE;
  for (const design of designs) {
    paintArt(scene, BRICK_TEX.body(design), body.width, body.height, (ctx) => paintBrickBody(ctx, design));
    paintArt(scene, BRICK_TEX.leg(design), leg.width, leg.height, (ctx) => paintBrickLeg(ctx, design));
    for (const mood of BRICK_MOODS) paintArt(scene, BRICK_TEX.head(design, mood), head.width, head.height, (ctx) => paintBrickHead(ctx, design, mood));
    for (const dent of BRICK_DENTS) paintArt(scene, BRICK_TEX.shield(design, dent), shield.width, shield.height, (ctx) => paintBrickShield(ctx, design, dent));
  }
  paintArt(scene, BRICK_TEX.spark, BRICK_SPARK.size, BRICK_SPARK.size, paintBrickSpark);
  paintArt(scene, BRICK_TEX.half, BRICK_SPARK.badge.width, BRICK_SPARK.badge.height, paintBrickHalfBadge);
}
