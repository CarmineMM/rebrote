/**
 * Las tres monturas de la ballesta que propone BA-09 (T-064): trípode de tablas con manivela, rueda de carretilla con
 * resorte y caja de herramientas con cargador.
 *
 * Sin Phaser. Cada montura pinta lo de detras de la cureña (`back`: patas, rueda, caja), lo que va sobre ella antes del
 * virote (`mid`) y lo del costado de delante (`front`: el mecanismo que tensa la cuerda, que se mueve con `draw`). La parte
 * de arriba (arco, cureña, cuerda y virote) es comun y esta en `crossbowKit.ts`; el orden lo pone `paintCrossbow`.
 */
import {
  BOLT_TIPS,
  BRASS,
  BRASS_LINE,
  CROSSBOW_COLORS,
  CROSSBOW_SIZE,
  type CrossbowRig,
  type Ctx,
  GOLD,
  IVORY,
  PROD,
  type Point,
  RAIL,
  circle,
  fillStroke,
  litFill,
  paintCoil,
  paintLashing,
  paintNail,
  paintPennant,
  paintPlank,
  paintRivet,
  paintTuckedPencil,
  roundRectPath,
  sideFill,
  stepStyle,
} from './crossbowKit';
import { LEATHER, LEATHER_LINE, gearPath } from './characters/adaKit';

export type CrossbowDesign = 'tripod' | 'wheel' | 'toolbox';
export const CROSSBOW_DESIGNS: readonly CrossbowDesign[] = ['tripod', 'wheel', 'toolbox'];

export interface CrossbowMount {
  /** Donde empieza la cureña por detras. */
  readonly backX: number;
  back(ctx: Ctx, rig: CrossbowRig): void;
  /** `bolt`: el paso del virote, para los de repuesto. */
  mid(ctx: Ctx, rig: CrossbowRig, bolt: number): void;
  front(ctx: Ctx, rig: CrossbowRig): void;
}

/** Suelo: los pies de la textura. */
const GROUND = CROSSBOW_SIZE.footY;

/** Cordel fino de `from` a `to`, algo combado. */
function paintCord(ctx: Ctx, from: Point, to: Point, sag = 2): void {
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.quadraticCurveTo((from.x + to.x) / 2, (from.y + to.y) / 2 + sag, to.x, to.y);
  ctx.lineCap = 'round';
  ctx.strokeStyle = CROSSBOW_COLORS.rope.line;
  ctx.lineWidth = 3.2;
  ctx.stroke();
  ctx.strokeStyle = CROSSBOW_COLORS.rope.fill[1];
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

/** Bola de madera pintada de coral: el puño de la manivela y de la palanca. */
function paintKnob(ctx: Ctx, x: number, y: number, r: number): void {
  const tone = CROSSBOW_COLORS.fletch;
  circle(ctx, x, y, r, litFill(ctx, x, y, r, tone));
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = tone.line;
  ctx.lineWidth = 2;
  ctx.stroke();
  circle(ctx, x - r * 0.35, y - r * 0.4, r * 0.3, 'rgba(255, 255, 255, 0.8)');
}

/** Barra de latón de `from` a `to`. */
function paintBrassBar(ctx: Ctx, from: Point, to: Point, width: number): void {
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.lineCap = 'round';
  ctx.strokeStyle = BRASS_LINE;
  ctx.lineWidth = width + 2.6;
  ctx.stroke();
  ctx.strokeStyle = BRASS[1];
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 248, 210, 0.7)';
  ctx.lineWidth = width * 0.3;
  ctx.stroke();
}

// ---------------------------------------------------------------------------
// a) Trípode: tres tablas atadas, una manivela de latón que enrolla un cordel y un muelle al costado que se estira

const TRIPOD = {
  hub: { x: 84, y: 116 },
  crank: { x: 42, y: 102, r: 13, arm: 22 },
  /** Donde se ancla el muelle, junto al arco. */
  springTo: 130,
} as const;

/** La manivela da tres cuartos de vuelta de suelta a tensa: cada fotograma la pilla en otro sitio. */
function crankAngle(draw: number): number {
  return -Math.PI / 2 + draw * Math.PI * 1.5;
}

