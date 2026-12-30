/**
 * Piezas del paraguas de Ada (T-119): medidas, colores de la chapa y pintores que comparten las tres propuestas (gajo, varilla, remache, palo).
 *
 * Sin Phaser. La copa se pinta con el origen en el centro de su borde y va delante de la pieza que cubre, justo encima de su cabeza; el palo,
 * detras. Cada una de las cinco varillas lleva su gajo de chapa: al romperse cae el gajo y queda la varilla torcida, asi que lo que falta se
 * cuenta en la silueta, sin numeros y sin color. Medidas en pixeles de diseno, 160 por casilla. La paleta es la de Ada (`crossbowKit.ts`).
 */
import { BRASS, BRASS_LINE, circle, ellipse, fillStroke, type Ctx, type Tone } from '../crossbowKit';

export type { Ctx, Tone };

/** Textura de la copa: su origen (`cx`, `cy`) es el centro del borde. */
export const CANOPY_SIZE = { width: 212, height: 132, cx: 106, cy: 84 } as const;

/** Donde se clava el palo, desde los pies de lo que cubre: detras y del lado de la nuca, lejos del canon. */
export const POLE_FOOT = { x: -42, y: -5 } as const;

/** Las varillas, de izquierda a derecha, en el orden en que se rompen: de fuera adentro. La del centro, la ultima. */
export const BREAK_ORDER = [0, 4, 1, 3, 2] as const;

export const TIN: Tone = { fill: ['#fbfdff', '#b9c6d2', '#6f7f8e'], line: '#2f3b46' };
/** Lo de debajo de la chapa, que se ve por los huecos. */
export const UNDERSIDE = ['#56636f', '#333e48'] as const;
export const COPPER_PATCH: Tone = { fill: ['#ffd9b8', '#d98650', '#8a4620'], line: '#4a1e08' };
export const CORAL = '#ee7a62';
export const STEEL_ROD = { light: '#dfe7ee', line: '#2f3b46' } as const;

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** ¿Sigue sana la varilla `rib` con `left` sin romper? */
export function ribStands(rib: number, left: number): boolean {
  return BREAK_ORDER.indexOf(rib as (typeof BREAK_ORDER)[number]) >= BREAK_ORDER.length - left;
}

/** Chapa con la luz arriba a la izquierda, algo mas oscura cuanto mas a la derecha cae (`shade`, de 0 a 1): se leen los gajos en gris. */
export function tinFill(ctx: Ctx, from: Point, to: Point, shade: number): CanvasGradient {
  const g = ctx.createLinearGradient(from.x, from.y, to.x, to.y);
  const [light, mid, dark] = TIN.fill;
  g.addColorStop(0, shade > 0.6 ? mid : light);
  g.addColorStop(0.5, shade > 0.3 ? mix(mid, dark, (shade - 0.3) * 0.6) : mid);
  g.addColorStop(1, mix(mid, dark, 0.45 + shade * 0.55));
  return g;
}

function mix(a: string, b: string, k: number): string {
  const part = (hex: string, i: number) => Number.parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(part(a, i) + (part(b, i) - part(a, i)) * Math.max(0, Math.min(1, k)))).join(',')})`;
}

/** Una varilla: de `from` a `to`, combada hacia `bend`. */
export function paintRod(ctx: Ctx, from: Point, to: Point, bend: Point, width = 3.4): void {
  ctx.lineCap = 'round';
  for (const [w, color] of [
    [width + 3, STEEL_ROD.line],
    [width, STEEL_ROD.light],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.quadraticCurveTo(bend.x, bend.y, to.x, to.y);
    ctx.lineWidth = w;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
}

/** Una varilla rota: sale del centro, se dobla a medio camino y la punta se queda mirando al cielo. */
export function paintBrokenRod(ctx: Ctx, hub: Point, tip: Point): void {
  const side = tip.x === hub.x ? 0.25 : Math.sign(tip.x - hub.x);
  const elbow = { x: hub.x + (tip.x - hub.x) * 0.62, y: hub.y + (tip.y - hub.y) * 0.36 };
  const end = { x: elbow.x + side * 15, y: elbow.y - 24 };
  paintRod(ctx, hub, elbow, { x: (hub.x + elbow.x) / 2, y: Math.min(hub.y, elbow.y) + 1 }, 3);
  paintRod(ctx, elbow, end, { x: elbow.x + side * 11, y: elbow.y - 4 }, 3);
  circle(ctx, end.x, end.y, 3.4, STEEL_ROD.line);
}

/** Bolita de latón en la punta de una varilla sana. */
export function paintTip(ctx: Ctx, at: Point, r = 5): void {
  const g = ctx.createRadialGradient(at.x - r * 0.4, at.y - r * 0.4, r * 0.1, at.x, at.y, r);
  g.addColorStop(0, BRASS[0]);
  g.addColorStop(0.5, BRASS[1]);
  g.addColorStop(1, BRASS[2]);
  ctx.beginPath();
  ctx.arc(at.x, at.y, r, 0, Math.PI * 2);
  fillStroke(ctx, g, BRASS_LINE, 2);
}

export function paintTinRivet(ctx: Ctx, at: Point, r = 2.6): void {
  circle(ctx, at.x, at.y, r, TIN.line);
  circle(ctx, at.x - 0.5, at.y - 0.6, r * 0.62, '#eef4f9');
}

/** Un parche de cobre con sus remaches: lo ha arreglado Ada mas de una vez. */
export function paintPatch(ctx: Ctx, at: Point, size: number, angle: number): void {
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.roundRect(-size / 2, -size * 0.38, size, size * 0.76, 3);
  const g = ctx.createLinearGradient(-size / 2, -size / 2, size / 2, size / 2);
  COPPER_PATCH.fill.forEach((color, i) => g.addColorStop(i / 2, color));
  fillStroke(ctx, g, COPPER_PATCH.line, 1.8);
  for (const [x, y] of [
    [-0.33, -0.2],
    [0.33, -0.2],
    [-0.33, 0.2],
    [0.33, 0.2],
  ]) circle(ctx, x * size, y * size, 1.5, COPPER_PATCH.line);
  ctx.restore();
}

/** Reflejo de la chapa: una pincelada blanca. */
export function paintGlint(ctx: Ctx, from: Point, to: Point, bend: Point, width = 4): void {
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.quadraticCurveTo(bend.x, bend.y, to.x, to.y);
  ctx.lineCap = 'round';
  ctx.lineWidth = width;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.stroke();
}

/** El palo, de la copa (`top`) al suelo (`foot`), con el mango de madera de Ada clavado en la tierra. */
export function paintPole(ctx: Ctx, top: Point, foot: Point): void {
  paintRod(ctx, top, foot, { x: (top.x + foot.x) / 2, y: (top.y + foot.y) / 2 }, 5);
  ellipse(ctx, foot.x, foot.y, 9, 3.6, 'rgba(60, 36, 14, 0.75)');
}
