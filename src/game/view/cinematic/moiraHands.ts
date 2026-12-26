/**
 * Los brazos y las manos de Moira (T-095, MO-04): sus poses, que se cambian por separado del pelo y de la cara. Quietas, como
 * en la silueta de hoy (`still`), o con un hilo entre los dedos (`thread`). Y tres con mangas de vestido antiguo, abullonadas
 * hasta el codo y con puno de volante, y manos mas grandes: con el hilo (`sleeves`), dando una orden (`command`) e intentando
 * coger a quien mira (`reach`, que se acerca con `near`). Sin Phaser: Canvas 2D.
 */
import { AI_COLORS, ARM_DOWN, flip, limbPath, type AiLook, type AiView, type Limb } from './aiArt';
import { type Ctx, type Pt, lerp, smoothPath } from './geometry';
import { across, pts, sampleCurve, softSpot, stroke, swell } from './moiraKit';

export type MoiraHands = 'thread' | 'still' | 'sleeves' | 'command' | 'reach';

/** Las poses con mangas. */
type Sleeved = Exclude<MoiraHands, 'thread' | 'still'>;
const isSleeved = (hands: MoiraHands): hands is Sleeved => hands !== 'thread' && hands !== 'still';

/** Donde va una mano: su muneca, hacia donde apunta y cuanto mide respecto al dibujo de `HAND`. */
interface HandSpot {
  readonly x: number;
  readonly y: number;
  readonly angle: number;
  readonly size: number;
}
type Side = 'high' | 'low';

/** Las dos manos del hilo, una mas alta que la otra. Con mangas miden lo que su cara pide, contando las puntas. */
export const HAND_SPOTS: Readonly<Record<'thread' | 'sleeves', Readonly<Record<Side, HandSpot>>>> = {
  thread: { high: { x: 50, y: -404, angle: Math.PI + 0.72, size: 1 }, low: { x: -50, y: -374, angle: -0.14, size: 1 } },
  sleeves: { high: { x: 57, y: -424, angle: Math.PI + 0.86, size: 1.32 }, low: { x: -59, y: -371, angle: 0.06, size: 1.32 } },
};

/** Los brazos con el hilo: los codos fuera y los antebrazos hacia delante. */
const ARMS_THREAD: readonly Limb[] = [
  { line: pts([65, -487], [81, -465], [89, -432], [88, -406], [74, -398], [52, -403]), widths: [22, 25, 22, 19, 16, 10] },
  { line: pts([-65, -487], [-81, -465], [-90, -426], [-89, -392], [-74, -378], [-52, -374]), widths: [22, 25, 22, 19, 16, 10] },
];
const ARMS_STILL: readonly Limb[] = [ARM_DOWN, flip(ARM_DOWN)];

/** El bullon de la manga, del hombro al codo: el de la derecha de la imagen; el otro es su reflejo. */
export const PUFF = pts([57, -503], [70, -513], [92, -513], [112, -499], [123, -474], [123, -444], [113, -418], [98, -401], [84, -404], [73, -424], [65, -448], [59, -476]);
/** El brazo que cae al lado del cuerpo mientras el otro hace el gesto. */
const FOREARM_DOWN: Limb = { line: pts([-103, -424], [-105, -400], [-102, -372], [-98, -344]), widths: [20, 25, 20, 14] };
/** Los antebrazos cenidos, del codo a la muneca. El que viene hacia quien mira (`reach`) se calcula con su mano. */
const FOREARMS: Readonly<Record<Sleeved, readonly Limb[]>> = {
  sleeves: [
    { line: pts([103, -424], [97, -408], [82, -409], [62, -421]), widths: [20, 25, 21, 15] },
    { line: pts([-103, -420], [-98, -400], [-83, -386], [-63, -373]), widths: [20, 25, 21, 15] },
  ],
  // Se ensancha hacia la mano: viene hacia delante.
  command: [{ line: pts([100, -432], [106, -414], [122, -402], [140, -391]), widths: [22, 27, 26, 23] }, FOREARM_DOWN],
  reach: [FOREARM_DOWN],
};

