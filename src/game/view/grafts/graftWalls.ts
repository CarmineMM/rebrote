/**
 * Muros de los injertos (T-071, IJ-05): el de cada propuesta, entero, mordido y casi roto (los tres desgastes de `wallWear`).
 * Sin cara: el desgaste se lee en el material. Chapa abollada, remaches que saltan (queda el agujero) y la planta de dentro
 * asomando cada vez mas por los desgarrones, con hojas que salen. El muro es el escudo sembrado solo: lleva corteza abajo
 * (como la disparadora de escudo de cada propuesta), musgo arriba y su brote, como el muro de hoy (`wallArt.ts`).
 *
 * Medidas del muro de hoy (`WALL_SIZE`). Sin Phaser: solo lo pinta la galeria (`/proposals/injertos.html`).
 */
import { type Ctx, circle, ellipse } from '../canvasKit';
import {
  ENAMEL,
  HOLLOW,
  IRON,
  SHOOTER_COLORS,
  STEEL,
  ZINC,
  type Metal,
  barkCoat,
  cylinderFill,
  dent,
  fillStroke,
  flatFill,
  greenLeaf,
  metalShine,
  paintTear,
  rivet,
  rivetHole,
  rustSpot,
  vine,
  vineLeaves,
} from '../shooters/graftKit';
import { paintBaseLeaves } from '../shooters/kit';
import { WALL_COLORS, WALL_SIZE, type WallWear } from '../wallArt';
import type { GraftId } from './graftIds';

/** La planta de dentro: verde, que se vea viva al asomar. */
const FLESH = SHOOTER_COLORS.normal;

// ---------------------------------------------------------------------------
// Piezas comunes

/** Gorro de musgo de `x0` a `x1` apoyado en `y`, con un brote de dos hojas en medio. Con desgaste pierde algun mechon. */
function mossCap(ctx: Ctx, x0: number, x1: number, y: number, wear: WallWear): void {
  const tufts = Math.max(3, Math.round((x1 - x0) / 13));
  for (let i = 0; i < tufts; i++) {
    if (wear === 2 && i === tufts - 2) continue;
    const x = x0 + ((x1 - x0) * (i + 0.5)) / tufts;
    const r = 8 + (i % 2) * 2;
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.6, 1, x, y - r * 0.3, r * 1.1);
    g.addColorStop(0, WALL_COLORS.moss[0]);
    g.addColorStop(0.5, WALL_COLORS.moss[1]);
    g.addColorStop(1, WALL_COLORS.moss[2]);
    ctx.beginPath();
    ctx.arc(x, y - r * 0.3, r, Math.PI * 0.95, Math.PI * 2.05);
    ctx.closePath();
    fillStroke(ctx, g, WALL_COLORS.mossOutline, 2);
    circle(ctx, x - r * 0.3, y - r * 0.7, 1.4, WALL_COLORS.mossSpeck[1]);
  }
  const mid = (x0 + x1) / 2;
  ctx.beginPath();
  ctx.moveTo(mid, y - 6);
  ctx.quadraticCurveTo(mid - 2, y - 18, mid + 2, y - 24);
  ctx.strokeStyle = WALL_COLORS.mossOutline;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.stroke();
  greenLeaf(ctx, mid + 2, y - 22, 20, 9, -2.3);
  greenLeaf(ctx, mid + 2, y - 22, 18, 8, -0.7);
}

/** Desgarron por el que asoma la planta, con hojas que salen: mas grande con el desgaste. */
function breach(ctx: Ctx, x: number, y: number, size: number, metal: Metal, seed: number): void {
  paintTear(ctx, x, y, size, size * 0.72, FLESH, metal, seed);
  greenLeaf(ctx, x - size * 0.8, y + size * 0.1, 10 + size * 0.5, 4 + size * 0.2, Math.PI + 0.5, 1.5);
  greenLeaf(ctx, x + size * 0.7, y - size * 0.3, 9 + size * 0.45, 3.6 + size * 0.18, -0.5, 1.5);
}

/** Remache entero o, si salto, su agujero. */
function stud(ctx: Ctx, x: number, y: number, r: number, metal: Metal, popped: boolean): void {
  if (popped) rivetHole(ctx, x, y, r * 0.85);
  else rivet(ctx, x, y, r, metal);
}

/** Enredadera que baja por un lado del muro. */
function sideVine(ctx: Ctx, points: ReadonlyArray<{ x: number; y: number }>, wear: WallWear): void {
  const curve = vine(ctx, points, 2.6);
  vineLeaves(ctx, curve, [
    [0.3, 1, 11],
    [0.62, -1, 12],
    ...(wear >= 1 ? ([[0.85, 1, 10]] as const) : []),
  ]);
}

