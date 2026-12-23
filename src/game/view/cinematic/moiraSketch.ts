/**
 * El boceto de Moira a tinta sobre papel (T-095), el que sale en los documentos del brote 9 (T-096): la misma cara y el mismo
 * pelo de una propuesta, pero dibujados a mano. Trazos de pluma que tiemblan y se pasan, sombras a rayas, lineas de encaje a
 * lapiz y el papel gastado. Nada de aqui brilla: no es la imagen del juego en sepia. Sin Phaser: Canvas 2D.
 */
import { STRAIGHT_FRONT } from './aiArt';
import { type Ctx, type Pt, lerp, seeded, smoothPath } from './geometry';
import { FACE_SIDE, FEATURES, MOIRA_EYE } from './moiraFace';
import { braidLobes, moiraLocks } from './moiraHair';
import { across, pts, sampleCurve, softSpot, stroke, swell } from './moiraKit';
import type { MoiraParts } from './moiraArt';
import { PLEATS, PUFF, type MoiraHands } from './moiraHands';

/** La hoja, en unidades de la figura: lo que se ve de ella (cabeza y hombros) y su proporcion de papel. */
export const SKETCH_SHEET = { x: -78, y: -652, w: 156, h: 208 } as const;

const INK = '#20222e';
const PENCIL = '#6d6a68';

interface Pen {
  readonly ctx: Ctx;
  readonly random: () => number;
}

/** Un trazo de pluma: tiembla un poco, se pasa de largo en las puntas y, con mas de una pasada, no repite el mismo camino. */
function ink({ ctx, random }: Pen, points: readonly Pt[], width: number, { passes = 1, shake = 0.5, alpha = 0.9, color = INK, peak = 0.4, over = 1.6 } = {}): void {
  for (let pass = 0; pass < passes; pass++) {
    const wobbly = points.map((p) => ({ x: p.x + (random() - 0.5) * shake * 2, y: p.y + (random() - 0.5) * shake * 2 }));
    const a = wobbly[0];
    const b = wobbly[1];
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const extra = random() * over;
    const start = { x: a.x - ((b.x - a.x) / len) * extra, y: a.y - ((b.y - a.y) / len) * extra };
    stroke(ctx, [start, ...wobbly.slice(1)], swell(width * (pass === 0 ? 1 : 0.55) * (0.85 + random() * 0.3), peak + (random() - 0.5) * 0.2, 0.18), color, alpha * (pass === 0 ? 1 : 0.6));
  }
}

/** Una sombra a rayas: trazos cortos que nacen a lo largo de una linea y van todos hacia el mismo lado. */
function hatch(pen: Pen, along: readonly Pt[], angle: number, length: number, count: number, width = 0.42, alpha = 0.62): void {
  const line = sampleCurve(along, 8);
  for (let i = 0; i < count; i++) {
    const t = (i + 0.3 + pen.random() * 0.4) / count;
    const from = line[Math.min(line.length - 1, Math.floor(t * line.length))];
    const len = length * (0.55 + pen.random() * 0.6) * (0.55 + 0.45 * Math.sin(t * Math.PI));
    const turn = angle + (pen.random() - 0.5) * 0.14;
    const mid = { x: from.x + Math.cos(turn) * len * 0.5 + 0.3, y: from.y + Math.sin(turn) * len * 0.5 + 0.3 };
    ink(pen, [from, mid, { x: from.x + Math.cos(turn) * len, y: from.y + Math.sin(turn) * len }], width, { shake: 0.12, alpha, peak: 0.3, over: 0 });
  }
}

/** El papel: crema, mas tostado por los bordes, con fibras, una doblez y un cerco de humedad. */
function paintPaper(ctx: Ctx, random: () => number): void {
  const { x, y, w, h } = SKETCH_SHEET;
  ctx.fillStyle = '#e9dfc6';
  ctx.fillRect(x, y, w, h);
  softSpot(ctx, x + w * 0.42, y + h * 0.4, w * 0.8, h * 0.62, '250, 244, 226', 0.8);
  for (const [cx, cy, r] of [[-0.1, -0.05, 100], [1.1, 0, 86], [-0.05, 1.05, 104], [1.08, 1.04, 120]] as const) softSpot(ctx, x + w * cx, y + h * cy, r, r, '150, 112, 62', 0.4);
  for (let i = 0; i < 260; i++) {
    const px = x + random() * w;
    const py = y + random() * h;
    const angle = random() * Math.PI;
    const len = 0.6 + random() * 2.6;
    stroke(ctx, [{ x: px, y: py }, { x: px + Math.cos(angle) * len, y: py + Math.sin(angle) * len }], () => 0.22, random() < 0.5 ? '#8f774d' : '#fffaf0', 0.32);
  }
  // El cerco de un vaso, abajo a la izquierda, y la doblez del medio.
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(x + 17 + i * 0.4, y + h - 9, 21 - i * 0.7, 0, Math.PI * 2);
    ctx.lineWidth = 0.9 - i * 0.2;
    ctx.strokeStyle = 'rgba(138, 96, 48, 0.2)';
    ctx.stroke();
  }
  ctx.restore();
  const fold = y + h * 0.63;
  const crease = ctx.createLinearGradient(0, fold - 3, 0, fold + 3);
  crease.addColorStop(0, 'rgba(120, 96, 60, 0)');
  crease.addColorStop(0.48, 'rgba(120, 96, 60, 0.26)');
  crease.addColorStop(0.54, 'rgba(255, 252, 240, 0.7)');
  crease.addColorStop(1, 'rgba(255, 252, 240, 0)');
  ctx.fillStyle = crease;
  ctx.fillRect(x, fold - 3, w, 6);
}

