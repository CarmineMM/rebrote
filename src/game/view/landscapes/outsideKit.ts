import { BOARD } from '../../config/balance';
import { P, boardRect, cwAt } from '../boardCanvas';
import { type Ctx, circle, ellipse, leafShape, smallFlower } from '../canvasKit';
import type { FloorDesign, FloorGrid } from '../floors/design';
import { SCENERY, VIEW, WORLD } from '../layout';
import { between, pick, seededRandom } from '../random';
import type { LandscapeGrass } from './design';
import { LAND_TOP, paintCorruption, paintFrontCut } from './landKit';

/**
 * Piezas comunes de los paisajes de afuera (T-054), sin Phaser. Todos se pintan en el mismo orden que el jardin (fondo,
 * suelo de base, lo de detras del tablero, la izquierda, el suelo corrupto, el suelo del tablero y el corte de tierra) y
 * comparten con el el suelo corrupto de la derecha, por donde llegan las tropas, y el corte de tierra de delante.
 */

/** Las partes de un paisaje de afuera, en el orden en que se pintan. */
export interface OutsideParts {
  /** Semilla del aleatorio del terreno. */
  readonly seed: number;
  /** Lo del fondo: el horizonte y lo que hay entre el y el tablero. Tiene que cubrir desde `SKY_HEIGHT` hacia abajo. */
  background(ctx: Ctx, rand: () => number): void;
  /** Colores del suelo de base (arriba y abajo), bajo todo lo demas a partir de la linea de detras del tablero. */
  readonly ground: readonly [string, string];
  /** La fila de detras del tablero (en el jardin, el seto). */
  backLine(ctx: Ctx, rand: () => number): void;
  /** La izquierda del tablero, con la franja del camino (`SCENERY.path`). */
  left(ctx: Ctx, rand: () => number): void;
}

/** Pinta un paisaje de afuera entero con el suelo del tablero `floor`. */
export function paintOutside(ctx: Ctx, parts: OutsideParts, floor: FloorDesign, grid: FloorGrid): void {
  const rand = seededRandom(parts.seed);
  parts.background(ctx, rand);
  tintCorruptHorizon(ctx);
  paintGround(ctx, parts.ground);
  parts.backLine(ctx, rand);
  parts.left(ctx, rand);
  paintCorruption(ctx, rand);
  floor.paint(ctx, rand, grid);
  paintFrontCut(ctx, rand);
  floor.paintFront?.(ctx, rand, grid);
}

/** Linea de detras del tablero (donde va el seto del jardin), en pantalla. */
export const backY = (): number => P(0, SCENERY.hedgeY).y;

/** Donde empieza, en pantalla, el suelo corrupto en la linea de detras del tablero: mas a la derecha, lo de la IA. */
export const corruptX = (): number => P(BOARD.columns + 0.25, SCENERY.hedgeY).x;

/** Cuantas cosas sueltas poner a lo ancho del mundo, a partir de las que se pensaron para el diseno. */
export const acrossWorld = (countInDesign: number): number => Math.round((countInDesign * WORLD.width) / VIEW.width);

/** Como en el jardin, la corrupcion tine lo de la derecha del horizonte (solo lo ya pintado). */
function tintCorruptHorizon(ctx: Ctx): void {
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  const tint = ctx.createLinearGradient(VIEW.width * 0.62, 0, VIEW.width, 0);
  tint.addColorStop(0, 'rgba(110, 70, 160, 0)');
  tint.addColorStop(1, 'rgba(110, 70, 160, 0.38)');
  ctx.fillStyle = tint;
  ctx.fillRect(WORLD.left, LAND_TOP, WORLD.width, WORLD.bottom - LAND_TOP);
  ctx.restore();
}

