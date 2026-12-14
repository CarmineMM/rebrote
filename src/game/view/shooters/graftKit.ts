/**
 * Piezas comunes de los injertos (T-071): chatarra sin chips con una planta dentro, que hace de motor. Metales neutros,
 * oxido, remaches, abolladuras, la enredadera, las hojas y el capullo de cada boca.
 *
 * Sin Phaser. Lo usan las tres propuestas de disparadora (`wateringCan.ts`, `pipes.ts`, `casing.ts`), y sus minas y sus
 * muros (`../grafts/`). Reglas de color (IJ-03): el metal no cambia con la variante; el color lo llevan la planta (capullos,
 * brote y flor, de `SHOOTER_COLORS`) y un detalle del objeto (una franja pintada, `variantPaint`). Lo verde de las hojas y
 * la enredadera sale siempre (`LEAF`): lo de Patty lleva algo vivo, lo de Ada nunca. Nada de madera, cuerda ni laton: son
 * de la ballesta.
 */
import { type Ctx, circle, ellipse, leafShape } from '../canvasKit';
import { barkScaleRows, paintBarkScale, scalesInside } from '../wallArt';
import type { Point, ShooterVariant } from './design';
import { BARK_SCALES, LEAF, SHOOTER_COLORS, type ShooterColors, fillStroke, paintMouth } from './kit';

export { LEAF, SHOOTER_COLORS, fillStroke, paintMouth, type ShooterColors };

/** Un metal: luz, tono y sombra, contorno, juntas y reflejo. */
export interface Metal {
  readonly fill: readonly [string, string, string];
  readonly line: string;
  /** Costuras, juntas, abolladuras y ranuras. */
  readonly seam: string;
  readonly shine: string;
}

/** Zinc galvanizado del jardin (la regadera): gris claro y frio. */
export const ZINC: Metal = { fill: ['#f3f8f9', '#b9c8ce', '#6f838c'], line: '#28373f', seam: 'rgba(40, 55, 63, 0.42)', shine: 'rgba(255, 255, 255, 0.62)' };

/** Hierro de fontaneria (la tuberia): gris oscuro y caliente. */
export const IRON: Metal = { fill: ['#dcd9d3', '#97928b', '#59544e'], line: '#24211d', seam: 'rgba(36, 33, 29, 0.45)', shine: 'rgba(255, 255, 255, 0.5)' };

/** Esmalte gastado de un aparato viejo (la carcasa): blanco roto y frio, con desconchones. */
export const ENAMEL: Metal = { fill: ['#fdfdfa', '#dde0da', '#a3a8a2'], line: '#30332f', seam: 'rgba(48, 51, 47, 0.38)', shine: 'rgba(255, 255, 255, 0.75)' };

/** Acero de debajo del esmalte (los desconchones) y de los tornillos. */
export const STEEL: Metal = { fill: ['#8e98a0', '#4d565e', '#262c32'], line: '#15191c', seam: 'rgba(21, 25, 28, 0.5)', shine: 'rgba(255, 255, 255, 0.4)' };

/** Oxido: luz, tono y sombra, y su borde. */
export const RUST = { fill: ['#f2a56c', '#c3622d', '#7a3415'], line: 'rgba(90, 36, 12, 0.55)' } as const;

/** Hueco oscuro de dentro (lo vaciado): donde estaban los chips, la boca de un tubo. */
export const HOLLOW = ['#3a3f3a', '#1b1f1b'] as const;

/** Detalle pintado del objeto en el color de la variante (IJ-03): verde, naranja, azul claro o corteza. */
export function variantPaint(variant: ShooterVariant): { fill: readonly [string, string]; line: string } {
  const colors = SHOOTER_COLORS[variant];
  return { fill: colors.tube, line: colors.outline };
}

// ---------------------------------------------------------------------------
// Metal

/** Degradado de un cilindro de pie, de `x0` a `x1`: la luz a un tercio desde la izquierda. */
export function cylinderFill(ctx: Ctx, x0: number, x1: number, metal: Metal): CanvasGradient {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, metal.fill[1]);
  g.addColorStop(0.28, metal.fill[0]);
  g.addColorStop(0.62, metal.fill[1]);
  g.addColorStop(1, metal.fill[2]);
  return g;
}

