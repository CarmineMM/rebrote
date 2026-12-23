/**
 * El pelo de Moira (T-095, MO-01): los mismos cables de la silueta (`aiArt.ts`) en tres mechones, uno por torre, que se
 * apagan uno a uno. Tres maneras: sueltos (`loose`), en tres trenzas (`braids`) y en un solo haz, como hoy (`today`). El
 * orden de los mechones es el de las torres: Cloto, Laquesis y Atropos. Sin Phaser: Canvas 2D.
 */
import { AI_COLORS, AI_DESIGN, STRAIGHT_BACK, STRAIGHT_FRONT, type AiLook, type AiView } from './aiArt';
import { type Ctx, type Pt, lerp, mirror, seeded, smoothPath } from './geometry';
import { across, pts, sampleCurve } from './moiraKit';

export type MoiraHair = 'loose' | 'braids' | 'today';

/** Lo encendido que esta cada mechon, de 0 (su torre cayo) a 1. */
export type MoiraLocks = readonly [number, number, number];

/** Los mechones con `count` torres en pie: caen en orden, asi que se apaga primero el primero. */
export const locksLit = (count: number): MoiraLocks => [count >= 3 ? 1 : 0, count >= 2 ? 1 : 0, count >= 1 ? 1 : 0];

/** Un mechon: sus cables de la coronilla al suelo, su linea central de la nuca al suelo y las raices que echa. */
export interface MoiraLock {
  readonly center: readonly Pt[];
  readonly cables: readonly (readonly Pt[])[];
  readonly roots: readonly (readonly Pt[])[];
  /** De frente, el que cae por delante del hombro: se pinta sobre el cuerpo. */
  readonly inFront: boolean;
}

/** Un cable apagado pierde el verde: queda gris, como ceniza. */
const DEAD = { cable: '#1f232a', shine: '#434a55' } as const;

/** Cuanta luz lleva cada cable de un mechon encendido: unos pocos tiran del resto, y asi parece pelo y no un tubo. */
const GLINTS = [0.34, 0.95, 0.2, 0.5, 0.16, 1, 0.3, 0.62, 0.18, 0.8, 0.26] as const;

/** Donde empieza a apagarse la luz hacia la cabeza: sube del suelo y arriba llega con menos fuerza. */
const RISE = { full: -430, head: -600, left: 0.42 } as const;

type Paint = string | CanvasGradient;
interface LitPaints {
  readonly body: Paint;
  readonly core: Paint;
}

/** La luz a plena fuerza, para las raices y las trenzas. */
const PLAIN_LIGHT: LitPaints = { body: AI_COLORS.light, core: AI_COLORS.lightCore };

/** Los dos colores de la luz de un cable, mas flojos hacia la cabeza. */
function risingLight(ctx: Ctx): LitPaints {
  const make = (rgb: string) => {
    const gradient = ctx.createLinearGradient(0, RISE.head, 0, RISE.full);
    gradient.addColorStop(0, `rgba(${rgb}, ${RISE.left})`);
    gradient.addColorStop(1, `rgba(${rgb}, 1)`);
    return gradient;
  };
  return { body: make('125, 255, 192'), core: make('230, 255, 244') };
}

/** Un cable: gris si esta muerto; si vive, verde oscuro con su luz (`lit`) y el centro claro. `alive` es el de su mechon. */
function paintCable(ctx: Ctx, points: readonly Pt[], width: number, alive: number, lit: number, paints: LitPaints): void {
  if (points.length < 2) return;
  const base = ctx.globalAlpha;
  const line = (color: Paint, w: number, alpha: number) => {
    if (alpha <= 0) return;
    ctx.globalAlpha = base * alpha;
    ctx.lineWidth = w;
    ctx.strokeStyle = color;
    ctx.stroke();
  };
  ctx.beginPath();
  smoothPath(ctx, points);
  line(DEAD.cable, width, 1);
  line(DEAD.shine, Math.max(0.5, width * 0.26), 1 - alive);
  line(AI_COLORS.cable, width, alive);
  line(AI_COLORS.cableShine, width * 0.42, alive * 0.62);
  line(paints.body, width * 0.52, alive * lit);
  line(paints.core, width * 0.2, alive * lit * lit);
  ctx.globalAlpha = base;
}

