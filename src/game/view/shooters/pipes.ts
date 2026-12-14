/**
 * Injerto "Tuberia" (T-071, IJ-01 b): codos de tubo de hierro oxidado que salen de un tubo tumbado en la tierra, abrazados
 * por una enredadera que asoma por las juntas. Cada canon es un tubo que sube y se dobla hacia los gusanos, como los de
 * un organo, del mas alto (atras) al mas bajo (delante); al fusionarse le sale otro. Sin cara (IJ-02).
 *
 * Riesgo de parecido (seccion 6 de la task): nunca un tubo recto y de pie con la planta saliendo por arriba. Aqui los
 * tubos son grises, acaban en un codo que mira a la derecha y la planta sale de lado, por la punta abierta del tubo
 * tumbado.
 */
import type { Ctx } from '../canvasKit';
import type { Barrel, ShooterCannons, ShooterDesign, ShooterVariant } from './design';
import {
  IRON,
  SHOOTER_COLORS,
  barkCoat,
  fillStroke,
  greenLeaf,
  lyingCylinderFill,
  paintBud,
  paintTear,
  rivet,
  rustSpot,
  variantPaint,
  vine,
  vineLeaves,
} from './graftKit';
import { paintBaseLeaves, paintSprout } from './kit';

const SIZE = { width: 160, height: 180, footX: 72, footY: 174 } as const;

/** Tubo tumbado: de `x0` a `x1`, con su eje en `y` y su radio. */
function main(cannons: ShooterCannons) {
  const g = cannons - 1;
  return { x0: 28, x1: 120 + g * 2, y: 155, r: 13 + g };
}

/** Grosor de los tubos que suben, y radio de su codo. */
const PIPE = 21;
const BEND = 10;

/** Tubos-canon: suben desde el tubo tumbado por `riserX`, se doblan en `y` y acaban en la boca. */
const BARRELS: Record<ShooterCannons, readonly Barrel[]> = {
  1: [{ y: 82, mouthX: 148, h: 26, fromX: 92 + BEND, fromY: 82 }],
  2: [
    { y: 66, mouthX: 145, h: 23, fromX: 76 + BEND, fromY: 66 },
    { y: 106, mouthX: 150, h: 23, fromX: 106 + BEND, fromY: 106 },
  ],
  3: [
    { y: 55, mouthX: 143, h: 20, fromX: 66 + BEND, fromY: 55 },
    { y: 87, mouthX: 151, h: 20, fromX: 89 + BEND, fromY: 87 },
    { y: 120, mouthX: 148, h: 20, fromX: 110 + BEND, fromY: 120 },
  ],
};

const riserX = (barrel: Barrel) => barrel.fromX - BEND;
/** Cuello: donde acaba el tubo, con su brida, y empieza el capullo. */
const neckX = (barrel: Barrel) => barrel.mouthX - barrel.h * 0.85;

/** Junta de cada tubo bajo el codo: por ella asoma la enredadera, y destella al fusionarse. */
function marks(cannons: ShooterCannons) {
  return BARRELS[cannons].map((barrel) => ({ x: riserX(barrel), y: barrel.y + BEND + 12, r: 6 }));
}

/** Medallita en la espalda: sobre la llave de paso de atras. */
function medal(cannons: ShooterCannons) {
  const m = main(cannons);
  return { x: m.x0 + 10, y: m.y - m.r - 38 };
}

/** Traza el eje de un tubo: sube, se dobla en un codo redondo y sigue recto hasta el cuello. */
function riserPath(ctx: Ctx, barrel: Barrel, baseY: number, dx = 0, dy = 0): void {
  const x = riserX(barrel) + dx;
  const y = barrel.y + dy;
  ctx.beginPath();
  ctx.moveTo(x, baseY + dy);
  ctx.lineTo(x, y + BEND);
  ctx.quadraticCurveTo(x, y, x + BEND, y);
  ctx.lineTo(neckX(barrel) + dx, y);
}