/** Los pliegues del bullon: nacen fruncidos en la costura del hombro y en la del codo, y se pierden hacia el centro. */
export const PLEATS: readonly (readonly Pt[])[] = [
  pts([62, -503], [76, -505], [92, -499], [104, -486]),
  pts([60, -495], [76, -494], [92, -482], [102, -464]),
  pts([60, -485], [74, -480], [87, -464], [94, -446]),
  pts([62, -474], [72, -466], [80, -452], [84, -438]),
  pts([106, -409], [112, -424], [114, -442], [111, -458]),
  pts([99, -404], [103, -420], [103, -436], [100, -450]),
  pts([91, -404], [92, -418], [90, -430], [86, -442]),
];

/** La costura del hombro y la del codo: puntadas de luz, como la de su mejilla. */
const SEAMS: readonly (readonly Pt[])[] = [pts([57, -502], [59, -488], [60, -472], [65, -450]), pts([85, -405], [92, -401], [100, -402], [110, -414])];

/** Una mano hacia +x, con la muneca en (0, 0): la palma, el pulgar y cuatro dedos. */
const HAND: readonly Limb[] = [
  { line: pts([-4, 0], [5, 0], [13, -0.5]), widths: [9.5, 12, 11.5] },
  { line: pts([4, -4], [10, -9.5], [17, -12]), widths: [4.8, 4, 2.6] },
  { line: pts([13, 4], [20, 7], [25, 10.6]), widths: [3.6, 3, 2] },
  { line: pts([15, 1.6], [24, 3.4], [31, 6]), widths: [4, 3.3, 2.2] },
  { line: pts([15.5, -1.2], [25.5, -1.8], [34, 0]), widths: [4.2, 3.5, 2.3] },
  { line: pts([14, -4], [23.5, -6.4], [31.5, -5.8]), widths: [4.1, 3.4, 2.3] },
];
/** Lo que mide `HAND` de la muneca a la punta del dedo mas largo. */
export const HAND_LENGTH = 36;

/**
 * Las manos de las mangas: estilizadas, con la palma estrecha y los dedos largos, que se afilan hasta acabar en punta. La una
 * no se dibuja: es la propia punta del dedo. Una pieza que acaba en `POINT` de ancho se pinta en pico (`partPath`).
 */
const POINT = 0.3;
const PALM: Limb = { line: pts([-4, 0], [5, 0], [13, -0.5]), widths: [8, 10, 9.4] };

/** La del hilo: los dedos abiertos. */
const SLIM: readonly Limb[] = [
  PALM,
  { line: pts([4, -3.4], [10, -8], [17, -10.8], [26.5, -11.4]), widths: [4.2, 3.4, 2.6, POINT] },
  { line: pts([8.6, 2], [19, 6.2], [24.4, 9.2], [31.6, 14]), widths: [3.2, 2.6, 2, POINT] },
  { line: pts([9, 0.8], [23, 2.8], [30, 5.2], [39.6, 9.4]), widths: [3.5, 2.8, 2.2, POINT] },
  { line: pts([9, -0.7], [25, -1.5], [33, -0.4], [44, 2.6]), widths: [3.6, 2.9, 2.3, POINT] },
  { line: pts([8.6, -2.3], [23, -5.6], [31, -5.6], [41.6, -3.8]), widths: [3.6, 2.9, 2.3, POINT] },
];
/** Lo que mide `SLIM` de la muneca a la punta. */
export const SLIM_LENGTH = 46;

/** La mano que ordena, con el dorso a la vista: el indice estirado y los demas dejandose caer. */
const POINTING: readonly Limb[] = [
  { line: pts([7.6, 1.8], [17, 7], [20.8, 13.4], [21, 21.4]), widths: [3.2, 2.7, 2.1, POINT] },
  { line: pts([8.4, 0.6], [21.4, 4.4], [26.2, 10.8], [27.6, 20]), widths: [3.5, 2.9, 2.3, POINT] },
  { line: pts([8.6, -0.8], [24.6, 0.9], [31.2, 5.8], [35.4, 14.6]), widths: [3.6, 3, 2.4, POINT] },
  PALM,
  { line: pts([2.6, -2.6], [10, -7.2], [18, -10], [27.4, -11.4]), widths: [4.2, 3.4, 2.5, POINT] },
  { line: pts([8, -2.2], [24, -4], [35.4, -3.4], [49.6, -0.8]), widths: [3.8, 3, 2.4, POINT] },
];

