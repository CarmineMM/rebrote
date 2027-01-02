/**
 * Pinta lo que rodea a los picados de Slammer (T-123), sin Phaser.
 *
 * Son la sombra de la casilla a la que se lanza (`paintDiveShadow`), la raya que deja en el aire
 * (`paintDiveStreak`), la marca del aplaston (`paintCrack`), la estrella del rebote (`paintBoing`) y la estrellita del mareo (`paintStar`).
 *
 * Rebotar y aplastar se tienen que distinguir tambien en gris: el rebote es claro y va en alto, sobre el paraguas; el aplaston es oscuro y va en el suelo.
 */
import { stroke } from '../bugArt';
import type { Ctx } from '../canvasKit';

export const SLAMMER_FX_SIZE = {
  shadow: { width: 160, height: 160 },
  streak: { width: 320, height: 44 },
  crack: { width: 200, height: 200 },
  boing: { width: 200, height: 200 },
  star: { width: 44, height: 44 },
} as const;

const INK = '#1c1026';

/** Poligono de `points` puntas entre los radios `inner` y `outer`, con cada punta un poco distinta. */
function burst(ctx: Ctx, c: number, points: number, inner: number, outer: number, uneven = 0): void {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? inner : outer * (1 - uneven * ((Math.floor(i / 2) * 7) % 5) * 0.2);
    ctx.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r);
  }
  ctx.closePath();
}

/** Casi negra, con el borde de pinchos y un filo claro para que se vea sobre el asfalto. */
export function paintDiveShadow(ctx: Ctx, size: number): void {
  const c = size / 2;
  ctx.lineJoin = 'round';
  burst(ctx, c, 11, c * 0.7, c * 0.94);
  ctx.fillStyle = 'rgba(28, 16, 38, 0.88)';
  ctx.fill();
  stroke(ctx, 'rgba(255, 226, 90, 0.95)', 6);
  burst(ctx, c, 11, c * 0.34, c * 0.52);
  ctx.fillStyle = 'rgba(8, 3, 14, 0.9)';
  ctx.fill();
}

/** El borde de la sombra, solo, con su halo oscuro: va por delante de lo sembrado, que con el jardin lleno la tapa. */
export function paintDiveEdge(ctx: Ctx, size: number): void {
  const c = size / 2;
  ctx.lineJoin = 'round';
  burst(ctx, c, 11, c * 0.7, c * 0.9);
  stroke(ctx, 'rgba(28, 16, 38, 0.9)', 15);
  burst(ctx, c, 11, c * 0.7, c * 0.9);
  stroke(ctx, 'rgba(255, 226, 90, 1)', 7);
}

/** La raya: fina en la cola, que esta a la izquierda, y gorda en la punta. Con contorno, que se lee sobre cualquier fondo. */
export function paintDiveStreak(ctx: Ctx, width: number, height: number): void {
  const c = height / 2;
  const wedge = (half: number, from: number, colors: readonly [string, string]) => {
    const g = ctx.createLinearGradient(from, 0, width, 0);
    g.addColorStop(0, colors[0]);
    g.addColorStop(1, colors[1]);
    ctx.beginPath();
    ctx.moveTo(from, c);
    ctx.quadraticCurveTo(width * 0.6, c - half * 0.7, width - half, c - half);
    ctx.quadraticCurveTo(width, c, width - half, c + half);
    ctx.quadraticCurveTo(width * 0.6, c + half * 0.7, from, c);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
  };
  wedge(20, 0, ['rgba(58, 26, 68, 0)', 'rgba(58, 26, 68, 0.75)']);
  wedge(14, width * 0.08, ['rgba(255, 210, 46, 0)', 'rgba(255, 210, 46, 0.95)']);
  wedge(6, width * 0.3, ['rgba(255, 255, 255, 0)', 'rgba(255, 255, 255, 0.95)']);
}

/** El aplaston: una mancha oscura con grietas. Va en el suelo. */
export function paintCrack(ctx: Ctx, size: number): void {
  const c = size / 2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  for (const [i, length] of [0.94, 0.72, 0.9, 0.66, 0.96, 0.74, 0.86, 0.7, 0.92].entries()) {
    const a = (i / 9) * Math.PI * 2 + 0.3;
    const at = (t: number, off: number) => [c + Math.cos(a + off) * c * t, c + Math.sin(a + off) * c * t] as const;
    ctx.beginPath();
    ctx.moveTo(...at(0.3, 0));
    ctx.lineTo(...at(length * 0.62, 0.12));
    ctx.lineTo(...at(length * 0.76, -0.06));
    ctx.lineTo(...at(length, 0.05));
    stroke(ctx, 'rgba(24, 12, 20, 0.85)', 8 - (i % 3));
  }
  burst(ctx, c, 9, c * 0.36, c * 0.54, 0.4);
  ctx.fillStyle = 'rgba(24, 12, 20, 0.85)';
  ctx.fill();
}

/** El rebote: una estrella blanca hueca, de comic. */
export function paintBoing(ctx: Ctx, size: number): void {
  const c = size / 2;
  ctx.lineJoin = 'round';
  burst(ctx, c, 10, c * 0.6, c * 0.9, 0.3);
  stroke(ctx, INK, 19);
  stroke(ctx, '#ffffff', 11);
}

export function paintStar(ctx: Ctx, size: number): void {
  const c = size / 2;
  ctx.lineJoin = 'round';
  burst(ctx, c, 5, c * 0.36, c * 0.8);
  stroke(ctx, INK, 8);
  ctx.fillStyle = '#ffe45c';
  ctx.fill();
}