/** El suelo de base, desde la linea de detras del tablero: lo de antes (el fondo) se queda a la vista. */
function paintGround(ctx: Ctx, [top, bottom]: readonly [string, string]): void {
  const y = backY() + 2;
  const g = ctx.createLinearGradient(0, y, 0, VIEW.height);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(WORLD.left, y, WORLD.width, WORLD.bottom - y);
}

/** Linea ondulada de un horizonte o una loma, en pantalla: `[frecuencia, fase, amplitud]` por onda. */
export type Waves = ReadonlyArray<readonly [number, number, number]>;

export function waveY(x: number, baseY: number, waves: Waves): number {
  let y = baseY;
  for (const [freq, phase, amp] of waves) y -= amp * Math.sin(x * freq + phase);
  return y;
}

/** Rellena desde la linea ondulada hasta abajo del mundo, con un degradado vertical. */
export function fillWave(ctx: Ctx, baseY: number, waves: Waves, top: string, bottom: string, depth = 60): void {
  ctx.beginPath();
  ctx.moveTo(WORLD.left, WORLD.bottom);
  for (let x = WORLD.left; x <= WORLD.right; x += 8) ctx.lineTo(x, waveY(x, baseY, waves));
  ctx.lineTo(WORLD.right, WORLD.bottom);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, baseY - depth / 2, 0, baseY + depth);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fill();
}

/**
 * Una brizna de hierba alta: de su pie, curvada hacia un lado, mas fina en la punta. `lean` es lo que se inclina la punta
 * (en pixeles, a la derecha si es positivo).
 */
export function blade(ctx: Ctx, x: number, y: number, height: number, lean: number, width: number, color: string): void {
  ctx.beginPath();
  ctx.moveTo(x - width / 2, y);
  ctx.quadraticCurveTo(x - width / 2 + lean * 0.3, y - height * 0.6, x + lean, y - height);
  ctx.quadraticCurveTo(x + width / 2 + lean * 0.3, y - height * 0.6, x + width / 2, y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

/** Una mata de briznas: varias que salen del mismo pie, abiertas en abanico. */
export function grassClump(ctx: Ctx, rand: () => number, x: number, y: number, height: number, colors: readonly string[], count = 5): void {
  for (let i = 0; i < count; i++) {
    const spread = (i / Math.max(1, count - 1) - 0.5) * 2;
    blade(ctx, x + spread * height * 0.12, y, height * between(rand, 0.65, 1.05), spread * height * 0.35 + between(rand, -3, 3), Math.max(2, height * 0.07), pick(rand, colors));
  }
}

/** Flor silvestre en un tallito: amapola, margarita o aciano. */
export function wildflower(ctx: Ctx, rand: () => number, x: number, y: number, size: number): void {
  ctx.strokeStyle = '#4f8a32';
  ctx.lineWidth = Math.max(1.2, size * 0.18);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + size * 0.3, y - size * 1.4, x, y - size * 2.4);
  ctx.stroke();
  const [petal, center] = pick(rand, [
    ['#ff5a4f', '#3a1f1a'],
    ['#ffffff', '#f6c343'],
    ['#7fb6ff', '#f6f0c0'],
    ['#ffd23f', '#c47a1c'],
  ] as const);
  smallFlower(ctx, x, y - size * 2.4, size, petal, center);
}

/** Un hoja de enredadera, girada. */
export function vineLeaf(ctx: Ctx, x: number, y: number, size: number, angle: number, color: string): void {
  leafShape(ctx, x, y, size, size * 0.5, angle);
  ctx.fillStyle = color;
  ctx.fill();
}

/** Enredadera que cuelga o trepa por una linea de puntos (en pantalla), con hojas a los lados. */
export function vine(ctx: Ctx, rand: () => number, points: ReadonlyArray<readonly [number, number]>, size: number, colors: readonly string[] = VINE): void {
  ctx.strokeStyle = '#3f7a2c';
  ctx.lineWidth = Math.max(1.2, size * 0.16);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const steps = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / (size * 0.9)));
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      const side = k % 2 === 0 ? 1 : -1;
      const angle = Math.atan2(y1 - y0, x1 - x0) + side * between(rand, 0.9, 1.6);
      vineLeaf(ctx, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, size * between(rand, 0.7, 1.1), angle, pick(rand, colors));
    }
  }
}

