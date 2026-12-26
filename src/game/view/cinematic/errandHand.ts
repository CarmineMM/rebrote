/**
 * La mano enguantada y el manojo de llaves del encargo (T-115). La mano se arma con dedos de tres huesos que se doblan hacia
 * quien mira o hacia el otro lado, asi que la misma sirve colgando con las llaves y cerrandose en un puño (`curl`). De quien
 * es no se ve: guante, puño de hierro y nada mas, y ni el guante ni las llaves reflejan nada. Canvas 2D sin Phaser.
 */
import { type Ctx, type Pt, clamp, lerp, roundRect, smoothPath } from './geometry';
import { pts, softSpot, stroke, swell } from './moiraKit';
import { capsulePath } from './moiraHands';

// --- Los dedos --------------------------------------------------------------------------------------------------------

/** Un trozo de dedo ya proyectado: de donde a donde, lo gordo que es en cada punta y lo cerca que esta. */
export interface Bone {
  readonly a: Pt;
  readonly b: Pt;
  readonly ra: number;
  readonly rb: number;
  readonly z: number;
}

/** Los cuatro dedos, del meñique al indice: donde nacen (con la linea de los nudillos en y = 0) y su largo. */
const FINGERS = [
  { x: -88, y: 16, long: 0.78, thick: 0.86 },
  { x: -30, y: 1, long: 0.95, thick: 0.97 },
  { x: 29, y: -5, long: 1, thick: 1 },
  { x: 87, y: 3, long: 0.92, thick: 0.98 },
] as const;

const PHALANX = [96, 64, 48] as const;
const THICK = [30, 27, 23, 18] as const;
/** Lo que gira cada articulacion, en grados sumados desde la mano: abierta y cerrada. */
const OPEN = [12, 28, 40] as const;
const SHUT = [80, 174, 252] as const;
/** Lo que crece lo que viene hacia quien mira, por unidad. */
const NEARER = 0.0019;

/**
 * Los huesos de un dedo (0, el meñique) con la mano a medio cerrar (`curl`, de 0 a 1), en la mano con los dedos hacia arriba.
 * `toward`: 1, se dobla hacia quien mira (se ve la palma); -1, hacia el otro lado (se ve el dorso).
 */
export function fingerBones(finger: number, curl: number, toward: 1 | -1): Bone[] {
  const { x, y, long, thick } = FINGERS[finger];
  // El meñique se adelanta y el indice llega el ultimo: asi se cierra una mano.
  const c = clamp(curl * 1.24 - finger * 0.08);
  let py = y;
  let pz = 0;
  const at = (yy: number, z: number): Pt => ({ x: x * (1 + z * NEARER * 0.5) * lerp(1.06, 0.98, c), y: yy });
  return PHALANX.map((length, i) => {
    const angle = (lerp(OPEN[i], SHUT[i], c) * Math.PI) / 180;
    const from = { y: py, z: pz };
    py -= Math.cos(angle) * length * long;
    pz += Math.sin(angle) * length * long * toward;
    return {
      a: at(from.y, from.z),
      b: at(py, pz),
      ra: THICK[i] * thick * (1 + from.z * NEARER),
      rb: THICK[i + 1] * thick * (1 + pz * NEARER),
      z: (from.z + pz) / 2,
    };
  });
}

// --- El guante --------------------------------------------------------------------------------------------------------

/** El cuero, con la luz verde de Moira por un lado y la de los hornos por el otro. */
const LEATHER = { green: '#6fbf9f', lit: '#39404a', mid: '#221f2a', dark: '#14111a', warm: '#a8613f', line: '#07060b' } as const;

/** El degradado de una pieza alargada, de su lado izquierdo en pantalla (verde) al derecho (calido). `flip`: la mano esta del reves. */
function acrossLight(ctx: Ctx, a: Pt, b: Pt, r: number, flip: boolean): CanvasGradient {
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  // En escorzo casi no tiene direccion: entonces la luz va de lado a lado.
  let nx = len > r * 0.4 ? -(b.y - a.y) / len : 1;
  let ny = len > r * 0.4 ? (b.x - a.x) / len : 0;
  if (nx < 0) [nx, ny] = [-nx, -ny];
  const sign = flip ? -1 : 1;
  const gradient = ctx.createLinearGradient(a.x - nx * r * sign, a.y - ny * r * sign, a.x + nx * r * sign, a.y + ny * r * sign);
  for (const [stop, color] of [
    [0, LEATHER.green],
    [0.1, '#3f5a58'],
    [0.26, LEATHER.lit],
    [0.55, LEATHER.mid],
    [0.84, LEATHER.dark],
    [0.95, '#4a2c26'],
    [1, LEATHER.warm],
  ] as const) gradient.addColorStop(stop, color);
  return gradient;
}