/** El encaje a lapiz, que nadie borro: el ovalo de la cabeza, el eje y las alturas de ojos, nariz y boca. */
function paintGuides(pen: Pen): void {
  const pencil = { color: PENCIL, alpha: 0.36, shake: 0.5, peak: 0.5 };
  for (let k = 0; k < 3; k++) {
    const oval: Pt[] = [];
    for (let i = 0; i <= 13; i++) {
      const a = -1.9 + k * 0.7 + (i / 12) * Math.PI * 2;
      oval.push({ x: Math.cos(a) * (32 + k * 0.7), y: -580 + Math.sin(a) * (46.5 - k * 0.6) });
    }
    ink(pen, oval, 0.4, pencil);
  }
  ink(pen, pts([0.6, -640], [0, -590], [-0.4, -520]), 0.4, pencil);
  for (const [y, reach] of [[-578, 45], [-560, 27], [-552, 24], [-590, 38]] as const) ink(pen, pts([-reach, y + 0.6], [0, y], [reach, y - 0.4]), 0.36, pencil);
}

function paintEyes(pen: Pen, detailed: boolean): void {
  const { ctx } = pen;
  for (const side of [-1, 1]) {
    const at = (list: readonly Pt[]) => (side > 0 ? [...list] : across(list));
    const { x, y, iris } = MOIRA_EYE;
    // El iris: rayitas hacia el centro y la pupila con su brillo sin entintar.
    ctx.save();
    ctx.beginPath();
    smoothPath(ctx, [...at(FEATURES.lidTop), ...at(FEATURES.lidBottom).slice(1, -1)], true);
    ctx.clip();
    for (let i = 0; i < 15; i++) {
      const a = (i / 15) * Math.PI * 2 + pen.random() * 0.2;
      ink(pen, [{ x: x * side + Math.cos(a) * iris, y: y + Math.sin(a) * iris }, { x: x * side + Math.cos(a) * iris * 0.5, y: y + Math.sin(a) * iris * 0.5 }], 0.34, { shake: 0.08, alpha: 0.75 });
    }
    const ring: Pt[] = Array.from({ length: 10 }, (_, i) => ({ x: x * side + Math.cos((i / 9) * 6.4) * iris, y: y + Math.sin((i / 9) * 6.4) * iris }));
    ink(pen, ring, 0.55, { shake: 0.1 });
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(x * side, y, 1.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f6efdc';
    ctx.beginPath();
    ctx.arc(x * side - 0.8, y - 0.9, 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ink(pen, at(FEATURES.lidTop), 1.25, { passes: 2, shake: 0.18, peak: 0.65 });
    ink(pen, at(FEATURES.lidBottom), 0.5, { shake: 0.18, alpha: 0.7 });
    if (!detailed) continue;
    ink(pen, at(FEATURES.crease), 0.5, { shake: 0.2, alpha: 0.75 });
    ink(pen, at(FEATURES.brow), 1.15, { passes: 3, shake: 0.28, alpha: 0.7, over: 0.4 });
  }
}

/** El borde del cuello del lado de la sombra: de ahi salen sus rayas. */
const NECK_SHADE = pts([10.8, -534], [11, -526], [13.4, -517], [20, -510]);

/** La cara: el contorno a dos pasadas, la nariz de un trazo, la boca y las sombras a rayas del lado de la penumbra. */
function paintFeatures(pen: Pen, full: boolean): void {
  ink(pen, across(FACE_SIDE.slice(3)), 0.85, { passes: 2, shake: 0.45 });
  ink(pen, FACE_SIDE.slice(3), 1.1, { passes: 2, shake: 0.45 });
  ink(pen, across(FEATURES.noseSide.slice(1)), 0.6, { shake: 0.2, alpha: 0.8, peak: 0.75 });
  ink(pen, FEATURES.noseBase, 0.75, { shake: 0.15 });
  ink(pen, FEATURES.noseSide.slice(4), 0.6, { shake: 0.15 });
  // La penumbra: rayas largas y finas del pelo hacia la mejilla, junto a la nariz y, en el cuello, de su borde hacia dentro.
  hatch(pen, pts([3.2, -581], [2.8, -573], [3.6, -566]), 0.9, 4, 8, 0.32, 0.5);
  hatch(pen, FACE_SIDE.slice(4, 8), Math.PI - 0.62, 11, 19, 0.32, 0.5);
  hatch(pen, NECK_SHADE, Math.PI - 0.5, 11, 13, 0.34, 0.55);
  if (!full) return;
  // La cara entera se sombrea mas: una segunda trama cruzada, la otra mejilla y las sienes.
  hatch(pen, FACE_SIDE.slice(4, 8), Math.PI + 0.25, 12, 17, 0.3, 0.42);
  hatch(pen, across(FACE_SIDE.slice(4, 7)), 0.62, 7, 11, 0.3, 0.4);
  hatch(pen, pts([14, -612], [22, -602], [26.4, -588]), Math.PI - 0.62, 11, 14, 0.3, 0.42);
  hatch(pen, NECK_SHADE, Math.PI + 0.3, 11, 12, 0.3, 0.42);
}

function paintMouth(pen: Pen, full: boolean): void {
  ink(pen, FEATURES.mouth, 0.95, { passes: 2, shake: 0.14 });
  ink(pen, FEATURES.lipTop, 0.5, { shake: 0.14, alpha: 0.75 });
  ink(pen, FEATURES.lipBottom.slice(1, -1), 0.65, { shake: 0.14, alpha: 0.8 });
  if (!full) return;
  // Los labios, con una aguada de tinta: el de arriba, mas oscuro.
  const { ctx } = pen;
  for (const [edge, alpha] of [[FEATURES.lipTop, 0.42], [[...FEATURES.lipBottom].reverse(), 0.22]] as const) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = INK;
    ctx.beginPath();
    smoothPath(ctx, [...edge, ...[...FEATURES.mouth].reverse().slice(1, -1)], true, 0.9);
    ctx.fill();
    ctx.restore();
  }
}

/** Un mechon de pelo a trozos: cada uno con su presion, y aire entre ellos. */
function strand(pen: Pen, along: readonly Pt[], heavy: boolean): void {
  const { random } = pen;
  for (let from = 0; from < along.length - 3; ) {
    const to = Math.min(along.length, from + 9 + Math.floor(random() * 22));
    const piece = along.slice(from, to).filter((_, i, all) => i % 4 === 0 || i === all.length - 1);
    if (piece.length > 1) ink(pen, piece, heavy ? 0.95 : 0.55, { shake: 0.32, alpha: heavy ? 0.9 : 0.68 });
    from = to - (random() < 0.6 ? 2 : -2);
  }
}

/** La linea de los hombros: lo que cae por detras acaba en ella. */
const overShoulder = (p: Pt) => p.y > lerp(-516, -491, Math.min(1, Math.max(0, (Math.abs(p.x) - 14) / 58)));

const until = (line: readonly Pt[], stop: (p: Pt) => boolean): readonly Pt[] => {
  const end = line.findIndex(stop);
  return end < 0 ? line : line.slice(0, end);
};

/** El pelo de hoy cae entero por detras: se ve su borde, la raya y unos cables a los lados de la cara y del cuello. */
function paintHairBehind(pen: Pen): void {
  for (const side of [-1, 1]) {
    for (const [k, narrow] of [1, 0.95, 0.88, 0.8].entries()) {
      const line = sampleCurve(STRAIGHT_FRONT.map((p) => ({ x: p.x * side * narrow, y: p.y + (1 - narrow) * 14 })), 6);
      strand(pen, until(line.filter((p) => k === 0 || Math.abs(p.x) > 33 || p.y > -556), overShoulder), k === 0);
    }
    for (const x of [15, 19, 24, 29, 34]) strand(pen, sampleCurve(pts([side * (x + 6), -551 - x * 0.5], [side * (x + 4), -530], [side * (x + 6), -511 + x * 0.12]), 8), false);
  }
}

function paintHair(pen: Pen, parts: MoiraParts): void {
  if (parts.hair === 'today') {
    paintHairBehind(pen);
    return;
  }
  const bottom = SKETCH_SHEET.y + SKETCH_SHEET.h;
  const below = (p: Pt) => p.y > bottom + 10;
  for (const lock of moiraLocks(parts.hair, 'front')) {
    const stop = lock.inFront ? below : overShoulder;
    lock.cables.forEach((line, k) => strand(pen, until(sampleCurve(line, 5), stop), k % 4 === 0));
    if (parts.hair !== 'braids') continue;
    for (const lobe of braidLobes(lock.center)) {
      if (stop(lobe.outline[4])) continue;
      pen.ctx.beginPath();
      smoothPath(pen.ctx, lobe.outline, true);
      pen.ctx.fillStyle = '#efe6cf';
      pen.ctx.fill();
      ink(pen, [...lobe.outline, lobe.outline[0]], 0.8, { shake: 0.25 });
      for (const line of lobe.cables) ink(pen, line, 0.45, { shake: 0.25, alpha: 0.7 });
    }
  }
}

/** Los hombros y el cuello, apenas apuntados: el dibujo se queda sin acabar. Con mangas, asoma el fruncido del bullon. */
function paintShoulders(pen: Pen, hands: MoiraHands): void {
  for (const side of [-1, 1]) {
    const at = (list: readonly Pt[]) => (side > 0 ? [...list] : across(list));
    if (hands !== 'thread' && hands !== 'still') {
      ink(pen, at(pts([10.6, -540], [11, -528], [14, -516], [32, -508], [58, -501])), 0.95, { passes: 2, shake: 0.6 });
      ink(pen, at([...PUFF, PUFF[0]]), 0.95, { passes: 2, shake: 0.6 });
      for (const pleat of PLEATS) ink(pen, at(pleat), 0.6, { passes: 2, shake: 0.5, alpha: 0.7, peak: 0.2 });
      continue;
    }
    ink(pen, at(pts([10.6, -540], [11, -528], [14, -516], [32, -508], [58, -501], [73, -491])), 0.95, { passes: 2, shake: 0.6 });
    ink(pen, at(pts([72, -492], [77, -474], [76, -456])), 0.7, { shake: 0.8, alpha: 0.6 });
  }
  ink(pen, pts([-22, -508], [-10, -497], [0, -494], [10, -497], [22, -508]), 0.6, { passes: 2, shake: 0.6, alpha: 0.6 });
}

/** El hilo de la mejilla, a puntadas, y al margen la nota de quien lo dibujo: una flecha y dos renglones que no se leen. */
function paintSeam(pen: Pen): void {
  for (const line of [FEATURES.thread, FEATURES.neckThread]) {
    const along = sampleCurve(line, 6);
    for (let i = 0; i + 3 < along.length; i += 5) ink(pen, [along[i], along[i + 3]], 1.3, { shake: 0.1, over: 0 });
  }
  const { random } = pen;
  ink(pen, pts([57, -583], [44, -577], [31, -569], [21, -563]), 0.5, { shake: 0.3, alpha: 0.75 });
  ink(pen, pts([24.4, -567.4], [21, -563], [26, -562.6]), 0.55, { shake: 0.2, alpha: 0.8 });
  for (const [row, words] of [[6, 4, 8], [9, 5]].entries()) {
    let x = 50;
    for (const letters of words) {
      const scrawl: Pt[] = [];
      for (let i = 0; i <= letters; i++) scrawl.push({ x: (x += 0.5 + random() * 0.9), y: -592 + row * 5.4 + (i % 2 ? -1 : 0.8) * (random() < 0.25 ? 2.2 : 0.4 + random() * 0.7) });
      ink(pen, scrawl, 0.45, { shake: 0.15, alpha: 0.8 });
      x += 1.8;
    }
  }
}

/** Pinta la hoja entera en `width` x `height`, con (0, 0) en su esquina. Siempre sale el mismo dibujo. */
export function paintMoiraSketch(ctx: Ctx, parts: MoiraParts, width: number, height: number): void {
  const { x, y, w, h } = SKETCH_SHEET;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, height);
  ctx.clip();
  ctx.scale(width / w, height / h);
  ctx.translate(-x, -y);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const pen: Pen = { ctx, random: seeded(1971) };
  paintPaper(ctx, pen.random);
  paintGuides(pen);
  paintShoulders(pen, parts.hands);
  const full = parts.face === 'full';
  if (parts.face === 'minimal') {
    // Solo ojos y boca: el resto de la cara se queda en el ovalo de encaje.
    ink(pen, across(FACE_SIDE.slice(5)), 0.6, { shake: 0.6, alpha: 0.6 });
    ink(pen, FACE_SIDE.slice(5), 0.6, { shake: 0.6, alpha: 0.6 });
  } else paintFeatures(pen, full);
  paintMouth(pen, full);
  paintEyes(pen, parts.face !== 'minimal');
  paintHair(pen, parts);
  paintSeam(pen);
  ctx.restore();
}