// ---------------------------------------------------------------------------
// a) Regadera: un barreño de zinc boca abajo

const TUB = { bottom: 170, top: 64, bottomHalf: 64, topHalf: 46, x: 80 } as const;

function tubPath(ctx: Ctx, wear: WallWear): void {
  const { x, bottom, top, bottomHalf, topHalf } = TUB;
  // Con el desgaste el borde de arriba se hunde por un lado.
  const sag = wear === 2 ? 9 : wear === 1 ? 3 : 0;
  ctx.beginPath();
  ctx.moveTo(x - bottomHalf + 6, bottom);
  ctx.lineTo(x + bottomHalf - 6, bottom);
  ctx.quadraticCurveTo(x + bottomHalf, bottom, x + bottomHalf - 1, bottom - 7);
  ctx.lineTo(x + topHalf, top + 6);
  ctx.quadraticCurveTo(x + topHalf, top, x + topHalf - 6, top);
  ctx.quadraticCurveTo(x + topHalf * 0.4, top + sag, x, top + sag * 0.4);
  ctx.lineTo(x - topHalf + 6, top);
  ctx.quadraticCurveTo(x - topHalf, top, x - topHalf, top + 6);
  ctx.lineTo(x - bottomHalf + 1, bottom - 7);
  ctx.quadraticCurveTo(x - bottomHalf, bottom, x - bottomHalf + 6, bottom);
  ctx.closePath();
}

/** Medio ancho del barreño a la altura `y`. */
const tubHalf = (y: number) => TUB.topHalf + ((TUB.bottomHalf - TUB.topHalf) * (y - TUB.top)) / (TUB.bottom - TUB.top);

