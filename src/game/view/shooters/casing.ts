/**
 * Injerto "Carcasa" (T-071, IJ-01 c): la caja vaciada de un aparato viejo, de esmalte gastado, reventada por la planta.
 * Por el costado le salen conductos ondulados, uno por canon, con un capullo en la punta; al fusionarse le sale otro.
 * Sin cara (IJ-02).
 *
 * En la historia lo que lleva chip es del enemigo (seccion 6 de la task): la caja tiene que verse vaciada y tomada por la
 * planta, no encendida. Sin luces ni pantallas: el hueco es un desgarron con los agujeros vacios de los tornillos que
 * sujetaban la placa, y por arriba las hojas han reventado la tapa.
 */
import type { Ctx } from '../canvasKit';
import type { Barrel, Point, ShooterCannons, ShooterDesign, ShooterVariant } from './design';
import {
  ENAMEL,
  SHOOTER_COLORS,
  STEEL,
  ZINC,
  barkCoat,
  fillStroke,
  flatFill,
  greenLeaf,
  metalShine,
  paintBud,
  paintTear,
  rivetHole,
  variantPaint,
  vine,
  vineLeaves,
} from './graftKit';
import { paintBaseLeaves, paintSprout } from './kit';

const SIZE = { width: 160, height: 180, footX: 66, footY: 174 } as const;

/** Lo que sube y se corre la cara de arriba y la del costado (la caja se ve de tres cuartos). */
const DEPTH = { x: 13, y: -10 } as const;

/** Caja: cara de delante de `x0` a `x1` y de `top` a `bottom`. */
function box(cannons: ShooterCannons) {
  const g = cannons - 1;
  return { x0: 18, x1: 100 + g * 3, top: 98 - g * 6, bottom: 166 };
}

/** Conductos: nacen en un ojal del costado y van rectos, en diagonal, hasta el capullo. */
const BARRELS: Record<ShooterCannons, readonly Barrel[]> = {
  1: [{ y: 84, mouthX: 148, h: 26, fromX: 108, fromY: 124 }],
  2: [
    { y: 68, mouthX: 145, h: 22, fromX: 110, fromY: 110 },
    { y: 108, mouthX: 150, h: 22, fromX: 112, fromY: 140 },
  ],
  3: [
    { y: 56, mouthX: 143, h: 20, fromX: 111, fromY: 100 },
    { y: 88, mouthX: 151, h: 20, fromX: 113, fromY: 122 },
    { y: 120, mouthX: 148, h: 20, fromX: 115, fromY: 144 },
  ],
};

const neckOf = (barrel: Barrel): Point => ({ x: barrel.mouthX - barrel.h * 0.85, y: barrel.y });

/** Ojal de cada conducto en el costado: destella al fusionarse. */
function marks(cannons: ShooterCannons) {
  return BARRELS[cannons].map((barrel) => ({ x: barrel.fromX, y: barrel.fromY, r: 6 }));
}

/** Medallita en la espalda: en la esquina de arriba a la izquierda de la caja. */
function medal(cannons: ShooterCannons) {
  const b = box(cannons);
  return { x: b.x0 + 4, y: b.top + 2 };
}

/** Camino de la cara de delante: un rectangulo de esquinas redondas. */
function frontPath(ctx: Ctx, cannons: ShooterCannons): void {
  const { x0, x1, top, bottom } = box(cannons);
  const r = 9;
  ctx.beginPath();
  ctx.moveTo(x0 + r, top);
  ctx.lineTo(x1 - r, top);
  ctx.quadraticCurveTo(x1, top, x1, top + r);
  ctx.lineTo(x1, bottom - r);
  ctx.quadraticCurveTo(x1, bottom, x1 - r, bottom);
  ctx.lineTo(x0 + r, bottom);
  ctx.quadraticCurveTo(x0, bottom, x0, bottom - r);
  ctx.lineTo(x0, top + r);
  ctx.quadraticCurveTo(x0, top, x0 + r, top);
  ctx.closePath();
}

