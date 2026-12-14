/**
 * Minas de los injertos (T-071, IJ-04): la de cada propuesta, dormida y en cuenta atras, de fuego y de hielo. Sin cara: la
 * cuenta atras se lee en el objeto. Dormida, la tapa cerrada, sin luz y la punta de la mecha (un zarcillo de la planta)
 * cerrada en un capullo; en cuenta atras, la tapa levantada con la luz del elemento saliendo por la rendija, la planta
 * empujando y la mecha encendida (la chispa o el copo de la mina de hoy). Lo que tiembla y late lo pone `MineView`.
 *
 * Misma forma en fuego y en hielo, con otra paleta, como hoy: la planta, una franja pintada y la luz cambian de color, y la
 * de hielo lleva nieve en la tapa. Medidas de la mina de hoy (`MINE_SIZE`), con la mecha acabando en su punta.
 *
 * Sin Phaser: solo lo pinta la galeria (`/proposals/injertos.html`).
 */
import type { MineElement } from '../../core/plants';
import { type Ctx, circle, ellipse } from '../canvasKit';
import { MINE_PALETTES, MINE_SIZE } from '../plantArt';
import {
  ENAMEL,
  IRON,
  LEAF,
  SHOOTER_COLORS,
  STEEL,
  ZINC,
  type Metal,
  cylinderFill,
  fillStroke,
  flatFill,
  greenLeaf,
  metalShine,
  rivet,
  rustSpot,
  variantPaint,
  vine,
} from '../shooters/graftKit';
import type { GraftId } from './graftIds';

const { footX: CX, footY: FOOT, tipX: TIP_X, tipY: TIP_Y } = MINE_SIZE;

/** Luz del elemento que sale por la rendija en cuenta atras: centro, medio y borde. */
const GLOW: Record<MineElement, readonly [string, string, string]> = {
  fire: ['rgba(255, 248, 200, 1)', 'rgba(255, 170, 60, 0.85)', 'rgba(255, 90, 30, 0)'],
  ice: ['rgba(244, 253, 255, 1)', 'rgba(150, 215, 255, 0.85)', 'rgba(90, 170, 240, 0)'],
};

// ---------------------------------------------------------------------------
// Piezas comunes

/** Monticulo de tierra de detras. */
function moundBack(ctx: Ctx): void {
  ellipse(ctx, CX, FOOT - 4, 46, 12, '#5e3b20');
}

/** Labio del monticulo por delante: el objeto queda medio enterrado. */
function moundLip(ctx: Ctx): void {
  const lip = ctx.createLinearGradient(0, FOOT - 14, 0, FOOT + 6);
  lip.addColorStop(0, '#9a6a42');
  lip.addColorStop(1, '#6e4628');
  ctx.fillStyle = lip;
  ctx.beginPath();
  ctx.moveTo(CX - 46, FOOT - 4);
  ctx.quadraticCurveTo(CX - 30, FOOT - 16, CX, FOOT - 12);
  ctx.quadraticCurveTo(CX + 30, FOOT - 16, CX + 46, FOOT - 4);
  ctx.quadraticCurveTo(CX, FOOT + 10, CX - 46, FOOT - 4);
  ctx.fill();
  for (const [dx, dy, r] of [
    [-24, -6, 2.4],
    [-8, -3, 1.8],
    [14, -5, 2.2],
    [28, -4, 1.6],
  ] as const) {
    circle(ctx, CX + dx, FOOT + dy, r, '#b88a5e');
  }
}

/** Resplandor del elemento centrado en (`x`, `y`). */
function glow(ctx: Ctx, x: number, y: number, r: number, element: MineElement): void {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  const [core, mid, edge] = GLOW[element];
  g.addColorStop(0, core);
  g.addColorStop(0.4, mid);
  g.addColorStop(1, edge);
  circle(ctx, x, y, r, g);
}

/**
 * Mecha: un zarcillo verde de la planta desde `from` hasta la punta de la mina de hoy. Dormida acaba en un capullo cerrado
 * del color del elemento; en cuenta atras, en la chispa (fuego) o el copo (hielo) de siempre.
 */
function fuse(ctx: Ctx, from: { x: number; y: number }, armed: boolean, element: MineElement): void {
  const curve = vine(
    ctx,
    [
      from,
      { x: from.x - 6, y: from.y - 14 },
      { x: TIP_X - 10, y: TIP_Y + 18 },
      { x: TIP_X, y: TIP_Y },
    ],
    3,
  );
  const mid = curve[Math.floor(curve.length * 0.45)];
  greenLeaf(ctx, mid.x, mid.y, 13, 5.5, -2.6, 1.5);
  if (armed) {
    MINE_PALETTES[element].tip(ctx, TIP_X, TIP_Y, true);
    return;
  }
  const colors = SHOOTER_COLORS[element];
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(TIP_X + side * 3, TIP_Y + 3, 2.4, 4.6, side * 0.6, 0, Math.PI * 2);
    ctx.fillStyle = LEAF.dark;
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(TIP_X, TIP_Y - 1, 4.2, 6, 0, 0, Math.PI * 2);
  fillStroke(ctx, colors.sprout, colors.sproutOutline, 1.6);
}