/** Lo lejos que se pinta el trazo que hace de molde del resplandor: fuera del lienzo, solo entra su sombra. */
const HALO_AWAY = 4000;

/** El resplandor de un mechon encendido: la sombra difuminada de un solo trazo (una por mechon, no una por cable). */
function paintHalo(ctx: Ctx, line: readonly Pt[], alive: number): void {
  if (alive <= 0) return;
  // La sombra se mide en pixeles del lienzo, no en unidades de la figura.
  const scale = ctx.getTransform?.()?.a ?? 1;
  ctx.save();
  ctx.globalAlpha *= alive * 0.5;
  ctx.shadowColor = AI_COLORS.light;
  ctx.shadowBlur = 30 * scale;
  ctx.shadowOffsetX = HALO_AWAY * scale;
  ctx.translate(-HALO_AWAY, 0);
  ctx.beginPath();
  smoothPath(ctx, line);
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#000';
  ctx.stroke();
  ctx.restore();
}

/** Las lineas centrales, de la nuca al suelo. De espaldas, los tres caen por la espalda, cada uno por su lado. */
const BACK_CENTERS: readonly (readonly Pt[])[] = [
  pts([-31, -520], [-40, -470], [-42, -390], [-44, -290], [-54, -170], [-64, -60], [-68, 2]),
  pts([0, -520], [-1.5, -450], [2, -350], [-1, -240], [2, -130], [0, -50], [0, 6]),
  pts([31, -520], [40, -470], [42, -390], [44, -290], [54, -170], [64, -60], [68, 2]),
];

/**
 * De frente: el primero y el tercero bajan por detras y asoman por fuera de los brazos y del vestido; el segundo le cae por
 * delante del hombro, o no se le veria (el cuerpo tapa la espalda).
 */
const FRONT_CENTERS: readonly (readonly Pt[])[] = [
  pts([57, -506], [82, -440], [97, -350], [100, -250], [106, -140], [116, -50], [123, 0]),
  pts([-41, -520], [-45, -484], [-43, -430], [-37, -350], [-37, -250], [-43, -140], [-51, -50], [-56, 10]),
  pts([-57, -506], [-82, -440], [-97, -350], [-100, -250], [-106, -140], [-116, -50], [-123, 0]),
];

/** El pelo de la cabeza vista de frente, lado derecho: la linea del nacimiento y la de fuera, con los mismos puntos. */
const CAP_INNER = pts([0.4, -623], [8, -615], [19, -605], [26, -591], [28.6, -574], [28.6, -558], [29, -543]);
const CAP_OUTER = pts([0.4, -631], [14, -630.4], [29, -622], [40, -605], [45, -581], [46.5, -557], [49, -535]);
/** Con trenzas el pelo va tirante: abulta menos. */
const TIGHT = 0.9;

/** Un cable por la cabeza, de la raya hacia abajo: `u` va del borde de la cara (0) al de fuera (1). */
const capLine = (u: number, side: number, tight: number): Pt[] => CAP_INNER.map((p, i) => ({ x: side * lerp(p.x, CAP_OUTER[i].x * tight, u), y: lerp(p.y, CAP_OUTER[i].y, u) }));

/** Un cable por la nuca, de la coronilla hacia abajo: `u` va de un lado (-1) al otro (1). */
const napeLine = (u: number, tight: number): Pt[] => pts([6, -629], [26, -620], [38, -600], [41.5, -576], [43, -550]).map((p) => ({ x: p.x * u * tight, y: p.y + Math.abs(u) * (p.y < -615 ? 6 : 0) }));