/** La mano caida, relajada: los dedos juntos y algo doblados. */
const RESTING: readonly Limb[] = [
  { line: pts([8.4, 2], [20, 4.6], [26, 3.8], [33.4, 1.2]), widths: [3.2, 2.7, 2, POINT] },
  { line: pts([9, 0.8], [24, 2], [31, 0.7], [40, -2.6]), widths: [3.5, 2.8, 2.2, POINT] },
  { line: pts([9, -0.7], [25, -1], [33, -2.7], [42.6, -6.2]), widths: [3.6, 2.9, 2.3, POINT] },
  { line: pts([8.6, -2.3], [23, -4.3], [30, -6.2], [38.6, -10]), widths: [3.6, 2.9, 2.2, POINT] },
  PALM,
  { line: pts([4, -3.6], [11, -7.4], [18, -9], [26, -9.4]), widths: [4.2, 3.4, 2.5, POINT] },
];

/** La mano abierta que viene hacia quien mira, con la palma en (0, 0) y los dedos hacia arriba, arqueados como para cerrarse. */
const GRASP: readonly Limb[] = [
  { line: pts([0.6, 24], [0.6, 12], [0, 1]), widths: [13, 22, 24] },
  { line: pts([-3, 13], [-13, 7.4], [-22.6, -2.4], [-28, -15.4], [-26.4, -33]), widths: [12, 9, 6.8, 5.4, POINT] },
  { line: pts([6.6, 2], [14, -8.4], [21.4, -20], [26.4, -32.4], [25, -51]), widths: [10, 6.8, 5.6, 4.6, POINT] },
  { line: pts([3.8, -2], [8.4, -19], [13.2, -37], [15.6, -53.4], [11.2, -76]), widths: [10, 7.2, 6, 5, POINT] },
  { line: pts([-0.8, -3], [-1.6, -22], [-2, -42], [-1, -60], [-2.4, -85]), widths: [10, 7.4, 6.2, 5.2, POINT] },
  { line: pts([-5, -2], [-11, -18], [-17, -35], [-20, -51], [-16.2, -73]), widths: [10, 7.2, 6, 5, POINT] },
];
/** Las cuatro manos de las mangas. La primera o la quinta pieza es la palma; las demas, dedos. */
export const POINTED_HANDS: Readonly<Record<string, readonly Limb[]>> = { slim: SLIM, pointing: POINTING, resting: RESTING, grasp: GRASP };

/** Las rayas de la palma y los pliegues de los nudillos, muy finos. */
const GRASP_LINES: readonly (readonly Pt[])[] = [
  pts([-8, 0], [-2.6, 6], [-2, 17]),
  pts([-9, -1], [-1, 1], [8.6, -2.4]),
  pts([-19, -34.4], [-17, -35.4], [-14.8, -34.8]),
  pts([-4.4, -41.4], [-2, -42.4], [0.4, -41.6]),
  pts([11, -36], [13.2, -37.2], [15.6, -36.8]),
  pts([19.6, -19], [21.4, -20.2], [23.6, -19.6]),
];

/** Las poses con una mano caida. */
const HAND_DOWN: HandSpot = { x: -98, y: -341, angle: Math.PI / 2 + 0.04, size: 1.3 };
/** La mano que da la orden: hacia delante y un poco hacia abajo. Mas grande, porque esta mas cerca. */
const HAND_COMMAND: HandSpot = { x: 143, y: -389, angle: 0.62, size: 1.65 };

/** La mano que se acerca: de medio extendida (`near` 0) a encima de quien mira (1), sin taparle nunca el otro ojo. */
export function graspSpot(near: number): HandSpot {
  const k = Math.min(1, Math.max(0, near));
  return { x: lerp(80, 47, k), y: lerp(-436, -468, k), angle: lerp(0.16, -0.14, k), size: lerp(0.86, 1.6, k) };
}
/** Lo cerca que esta en su pose, cuando nadie la mueve. */
export const NEAR_AT_REST = 0.24;

