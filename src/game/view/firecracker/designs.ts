/**
 * Las tres propuestas de la traca de Ada (T-120): la ristra, la girandula y el farolillo, que es el del juego. Se comparan en `/proposals/traca.html`.
 *
 * - a) `string`, la ristra: petardos de papel atados por parejas a una cuerda. Sube como una culebra, con la mecha encendida en la cola, y
 *   revienta uno tras otro, en zigzag.
 * - b) `pinwheel`, la girandula: una rueda de petardos con el cubo de laton en un palo de madera. Sube girando y revienta en espiral.
 * - c) `lantern`, el farolillo: un farolillo de papel de verbena con petardos colgando. Sube flotando y revienta de dentro afuera.
 *
 * Las tres alcanzan lo mismo y tardan lo mismo: solo cambia el dibujo, como se mueve y el orden en que revientan sus casillas. Sin Phaser. El juego
 * pinta la de `FIRECRACKER_DESIGN`.
 */
import type { Cell } from '../../core/board';
import { roundRectPath } from '../characters/kit';
import { BRASS_TONE, PAPERS, PAPER_TONES, WOOD, paintBanger, paintBow, paintFuseSpark, paintRope, type Ctx, type Point, type Tone } from './kit';

export type FirecrackerDesign = 'string' | 'pinwheel' | 'lantern';

export const FIRECRACKER_DESIGNS: readonly FirecrackerDesign[] = ['string', 'pinwheel', 'lantern'];

/** La del juego: el farolillo (TK-06, Carmine, 31 dic 2026). */
export const FIRECRACKER_DESIGN: FirecrackerDesign = 'lantern';

/** Una pieza suelta: su textura y el punto por el que se coloca y gira. */
export interface PieceArt {
  readonly width: number;
  readonly height: number;
  readonly cx: number;
  readonly cy: number;
}

// --- a) La ristra: eslabones iguales, uno por pareja de petardos

/** Un eslabon: un trozo de cuerda de pie con un petardo a cada lado. `step`: lo que hay de uno al siguiente. */
export const LINK_SIZE = { width: 92, height: 62, cx: 46, cy: 31, step: 27 } as const;
/** Cuantos eslabones lleva. */
export const LINKS = 6;

export function paintLink(ctx: Ctx, order: number): void {
  const { cx, cy, step } = LINK_SIZE;
  paintRope(ctx, [{ x: cx, y: cy - step * 0.62 }, { x: cx, y: cy }, { x: cx, y: cy + step * 0.62 }], 5);
  const paper = (offset: number) => PAPERS[(order * 2 + offset) % PAPERS.length];
  paintBanger(ctx, { x: cx - 21, y: cy + 3 }, paper(0), 48, 17, Math.PI * 0.33);
  paintBanger(ctx, { x: cx + 21, y: cy + 3 }, paper(1), 48, 17, -Math.PI * 0.33);
}

/** El remate de arriba: el lazo coral con el cabo de la cuerda. */
export const KNOT_SIZE = { width: 72, height: 64, cx: 36, cy: 30 } as const;

export function paintKnot(ctx: Ctx): void {
  const { cx, cy } = KNOT_SIZE;
  paintRope(ctx, [{ x: cx, y: cy + 24 }, { x: cx, y: cy }], 5);
  paintBow(ctx, { x: cx, y: cy }, 25);
}

// --- b) La girandula

export const WHEEL_ART = { width: 176, height: 176, cx: 88, cy: 88 } as const;
export const STICK_SIZE = { width: 30, height: 150, cx: 15, cy: 12 } as const;

export function paintPinwheel(ctx: Ctx): void {
  const { cx, cy } = WHEEL_ART;
  const count = 8;
  const at = (i: number, r: number): Point => ({ x: cx + Math.cos((i / count) * Math.PI * 2) * r, y: cy + Math.sin((i / count) * Math.PI * 2) * r });
  // Los radios son de tabla fina y el aro, de cuerda.
  for (let i = 0; i < count / 2; i++) rod(ctx, at(i, 52), at(i + count / 2, 52), 8, WOOD);
  paintRope(ctx, Array.from({ length: count * 3 + 2 }, (_, i) => at(i / 3, 52)), 5);
  for (let i = 0; i < count; i++) paintBanger(ctx, at(i, 60), PAPERS[i % PAPERS.length], 50, 18, (i / count) * Math.PI * 2 + 0.42);
  ctx.beginPath();
  ctx.arc(cx, cy, 17, 0, Math.PI * 2);
  const fill = ctx.createRadialGradient(cx - 6, cy - 7, 2, cx, cy, 18);
  BRASS_TONE.fill.forEach((color, i) => fill.addColorStop(i / 2, color));
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = BRASS_TONE.line;
  ctx.stroke();
}

export function paintStick(ctx: Ctx): void {
  const { cx, cy, height } = STICK_SIZE;
  rod(ctx, { x: cx, y: cy }, { x: cx, y: height - 8 }, 10, WOOD);
  paintRope(ctx, [{ x: cx - 7, y: 62 }, { x: cx + 7, y: 66 }], 4);
  paintRope(ctx, [{ x: cx - 7, y: 71 }, { x: cx + 7, y: 75 }], 4);
}

function rod(ctx: Ctx, from: Point, to: Point, width: number, tone: Tone): void {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  ctx.save();
  ctx.translate(from.x, from.y);
  ctx.rotate(Math.atan2(to.y - from.y, to.x - from.x));
  const fill = ctx.createLinearGradient(0, -width / 2, 0, width / 2);
  tone.fill.forEach((color, i) => fill.addColorStop(i / 2, color));
  roundRectPath(ctx, 0, -width / 2, length, width, width * 0.4);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = tone.line;
  ctx.stroke();
  ctx.restore();
}

