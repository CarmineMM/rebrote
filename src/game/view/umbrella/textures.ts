/**
 * Las texturas del paraguas de Ada (T-119): la copa con cada numero de varillas sanas, su palo, el gajo que se cae y el paraguas entero, para su
 * foto en el Taller. Las pide `MountStage` al crear la escena si la partida lo lleva; lo ya pintado no se repite.
 */
import type * as Phaser from 'phaser';
import { UMBRELLA } from '../../config/balance';
import { paintArt } from '../textures';
import { UMBRELLA_DESIGN, UMBRELLA_SHAPES } from './designs';
import { CANOPY_SIZE, TIN, paintPole, paintTinRivet, paintTip, tinFill, type Ctx } from './kit';

export const UMBRELLA_TEX = {
  canopy: (left: number): string => `umbrella-${UMBRELLA_DESIGN}-${left}`,
  pole: 'umbrella-pole',
  scrap: 'umbrella-scrap',
  whole: `umbrella-${UMBRELLA_DESIGN}-whole`,
} as const;

/** El palo, de pie: se estira hasta la copa. Su origen, `cx` y `footY`. */
export const POLE_SIZE = { width: 26, height: 120, cx: 13, topY: 6, footY: 114 } as const;
/** El gajo suelto que se cae al romperse una varilla. */
export const SCRAP_SIZE = { width: 48, height: 56 } as const;
/** El paraguas entero con su palo, sin nada debajo. `cx`, `footY`: donde se clava. */
export const WHOLE_SIZE = { width: 212, height: 180, cx: 106, footY: 168 } as const;

function paintCanopy(ctx: Ctx, left: number): void {
  ctx.translate(CANOPY_SIZE.cx, CANOPY_SIZE.cy);
  UMBRELLA_SHAPES[UMBRELLA_DESIGN].canopy(ctx, left);
}

export function paintScrap(ctx: Ctx): void {
  ctx.beginPath();
  ctx.moveTo(24, 5);
  ctx.quadraticCurveTo(7, 22, 6, 45);
  ctx.quadraticCurveTo(24, 36, 42, 45);
  ctx.quadraticCurveTo(41, 22, 24, 5);
  ctx.closePath();
  ctx.fillStyle = tinFill(ctx, { x: 8, y: 6 }, { x: 42, y: 48 }, 0.3);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = TIN.line;
  ctx.stroke();
  paintTinRivet(ctx, { x: 24, y: 22 });
  paintTip(ctx, { x: 24, y: 43 });
}

export function paintWholeUmbrella(ctx: Ctx): void {
  paintPole(ctx, { x: WHOLE_SIZE.cx, y: 50 }, { x: WHOLE_SIZE.cx, y: WHOLE_SIZE.footY });
  ctx.translate(WHOLE_SIZE.cx, 82);
  UMBRELLA_SHAPES[UMBRELLA_DESIGN].canopy(ctx, UMBRELLA.ribs);
}

/** Solo el entero: para las fotos. */
export function registerUmbrellaPhoto(scene: Phaser.Scene): void {
  paintArt(scene, UMBRELLA_TEX.whole, WHOLE_SIZE.width, WHOLE_SIZE.height, paintWholeUmbrella);
}

export function registerUmbrellaTextures(scene: Phaser.Scene): void {
  for (let left = 1; left <= UMBRELLA.ribs; left++) paintArt(scene, UMBRELLA_TEX.canopy(left), CANOPY_SIZE.width, CANOPY_SIZE.height, (ctx) => paintCanopy(ctx, left));
  paintArt(scene, UMBRELLA_TEX.pole, POLE_SIZE.width, POLE_SIZE.height, (ctx) => paintPole(ctx, { x: POLE_SIZE.cx, y: POLE_SIZE.topY }, { x: POLE_SIZE.cx, y: POLE_SIZE.footY }));
  paintArt(scene, UMBRELLA_TEX.scrap, SCRAP_SIZE.width, SCRAP_SIZE.height, paintScrap);
}
