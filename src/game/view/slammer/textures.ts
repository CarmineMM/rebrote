/**
 * Texturas de Slammer, el Relampago (T-123): las piezas de cada propuesta con sus dos pieles, la suya y la de sus copias, y las de sus picados
 * (`SLAMMER_TEX`). `registerBossTextures` pinta la del juego (`SLAMMER_DESIGN`) y la galeria `/proposals/jefes.html`, todas.
 */
import type * as Phaser from 'phaser';
import type { Ctx } from '../canvasKit';
import type { PieceSize } from '../cityTroops/design';
import { paintArt } from '../textures';
import { SLAMMER_DESIGN } from './catalog';
import { SLAMMER_COATS, SLAMMER_MOODS, type SlammerCoat, type SlammerDesign, type SlammerDesignId, type SlammerMood } from './design';
import { SLAMMER_FX_SIZE, paintBoing, paintCrack, paintDiveEdge, paintDiveShadow, paintDiveStreak, paintStar } from './fxArt';

export const SLAMMER_TEX = {
  body: (id: SlammerDesignId, coat: SlammerCoat) => `slammer-${id}-${coat}-body`,
  head: (id: SlammerDesignId, coat: SlammerCoat, mood: SlammerMood) => `slammer-${id}-${coat}-head-${mood}`,
  wing: (id: SlammerDesignId, coat: SlammerCoat) => `slammer-${id}-${coat}-wing`,
  trail: (id: SlammerDesignId) => `slammer-${id}-trail`,
  shadow: 'slammer-shadow',
  edge: 'slammer-edge',
  streak: 'slammer-streak',
  crack: 'slammer-crack',
  boing: 'slammer-boing',
  star: 'slammer-star',
} as const;

export function registerSlammerTextures(scene: Phaser.Scene, designs: readonly SlammerDesign[] = [SLAMMER_DESIGN]): void {
  const piece = (key: string, size: PieceSize, paint: (ctx: Ctx) => void) =>
    paintArt(scene, key, size.width, size.height, (ctx) => {
      ctx.translate(size.cx, size.cy);
      paint(ctx);
    });
  for (const { id, palettes, body, head, wing, trail } of designs) {
    for (const coat of SLAMMER_COATS) {
      const palette = palettes[coat];
      piece(SLAMMER_TEX.body(id, coat), body, (ctx) => body.paint(ctx, palette));
      for (const mood of SLAMMER_MOODS) piece(SLAMMER_TEX.head(id, coat, mood), head, (ctx) => head.paint(ctx, mood, palette));
      piece(SLAMMER_TEX.wing(id, coat), wing, (ctx) => wing.paint(ctx, palette));
    }
    piece(SLAMMER_TEX.trail(id), trail, (ctx) => trail.paint(ctx, palettes.boss));
  }
  const { shadow, streak, crack, boing, star } = SLAMMER_FX_SIZE;
  paintArt(scene, SLAMMER_TEX.shadow, shadow.width, shadow.height, (ctx) => paintDiveShadow(ctx, shadow.width));
  paintArt(scene, SLAMMER_TEX.edge, shadow.width, shadow.height, (ctx) => paintDiveEdge(ctx, shadow.width));
  paintArt(scene, SLAMMER_TEX.streak, streak.width, streak.height, (ctx) => paintDiveStreak(ctx, streak.width, streak.height));
  paintArt(scene, SLAMMER_TEX.crack, crack.width, crack.height, (ctx) => paintCrack(ctx, crack.width));
  paintArt(scene, SLAMMER_TEX.boing, boing.width, boing.height, (ctx) => paintBoing(ctx, boing.width));
  paintArt(scene, SLAMMER_TEX.star, star.width, star.height, (ctx) => paintStar(ctx, star.width));
}