/** Un dedo, o lo que se vea de el: el contorno de todos sus huesos y luego el cuero, con una arruga en cada articulacion. */
function paintFinger(ctx: Ctx, bones: readonly Bone[], flip: boolean): void {
  const sorted = [...bones].sort((a, b) => a.z - b.z);
  ctx.lineWidth = 7;
  ctx.strokeStyle = LEATHER.line;
  for (const { a, b, ra, rb } of sorted) {
    ctx.beginPath();
    capsulePath(ctx, a, ra, b, rb);
    ctx.stroke();
  }
  for (const bone of sorted) {
    const { a, b, ra, rb } = bone;
    ctx.beginPath();
    capsulePath(ctx, a, ra, b, rb);
    ctx.fillStyle = acrossLight(ctx, a, b, Math.max(ra, rb), flip);
    ctx.fill();
  }
  for (const { a, b, ra } of bones.slice(1)) {
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    if (len < ra * 0.8) continue;
    // La arruga cruza el dedo y se comba hacia la punta.
    const ux = (b.x - a.x) / len;
    const uy = (b.y - a.y) / len;
    const side = (s: number, along: number): Pt => ({ x: a.x - uy * ra * s + ux * along, y: a.y + ux * ra * s + uy * along });
    stroke(ctx, [side(-0.82, -3), side(0, 6), side(0.82, -3)], swell(4.6, 0.3), LEATHER.line, 0.75);
    stroke(ctx, [side(-0.7, 3), side(0, 11), side(0.6, 3)], swell(2, 0.3), '#8b97a0', 0.35);
  }
}

/** La palma o el dorso: de los nudillos a la muneca. */
const PALM = pts([-116, 14], [-92, -18], [-30, -30], [32, -34], [92, -24], [118, 10], [122, 92], [104, 168], [74, 232], [-70, 232], [-100, 170], [-120, 96]);

function paintPalm(ctx: Ctx, back: boolean, flip: boolean): void {
  ctx.beginPath();
  smoothPath(ctx, PALM, true, 0.9);
  ctx.lineWidth = 7;
  ctx.strokeStyle = LEATHER.line;
  ctx.stroke();
  ctx.fillStyle = acrossLight(ctx, { x: 0, y: 220 }, { x: 0, y: -20 }, 122, flip);
  ctx.fill();
  ctx.save();
  ctx.clip();
  if (back) {
    // El dorso: los nudillos cogen luz y tres costuras bajan entre los tendones, como en los guantes de vestir.
    for (const { x, y } of FINGERS) softSpot(ctx, x, y - 2, 27, 20, '150, 172, 176', 0.24);
    for (const x of [-52, 1, 54]) {
      stroke(ctx, pts([x, 34], [x * 0.94, 92], [x * 0.8, 150]), swell(7, 0.4), LEATHER.line, 0.75);
      stroke(ctx, pts([x - 3, 36], [x * 0.94 - 3, 92], [x * 0.8 - 3, 148]), swell(2.4, 0.4), '#7d8a92', 0.5);
    }
  } else {
    // La palma: la almohadilla del pulgar, la de abajo y los pliegues del cuero.
    softSpot(ctx, 62, 132, 58, 76, '128, 140, 150', 0.2, -0.3);
    softSpot(ctx, -62, 150, 44, 66, '128, 170, 156', 0.17, 0.2);
    softSpot(ctx, 0, 84, 62, 44, '5, 4, 9', 0.5);
    stroke(ctx, pts([104, 24], [48, 44], [16, 98], [20, 176]), swell(6, 0.5), LEATHER.line, 0.8);
    stroke(ctx, pts([-108, 40], [-40, 34], [40, 14]), swell(5, 0.5), LEATHER.line, 0.7);
    stroke(ctx, pts([-104, 76], [-44, 76], [24, 52]), swell(4.4, 0.5), LEATHER.line, 0.6);
  }
  ctx.restore();
}

/** Un trozo de pulgar: abierto, a un lado; cerrado, cruzado por encima de los dedos. */
function thumbBones(curl: number, back: boolean): Bone[] {
  if (back) {
    // Del otro lado de la mano: apoyado en el indice.
    const line = pts([98, 150], [138, 78], [130, 4], [108, -44]);
    return [0, 1, 2].map((i) => ({ a: line[i], b: line[i + 1], ra: [34, 31, 27][i], rb: [31, 27, 22][i], z: -1 }));
  }
  const open = pts([88, 168], [150, 96], [184, 18], [196, -42]);
  const shut = pts([88, 168], [122, 104], [66, 58], [-6, 62]);
  // Se cierra el ultimo, sobre los dedos ya doblados.
  const c = clamp((curl - 0.3) / 0.7);
  const line = open.map((p, i) => ({ x: lerp(p.x, shut[i].x, c), y: lerp(p.y, shut[i].y, c) }));
  return [0, 1, 2].map((i) => ({ a: line[i], b: line[i + 1], ra: [40, 34, 30][i], rb: [34, 30, 24][i], z: 200 }));
}