const EDGE = '150, 240, 205';
const CLOTH = '#0d0d15';

/** Una pieza de una mano. Si acaba en punta, sus dos bordes se juntan en un pico; si no, como un brazo de la silueta. */
function partPath(ctx: Ctx, limb: Limb): void {
  const { line, widths } = limb;
  const last = line.length - 1;
  if (widths[last] > POINT) {
    limbPath(ctx, limb);
    return;
  }
  const beside = (sign: number): Pt[] =>
    line.slice(0, last).map((p, i) => {
      const a = line[Math.max(0, i - 1)];
      const b = line[i + 1];
      const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const half = (widths[i] / 2) * sign;
      return { x: p.x - ((b.y - a.y) / len) * half, y: p.y + ((b.x - a.x) / len) * half };
    });
  // Cada borde es su propia curva hasta la punta: en una sola, el pico saldria redondeado.
  const up = sampleCurve([...beside(1), line[last]], 6);
  const down = sampleCurve([...beside(-1), line[last]], 6).reverse();
  ctx.moveTo(up[0].x, up[0].y);
  for (const p of [...up.slice(1), ...down]) ctx.lineTo(p.x, p.y);
  ctx.closePath();
}

/** Dos circulos unidos por sus tangentes: un antebrazo en escorzo, que no se dobla ni saca picos por corto que quede. */
export function capsulePath(ctx: Ctx, a: Pt, ra: number, b: Pt, rb: number): void {
  const along = Math.atan2(b.y - a.y, b.x - a.x);
  const far = Math.max(Math.hypot(b.x - a.x, b.y - a.y), Math.abs(ra - rb) + 0.01);
  const open = Math.acos((ra - rb) / far);
  ctx.arc(a.x, a.y, ra, along + open, along - open + Math.PI * 2);
  ctx.arc(b.x, b.y, rb, along - open, along + open);
  ctx.closePath();
}

type Shape = (ctx: Ctx) => void;

/** Un camino puesto en el sitio de una mano. */
const placed = (spot: HandSpot, limb: Limb): Shape => (ctx) => {
  ctx.save();
  ctx.translate(spot.x, spot.y);
  ctx.rotate(spot.angle);
  ctx.scale(spot.size, spot.size);
  partPath(ctx, limb);
  ctx.restore();
};

/** Un camino visto desde el otro lado: de espaldas, su brazo izquierdo queda a la izquierda. */
const mirrored = (shape: Shape): Shape => (ctx) => {
  ctx.save();
  ctx.scale(-1, 1);
  shape(ctx);
  ctx.restore();
};

/** Las piezas de los brazos que forman parte de la silueta, para su borde de contraluz. */
export function armShapes(hands: MoiraHands, view: AiView): readonly Shape[] {
  const limbs = (list: readonly Limb[]) => list.map((limb): Shape => (ctx) => limbPath(ctx, limb));
  const shapes: Shape[] = [];
  if (hands === 'still') shapes.push(...limbs(ARMS_STILL));
  else if (hands === 'thread') shapes.push(...limbs(ARMS_THREAD));
  else {
    shapes.push(...limbs(FOREARMS[hands]), (ctx) => smoothPath(ctx, PUFF, true), (ctx) => smoothPath(ctx, across(PUFF), true));
    // De frente, las manos se pintan aparte y con un borde fino: el del cuerpo les romaria las puntas.
    if (view === 'back' && hands !== 'sleeves') shapes.push(...RESTING.map((limb) => placed(HAND_DOWN, limb)));
    if (view === 'back' && hands === 'command') shapes.push(...POINTING.map((limb) => placed(HAND_COMMAND, limb)));
  }
  return view === 'back' ? shapes.map(mirrored) : shapes;
}

/** Un punto de una mano puesto en la figura: para enganchar el hilo a los dedos. */
function onHand(spot: HandSpot, x: number, y: number): Pt {
  const { angle, size } = spot;
  return { x: spot.x + (x * Math.cos(angle) - y * Math.sin(angle)) * size, y: spot.y + (x * Math.sin(angle) + y * Math.cos(angle)) * size };
}