/** Por donde le cruza la cabeza cada cable (el `i` de `count`) de un mechon, antes de llegar a la nuca o al hombro. */
function headLine(hair: 'loose' | 'braids', view: AiView, lock: number, i: number, count: number): Pt[] {
  const tight = hair === 'braids' ? TIGHT : 1;
  if (view === 'back') return napeLine(-1 + (2 * (lock * count + i)) / (3 * count - 1), tight);
  if (lock === 0) return capLine(i / (count - 1), 1, tight);
  // El otro lado se lo reparten dos mechones: por la cabeza sus cables van de dos en dos, para no apretarse mas que en este.
  const k = Math.floor(i / 2) / Math.floor((count - 1) / 2);
  return lock === 1 ? capLine(k * 0.46, -1, tight) : capLine(0.55 + k * 0.45, -1, tight);
}

/** Las raices de un mechon: salen de su pie hacia fuera por el suelo (y hacia quien mira), con alguna rama. */
function makeRoots(foot: Pt, lean: number, random: () => number): Pt[][] {
  const roots: Pt[][] = [];
  for (let i = 0; i < 5; i++) {
    const dir = lean !== 0 && random() < 0.8 ? Math.sign(lean) : random() < 0.5 ? -1 : 1;
    const reach = (lean === 0 ? 120 : 190) + random() * (lean === 0 ? 170 : 230);
    const forward = 14 + random() * 66;
    const main: Pt[] = [{ x: foot.x + (i - 2) * 2.4, y: foot.y - 6 }];
    for (let s = 1; s <= 6; s++) {
      const t = s / 6;
      main.push({ x: foot.x + dir * reach * t, y: foot.y + forward * Math.sin(t * Math.PI * 0.6) + (random() - 0.5) * 6 });
    }
    roots.push(main);
    const from = main[2 + Math.floor(random() * 3)];
    const len = reach * (0.25 + random() * 0.3);
    roots.push([from, { x: from.x + dir * len * 0.5, y: from.y + 9 }, { x: from.x + dir * len, y: from.y + 12 + random() * 14 }]);
  }
  return roots;
}

const CABLES = GLINTS.length;
/** Lo ancho que es un mechon suelto, de la nuca (0) al suelo (1). */
const lockWidth = (t: number) => lerp(33, 15, t);

/** Los cables de un mechon suelto, enteros: por la cabeza y luego por su linea central, cada uno con una onda propia. */
function looseCables(view: AiView, lock: number, center: readonly Pt[], random: () => number): Pt[][] {
  const line = sampleCurve(center, 2);
  return Array.from({ length: CABLES }, (_, i) => {
    // De frente y a la izquierda de la imagen, el borde de la cara queda del lado de dentro del mechon.
    const u = (-0.9 + (1.8 * i) / (CABLES - 1)) * (view === 'front' && lock > 0 ? -1 : 1);
    const phase = random() * 6;
    const drift = 0.08 + random() * 0.2;
    const fall = line.map((p, k) => {
      const t = k / (line.length - 1);
      return { x: p.x + ((u + Math.sin(t * 7 + phase) * drift * Math.min(1, t * 5)) * lockWidth(t)) / 2, y: p.y };
    });
    return [...headLine('loose', view, lock, i, CABLES), ...fall];
  });
}

/** Los cables que recogen el pelo hasta donde nace cada trenza. */
const braidCables = (view: AiView, lock: number, knot: Pt): Pt[][] =>
  Array.from({ length: CABLES }, (_, i) => [...headLine('braids', view, lock, i, CABLES).slice(0, -1), { x: knot.x + (i / (CABLES - 1) - 0.5) * 9, y: knot.y + 4 }]);

function buildLocks(hair: 'loose' | 'braids', view: AiView): MoiraLock[] {
  const centers = view === 'back' ? BACK_CENTERS : FRONT_CENTERS;
  return centers.map((path, i) => {
    const random = seeded(71 + i * 13 + (view === 'back' ? 0 : 100));
    const foot = path[path.length - 1];
    // La trenza nace mas arriba y mas pegada a la cabeza que el mechon suelto.
    const knot = view === 'back' ? { x: path[0].x * 0.86, y: -536 } : i === 1 ? { x: -36, y: -541 } : { x: Math.sign(path[0].x) * 38, y: -532 };
    const center = hair === 'braids' ? [knot, ...path] : path;
    const cables = hair === 'loose' ? looseCables(view, i, path, random) : braidCables(view, i, knot);
    return { center, cables, roots: makeRoots(foot, i === 1 && view === 'back' ? 0 : foot.x, random), inFront: view === 'front' && i === 1 };
  });
}

