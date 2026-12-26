/**
 * Las tres monturas del Tirachinas que propone TI-05 (T-111): una rama clavada en una caja de herramientas, una horquilla de tubería de
 * latón sobre un trípode y dos llaves inglesas cruzadas.
 *
 * Sin Phaser. Cada una pinta su base (`base`), la horquilla entera (`fork`), otra vez su punta de delante (`near`, para que la liana
 * de detras le pase por detras) y donde se agarra la liana (`grips`), y dice donde le salen hojas sueltas (`leaves`), que se mueven solas. La
 * Con `look`, la rama ensena sus mejoras (T-113, `slingshotUpgradeArt.ts`); las otras dos, que no se eligieron, no. La
 * liana, la bolsa y la vaina son comunes y estan en `slingshotKit.ts`; el orden lo pone `paintSlingshot`.
 */
import { BRASS, BRASS_LINE, CROSSBOW_COLORS, circle, curveTube, fillStroke, litFill, paintLashing, paintNail, paintPlank, paintRivet, paintTuckedPencil, roundRectPath, sideFill, type Point, type Tone } from './crossbowKit';
import { STEEL, STEEL_LINE, gearPath } from './characters/adaKit';
import type { ShooterColors } from './shooters/kit';
import { FORK, GROUND, paintTendril, paintVineWrap, type Ctx, type SlingshotRig } from './slingshotKit';
import { armCurve, forkStep, paintArmBrass, paintTrunkBrass, paintVineGrips, type SlingshotLook } from './slingshotUpgradeArt';

/** a) rama en su caja de herramientas; b) tubería de latón sobre un trípode; c) dos llaves inglesas cruzadas. */
export type SlingshotDesign = 'branch' | 'pipe' | 'wrenches';
export const SLINGSHOT_DESIGNS: readonly SlingshotDesign[] = ['branch', 'pipe', 'wrenches'];

/** Una hoja suelta que se mueve sola: de donde sale, hacia donde y cuanto mide. `drift`, a que ritmo se adelanta a las demas. */
export interface LeafSpot extends Point {
  readonly angle: number;
  readonly length: number;
  readonly drift: number;
}

export interface SlingshotMount {
  readonly leaves: readonly LeafSpot[];
  /** La liana va trenzada (b) o sola. */
  readonly braided: boolean;
  base(ctx: Ctx, colors: ShooterColors): void;
  fork(ctx: Ctx, rig: SlingshotRig, look: SlingshotLook): void;
  near(ctx: Ctx, rig: SlingshotRig, look: SlingshotLook): void;
  grips(ctx: Ctx, rig: SlingshotRig, colors: ShooterColors, look: SlingshotLook): void;
}

// ---------------------------------------------------------------------------
// a) Rama: una horquilla de rama viva clavada en la caja de herramientas azul de Ada

/** Corteza de la rama: mas viva que las tablas de Ada. */
const BARK: Tone = { fill: ['#e6b27a', '#a8703c', '#6a3f1c'], line: '#3e220a' };
/** Madera cortada: la punta de cada brazo, con su anillo. */
const CUT: Tone = { fill: ['#fff3d2', '#f3d49c', '#d6a860'], line: '#3e220a' };

const TOOLBOX = { left: 38, right: 134, top: 134 } as const;