/** Pone el lienzo en el sitio de una mano y pinta alli. */
function atHand(ctx: Ctx, spot: HandSpot, paint: () => void): void {
  ctx.save();
  ctx.translate(spot.x, spot.y);
  ctx.rotate(spot.angle);
  ctx.scale(spot.size, spot.size);
  paint();
  ctx.restore();
}

/** Una mano, con su borde fino de luz. `lit`: la que sale fuera de su silueta, que lleva tambien el resplandor del cuerpo. */
function paintHand(ctx: Ctx, spot: HandSpot, look: AiLook, shape: readonly Limb[], lit = false): void {
  ctx.save();
  ctx.translate(spot.x, spot.y);
  ctx.rotate(spot.angle);
  ctx.scale(spot.size, spot.size);
  // A inglete, para que el borde tambien acabe en punta.
  ctx.lineJoin = 'miter';
  ctx.miterLimit = 12;
  if (lit && look.glows) {
    ctx.shadowColor = AI_COLORS.light;
    ctx.shadowBlur = 12;
  }
  ctx.lineWidth = 1.5 / spot.size ** 0.5;
  ctx.strokeStyle = look.rim ? `rgba(${EDGE}, 0.7)` : AI_COLORS.bodyEdge;
  for (const part of shape) {
    ctx.beginPath();
    partPath(ctx, part);
    ctx.stroke();
  }
  if (lit) ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#0f1118';
  for (const part of shape) {
    ctx.beginPath();
    partPath(ctx, part);
    ctx.fill();
  }
  ctx.restore();
}

/** El hilo: tenso de una mano a la otra, con una vuelta en los dedos, y la punta que cae de la de abajo. */
function paintHandThread(ctx: Ctx, { high, low }: Readonly<Record<Side, HandSpot>>, look: AiLook, part: 'between' | 'loops'): void {
  const from = onHand(high, 25, -1);
  const to = onHand(low, 25, 0);
  // La punta suelta cae a plomo, mida lo que mida la mano.
  const drop = onHand(low, 22, 4);
  const lines: Pt[][] =
    part === 'between'
      ? [
          [from, { x: (from.x + to.x) / 2 + 0.6, y: (from.y + to.y) / 2 + 1.6 }, to],
          [drop, { x: drop.x + 1, y: drop.y + 12 }, { x: drop.x - 3, y: drop.y + 36 }, { x: drop.x - 1, y: drop.y + 62 }, { x: drop.x - 5, y: drop.y + 88 }],
          [onHand(high, 24, 4), onHand(high, 15, 9), onHand(high, 4, 8)],
        ]
      : [
          [onHand(high, 25.4, -7.4), onHand(high, 27.4, -2), onHand(high, 26, 4.4)],
          [onHand(high, 21, -7), onHand(high, 22.6, -2), onHand(high, 21.4, 4)],
          [onHand(low, 24, -7.4), onHand(low, 26, -2), onHand(low, 24.4, 5)],
          [onHand(low, 20, -7), onHand(low, 21.6, -1.6), onHand(low, 20, 4.6)],
        ];
  for (const line of lines) {
    if (look.glows) stroke(ctx, line, part === 'between' ? () => 6 : swell(5, 0.5, 0), 'rgba(125, 255, 192, 0.16)');
    stroke(ctx, line, part === 'between' ? () => 1.5 : swell(1.4), AI_COLORS.light);
    stroke(ctx, line, () => 0.5, AI_COLORS.lightCore);
  }
}

/** Los antebrazos sin manga cruzan por delante del vestido: su borde se ve de los codos a las manos y se pierde hacia el hombro. */
function paintBareForearms(ctx: Ctx, look: AiLook): void {
  if (!look.rim) return;
  const edge = ctx.createLinearGradient(0, -452, 0, -408);
  edge.addColorStop(0, `rgba(${EDGE}, 0)`);
  edge.addColorStop(1, `rgba(${EDGE}, 0.55)`);
  for (const arm of ARMS_THREAD) {
    ctx.beginPath();
    limbPath(ctx, arm);
    ctx.lineWidth = 2;
    ctx.strokeStyle = edge;
    ctx.stroke();
    ctx.fillStyle = AI_COLORS.body;
    ctx.fill();
  }
}

