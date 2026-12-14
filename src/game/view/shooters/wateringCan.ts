/**
 * Injerto "Regadera" (T-071, IJ-01 a): una regadera vieja de zinc sentada en la tierra, con la planta dentro. Cada canon
 * es un cano que sale de la panza hacia los gusanos y termina en un capullo; al fusionarse le sale otro cano. Sin cara
 * (IJ-02): la planta asoma por la boca de llenar, trepa por el asa y saca una raicilla por un agujero de oxido.
 */
import type { Ctx } from '../canvasKit';
import type { Barrel, Point, ShooterCannons, ShooterDesign, ShooterVariant } from './design';
import {
  SHOOTER_COLORS,
  ZINC,
  barkCoat,
  cylinderFill,
  dent,
  fillStroke,
  greenLeaf,
  metalShine,
  paintBud,
  paintTear,
  rivet,
  rustSpot,
  variantPaint,
  vine,
  vineLeaves,
} from './graftKit';
import { paintBaseLeaves, paintSprout } from './kit';

const SIZE = { width: 160, height: 180, footX: 74, footY: 174 } as const;

/** Panza de la regadera: centro, medio ancho, suelo, hombro (donde empieza la cupula) y lo mas alto. */
function can(cannons: ShooterCannons) {
  const g = cannons - 1;
  const rw = 42 + g * 3;
  const bottom = 171;
  const shoulder = bottom - 56 - g * 5;
  return { x: 62, rw, bottom, shoulder, top: shoulder - 22 };
}

/** Canos: nacen dentro de la panza (se pintan detras), suben en diagonal y acaban en un capullo mirando a la derecha. */
const BARRELS: Record<ShooterCannons, readonly Barrel[]> = {
  1: [{ y: 80, mouthX: 148, h: 26, fromX: 96, fromY: 142 }],
  2: [
    { y: 64, mouthX: 145, h: 22, fromX: 94, fromY: 124 },
    { y: 104, mouthX: 150, h: 22, fromX: 100, fromY: 152 },
  ],
  3: [
    { y: 54, mouthX: 143, h: 20, fromX: 92, fromY: 114 },
    { y: 86, mouthX: 151, h: 20, fromX: 98, fromY: 136 },
    { y: 118, mouthX: 148, h: 20, fromX: 104, fromY: 157 },
  ],
};

/** Cuello de un cano: donde acaba el metal y empieza el capullo. */
const neckOf = (barrel: Barrel): Point => ({ x: barrel.mouthX - barrel.h * 0.85, y: barrel.y });

/** Por donde sale cada cano de la panza: un collar remachado que destella al fusionarse. */
function marks(cannons: ShooterCannons) {
  const c = can(cannons);
  return BARRELS[cannons].map((barrel) => {
    const neck = neckOf(barrel);
    // Punto del cano a la altura del borde de la panza.
    const t = Math.min(0.9, Math.max(0, (c.x + c.rw - 2 - barrel.fromX) / (neck.x - barrel.fromX)));
    return { x: barrel.fromX + (neck.x - barrel.fromX) * t, y: barrel.fromY + (neck.y - barrel.fromY) * t, r: 6 };
  });
}

/** Medallita en la espalda: arriba a la izquierda de la panza, donde nace el asa. */
function medal(cannons: ShooterCannons) {
  const c = can(cannons);
  return { x: c.x - c.rw * 0.68, y: c.shoulder + 2 };
}

/** Camino de la panza: lados casi rectos, esquinas de abajo redondas y una cupula baja arriba. */
function canPath(ctx: Ctx, cannons: ShooterCannons): void {
  const { x, rw, bottom, shoulder, top } = can(cannons);
  ctx.beginPath();
  ctx.moveTo(x, bottom);
  ctx.lineTo(x + rw - 7, bottom);
  ctx.quadraticCurveTo(x + rw, bottom, x + rw, bottom - 8);
  ctx.lineTo(x + rw - 2, shoulder);
  ctx.bezierCurveTo(x + rw - 3, shoulder - 14, x + rw * 0.5, top, x, top);
  ctx.bezierCurveTo(x - rw * 0.5, top, x - rw + 3, shoulder - 14, x - rw + 2, shoulder);
  ctx.lineTo(x - rw, bottom - 8);
  ctx.quadraticCurveTo(x - rw, bottom, x - rw + 7, bottom);
  ctx.closePath();
}

