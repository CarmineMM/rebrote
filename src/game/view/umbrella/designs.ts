/**
 * Las tres propuestas del paraguas de Ada (T-119, PG-10): la copa con sus varillas sanas y rotas, y si lleva palo.
 *
 * Sin Phaser. Las usan la galeria (`/proposals/paraguas.html`), los tests y las texturas del juego. La del juego, en `UMBRELLA_DESIGN`.
 */
import { UMBRELLA } from '../../config/balance';
import { BRASS, BRASS_LINE, circle, ellipse, fillStroke } from '../crossbowKit';
import { CORAL, TIN, UNDERSIDE, paintBrokenRod, paintGlint, paintPatch, paintRod, paintTinRivet, paintTip, ribStands, tinFill, type Ctx, type Point } from './kit';

export type UmbrellaDesign = 'dome' | 'fan' | 'hat';
export const UMBRELLA_DESIGNS: readonly UmbrellaDesign[] = ['dome', 'fan', 'hat'];

/** La que usa el juego: la a), el paraguas de chapa (PG-10, Carmine, 30 dic 2026). */
export const UMBRELLA_DESIGN: UmbrellaDesign = 'dome';

export interface UmbrellaShape {
  /** Pinta la copa con `left` varillas sanas, con el origen en el centro de su borde. */
  readonly canopy: (ctx: Ctx, left: number) => void;
  /** Con palo clavado en el suelo por detras; sin el, va puesta en la cabeza. */
  readonly pole: boolean;
  /** Tamano de la copa: ninguna pasa del ancho de su casilla. */
  readonly size: number;
  /** Lo que baja la copa sobre la cabeza de lo que cubre: cuanto mas baja, menos tapa a la planta del carril de detras. */
  readonly sink: number;
  /** Inclinada hacia atras (radianes): libra la boca del canon de arriba. */
  readonly tilt: number;
}

const RIBS = Array.from({ length: UMBRELLA.ribs }, (_, i) => i);

// --- a) De chapa, abombado

const DOME = { top: { x: 0, y: -42 }, rim: [-86, -56, -20, 20, 56, 86], drop: [-3, 8, 13, 13, 8, -3] } as const;
const rimPoint = (i: number): Point => ({ x: DOME.rim[i], y: DOME.drop[i] });
const seamBend = (i: number): Point => ({ x: DOME.rim[i] * 0.86, y: -36 + Math.abs(i - 2.5) * 1.6 });

function gorePath(ctx: Ctx, i: number): void {
  const a = rimPoint(i);
  const b = rimPoint(i + 1);
  const [bendA, bendB] = [seamBend(i), seamBend(i + 1)];
  ctx.beginPath();
  ctx.moveTo(DOME.top.x, DOME.top.y);
  ctx.quadraticCurveTo(bendA.x, bendA.y, a.x, a.y);
  ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - 9, b.x, b.y);
  ctx.quadraticCurveTo(bendB.x, bendB.y, DOME.top.x, DOME.top.y);
  ctx.closePath();
}