/** Una pieza de tela sobre el vestido: su borde, el relleno y, por dentro, lo que pinte `inside`, recortado a ella. */
function cloth(ctx: Ctx, path: (ctx: Ctx) => void, look: AiLook, inside?: () => void): void {
  ctx.beginPath();
  path(ctx);
  ctx.lineWidth = 2;
  ctx.strokeStyle = look.rim ? `rgba(${EDGE}, 0.5)` : AI_COLORS.bodyEdge;
  ctx.stroke();
  ctx.fillStyle = CLOTH;
  ctx.fill();
  if (!inside) return;
  ctx.save();
  ctx.clip();
  inside();
  ctx.restore();
}

/** Una costura: puntadas cortas de luz. */
function paintSeam(ctx: Ctx, line: readonly Pt[], alpha: number): void {
  const along = sampleCurve(line, 8);
  for (let i = 0; i + 2 < along.length; i += 4) stroke(ctx, along.slice(i, i + 3), swell(1, 0.5, 0.5), AI_COLORS.light, alpha);
}

/** El bullon, con la luz resbalando por arriba, los pliegues y las dos costuras. `side`: 1, a la derecha de la imagen. */
function paintPuff(ctx: Ctx, side: 1 | -1, look: AiLook): void {
  const at = (line: readonly Pt[]) => (side > 0 ? [...line] : across(line));
  cloth(ctx, (c) => smoothPath(c, at(PUFF), true), look, () => {
    softSpot(ctx, side * 104, -486, 34, 44, '110, 226, 180', 0.2, side * -0.5);
    softSpot(ctx, side * 80, -508, 32, 14, '110, 226, 180', 0.16);
    for (const pleat of PLEATS) {
      // Cada pliegue: su sombra y, al lado, el filo que coge luz.
      stroke(ctx, at(pleat).map((p) => ({ x: p.x, y: p.y + 1.8 })), swell(3.4, 0.35, 0.2), '#050509', 0.8);
      stroke(ctx, at(pleat), swell(1.2, 0.3, 0.1), AI_COLORS.light, 0.34);
    }
  });
  for (const seam of SEAMS) paintSeam(ctx, at(seam), 0.6);
}

/** El puno: un volante corto que se abre hacia la mano, con el borde ondulado. En el sitio de la mano, por encima. */
function paintCuff(ctx: Ctx, spot: HandSpot, look: AiLook): void {
  const waves = 4;
  const rim: Pt[] = [];
  for (let i = 0; i <= waves * 2; i++) {
    const t = i / (waves * 2);
    rim.push({ x: 4.6 + (i % 2 ? 2.6 : 0) + Math.sin(t * Math.PI) * 1.4, y: lerp(-10.4, 10.4, t) });
  }
  const outline = [...pts([-7.5, 6.6], [-8.4, 0], [-7.5, -6.6]), ...rim].map((p) => onHand(spot, p.x, p.y));
  cloth(ctx, (c) => smoothPath(c, outline, true, 0.8), look);
  for (let i = 1; i < waves * 2; i += 2) {
    const t = i / (waves * 2);
    stroke(ctx, [onHand(spot, -6, lerp(-5.4, 5.4, t)), onHand(spot, 5.4, lerp(-9, 9, t))], swell(1, 0.7), AI_COLORS.light, 0.3);
  }
  paintSeam(ctx, [onHand(spot, -6.6, 6.4), onHand(spot, -7.2, 0), onHand(spot, -6.6, -6.4)], 0.6);
}

