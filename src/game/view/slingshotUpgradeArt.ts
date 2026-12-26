/**
 * Lo que se ve de las mejoras del Tirachinas en la pieza (T-113, `SlingshotLook`): la horquilla gana refuerzos de latón de Ada y la liana de
 * Patty, vueltas y hojas, algo mas en cada paso (`FORK_STEPS`, `VINE_STEPS`).
 *
 * Sin Phaser. Son piezas sueltas que pone la rama en su caja (`slingshotDesigns.ts`, la del juego); las otras dos propuestas no las llevan.
 * Los brazos ceden al tirar de la liana, asi que lo que va en ellos se coloca sobre su curva (`armPoint`).
 */
import { upgradeStep, type Upgrades } from '../core/workshop';
import { smallFlower } from './canvasKit';
import { gearPath } from './characters/adaKit';
import { CROSSBOW_COLORS, GOLD, fillStroke, litFill, paintRivet, roundRectPath, sideFill, stepStyle, type Point, type Tone } from './crossbowKit';
import type { ShooterColors } from './shooters/kit';
import { FORK, paintLeaf, paintTendril, paintVineWrap, type Ctx, type SlingshotRig } from './slingshotKit';

/** Los pasos de la horquilla y de la liana, de 0 (sin mejorar) a 5. */
export interface SlingshotLook {
  readonly fork: number;
  readonly vine: number;
}

/** Recien hecho: el de las galerias y quien aun no lo mejoro. */
export const PLAIN_SLINGSHOT: SlingshotLook = { fork: 0, vine: 0 };

export function slingshotLook(upgrades: Upgrades): SlingshotLook {
  return { fork: upgradeStep(upgrades, 'fork'), vine: upgradeStep(upgrades, 'vine') };
}

/** La horquilla en cada paso: el aro del tronco, los de los brazos, las puntas forradas, la placa del cruce y, al final, todo dorado con su engranaje. */
export const FORK_STEPS = [
  { trunk: false, arms: false, caps: false, plate: false, gilded: false },
  { trunk: true, arms: false, caps: false, plate: false, gilded: false },
  { trunk: true, arms: true, caps: false, plate: false, gilded: false },
  { trunk: true, arms: true, caps: true, plate: false, gilded: false },
  { trunk: true, arms: true, caps: true, plate: true, gilded: false },
  { trunk: true, arms: true, caps: true, plate: true, gilded: true },
] as const;

/** La liana en cada paso: vueltas en cada agarre, lo que engorda, si va trenzada, hojas de mas, si trepa por los brazos y si florece. */
export const VINE_STEPS = [
  { near: 3, far: 2, trunk: 2, thick: 0, braided: false, leaves: 0, climbs: false, blooms: false },
  { near: 4, far: 3, trunk: 2, thick: 0.4, braided: false, leaves: 1, climbs: false, blooms: false },
  { near: 4, far: 3, trunk: 3, thick: 0.8, braided: false, leaves: 2, climbs: false, blooms: false },
  { near: 4, far: 4, trunk: 3, thick: 1.4, braided: true, leaves: 3, climbs: false, blooms: false },
  { near: 5, far: 4, trunk: 3, thick: 1.8, braided: true, leaves: 4, climbs: true, blooms: false },
  { near: 5, far: 5, trunk: 3, thick: 2.2, braided: true, leaves: 5, climbs: true, blooms: true },
] as const;

export const forkStep = (step: number) => stepStyle(FORK_STEPS, step);
export const vineStep = (step: number) => stepStyle(VINE_STEPS, step);

/** El latón de la horquilla: en el ultimo paso, dorado. */
const metal = (fork: number): Tone => (forkStep(fork).gilded ? GOLD : CROSSBOW_COLORS.brass);

/** Los tres puntos de la curva de un brazo de rama que acaba en `tip`: del cruce a la punta. */
export function armCurve(tip: Point, side: -1 | 1): readonly [Point, Point, Point] {
  return [{ x: FORK.crotch.x, y: FORK.crotch.y + 8 }, { x: tip.x + side * 5, y: FORK.crotch.y - 18 }, tip];
}

/** Un punto del brazo, `t` de 0 (cruce) a 1 (punta), con lo que gira ahi una pieza que lo abraza. */
function armPoint(tip: Point, side: -1 | 1, t: number): Point & { readonly angle: number } {
  const [a, b, c] = armCurve(tip, side);
  const u = 1 - t;
  const dx = 2 * u * (b.x - a.x) + 2 * t * (c.x - b.x);
  const dy = 2 * u * (b.y - a.y) + 2 * t * (c.y - b.y);
  return { x: u * u * a.x + 2 * u * t * b.x + t * t * c.x, y: u * u * a.y + 2 * u * t * b.y + t * t * c.y, angle: Math.atan2(dy, dx) + Math.PI / 2 };
}

/** Aro de latón de ancho `w` que abraza una pieza en (`x`, `y`), con su brillo y su remache. */
function paintBand(ctx: Ctx, x: number, y: number, w: number, h: number, angle: number, tone: Tone): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  roundRectPath(ctx, -w / 2, -h / 2, w, h, 2.6);
  fillStroke(ctx, sideFill(ctx, { x: -w / 2, y: 0 }, { x: w / 2, y: 0 }, tone), tone.line, 2.2);
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 3, -h * 0.18);
  ctx.lineTo(w / 2 - 5, -h * 0.18);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  paintRivet(ctx, 0, 0.6, 1.8);
  ctx.restore();
}