/** Un brazo de rama de la horquilla a `tip`, con su punta cortada y su veta, y los refuerzos del paso `fork` de su mejora. */
function paintBranchArm(ctx: Ctx, tip: Point, side: -1 | 1, fork: number): void {
  const { crotch } = FORK;
  const [foot, via] = armCurve(tip, side);
  curveTube(ctx, foot, via, tip, 21, 14);
  fillStroke(ctx, sideFill(ctx, { x: tip.x - 11, y: tip.y }, { x: tip.x + 11, y: tip.y + 4 }, BARK), BARK.line, 3);
  ctx.beginPath();
  ctx.moveTo(crotch.x + side * 4, crotch.y - 5);
  ctx.quadraticCurveTo(via.x - side * 1.5, via.y - 2, tip.x + side * 1.5, tip.y + 14);
  ctx.strokeStyle = CROSSBOW_COLORS.grain;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // Punta cortada; con la mejora, forrada de latón.
  paintArmBrass(ctx, tip, side, fork);
  if (forkStep(fork).caps) return;
  ctx.beginPath();
  ctx.ellipse(tip.x, tip.y, 8.2, 5, 0, 0, Math.PI * 2);
  fillStroke(ctx, litFill(ctx, tip.x, tip.y, 9, CUT), CUT.line, 2.4);
  ctx.beginPath();
  ctx.ellipse(tip.x, tip.y, 3.8, 2.2, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(122, 74, 30, 0.7)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

function paintToolbox(ctx: Ctx): void {
  const { left, right, top } = TOOLBOX;
  const denim = CROSSBOW_COLORS.denim;
  const wood = CROSSBOW_COLORS.wood;
  // Lo que asoma: el lapiz de Ada y el mango de un destornillador.
  paintTuckedPencil(ctx, { x: 122, y: top - 20 }, { x: 114, y: top + 10 });
  roundRectPath(ctx, 49, top - 15, 9, 22, 4);
  fillStroke(ctx, litFill(ctx, 52, top - 10, 12, CROSSBOW_COLORS.fletch), CROSSBOW_COLORS.fletch.line, 2);
  // Caja: el canto de madera arriba y el costado azul vaquero.
  roundRectPath(ctx, left - 3, top - 2, right - left + 6, 10, 3);
  fillStroke(ctx, sideFill(ctx, { x: 0, y: top - 2 }, { x: 0, y: top + 8 }, wood), wood.line, 2.6);
  roundRectPath(ctx, left, top + 6, right - left, GROUND - top - 6, 4);
  fillStroke(ctx, sideFill(ctx, { x: left, y: top }, { x: left + 34, y: GROUND + 22 }, denim), denim.line, 2.8);
  ctx.beginPath();
  ctx.moveTo(left + 5, top + 10);
  ctx.lineTo(right - 5, top + 10);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.stroke();
  // Engranaje coral y esquineras de latón.
  gearPath(ctx, 86, top + 24, 9.5, 8, 3.2, 0.2);
  fillStroke(ctx, CROSSBOW_COLORS.fletch.fill[1], CROSSBOW_COLORS.fletch.line, 1.8);
  circle(ctx, 86, top + 24, 3.8, denim.fill[1]);
  for (const x of [left, right - 11]) {
    roundRectPath(ctx, x, GROUND - 11, 11, 11, 2.4);
    fillStroke(ctx, litFill(ctx, x + 3, GROUND - 8, 9, CROSSBOW_COLORS.brass), BRASS_LINE, 1.8);
    paintNail(ctx, x + 5.5, GROUND - 5.5, 1.6);
  }
}

const branch: SlingshotMount = {
  braided: false,
  leaves: [
    { x: 131, y: 44, angle: -0.55, length: 25, drift: 0 },
    { x: 58, y: 56, angle: Math.PI + 0.7, length: 22, drift: 1.7 },
    { x: 105, y: 112, angle: -0.2, length: 20, drift: 3.1 },
  ],
  base(ctx) {
    paintToolbox(ctx);
  },
  fork(ctx, rig, { fork }) {
    const { crotch } = FORK;
    paintBranchArm(ctx, rig.far, 1, fork);
    paintBranchArm(ctx, rig.near, -1, fork);
    // Tronco: baja hasta dentro de la caja, con un nudo, y se ensancha arriba para tapar la junta de los dos brazos.
    const trunk = () => {
      ctx.beginPath();
      ctx.moveTo(77, 138);
      ctx.quadraticCurveTo(80, 122, 81, crotch.y + 2);
      ctx.quadraticCurveTo(crotch.x, crotch.y - 12, 109, crotch.y + 1);
      ctx.quadraticCurveTo(104, 122, 103, 138);
    };
    trunk();
    ctx.closePath();
    ctx.fillStyle = sideFill(ctx, { x: 77, y: 0 }, { x: 108, y: 6 }, BARK);
    ctx.fill();
    for (const [x0, x1] of [[77, 81], [103, 109]] as const) {
      ctx.beginPath();
      ctx.moveTo(x0, 138);
      ctx.quadraticCurveTo((x0 + x1) / 2 + (x0 < 90 ? 1 : -2.5), 122, x1, crotch.y + 1);
      ctx.strokeStyle = BARK.line;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(93, 112, 4, 5.4, 0.2, 0, Math.PI * 2);
    fillStroke(ctx, BARK.fill[2], 'rgba(62, 34, 10, 0.7)', 1.6);
    // Un taco de Ada que la sujeta a la caja.
    paintNail(ctx, 81, 131, 2);
    paintNail(ctx, 98, 131, 2);
    paintTrunkBrass(ctx, fork);
  },
  near(ctx, rig, { fork }) {
    paintBranchArm(ctx, rig.near, -1, fork);
  },
  grips(ctx, rig, colors, { vine }) {
    paintVineGrips(ctx, rig, colors, vine);
  },
};

// ---------------------------------------------------------------------------
// b) Tubería: codos de latón con sus bridas, sobre un trípode de tablas, y la liana trenzada

/** Tubo de latón por `points`, con los codos redondos. */
function paintPipe(ctx: Ctx, points: readonly Point[], width: number): void {
  const trace = (dx = 0, dy = 0) => {
    ctx.beginPath();
    points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x + dx, p.y + dy) : ctx.lineTo(p.x + dx, p.y + dy)));
  };
  ctx.lineJoin = 'round';
  ctx.lineCap = 'butt';
  trace();
  ctx.strokeStyle = BRASS_LINE;
  ctx.lineWidth = width + 5.4;
  ctx.stroke();
  ctx.strokeStyle = BRASS[2];
  ctx.lineWidth = width;
  ctx.stroke();
  trace(-width * 0.12, 0);
  ctx.strokeStyle = BRASS[1];
  ctx.lineWidth = width * 0.7;
  ctx.stroke();
  trace(-width * 0.2, 0);
  ctx.strokeStyle = 'rgba(255, 250, 222, 0.85)';
  ctx.lineWidth = width * 0.2;
  ctx.stroke();
}