/** Un tubo-canon: contorno, metal, brillo arriba a la izquierda y sombra abajo a la derecha. */
function paintRiser(ctx: Ctx, barrel: Barrel, baseY: number, variant: ShooterVariant, index: number): void {
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'round';
  for (const [color, width, dx, dy] of [
    [IRON.line, PIPE + 5, 0, 0],
    [IRON.fill[1], PIPE, 0, 0],
    [IRON.fill[2], PIPE * 0.34, PIPE * 0.24, PIPE * 0.24],
    [IRON.fill[0], PIPE * 0.28, -PIPE * 0.2, -PIPE * 0.2],
  ] as const) {
    riserPath(ctx, barrel, baseY, dx, dy);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  const x = riserX(barrel);
  // Oxido en el tubo y en el codo.
  rustSpot(ctx, x + 1, baseY - (baseY - barrel.y) * 0.62, PIPE * 0.28, index + 4);
  rustSpot(ctx, x + BEND * 0.7, barrel.y - 1, PIPE * 0.22, index + 7);
  // Franja pintada del color de la variante (IJ-03), como las de las tuberias de verdad.
  const paint = variantPaint(variant);
  const bandY = Math.min(baseY - 16, barrel.y + BEND + 30);
  if (bandY > barrel.y + BEND + 22) {
    ctx.beginPath();
    ctx.moveTo(x - PIPE / 2 - 1, bandY - 5);
    ctx.lineTo(x + PIPE / 2 + 1, bandY - 4);
    ctx.lineTo(x + PIPE / 2 + 1, bandY + 5);
    ctx.lineTo(x - PIPE / 2 - 1, bandY + 4);
    ctx.closePath();
    const g = ctx.createLinearGradient(x - PIPE / 2, 0, x + PIPE / 2, 0);
    g.addColorStop(0, paint.fill[1]);
    g.addColorStop(0.35, paint.fill[0]);
    g.addColorStop(1, paint.fill[1]);
    fillStroke(ctx, g, paint.line, 1.4);
  }
  // Brida del cuello, con dos tornillos, y el capullo en la boca.
  paintBud(ctx, neckX(barrel) - 2, barrel.mouthX, barrel.y, barrel.h, SHOOTER_COLORS[variant]);
  const nx = neckX(barrel);
  flange(ctx, nx, barrel.y, PIPE * 0.62, true);
}

/** Brida (anillo ancho con tornillos) en (`x`, `y`): de pie (`upright`, corta un tubo tumbado) o tumbada. */
function flange(ctx: Ctx, x: number, y: number, half: number, upright: boolean): void {
  const w = 4.5;
  ctx.beginPath();
  if (upright) {
    ctx.moveTo(x - w, y - half - 2);
    ctx.lineTo(x + w, y - half - 2);
    ctx.lineTo(x + w, y + half + 2);
    ctx.lineTo(x - w, y + half + 2);
  } else {
    ctx.moveTo(x - half - 2, y - w);
    ctx.lineTo(x + half + 2, y - w);
    ctx.lineTo(x + half + 2, y + w);
    ctx.lineTo(x - half - 2, y + w);
  }
  ctx.closePath();
  const g = upright ? ctx.createLinearGradient(0, y - half, 0, y + half) : ctx.createLinearGradient(x - half, 0, x + half, 0);
  g.addColorStop(0, IRON.fill[0]);
  g.addColorStop(0.5, IRON.fill[1]);
  g.addColorStop(1, IRON.fill[2]);
  fillStroke(ctx, g, IRON.line, 2);
  const bolts = upright ? [{ x, y: y - half + 1 }, { x, y: y + half - 1 }] : [{ x: x - half + 1, y }, { x: x + half - 1, y }];
  for (const b of bolts) rivet(ctx, b.x, b.y, 2.1, IRON);
}

/** Tubo tumbado en la tierra: entra en el suelo por la derecha; por la punta de la izquierda, abierta, sale la planta. */
function paintMain(ctx: Ctx, cannons: ShooterCannons, variant: ShooterVariant): void {
  const m = main(cannons);
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(m.x0, m.y - m.r);
    ctx.lineTo(m.x1, m.y - m.r);
    ctx.lineTo(m.x1, m.y + m.r);
    ctx.lineTo(m.x0, m.y + m.r);
    ctx.closePath();
  };
  path();
  fillStroke(ctx, lyingCylinderFill(ctx, m.y - m.r, m.y + m.r, IRON), IRON.line, 3);
  ctx.save();
  path();
  ctx.clip();
  if (variant === 'shield') {
    barkCoat(ctx, (m.x0 + m.x1) / 2, m.y + m.r + 6, m.y - m.r - 6, () => (m.x1 - m.x0) / 2 + 6, SIZE);
  } else {
    rustSpot(ctx, m.x0 + 66, m.y + 3, 8, 2);
    rustSpot(ctx, m.x1 - 12, m.y - 2, 6, 5);
  }
  ctx.restore();
  // Desgarron del tubo: se ve el cuerpo de la planta.
  paintTear(ctx, m.x0 + 40, m.y, 14 + cannons, m.r * 0.72, SHOOTER_COLORS[variant], IRON, cannons + 1);
  greenLeaf(ctx, m.x0 + 52, m.y - 6, 15, 6.5, -0.9);
  // Boca abierta de la izquierda: el borde del tubo y la planta saliendo de lado.
  ctx.beginPath();
  ctx.ellipse(m.x0, m.y, 5, m.r + 1, 0, 0, Math.PI * 2);
  const rim = ctx.createLinearGradient(m.x0 - 5, 0, m.x0 + 5, 0);
  rim.addColorStop(0, IRON.fill[0]);
  rim.addColorStop(1, IRON.fill[2]);
  fillStroke(ctx, rim, IRON.line, 2.2);
  ctx.beginPath();
  ctx.ellipse(m.x0 - 0.5, m.y, 2.6, m.r - 3, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#1b1f1b';
  ctx.fill();
}

/** La planta que sale por la boca abierta del tubo tumbado: hojas verdes y el brote de la variante, de lado. */
function paintTuft(ctx: Ctx, cannons: ShooterCannons, variant: ShooterVariant): void {
  const m = main(cannons);
  greenLeaf(ctx, m.x0 - 1, m.y - 2, 18 + cannons * 2, 8, -2.0);
  greenLeaf(ctx, m.x0 - 1, m.y + 3, 17, 7.5, Math.PI - 0.35);
  const colors = SHOOTER_COLORS[variant];
  const angles = cannons >= 2 ? [-2.25, -1.8, -1.35] : [-2.15, -1.6];
  paintSprout(ctx, m.x0 + 1, m.y - 5, angles, 21 + cannons * 2.5, colors, cannons === 3);
}

/** Llave de paso de atras: un tubito con su volante, donde va prendida la medallita. */
function paintValve(ctx: Ctx, cannons: ShooterCannons): void {
  const m = main(cannons);
  const x = m.x0 + 10;
  const top = m.y - m.r - 26;
  ctx.beginPath();
  ctx.moveTo(x - 5, m.y - m.r + 2);
  ctx.lineTo(x - 5, top);
  ctx.lineTo(x + 5, top);
  ctx.lineTo(x + 5, m.y - m.r + 2);
  ctx.closePath();
  const g = ctx.createLinearGradient(x - 5, 0, x + 5, 0);
  g.addColorStop(0, IRON.fill[0]);
  g.addColorStop(1, IRON.fill[2]);
  fillStroke(ctx, g, IRON.line, 2.2);
  // Volante visto de canto, con sus radios.
  ctx.beginPath();
  ctx.ellipse(x, top - 2, 15, 5, 0, 0, Math.PI * 2);
  ctx.strokeStyle = IRON.line;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = IRON.fill[1];
  ctx.lineWidth = 3.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 14, top - 2);
  ctx.lineTo(x + 14, top - 2);
  ctx.strokeStyle = IRON.line;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  rivet(ctx, x, top - 2, 3.4, IRON);
}

