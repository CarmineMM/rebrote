/**
 * Dibujos de la linea de luz con que se apunta de lejos (T-108), sin Phaser: el trazo, que la vista estira de la farola a la
 * casilla, la mirilla del suelo y el aro que se cierra sobre ella (`AIM_TEX`, `registerAimTextures`).
 *
 * Los tres llevan el borde oscuro y el centro claro: se leen sobre el cesped, de noche y en gris. No parpadean.
 */
import type * as Phaser from 'phaser';
import { circle, type Ctx } from './canvasKit';
import { paintArt } from './textures';

export const AIM_TEX = { line: 'aim-line', mark: 'aim-mark', ring: 'aim-ring' } as const;

/** El trazo, tumbado; la mirilla y el aro, de lado `mark` y vistos desde arriba: la vista los aplasta como la casilla. */
export const AIM_SIZE = { line: { width: 64, height: 16 }, mark: 192 } as const;

export const AIM_COLORS = { edge: '#2b2413', core: '#fffbe0', glow: 0xfff0b0 } as const;

/** De abajo arriba: el borde, medio transparente para que no tape, y el centro. */
export function paintAimLine(ctx: Ctx, width: number, height: number): void {
  ctx.fillStyle = 'rgba(43, 36, 19, 0.62)';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = AIM_COLORS.core;
  ctx.fillRect(0, height * 0.27, width, height * 0.46);
}

/** Un trazo con borde: primero el oscuro, mas ancho, y encima el claro. */
function edged(ctx: Ctx, path: () => void, width: number): void {
  ctx.lineCap = 'round';
  for (const [color, w] of [
    [AIM_COLORS.edge, width + 6],
    [AIM_COLORS.core, width],
  ] as const) {
    path();
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.stroke();
  }
}

/** La mirilla: un aro con cuatro rayas que lo cruzan y un punto en medio. */
export function paintAimMark(ctx: Ctx, size: number): void {
  const mid = size / 2;
  const r = size * 0.33;
  edged(ctx, () => (ctx.beginPath(), ctx.arc(mid, mid, r, 0, Math.PI * 2)), 7);
  edged(
    ctx,
    () => {
      ctx.beginPath();
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        ctx.moveTo(mid + dx * r * 0.62, mid + dy * r * 0.62);
        ctx.lineTo(mid + dx * r * 1.36, mid + dy * r * 1.36);
      }
    },
    7,
  );
  circle(ctx, mid, mid, 10, AIM_COLORS.edge);
  circle(ctx, mid, mid, 6.5, AIM_COLORS.core);
}

/** El aro que se cierra sobre la mirilla: lo que le queda para disparar. */
export function paintAimRing(ctx: Ctx, size: number): void {
  const mid = size / 2;
  edged(ctx, () => (ctx.beginPath(), ctx.arc(mid, mid, mid - 7, 0, Math.PI * 2)), 4.5);
}

export function registerAimTextures(scene: Phaser.Scene): void {
  paintArt(scene, AIM_TEX.line, AIM_SIZE.line.width, AIM_SIZE.line.height, paintAimLine);
  paintArt(scene, AIM_TEX.mark, AIM_SIZE.mark, AIM_SIZE.mark, paintAimMark);
  paintArt(scene, AIM_TEX.ring, AIM_SIZE.mark, AIM_SIZE.mark, paintAimRing);
}
