/**
 * Lo que comparten los pintores de las tropas de la ciudad (T-091), sin Phaser: la cara (ojos grandes, mejillas y la boca de
 * cada humor), antenas, bultos con su contorno y los metales de los objetos de la calle.
 *
 * Mismo estilo que los demas bichos (`bugArt.ts`, de donde salen ojos, cejas, patas y pecas): degradado con la luz arriba a
 * la izquierda, contorno oscuro del mismo tono y reflejo suave.
 */
import { brow, eye, radial, stroke, type Point } from '../bugArt';
import { circle, ellipse, type Ctx } from '../canvasKit';
import type { CityMood, CityPalette } from './design';

type Three = readonly [string, string, string];

/** Metales y plasticos de la calle: claro, medio y oscuro, con su contorno. */
export const STREET = {
  outline: '#20242e',
  steel: ['#f2f6fb', '#a9b4c6', '#56617a'] as Three,
  chrome: ['#ffffff', '#c3ccd9', '#6d7890'] as Three,
  iron: ['#8b97aa', '#4b566b', '#232a38'] as Three,
  yellow: ['#fff0a0', '#ffd23f', '#c08a12'] as Three,
  paper: ['#ffffff', '#f3eee2', '#c9c0ad'] as Three,
  rubber: '#2a2c36',
} as const;

/** Degradado recto de tres colores entre dos puntos. */
export function linear(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, colors: Three): CanvasGradient {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, colors[0]);
  g.addColorStop(0.5, colors[1]);
  g.addColorStop(1, colors[2]);
  return g;
}

/** Cilindro de metal de pie: brillo a un tercio y sombra en el borde de atras. Va de `x0` a `x1`. */
export function tube(ctx: Ctx, x0: number, x1: number, colors: Three): CanvasGradient {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, colors[1]);
  g.addColorStop(0.28, colors[0]);
  g.addColorStop(0.6, colors[1]);
  g.addColorStop(1, colors[2]);
  return g;
}

/** Bulto ovalado con su degradado y su contorno. */
export function blob(ctx: Ctx, x: number, y: number, rx: number, ry: number, colors: Three, outline: string, rotation = 0, width = 3.4): void {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, x, y, Math.max(rx, ry) * 1.05, colors);
  ctx.fill();
  stroke(ctx, outline, width);
}

/** Reflejo blanco suave. */
export function shine(ctx: Ctx, x: number, y: number, rx: number, ry: number, rotation = -0.4, alpha = 0.45): void {
  ellipse(ctx, x, y, rx, ry, `rgba(255, 255, 255, ${alpha})`, rotation);
}

/** Antena acodada que pasa por `points`, con su bolita si lleva `tip`. */
export function feeler(ctx: Ctx, points: readonly Point[], color: string, width = 3, tip?: string): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  if (points.length === 3) ctx.quadraticCurveTo(points[1].x, points[1].y, points[2].x, points[2].y);
  else for (const p of points.slice(1)) ctx.lineTo(p.x, p.y);
  stroke(ctx, color, width);
  const end = points[points.length - 1];
  if (tip) {
    circle(ctx, end.x, end.y, width * 1.5, color);
    circle(ctx, end.x, end.y, width, tip);
  }
}

export interface FaceLook {
  /** Los ojos, el de delante primero. `rx`, `ry`: sus radios. */
  readonly eyes: ReadonlyArray<Point & { readonly rx: number; readonly ry: number }>;
  readonly mouth: Point;
  /** `bite`, dientecitos; `pucker`, morrito de escupir (las que disparan). */
  readonly lips: 'bite' | 'pucker';
  /** Atacando guina el ojo de atras: apunta. */
  readonly wink?: boolean;
  readonly scale?: number;
}

/** La cara de un bicho de la ciudad. Tranquila sonrie; atacando frunce el ceno; dolorida aprieta los ojos. */
export function face(ctx: Ctx, mood: CityMood, p: CityPalette, look: FaceLook): void {
  const k = look.scale ?? 1;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  look.eyes.forEach((e, i) => {
    if (mood === 'attack' && look.wink && i === 1) {
      ctx.beginPath();
      ctx.arc(e.x, e.y - 1, e.rx * 0.8, Math.PI * 0.1, Math.PI * 0.9);
      stroke(ctx, p.outline, 3);
      return;
    }
    eye(ctx, e.x, e.y, e.rx, e.ry, p.outline, mood === 'hurt', i === 0);
    if (mood === 'attack') brow(ctx, e.x, e.y, e.rx, e.ry, p.outline);
  });
  const { x, y } = look.mouth;
  ellipse(ctx, x + 15 * k, y - 4 * k, 6.5 * k, 4.2 * k, p.cheek);
  const mouthHole = (rx: number, ry: number, dy = 0) => {
    ctx.beginPath();
    ctx.ellipse(x, y + dy, rx * k, ry * k, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#3a1020';
    ctx.fill();
    stroke(ctx, p.outline, 2.2);
  };
  if (mood === 'hurt') {
    mouthHole(5.5, 5, 1);
  } else if (look.lips === 'pucker') {
    if (mood === 'attack') mouthHole(4.4, 4.4);
    else {
      ctx.beginPath();
      ctx.moveTo(x - 6 * k, y - 2);
      ctx.quadraticCurveTo(x, y + 4 * k, x + 6 * k, y - 3);
      stroke(ctx, p.outline, 2.5);
    }
  } else if (mood === 'attack') {
    ctx.beginPath();
    ctx.moveTo(x - 10 * k, y - 3);
    ctx.quadraticCurveTo(x, y + 13 * k, x + 9 * k, y - 4);
    ctx.closePath();
    ctx.fillStyle = '#3a1020';
    ctx.fill();
    stroke(ctx, p.outline, 2.4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 7 * k, y - 3, 3.6 * k, 4 * k);
    ctx.fillRect(x + 2 * k, y - 3.4, 3.6 * k, 4 * k);
  } else {
    ctx.beginPath();
    ctx.moveTo(x - 8 * k, y - 2);
    ctx.quadraticCurveTo(x, y + 6 * k, x + 8 * k, y - 3);
    stroke(ctx, p.outline, 2.5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 2, y + 0.8, 3.4 * k, 3.2 * k);
  }
}

/** Remache o tornillo de chapa. */
export function rivet(ctx: Ctx, x: number, y: number, r = 2.6): void {
  circle(ctx, x, y, r + 1.1, STREET.outline);
  circle(ctx, x, y, r, STREET.steel[0]);
}