function paintTubWall(ctx: Ctx, wear: WallWear): void {
  const { x, bottom, top } = TUB;
  paintBaseLeaves(ctx, x, bottom - 2, 3, 1.5);
  // Asas: alambre colgando de dos orejetas remachadas. Casi roto, la de la izquierda cuelga suelta.
  for (const side of [-1, 1]) {
    const ear = { x: x + side * (tubHalf(96) + 1), y: 96 };
    const loose = wear === 2 && side === -1;
    ctx.beginPath();
    ctx.moveTo(ear.x, ear.y);
    if (loose) ctx.quadraticCurveTo(ear.x + side * 10, ear.y + 30, ear.x + side * 2, ear.y + 44);
    else ctx.quadraticCurveTo(ear.x + side * 16, ear.y + 18, ear.x + side * 4, ear.y + 34);
    ctx.strokeStyle = ZINC.line;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = ZINC.fill[0];
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
  tubPath(ctx, wear);
  fillStroke(ctx, cylinderFill(ctx, x - TUB.bottomHalf, x + TUB.bottomHalf, ZINC), ZINC.line, 3.6);
  ctx.save();
  tubPath(ctx, wear);
  ctx.clip();
  // Aros del barreño.
  for (const y of [100, 134]) {
    ctx.beginPath();
    ctx.moveTo(x - tubHalf(y), y);
    ctx.quadraticCurveTo(x, y + 6, x + tubHalf(y), y);
    ctx.strokeStyle = ZINC.seam;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - tubHalf(y), y - 3);
    ctx.quadraticCurveTo(x, y + 3, x + tubHalf(y), y - 3);
    ctx.strokeStyle = ZINC.shine;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  rustSpot(ctx, x + 30, 150, 9, 2);
  rustSpot(ctx, x - 20, 80, 6, 5);
  // Corteza abajo: el escudo.
  barkCoat(ctx, x, bottom + 4, 146 + wear * 4, (y) => tubHalf(y) + 8, WALL_SIZE);
  // Abolladuras: mas y mas hondas con el desgaste.
  const dents: ReadonlyArray<readonly [number, number, number]> = [
    [x + 22, 116, 8],
    [x - 30, 120, 7],
    [x + 8, 88, 9],
    [x - 8, 140, 8],
  ];
  dents.slice(0, wear === 0 ? 0 : wear === 1 ? 2 : 4).forEach(([dx, dy, r], i) => dent(ctx, dx, dy, r + wear, ZINC, i * 0.7));
  ctx.restore();
  metalShine(ctx, x - 34, 112, 4, 18, ZINC, 0.2);
  // Orejetas con sus remaches: saltan con el desgaste.
  for (const side of [-1, 1]) {
    const ex = x + side * (tubHalf(96) - 4);
    ctx.beginPath();
    ctx.ellipse(ex, 96, 6, 9, 0, 0, Math.PI * 2);
    fillStroke(ctx, flatFill(ctx, ex - 6, 87, ex + 6, 105, ZINC), ZINC.line, 2);
    stud(ctx, ex, 91, 2.2, ZINC, wear === 2 || (wear === 1 && side === -1));
    stud(ctx, ex, 101, 2.2, ZINC, wear === 2 && side === -1);
  }
  // La planta asoma por los desgarrones.
  if (wear >= 1) breach(ctx, x + 26, 118, 8 + wear * 3, ZINC, 2);
  if (wear === 2) breach(ctx, x - 18, 132, 15, ZINC, 5);
  sideVine(ctx, [{ x: x + 30, y: top + 2 }, { x: x + 46, y: 96 }, { x: x + 52, y: 130 }, { x: x + 56, y: 160 }], wear);
  mossCap(ctx, x - TUB.topHalf + 4, x + TUB.topHalf - 4, top + 4 + (wear === 2 ? 3 : 0), wear);
}

// ---------------------------------------------------------------------------
// b) Tuberia: tres tubos gordos vistos de frente, atados con un fleje

const PIPE_ENDS = [
  { x: 49, y: 136, r: 32 },
  { x: 111, y: 136, r: 32 },
  { x: 80, y: 84, r: 32 },
] as const;

function paintPipeEnd(ctx: Ctx, end: { x: number; y: number; r: number }, wear: WallWear, index: number): void {
  const { x, y, r } = end;
  // Brida con la luz arriba a la izquierda.
  const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, 2, x, y, r * 1.05);
  g.addColorStop(0, IRON.fill[0]);
  g.addColorStop(0.55, IRON.fill[1]);
  g.addColorStop(1, IRON.fill[2]);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  fillStroke(ctx, g, IRON.line, 3.4);
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  rustSpot(ctx, x + r * 0.5, y + r * 0.45, 8, index + 1);
  ctx.restore();
  // Boca: hueco oscuro con la planta dentro.
  const inner = r - 10;
  ctx.beginPath();
  ctx.arc(x, y, inner, 0, Math.PI * 2);
  ctx.fillStyle = HOLLOW[1];
  ctx.fill();
  ctx.strokeStyle = IRON.line;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, inner, 0, Math.PI * 2);
  ctx.clip();
  // La planta llena la boca cada vez mas: de unas hojas al fondo a la carne abultando hasta el borde.
  const fill = 0.55 + wear * 0.2;
  const flesh = ctx.createRadialGradient(x - inner * 0.3, y - inner * 0.3, 1, x, y + inner * 0.2, inner);
  flesh.addColorStop(0, FLESH.body[0]);
  flesh.addColorStop(0.55, FLESH.body[1]);
  flesh.addColorStop(1, FLESH.body[2]);
  ctx.beginPath();
  ctx.ellipse(x, y + inner * (1 - fill), inner * 0.95, inner * fill, 0, 0, Math.PI * 2);
  fillStroke(ctx, flesh, FLESH.outline, 2);
  ctx.strokeStyle = FLESH.rib;
  ctx.lineWidth = 1.8;
  for (const k of [-0.4, 0, 0.4]) {
    ctx.beginPath();
    ctx.moveTo(x + k * inner, y + inner);
    ctx.quadraticCurveTo(x + k * inner * 1.3, y, x + k * inner * 0.6, y - inner * (fill - 0.2));
    ctx.stroke();
  }
  ctx.restore();
  greenLeaf(ctx, x - inner * 0.4, y - inner * 0.1, 12 + wear * 3, 5 + wear, -2.2 + index * 0.3, 1.5);
  if (wear >= 1) greenLeaf(ctx, x + inner * 0.5, y + inner * 0.1, 11 + wear * 3, 4.6 + wear, -0.4, 1.5);
  // Tornillos de la brida: saltan con el desgaste.
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const popped = (wear >= 1 && i === (index + 1) % 6) || (wear === 2 && i === (index + 4) % 6);
    stud(ctx, x + Math.cos(a) * (r - 5), y + Math.sin(a) * (r - 5), 2.4, IRON, popped);
  }
  // Abolladura en el canto.
  if (wear >= 1 && index !== 2) dent(ctx, x + (index === 0 ? -r * 0.55 : r * 0.55), y - r * 0.6, 6 + wear * 2, IRON, index === 0 ? -0.6 : 0.6);
  if (wear === 2 && index === 2) dent(ctx, x + r * 0.5, y - r * 0.55, 9, IRON, 0.6);
}