export const VINE = ['#5ea83a', '#7cc24a', '#4c9234', '#9bd65e'] as const;

/**
 * Farola caida: el poste de hormigon tumbado de `from` a `to` (en pantalla), con el brazo y la cabeza de la lampara en
 * `to`. Devuelve donde queda el cristal de la lampara (para su luz, que parpadea en `ambience.ts`).
 */
export function fallenPole(ctx: Ctx, from: readonly [number, number], to: readonly [number, number], width: number): { x: number; y: number } {
  const [x0, y0] = from;
  const [x1, y1] = to;
  const angle = Math.atan2(y1 - y0, x1 - x0);
  const length = Math.hypot(x1 - x0, y1 - y0);
  ctx.save();
  ctx.translate(x0, y0);
  ctx.rotate(angle);
  // Sombra en el suelo.
  ellipse(ctx, length / 2, width * 0.55, length * 0.52, width * 0.45, 'rgba(30, 50, 20, 0.28)');
  // Poste: mas ancho en la base, con su luz arriba.
  ctx.beginPath();
  ctx.moveTo(0, -width / 2);
  ctx.lineTo(length, -width * 0.3);
  ctx.lineTo(length, width * 0.3);
  ctx.lineTo(0, width / 2);
  ctx.closePath();
  const body = ctx.createLinearGradient(0, -width / 2, 0, width / 2);
  body.addColorStop(0, '#d9dcd6');
  body.addColorStop(0.45, '#aeb3ab');
  body.addColorStop(1, '#7d837a');
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = 'rgba(60, 64, 58, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Juntas y un desconchon.
  for (const t of [0.22, 0.5, 0.78]) {
    ctx.beginPath();
    ctx.moveTo(length * t, -width * 0.42);
    ctx.lineTo(length * t, width * 0.42);
    ctx.stroke();
  }
  ellipse(ctx, length * 0.36, -width * 0.12, width * 0.5, width * 0.18, '#8d9289');
  // Brazo y cabeza.
  ctx.strokeStyle = '#6d726a';
  ctx.lineWidth = width * 0.32;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(length - width * 0.2, 0);
  ctx.quadraticCurveTo(length + width * 1.4, -width * 0.2, length + width * 1.9, width * 0.9);
  ctx.stroke();
  const head = { x: length + width * 2.1, y: width * 1.25 };
  ellipse(ctx, head.x, head.y, width * 0.95, width * 0.5, '#4d5249', 0.5);
  ellipse(ctx, head.x + width * 0.15, head.y + width * 0.2, width * 0.6, width * 0.28, '#fff3c4', 0.5);
  ctx.restore();
  return fallenPoleLamp(from, to, width);
}

/** Donde queda el cristal de la lampara de una farola caida (`fallenPole`), en pantalla. */
export function fallenPoleLamp(from: readonly [number, number], to: readonly [number, number], width: number): { x: number; y: number } {
  const [x0, y0] = from;
  const angle = Math.atan2(to[1] - y0, to[0] - x0);
  const hx = Math.hypot(to[0] - x0, to[1] - y0) + width * 2.25;
  const hy = width * 1.45;
  return { x: x0 + Math.cos(angle) * hx - Math.sin(angle) * hy, y: y0 + Math.sin(angle) * hx + Math.cos(angle) * hy };
}