const tripod: CrossbowMount = {
  backX: 22,
  back(ctx) {
    const { hub } = TRIPOD;
    // Patas de detras, en sombra; la de delante, clara y algo mas ancha.
    const shade = { fill: ['#e2bf8a', '#b07a44', '#73431c'], line: '#3e220a' } as const;
    paintPlank(ctx, { x: hub.x - 4, y: hub.y }, { x: 26, y: GROUND - 4 }, 15, shade);
    paintPlank(ctx, { x: hub.x + 4, y: hub.y }, { x: 138, y: GROUND - 4 }, 15, shade);
    // Cordel que une las patas, combado.
    paintCord(ctx, { x: 46, y: 151 }, { x: 122, y: 151 }, 9);
    paintPlank(ctx, { x: hub.x, y: hub.y + 2 }, { x: 96, y: GROUND - 2 }, 18);
    paintLashing(ctx, hub.x + 1, hub.y + 14, 30, 10, 0.05);
    // Rotula de latón bajo la cureña.
    roundRectPath(ctx, hub.x - 9, RAIL.bottom - 3, 18, 10, 4);
    fillStroke(ctx, litFill(ctx, hub.x - 3, RAIL.bottom, 12, CROSSBOW_COLORS.brass), BRASS_LINE, 2);
    paintRivet(ctx, hub.x, RAIL.bottom + 2, 2.4);
    paintPennant(ctx, { x: 26, y: RAIL.top + 2 }, 46);
  },
  mid() {},
  front(ctx, rig) {
    const { crank, springTo } = TRIPOD;
    // Muelle al costado, del taco al arco: se estira al tensar.
    paintCoil(ctx, rig.apex.x - 2, springTo, RAIL.top + 9, 5.6, 6, 2.6);
    paintRivet(ctx, springTo + 1, RAIL.top + 9, 3);
    // Cordel de la manivela al taco.
    paintCord(ctx, { x: crank.x + 2, y: crank.y - crank.r + 2 }, { x: rig.apex.x - 5, y: RAIL.top }, 1);
    // Tambor dentado de latón.
    gearPath(ctx, crank.x, crank.y, crank.r, 9, 3, rig.draw * 2.4);
    fillStroke(ctx, litFill(ctx, crank.x, crank.y, crank.r + 3, CROSSBOW_COLORS.brass), BRASS_LINE, 2.2);
    circle(ctx, crank.x, crank.y, crank.r * 0.55, 'rgba(122, 84, 16, 0.45)');
    // Brazo y puño.
    const a = crankAngle(rig.draw);
    const end = { x: crank.x + Math.cos(a) * crank.arm, y: crank.y + Math.sin(a) * crank.arm };
    paintBrassBar(ctx, crank, end, 5);
    paintKnob(ctx, end.x, end.y, 6.4);
    paintRivet(ctx, crank.x, crank.y, 3.6);
  },
};

// ---------------------------------------------------------------------------
// b) Rueda: sobre la rueda de una carretilla con sus varas; un resorte gordo detras de la cuerda se aprieta al tensar

const WHEEL = { x: 88, y: 145, r: 28, spokes: 6 } as const;
const BARROW = {
  /** Final de las varas, por donde se empuja. */
  handle: { x: 12, y: 126 },
  leg: { x: 38, top: 134 },
  /** Poste de latón donde apoya el resorte. */
  post: { x: 34 },
  spring: { r: 9, turns: 6 },
} as const;

function paintWheel(ctx: Ctx): void {
  const { x, y, r, spokes } = WHEEL;
  const wood = CROSSBOW_COLORS.wood;
  // Llanta de madera con un aro de latón y sus clavos.
  circle(ctx, x, y, r, BRASS_LINE);
  circle(ctx, x, y, r - 1.6, litFill(ctx, x, y, r, CROSSBOW_COLORS.brass));
  circle(ctx, x, y, r - 4.6, wood.line);
  circle(ctx, x, y, r - 6, litFill(ctx, x, y, r, wood));
  circle(ctx, x, y, r - 11, wood.line);
  circle(ctx, x, y, r - 12.4, 'rgba(120, 76, 30, 0.55)');
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    circle(ctx, x + Math.cos(a) * (r - 3.1), y + Math.sin(a) * (r - 3.1), 1.1, BRASS_LINE);
  }
  // Radios.
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2 + 0.25;
    const from = { x: x + Math.cos(a) * 5, y: y + Math.sin(a) * 5 };
    const to = { x: x + Math.cos(a) * (r - 10), y: y + Math.sin(a) * (r - 10) };
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.lineCap = 'round';
    ctx.strokeStyle = wood.line;
    ctx.lineWidth = 6.4;
    ctx.stroke();
    ctx.strokeStyle = wood.fill[1];
    ctx.lineWidth = 3.6;
    ctx.stroke();
  }
  // Brillo de la llanta y buje de latón.
  ctx.beginPath();
  ctx.arc(x, y, r - 8.5, Math.PI * 1.05, Math.PI * 1.45);
  ctx.strokeStyle = 'rgba(255, 244, 220, 0.6)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  circle(ctx, x, y, 7, litFill(ctx, x, y, 7, CROSSBOW_COLORS.brass));
  ctx.beginPath();
  ctx.arc(x, y, 7, 0, Math.PI * 2);
  ctx.strokeStyle = BRASS_LINE;
  ctx.lineWidth = 2;
  ctx.stroke();
  circle(ctx, x, y, 2.4, BRASS_LINE);
}