// --- c) El farolillo

export const LANTERN_SIZE = { width: 170, height: 196, cx: 85, cy: 78 } as const;

export function paintLantern(ctx: Ctx): void {
  const { cx, cy } = LANTERN_SIZE;
  // De abajo cuelgan cuatro petardos, cada uno de su cuerda.
  [-39, -13, 13, 39].forEach((dx, i) => {
    const long = i % 3 === 0 ? 62 : 78;
    paintRope(ctx, [{ x: cx + dx * 0.55, y: cy + 38 }, { x: cx + dx, y: cy + long - 12 }], 3.4);
    paintBanger(ctx, { x: cx + dx, y: cy + long + 14 }, PAPERS[i], 48, 18, dx * 0.004);
  });
  const [rx, ry] = [68, 50];
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.save();
  ctx.clip();
  // Gajos de papel plegado, coral y crema.
  const folds = 7;
  for (let i = 0; i < folds; i++) {
    const tone = PAPER_TONES[i % 2 ? 'cream' : 'coral'];
    const [a, b] = [i, i + 1].map((k) => cx + Math.sin((k / folds - 0.5) * Math.PI) * rx);
    const fill = ctx.createLinearGradient(a, 0, b, 0);
    fill.addColorStop(0, tone.fill[0]);
    fill.addColorStop(0.5, tone.fill[1]);
    fill.addColorStop(1, tone.fill[2]);
    ctx.fillStyle = fill;
    ctx.fillRect(a - 0.5, cy - ry, b - a + 1, ry * 2);
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.beginPath();
  ctx.ellipse(cx - 26, cy - 22, 20, 9, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.lineWidth = 3.4;
  ctx.strokeStyle = PAPER_TONES.coral.line;
  ctx.stroke();
  ctx.restore();
  for (const side of [-1, 1]) {
    rod(ctx, { x: cx - 25, y: cy + side * 48 }, { x: cx + 25, y: cy + side * 48 }, 12, WOOD);
  }
  paintBow(ctx, { x: cx, y: cy - 56 }, 17);
}

// --- La traca entera, para apuntar y para la galeria

/** La foto: quieta, con la mecha sin encender. `cx`, `footY`: donde apoya. */
export const WHOLE_SIZE = { width: 200, height: 216, cx: 100, footY: 206 } as const;

export function paintWhole(ctx: Ctx, design: FirecrackerDesign, lit = false): void {
  const { cx, footY } = WHOLE_SIZE;
  if (design === 'string') {
    // De pie y en ese, de la cola al lazo.
    const bend = (i: number) => Math.sin((i / (LINKS - 1)) * Math.PI * 2) * 14;
    const top = 44;
    paintFuse(ctx, { x: cx + bend(LINKS - 1), y: top + LINKS * LINK_SIZE.step - 14 }, { x: cx + 34, y: footY - 10 }, lit);
    for (let i = LINKS - 1; i >= 0; i--) {
      ctx.save();
      ctx.translate(cx + bend(i) - LINK_SIZE.cx, top + i * LINK_SIZE.step - LINK_SIZE.cy + 10);
      paintLink(ctx, i);
      ctx.restore();
    }
    ctx.translate(cx + bend(0) - KNOT_SIZE.cx, 0);
    paintKnot(ctx);
    return;
  }
  if (design === 'pinwheel') {
    ctx.save();
    ctx.translate(cx - STICK_SIZE.cx, footY - STICK_SIZE.height + 6);
    paintStick(ctx);
    ctx.restore();
    paintFuse(ctx, { x: cx + 6, y: footY - 20 }, { x: cx + 44, y: footY - 8 }, lit);
    ctx.translate(cx - WHEEL_ART.cx, 2);
    paintPinwheel(ctx);
    return;
  }
  paintFuse(ctx, { x: cx, y: 122 }, { x: cx + 4, y: footY - 6 }, lit);
  ctx.translate(cx - LANTERN_SIZE.cx, 6);
  paintLantern(ctx);
}

/** La mecha: un cabo de cuerda fina, con su chispa si esta encendida. */
function paintFuse(ctx: Ctx, from: Point, to: Point, lit: boolean): void {
  paintRope(ctx, [from, { x: from.x - 4, y: to.y + 2 }, { x: (from.x + to.x) / 2, y: to.y + 4 }, to], 3);
  if (lit) paintFuseSpark(ctx, to, 13);
}

// --- El orden en que revientan sus casillas

/**
 * Las casillas de `cells` en el orden en que revientan con cada propuesta, desde `center`: la ristra, en zigzag fila a fila; la girandula, en
 * espiral desde el centro; el farolillo, el centro y despues las demas a la vez. Cada una con su turno, de 0 a 1.
 */
export function popOrder(design: FirecrackerDesign, center: Cell, cells: readonly Cell[]): Array<{ cell: Cell; turn: number }> {
  const ring = (c: Cell) => Math.max(Math.abs(c.lane - center.lane), Math.abs(c.col - center.col));
  if (design === 'lantern') return cells.map((cell) => ({ cell, turn: ring(cell) === 0 ? 0 : 0.6 }));
  const rank = (c: Cell): number => {
    if (design === 'string') return c.lane * 100 + ((c.lane - center.lane) % 2 === 0 ? c.col : 50 - c.col);
    return ring(c) * 100 + ((Math.atan2(c.lane - center.lane, c.col - center.col) + Math.PI * 2) % (Math.PI * 2));
  };
  const sorted = [...cells].sort((a, b) => rank(a) - rank(b));
  return sorted.map((cell, i) => ({ cell, turn: sorted.length > 1 ? i / (sorted.length - 1) : 0 }));
}