/**
 * Fleje que abraza los tres tubos por fuera: sube por el de la izquierda, rodea el de arriba y baja por el de la
 * derecha. Casi roto, se parte arriba a la derecha.
 */
function strapPath(ctx: Ctx, wear: WallWear): void {
  const [left, right, top] = PIPE_ENDS;
  const gap = 3;
  // Tangente de fuera entre el de arriba y uno de abajo: con radios iguales, la normal de fuera de su linea de centros.
  const outward = (low: { x: number; y: number }) => {
    const dx = low.x - top.x;
    const dy = low.y - top.y;
    // Normal que mira hacia fuera (arriba y al lado del tubo de abajo).
    const nx = dx < 0 ? -dy : dy;
    const ny = dx < 0 ? dx : -dx;
    const angle = Math.atan2(ny, nx);
    return angle < 0 ? angle + Math.PI * 2 : angle;
  };
  const aLeft = outward(left);
  const aRight = outward(right);
  const r = top.r + gap;
  ctx.beginPath();
  ctx.arc(left.x, left.y, left.r + gap, Math.PI, aLeft);
  if (wear === 2) {
    // Partido arriba a la derecha: dos trozos sueltos.
    const breakAt = Math.PI * 1.62;
    ctx.arc(top.x, top.y, r, aLeft, breakAt);
    ctx.moveTo(top.x + Math.cos(breakAt + 0.22) * r, top.y + Math.sin(breakAt + 0.22) * r);
    ctx.arc(top.x, top.y, r, breakAt + 0.22, aRight);
  } else {
    ctx.arc(top.x, top.y, r, aLeft, aRight);
  }
  ctx.arc(right.x, right.y, right.r + gap, aRight, Math.PI * 2);
}

function paintPipesWall(ctx: Ctx, wear: WallWear): void {
  paintBaseLeaves(ctx, 80, 168, 3, 1.5);
  PIPE_ENDS.forEach((end, i) => paintPipeEnd(ctx, end, wear, i));
  // Corteza abajo, sobre los dos tubos de abajo: el escudo.
  ctx.save();
  ctx.beginPath();
  for (const end of PIPE_ENDS.slice(0, 2)) {
    ctx.moveTo(end.x + end.r, end.y);
    ctx.arc(end.x, end.y, end.r, 0, Math.PI * 2);
  }
  ctx.clip();
  barkCoat(ctx, 80, 174, 154 + wear * 4, () => 70, WALL_SIZE);
  ctx.restore();
  for (const end of PIPE_ENDS.slice(0, 2)) {
    ctx.beginPath();
    ctx.arc(end.x, end.y, end.r, Math.PI * 0.15, Math.PI * 0.85);
    ctx.strokeStyle = SHOOTER_COLORS.shield.outline;
    ctx.lineWidth = 3.4;
    ctx.stroke();
  }
  // Fleje de acero que los ata, con sus remaches.
  for (const [color, width] of [
    [STEEL.line, 9],
    [STEEL.fill[0], 5],
  ] as const) {
    strapPath(ctx, wear);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'butt';
    ctx.stroke();
  }
  for (const [x, y, k] of [
    [15, 128, 0],
    [145, 128, 1],
    [80, 49, 2],
  ] as const) {
    stud(ctx, x, y, 2.6, STEEL, (wear >= 1 && k === 1) || (wear === 2 && k === 2));
  }
  if (wear === 2) breach(ctx, 80, 140, 11, IRON, 4);
  sideVine(ctx, [{ x: 62, y: 60 }, { x: 40, y: 90 }, { x: 20, y: 118 }, { x: 16, y: 150 }], wear);
  mossCap(ctx, 56, 104, 56, wear);
}

// ---------------------------------------------------------------------------
// c) Carcasa: la caja grande de un aparato, de esmalte, de frente

const BOX = { x0: 20, x1: 128, top: 68, bottom: 168, depth: { x: 12, y: -10 } } as const;

function boxFront(ctx: Ctx, wear: WallWear): void {
  const { x0, x1, top, bottom } = BOX;
  const r = 10;
  const dip = wear === 2 ? 8 : wear === 1 ? 3 : 0;
  ctx.beginPath();
  ctx.moveTo(x0 + r, top);
  ctx.quadraticCurveTo((x0 + x1) / 2, top + dip, x1 - r, top);
  ctx.quadraticCurveTo(x1, top, x1, top + r);
  ctx.lineTo(x1, bottom - r);
  ctx.quadraticCurveTo(x1, bottom, x1 - r, bottom);
  ctx.lineTo(x0 + r, bottom);
  ctx.quadraticCurveTo(x0, bottom, x0, bottom - r);
  ctx.lineTo(x0, top + r);
  ctx.quadraticCurveTo(x0, top, x0 + r, top);
  ctx.closePath();
}