const wheel: CrossbowMount = {
  backX: 26,
  back(ctx) {
    const { handle, leg } = BARROW;
    const shade = { fill: ['#e2bf8a', '#b07a44', '#73431c'], line: '#3e220a' } as const;
    // Vara de detras, pata, vara de delante, poste y riostra; la rueda por encima, para que se lea redonda.
    paintPlank(ctx, { x: WHEEL.x + 2, y: WHEEL.y - 4 }, { x: handle.x + 4, y: handle.y - 4 }, 10, shade, false);
    paintPlank(ctx, { x: leg.x, y: leg.top - 4 }, { x: leg.x - 4, y: GROUND - 1 }, 11, CROSSBOW_COLORS.wood, false);
    paintPlank(ctx, { x: WHEEL.x, y: WHEEL.y }, { x: handle.x, y: handle.y }, 13);
    paintLashing(ctx, handle.x + 7, handle.y + 1.6, 12, 14, -0.26);
    paintPlank(ctx, { x: 54, y: 138 }, { x: 60, y: RAIL.bottom - 2 }, 15);
    paintLashing(ctx, 55, 134, 19, 9, -0.26);
    paintPlank(ctx, { x: WHEEL.x + 3, y: WHEEL.y - 2 }, { x: 124, y: RAIL.bottom - 2 }, 12);
    paintWheel(ctx);
  },
  mid(ctx) {
    // Poste de latón al final de la cureña: ahi apoya el resorte.
    const { post } = BARROW;
    roundRectPath(ctx, post.x - 5, RAIL.y - 12, 9, RAIL.bottom - RAIL.y + 12, 3);
    fillStroke(ctx, litFill(ctx, post.x - 2, RAIL.y - 8, 12, CROSSBOW_COLORS.brass), BRASS_LINE, 2);
    paintRivet(ctx, post.x - 0.5, RAIL.bottom - 5, 2.2);
  },
  front(ctx, rig) {
    // Resorte gordo del poste al taco: suelta, largo; tensa, apretado contra el poste.
    const { post, spring } = BARROW;
    paintCoil(ctx, post.x + 4, rig.apex.x - 6, RAIL.y, spring.r, spring.turns, 3);
    paintTuckedPencil(ctx, { x: PROD.x + 14, y: RAIL.bottom + 10 }, { x: PROD.x - 10, y: RAIL.top - 8 });
  },
};

// ---------------------------------------------------------------------------
// c) Caja: encima de una caja de herramientas con su asa; un cargador con virotes de repuesto y una palanca que tensa

const BOX = { left: 34, right: 134, top: 132, endTop: 114 } as const;
const MAGAZINE = { left: 88, right: 114, top: 56, bottom: 84 } as const;
const LEVER = { x: 58, y: 104, length: 30 } as const;

function leverAngle(draw: number): number {
  return -1.15 - draw * 1.45;
}

/** Regla plegable amarilla que asoma de la caja, entre la rotula y el extremo. */
function paintRuler(ctx: Ctx): void {
  ctx.save();
  ctx.translate(110, BOX.top + 2);
  ctx.rotate(-1.38);
  roundRectPath(ctx, 0, -3.2, 24, 6.4, 1);
  fillStroke(ctx, '#ffd84a', '#7a5a08', 1.4);
  ctx.strokeStyle = '#7a5a08';
  ctx.lineWidth = 1;
  for (let k = 4; k < 24; k += 4) {
    ctx.beginPath();
    ctx.moveTo(k, -3.2);
    ctx.lineTo(k, k % 8 === 0 ? 0.6 : -0.8);
    ctx.stroke();
  }
  ctx.restore();
}

