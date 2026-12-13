/**
 * Las piezas de Ada (T-062): su cabeza de adolescente (cara redonda, ojos grandes y pecas), su cuerpo y las herramientas de
 * taller que comparten sus tres propuestas (`ada.ts`): lapices, engranajes, puntadas, destornillador, llaves y poleas. Todo
 * de latón, madera, acero y cuero: nada electronico (IN-02).
 */
import type { Pose } from './design';
import {
  CX,
  type Ctx,
  type Eyes,
  type Face,
  LINE,
  type Skin,
  circle,
  clothFill,
  ellipse,
  fillStroke,
  paintBlush,
  paintBrows,
  paintEars,
  paintEyes,
  paintFace,
  paintMouth,
  paintNeck,
  paintSmallNose,
  paintSweat,
  roundRectPath,
  torsoPath,
} from './kit';

/** Cara de adolescente: mas redonda y con la barbilla mas pequeña que la de Patty, y los ojos mas grandes. */
const FACE: Face = { cx: CX, top: 72, cheekY: 156, cheekW: 70, jawY: 206, jawW: 52, chinY: 238, chinW: 19 };
const NECK = { top: 218, bottom: 284, half: 18 } as const;
export const TORSO = { neckY: 276, shoulderY: 298, halfW: 132, bottom: 358, neckHalf: 23 } as const;
const MOUTH_Y = 211;

export type Colors = readonly [string, string, string];

export interface Hair {
  readonly light: string;
  readonly mid: string;
  readonly dark: string;
  readonly outline: string;
  readonly shine: string;
}

export const BRASS: Colors = ['#fff0b0', '#e0b04a', '#9a6a14'];
export const BRASS_LINE = '#5a3c08';
export const LEATHER: Colors = ['#d89a62', '#a8682e', '#6a3e16'];
export const LEATHER_LINE = '#3e2008';
export const STEEL: Colors = ['#f4f7fb', '#b8c2cf', '#6c7888'];
export const STEEL_LINE = '#2e3742';

export function eyes(skin: Skin, iris: readonly [string, string]): Eyes {
  return { y: 161, dx: 28, rx: 16.5, ry: 19.5, iris, outline: '#1f1520', lashes: true, skin };
}

const BROWS = (color: string) => ({ y: 137, dx: 28, length: 25, thick: 5, color }) as const;

export function hairFill(ctx: Ctx, hair: Hair, x: number, y: number, r: number): CanvasGradient {
  const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.5, r * 0.08, x, y, r * 1.1);
  g.addColorStop(0, hair.light);
  g.addColorStop(0.45, hair.mid);
  g.addColorStop(1, hair.dark);
  return g;
}

/** Pecas sobre la nariz y las mejillas: le quitan años. */
const FRECKLES: ReadonlyArray<readonly [number, number, number]> = [
  [16, 188, 1.7],
  [24, 184, 1.5],
  [30, 191, 1.9],
  [22, 195, 1.5],
  [38, 188, 1.4],
  [34, 197, 1.3],
];

function paintFreckles(ctx: Ctx, color: string): void {
  for (const side of [-1, 1]) for (const [dx, y, r] of FRECKLES) circle(ctx, CX + 2 + side * dx, y, r, color);
}

export function paintHead(ctx: Ctx, skin: Skin, eye: Eyes, pose: Pose, browColor: string, freckles: string | null): void {
  paintEars(ctx, FACE, 164, skin, 0.86);
  paintFace(ctx, FACE, skin);
  paintBlush(ctx, CX, 197, 44, skin, pose.expression);
  if (freckles) paintFreckles(ctx, freckles);
  paintEyes(ctx, CX, eye, pose);
  paintSmallNose(ctx, CX + 3, 189, skin);
  paintMouth(ctx, { x: CX + 2, y: MOUTH_Y, w: 30, outline: skin.outline }, pose);
  paintBrows(ctx, CX, BROWS(browColor), pose.expression);
}

export function paintBody(ctx: Ctx, skin: Skin, colors: Colors, outline: string, halfW: number = TORSO.halfW): void {
  paintNeck(ctx, CX, NECK.top, NECK.bottom, NECK.half, skin);
  torsoPath(ctx, CX, TORSO.neckY, TORSO.shoulderY, halfW, TORSO.bottom, TORSO.neckHalf);
  fillStroke(ctx, clothFill(ctx, CX - 40, 306, 150, colors), outline, LINE.body);
}