/** Carne de la planta empujando por una rendija (en cuenta atras), del color del elemento. */
function bulge(ctx: Ctx, x: number, y: number, rx: number, ry: number, element: MineElement): void {
  const colors = SHOOTER_COLORS[element];
  const g = ctx.createRadialGradient(x - rx * 0.3, y - ry * 0.4, 1, x, y, Math.max(rx, ry));
  g.addColorStop(0, colors.body[0]);
  g.addColorStop(0.55, colors.body[1]);
  g.addColorStop(1, colors.body[2]);
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, Math.PI, 0);
  ctx.closePath();
  fillStroke(ctx, g, colors.outline, 2);
}

/** Nieve sobre una tapa (la mina de hielo): una capa blanca con borde azul y dos goterones. */
function snow(ctx: Ctx, x: number, y: number, rx: number, rotation = 0): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  ctx.moveTo(-rx - 2, 2);
  ctx.quadraticCurveTo(-rx, -9, 0, -10);
  ctx.quadraticCurveTo(rx, -9, rx + 2, 2);
  ctx.quadraticCurveTo(rx * 0.75, 7, rx * 0.6, 3);
  ctx.quadraticCurveTo(rx * 0.1, 6, -rx * 0.35, 3);
  ctx.quadraticCurveTo(-rx * 0.55, 9, -rx * 0.75, 3);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, -10, 0, 6);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(1, '#e2f5ff');
  fillStroke(ctx, g, '#3f8fc8', 1.8);
  ctx.restore();
}

/** Franja pintada del elemento alrededor de un cilindro, de `x0` a `x1` en `y`. */
function band(ctx: Ctx, x0: number, x1: number, y: number, h: number, element: MineElement, curve = 4): void {
  const paint = variantPaint(element);
  ctx.beginPath();
  ctx.moveTo(x0, y);
  ctx.quadraticCurveTo((x0 + x1) / 2, y + curve, x1, y);
  ctx.lineTo(x1, y + h);
  ctx.quadraticCurveTo((x0 + x1) / 2, y + h + curve, x0, y + h);
  ctx.closePath();
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, paint.fill[1]);
  g.addColorStop(0.3, paint.fill[0]);
  g.addColorStop(1, paint.fill[1]);
  fillStroke(ctx, g, paint.line, 1.6);
}

/** Tapa redonda (elipse con canto) en (`x`, `y`), girada `rotation`. */
function roundLid(ctx: Ctx, x: number, y: number, rx: number, ry: number, rotation: number, metal: Metal): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  ctx.ellipse(0, 3, rx, ry, 0, 0, Math.PI);
  ctx.lineTo(-rx, 0);
  ctx.closePath();
  fillStroke(ctx, metal.fill[2], metal.line, 2.2);
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  fillStroke(ctx, flatFill(ctx, -rx, -ry, rx, ry, metal), metal.line, 2.4);
  ctx.beginPath();
  ctx.ellipse(0, 0, rx * 0.62, ry * 0.55, 0, 0, Math.PI * 2);
  ctx.strokeStyle = metal.seam;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// a) Regadera: una lata de semillas de zinc

function paintCanMine(ctx: Ctx, armed: boolean, element: MineElement): void {
  const x0 = CX - 30;
  const x1 = CX + 30;
  const top = 68;
  const bottom = FOOT - 4;
  const lid = armed ? { x: CX - 6, y: top - 9, rotation: -0.38 } : { x: CX, y: top, rotation: 0 };
  // Cuerpo: cilindro de zinc con aros, la franja del elemento y oxido.
  ctx.beginPath();
  ctx.moveTo(x0, top);
  ctx.lineTo(x0, bottom);
  ctx.quadraticCurveTo(CX, bottom + 8, x1, bottom);
  ctx.lineTo(x1, top);
  ctx.closePath();
  fillStroke(ctx, cylinderFill(ctx, x0, x1, ZINC), ZINC.line, 3);
  ctx.strokeStyle = ZINC.seam;
  ctx.lineWidth = 2;
  for (const y of [top + 9, bottom - 10]) {
    ctx.beginPath();
    ctx.moveTo(x0 + 1, y);
    ctx.quadraticCurveTo(CX, y + 5, x1 - 1, y);
    ctx.stroke();
  }
  band(ctx, x0, x1, top + 13, 11, element);
  rustSpot(ctx, x1 - 11, bottom - 18, 6, 2);
  metalShine(ctx, x0 + 9, top + 30, 3, 10, ZINC);
  // Boca de la lata.
  ctx.beginPath();
  ctx.ellipse(CX, top, 30, 8, 0, 0, Math.PI * 2);
  fillStroke(ctx, '#1b1f1b', ZINC.line, 2.6);
  if (armed) {
    glow(ctx, CX + 4, top - 2, 34, element);
    bulge(ctx, CX + 2, top + 2, 20, 11, element);
  }
  roundLid(ctx, lid.x, lid.y, 31, 8, lid.rotation, ZINC);
  if (element === 'ice') snow(ctx, lid.x, lid.y - 2, 27, lid.rotation);
  fuse(ctx, armed ? { x: CX + 12, y: top - 6 } : { x: CX + 2, y: top - 3 }, armed, element);
}