/** Enredadera que trepa por el tubo de un canon, enroscada, con hojas que asoman por su junta. */
function paintClimber(ctx: Ctx, barrel: Barrel, baseY: number, cannons: ShooterCannons, index: number): void {
  const x = riserX(barrel);
  const top = barrel.y + BEND + 10;
  const turns = Math.max(1, Math.round((baseY - top) / 30));
  const points = [{ x: x - PIPE * 0.7, y: baseY + 4 }];
  for (let i = 1; i <= turns; i++) {
    const y = baseY - ((baseY - top) * i) / turns;
    points.push({ x: x + (i % 2 === 1 ? PIPE * 0.55 : -PIPE * 0.55), y });
  }
  const curve = vine(ctx, points, 2.6);
  vineLeaves(ctx, curve, [
    [0.35, index % 2 === 0 ? 1 : -1, 11],
    [0.98, -1, 12 + cannons],
  ]);
  // Hojas que asoman por la junta de debajo del codo.
  const mark = { x, y: barrel.y + BEND + 12 };
  greenLeaf(ctx, mark.x - PIPE / 2, mark.y, 13, 6, Math.PI + 0.4, 1.5);
  greenLeaf(ctx, mark.x + PIPE / 2, mark.y, 12, 5.5, -0.35, 1.5);
}