/** El haz de hoy, repartido en tres por orden: la misma lista de cables de la silueta del juego. */
function todayLocks(view: AiView): MoiraLock[] {
  const strands = AI_DESIGN.strands(view);
  const third = strands.length / 3;
  return [0, 1, 2].map((i) => {
    // De espaldas el primero queda a la izquierda; de frente, el mismo mechon se ve a la derecha.
    const place = view === 'back' ? i : 2 - i;
    const mine = strands.slice(Math.round(place * third), Math.round((place + 1) * third));
    return { center: mine[Math.floor(mine.length / 2)].hair, cables: mine.map((s) => s.hair), roots: mine.flatMap((s) => s.roots), inFront: false };
  });
}

const cache = new Map<string, readonly MoiraLock[]>();

/** Los tres mechones de un pelo en una vista, siempre los mismos (Cloto, Laquesis, Atropos). */
export function moiraLocks(hair: MoiraHair, view: AiView): readonly MoiraLock[] {
  const key = `${hair}:${view}`;
  const known = cache.get(key);
  if (known) return known;
  const locks = hair === 'today' ? todayLocks(view) : buildLocks(hair, view);
  cache.set(key, locks);
  return locks;
}

export function paintRoots(ctx: Ctx, lock: MoiraLock, alive: number): void {
  lock.roots.forEach((root, i) => paintCable(ctx, root, 3.6, alive, GLINTS[(i * 3 + 1) % GLINTS.length], PLAIN_LIGHT));
}

/** Un gajo de una trenza: su contorno y los cables que lleva, en unidades de la figura. */
export interface BraidLobe {
  readonly outline: readonly Pt[];
  readonly cables: readonly (readonly Pt[])[];
  readonly width: number;
}

/** Lo que mide el cabo suelto de una trenza, por debajo de su aro. */
const BRAID_TAIL = 28;

/** Los gajos de una trenza, de arriba abajo: una S ancha a cada lado que cruza el centro y se mete bajo la siguiente. */
export function braidLobes(center: readonly Pt[]): BraidLobe[] {
  const line = sampleCurve(center, 16);
  const total = line.length - 1;
  const lobes: BraidLobe[] = [];
  let walked = 0;
  let next = 0;
  for (let i = 1; i < total; i++) {
    const a = line[i - 1];
    const b = line[i];
    walked += Math.hypot(b.x - a.x, b.y - a.y);
    if (walked < next || b.y > line[total].y - BRAID_TAIL + 2) continue;
    const width = lerp(25, 17, i / total);
    next = walked + width * 0.4;
    const side = lobes.length % 2 === 0 ? 1 : -1;
    const angle = Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2;
    const at = (x: number, y: number): Pt => {
      const lx = side * x * width;
      const ly = y * width;
      return { x: b.x + lx * Math.cos(angle) - ly * Math.sin(angle), y: b.y + lx * Math.sin(angle) + ly * Math.cos(angle) };
    };
    const outline = [at(0.02, -0.5), at(0.34, -0.5), at(0.54, -0.22), at(0.5, 0.1), at(0.26, 0.4), at(-0.08, 0.6), at(-0.34, 0.62), at(-0.36, 0.4), at(-0.16, 0.1), at(-0.06, -0.2)];
    const cables = [0, 1, 2, 3].map((k) => {
      const u = k / 3;
      return [at(lerp(0.06, 0.4, u), lerp(-0.4, -0.36, u)), at(lerp(0.02, 0.45, u), lerp(-0.1, -0.02, u)), at(lerp(-0.16, 0.2, u), lerp(0.2, 0.34, u)), at(lerp(-0.32, -0.12, u), lerp(0.46, 0.54, u))];
    });
    lobes.push({ outline, cables, width });
  }
  return lobes;
}

