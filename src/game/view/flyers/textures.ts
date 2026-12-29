/**
 * Texturas de las tropas que vuelan (T-117): las piezas de cada propuesta y la marca de la casilla donde cae una carga
 * (`FLYER_TEX`). `registerTextures` pinta las del juego (`GAME_FLYERS`) y la galeria `/proposals/bichos.html`, las demas despues.
 */
import type * as Phaser from 'phaser';
import { stroke } from '../bugArt';
import type { Ctx } from '../canvasKit';
import { CITY_MOODS, type CityMood, type PieceSize } from '../cityTroops/design';
import { paintArt } from '../textures';
import type { FlyerDesign, FlyerDesignId } from './design';

export const FLYER_TEX = {
  body: (id: FlyerDesignId) => `flyer-${id}-body`,
  head: (id: FlyerDesignId, mood: CityMood) => `flyer-${id}-head-${mood}`,
  wing: (id: FlyerDesignId) => `flyer-${id}-wing`,
  grip: (id: FlyerDesignId) => `flyer-${id}-grip`,
  rig: (id: FlyerDesignId) => `flyer-${id}-rig`,
  load: (id: FlyerDesignId) => `flyer-${id}-load`,
  ring: 'flyer-payload-ring',
} as const;

export const PAYLOAD_RING_SIZE = 160;

/** El aro de la casilla donde cae: rayas naranjas y blancas, como la cinta de una obra, con su contorno para verse sobre cualquier suelo. */
function paintRing(ctx: Ctx, size: number): void {
  const [c, r, dashes] = [size / 2, size / 2 - 12, 16];
  ctx.beginPath();
  ctx.arc(c, c, r, 0, Math.PI * 2);
  stroke(ctx, 'rgba(32, 24, 30, 0.85)', 17);
  for (let i = 0; i < dashes; i++) {
    ctx.beginPath();
    ctx.arc(c, c, r, (i / dashes) * Math.PI * 2, ((i + 1) / dashes) * Math.PI * 2);
    stroke(ctx, i % 2 ? '#ffffff' : '#ff7a1f', 10);
  }
}

export function registerFlyerTextures(scene: Phaser.Scene, designs: readonly FlyerDesign[]): void {
  const piece = (key: string, size: PieceSize, paint: (ctx: Ctx) => void) =>
    paintArt(scene, key, size.width, size.height, (ctx) => {
      ctx.translate(size.cx, size.cy);
      paint(ctx);
    });
  for (const { id, body, head, wing, grip, cargo } of designs) {
    piece(FLYER_TEX.body(id), body, body.paint);
    for (const mood of CITY_MOODS) piece(FLYER_TEX.head(id, mood), head, (ctx) => head.paint(ctx, mood));
    piece(FLYER_TEX.wing(id), wing, wing.paint);
    piece(FLYER_TEX.grip(id), grip, grip.paint);
    piece(FLYER_TEX.rig(id), cargo.rig, cargo.rig.paint);
    piece(FLYER_TEX.load(id), cargo.load, cargo.load.paint);
  }
  paintArt(scene, FLYER_TEX.ring, PAYLOAD_RING_SIZE, PAYLOAD_RING_SIZE, (ctx) => paintRing(ctx, PAYLOAD_RING_SIZE));
}
