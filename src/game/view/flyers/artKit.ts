/**
 * Lo que comparten los pintores de las tropas que vuelan (T-117), sin Phaser: el pelo a mechones, las franjas que siguen el bulto
 * del cuerpo y el ala transparente con sus nervios. Lo demas sale del kit de la ciudad (`cityTroops/kit.ts`).
 */
import { radial, stroke, type Point } from '../bugArt';
import type { Ctx } from '../canvasKit';

type Three = readonly [string, string, string];

/** Contorno de una bola de pelo: un ovalo con `tufts` mechones que salen `depth` hacia fuera, peinados hacia atras. */
export function furPath(ctx: Ctx, x: number, y: number, rx: number, ry: number, tufts: number, depth: number): void {
  const at = (t: number, out: number): Point => ({ x: x + Math.cos(t) * (rx + out), y: y + Math.sin(t) * (ry + out) });
  ctx.beginPath();
  for (let i = 0; i <= tufts; i++) {
    const t = (i / tufts) * Math.PI * 2;
    const p = at(t, 0);
    if (i === 0) {
      ctx.moveTo(p.x, p.y);
      continue;
    }
    // La punta del mechon, algo mas alla de la mitad: el pelo cae hacia un lado.
    const tip = at(t - (Math.PI * 2 * 0.38) / tufts, depth);
    ctx.quadraticCurveTo(tip.x, tip.y, p.x, p.y);
  }
  ctx.closePath();
}

/** Bola de pelo con su degradado y su contorno. `inside` pinta encima sin salirse (franjas, manchas). */
export function furBall(
  ctx: Ctx,
  { x, y, rx, ry, tufts = 22, depth = 6 }: { x: number; y: number; rx: number; ry: number; tufts?: number; depth?: number },
  colors: Three,
  outline: string,
  inside?: () => void,
): void {
  ctx.lineJoin = 'round';
  furPath(ctx, x, y, rx, ry, tufts, depth);
  ctx.fillStyle = radial(ctx, x, y, Math.max(rx, ry) * 1.15, colors);
  ctx.fill();
  if (inside) {
    ctx.save();
    furPath(ctx, x, y, rx, ry, tufts, depth);
    ctx.clip();
    inside();
    ctx.restore();
  }
  furPath(ctx, x, y, rx, ry, tufts, depth);
  stroke(ctx, outline, 3.4);
}

/** Franja de arriba abajo entre `x0` y `x1`, curvada `bulge` hacia atras como el bulto del cuerpo y con el borde de pelo. */
export function band(ctx: Ctx, x0: number, x1: number, bulge: number, half: number, color: string): void {
  const teeth = 9;
  const edge = (x: number, t: number) => x + bulge * (1 - (t * 2 - 1) ** 2);
  ctx.beginPath();
  ctx.moveTo(x0, -half);
  for (let i = 1; i <= teeth; i++) ctx.lineTo(edge(x0, i / teeth), -half + (2 * half * i) / teeth);
  for (let i = teeth; i >= 0; i--) {
    // El borde de atras, en zigzag: el pelo de una franja se mete en la otra.
    ctx.lineTo(edge(x1, i / teeth) + (i % 2 ? 4 : -1), -half + (2 * half * i) / teeth);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

/** Mechones sueltos por encima del pelo, cortos y claros, hacia atras. */
export function tufts(ctx: Ctx, color: string, spots: ReadonlyArray<readonly [number, number]>, length = 8): void {
  ctx.lineCap = 'round';
  for (const [x, y] of spots) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + length * 0.6, y - 1, x + length, y + 4);
    stroke(ctx, color, 2.4);
  }
}

/** Ala de insecto desde 0, 0 hacia arriba: una gota de `length` por `width`, transparente, con sus nervios y su brillo. */
export function membrane(ctx: Ctx, length: number, width: number, colors: { readonly fill: Three; readonly vein: string; readonly outline: string }, veins = 3): void {
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-width * 0.95, -length * 0.45, -width * 0.6, -length * 1.02, width * 0.08, -length);
    ctx.bezierCurveTo(width * 0.75, -length * 0.96, width * 0.62, -length * 0.4, 0, 0);
    ctx.closePath();
  };
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const g = ctx.createLinearGradient(0, -length, 0, 0);
  g.addColorStop(0, colors.fill[0]);
  g.addColorStop(0.55, colors.fill[1]);
  g.addColorStop(1, colors.fill[2]);
  path();
  ctx.fillStyle = g;
  ctx.fill();
  for (let i = 0; i < veins; i++) {
    const t = veins === 1 ? 0 : (i / (veins - 1)) * 2 - 1;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.quadraticCurveTo(t * width * 0.3 - width * 0.06, -length * 0.5, t * width * 0.4 - width * 0.06, -length * (0.88 - Math.abs(t) * 0.1));
    stroke(ctx, colors.vein, 1.8);
  }
  path();
  stroke(ctx, colors.outline, 2.8);
}