/** El puño de hierro, remachado, y la manga que sale de el. `reach`: hasta donde sigue el brazo. */
function paintCuff(ctx: Ctx, reach: number, flip: boolean): void {
  // La manga.
  ctx.beginPath();
  ctx.moveTo(-104, 292);
  ctx.lineTo(104, 292);
  ctx.lineTo(150, reach);
  ctx.lineTo(-150, reach);
  ctx.closePath();
  ctx.lineWidth = 7;
  ctx.strokeStyle = LEATHER.line;
  ctx.stroke();
  const cloth = ctx.createLinearGradient(flip ? 130 : -130, 0, flip ? -130 : 130, 0);
  for (const [stop, color] of [
    [0, '#2f5a4d'],
    [0.08, '#17171f'],
    [0.6, '#0e0c14'],
    [0.93, '#150e13'],
    [1, '#5c3527'],
  ] as const) cloth.addColorStop(stop, color);
  ctx.fillStyle = cloth;
  ctx.fill();
  // Dos aros y la banda, algo mas anchos que la muneca.
  const iron = ctx.createLinearGradient(flip ? 118 : -118, 0, flip ? -118 : 118, 0);
  for (const [stop, color] of [
    [0, '#7fcfae'],
    [0.1, '#6d7480'],
    [0.3, '#8f94a0'],
    [0.42, '#565a66'],
    [0.78, '#2c2d36'],
    [0.94, '#5a4038'],
    [1, '#d58a5c'],
  ] as const) iron.addColorStop(stop, color);
  for (const [y, h, half] of [
    [226, 74, 108],
    [218, 18, 115],
    [290, 18, 115],
  ] as const) {
    ctx.beginPath();
    roundRect(ctx, -half, y, half * 2, h, 7);
    ctx.lineWidth = 6;
    ctx.strokeStyle = LEATHER.line;
    ctx.stroke();
    ctx.fillStyle = iron;
    ctx.fill();
  }
  for (const x of [-78, -26, 26, 78]) {
    ctx.beginPath();
    ctx.arc(x, 263, 8.5, 0, Math.PI * 2);
    ctx.fillStyle = '#1b1b22';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - (flip ? -1 : 1), 262 - (flip ? -1.4 : 1.4), 6, 0, Math.PI * 2);
    ctx.fillStyle = '#9ba0aa';
    ctx.fill();
  }
}

/** Desde que altura sobre la palma un hueso va por delante de lo que se coge. */
const IN_FRONT = 26;

export interface HandPose {
  /** Lo cerrada que esta, de 0 a 1. */
  readonly curl: number;
  /** Se ve el dorso (los dedos se doblan hacia el otro lado) o la palma. */
  readonly back: boolean;
  /** La mano esta puesta boca abajo: la luz le sigue llegando por los mismos lados de la pantalla. */
  readonly flip: boolean;
  /** Hasta donde llega la manga, en sus unidades. */
  readonly reach: number;
}

/** Pinta la mano con los nudillos en (0, 0) y los dedos hacia arriba. `held` pinta lo que coge, entre la palma y los dedos. */
export function paintGlove(ctx: Ctx, { curl, back, flip, reach }: HandPose, held?: () => void): void {
  ctx.save();
  ctx.lineJoin = 'round';
  const fingers = [0, 1, 2, 3].map((finger) => fingerBones(finger, curl, back ? -1 : 1));
  const thumb = thumbBones(curl, back);
  const paint = (which: (bone: Bone) => boolean) => {
    for (const bones of fingers) {
      const seen = bones.filter(which);
      if (seen.length) paintFinger(ctx, seen, flip);
    }
  };
  paintCuff(ctx, reach, flip);
  if (back) {
    paintFinger(ctx, thumb, flip);
    paint(() => true);
    paintPalm(ctx, true, flip);
  } else {
    paintPalm(ctx, false, flip);
    // Abiertos, los dedos quedan detras de lo que hay en la palma; al doblarse, por delante.
    paint((bone) => bone.z < IN_FRONT);
    held?.();
    paint((bone) => bone.z >= IN_FRONT);
    paintFinger(ctx, thumb, flip);
  }
  ctx.restore();
}

// --- Las llaves -------------------------------------------------------------------------------------------------------

type Bow = 'round' | 'clover' | 'square' | 'heart' | 'crown';