/** Martillo sujeto al costado de la caja con una correa de cuero. */
function paintHammer(ctx: Ctx): void {
  const from = { x: 44, y: 168 };
  const to = { x: 70, y: 143 };
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  paintPlank(ctx, from, to, 6.5, CROSSBOW_COLORS.wood, false);
  ctx.save();
  ctx.translate(to.x, to.y);
  ctx.rotate(angle + Math.PI / 2);
  roundRectPath(ctx, -12, -5.5, 22, 11, 3);
  fillStroke(ctx, litFill(ctx, -4, -3, 12, CROSSBOW_COLORS.brass), BRASS_LINE, 1.8);
  ctx.restore();
  // Correa.
  const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
  ctx.save();
  ctx.translate(mid.x, mid.y);
  ctx.rotate(angle);
  roundRectPath(ctx, -3.5, -7.5, 7, 15, 2);
  fillStroke(ctx, litFill(ctx, -1, -4, 9, { fill: LEATHER, line: LEATHER_LINE }), LEATHER_LINE, 1.4);
  ctx.restore();
  paintRivet(ctx, mid.x + Math.sin(angle) * 6.5, mid.y - Math.cos(angle) * 6.5, 1.6);
  paintRivet(ctx, mid.x - Math.sin(angle) * 6.5, mid.y + Math.cos(angle) * 6.5, 1.6);
}