/** Cara del costado (la derecha, mas oscura) y de arriba, reventada por la planta. */
function paintSides(ctx: Ctx, cannons: ShooterCannons): void {
  const { x0, x1, top, bottom } = box(cannons);
  // Costado.
  ctx.beginPath();
  ctx.moveTo(x1 - 6, top + 2);
  ctx.lineTo(x1 + DEPTH.x - 2, top + DEPTH.y + 4);
  ctx.quadraticCurveTo(x1 + DEPTH.x + 1, top + DEPTH.y + 5, x1 + DEPTH.x + 1, top + DEPTH.y + 12);
  ctx.lineTo(x1 + DEPTH.x + 1, bottom + DEPTH.y - 4);
  ctx.quadraticCurveTo(x1 + DEPTH.x + 1, bottom + DEPTH.y + 2, x1 + DEPTH.x - 4, bottom + DEPTH.y + 4);
  ctx.lineTo(x1 - 6, bottom);
  ctx.closePath();
  const side = ctx.createLinearGradient(x1, 0, x1 + DEPTH.x, 0);
  side.addColorStop(0, ENAMEL.fill[1]);
  side.addColorStop(1, ENAMEL.fill[2]);
  fillStroke(ctx, side, ENAMEL.line, 3);
  // Rejilla de ventilacion del costado.
  ctx.strokeStyle = ENAMEL.seam;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const y = bottom - 14 - i * 6;
    ctx.beginPath();
    ctx.moveTo(x1 + 3, y);
    ctx.lineTo(x1 + DEPTH.x - 3, y + DEPTH.y * 0.6);
    ctx.stroke();
  }
  // Cara de arriba, con un agujero reventado.
  ctx.beginPath();
  ctx.moveTo(x0 + 6, top + 1);
  ctx.lineTo(x0 + 6 + DEPTH.x, top + DEPTH.y);
  ctx.lineTo(x1 + DEPTH.x - 4, top + DEPTH.y);
  ctx.lineTo(x1 - 4, top + 1);
  ctx.closePath();
  fillStroke(ctx, flatFill(ctx, x0, top + DEPTH.y, x1, top, ENAMEL), ENAMEL.line, 3);
  ctx.beginPath();
  ctx.ellipse((x0 + x1) / 2 + DEPTH.x * 0.45, top + DEPTH.y * 0.45, (x1 - x0) * 0.3, 4.2, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#1b1f1b';
  ctx.fill();
}

/** La planta que asoma por el agujero de arriba: hojas verdes y el brote de la variante. */
function paintCrown(ctx: Ctx, cannons: ShooterCannons, variant: ShooterVariant, front: boolean): void {
  const { x0, x1, top } = box(cannons);
  const at = { x: (x0 + x1) / 2 + DEPTH.x * 0.45, y: top + DEPTH.y * 0.45 };
  if (!front) {
    greenLeaf(ctx, at.x - 6, at.y, 32 + cannons * 2, 13, -2.45);
    greenLeaf(ctx, at.x + 6, at.y, 30 + cannons * 2, 12, -0.6);
    if (cannons >= 2) greenLeaf(ctx, at.x, at.y, 26, 10, -1.3);
    return;
  }
  const colors = SHOOTER_COLORS[variant];
  const angles = cannons >= 2 ? [-2.15, -1.6, -1.05] : [-1.95, -1.2];
  paintSprout(ctx, at.x, at.y, angles, 24 + cannons * 2.5, colors, cannons === 3);
}

/** Un conducto ondulado del ojal al cuello, con su capullo en la boca. */
function paintDuct(ctx: Ctx, barrel: Barrel, variant: ShooterVariant): void {
  const neck = neckOf(barrel);
  const from = { x: barrel.fromX, y: barrel.fromY };
  const dx = neck.x - from.x;
  const dy = neck.y - from.y;
  const length = Math.hypot(dx, dy);
  const ux = dx / length;
  const uy = dy / length;
  const nx = -uy;
  const ny = ux;
  const w = barrel.h * 0.5;
  // Tubo con la luz arriba.
  ctx.beginPath();
  ctx.moveTo(from.x + nx * w * 0.5, from.y + ny * w * 0.5);
  ctx.lineTo(neck.x + nx * w * 0.5, neck.y + ny * w * 0.5);
  ctx.lineTo(neck.x - nx * w * 0.5, neck.y - ny * w * 0.5);
  ctx.lineTo(from.x - nx * w * 0.5, from.y - ny * w * 0.5);
  ctx.closePath();
  const g = ctx.createLinearGradient(from.x + nx * w * 0.5, from.y + ny * w * 0.5, from.x - nx * w * 0.5, from.y - ny * w * 0.5);
  g.addColorStop(0, ZINC.fill[2]);
  g.addColorStop(0.6, ZINC.fill[0]);
  g.addColorStop(1, ZINC.fill[1]);
  fillStroke(ctx, g, ZINC.line, 2.4);
  // Ondas del conducto.
  ctx.strokeStyle = ZINC.seam;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  for (let d = 5; d < length - 3; d += 4.5) {
    const cx = from.x + ux * d;
    const cy = from.y + uy * d;
    ctx.beginPath();
    ctx.moveTo(cx + nx * w * 0.48, cy + ny * w * 0.48);
    ctx.quadraticCurveTo(cx + ux * 1.6, cy + uy * 1.6, cx - nx * w * 0.48, cy - ny * w * 0.48);
    ctx.stroke();
  }
  paintBud(ctx, neck.x - 2, barrel.mouthX, barrel.y, barrel.h, SHOOTER_COLORS[variant]);
  // Abrazadera del cuello.
  ctx.beginPath();
  ctx.ellipse(neck.x, neck.y, barrel.h * 0.15, barrel.h * 0.32, 0, 0, Math.PI * 2);
  fillStroke(ctx, STEEL.fill[1], STEEL.line, 1.8);
}