/** Un cano: tubo de zinc que se afila de la panza al cuello, con el aro del cuello y el capullo en la boca. */
function paintSpout(ctx: Ctx, barrel: Barrel, variant: ShooterVariant): void {
  const neck = neckOf(barrel);
  const from = { x: barrel.fromX, y: barrel.fromY };
  const dx = neck.x - from.x;
  const dy = neck.y - from.y;
  const length = Math.hypot(dx, dy);
  const nx = -dy / length;
  const ny = dx / length;
  const w0 = barrel.h * 0.62;
  const w1 = barrel.h * 0.44;
  ctx.beginPath();
  ctx.moveTo(from.x + nx * w0 * 0.5, from.y + ny * w0 * 0.5);
  ctx.lineTo(neck.x + nx * w1 * 0.5, neck.y + ny * w1 * 0.5);
  ctx.lineTo(neck.x - nx * w1 * 0.5, neck.y - ny * w1 * 0.5);
  ctx.lineTo(from.x - nx * w0 * 0.5, from.y - ny * w0 * 0.5);
  ctx.closePath();
  const g = ctx.createLinearGradient(from.x + nx * w0, from.y + ny * w0, from.x - nx * w0, from.y - ny * w0);
  g.addColorStop(0, ZINC.fill[2]);
  g.addColorStop(0.55, ZINC.fill[0]);
  g.addColorStop(1, ZINC.fill[1]);
  fillStroke(ctx, g, ZINC.line, 2.6);
  // Brillo a lo largo del cano.
  ctx.beginPath();
  ctx.moveTo(from.x - nx * w0 * 0.18 + dx * 0.15, from.y - ny * w0 * 0.18 + dy * 0.15);
  ctx.lineTo(neck.x - nx * w1 * 0.18 - dx * 0.08, neck.y - ny * w1 * 0.18 - dy * 0.08);
  ctx.strokeStyle = ZINC.shine;
  ctx.lineWidth = Math.max(1.6, barrel.h * 0.09);
  ctx.lineCap = 'round';
  ctx.stroke();
  // Una manchita de oxido en el cano.
  rustSpot(ctx, from.x + dx * 0.55, from.y + dy * 0.55, barrel.h * 0.14, barrel.y);

  paintBud(ctx, neck.x - 2, barrel.mouthX, barrel.y, barrel.h, SHOOTER_COLORS[variant]);
  // Aro del cuello: donde antes iba la alcachofa.
  ctx.beginPath();
  ctx.ellipse(neck.x, neck.y, barrel.h * 0.17, barrel.h * 0.34, 0, 0, Math.PI * 2);
  const ring = ctx.createLinearGradient(0, neck.y - barrel.h * 0.34, 0, neck.y + barrel.h * 0.34);
  ring.addColorStop(0, ZINC.fill[0]);
  ring.addColorStop(1, ZINC.fill[2]);
  fillStroke(ctx, ring, ZINC.line, 2);
}

/** Asa de arriba, de la espalda a la cupula, con la enredadera enroscada. */
function paintHandle(ctx: Ctx, cannons: ShooterCannons): void {
  const c = can(cannons);
  const start = { x: c.x - c.rw + 4, y: c.shoulder + 10 };
  const apex = { x: c.x - c.rw * 0.3, y: c.top - 26 };
  const end = { x: c.x + c.rw * 0.42, y: c.top + 6 };
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.bezierCurveTo(start.x - 10, start.y - 34, apex.x - 30, apex.y, apex.x, apex.y);
    ctx.bezierCurveTo(apex.x + 26, apex.y, end.x + 6, end.y - 20, end.x, end.y);
  };
  ctx.lineCap = 'round';
  path();
  ctx.strokeStyle = ZINC.line;
  ctx.lineWidth = 11;
  ctx.stroke();
  path();
  ctx.strokeStyle = ZINC.fill[1];
  ctx.lineWidth = 7;
  ctx.stroke();
  path();
  ctx.strokeStyle = ZINC.fill[0];
  ctx.lineWidth = 2.4;
  ctx.stroke();
  for (const p of [start, end]) rivet(ctx, p.x, p.y, 3.6, ZINC);

  // Enredadera enroscada al asa: va y viene por delante.
  const curl = vine(
    ctx,
    [
      { x: start.x + 4, y: start.y - 6 },
      { x: start.x - 7, y: start.y - 26 },
      { x: apex.x - 22, y: apex.y + 2 },
      { x: apex.x - 2, y: apex.y + 4 },
      { x: apex.x + 16, y: apex.y - 3 },
      { x: end.x - 2, y: end.y - 18 },
    ],
    3,
  );
  vineLeaves(ctx, curl, [
    [0.2, -1, 13],
    [0.5, -1, 15],
    [0.72, 1, 12],
    ...(cannons >= 2 ? ([[0.36, 1, 11]] as const) : []),
    ...(cannons >= 3 ? ([[0.9, -1, 12]] as const) : []),
  ]);
}

