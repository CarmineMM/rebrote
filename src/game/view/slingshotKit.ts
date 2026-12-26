/**
 * Piezas del Tirachinas (T-111): medidas, como se mueve la liana al estirarse, y la liana, la hoja que hace de bolsa y la vaina.
 *
 * Sin Phaser. Es de las dos: la horquilla y su base son de Ada (madera, latón y cuerda, `crossbowKit.ts`) y las pone cada propuesta
 * (`slingshotDesigns.ts`); lo vivo es de Patty y esta aqui: la liana, sus hojas y la vaina, con los colores de cada elemento
 * (`SHOOTER_COLORS`). La vaina es una capsula de semillas, con costillas y corona: ni fruta ni verdura, y sin cara. Medidas en
 * pixeles de diseño, 160 por casilla. Mira a la derecha, por donde llegan los enemigos, y la liana se estira hacia la izquierda.
 */
import type { ElementType } from '../core/plants';
import { type Ctx, ellipse, leafShape } from './canvasKit';
import type { Point } from './crossbowKit';
import { LEAF, SHOOTER_COLORS, fillStroke, type ShooterColors } from './shooters/kit';

export type { Ctx, Point };

/** Textura del Tirachinas, como la de la ballesta: 1,05 casillas de ancho, con los pies en el suelo. `outX`, `outY`: de donde sale la vaina al soltarla. */
export const SLINGSHOT_SIZE = { width: 168, height: 180, footX: 84, footY: 174, outX: 98, outY: 50 } as const;

/** Suelo: los pies de la textura. */
export const GROUND = SLINGSHOT_SIZE.footY;

/** La horquilla en reposo: la punta de delante (`near`, la mas cercana a quien mira), la de detras (`far`) y donde se abre. */
export const FORK = { near: { x: 66, y: 38 }, far: { x: 126, y: 32 }, crotch: { x: 95, y: 104 }, bend: { x: -7, y: 4 } } as const;

/** La bolsa: colgando floja entre las puntas y estirada del todo. */
const POUCH = { slack: { x: 98, y: 74 }, drawn: { x: 28, y: 98 } } as const;

/** Radio de la vaina madura en la bolsa. En vuelo es la misma (`POD_SIZE`). */
export const POD_RADIUS = 15;

/** Colores de lo vivo con el elemento `element`: los de la disparadora de ese elemento. */
export function vineColors(element: ElementType | null): ShooterColors {
  return SHOOTER_COLORS[element ?? 'normal'];
}

/** Como esta: lo estirada que va la liana (0 floja, 1 del todo) y lo que ha crecido la vaina en la bolsa (0 sin ella, 1 madura). */
export interface SlingshotPose {
  readonly draw: number;
  readonly pod: number;
}

/** Donde cae cada cosa con la liana estirada `draw`: las puntas ceden un poco hacia ella. */
export interface SlingshotRig {
  readonly draw: number;
  readonly near: Point;
  readonly far: Point;
  readonly pouch: Point;
}

const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

export function slingshotRig(draw: number): SlingshotRig {
  const d = Math.min(1, Math.max(0, draw));
  const give = (p: Point): Point => ({ x: p.x + FORK.bend.x * d, y: p.y + FORK.bend.y * d });
  return { draw: d, near: give(FORK.near), far: give(FORK.far), pouch: { x: mix(POUCH.slack.x, POUCH.drawn.x, d), y: mix(POUCH.slack.y, POUCH.drawn.y, d) } };
}

// --- La liana

/** Un tramo de liana de `from` a `to`: verde, con contorno y vetas en espiral; floja (`draw` 0) cuelga y estirada adelgaza. Con sus hojitas. `thick`, lo que engorda con su mejora (T-113). */
export function paintStrand(ctx: Ctx, from: Point, to: Point, draw: number, colors: ShooterColors, braided = false, thick = 0): void {
  const sag = (1 - draw) * 13;
  const via = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 + sag };
  const width = 5.6 - draw * 1.2 + thick;
  const at = (t: number): Point => {
    const u = 1 - t;
    return { x: u * u * from.x + 2 * u * t * via.x + t * t * to.x, y: u * u * from.y + 2 * u * t * via.y + t * t * to.y };
  };
  const line = (color: string, w: number) => {
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.quadraticCurveTo(via.x, via.y, to.x, to.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.stroke();
  };
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  // Hojitas a los lados, por detras de la liana: van con ella y se separan al estirarla.
  const lean = Math.atan2(to.y - from.y, to.x - from.x);
  if (length > 40) {
    for (const [t, side, size] of [[0.34, -1, 12], [0.68, 1, 10]] as const) {
      const p = at(t);
      paintLeaf(ctx, p.x, p.y, size, lean + side * (1.1 - draw * 0.35), colors);
    }
  }
  line(colors.outline, width + 3);
  line(colors.body[1], width);
  // Vetas: en espiral si es una liana sola; en espiga si va trenzada.
  const gap = braided ? 6 : 8;
  ctx.beginPath();
  for (let d = gap / 2; d < length - 2; d += gap) {
    const p = at(d / length);
    const q = at(Math.min(1, (d + 2) / length));
    const a = Math.atan2(q.y - p.y, q.x - p.x);
    const h = width * 0.42;
    for (const side of braided ? [-1, 1] : [1]) {
      ctx.moveTo(p.x + Math.cos(a + side * 2) * h, p.y + Math.sin(a + side * 2) * h);
      if (braided) ctx.lineTo(p.x + Math.cos(a) * h, p.y + Math.sin(a) * h);
      else ctx.lineTo(p.x + Math.cos(a - 1.1) * h, p.y + Math.sin(a - 1.1) * h);
    }
  }
  ctx.strokeStyle = colors.outline;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.globalAlpha = 1;
}

