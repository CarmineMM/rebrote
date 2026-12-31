/**
 * Las texturas de la antiaerea del juego (T-118, `ANTIAIR_LOOK`): una por pieza, la planta entera y quieta (la carta en la mano, el fantasma y las
 * fotos) y lo que lanza.
 *
 * Las pide `GadgetStage` al crear la escena si la partida la lleva, y su foto, el Laboratorio (`researchPortrait.ts`); lo ya pintado no se repite.
 */
import type * as Phaser from 'phaser';
import { ANTIAIR } from '../../config/balance';
import type { Ctx } from '../canvasKit';
import { paintArt } from '../textures';
import { ANTIAIR_DESIGNS, ANTIAIR_LOOK } from './catalog';
import type { Moment, Part } from './design';

const DESIGN = ANTIAIR_DESIGNS[ANTIAIR_LOOK];

export const ANTIAIR_TEX = {
  whole: `antiair-${ANTIAIR_LOOK}-whole`,
  shot: `antiair-${ANTIAIR_LOOK}-shot`,
  part: (name: string): string => `antiair-${ANTIAIR_LOOK}-${name}`,
} as const;

/** La planta entera, con sitio para lo que le sale por arriba y por los lados. */
export const ANTIAIR_SIZE = { width: 188, height: 186, footX: 94, footY: 176 } as const;

/** Cargada, sin blanco y sin mecerse. */
const STILL: Moment = { sinceMs: ANTIAIR.fireIntervalMs, everyMs: ANTIAIR.fireIntervalMs, aim: 0, side: 0, t: 0, asleep: false };

/** La planta entera, cargada y quieta. */
export function paintWholeAntiair(ctx: Ctx): void {
  for (const { part, x, y, angle = 0, sx = 1, sy = 1, alpha = 1 } of DESIGN.pose(STILL)) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(ANTIAIR_SIZE.footX + x, ANTIAIR_SIZE.footY + y);
    ctx.rotate(angle);
    ctx.scale(sx, sy);
    DESIGN.parts[part].paint(ctx);
    ctx.restore();
  }
}

function paintPart(scene: Phaser.Scene, key: string, { width, height, cx, cy, paint }: Part): void {
  paintArt(scene, key, width, height, (ctx) => {
    ctx.translate(cx, cy);
    paint(ctx);
  });
}

/** Solo la planta entera: para las fotos. */
export function registerAntiairPhoto(scene: Phaser.Scene): void {
  paintArt(scene, ANTIAIR_TEX.whole, ANTIAIR_SIZE.width, ANTIAIR_SIZE.height, paintWholeAntiair);
}

export function registerAntiairTextures(scene: Phaser.Scene): void {
  registerAntiairPhoto(scene);
  for (const [name, part] of Object.entries(DESIGN.parts)) paintPart(scene, ANTIAIR_TEX.part(name), part);
  paintPart(scene, ANTIAIR_TEX.shot, DESIGN.volley.part);
}
