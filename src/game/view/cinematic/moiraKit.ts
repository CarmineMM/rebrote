/**
 * Trazos de Moira (T-095): curvas muestreadas y lineas de ancho variable, que se afinan en las puntas como una linea de luz o
 * de tinta. Las usan su cara (`moiraFace.ts`), su cuerpo (`moiraArt.ts`) y su boceto (`moiraSketch.ts`). Sin Phaser.
 */
import type { Ctx, Pt } from './geometry';

/** Los puntos de la curva suave que pasa por todos los de la lista (la de `smoothPath`), con `steps` por tramo. */
export function sampleCurve(points: readonly Pt[], steps = 8): Pt[] {
  if (points.length < 3) return [...points];
  const out: Pt[] = [points[0]];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const a = 2 * t ** 3 - 3 * t ** 2 + 1;
      const b = t ** 3 - 2 * t ** 2 + t;
      const c = -2 * t ** 3 + 3 * t ** 2;
      const d = t ** 3 - t ** 2;
      out.push({
        x: a * p1.x + (b * (p2.x - p0.x)) / 2 + c * p2.x + (d * (p3.x - p1.x)) / 2,
        y: a * p1.y + (b * (p2.y - p0.y)) / 2 + c * p2.y + (d * (p3.y - p1.y)) / 2,
      });
    }
  }
  return out;
}

/** Camino de una cinta alrededor de una linea ya muestreada; `width(t)` es su ancho a cada altura, de 0 a 1. */
export function ribbonPath(ctx: Ctx, line: readonly Pt[], width: (t: number) => number): void {
  const n = line.length;
  if (n < 2) return;
  const side = (sign: number, i: number): Pt => {
    const a = line[Math.max(0, i - 1)];
    const b = line[Math.min(n - 1, i + 1)];
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const half = (width(i / (n - 1)) / 2) * sign;
    return { x: line[i].x - ((b.y - a.y) / len) * half, y: line[i].y + ((b.x - a.x) / len) * half };
  };
  const first = side(1, 0);
  ctx.moveTo(first.x, first.y);
  for (let i = 1; i < n; i++) {
    const p = side(1, i);
    ctx.lineTo(p.x, p.y);
  }
  for (let i = n - 1; i >= 0; i--) {
    const p = side(-1, i);
    ctx.lineTo(p.x, p.y);
  }
  ctx.closePath();
}

/** Ancho que nace fino, engorda en `peak` (de 0 a 1) y vuelve a afinarse: el trazo de una pluma. */
export const swell = (max: number, peak = 0.5, tip = 0.12) => (t: number): number => {
  const k = t < peak ? t / (peak || 1) : (1 - t) / (1 - peak || 1);
  return max * (tip + (1 - tip) * Math.sin((Math.max(0, k) * Math.PI) / 2));
};

/** Una linea suave de ancho variable, rellena de un color. */
export function stroke(ctx: Ctx, points: readonly Pt[], width: (t: number) => number, color: string, alpha = 1): void {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ribbonPath(ctx, sampleCurve(points), width);
  ctx.fill();
  ctx.restore();
}

/** Lo que baja un halo hacia fuera: suave en el centro y en el borde, para que no se vea la mancha. */
const FALLOFF = [1, 0.86, 0.6, 0.34, 0.14, 0.04, 0] as const;

/** Un halo ovalado y girado: la luz o la sombra suave de un plano de la cara. `rgb`, sin parentesis ("125, 255, 192"). */
export function softSpot(ctx: Ctx, x: number, y: number, rx: number, ry: number, rgb: string, alpha: number, angle = 0): void {
  if (alpha <= 0) return;
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  FALLOFF.forEach((k, i) => gradient.addColorStop(i / (FALLOFF.length - 1), `rgba(${rgb}, ${k * alpha})`));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(1, ry / rx);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** La misma linea al otro lado de la cara (x cambiada de signo), en el mismo orden. */
export const across = (points: readonly Pt[]): Pt[] => points.map((p) => ({ x: -p.x, y: p.y }));

/** Una lista de puntos escrita como pares, para que un dibujo se lea en pocas lineas. */
export const pts = (...pairs: readonly (readonly [number, number])[]): Pt[] => pairs.map(([x, y]) => ({ x, y }));