/** Franja del camino de la izquierda (`SCENERY.path`) de asfalto viejo: grietas con hierba y las rayas medio borradas. */
export function paintCrackedRoad(ctx: Ctx, rand: () => number, colors: { body: string; dark: string; line: string }): void {
  const { fromX, toX } = SCENERY.path;
  const bottom = SCENERY.frontEdgeY;
  boardRect(ctx, fromX, -0.05, toX, bottom);
  ctx.fillStyle = colors.body;
  ctx.fill();
  // Manchas del asfalto.
  for (let i = 0; i < 70; i++) {
    const x = between(rand, fromX, toX);
    const y = between(rand, 0, bottom);
    const p = P(x, y);
    const cw = cwAt(x, y);
    ellipse(ctx, p.x, p.y, cw * between(rand, 0.04, 0.12), cw * between(rand, 0.02, 0.05), pick(rand, ['rgba(255,255,255,0.06)', 'rgba(0,0,0,0.08)']));
  }
  // Rayas del borde y la del centro, discontinua y medio borrada.
  const mid = (fromX + toX) / 2;
  ctx.lineCap = 'butt';
  for (let y = 0.1; y < bottom; y += 0.62) {
    const a = P(mid, y);
    const b = P(mid, Math.min(y + 0.34, bottom));
    ctx.strokeStyle = colors.line;
    ctx.lineWidth = cwAt(mid, y) * 0.05;
    ctx.globalAlpha = between(rand, 0.35, 0.75);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Grietas con hierba que asoma.
  for (let i = 0; i < 9; i++) {
    let x = between(rand, fromX + 0.08, toX - 0.08);
    let y = between(rand, 0.1, bottom - 0.3);
    ctx.strokeStyle = colors.dark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    let p = P(x, y);
    ctx.moveTo(p.x, p.y);
    const tufts: Array<[number, number]> = [];
    for (let k = 0; k < 4; k++) {
      x = Math.min(toX - 0.04, Math.max(fromX + 0.04, x + between(rand, -0.12, 0.12)));
      y += between(rand, 0.08, 0.2);
      p = P(x, y);
      ctx.lineTo(p.x, p.y);
      if (rand() > 0.5) tufts.push([p.x, p.y]);
    }
    ctx.stroke();
    for (const [tx, ty] of tufts) grassClump(ctx, rand, tx, ty, between(rand, 8, 14), ['#7cc24a', '#5ea83a', '#9bd65e'], 4);
  }
}

/** Pinta la tierra de debajo de la hierba alta de una fila: un borde suave entre el suelo de base y lo de delante. */
export function softEdge(ctx: Ctx, y: number, height: number, color: string): void {
  const g = ctx.createLinearGradient(0, y - height, 0, y + height);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.5, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(WORLD.left, y - height, WORLD.width, height * 2);
}

/**
 * Matas de hierba alta que se mecen (`LandscapeLife.grass`) a lo largo de la linea de detras del tablero, hasta el suelo
 * corrupto, y unas pocas por la izquierda: de un aleatorio con semilla, asi que salen siempre en el mismo sitio.
 */
export function grassAlongBack(seed: number, tint: number, extra: ReadonlyArray<readonly [number, number]> = []): LandscapeGrass[] {
  const rand = seededRandom(seed);
  const list: LandscapeGrass[] = [];
  const y = backY() + 6;
  for (let x = WORLD.left + 20; x < corruptX() - 30; x += between(rand, 60, 110)) {
    list.push({ x, y, scale: between(rand, 0.24, 0.34), flip: rand() > 0.5, tint });
  }
  for (const [x, ey] of extra) list.push({ x, y: ey, scale: between(rand, 0.32, 0.46), flip: rand() > 0.5, tint });
  return list;
}

/** Arbolito redondo lejano (como los de las colinas del jardin). */
export function farTree(ctx: Ctx, x: number, y: number, r: number, dark: string, light: string): void {
  ctx.fillStyle = 'rgba(90, 80, 70, 0.6)';
  ctx.fillRect(x - r * 0.1, y - r * 0.2, r * 0.2, r * 0.8);
  circle(ctx, x, y - r * 0.6, r, dark);
  circle(ctx, x - r * 0.3, y - r * 0.85, r * 0.55, light);
}
