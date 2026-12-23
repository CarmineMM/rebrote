/**
 * Arte de la marea de Code Red en el cesped (T-089), sin Phaser: un trozo de orilla (`paintShore`), la lengua de agua granate con su
 * borde de espuma, uno por carril. Lo pone `TideShore` (`tideView.ts`): la orilla de la pleamar, el empujon de cada oleada y el frente
 * que barre el cesped al cambiar la marea. Mira a la izquierda, por donde entra. Los registra `codeRedTextures.ts`.
 */
import { type Ctx, circle } from './canvasKit';
import { CODE_RED_COLORS as C } from './codeRedArt';

/** Medidas de diseno: un carril de alto y dos casillas de agua detras del borde. `edge`, donde va el borde de espuma. */
export const TIDE_SIZE = { shore: { width: 340, height: 130, edge: 34 } } as const;

/** Lo que ondula el borde en cada altura del carril: encaja con el del carril de al lado. */
const ripple = (y: number, height: number): number => Math.sin((y / height) * Math.PI * 2) * 9 + Math.sin((y / height) * Math.PI * 4 + 1) * 4;

export function paintShore(ctx: Ctx): void {
  const { width, height, edge } = TIDE_SIZE.shore;
  const line = (offset: number) => {
    ctx.beginPath();
    for (let y = 0; y <= height; y += 5) ctx.lineTo(edge + offset + ripple(y, height), y);
  };
  // El agua: mas densa junto al borde y transparente hacia la derecha.
  line(0);
  ctx.lineTo(width, height);
  ctx.lineTo(width, 0);
  ctx.closePath();
  const water = ctx.createLinearGradient(edge - 10, 0, width, 0);
  water.addColorStop(0, 'rgba(124, 34, 69, 0.72)');
  water.addColorStop(0.45, 'rgba(116, 32, 63, 0.46)');
  water.addColorStop(1, 'rgba(90, 22, 50, 0)');
  ctx.fillStyle = water;
  ctx.fill();
  ctx.lineCap = 'round';
  for (const [offset, alpha, w] of [[46, 0.4, 4], [92, 0.24, 3.4], [146, 0.14, 3]] as const) {
    line(offset);
    ctx.strokeStyle = `rgba(253, 226, 232, ${alpha})`;
    ctx.lineWidth = w;
    ctx.stroke();
  }
  // El borde de espuma: bolitas de tamanos distintos, con su sombra.
  const steps = 13;
  for (const [dx, dr, color] of [[3, 1.5, C.foamShade], [0, 0, C.foam]] as const) {
    for (let i = 0; i <= steps; i++) {
      const y = (i / steps) * height;
      const r = 6.4 + 2.6 * Math.sin(i * 2.4) + dr;
      circle(ctx, edge + ripple(y, height) + dx, y, r, color);
    }
  }
}