/** Desconchones del esmalte: el acero oscuro asoma por los bordes. */
function paintChips(ctx: Ctx, cannons: ShooterCannons): void {
  const { x0, x1, top, bottom } = box(cannons);
  for (const [x, y, r, rot] of [
    [x1 - 8, top + 6, 4.5, 0.3],
    [x0 + 5, bottom - 14, 5, -0.4],
    [x1 - 22, bottom - 6, 3.4, 0.1],
    [x0 + 36, top + 4, 3, 0.6],
  ] as const) {
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.65, rot, 0, Math.PI * 2);
    ctx.fillStyle = STEEL.fill[1];
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

/** Franja pintada de la cara de delante, del color de la variante (IJ-03). */
function paintStripe(ctx: Ctx, cannons: ShooterCannons, variant: ShooterVariant): void {
  const { x0, x1, bottom } = box(cannons);
  const paint = variantPaint(variant);
  const y = bottom - 22;
  ctx.beginPath();
  ctx.moveTo(x0, y);
  ctx.lineTo(x1, y);
  ctx.lineTo(x1, y + 9);
  ctx.lineTo(x0, y + 9);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, y, 0, y + 9);
  g.addColorStop(0, paint.fill[0]);
  g.addColorStop(1, paint.fill[1]);
  fillStroke(ctx, g, paint.line, 1.6);
}

function paint(ctx: Ctx, cannons: ShooterCannons, variant: ShooterVariant): void {
  const b = box(cannons);

  paintBaseLeaves(ctx, (b.x0 + b.x1) / 2 + 6, b.bottom + 3, cannons, 1.1);
  BARRELS[cannons]
    .slice()
    .reverse()
    .forEach((barrel) => paintDuct(ctx, barrel, variant));
  paintCrown(ctx, cannons, variant, false);
  paintSides(ctx, cannons);
  // Ojales del costado, encima de los conductos.
  for (const mark of marks(cannons)) {
    ctx.beginPath();
    ctx.ellipse(mark.x, mark.y, 5, 7, 0.2, 0, Math.PI * 2);
    fillStroke(ctx, STEEL.fill[0], STEEL.line, 2);
  }

  // Cara de delante.
  frontPath(ctx, cannons);
  fillStroke(ctx, flatFill(ctx, b.x0, b.top, b.x1, b.bottom, ENAMEL), ENAMEL.line, 3.4);
  ctx.save();
  frontPath(ctx, cannons);
  ctx.clip();
  if (variant === 'shield') {
    barkCoat(ctx, (b.x0 + b.x1) / 2, b.bottom + 6, b.top + 20, () => (b.x1 - b.x0) / 2 + 8, SIZE);
  } else {
    // Rejilla de delante, abajo a la derecha.
    ctx.strokeStyle = ENAMEL.seam;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(b.x1 - 30, b.bottom - 32 - i * 7);
      ctx.lineTo(b.x1 - 10, b.bottom - 32 - i * 7);
      ctx.stroke();
    }
  }
  ctx.restore();
  if (variant === 'shield') {
    frontPath(ctx, cannons);
    ctx.strokeStyle = SHOOTER_COLORS.shield.outline;
    ctx.lineWidth = 3.4;
    ctx.stroke();
  } else {
    paintStripe(ctx, cannons, variant);
    paintChips(ctx, cannons);
  }
  metalShine(ctx, b.x0 + 14, b.top + 10, 8, 3.5, ENAMEL, -0.2);

  // El hueco de la placa: un desgarron con los agujeros vacios de sus tornillos, y la planta abultando.
  const hole = { x: b.x0 + 30, y: b.top + 28 + (cannons - 1) * 2, rx: 19 + cannons, ry: 14 };
  for (const [dx, dy] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ] as const) {
    rivetHole(ctx, hole.x + dx * (hole.rx + 7), hole.y + dy * (hole.ry + 3), 2.4);
  }
  paintTear(ctx, hole.x, hole.y, hole.rx, hole.ry, SHOOTER_COLORS[variant], ENAMEL, cannons + 3);
  greenLeaf(ctx, hole.x - hole.rx * 0.8, hole.y + 6, 18, 8, Math.PI + 0.6);
  greenLeaf(ctx, hole.x + hole.rx * 0.7, hole.y + 8, 15, 6.5, 0.5);

  // Enredadera que baja por la esquina de delante.
  const curl = vine(
    ctx,
    [
      { x: b.x0 + 46, y: b.top - 2 },
      { x: b.x0 + 58, y: b.top + 14 },
      { x: b.x1 - 6, y: b.top + 30 },
      { x: b.x1 - 2, y: b.bottom - 30 },
    ],
    2.6,
  );
  vineLeaves(ctx, curl, [
    [0.3, 1, 11],
    [0.65, -1, 12],
    ...(cannons >= 2 ? ([[0.9, 1, 10]] as const) : []),
  ]);

  paintCrown(ctx, cannons, variant, true);
  // Patas de goma.
  for (const x of [b.x0 + 10, b.x1 - 12]) {
    ctx.beginPath();
    ctx.ellipse(x, b.bottom + 3, 7, 3.5, 0, 0, Math.PI * 2);
    fillStroke(ctx, STEEL.fill[2], STEEL.line, 1.6);
  }
}

export const CASING_SHOOTER: ShooterDesign = {
  id: 'casing',
  size: SIZE,
  barrels: BARRELS,
  marks,
  medal,
  paint,
};