// ---------------------------------------------------------------------------
// b) Tuberia: una bola de hierro remachada, con su codo y su tapon

function paintPipesMine(ctx: Ctx, armed: boolean, element: MineElement): void {
  const cy = 80;
  const r = 28;
  // Codo que sale de la tierra por la izquierda y entra en la bola.
  ctx.lineCap = 'butt';
  for (const [color, width] of [
    [IRON.line, 15],
    [IRON.fill[1], 10],
    [IRON.fill[0], 3],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(CX - 40, FOOT - 2);
    ctx.lineTo(CX - 40, cy + 8);
    ctx.quadraticCurveTo(CX - 40, cy, CX - 30, cy);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  // Bola con la luz arriba a la izquierda.
  const g = ctx.createRadialGradient(CX - r * 0.4, cy - r * 0.45, 2, CX, cy, r * 1.08);
  g.addColorStop(0, IRON.fill[0]);
  g.addColorStop(0.5, IRON.fill[1]);
  g.addColorStop(1, IRON.fill[2]);
  ctx.beginPath();
  ctx.arc(CX, cy, r, 0, Math.PI * 2);
  fillStroke(ctx, g, IRON.line, 3);
  rustSpot(ctx, CX + 12, cy + 12, 7, 3);
  rustSpot(ctx, CX - 14, cy - 12, 4, 6);
  // Costura del ecuador con remaches y la franja del elemento.
  band(ctx, CX - r + 1, CX + r - 1, cy - 3, 8, element, 6);
  for (const dx of [-18, -6, 6, 18]) rivet(ctx, CX + dx, cy + 7 + Math.cos(dx / 18) * 1.5, 2.1, IRON);
  ellipse(ctx, CX - 11, cy - 15, 7, 4, IRON.shine, -0.6);
  // Cuello y tapon.
  const neckTop = cy - r - 2;
  ctx.beginPath();
  ctx.moveTo(CX - 8, cy - r + 6);
  ctx.lineTo(CX - 8, neckTop);
  ctx.lineTo(CX + 8, neckTop);
  ctx.lineTo(CX + 8, cy - r + 6);
  ctx.closePath();
  fillStroke(ctx, cylinderFill(ctx, CX - 8, CX + 8, IRON), IRON.line, 2.4);
  const cap = armed ? { x: CX - 4, y: neckTop - 9, rotation: -0.42 } : { x: CX, y: neckTop - 1, rotation: 0 };
  if (armed) {
    glow(ctx, CX + 2, neckTop - 2, 30, element);
    bulge(ctx, CX, neckTop + 2, 9, 9, element);
  }
  ctx.save();
  ctx.translate(cap.x, cap.y);
  ctx.rotate(cap.rotation);
  // Tapon hexagonal visto de lado.
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.lineTo(-10, -9);
  ctx.lineTo(10, -9);
  ctx.lineTo(12, 0);
  ctx.closePath();
  fillStroke(ctx, flatFill(ctx, -12, -9, 12, 0, IRON), IRON.line, 2.4);
  ctx.strokeStyle = IRON.seam;
  ctx.lineWidth = 1.6;
  for (const x of [-4, 4]) {
    ctx.beginPath();
    ctx.moveTo(x, -8);
    ctx.lineTo(x, -1);
    ctx.stroke();
  }
  ctx.restore();
  if (element === 'ice') snow(ctx, cap.x, cap.y - 8, 12, cap.rotation);
  fuse(ctx, armed ? { x: CX + 6, y: neckTop - 6 } : { x: CX + 1, y: neckTop - 9 }, armed, element);
}

// ---------------------------------------------------------------------------
// c) Carcasa: una cajita de esmalte con la tapa de bisagra

function paintCasingMine(ctx: Ctx, armed: boolean, element: MineElement): void {
  const x0 = CX - 28;
  const x1 = CX + 22;
  const top = 64;
  const bottom = FOOT - 4;
  const depth = { x: 10, y: -8 };
  // Costado.
  ctx.beginPath();
  ctx.moveTo(x1, top);
  ctx.lineTo(x1 + depth.x, top + depth.y);
  ctx.lineTo(x1 + depth.x, bottom + depth.y);
  ctx.lineTo(x1, bottom);
  ctx.closePath();
  fillStroke(ctx, ENAMEL.fill[2], ENAMEL.line, 2.6);
  // Cara de arriba, abierta: el hueco.
  ctx.beginPath();
  ctx.moveTo(x0, top);
  ctx.lineTo(x0 + depth.x, top + depth.y);
  ctx.lineTo(x1 + depth.x, top + depth.y);
  ctx.lineTo(x1, top);
  ctx.closePath();
  fillStroke(ctx, '#1b1f1b', ENAMEL.line, 2.6);
  if (armed) {
    glow(ctx, CX, top - 6, 36, element);
    bulge(ctx, CX + 1, top - 1, 21, 10, element);
  }
  // Cara de delante con la franja, los tornillos y un desconchon.
  ctx.beginPath();
  ctx.moveTo(x0, top);
  ctx.lineTo(x1, top);
  ctx.lineTo(x1, bottom);
  ctx.lineTo(x0, bottom);
  ctx.closePath();
  fillStroke(ctx, flatFill(ctx, x0, top, x1, bottom, ENAMEL), ENAMEL.line, 3);
  band(ctx, x0, x1, top + 12, 10, element, 0);
  for (const [x, y] of [
    [x0 + 6, top + 6],
    [x1 - 6, top + 6],
  ] as const) {
    rivet(ctx, x, y, 2.2, STEEL);
  }
  ctx.beginPath();
  ctx.ellipse(x0 + 12, bottom - 12, 5, 3.4, 0.3, 0, Math.PI * 2);
  ctx.fillStyle = STEEL.fill[1];
  ctx.fill();
  ctx.strokeStyle = ENAMEL.seam;
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x1 - 22, bottom - 12 - i * 6);
    ctx.lineTo(x1 - 8, bottom - 12 - i * 6);
    ctx.stroke();
  }
  metalShine(ctx, x0 + 10, top + 4, 7, 2.5, ENAMEL);
  // Tapa de bisagra (atras): cerrada, plana; en cuenta atras, levantada por la planta.
  const hinge = { x: x0 + depth.x, y: top + depth.y };
  ctx.save();
  ctx.translate(hinge.x, hinge.y);
  ctx.rotate(armed ? -0.62 : 0);
  ctx.beginPath();
  if (armed) {
    ctx.moveTo(0, 0);
    ctx.lineTo(x1 - x0, 0);
    ctx.lineTo(x1 - x0 - depth.x, -depth.y);
    ctx.lineTo(-depth.x, -depth.y);
  } else {
    ctx.moveTo(-depth.x, -depth.y);
    ctx.lineTo(0, 0);
    ctx.lineTo(x1 - x0, 0);
    ctx.lineTo(x1 - x0 - depth.x, -depth.y);
  }
  ctx.closePath();
  fillStroke(ctx, flatFill(ctx, 0, 0, x1 - x0, -depth.y, ENAMEL), ENAMEL.line, 2.6);
  if (element === 'ice') snow(ctx, (x1 - x0 - depth.x) / 2, -depth.y / 2 - 1, (x1 - x0) / 2 - 2);
  ctx.restore();
  // Pestillo de delante: cerrado o saltado.
  const latch = { x: CX - 3, y: top };
  ctx.beginPath();
  ctx.moveTo(latch.x - 4, latch.y - (armed ? 2 : 4));
  ctx.lineTo(latch.x + 4, latch.y - (armed ? 2 : 4));
  ctx.lineTo(latch.x + 4, latch.y + 6);
  ctx.lineTo(latch.x - 4, latch.y + 6);
  ctx.closePath();
  fillStroke(ctx, STEEL.fill[0], STEEL.line, 1.6);
  fuse(ctx, armed ? { x: CX + 10, y: top - 12 } : { x: CX + 8, y: top + depth.y - 2 }, armed, element);
}

/** Pinta la mina del injerto `id`, dormida o en cuenta atras, del elemento `element`, en las medidas de `MINE_SIZE`. */
export function paintGraftMine(ctx: Ctx, id: GraftId, armed: boolean, element: MineElement): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  moundBack(ctx);
  if (id === 'can') paintCanMine(ctx, armed, element);
  else if (id === 'pipes') paintPipesMine(ctx, armed, element);
  else paintCasingMine(ctx, armed, element);
  moundLip(ctx);
}