export function hurriedSweat(ctx: Ctx, pose: Pose): void {
  if (pose.expression === 'hurried') paintSweat(ctx, CX + 60, 134, 0.9);
}

/** Lapiz de `from` a `to`: el extremo `from` es el que se ve, afilado o con su goma. */
export function paintPencil(ctx: Ctx, from: { x: number; y: number }, to: { x: number; y: number }, colors: Colors, end: 'tip' | 'eraser'): void {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const w = 9;
  const start = end === 'tip' ? 14 : 0;
  ctx.save();
  ctx.translate(from.x, from.y);
  ctx.rotate(Math.atan2(to.y - from.y, to.x - from.x));
  roundRectPath(ctx, start, -w / 2, length - start, w, 2);
  fillStroke(ctx, clothFill(ctx, length / 2, -3, length / 2, colors), '#3a2a08', LINE.detail);
  ctx.beginPath();
  ctx.moveTo(start + 3, -1);
  ctx.lineTo(length - 3, -1);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  if (end === 'tip') {
    ctx.beginPath();
    ctx.moveTo(start, -w / 2);
    ctx.lineTo(0, 0);
    ctx.lineTo(start, w / 2);
    ctx.closePath();
    fillStroke(ctx, '#f2d2a0', '#6b4a20', LINE.detail);
    ctx.beginPath();
    ctx.moveTo(5, -1.8);
    ctx.lineTo(0, 0);
    ctx.lineTo(5, 1.8);
    ctx.closePath();
    ctx.fillStyle = '#3a3a44';
    ctx.fill();
  } else {
    roundRectPath(ctx, -8, -w / 2 - 0.5, 10, w + 1, 3);
    fillStroke(ctx, '#ff9fb0', '#8a3a4a', LINE.detail);
    roundRectPath(ctx, 0, -w / 2 - 0.5, 7, w + 1, 1);
    fillStroke(ctx, clothFill(ctx, 3, -2, 8, STEEL), STEEL_LINE, LINE.detail);
  }
  ctx.restore();
}

