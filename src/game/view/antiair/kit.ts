/**
 * Lo que comparten las propuestas nuevas de la antiaerea (T-118): la cara que mira al cielo, las hojas de la base y los tallos. Sin Phaser.
 *
 * Medidas en pixeles de diseno, 160 por casilla. Lo de cada una, en su archivo: `flytrap.ts`, `radarFlower.ts` y `pitcher.ts`.
 */
import { circle, ellipse, leafShape, type Ctx } from '../canvasKit';
import { curveTube, fillStroke } from '../shooters/kit';
import type { Point } from './design';

export type Face = 'ready' | 'spent' | 'asleep';

export interface FaceLook {
  readonly outline: string;
  readonly cheek: string;
  /** Separacion de los ojos desde el centro y su tamano. */
  readonly gap: number;
  readonly eye: number;
}

/** Ojos y boca alrededor de (0, 0): lista mira arriba y sonrie; recien tirado aprieta los ojos; dormida los cierra. */
export function paintFace(ctx: Ctx, face: Face, { outline, cheek, gap, eye }: FaceLook): void {
  for (const side of [-1, 1]) {
    const x = side * gap;
    ellipse(ctx, x + side * eye * 0.95, eye * 1.35, eye * 0.62, eye * 0.4, cheek);
    ctx.strokeStyle = outline;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (face === 'ready') {
      ellipse(ctx, x, 0, eye, eye * 1.18, '#ffffff');
      ctx.lineWidth = eye * 0.2;
      ctx.beginPath();
      ctx.ellipse(x, 0, eye, eye * 1.18, 0, 0, Math.PI * 2);
      ctx.stroke();
      circle(ctx, x, -eye * 0.42, eye * 0.6, '#16241a');
      circle(ctx, x + eye * 0.2, -eye * 0.68, eye * 0.22, '#ffffff');
      continue;
    }
    ctx.lineWidth = eye * 0.34;
    ctx.beginPath();
    if (face === 'asleep') {
      ctx.arc(x, -eye * 0.15, eye * 0.76, 0.12 * Math.PI, 0.88 * Math.PI);
    } else {
      ctx.moveTo(x + side * eye * 0.7, -eye * 0.65);
      ctx.lineTo(x - side * eye * 0.5, 0);
      ctx.lineTo(x + side * eye * 0.7, eye * 0.65);
    }
    ctx.stroke();
  }
  ctx.lineWidth = eye * 0.28;
  ctx.beginPath();
  if (face === 'spent') {
    ctx.ellipse(0, eye * 1.5, eye * 0.42, eye * 0.34, 0, 0, Math.PI * 2);
    ctx.fillStyle = outline;
    ctx.fill();
  } else if (face === 'asleep') {
    ctx.moveTo(-eye * 0.35, eye * 1.45);
    ctx.lineTo(eye * 0.35, eye * 1.45);
    ctx.stroke();
  } else {
    ctx.arc(0, eye * 1.05, eye * 0.62, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();
  }
}

export interface LeafLook {
  readonly fill: readonly [string, string];
  readonly line: string;
  readonly vein: string;
}

/** Hoja ancha y lisa de (`x`, `y`) hacia `angle`, con su nervio. */
export function paintLeaf(ctx: Ctx, x: number, y: number, length: number, width: number, angle: number, { fill, line, vein }: LeafLook): void {
  leafShape(ctx, x, y, length, width, angle);
  const g = ctx.createLinearGradient(x, y - width * 0.6, x, y + width * 0.6);
  g.addColorStop(0, fill[0]);
  g.addColorStop(1, fill[1]);
  fillStroke(ctx, g, line, 2.6);
  ctx.beginPath();
  ctx.moveTo(x + Math.cos(angle) * length * 0.12, y + Math.sin(angle) * length * 0.12);
  ctx.lineTo(x + Math.cos(angle) * length * 0.82, y + Math.sin(angle) * length * 0.82);
  ctx.strokeStyle = vein;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** Tallo de `from` a `to` pasando cerca de `via`, de `w0` a `w1` de ancho. */
export function paintStalk(ctx: Ctx, from: Point, via: Point, to: Point, w0: number, w1: number, fill: string, line: string): void {
  curveTube(ctx, from, via, to, w0, w1);
  fillStroke(ctx, fill, line, 2.6);
}

/** Zarcillo enroscado de (`x`, `y`) hacia `side`. */
export function paintCurl(ctx: Ctx, x: number, y: number, side: 1 | -1, size: number, color: string, line: string): void {
  for (const [style, width] of [[line, 5.4], [color, 2.6]] as const) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + side * 16 * size, y - 4 * size, x + side * 20 * size, y - 18 * size);
    ctx.bezierCurveTo(x + side * 23 * size, y - 32 * size, x + side * 38 * size, y - 28 * size, x + side * 33 * size, y - 17 * size);
    ctx.quadraticCurveTo(x + side * 29 * size, y - 12 * size, x + side * 26 * size, y - 19 * size);
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}
