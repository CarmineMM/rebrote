/**
 * Piezas comunes de la traca de Ada (T-120): el petardo de papel, la cuerda, el lazo, la mecha, el reventon y la chispa que cae.
 *
 * Sin Phaser, en pixeles de diseno (160 por casilla). Es cosa de verbena, no un arma: cada petardo es un canuto de papel de color con franjas y
 * las dos puntas rizadas, como un caramelo, y nunca un cartucho rojo. Lo demas es de Ada: cuerda, madera, laton y su lazo coral, sin chips ni luces.
 */
import { circle, type Ctx } from '../canvasKit';
import { CROSSBOW_COLORS, type Tone } from '../crossbowKit';
import { roundRectPath } from '../characters/kit';

export type { Ctx, Tone };

/** Los cuatro papeles, en el orden en que se atan. */
export const PAPERS = ['coral', 'mustard', 'teal', 'cream'] as const;
export type Paper = (typeof PAPERS)[number];

export const PAPER_TONES: Readonly<Record<Paper, Tone & { stripe: string }>> = {
  coral: { fill: ['#ffc4b4', '#f0785e', '#b8432c'], line: '#5e1c10', stripe: '#fff1d6' },
  mustard: { fill: ['#fff0b4', '#f6bd3a', '#bd7d12'], line: '#5a3806', stripe: '#e8604a' },
  teal: { fill: ['#c4f6ea', '#3dbcae', '#1c7c74'], line: '#0c423e', stripe: '#fff1d6' },
  cream: { fill: ['#ffffff', '#fff0cc', '#d9b67a'], line: '#5a3c14', stripe: '#3dbcae' },
};

/** Los mismos papeles para tenir confeti y chispas en Phaser. */
export const PAPER_TINTS = [0xf0785e, 0xf6bd3a, 0x3dbcae, 0xfff0cc] as const;

export const WOOD = CROSSBOW_COLORS.wood;
export const BRASS_TONE = CROSSBOW_COLORS.brass;
const ROPE = CROSSBOW_COLORS.rope;
const CORAL = PAPER_TONES.coral;

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** Un petardo de papel, de pie y centrado en `at`: `length` de alto con sus puntas rizadas y `width` de ancho. */
export function paintBanger(ctx: Ctx, at: Point, paper: Paper, length: number, width: number, angle = 0): void {
  const tone = PAPER_TONES[paper];
  const half = width / 2;
  const body = length * 0.31;
  const tip = length / 2;
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.rotate(angle);
  ctx.lineJoin = 'round';
  // Las puntas: papel retorcido que se abre en tres picos.
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-half * 0.42, side * body);
    ctx.lineTo(-half * 1.02, side * tip);
    ctx.lineTo(-half * 0.38, side * (tip - length * 0.055));
    ctx.lineTo(0, side * (tip + length * 0.02));
    ctx.lineTo(half * 0.38, side * (tip - length * 0.055));
    ctx.lineTo(half * 1.02, side * tip);
    ctx.lineTo(half * 0.42, side * body);
    ctx.closePath();
    ctx.fillStyle = side < 0 ? tone.fill[0] : tone.fill[1];
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = tone.line;
    ctx.stroke();
  }
  const fill = ctx.createLinearGradient(-half, 0, half, 0);
  fill.addColorStop(0, tone.fill[0]);
  fill.addColorStop(0.42, tone.fill[1]);
  fill.addColorStop(1, tone.fill[2]);
  roundRectPath(ctx, -half, -body, width, body * 2, half * 0.55);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.save();
  ctx.clip();
  // Dos franjas en diagonal: papel de regalo.
  ctx.fillStyle = tone.stripe;
  for (const y of [-body * 0.42, body * 0.5]) {
    ctx.beginPath();
    ctx.moveTo(-half, y + half * 0.4);
    ctx.lineTo(half, y - half * 0.4);
    ctx.lineTo(half, y - half * 0.4 + body * 0.36);
    ctx.lineTo(-half, y + half * 0.4 + body * 0.36);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.fillRect(-half * 0.62, -body, half * 0.3, body * 2);
  ctx.restore();
  roundRectPath(ctx, -half, -body, width, body * 2, half * 0.55);
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = tone.line;
  ctx.stroke();
  ctx.restore();
}

/** Cuerda por `points`, con su contorno y las vueltas del trenzado. */
export function paintRope(ctx: Ctx, points: readonly Point[], width = 5): void {
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length - 1; i++) {
      const next = points[i + 1];
      ctx.quadraticCurveTo(points[i].x, points[i].y, (points[i].x + next.x) / 2, (points[i].y + next.y) / 2);
    }
    const last = points[points.length - 1];
    ctx.lineTo(last.x, last.y);
  };
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [color, line] of [[ROPE.line, width + 3], [ROPE.fill[1], width]] as const) {
    path();
    ctx.strokeStyle = color;
    ctx.lineWidth = line;
    ctx.stroke();
  }
  path();
  ctx.setLineDash([width * 0.55, width * 0.9]);
  ctx.lineCap = 'butt';
  ctx.strokeStyle = ROPE.fill[0];
  ctx.lineWidth = width * 0.7;
  ctx.stroke();
  ctx.restore();
}