/** La mano que intenta coger a quien mira, con su manga: el antebrazo sale del codo y crece hacia la camara. */
export function paintGrasp(ctx: Ctx, near: number, look: AiLook): void {
  const spot = graspSpot(near);
  const { size } = spot;
  const wrist = onHand(spot, 0.6, 23);
  // El antebrazo se ve casi de punta: del codo, en la boca del bullon, a la muneca.
  const elbow = { x: 101, y: -424 };
  cloth(ctx, (c) => capsulePath(c, elbow, 14.5, wrist, 8.4 * size), look);
  const mouth = Array.from({ length: 9 }, (_, i) => {
    const a = -1.5 + (i / 8) * 2.3;
    return { x: elbow.x + Math.cos(a) * 11.6, y: elbow.y + Math.sin(a) * 11.6 };
  });
  paintSeam(ctx, mouth, 0.5);
  // El volante del puno, visto de frente: un ruedo ondulado alrededor de la muneca, detras de la mano.
  const frill = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2;
    const r = i % 2 ? 1.12 : 0.96;
    return onHand(spot, 0.6 + Math.cos(a) * 15 * r, 24 + Math.sin(a) * 8.6 * r);
  });
  cloth(ctx, (c) => smoothPath(c, frill, true), look);
  for (let i = 1; i < 22; i += 2) stroke(ctx, [onHand(spot, 0.6, 22), frill[i]], swell(1.1 * size, 0.8), AI_COLORS.light, 0.22);
  paintHand(ctx, spot, look, GRASP);
  atHand(ctx, spot, () => {
    // La luz de sus ojos cae en la palma, corre por un filo de cada dedo y se queda en la punta.
    softSpot(ctx, -1, 5, 13, 17, '110, 226, 180', 0.18);
    for (const { line } of GRASP.slice(1)) {
      const tip = line[line.length - 1];
      softSpot(ctx, tip.x, tip.y + 7, 4, 11, '125, 255, 192', 0.4);
      stroke(ctx, line.slice(-3), swell(0.9, 0.7), AI_COLORS.light, 0.5);
    }
    for (const line of GRASP_LINES) stroke(ctx, line, swell(0.7), AI_COLORS.light, 0.36);
    // La costura de los cuerpos que imprime, tambien en la muneca (MO-03).
    paintSeam(ctx, pts([-6.4, 18], [-2, 19.8], [3.2, 19.8], [7.6, 18]), 0.75);
  });
}

/** Lo de los brazos que va detras del mechon que le cae por delante (de frente) o encima del vestido (de espaldas). */
export function paintArmsBehind(ctx: Ctx, hands: MoiraHands, view: AiView, look: AiLook): void {
  if (hands === 'thread' && view === 'front') paintBareForearms(ctx, look);
  if (isSleeved(hands) && view === 'back') for (const side of [1, -1] as const) paintPuff(ctx, side, look);
}

/**
 * Las manos y las mangas, por delante de todo: los antebrazos cruzan por delante del mechon. `near`, solo en `reach`: lo
 * cerca que esta la mano, o `null` si la pinta otro (una capa viva que la mueve con `paintGrasp`).
 */
export function paintArmsInFront(ctx: Ctx, hands: MoiraHands, look: AiLook, near: number | null = NEAR_AT_REST): void {
  if (hands === 'still') return;
  if (isSleeved(hands)) {
    for (const arm of FOREARMS[hands]) cloth(ctx, (c) => limbPath(c, arm), look);
    for (const side of [1, -1] as const) paintPuff(ctx, side, look);
  }
  if (hands === 'command' || hands === 'reach') {
    paintHand(ctx, HAND_DOWN, look, RESTING);
    paintCuff(ctx, HAND_DOWN, look);
    if (hands === 'reach' && near !== null) paintGrasp(ctx, near, look);
    if (hands === 'command') {
      paintHand(ctx, HAND_COMMAND, look, POINTING, true);
      paintCuff(ctx, HAND_COMMAND, look);
    }
    return;
  }
  const spots = HAND_SPOTS[hands];
  paintHandThread(ctx, spots, look, 'between');
  for (const spot of [spots.high, spots.low]) {
    paintHand(ctx, spot, look, hands === 'sleeves' ? SLIM : HAND);
    if (hands === 'sleeves') paintCuff(ctx, spot, look);
  }
  paintHandThread(ctx, spots, look, 'loops');
}