function paintDome(ctx: Ctx, left: number): void {
  // Lo de dentro, que se ve por los huecos: solo mientras quede algo que lo sujete.
  if (left > 0) {
    const standing = RIBS.filter((i) => ribStands(i, left));
    const [from, to] = [DOME.rim[standing[0]], DOME.rim[standing[standing.length - 1] + 1]];
    ctx.beginPath();
    ctx.ellipse((from + to) / 2, -4, (to - from) / 2 + 3, 10, 0, 0, Math.PI * 2);
    const inside = ctx.createLinearGradient(0, -20, 0, 8);
    inside.addColorStop(0, UNDERSIDE[1]);
    inside.addColorStop(1, UNDERSIDE[0]);
    fillStroke(ctx, inside, TIN.line, 2);
  }
  for (const i of RIBS) {
    if (ribStands(i, left)) continue;
    const tip = { x: (DOME.rim[i] + DOME.rim[i + 1]) / 2, y: (DOME.drop[i] + DOME.drop[i + 1]) / 2 };
    paintBrokenRod(ctx, { x: 0, y: -37 }, tip);
  }
  for (const i of RIBS) {
    if (!ribStands(i, left)) continue;
    gorePath(ctx, i);
    fillStroke(ctx, tinFill(ctx, { x: DOME.rim[i], y: -40 }, { x: DOME.rim[i + 1], y: 14 }, i / 4), TIN.line, 3);
    const mid = { x: (DOME.rim[i] + DOME.rim[i + 1]) / 2, y: (DOME.drop[i] + DOME.drop[i + 1]) / 2 - 5 };
    paintTinRivet(ctx, { x: mid.x * 0.94, y: mid.y - 7 });
    paintTinRivet(ctx, { x: mid.x * 0.62, y: -26 + Math.abs(i - 2) * 2 }, 2.2);
    paintTip(ctx, { x: mid.x, y: mid.y + 1 });
  }
  if (ribStands(1, left)) paintGlint(ctx, { x: -46, y: -15 }, { x: -22, y: -32 }, { x: -37, y: -28 });
  if (ribStands(3, left)) paintPatch(ctx, { x: 31, y: -10 }, 19, 0.3);
  // Remate: la bola de latón y un lazo coral.
  paintCap(ctx, DOME.top);
}

function paintCap(ctx: Ctx, at: Point): void {
  ctx.beginPath();
  ctx.moveTo(at.x - 13, at.y + 5);
  ctx.quadraticCurveTo(at.x, at.y - 9, at.x + 13, at.y + 5);
  ctx.quadraticCurveTo(at.x, at.y + 10, at.x - 13, at.y + 5);
  ctx.closePath();
  const g = ctx.createLinearGradient(at.x - 12, at.y - 6, at.x + 12, at.y + 8);
  BRASS.forEach((color, i) => g.addColorStop(i / 2, color));
  fillStroke(ctx, g, BRASS_LINE, 2.2);
  paintTip(ctx, { x: at.x, y: at.y - 7 }, 6);
}

// --- b) Abanico de cinco palas, como las aspas de un molinillo tumbado

const FAN = { hub: { x: 0, y: -22 }, tips: [-90, -50, 0, 50, 90], drop: [-2, 15, 20, 15, -2], width: [25, 31, 36, 31, 25] } as const;

function bladePath(ctx: Ctx, i: number): void {
  const { hub } = FAN;
  const tip = { x: FAN.tips[i], y: FAN.drop[i] };
  const length = Math.hypot(tip.x - hub.x, tip.y - hub.y) + 6;
  const w = FAN.width[i] / 2;
  ctx.translate(hub.x, hub.y);
  ctx.rotate(Math.atan2(tip.y - hub.y, tip.x - hub.x));
  ctx.beginPath();
  ctx.moveTo(6, -4);
  ctx.bezierCurveTo(length * 0.3, -w * 0.9, length * 0.62, -w * 1.25, length - 8, -w * 0.95);
  ctx.quadraticCurveTo(length + 5, 0, length - 8, w * 0.95);
  ctx.bezierCurveTo(length * 0.62, w * 1.25, length * 0.3, w * 0.9, 6, 4);
  ctx.closePath();
}

function paintFan(ctx: Ctx, left: number): void {
  for (const i of RIBS) if (!ribStands(i, left)) paintBrokenRod(ctx, FAN.hub, { x: FAN.tips[i], y: FAN.drop[i] });
  // Las de fuera, detras; la del centro, encima de todas.
  for (const i of [0, 4, 1, 3, 2]) {
    if (!ribStands(i, left)) continue;
    const length = Math.hypot(FAN.tips[i], FAN.drop[i] - FAN.hub.y);
    ctx.save();
    bladePath(ctx, i);
    fillStroke(ctx, tinFill(ctx, { x: 0, y: -16 }, { x: length, y: 16 }, i / 4), TIN.line, 3);
    paintRod(ctx, { x: 6, y: 0 }, { x: length - 12, y: 0 }, { x: length / 2, y: -2 }, 2.4);
    for (const x of [0.42, 0.72]) paintTinRivet(ctx, { x: length * x, y: 0 }, 3);
    ctx.restore();
  }
  paintGear(ctx, FAN.hub, 17);
}