/** Brida: el anillo gordo donde se enrosca un tubo. */
function paintFlange(ctx: Ctx, x: number, y: number, w: number, h: number, angle = 0): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  roundRectPath(ctx, -w / 2, -h / 2, w, h, 3);
  fillStroke(ctx, sideFill(ctx, { x: -w / 2, y: 0 }, { x: w / 2, y: 0 }, CROSSBOW_COLORS.brass), BRASS_LINE, 2.2);
  ctx.restore();
}

function paintPipeArm(ctx: Ctx, tip: Point, side: -1 | 1): void {
  const elbow = { x: tip.x + side * 2, y: FORK.crotch.y - 4 };
  paintPipe(ctx, [{ x: FORK.crotch.x - 3, y: FORK.crotch.y - 4 }, { x: elbow.x - side * 6, y: elbow.y }, { x: elbow.x, y: elbow.y - 7 }, { x: tip.x, y: tip.y + 5 }], 12);
  paintFlange(ctx, elbow.x - side * 0.4, elbow.y - 13, 20, 7);
  // Boca del tubo, con su rosca.
  paintFlange(ctx, tip.x, tip.y + 3, 19, 8);
  ctx.beginPath();
  ctx.ellipse(tip.x, tip.y - 1, 8.4, 3.6, 0, 0, Math.PI * 2);
  fillStroke(ctx, '#6a4a10', BRASS_LINE, 2);
}

const pipe: SlingshotMount = {
  braided: true,
  leaves: [
    { x: 136, y: 46, angle: -0.35, length: 22, drift: 0 },
    { x: 57, y: 50, angle: Math.PI + 0.55, length: 20, drift: 1.4 },
  ],
  base(ctx) {
    const hub = { x: 92, y: 126 };
    const shade: Tone = { fill: ['#e2bf8a', '#b07a44', '#73431c'], line: '#3e220a' };
    paintPlank(ctx, { x: hub.x - 4, y: hub.y }, { x: 40, y: GROUND - 4 }, 14, shade);
    paintPlank(ctx, { x: hub.x + 4, y: hub.y }, { x: 142, y: GROUND - 4 }, 14, shade);
    paintPlank(ctx, { x: hub.x, y: hub.y + 2 }, { x: 98, y: GROUND - 2 }, 17);
    paintLashing(ctx, hub.x + 1, hub.y + 12, 30, 10, 0.05);
  },
  fork(ctx, rig) {
    const { crotch } = FORK;
    paintPipe(ctx, [{ x: crotch.x - 2, y: 132 }, { x: crotch.x - 2, y: crotch.y - 4 }], 14);
    paintPipeArm(ctx, rig.far, 1);
    paintPipeArm(ctx, rig.near, -1);
    // La pieza en T, con su llave de paso coral.
    roundRectPath(ctx, crotch.x - 15, crotch.y - 14, 26, 20, 5);
    fillStroke(ctx, litFill(ctx, crotch.x - 6, crotch.y - 8, 20, CROSSBOW_COLORS.brass), BRASS_LINE, 2.6);
    paintFlange(ctx, crotch.x - 2, crotch.y + 12, 24, 8);
    gearPath(ctx, crotch.x - 2, crotch.y - 4, 7.4, 6, 3, 0.4);
    fillStroke(ctx, CROSSBOW_COLORS.fletch.fill[1], CROSSBOW_COLORS.fletch.line, 1.8);
    paintRivet(ctx, crotch.x - 2, crotch.y - 4, 2.4);
  },
  near(ctx, rig) {
    paintPipeArm(ctx, rig.near, -1);
  },
  grips(ctx, rig, colors) {
    paintVineWrap(ctx, rig.near.x - 0.5, rig.near.y + 15, 18, 0.05, 3, colors);
    paintVineWrap(ctx, rig.far.x + 0.5, rig.far.y + 15, 18, 0.05, 2, colors);
    paintTendril(ctx, rig.near.x - 6, rig.near.y + 26, 18, -1, colors);
  },
};