/** El lazo coral de Ada, con sus dos lazadas y sus dos cabos. */
export function paintBow(ctx: Ctx, at: Point, size: number): void {
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(2, size * 0.13);
  ctx.strokeStyle = CORAL.line;
  for (const side of [-1, 1]) {
    ctx.fillStyle = CORAL.fill[2];
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(side * size * 0.35, size * 0.5, side * size * 0.7, size * 1.1);
    ctx.lineTo(side * size * 0.38, size * 0.98);
    ctx.lineTo(side * size * 0.2, size * 1.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = side < 0 ? CORAL.fill[0] : CORAL.fill[1];
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(side * size * 0.4, -size * 0.85, side * size * 1.15, -size * 0.62, side * size * 1.02, 0);
    ctx.bezierCurveTo(side * size * 1.1, size * 0.5, side * size * 0.4, size * 0.4, 0, 0);
    ctx.fill();
    ctx.stroke();
  }
  circle(ctx, 0, 0, size * 0.26, CORAL.fill[1]);
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** La punta de la mecha encendida: una estrella de chispas, sin resplandor. */
export function paintFuseSpark(ctx: Ctx, at: Point, r: number): void {
  starPath(ctx, at, 8, r, r * 0.42);
  ctx.fillStyle = '#ffb52e';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#9a4a08';
  ctx.stroke();
  starPath(ctx, at, 8, r * 0.6, r * 0.28, Math.PI / 8);
  ctx.fillStyle = '#fffbe2';
  ctx.fill();
}

export function starPath(ctx: Ctx, at: Point, points: number, outer: number, inner: number, turn = 0): void {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2 + turn;
    const r = i % 2 ? inner : outer;
    const [x, y] = [at.x + Math.cos(a) * r, at.y + Math.sin(a) * r];
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

/** El reventon de un petardo: una flor de tiras de papel de los cuatro colores. Sin resplandor: se lee por la forma. */
export const POP_SIZE = { width: 128, height: 128 } as const;

export function paintPop(ctx: Ctx): void {
  const c = POP_SIZE.width / 2;
  const rays = 12;
  ctx.lineJoin = 'round';
  for (let i = 0; i < rays; i++) {
    const tone = PAPER_TONES[PAPERS[i % PAPERS.length]];
    const long = i % 2 ? 44 : 60;
    ctx.save();
    ctx.translate(c, c);
    ctx.rotate((i / rays) * Math.PI * 2 + 0.13);
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.quadraticCurveTo(long * 0.7, -8, long, 0);
    ctx.quadraticCurveTo(long * 0.7, 8, 18, 0);
    ctx.fillStyle = tone.fill[1];
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = tone.line;
    ctx.stroke();
    ctx.restore();
  }
  starPath(ctx, { x: c, y: c }, 9, 24, 13);
  ctx.fillStyle = '#fff6cf';
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = '#a45a0a';
  ctx.stroke();
}

/** Una chispa que cae: una gota de fuego con su estela hacia arriba. `tipY`: la punta que toca el suelo. */
export const SPARK_SIZE = { width: 22, height: 76, cx: 11, tipY: 66 } as const;

export function paintSpark(ctx: Ctx): void {
  const { cx, tipY } = SPARK_SIZE;
  const tail = ctx.createLinearGradient(0, 2, 0, tipY);
  tail.addColorStop(0, 'rgba(255, 190, 60, 0)');
  tail.addColorStop(0.6, 'rgba(255, 178, 44, 0.85)');
  tail.addColorStop(1, '#ffd45e');
  ctx.beginPath();
  ctx.moveTo(cx, 2);
  ctx.lineTo(cx + 5, tipY - 8);
  ctx.lineTo(cx - 5, tipY - 8);
  ctx.closePath();
  ctx.fillStyle = tail;
  ctx.fill();
  starPath(ctx, { x: cx, y: tipY - 7 }, 4, 10.5, 4.6);
  ctx.fillStyle = '#ffd45e';
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = '#a4500a';
  ctx.stroke();
  circle(ctx, cx, tipY - 7, 3.4, '#fffdf0');
}

/** Un trozo de confeti, blanco: Phaser lo tine con `PAPER_TINTS`. */
export const CONFETTI_SIZE = { width: 14, height: 10 } as const;

export function paintConfetti(ctx: Ctx): void {
  roundRectPath(ctx, 1, 1, 12, 8, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = 'rgba(60, 34, 10, 0.75)';
  ctx.stroke();
}