/** El buje: una rueda dentada de latón vista un poco desde arriba, con su tuerca. */
function paintGear(ctx: Ctx, at: Point, r: number): void {
  const teeth = 10;
  ctx.beginPath();
  for (let i = 0; i < teeth * 4; i++) {
    const angle = (i / (teeth * 4)) * Math.PI * 2;
    const reach = i % 4 < 2 ? r : r * 0.8;
    ctx.lineTo(at.x + Math.cos(angle) * reach, at.y + Math.sin(angle) * reach * 0.72);
  }
  ctx.closePath();
  const g = ctx.createRadialGradient(at.x - 6, at.y - 6, 2, at.x, at.y, r);
  BRASS.forEach((color, i) => g.addColorStop(i / 2, color));
  fillStroke(ctx, g, BRASS_LINE, 2.4);
  ellipse(ctx, at.x, at.y, r * 0.42, r * 0.32, BRASS_LINE);
  circle(ctx, at.x - 1, at.y - 2, 4.2, CORAL);
}

// --- c) Sombrero: un casquete con ala de cinco lengüetas, puesto en la cabeza y sin palo

const HAT = { rim: [-70, -43, -15, 15, 43, 70], drop: [-6, 6, 11, 11, 6, -6] } as const;

function paintHat(ctx: Ctx, left: number): void {
  for (const i of RIBS) {
    const [a, b] = [
      { x: HAT.rim[i], y: HAT.drop[i] },
      { x: HAT.rim[i + 1], y: HAT.drop[i + 1] },
    ];
    const root = (p: Point): Point => ({ x: p.x * 0.52, y: -13 + p.y * 0.35 });
    if (!ribStands(i, left)) {
      paintBrokenRod(ctx, { x: (root(a).x + root(b).x) / 2, y: -12 }, { x: ((a.x + b.x) / 2) * 1.05, y: (a.y + b.y) / 2 });
      continue;
    }
    ctx.beginPath();
    ctx.moveTo(root(a).x, root(a).y);
    ctx.lineTo(a.x, a.y);
    ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + 7, b.x, b.y);
    ctx.lineTo(root(b).x, root(b).y);
    ctx.closePath();
    fillStroke(ctx, tinFill(ctx, { x: a.x, y: -16 }, { x: b.x, y: 14 }, i / 4), TIN.line, 3);
    paintTip(ctx, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + 1 }, 4);
  }
  // El casquete.
  ctx.beginPath();
  ctx.moveTo(-38, -13);
  ctx.bezierCurveTo(-38, -36, -22, -43, 0, -43);
  ctx.bezierCurveTo(22, -43, 38, -36, 38, -13);
  ctx.quadraticCurveTo(0, -3, -38, -13);
  ctx.closePath();
  fillStroke(ctx, tinFill(ctx, { x: -34, y: -41 }, { x: 34, y: -8 }, 0.25), TIN.line, 3);
  // Cinta coral con remaches.
  ctx.beginPath();
  ctx.moveTo(-38, -20);
  ctx.quadraticCurveTo(0, -10, 38, -20);
  ctx.lineTo(38, -13);
  ctx.quadraticCurveTo(0, -3, -38, -13);
  ctx.closePath();
  fillStroke(ctx, CORAL, '#6a1e10', 2);
  for (const x of [-20, 0, 20]) circle(ctx, x, -10.5 - Math.abs(x) * 0.09, 2, BRASS[0]);
  paintGlint(ctx, { x: -28, y: -25 }, { x: -12, y: -36 }, { x: -24, y: -34 });
  paintPatch(ctx, { x: 18, y: -28 }, 14, 0.3);
  paintCap(ctx, { x: 0, y: -43 });
}

export const UMBRELLA_SHAPES: Record<UmbrellaDesign, UmbrellaShape> = {
  dome: { canopy: paintDome, pole: true, size: 0.86, sink: 0, tilt: -0.09 },
  fan: { canopy: paintFan, pole: true, size: 0.82, sink: -2, tilt: -0.09 },
  hat: { canopy: paintHat, pole: false, size: 0.98, sink: 4, tilt: -0.12 },
};