/** Una trenza de cables, con un aro que la cierra antes del suelo y el cabo que se abre hasta las raices. */
function paintBraid(ctx: Ctx, lock: MoiraLock, alive: number): void {
  const paints = PLAIN_LIGHT;
  const foot = lock.center[lock.center.length - 1];
  braidLobes(lock.center).forEach((lobe, count) => {
    ctx.beginPath();
    smoothPath(ctx, lobe.outline, true);
    ctx.fillStyle = alive > 0.5 ? '#122024' : '#15181d';
    ctx.fill();
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = AI_COLORS.body;
    ctx.stroke();
    lobe.cables.forEach((line, k) => paintCable(ctx, line, lobe.width * 0.1, alive, k === 2 ? 1 : GLINTS[(count * 2 + k * 3 + 2) % GLINTS.length], paints));
  });
  for (let k = -2; k <= 2; k++) paintCable(ctx, [{ x: foot.x + k * 1.6, y: foot.y - BRAID_TAIL + 1 }, { x: foot.x + k * 3.4, y: foot.y - 3 }], 2.6, alive, GLINTS[k + 3], paints);
  ctx.fillStyle = '#5a6672';
  ctx.fillRect(foot.x - 7, foot.y - BRAID_TAIL, 14, 4.5);
}

/** Un mechon entero, de la coronilla al suelo (sin sus raices), con su resplandor si esta encendido. */
export function paintLock(ctx: Ctx, hair: MoiraHair, lock: MoiraLock, alive: number, look: AiLook): void {
  const paints = risingLight(ctx);
  if (look.glows) paintHalo(ctx, lock.center, alive);
  lock.cables.forEach((line, i) => paintCable(ctx, line, hair === 'today' ? 3.4 : 2.5, alive, hair === 'today' ? 0.9 : GLINTS[i], paints));
  if (hair === 'braids') paintBraid(ctx, lock, alive);
}

/** La masa oscura del pelo, para que el fondo no asome entre los cables. */
export function paintHairMass(ctx: Ctx, hair: MoiraHair, view: AiView): void {
  ctx.fillStyle = AI_COLORS.body;
  ctx.beginPath();
  if (hair === 'today') {
    const side = view === 'back' ? STRAIGHT_BACK : STRAIGHT_FRONT;
    smoothPath(ctx, [...side, ...mirror(side).slice(1, -1)], true, 0.9);
  } else {
    const tight = hair === 'braids' ? TIGHT : 1;
    const side = (view === 'back' ? [...STRAIGHT_BACK.slice(0, 6), { x: 42, y: -492 }] : [...CAP_OUTER, { x: 34, y: -500 }]).map((p) => ({ x: p.x * tight, y: p.y }));
    smoothPath(ctx, [...side, ...mirror(side)], true, 0.9);
  }
  ctx.fill();
  if (view === 'front') return;
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = AI_COLORS.bodyEdge;
  ctx.stroke();
}

/**
 * El pelo que enmarca la cara, por encima de ella: el tramo de la cabeza de los mechones que caen por detras. Se cortan
 * hacia la mandibula, cada cable algo mas abajo que el anterior: asi cada uno sigue tapando al mismo y no se ve el corte.
 */
export function paintHeadHair(ctx: Ctx, hair: MoiraHair, locks: readonly MoiraLock[], alive: MoiraLocks): void {
  const paints = risingLight(ctx);
  if (hair === 'today') {
    // La raya de la silueta de hoy: una linea a cada lado.
    const line = pts([0, -628], [20, -621], [31, -603], [38, -575], [42, -548]);
    for (const side of [line, across(line)]) paintCable(ctx, side, 2.6, 1, 0, paints);
    return;
  }
  const reach = hair === 'braids' ? 23 : 27;
  ctx.save();
  ctx.lineCap = 'butt';
  locks.forEach((lock, i) => {
    if (lock.inFront) return;
    lock.cables.forEach((line, k) => paintCable(ctx, sampleCurve(line.slice(0, 8), 6).slice(0, reach + Math.round(k * 0.8)), 2.5, alive[i], GLINTS[k], paints));
  });
  ctx.restore();
}