const toolbox: CrossbowMount = {
  backX: 30,
  back(ctx) {
    const { left, right, top, endTop } = BOX;
    const wood = CROSSBOW_COLORS.wood;
    const denim = CROSSBOW_COLORS.denim;
    // Tablas de los extremos, que suben y sujetan el asa.
    for (const x of [left, right - 10]) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND);
      ctx.lineTo(x, endTop + 6);
      ctx.quadraticCurveTo(x + 5, endTop - 3, x + 10, endTop + 6);
      ctx.lineTo(x + 10, GROUND);
      ctx.closePath();
      fillStroke(ctx, sideFill(ctx, { x, y: endTop }, { x: x + 10, y: GROUND }, wood), wood.line, 2.4);
    }
    paintRuler(ctx);
    // Asa: un palo redondo de lado a lado.
    roundRectPath(ctx, left + 2, endTop + 2, right - left - 4, 7, 3.5);
    fillStroke(ctx, sideFill(ctx, { x: 0, y: endTop + 2 }, { x: 0, y: endTop + 9 }, CROSSBOW_COLORS.darkWood), CROSSBOW_COLORS.darkWood.line, 2);
    // Rotula de latón del asa a la cureña.
    roundRectPath(ctx, 78, RAIL.bottom - 3, 13, endTop + 4 - RAIL.bottom + 3, 3);
    fillStroke(ctx, litFill(ctx, 82, RAIL.bottom + 2, 10, CROSSBOW_COLORS.brass), BRASS_LINE, 2);
    paintRivet(ctx, 84.5, endTop + 5.5, 2.6);
    // Costado pintado de azul vaquero, con los cantos gastados y un engranaje coral.
    roundRectPath(ctx, left + 4, top, right - left - 8, GROUND - top, 3);
    fillStroke(ctx, sideFill(ctx, { x: left, y: top }, { x: left + 30, y: GROUND + 20 }, denim), denim.line, 2.6);
    ctx.beginPath();
    ctx.moveTo(left + 6, (top + GROUND) / 2);
    ctx.lineTo(right - 6, (top + GROUND) / 2);
    ctx.strokeStyle = 'rgba(26, 47, 85, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(left + 8, top + 3);
    ctx.lineTo(right - 8, top + 3);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.stroke();
    // Pintura saltada: madera a la vista.
    for (const [x, y, rx, ry] of [
      [left + 16, GROUND - 6, 5, 2.6],
      [right - 22, top + 9, 4, 2],
    ] as const) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, -0.2, 0, Math.PI * 2);
      fillStroke(ctx, wood.fill[1], 'rgba(26, 47, 85, 0.6)', 1);
    }
    const gear = { x: right - 32, y: (top + GROUND) / 2 + 1 };
    gearPath(ctx, gear.x, gear.y, 8, 8, 3, 0.2);
    fillStroke(ctx, CROSSBOW_COLORS.fletch.fill[1], CROSSBOW_COLORS.fletch.line, 1.6);
    circle(ctx, gear.x, gear.y, 3.2, denim.fill[1]);
    // Esquineras de latón.
    for (const [x, y] of [
      [left + 4, top],
      [right - 14, top],
      [left + 4, GROUND - 10],
      [right - 14, GROUND - 10],
    ] as const) {
      roundRectPath(ctx, x, y, 10, 10, 2);
      fillStroke(ctx, litFill(ctx, x + 3, y + 3, 8, CROSSBOW_COLORS.brass), BRASS_LINE, 1.6);
      paintNail(ctx, x + 5, y + 5, 1.5);
    }
    paintHammer(ctx);
  },
  mid(ctx, _rig, bolt) {
    // Cargador sobre la cureña: caja de madera con dos flejes de latón y tres virotes de repuesto asomando, como el que
    // dispara: con el virote en su ultimo paso, de oro y con plumas de marfil.
    const { left, right, top, bottom } = MAGAZINE;
    const { gilded } = stepStyle(BOLT_TIPS, bolt);
    const fletch = gilded ? IVORY : CROSSBOW_COLORS.fletch;
    const shaft = gilded ? GOLD : CROSSBOW_COLORS.paleWood;
    const tip = gilded ? GOLD : CROSSBOW_COLORS.brass;
    for (const y of [top + 7, top + 14, top + 21]) {
      // Plumas por detras y punta de latón por delante.
      ctx.beginPath();
      ctx.moveTo(left + 2, y - 1.4);
      ctx.lineTo(left - 7, y - 4.4);
      ctx.lineTo(left - 9, y);
      ctx.lineTo(left - 7, y + 4.4);
      ctx.lineTo(left + 2, y + 1.4);
      ctx.closePath();
      fillStroke(ctx, fletch.fill[1], fletch.line, 1.4);
      ctx.beginPath();
      ctx.moveTo(right - 2, y - 2.6);
      ctx.lineTo(right + 7, y);
      ctx.lineTo(right - 2, y + 2.6);
      ctx.closePath();
      fillStroke(ctx, tip.fill[1], tip.line, 1.3);
    }
    const wood = CROSSBOW_COLORS.wood;
    roundRectPath(ctx, left, top, right - left, bottom - top, 3);
    fillStroke(ctx, litFill(ctx, left + 8, top + 8, 22, wood), wood.line, 2.4);
    // Ventanita con los virotes dentro.
    roundRectPath(ctx, left + 5, top + 4, right - left - 10, bottom - top - 12, 2);
    fillStroke(ctx, '#5a3416', wood.line, 1.4);
    for (const y of [top + 7, top + 14, top + 21]) {
      roundRectPath(ctx, left + 6, y - 1.6, right - left - 12, 3.2, 1.6);
      ctx.fillStyle = shaft.fill[1];
      ctx.fill();
    }
    for (const x of [left + 3, right - 6]) {
      roundRectPath(ctx, x, top - 2, 3.4, bottom - top + 5, 1.2);
      fillStroke(ctx, BRASS[1], BRASS_LINE, 1.2);
    }
  },
  front(ctx, rig) {
    // Palanca de madera con puño coral: se echa hacia atras al tensar y tira del taco con un cordel.
    const a = leverAngle(rig.draw);
    const end = { x: LEVER.x + Math.cos(a) * LEVER.length, y: LEVER.y + Math.sin(a) * LEVER.length };
    const hook = { x: LEVER.x + Math.cos(a) * 13, y: LEVER.y + Math.sin(a) * 13 };
    paintCord(ctx, hook, { x: rig.apex.x - 5, y: RAIL.top }, 3 - rig.draw * 2);
    paintPlank(ctx, { x: LEVER.x, y: LEVER.y }, end, 8, CROSSBOW_COLORS.darkWood, false);
    paintKnob(ctx, end.x, end.y, 6.4);
    paintRivet(ctx, LEVER.x, LEVER.y, 3.4);
    paintRivet(ctx, hook.x, hook.y, 1.8);
  },
};

export const CROSSBOW_MOUNTS: Readonly<Record<CrossbowDesign, CrossbowMount>> = { tripod, wheel, toolbox };