/** Hoja con su nervio desde (`x`, `y`) hacia `angle`. */
export function paintLeaf(ctx: Ctx, x: number, y: number, length: number, angle: number, colors: ShooterColors): void {
  leafShape(ctx, x, y, length, length * 0.42, angle);
  const g = ctx.createLinearGradient(x, y, x + Math.cos(angle) * length, y + Math.sin(angle) * length);
  g.addColorStop(0, colors.sprout);
  g.addColorStop(1, colors.body[0]);
  fillStroke(ctx, g, colors.sproutOutline, 2);
  ctx.beginPath();
  ctx.moveTo(x + Math.cos(angle) * length * 0.14, y + Math.sin(angle) * length * 0.14);
  ctx.lineTo(x + Math.cos(angle) * length * 0.74, y + Math.sin(angle) * length * 0.74);
  ctx.strokeStyle = colors.sproutOutline;
  ctx.lineWidth = 1.1;
  ctx.globalAlpha = 0.6;
  ctx.stroke();
  ctx.globalAlpha = 1;
}

/** Vueltas de liana que abrazan una pieza de ancho `w` en (`x`, `y`), girada `angle`: asi se agarra a la horquilla. */
export function paintVineWrap(ctx: Ctx, x: number, y: number, w: number, angle: number, turns: number, colors: ShooterColors): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.lineCap = 'round';
  for (let i = 0; i < turns; i++) {
    const cy = (i - (turns - 1) / 2) * 4.8;
    for (const [color, width] of [[colors.outline, 6.2], [colors.body[1], 3.6], [colors.body[0], 1.2]] as const) {
      ctx.beginPath();
      ctx.moveTo(-w / 2, cy + 2.2);
      ctx.quadraticCurveTo(0, cy + 3.6, w / 2, cy - 2.2);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Zarcillo: un rizo fino que sale de (`x`, `y`) hacia `side` (-1 a la izquierda, 1 a la derecha). */
export function paintTendril(ctx: Ctx, x: number, y: number, size: number, side: -1 | 1, colors: ShooterColors): void {
  for (const [color, width] of [[colors.outline, 3.6], [colors.body[1], 1.6]] as const) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + side * size * 0.9, y - size * 0.1, x + side * size * 0.8, y - size * 0.62);
    ctx.quadraticCurveTo(x + side * size * 0.62, y - size * 1.02, x + side * size * 0.38, y - size * 0.7);
    ctx.quadraticCurveTo(x + side * size * 0.34, y - size * 0.5, x + side * size * 0.54, y - size * 0.52);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

/** La bolsa: una hoja ancha doblada en `pouch`, que recoge la vaina por detras (`back`) o le pasa por delante. Mira hacia `aim`. */
export function paintPouch(ctx: Ctx, pouch: Point, aim: number, colors: ShooterColors, back: boolean): void {
  ctx.save();
  ctx.translate(pouch.x, pouch.y);
  ctx.rotate(aim);
  const r = POD_RADIUS;
  ctx.beginPath();
  if (back) {
    ctx.moveTo(4, -r - 1);
    ctx.quadraticCurveTo(-r * 1.5, -r * 0.9, -r * 1.34, 0);
    ctx.quadraticCurveTo(-r * 1.5, r * 0.9, 4, r + 1);
    ctx.quadraticCurveTo(-r * 0.3, 0, 4, -r - 1);
  } else {
    ctx.moveTo(3, r + 1);
    ctx.quadraticCurveTo(-r * 1.2, r * 1.08, -r * 1.34, 0);
    ctx.quadraticCurveTo(-r * 0.62, r * 0.36, 3, r + 1);
  }
  ctx.closePath();
  const g = ctx.createLinearGradient(0, -r, 0, r);
  g.addColorStop(0, back ? LEAF.light : colors.sprout);
  g.addColorStop(1, back ? LEAF.dark : colors.body[2]);
  fillStroke(ctx, g, colors.sproutOutline, 2);
  ctx.restore();
}

// --- La vaina

interface PodColors {
  readonly shell: readonly [string, string, string];
  readonly outline: string;
  /** Las costillas, por donde se abre: lo claro de dentro. */
  readonly seam: string;
  readonly crown: string;
}

/** La cascara de cada vaina: la normal, dorada y verde, para que no se pierda entre la liana ni sobre el cesped; las de fuego y hielo, con sus colores. */
const POD_COLORS: Readonly<Record<'normal' | 'fire' | 'ice', PodColors>> = {
  normal: { shell: ['#fbffd0', '#d9d64a', '#8f8a1c'], outline: '#4a4a0c', seam: '#fff6a8', crown: '#a5cf4c' },
  fire: { shell: ['#fff0b0', '#ff8f3a', '#d93a18'], outline: '#7a1e0c', seam: '#fff3a0', crown: '#ffb22e' },
  ice: { shell: ['#ffffff', '#a8e0ff', '#4a9fd8'], outline: '#1f5a8a', seam: '#ffffff', crown: '#d4f2ff' },
};

/** El dibujo de la vaina: con escudo es la de siempre, que el escudo es suyo y no de lo que lanza (TI-02). */
export type PodVariant = keyof typeof POD_COLORS;

export function podVariant(element: ElementType | null): PodVariant {
  return element === 'fire' || element === 'ice' ? element : 'normal';
}

/** Vaina con su centro en (`x`, `y`): una capsula con costillas, su corona delante y el rabillo con una hoja detras. `size`, de 0 a 1, lo que ha crecido. */
export function paintPodBody(ctx: Ctx, x: number, y: number, variant: PodVariant, angle = 0, size = 1): void {
  const { shell, outline, seam, crown } = POD_COLORS[variant];
  const r = POD_RADIUS;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  ctx.lineCap = 'round';
  // Rabillo y su hoja, por detras.
  paintLeaf(ctx, -r * 0.9, -2, 13, Math.PI + 0.7, SHOOTER_COLORS[variant]);
  ctx.beginPath();
  ctx.moveTo(-r * 0.9, 0);
  ctx.lineTo(-r * 1.42, -1.5);
  ctx.strokeStyle = outline;
  ctx.lineWidth = 5;
  ctx.stroke();
  // Corona: cinco puntas cortas, como una capsula de amapola.
  ctx.beginPath();
  ctx.moveTo(r * 0.78, -7);
  for (let i = 0; i < 4; i++) {
    const y0 = -7 + i * 3.5;
    ctx.lineTo(r * 1.46 - Math.abs(i - 1.5) * 1.4, y0 - 0.6);
    ctx.lineTo(r * 1.08, y0 + 1.75);
  }
  ctx.lineTo(r * 1.4, 7);
  ctx.lineTo(r * 0.78, 7);
  ctx.closePath();
  fillStroke(ctx, crown, outline, 1.8);
  // Cascara.
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.12, r, 0, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.5, 1, 0, 0, r * 1.15);
  g.addColorStop(0, shell[0]);
  g.addColorStop(0.45, shell[1]);
  g.addColorStop(1, shell[2]);
  fillStroke(ctx, g, outline, 2.4);
  // Costillas de punta a punta, claras: por ahi se abre. Sin huecos ni puntos, que harian una cara.
  for (const bend of [-0.92, 0, 0.92]) {
    for (const [color, width] of [[outline, 3.4], [seam, 1.5]] as const) {
      ctx.beginPath();
      ctx.moveTo(-r * 1.0, 0);
      ctx.quadraticCurveTo(0, r * bend * 1.24, r * 1.0, 0);
      ctx.strokeStyle = color;
      ctx.globalAlpha = color === seam ? 0.95 : 0.55;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  ellipse(ctx, -r * 0.28, -r * 0.58, r * 0.4, r * 0.17, 'rgba(255, 255, 255, 0.6)', -0.3);
  ctx.restore();
}

/** Textura de la vaina en vuelo, con su centro en (`cx`, `cy`). */
export const POD_SIZE = { width: 60, height: 44, cx: 31, cy: 24 } as const;

/** Medio casco de la vaina abierta, que salta al reventar: la cascara por fuera y lo claro de dentro. */
export const HUSK_SIZE = { width: 40, height: 28 } as const;

export function paintHusk(ctx: Ctx, variant: PodVariant): void {
  const { shell, outline, seam } = POD_COLORS[variant];
  const { width: w, height: h } = HUSK_SIZE;
  ctx.beginPath();
  ctx.moveTo(4, h * 0.38);
  ctx.quadraticCurveTo(w * 0.24, h - 2, w * 0.5, h - 4);
  ctx.quadraticCurveTo(w * 0.8, h - 2, w - 4, h * 0.38);
  ctx.quadraticCurveTo(w * 0.5, h * 0.72, 4, h * 0.38);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, h * 0.3, 0, h);
  g.addColorStop(0, shell[1]);
  g.addColorStop(1, shell[2]);
  fillStroke(ctx, g, outline, 2.2);
  ctx.beginPath();
  ctx.ellipse(w / 2, h * 0.42, w * 0.4, h * 0.17, 0, 0, Math.PI * 2);
  fillStroke(ctx, seam, outline, 1.6);
}