/** Degradado de un cilindro tumbado, de `y0` (arriba) a `y1`: la luz arriba. */
export function lyingCylinderFill(ctx: Ctx, y0: number, y1: number, metal: Metal): CanvasGradient {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, metal.fill[1]);
  g.addColorStop(0.25, metal.fill[0]);
  g.addColorStop(0.6, metal.fill[1]);
  g.addColorStop(1, metal.fill[2]);
  return g;
}

/** Degradado de una cara plana con la luz arriba a la izquierda. */
export function flatFill(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, metal: Metal): CanvasGradient {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, metal.fill[0]);
  g.addColorStop(0.55, metal.fill[1]);
  g.addColorStop(1, metal.fill[2]);
  return g;
}

/** Remache: cabeza redonda con su brillo. */
export function rivet(ctx: Ctx, x: number, y: number, r: number, metal: Metal): void {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, metal.fill[0]);
  g.addColorStop(0.6, metal.fill[1]);
  g.addColorStop(1, metal.fill[2]);
  circle(ctx, x, y, r, g);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = metal.line;
  ctx.lineWidth = Math.max(0.9, r * 0.35);
  ctx.stroke();
}

/** Agujero de un remache que salto (o de un tornillo que ya no esta). */
export function rivetHole(ctx: Ctx, x: number, y: number, r: number): void {
  circle(ctx, x, y, r, HOLLOW[1]);
  ctx.beginPath();
  ctx.arc(x, y + r * 0.2, r, Math.PI * 0.15, Math.PI * 0.85);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

/**
 * Mancha de oxido: una mancha irregular y plana con dos motitas. `seed` cambia la forma para que no salgan todas
 * iguales. Conviene pintarla recortada al cuerpo.
 */
export function rustSpot(ctx: Ctx, x: number, y: number, r: number, seed: number): void {
  // Contorno irregular: un radio distinto cada pocos grados.
  const points = 9;
  ctx.beginPath();
  for (let i = 0; i <= points; i++) {
    const a = (i / points) * Math.PI * 2;
    const wobble = 0.72 + 0.28 * Math.abs(Math.sin(seed * 1.7 + i * 2.3));
    const px = x + Math.cos(a) * r * wobble;
    const py = y + Math.sin(a) * r * 0.72 * wobble;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  const g = ctx.createRadialGradient(x - r * 0.2, y - r * 0.2, r * 0.1, x, y, r);
  g.addColorStop(0, 'rgba(206, 112, 56, 0.95)');
  g.addColorStop(0.65, 'rgba(170, 82, 36, 0.85)');
  g.addColorStop(1, 'rgba(122, 52, 21, 0.6)');
  ctx.fillStyle = g;
  ctx.fill();
  // Motitas sueltas.
  for (let i = 0; i < 2; i++) {
    const a = seed * 2.1 + i * 2.6;
    ellipse(ctx, x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 0.9, r * 0.16, r * 0.12, 'rgba(176, 88, 40, 0.6)');
  }
}

/**
 * Desgarron del metal por donde se ve el cuerpo de la planta (el motor): borde mellado con el metal doblado hacia fuera
 * y, dentro, la carne de la planta con sus vetas, del color de la variante (IJ-03). `rx`, `ry`: medio ancho y medio alto.
 */
export function paintTear(ctx: Ctx, x: number, y: number, rx: number, ry: number, colors: ShooterColors, metal: Metal, seed = 0): void {
  const points = 14;
  const edge: Point[] = [];
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    const jag = i % 2 === 0 ? 1 : 0.74 + 0.12 * Math.sin(seed + i);
    edge.push({ x: x + Math.cos(a) * rx * jag, y: y + Math.sin(a) * ry * jag });
  }
  const tearPath = (grow: number) => {
    ctx.beginPath();
    edge.forEach((p, i) => {
      const px = x + (p.x - x) * grow;
      const py = y + (p.y - y) * grow;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
  };
  // Labio de metal doblado hacia fuera, con su sombra.
  tearPath(1.16);
  ctx.fillStyle = metal.fill[1];
  ctx.fill();
  ctx.strokeStyle = metal.line;
  ctx.lineWidth = 1.8;
  ctx.lineJoin = 'round';
  ctx.stroke();
  // Hueco oscuro: la planta abulta dentro y deja ver el fondo por abajo.
  tearPath(1);
  ctx.fillStyle = HOLLOW[1];
  ctx.fill();
  ctx.save();
  tearPath(1);
  ctx.clip();
  const bulge = () => {
    ctx.beginPath();
    ctx.ellipse(x - rx * 0.05, y - ry * 0.12, rx * 0.88, ry * 0.86, 0, 0, Math.PI * 2);
  };
  bulge();
  const flesh = ctx.createRadialGradient(x - rx * 0.4, y - ry * 0.5, 1, x, y, Math.max(rx, ry));
  flesh.addColorStop(0, colors.body[0]);
  flesh.addColorStop(0.5, colors.body[1]);
  flesh.addColorStop(1, colors.body[2]);
  fillStroke(ctx, flesh, colors.outline, 2);
  ctx.strokeStyle = colors.rib;
  ctx.lineWidth = 1.8;
  for (const k of [-0.45, 0, 0.45]) {
    ctx.beginPath();
    ctx.moveTo(x + k * rx * 0.8, y + ry * 0.8);
    ctx.quadraticCurveTo(x + k * rx * 1.25, y - ry * 0.1, x + k * rx * 0.7, y - ry * 0.95);
    ctx.stroke();
  }
  ellipse(ctx, x - rx * 0.38, y - ry * 0.42, rx * 0.26, ry * 0.18, 'rgba(255, 255, 255, 0.45)', -0.4);
  ctx.restore();
}

/** Abolladura: una sombra en media luna con un brillo fino debajo. */
export function dent(ctx: Ctx, x: number, y: number, r: number, metal: Metal, angle = 0): void {
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y, r, angle + Math.PI * 1.1, angle + Math.PI * 1.9);
  ctx.strokeStyle = metal.seam;
  ctx.lineWidth = Math.max(2.4, r * 0.45);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y + r * 0.1, r * 0.75, angle + Math.PI * 0.25, angle + Math.PI * 0.75);
  ctx.strokeStyle = metal.shine;
  ctx.lineWidth = Math.max(1, r * 0.12);
  ctx.stroke();
}

/** Reflejo alargado de un metal. */
export function metalShine(ctx: Ctx, x: number, y: number, rx: number, ry: number, metal: Metal, rotation = 0): void {
  ellipse(ctx, x, y, rx, ry, metal.shine, rotation);
}

// ---------------------------------------------------------------------------
// Lo vivo

/** Hoja verde de siempre, con degradado y nervio. */
export function greenLeaf(ctx: Ctx, x: number, y: number, length: number, width: number, angle: number, line = 1.8): void {
  leafShape(ctx, x, y, length, width, angle);
  const g = ctx.createLinearGradient(x - length, y - length * 0.6, x + length, y + length * 0.4);
  g.addColorStop(0, LEAF.light);
  g.addColorStop(1, LEAF.dark);
  fillStroke(ctx, g, LEAF.outline, line);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(angle) * length * 0.75, y + Math.sin(angle) * length * 0.75);
  ctx.strokeStyle = 'rgba(220, 255, 190, 0.55)';
  ctx.lineWidth = Math.max(1, width * 0.12);
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** Hoja del color de la variante (el brote): verde en la normal, naranja en la de fuego... */
export function variantLeaf(ctx: Ctx, x: number, y: number, length: number, width: number, angle: number, colors: ShooterColors, line = 1.8): void {
  leafShape(ctx, x, y, length, width, angle);
  fillStroke(ctx, colors.sprout, colors.sproutOutline, line);
}

/**
 * Tallo de enredadera por los puntos `points` (curva suave), con contorno: verde siempre. Devuelve los puntos de la curva
 * para colgarle hojas.
 */
export function vine(ctx: Ctx, points: readonly Point[], width: number): Point[] {
  const curve = smoothPoints(points, 6);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [stroke, w] of [
    [LEAF.outline, width + 2.4],
    [LEAF.dark, width],
    [LEAF.light, width * 0.4],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(curve[0].x, curve[0].y);
    for (const p of curve) ctx.lineTo(p.x, p.y);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = w;
    ctx.stroke();
  }
  return curve;
}

/** Puntos de una curva que pasa por `points` (Catmull-Rom), `steps` por tramo. */
function smoothPoints(points: readonly Point[], steps: number): Point[] {
  if (points.length < 3) return [...points];
  const out: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push({
        x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
      });
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

/** Hojas colgadas de una curva: en la fraccion `at` del camino, a un lado u otro (`side`), de largo `length`. */
export function vineLeaves(ctx: Ctx, curve: readonly Point[], leaves: ReadonlyArray<readonly [number, 1 | -1, number]>): void {
  for (const [at, side, length] of leaves) {
    const i = Math.min(curve.length - 2, Math.max(0, Math.round(at * (curve.length - 1))));
    const p = curve[i];
    const q = curve[i + 1];
    const along = Math.atan2(q.y - p.y, q.x - p.x);
    greenLeaf(ctx, p.x, p.y, length, length * 0.42, along + side * 1.05, 1.6);
  }
}

/**
 * Capullo de una boca (lo vivo que dispara): copa que se abre del cuello a la boca, mirando a la derecha, con dos petalos
 * hacia fuera, del color de la variante, y la boca con su brillo de elemento. `neckX` es donde nace la copa.
 */
export function paintBud(ctx: Ctx, neckX: number, mouthX: number, y: number, h: number, colors: ShooterColors): void {
  for (const side of [-1, 1]) {
    leafShape(ctx, mouthX - h * 0.32, y + side * h * 0.42, h * 0.62, h * 0.24, side * 0.78);
    fillStroke(ctx, colors.sprout, colors.sproutOutline, 1.8);
  }
  ctx.beginPath();
  ctx.moveTo(neckX, y - h * 0.3);
  ctx.bezierCurveTo(neckX + (mouthX - neckX) * 0.4, y - h * 0.3, mouthX - h * 0.25, y - h * 0.6, mouthX, y - h * 0.58);
  ctx.lineTo(mouthX, y + h * 0.58);
  ctx.bezierCurveTo(mouthX - h * 0.25, y + h * 0.6, neckX + (mouthX - neckX) * 0.4, y + h * 0.3, neckX, y + h * 0.3);
  ctx.closePath();
  const cup = ctx.createLinearGradient(0, y - h * 0.6, 0, y + h * 0.6);
  cup.addColorStop(0, colors.body[0]);
  cup.addColorStop(0.5, colors.sprout);
  cup.addColorStop(1, colors.body[2]);
  fillStroke(ctx, cup, colors.sproutOutline, 2.4);
  ctx.strokeStyle = colors.rib;
  ctx.lineWidth = 1.4;
  for (const k of [-0.28, 0.28]) {
    ctx.beginPath();
    ctx.moveTo(neckX + h * 0.15, y + k * h * 0.5);
    ctx.quadraticCurveTo(mouthX - h * 0.3, y + k * h * 0.9, mouthX - 2, y + k * h * 1.5);
    ctx.stroke();
  }
  paintMouth(ctx, mouthX, y, h, colors);
}

/**
 * Coraza de corteza del escudo sobre el objeto (como en el muro y en Brote, T-024): filas de escamas solapadas entre
 * `fromY` (abajo) y `toY` (arriba), de medio ancho `halfWidth(y)` alrededor de `x`. Pintar recortado al objeto.
 */
export function barkCoat(ctx: Ctx, x: number, fromY: number, toY: number, halfWidth: (y: number) => number, size: { width: number; height: number }): void {
  const colors = SHOOTER_COLORS.shield;
  const rows: number[] = [];
  for (let y = fromY; y > toY; y -= 14) rows.push(y);
  // Tono de corteza de arriba abajo, sin la luz clara del todo: en una franja corta se veria crema.
  const fill = ctx.createLinearGradient(0, toY, 0, fromY);
  fill.addColorStop(0, colors.body[1]);
  fill.addColorStop(1, colors.body[2]);
  // Margen 5: la sombra gruesa de la escama sale medio trazo por fuera de ella.
  for (const scale of scalesInside(barkScaleRows(x, rows, halfWidth, 4, 10, 6), size.width, size.height, 5)) {
    paintBarkScale(ctx, scale, fill, BARK_SCALES, 0.8);
  }
}