/** La planta que asoma por la boca de llenar: hojas verdes detras, el brote de la variante delante. */
function paintCrown(ctx: Ctx, cannons: ShooterCannons, variant: ShooterVariant, front: boolean): void {
  const c = can(cannons);
  const hole = { x: c.x - c.rw * 0.12, y: c.top + 3 };
  if (!front) {
    greenLeaf(ctx, hole.x - 4, hole.y, 36 + cannons * 2, 14, -2.35);
    greenLeaf(ctx, hole.x + 4, hole.y, 32 + cannons * 2, 13, -0.7);
    if (cannons >= 2) greenLeaf(ctx, hole.x - 2, hole.y, 30, 11, -1.75);
    return;
  }
  // Collar de la boca de llenar.
  ctx.beginPath();
  ctx.ellipse(hole.x, hole.y + 2, 15, 5.5, 0, 0, Math.PI * 2);
  const g = ctx.createLinearGradient(0, hole.y - 4, 0, hole.y + 8);
  g.addColorStop(0, ZINC.fill[0]);
  g.addColorStop(1, ZINC.fill[2]);
  fillStroke(ctx, g, ZINC.line, 2.2);
  ctx.beginPath();
  ctx.ellipse(hole.x, hole.y + 1, 10, 3, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#1f2a1c';
  ctx.fill();
  const colors = SHOOTER_COLORS[variant];
  const angles = cannons >= 2 ? [-2.2, -1.62, -1.05] : [-2.0, -1.2];
  paintSprout(ctx, hole.x, hole.y + 1, angles, 26 + cannons * 2.5, colors, cannons === 3);
}

/** Desgarron de la panza: se ve el cuerpo de la planta, del color de la variante, y le salen dos hojas. */
function paintWindow(ctx: Ctx, cannons: ShooterCannons, variant: ShooterVariant): void {
  const c = can(cannons);
  const at = { x: c.x - c.rw * 0.22, y: c.bottom - 20 };
  const rx = 17 + cannons * 1.5;
  paintTear(ctx, at.x, at.y, rx, 12, SHOOTER_COLORS[variant], ZINC, cannons);
  greenLeaf(ctx, at.x - rx * 0.7, at.y + 4, 18, 8, Math.PI + 0.5);
  greenLeaf(ctx, at.x + rx * 0.6, at.y - 6, 14, 6, -0.6);
}

/** Franja pintada de la panza, del color de la variante, desconchada (IJ-03). */
function paintBand(ctx: Ctx, cannons: ShooterCannons, variant: ShooterVariant): void {
  const c = can(cannons);
  const paint = variantPaint(variant);
  const y0 = c.shoulder + 5;
  const y1 = y0 + 12;
  ctx.beginPath();
  ctx.moveTo(c.x - c.rw - 2, y0 + 2);
  ctx.quadraticCurveTo(c.x, y0 + 7, c.x + c.rw + 2, y0 + 2);
  ctx.lineTo(c.x + c.rw + 2, y1 + 2);
  ctx.quadraticCurveTo(c.x, y1 + 7, c.x - c.rw - 2, y1 + 2);
  ctx.closePath();
  const g = ctx.createLinearGradient(c.x - c.rw, 0, c.x + c.rw, 0);
  g.addColorStop(0, paint.fill[1]);
  g.addColorStop(0.3, paint.fill[0]);
  g.addColorStop(1, paint.fill[1]);
  fillStroke(ctx, g, paint.line, 1.6);
  // Desconchones: el zinc asoma por la pintura.
  for (const [dx, dy, r] of [
    [-0.55, 0.35, 3.2],
    [0.18, 0.7, 2.4],
    [0.62, 0.4, 3.6],
  ] as const) {
    ctx.beginPath();
    ctx.ellipse(c.x + c.rw * dx, y0 + 2 + (y1 - y0) * dy + (dx === 0.18 ? 4 : 2), r, r * 0.7, 0.4, 0, Math.PI * 2);
    ctx.fillStyle = ZINC.fill[1];
    ctx.fill();
    ctx.strokeStyle = paint.line;
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }
}

function paint(ctx: Ctx, cannons: ShooterCannons, variant: ShooterVariant): void {
  const c = can(cannons);

  paintBaseLeaves(ctx, c.x + 6, c.bottom - 2, cannons, 1.05);
  BARRELS[cannons]
    .slice()
    .reverse()
    .forEach((barrel) => paintSpout(ctx, barrel, variant));
  paintCrown(ctx, cannons, variant, false);

  // Panza de zinc con la luz a la izquierda.
  canPath(ctx, cannons);
  fillStroke(ctx, cylinderFill(ctx, c.x - c.rw, c.x + c.rw, ZINC), ZINC.line, 3.4);
  ctx.save();
  canPath(ctx, cannons);
  ctx.clip();
  if (variant === 'shield') {
    // Escudo (T-024): la corteza de la planta ha forrado la regadera por fuera.
    barkCoat(ctx, c.x, c.bottom + 4, c.shoulder - 4, (y) => c.rw + 6 - Math.max(0, c.shoulder - y) * 0.3, SIZE);
  } else {
    // Costura de abajo y aros de la panza.
    ctx.strokeStyle = ZINC.seam;
    ctx.lineWidth = 2.4;
    for (const y of [c.bottom - 9, c.shoulder + 4]) {
      ctx.beginPath();
      ctx.moveTo(c.x - c.rw, y - 2);
      ctx.quadraticCurveTo(c.x, y + 5, c.x + c.rw, y - 2);
      ctx.stroke();
    }
    rustSpot(ctx, c.x + c.rw * 0.62, c.bottom - 16, 8, 1);
    rustSpot(ctx, c.x + c.rw * 0.15, c.top + 9, 5, 2);
    dent(ctx, c.x + c.rw * 0.3, c.bottom - 26, 7, ZINC, 0.2);
  }
  ctx.restore();
  if (variant !== 'shield') paintBand(ctx, cannons, variant);
  else {
    canPath(ctx, cannons);
    ctx.strokeStyle = SHOOTER_COLORS.shield.outline;
    ctx.lineWidth = 3.4;
    ctx.stroke();
  }
  // Remaches de la costura de atras.
  for (let i = 0; i < 3; i++) rivet(ctx, c.x - c.rw + 6, c.shoulder + 24 + i * 13, 2.4, ZINC);
  metalShine(ctx, c.x - c.rw * 0.5, c.shoulder - 4, 10, 4.5, ZINC, -0.5);
  metalShine(ctx, c.x - c.rw * 0.62, c.bottom - 30, 3.5, 11, ZINC);

  paintWindow(ctx, cannons, variant);
  paintCrown(ctx, cannons, variant, true);
  paintHandle(ctx, cannons);

  // Collares de los canos, sobre la panza.
  for (const mark of marks(cannons)) {
    ctx.beginPath();
    ctx.ellipse(mark.x, mark.y, 5.5, 7, 0.5, 0, Math.PI * 2);
    const g = ctx.createLinearGradient(mark.x - 6, mark.y - 6, mark.x + 6, mark.y + 6);
    g.addColorStop(0, ZINC.fill[0]);
    g.addColorStop(1, ZINC.fill[2]);
    fillStroke(ctx, g, ZINC.line, 2);
  }
}

export const WATERING_CAN_SHOOTER: ShooterDesign = {
  id: 'can',
  size: SIZE,
  barrels: BARRELS,
  marks,
  medal,
  paint,
};