/** Junta (manguito) de un tubo de pie en `y`. */
function sleeve(ctx: Ctx, x: number, y: number): void {
  ctx.beginPath();
  ctx.moveTo(x - PIPE / 2 - 3, y - 5);
  ctx.lineTo(x + PIPE / 2 + 3, y - 5);
  ctx.lineTo(x + PIPE / 2 + 3, y + 5);
  ctx.lineTo(x - PIPE / 2 - 3, y + 5);
  ctx.closePath();
  const g = ctx.createLinearGradient(x - PIPE / 2, 0, x + PIPE / 2, 0);
  g.addColorStop(0, IRON.fill[1]);
  g.addColorStop(0.3, IRON.fill[0]);
  g.addColorStop(1, IRON.fill[2]);
  fillStroke(ctx, g, IRON.line, 2);
}

function paint(ctx: Ctx, cannons: ShooterCannons, variant: ShooterVariant): void {
  const m = main(cannons);
  const baseY = m.y - m.r + 4;
  paintBaseLeaves(ctx, (m.x0 + m.x1) / 2 + 4, m.y + m.r - 2, cannons, 1.15);
  // De atras adelante: el mas alto primero, que los de delante lo tapan.
  BARRELS[cannons].forEach((barrel, i) => paintRiser(ctx, barrel, baseY, variant, i));
  paintValve(ctx, cannons);
  paintMain(ctx, cannons, variant);
  for (const barrel of BARRELS[cannons]) {
    // Pie del tubo sobre el tumbado (la te) y la junta de debajo del codo.
    sleeve(ctx, riserX(barrel), m.y - m.r - 1);
    sleeve(ctx, riserX(barrel), barrel.y + BEND + 12);
  }
  BARRELS[cannons].forEach((barrel, i) => paintClimber(ctx, barrel, m.y - m.r, cannons, i));
  paintTuft(ctx, cannons, variant);
  // Monticulo de tierra donde el tubo entra en el suelo.
  ctx.beginPath();
  ctx.ellipse(m.x1 + 2, m.y + m.r - 3, 16, 10, 0, Math.PI, 0);
  ctx.closePath();
  const soil = ctx.createLinearGradient(0, m.y, 0, m.y + m.r);
  soil.addColorStop(0, '#9a6a42');
  soil.addColorStop(1, '#6e4628');
  fillStroke(ctx, soil, '#4a2e18', 2);
  greenLeaf(ctx, m.x1 + 8, m.y + 2, 13, 5.5, -1.1, 1.4);
}

export const PIPES_SHOOTER: ShooterDesign = {
  id: 'pipes',
  size: SIZE,
  barrels: BARRELS,
  marks,
  medal,
  paint,
};