export interface JailKey {
  readonly bow: Bow;
  readonly long: number;
  readonly metal: keyof typeof METALS;
  /** Los dientes del paleton, de arriba abajo: lo que sale cada uno. */
  readonly bit: readonly number[];
}

const METALS = {
  iron: { light: '#c3c8d2', mid: '#7d8190', dark: '#363844' },
  brass: { light: '#f1cf8a', mid: '#b1803f', dark: '#543717' },
  copper: { light: '#e8a988', mid: '#9a563d', dark: '#46231a' },
} as const;

/** Lo que mide el aro del manojo, y lo gordo que es. */
export const RING = { r: 72, thick: 11 } as const;

/** El manojo: siete llaves viejas, cada una distinta. */
export const KEYS: readonly JailKey[] = [
  { bow: 'clover', long: 168, metal: 'iron', bit: [26, 12, 26] },
  { bow: 'round', long: 146, metal: 'copper', bit: [22, 22] },
  { bow: 'crown', long: 188, metal: 'iron', bit: [30, 14, 22, 30] },
  { bow: 'heart', long: 204, metal: 'brass', bit: [30, 18, 30] },
  { bow: 'square', long: 176, metal: 'iron', bit: [14, 28, 14, 28] },
  { bow: 'round', long: 154, metal: 'brass', bit: [26, 10, 18] },
  { bow: 'clover', long: 172, metal: 'copper', bit: [28, 28, 12] },
];

/** El ojo de una llave: donde se cuelga queda arriba, en (0, 0). */
function bowPath(ctx: Ctx, bow: Bow): void {
  const ring = (x: number, y: number, r: number) => {
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, 0, Math.PI * 2);
  };
  if (bow === 'round') ring(0, 17, 19);
  else if (bow === 'clover') {
    ring(0, 8, 13);
    ring(-15, 27, 13);
    ring(15, 27, 13);
  } else if (bow === 'square') {
    ctx.moveTo(0, -6);
    ctx.lineTo(23, 17);
    ctx.lineTo(0, 40);
    ctx.lineTo(-23, 17);
    ctx.closePath();
  } else if (bow === 'heart') {
    ctx.moveTo(0, 42);
    ctx.bezierCurveTo(-46, 12, -20, -16, 0, 4);
    ctx.bezierCurveTo(20, -16, 46, 12, 0, 42);
    ctx.closePath();
  } else {
    ring(0, 20, 17);
    ring(-17, 4, 6.5);
    ring(17, 4, 6.5);
    ring(0, -4, 6.5);
  }
}

/** Una llave colgada de (0, 0), con el paleton abajo. */
export function paintKey(ctx: Ctx, key: JailKey): void {
  const { light, mid, dark } = METALS[key.metal];
  const top = 38;
  const end = key.long;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // El contorno de todo y luego el metal, para que no se vean las juntas.
  const shaft = () => {
    ctx.beginPath();
    roundRect(ctx, -5.5, top, 11, end - top, 5);
    roundRect(ctx, -9.5, top + 6, 19, 9, 4);
    roundRect(ctx, -8.5, end - key.bit.length * 11 - 16, 17, 7, 3);
    key.bit.forEach((out, i) => ctx.rect(2, end - 8 - (key.bit.length - i) * 11, out, 8.4));
    ctx.rect(2, end - 8 - key.bit.length * 11, 10, key.bit.length * 11);
  };
  const metal = ctx.createLinearGradient(-22, 0, 26, 0);
  metal.addColorStop(0, light);
  metal.addColorStop(0.34, light);
  metal.addColorStop(0.56, mid);
  metal.addColorStop(1, dark);
  ctx.beginPath();
  bowPath(ctx, key.bow);
  ctx.lineWidth = 15;
  ctx.strokeStyle = LEATHER.line;
  ctx.stroke();
  shaft();
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  bowPath(ctx, key.bow);
  ctx.lineWidth = 8.4;
  ctx.strokeStyle = metal;
  ctx.stroke();
  shaft();
  ctx.fillStyle = metal;
  ctx.fill();
  ctx.restore();
}

/** El aro del que cuelgan, con el centro en (0, 0). */
export function paintRing(ctx: Ctx): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, RING.r, 0, Math.PI * 2);
  ctx.lineWidth = RING.thick + 6;
  ctx.strokeStyle = LEATHER.line;
  ctx.stroke();
  const metal = ctx.createLinearGradient(-RING.r, -RING.r, RING.r, RING.r);
  metal.addColorStop(0, '#c9ced8');
  metal.addColorStop(0.5, '#767a88');
  metal.addColorStop(1, '#3d3a45');
  ctx.lineWidth = RING.thick;
  ctx.strokeStyle = metal;
  ctx.stroke();
  ctx.restore();
}