function paintCasingWall(ctx: Ctx, wear: WallWear): void {
  const { x0, x1, top, bottom, depth } = BOX;
  paintBaseLeaves(ctx, 76, bottom + 2, 3, 1.5);
  // Costado y cara de arriba.
  ctx.beginPath();
  ctx.moveTo(x1 - 6, top + 1);
  ctx.lineTo(x1 + depth.x, top + depth.y + 4);
  ctx.lineTo(x1 + depth.x, bottom + depth.y);
  ctx.lineTo(x1 - 6, bottom);
  ctx.closePath();
  fillStroke(ctx, ENAMEL.fill[2], ENAMEL.line, 3);
  ctx.beginPath();
  ctx.moveTo(x0 + 6, top + 1);
  ctx.lineTo(x0 + 6 + depth.x, top + depth.y);
  ctx.lineTo(x1 + depth.x - 2, top + depth.y);
  ctx.lineTo(x1 - 4, top + 1);
  ctx.closePath();
  fillStroke(ctx, flatFill(ctx, x0, top + depth.y, x1, top, ENAMEL), ENAMEL.line, 3);
  // Cara de delante.
  boxFront(ctx, wear);
  fillStroke(ctx, flatFill(ctx, x0, top, x1, bottom, ENAMEL), ENAMEL.line, 3.6);
  ctx.save();
  boxFront(ctx, wear);
  ctx.clip();
  // Rejilla, desconchones y la corteza abajo.
  ctx.strokeStyle = ENAMEL.seam;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x1 - 44, top + 18 + i * 8);
    ctx.lineTo(x1 - 14, top + 18 + i * 8);
    ctx.stroke();
  }
  for (const [x, y, rr] of [
    [x0 + 8, top + 40, 5],
    [x1 - 10, bottom - 40, 4],
    [x0 + 50, top + 8, 3.5],
  ] as const) {
    ellipse(ctx, x, y, rr, rr * 0.65, STEEL.fill[1], 0.3);
  }
  barkCoat(ctx, (x0 + x1) / 2, bottom + 6, 144 + wear * 4, () => (x1 - x0) / 2 + 8, WALL_SIZE);
  const dents: ReadonlyArray<readonly [number, number, number]> = [
    [x0 + 30, top + 26, 9],
    [x1 - 30, top + 58, 8],
    [x0 + 64, top + 44, 10],
  ];
  dents.slice(0, wear === 0 ? 0 : wear === 1 ? 1 : 3).forEach(([dx, dy, rr], i) => dent(ctx, dx, dy, rr + wear, ENAMEL, i * 0.9 - 0.4));
  ctx.restore();
  metalShine(ctx, x0 + 18, top + 12, 12, 4, ENAMEL, -0.15);
  // Tornillos de las esquinas: saltan con el desgaste.
  const screws: ReadonlyArray<readonly [number, number, number]> = [
    [x0 + 8, top + 8, 0],
    [x1 - 8, top + 8, 1],
    [x0 + 8, bottom - 30, 2],
    [x1 - 8, bottom - 30, 3],
  ];
  for (const [x, y, k] of screws) stud(ctx, x, y, 3, STEEL, (wear >= 1 && k === 1) || (wear === 2 && k === 2));
  // La planta revienta la chapa.
  if (wear >= 1) breach(ctx, x1 - 30, top + 56, 9 + wear * 3, ENAMEL, 3);
  if (wear === 2) breach(ctx, x0 + 34, top + 40, 15, ENAMEL, 6);
  sideVine(ctx, [{ x: x0 + 20, y: top - 4 }, { x: x0 + 4, y: top + 24 }, { x: x0 - 2, y: top + 60 }, { x: x0 + 4, y: bottom - 8 }], wear);
  mossCap(ctx, x0 + 14, x1 + 6, top + depth.y + 6 + (wear === 2 ? 3 : 0), wear);
}

/** Pinta el muro del injerto `id` con el desgaste `wear`, en las medidas de `WALL_SIZE`. */
export function paintGraftWall(ctx: Ctx, id: GraftId, wear: WallWear): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (id === 'can') paintTubWall(ctx, wear);
  else if (id === 'pipes') paintPipesWall(ctx, wear);
  else paintCasingWall(ctx, wear);
}