/** Lo de un brazo: el aro a media altura y la punta forrada, en lugar de la madera cortada. */
export function paintArmBrass(ctx: Ctx, tip: Point, side: -1 | 1, fork: number): void {
  const step = forkStep(fork);
  const tone = metal(fork);
  if (step.arms) {
    const at = armPoint(tip, side, 0.63);
    paintBand(ctx, at.x, at.y, 21, 8, at.angle, tone);
  }
  if (!step.caps) return;
  ctx.beginPath();
  ctx.moveTo(tip.x - 9.4, tip.y - 0.5);
  ctx.lineTo(tip.x - 9, tip.y + 6);
  ctx.quadraticCurveTo(tip.x, tip.y + 11, tip.x + 9, tip.y + 6);
  ctx.lineTo(tip.x + 9.4, tip.y - 0.5);
  ctx.closePath();
  fillStroke(ctx, sideFill(ctx, { x: tip.x - 9, y: 0 }, { x: tip.x + 9, y: 0 }, tone), tone.line, 2.2);
  ctx.beginPath();
  ctx.ellipse(tip.x, tip.y - 0.5, 9.4, 5.4, 0, 0, Math.PI * 2);
  fillStroke(ctx, litFill(ctx, tip.x, tip.y - 1, 10, tone), tone.line, 2.2);
}

/** Lo del tronco: el aro que lo sujeta a la caja y la placa del cruce, con su engranaje coral en el ultimo paso. */
export function paintTrunkBrass(ctx: Ctx, fork: number): void {
  const step = forkStep(fork);
  const tone = metal(fork);
  if (step.trunk) paintBand(ctx, 90.5, 130, 29, 8.5, 0, tone);
  if (!step.plate) return;
  const { x, y } = { x: FORK.crotch.x, y: FORK.crotch.y - 1 };
  ctx.beginPath();
  ctx.moveTo(x - 17, y - 9);
  ctx.quadraticCurveTo(x, y - 1, x + 17, y - 9);
  ctx.lineTo(x + 14, y + 3);
  ctx.quadraticCurveTo(x + 9, y + 9, x + 7, y + 11);
  ctx.lineTo(x - 8, y + 11);
  ctx.quadraticCurveTo(x - 10, y + 8, x - 14, y + 3);
  ctx.closePath();
  fillStroke(ctx, litFill(ctx, x - 3, y - 2, 20, tone), tone.line, 2.4);
  for (const [dx, dy] of [[-12, -3], [12, -3]] as const) paintRivet(ctx, x + dx, y + dy, 1.9);
  if (!step.gilded) {
    paintRivet(ctx, x, y + 5, 2.2);
    return;
  }
  gearPath(ctx, x - 0.5, y + 3.5, 5.4, 7, 2.2, 0.3);
  fillStroke(ctx, CROSSBOW_COLORS.fletch.fill[1], CROSSBOW_COLORS.fletch.line, 1.5);
  paintRivet(ctx, x - 0.5, y + 3.5, 2);
}

/** Las hojas que va ganando la liana, en el orden en que salen, desde la punta de su brazo (`near`, `far`) o fijas en el tronco. */
const LEAVES = [
  { on: 'near', x: -8, y: 24, angle: Math.PI + 0.15, length: 17 },
  { on: 'far', x: 8, y: 27, angle: 0.18, length: 18 },
  { on: 'trunk', x: 80, y: 120, angle: Math.PI + 0.35, length: 18 },
  { on: 'near', x: -7, y: 9, angle: Math.PI + 0.95, length: 15 },
  { on: 'far', x: -8, y: 20, angle: Math.PI + 0.5, length: 15 },
] as const;

/** La liana agarrada a la rama: sus vueltas en las puntas y en el tronco, lo que trepa por los brazos, sus hojas, el zarcillo y las flores. */
export function paintVineGrips(ctx: Ctx, rig: SlingshotRig, colors: ShooterColors, vine: number): void {
  const step = vineStep(vine);
  const from = { near: rig.near, far: rig.far, trunk: { x: 0, y: 0 } };
  for (const leaf of LEAVES.slice(0, step.leaves)) paintLeaf(ctx, from[leaf.on].x + leaf.x, from[leaf.on].y + leaf.y, leaf.length, leaf.angle, colors);
  if (step.climbs) {
    for (const [tip, side] of [[rig.near, -1], [rig.far, 1]] as const) {
      const at = armPoint(tip, side, 0.4);
      paintVineWrap(ctx, at.x, at.y, 21, at.angle, 2, colors);
    }
  }
  // Las vueltas de mas bajan por el brazo: la punta queda libre.
  paintVineWrap(ctx, rig.near.x - 1.5, rig.near.y + 15 + (step.near - VINE_STEPS[0].near) * 2, 18, 0.05, step.near, colors);
  paintVineWrap(ctx, rig.far.x + 1.5, rig.far.y + 15 + (step.far - VINE_STEPS[0].far) * 2, 18, 0.05, step.far, colors);
  paintVineWrap(ctx, 90, 119, 26, -0.1, step.trunk, colors);
  paintTendril(ctx, 100, 121, 22, 1, colors);
  if (!step.blooms) return;
  for (const [x, y, r] of [[rig.near.x - 10, rig.near.y + 17, 6], [rig.far.x + 10, rig.far.y + 14, 6.5], [104, 118, 5]] as const) {
    smallFlower(ctx, x, y, r + 1.2, colors.outline, colors.outline);
    smallFlower(ctx, x, y, r, '#fffdf0', '#ffc62e');
  }
}