/** Engranaje: dientes alrededor de un aro, sin agujero (lo pinta quien lo usa). */
export function gearPath(ctx: Ctx, x: number, y: number, r: number, teeth: number, depth: number, angle = 0): void {
  const step = (Math.PI * 2) / teeth;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = angle + i * step;
    const points: ReadonlyArray<readonly [number, number]> = [
      [a - step * 0.28, r],
      [a - step * 0.16, r + depth],
      [a + step * 0.16, r + depth],
      [a + step * 0.28, r],
    ];
    for (const [k, [pa, pr]] of points.entries()) {
      const px = x + Math.cos(pa) * pr;
      const py = y + Math.sin(pa) * pr;
      if (i === 0 && k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
}

/** Puntadas de un parche: rayitas cortas por dentro del borde (el lienzo de los tests no tiene trazos discontinuos). */
export function paintStitches(ctx: Ctx, x: number, y: number, w: number, h: number): void {
  ctx.strokeStyle = 'rgba(255, 248, 220, 0.85)';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  for (let t = 4; t < w - 3; t += 7) {
    for (const yy of [y + 3, y + h - 3]) {
      ctx.beginPath();
      ctx.moveTo(x + t, yy);
      ctx.lineTo(x + t + 3, yy);
      ctx.stroke();
    }
  }
  for (let t = 4; t < h - 3; t += 7) {
    for (const xx of [x + 3, x + w - 3]) {
      ctx.beginPath();
      ctx.moveTo(xx, y + t);
      ctx.lineTo(xx, y + t + 3);
      ctx.stroke();
    }
  }
}

/** Destornillador metido en una trabilla del cinturon, con el mango rojo hacia arriba. */
export function paintScrewdriver(ctx: Ctx, x: number, y: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  roundRectPath(ctx, -2.5, 4, 5, 20, 2);
  fillStroke(ctx, clothFill(ctx, 0, 10, 8, STEEL), STEEL_LINE, LINE.detail - 0.4);
  roundRectPath(ctx, -6, -22, 12, 28, 5);
  fillStroke(ctx, clothFill(ctx, -2, -14, 16, ['#ff9a8a', '#e04a3a', '#9a2012']), '#5a1008', LINE.detail);
  ctx.restore();
  roundRectPath(ctx, x - 9, y + 2, 18, 7, 2);
  fillStroke(ctx, clothFill(ctx, x, y + 4, 10, LEATHER), LEATHER_LINE, LINE.detail - 0.4);
}

/** Llave fija pequeña en otra trabilla. */
export function paintSmallWrench(ctx: Ctx, x: number, y: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ctx.beginPath();
  ctx.moveTo(-3.5, 16);
  ctx.lineTo(-3.5, -12);
  ctx.quadraticCurveTo(-11, -16, -9, -24);
  ctx.lineTo(-4, -20);
  ctx.lineTo(4, -20);
  ctx.lineTo(9, -24);
  ctx.quadraticCurveTo(11, -16, 3.5, -12);
  ctx.lineTo(3.5, 16);
  ctx.closePath();
  fillStroke(ctx, clothFill(ctx, -2, -6, 18, STEEL), STEEL_LINE, LINE.detail - 0.4);
  ctx.restore();
  roundRectPath(ctx, x - 8, y + 2, 16, 7, 2);
  fillStroke(ctx, clothFill(ctx, x, y + 4, 10, LEATHER), LEATHER_LINE, LINE.detail - 0.4);
}

/** Llave inglesa de acero, de pie: mango, cabeza con la boca abierta arriba y el tornillo sin fin. */
export function paintAdjustableWrench(ctx: Ctx): void {
  roundRectPath(ctx, -7, -72, 14, 114, 6);
  fillStroke(ctx, clothFill(ctx, -2, -20, 60, STEEL), STEEL_LINE, LINE.body);
  ellipse(ctx, 0, 30, 3.6, 5, '#4a5462');
  ctx.beginPath();
  ctx.moveTo(-18, -66);
  ctx.lineTo(-20, -96);
  ctx.quadraticCurveTo(-20, -114, -8, -114);
  ctx.lineTo(-6, -114);
  ctx.lineTo(-6, -94);
  ctx.lineTo(6, -94);
  ctx.lineTo(6, -110);
  ctx.lineTo(10, -112);
  ctx.quadraticCurveTo(20, -112, 20, -100);
  ctx.lineTo(18, -66);
  ctx.closePath();
  fillStroke(ctx, clothFill(ctx, -6, -96, 30, STEEL), STEEL_LINE, LINE.body);
  roundRectPath(ctx, -3, -86, 14, 12, 3);
  fillStroke(ctx, clothFill(ctx, 2, -82, 10, BRASS), BRASS_LINE, LINE.detail - 0.4);
  ctx.strokeStyle = 'rgba(90, 60, 8, 0.7)';
  ctx.lineWidth = 1.2;
  for (const x of [0, 4, 8]) {
    ctx.beginPath();
    ctx.moveTo(x, -85);
    ctx.lineTo(x, -75);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-14, -70);
  ctx.lineTo(-15, -100);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.lineWidth = 2.6;
  ctx.stroke();
}

export const WOOD: Colors = ['#f0c890', '#c88a4a', '#7a4a1e'];

/** Polea: rueda de madera con su garganta, la placa de latón que la sujeta por el eje y el gancho. */
export function paintPulley(ctx: Ctx, x: number, y: number, r: number): void {
  ctx.beginPath();
  ctx.arc(x, y - r - 8, 4, Math.PI * 0.9, Math.PI * 2.4);
  ctx.strokeStyle = BRASS_LINE;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.stroke();
  circle(ctx, x, y, r, clothFill(ctx, x, y, r + 2, WOOD));
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#4a2a0e';
  ctx.lineWidth = LINE.detail;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.7, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(74, 42, 14, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  roundRectPath(ctx, x - 4.5, y - r - 6, 9, r + 10, 4);
  fillStroke(ctx, clothFill(ctx, x, y - r / 2, r, BRASS), BRASS_LINE, LINE.detail - 0.4);
  circle(ctx, x, y, 2.4, '#5a3c08');
}