// ---------------------------------------------------------------------------
// c) Llaves: dos llaves inglesas cruzadas y atadas, clavadas en un taco, y la liana entre sus bocas

const STEEL_TONE: Tone = { fill: STEEL, line: STEEL_LINE };

/** Llave fija de `foot` a su boca en `head`: el mango y la cabeza en U, donde se ata la liana. */
function paintWrench(ctx: Ctx, foot: Point, head: Point, tone: Tone): void {
  const angle = Math.atan2(head.y - foot.y, head.x - foot.x);
  const length = Math.hypot(head.x - foot.x, head.y - foot.y);
  ctx.save();
  ctx.translate(foot.x, foot.y);
  ctx.rotate(angle);
  roundRectPath(ctx, 0, -6.5, length - 8, 13, 5);
  fillStroke(ctx, sideFill(ctx, { x: 0, y: -6.5 }, { x: 0, y: 6.5 }, tone), tone.line, 2.8);
  roundRectPath(ctx, 12, -2, length - 46, 4, 2);
  ctx.fillStyle = 'rgba(46, 55, 66, 0.3)';
  ctx.fill();
  // Cabeza: dos mandibulas y el hueco.
  const x = length;
  ctx.beginPath();
  ctx.moveTo(x - 18, -7);
  ctx.quadraticCurveTo(x - 10, -16, x + 6, -13);
  ctx.lineTo(x + 7, -5.5);
  ctx.lineTo(x - 5, -5);
  ctx.lineTo(x - 5, 5);
  ctx.lineTo(x + 7, 5.5);
  ctx.lineTo(x + 6, 13);
  ctx.quadraticCurveTo(x - 10, 16, x - 18, 7);
  ctx.closePath();
  fillStroke(ctx, sideFill(ctx, { x, y: -15 }, { x, y: 14 }, tone), tone.line, 2.8);
  ctx.beginPath();
  ctx.moveTo(16, -3.6);
  ctx.lineTo(x - 14, -3.6);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

/** Los pies de las llaves: la que acaba en la punta de delante baja a la derecha y la otra, a la izquierda. */
const WRENCH_FEET = { near: { x: 122, y: 160 }, far: { x: 62, y: 160 } } as const;

const wrenches: SlingshotMount = {
  braided: false,
  leaves: [
    { x: 134, y: 48, angle: -0.3, length: 22, drift: 0 },
    { x: 55, y: 52, angle: Math.PI + 0.5, length: 20, drift: 1.9 },
    { x: 104, y: 104, angle: 0.15, length: 18, drift: 3.3 },
  ],
  base() {},
  fork(ctx, rig) {
    paintWrench(ctx, WRENCH_FEET.far, rig.far, { fill: BRASS, line: BRASS_LINE });
    paintWrench(ctx, WRENCH_FEET.near, rig.near, STEEL_TONE);
    // Taco de madera con dos cuñas: ahi van clavadas.
    paintPlank(ctx, { x: 34, y: 164 }, { x: 146, y: 164 }, 18);
    paintLashing(ctx, 93, 106, 25, 17, 0.05);
  },
  near(ctx, rig) {
    paintWrench(ctx, WRENCH_FEET.near, rig.near, STEEL_TONE);
  },
  grips(ctx, rig, colors) {
    paintVineWrap(ctx, rig.near.x + 7, rig.near.y + 17, 19, -0.42, 2, colors);
    paintVineWrap(ctx, rig.far.x - 7, rig.far.y + 17, 19, 0.42, 2, colors);
    paintVineWrap(ctx, 93, 107, 25, 0.05, 2, colors);
    paintTendril(ctx, 104, 110, 20, 1, colors);
  },
};

export const SLINGSHOT_MOUNTS: Readonly<Record<SlingshotDesign, SlingshotMount>> = { branch, pipe, wrenches };
