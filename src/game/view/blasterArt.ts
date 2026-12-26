/**
 * Arte de Blaster, el Francotirador (T-110), jefe del brote 11, sin Phaser: las tres propuestas de BL-09 (`BLASTER_DESIGNS`). Las compara
 * la galeria `/proposals/jefes.html`. Tambien sus medidas y montajes (`BLASTER_SIZE`, `BLASTER_RIGS`) y los pintores de sus piezas: el
 * cuerpo, la cabeza con cinco caras (`BlasterMood`), el trasto con el que apunta y la bufanda. Su trozo de azotea, en `roofArt.ts`. Los
 * registra `blasterTextures.ts` y los monta `blasterFigure.ts`.
 *
 * Es un gusano azul cobalto con cosas de cobre y laton, que se esconde detras de lo que haya en la azotea. Apunta con trastos que se
 * encuentran en un tejado (una antena de television, una tuberia, un cepillo de deshollinar), nunca con un arma que exista (BL-09).
 *
 * Mismo estilo que los gusanos (`wormArt.ts`): degradado con la luz arriba a la izquierda, contorno oscuro y ojos con brillo. Medidas en
 * pixeles de diseno con 160 por casilla, los pies de la azotea en 0, 0 y mirando a la izquierda.
 */
import { type Ctx, circle, ellipse } from './canvasKit';
import { eye, freckles, radial, roundRect, stroke, type Point } from './bugArt';

export type BlasterDesign = 'chimney' | 'tank' | 'sweep';
export const BLASTER_DESIGN_IDS: readonly BlasterDesign[] = ['chimney', 'tank', 'sweep'];

/** Caras: tranquilo, apuntando con un ojo cerrado, hablando, dolorido y enfurecido. */
export type BlasterMood = 'idle' | 'aim' | 'talk' | 'hurt' | 'rage';
export const BLASTER_MOODS: readonly BlasterMood[] = ['idle', 'aim', 'talk', 'hurt', 'rage'];

export interface BlasterProposal {
  readonly id: BlasterDesign;
  readonly letter: string;
  readonly name: string;
  /** Para el rotulo de la galeria. */
  readonly short: string;
  readonly about: string;
}

export const BLASTER_DESIGNS: readonly BlasterProposal[] = [
  {
    id: 'chimney',
    letter: 'A',
    name: 'Vecino de la chimenea',
    short: 'chimenea',
    about:
      'Un gusano enroscado en una chimenea, con gorra y bufanda de cobre. Mira por un catalejo de latón y apunta con una antena de televisión. Al esconderse, pliega la antena, se desenrosca y desaparece detrás de los ladrillos.',
  },
  {
    id: 'tank',
    letter: 'B',
    name: 'Inquilino del depósito',
    short: 'depósito',
    about:
      'Vive en un depósito de agua de madera. Levanta la tapa con la cabeza y solo se le ven un ojo enorme y una tubería que acaba en embudo. Al esconderse, cierra la tapa y no queda ni rastro.',
  },
  {
    id: 'sweep',
    letter: 'C',
    name: 'Deshollinador',
    short: 'deshollinador',
    about:
      'Un gusano con chistera abollada, hollín en la cara y el cepillo al hombro. Para apuntar lo baja y lo tiende por encima del tejado. Al esconderse, se deja caer detrás de las tejas.',
  },
];

/** La que usa el juego. Provisional, la recomendada, hasta que Carmine elija (BL-09). */
export const BLASTER_DESIGN: BlasterDesign = 'chimney';

interface Size {
  readonly width: number;
  readonly height: number;
  readonly cx: number;
  readonly cy: number;
}

export const BLASTER_SIZE = {
  body: { width: 220, height: 220, cx: 110, cy: 196 },
  coil: { width: 190, height: 110, cx: 95, cy: 62 },
  head: { width: 200, height: 210, cx: 100, cy: 128 },
  gun: { width: 270, height: 130, cx: 200, cy: 62 },
  scarf: { width: 100, height: 60, cx: 10, cy: 24 },
} as const satisfies Record<string, Size>;

/** Montaje: donde va cada pieza respecto a los pies de la azotea, y como se esconde. */
export interface BlasterRig {
  readonly head: Point;
  /** El trasto: su eje al apuntar, donde y como lo deja al descansar y el final, respecto al eje, de donde sale la luz. */
  readonly gun: Point & { readonly rest: Point & { readonly angle: number }; readonly muzzle: Point; readonly behindHead: boolean };
  /** La vuelta que da a la chimenea por delante, o nada. */
  readonly coil: Point | null;
  readonly scarf: Point | null;
  /** Escondido: lo que baja, a cuanto se encoge y si se desvanece del todo (el del deposito no: su tapa se queda puesta). */
  readonly hide: { readonly dy: number; readonly scale: number; readonly fades: boolean };
  /** Donde brilla el catalejo antes de asomarse. */
  readonly glint: Point;
  /** Donde va el pico del bocadillo. */
  readonly bubble: Point;
  /** Caja holgada para el doble clic de la ficha (T-010). */
  readonly hitBox: { readonly left: number; readonly right: number; readonly top: number; readonly bottom: number };
}

export const BLASTER_RIGS: Record<BlasterDesign, BlasterRig> = {
  chimney: {
    head: { x: -4, y: -170 },
    gun: { x: -26, y: -174, rest: { x: -18, y: -126, angle: 14 }, muzzle: { x: -164, y: 15 }, behindHead: false },
    coil: { x: 2, y: -66 },
    scarf: { x: 34, y: -140 },
    hide: { dy: 14, scale: 0.46, fades: true },
    glint: { x: -52, y: -140 },
    bubble: { x: -6, y: -246 },
    hitBox: { left: -120, right: 100, top: -240, bottom: 6 },
  },
  tank: {
    head: { x: 0, y: -136 },
    gun: { x: -14, y: -114, rest: { x: -14, y: -114, angle: 8 }, muzzle: { x: -142, y: 0 }, behindHead: false },
    coil: null,
    scarf: null,
    hide: { dy: 57, scale: 1, fades: false },
    glint: { x: -44, y: -116 },
    bubble: { x: 0, y: -248 },
    hitBox: { left: -110, right: 90, top: -240, bottom: 6 },
  },
  sweep: {
    head: { x: -4, y: -150 },
    gun: { x: 2, y: -104, rest: { x: 2, y: -104, angle: 116 }, muzzle: { x: -164, y: 0 }, behindHead: true },
    coil: null,
    scarf: { x: 32, y: -108 },
    hide: { dy: 12, scale: 0.42, fades: true },
    glint: { x: -30, y: -96 },
    bubble: { x: 0, y: -262 },
    hitBox: { left: -110, right: 100, top: -256, bottom: 6 },
  },
};

// ---------------------------------------------------------------------------
// Colores

export const BLASTER_COLORS = {
  outline: '#14183a',
  /** Claro, medio y oscuro de la piel: azul cobalto, que destaca sobre el ladrillo y el asfalto. */
  skin: ['#a9c8ff', '#4a74e6', '#213a94'],
  belly: ['#fff0cf', '#f5c88a', '#b97c3c'],
  copper: ['#ffcf9a', '#e0803a', '#8f431a'],
  brass: ['#fff3bf', '#eab543', '#8d5d17'],
  metal: ['#ffffff', '#cdd7e6', '#75829c'],
  mitten: ['#ffd9a8', '#ea8d45', '#9c4c1d'],
  wood: ['#e0a870', '#a86c3c', '#5f371c'],
  soot: ['#6d7290', '#383c58', '#1b1d33'],
  led: '#ffe08a',
  cheek: 'rgba(255, 150, 170, 0.5)',
  mouth: '#5c1838',
  tongue: '#ff8fa3',
  tooth: '#fffaf3',
  glass: ['#ffffff', '#aef0ff', '#3f9fd0'],
} as const;

const C = BLASTER_COLORS;
const TAU = Math.PI * 2;
type Tones = readonly [string, string, string];

// ---------------------------------------------------------------------------
// Comun a las tres

function shaded(ctx: Ctx, x: number, y: number, r: number, colors: Tones, width = 4): void {
  ctx.fillStyle = radial(ctx, x, y, r, colors);
  ctx.fill();
  stroke(ctx, C.outline, width);
}

/** Degradado de arriba abajo: para tubos y barras. */
function tube(ctx: Ctx, y0: number, y1: number, colors: Tones): CanvasGradient {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, colors[1]);
  g.addColorStop(0.25, colors[0]);
  g.addColorStop(0.6, colors[1]);
  g.addColorStop(1, colors[2]);
  return g;
}

/** Tramo de gusano, con su panza clara a la izquierda. */
function segment(ctx: Ctx, x: number, y: number, rx: number, ry: number, angle = 0, belly = true): void {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, TAU);
  shaded(ctx, x, y, Math.max(rx, ry), C.skin);
  if (belly) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, rx - 2, ry - 2, angle, 0, TAU);
    ctx.clip();
    ellipse(ctx, x - rx * 0.72, y + ry * 0.2, rx * 0.5, ry * 0.86, C.belly[1], angle);
    ctx.restore();
  }
  ellipse(ctx, x + rx * 0.1, y - ry * 0.62, rx * 0.34, ry * 0.12, 'rgba(255, 255, 255, 0.38)', angle);
}

/** Barra redonda de `x0` a `x1` a la altura `y`. */
function bar(ctx: Ctx, x0: number, x1: number, y: number, h: number, colors: Tones, width = 3): void {
  roundRect(ctx, Math.min(x0, x1), y - h / 2, Math.abs(x1 - x0), h, Math.min(h / 2, 4));
  ctx.fillStyle = tube(ctx, y - h / 2, y + h / 2, colors);
  ctx.fill();
  stroke(ctx, C.outline, width);
}

/** Manopla de lana cobre agarrada a algo, con el pulgar hacia arriba. */
function mitten(ctx: Ctx, x: number, y: number): void {
  ctx.beginPath();
  ctx.ellipse(x - 5, y - 10, 5.5, 8, 0.2, 0, TAU);
  shaded(ctx, x - 5, y - 10, 8, C.mitten, 2.8);
  ctx.beginPath();
  ctx.ellipse(x, y, 13, 11, 0, 0, TAU);
  shaded(ctx, x, y, 13, C.mitten, 3);
  ctx.beginPath();
  ctx.arc(x + 1, y + 1, 7.5, 0.3, 1.9);
  stroke(ctx, 'rgba(255, 255, 255, 0.45)', 1.8);
}

/** Bracito de `from` a `to`, con el codo caido. */
function arm(ctx: Ctx, from: Point, elbow: Point, to: Point): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.quadraticCurveTo(elbow.x, elbow.y, to.x, to.y);
  };
  path();
  stroke(ctx, C.outline, 18);
  path();
  stroke(ctx, C.skin[1], 11);
  path();
  ctx.save();
  ctx.translate(-1, -2);
  stroke(ctx, 'rgba(255, 255, 255, 0.28)', 3);
  ctx.restore();
}

/** La bombilla del final del trasto: de ahi sale la linea de luz. */
function bulb(ctx: Ctx, x: number, y: number, r = 8): void {
  circle(ctx, x, y, r * 1.9, 'rgba(255, 240, 176, 0.34)');
  circle(ctx, x, y, r, '#fffbe0');
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  stroke(ctx, C.outline, 2.8);
  circle(ctx, x - r * 0.3, y - r * 0.3, r * 0.3, '#ffffff');
}

/** Bufanda de rayas enrollada al cuello. */
function scarfWrap(ctx: Ctx, x: number, y: number, rx: number, ry: number): void {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, -0.06, 0, TAU);
  shaded(ctx, x, y, rx, C.copper, 4);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, rx - 2, ry - 2, -0.06, 0, TAU);
  ctx.clip();
  ctx.lineCap = 'butt';
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * rx * 0.34 - 5, y - ry);
    ctx.lineTo(x + i * rx * 0.34 + 5, y + ry);
    stroke(ctx, C.belly[0], 5);
  }
  ctx.restore();
}

/** La punta de la bufanda, que ondea al viento (`BlasterFigure` la mueve): sale de 0, 0 hacia la derecha. */
export function paintBlasterScarf(ctx: Ctx): void {
  ctx.translate(BLASTER_SIZE.scarf.cx, BLASTER_SIZE.scarf.cy);
  ctx.lineJoin = 'round';
  const shape = () => {
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.bezierCurveTo(24, -20, 44, 6, 78, -8);
    ctx.lineTo(82, 16);
    ctx.bezierCurveTo(48, 28, 26, 4, 0, 13);
    ctx.closePath();
  };
  shape();
  shaded(ctx, 34, 0, 46, C.copper, 4);
  ctx.save();
  shape();
  ctx.clip();
  for (const x of [16, 38, 60]) {
    ctx.beginPath();
    ctx.moveTo(x, -24);
    ctx.lineTo(x + 5, 30);
    stroke(ctx, C.belly[0], 6);
  }
  ctx.restore();
  for (const y of [-5, 3, 11]) {
    ctx.beginPath();
    ctx.moveTo(80, y);
    ctx.lineTo(87, y + 1);
    stroke(ctx, C.outline, 3);
  }
}

/** Cabeza redonda, con su brillo, sus mofletes y sus pecas de luz. Encima va la cara. */
function skull(ctx: Ctx, r: number): void {
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.95, 0, 0, TAU);
  shaded(ctx, 0, 0, r, C.skin, 4.6);
  ellipse(ctx, r * 0.42, -r * 0.42, r * 0.24, r * 0.11, 'rgba(255, 255, 255, 0.36)', 0.5);
  freckles(ctx, C.led, [
    [r * 0.62, r * 0.02, 6],
    [r * 0.74, r * 0.2, 4.6],
    [r * 0.56, r * 0.3, 4.6],
  ]);
  ellipse(ctx, r * 0.2, r * 0.32, r * 0.18, r * 0.11, C.cheek);
}

/** Ojo cerrado con ganas, para apuntar: el parpado en arco y dos arruguitas. */
function wink(ctx: Ctx, x: number, y: number, r: number): void {
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - r * 0.9, y - r * 0.1);
  ctx.quadraticCurveTo(x, y + r * 0.7, x + r * 0.9, y - r * 0.2);
  stroke(ctx, C.outline, 4);
  for (const [dx, dy] of [[1.0, -0.62], [1.25, -0.1]] as const) {
    ctx.beginPath();
    ctx.moveTo(x + r * 0.95, y - r * 0.16);
    ctx.lineTo(x + r * dx + 3, y + r * dy);
    stroke(ctx, C.outline, 2.6);
  }
}

/** Los dos ojos. El de delante (a la izquierda) es el que mira por el catalejo; al apuntar, el otro se cierra. */
function eyes(ctx: Ctx, mood: BlasterMood, r: number): void {
  const front = { x: -r * 0.46, y: -r * 0.1, r: r * 0.27 };
  const back = { x: r * 0.14, y: -r * 0.12, r: r * 0.23 };
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [i, e] of [front, back].entries()) {
    if (mood === 'aim' && i === 1) {
      wink(ctx, e.x, e.y, e.r);
      continue;
    }
    eye(ctx, e.x, e.y, e.r, e.r * 1.12, C.outline, false, i === 0, -0.4);
    if (mood === 'hurt') {
      ellipse(ctx, e.x, e.y, e.r + 1, e.r * 1.12 + 1, C.skin[1]);
      const dir = i === 0 ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(e.x - dir * e.r * 0.65, e.y - e.r * 0.6);
      ctx.lineTo(e.x + dir * e.r * 0.5, e.y);
      ctx.lineTo(e.x - dir * e.r * 0.65, e.y + e.r * 0.6);
      stroke(ctx, C.outline, 4);
    } else if (mood === 'idle' || mood === 'rage') {
      // Parpado a media asta, de quien lleva horas mirando; enfurecido, cae hacia dentro.
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(e.x, e.y, e.r, e.r * 1.12, 0, 0, TAU);
      ctx.clip();
      const inner = i === 0 ? 1 : -1;
      const drop = mood === 'rage' ? 0.5 : -0.06;
      const low = mood === 'rage' ? 0.3 : 0.52;
      ctx.beginPath();
      ctx.moveTo(e.x - e.r * 1.2, e.y - e.r * 1.5);
      ctx.lineTo(e.x + e.r * 1.2, e.y - e.r * 1.5);
      ctx.lineTo(e.x + e.r * 1.2, e.y - e.r * (low - inner * drop));
      ctx.lineTo(e.x - e.r * 1.2, e.y - e.r * (low + inner * drop));
      ctx.closePath();
      ctx.fillStyle = C.skin[1];
      ctx.fill();
      stroke(ctx, C.outline, 3.2);
      ctx.restore();
      ctx.beginPath();
      ctx.ellipse(e.x, e.y, e.r, e.r * 1.12, 0, 0, TAU);
      stroke(ctx, C.outline, 2.8);
    }
  }
}

/** Boca con el centro en (x, y) y de ancho `w`: media sonrisa, la lengua fuera de concentrado, abierta, de "ay" o con los dientes juntos. */
function mouth(ctx: Ctx, mood: BlasterMood, x: number, y: number, w: number): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  if (mood === 'idle') {
    ctx.moveTo(x - w, y - 2);
    ctx.quadraticCurveTo(x, y + w * 0.62, x + w * 1.05, y - w * 0.5);
    stroke(ctx, C.outline, 4);
    return;
  }
  if (mood === 'aim') {
    ctx.ellipse(x + w * 0.5, y + w * 0.34, w * 0.34, w * 0.44, 0.3, 0, TAU);
    ctx.fillStyle = C.tongue;
    ctx.fill();
    stroke(ctx, C.outline, 3);
    ctx.beginPath();
    ctx.moveTo(x - w * 0.8, y + 1);
    ctx.quadraticCurveTo(x, y + w * 0.2, x + w, y - w * 0.12);
    stroke(ctx, C.outline, 4);
    return;
  }
  if (mood === 'hurt') {
    ctx.ellipse(x, y + 2, w * 0.5, w * 0.5, 0, 0, TAU);
    ctx.fillStyle = C.mouth;
    ctx.fill();
    stroke(ctx, C.outline, 3.2);
    return;
  }
  const open = mood === 'talk' ? 1.35 : 0.7;
  const lips = () => {
    ctx.beginPath();
    ctx.moveTo(x - w, y - w * 0.3);
    ctx.quadraticCurveTo(x, y - w * 0.08, x + w, y - w * 0.36);
    ctx.quadraticCurveTo(x + w * 0.76, y + w * open, x, y + w * open);
    ctx.quadraticCurveTo(x - w * 0.8, y + w * open, x - w, y - w * 0.3);
    ctx.closePath();
  };
  lips();
  ctx.fillStyle = mood === 'talk' ? C.mouth : C.tooth;
  ctx.fill();
  if (mood === 'talk') {
    ctx.save();
    ctx.clip();
    ellipse(ctx, x, y + w * 1.15, w * 0.62, w * 0.5, C.tongue);
    ctx.fillStyle = C.tooth;
    ctx.fillRect(x - w * 0.5, y - w * 0.3, w * 0.4, w * 0.42);
    ctx.restore();
    lips();
  } else {
    for (const dx of [-0.45, 0, 0.45]) {
      ctx.moveTo(x + dx * w, y - w * 0.2);
      ctx.lineTo(x + dx * w, y + w * open * 0.88);
    }
  }
  stroke(ctx, C.outline, 3.6);
}

// ---------------------------------------------------------------------------
// A: vecino de la chimenea

/** El cuerpo sube por detras de la chimenea, a la derecha, y se dobla por encima. */
function paintChimneyBody(ctx: Ctx): void {
  segment(ctx, 58, -62, 26, 25, 0, false);
  segment(ctx, 66, -92, 27, 26, 0, false);
  segment(ctx, 58, -122, 29, 27, 0, false);
  arm(ctx, { x: 30, y: -132 }, { x: 6, y: -112 }, { x: -20, y: -140 });
  segment(ctx, 32, -140, 32, 30, 0, false);
  scarfWrap(ctx, 14, -142, 38, 21);
  arm(ctx, { x: 8, y: -128 }, { x: -30, y: -104 }, { x: -68, y: -142 });
}

/** La vuelta que da a la chimenea por delante, con la punta de la cola asomando a la izquierda. */
export function paintBlasterCoil(ctx: Ctx): void {
  ctx.translate(BLASTER_SIZE.coil.cx, BLASTER_SIZE.coil.cy);
  ctx.beginPath();
  ctx.moveTo(-50, -14);
  ctx.quadraticCurveTo(-84, -18, -80, -48);
  ctx.quadraticCurveTo(-60, -40, -44, -26);
  ctx.closePath();
  shaded(ctx, -62, -26, 26, C.skin);
  circle(ctx, -79, -46, 6.5, C.led);
  const steps = 7;
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const x = -50 + t * 104;
    segment(ctx, x, -6 + Math.sin(t * Math.PI) * 12 - t * 6, 19, 22, 0, false);
  }
  // La panza, por el borde de abajo.
  ctx.save();
  ctx.globalAlpha = 0.9;
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    ellipse(ctx, -50 + t * 104, 9 + Math.sin(t * Math.PI) * 12 - t * 6, 8.5, 4, C.belly[1]);
  }
  ctx.restore();
}

/** Gorra plana de cobre, con su visera y su boton. */
function flatCap(ctx: Ctx, r: number): void {
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-r * 0.96, -r * 0.48);
  ctx.bezierCurveTo(-r * 1.0, -r * 1.02, -r * 0.4, -r * 1.36, r * 0.2, -r * 1.28);
  ctx.bezierCurveTo(r * 0.86, -r * 1.24, r * 1.12, -r * 0.8, r * 0.88, -r * 0.4);
  ctx.quadraticCurveTo(0, -r * 0.72, -r * 0.96, -r * 0.48);
  ctx.closePath();
  shaded(ctx, 0, -r * 0.86, r * 0.98, C.copper, 4.4);
  // Costuras.
  for (const [x, bend] of [[-0.34, -0.12], [0.3, 0.14]] as const) {
    ctx.beginPath();
    ctx.moveTo(r * 0.12, -r * 1.24);
    ctx.quadraticCurveTo(r * (x + bend), -r * 1.0, r * x, -r * 0.62);
    stroke(ctx, 'rgba(90, 38, 12, 0.6)', 2.4);
  }
  circle(ctx, r * 0.12, -r * 1.28, r * 0.09, C.outline);
  circle(ctx, r * 0.12, -r * 1.29, r * 0.055, C.brass[1]);
  // La visera, hacia delante.
  ctx.beginPath();
  ctx.moveTo(-r * 0.9, -r * 0.6);
  ctx.quadraticCurveTo(-r * 1.44, -r * 0.56, -r * 1.42, -r * 0.34);
  ctx.quadraticCurveTo(-r * 0.86, -r * 0.5, -r * 0.2, -r * 0.6);
  ctx.closePath();
  ctx.fillStyle = C.copper[2];
  ctx.fill();
  stroke(ctx, C.outline, 4);
  ellipse(ctx, -r * 0.42, -r * 1.04, r * 0.24, r * 0.08, 'rgba(255, 255, 255, 0.42)', -0.5);
}

function paintChimneyHead(ctx: Ctx, mood: BlasterMood): void {
  const r = 47;
  skull(ctx, r);
  eyes(ctx, mood, r);
  mouth(ctx, mood, -r * 0.24, r * 0.6, r * 0.24);
  flatCap(ctx, r);
}

/** Una antena de television por cañon y un catalejo de laton encima, atados con cuerda. */
function paintAntenna(ctx: Ctx): void {
  // La antena: la barra, los travesanos cada vez mas cortos y la bombilla en la punta.
  bar(ctx, 4, -152, 15, 8, C.metal, 2.8);
  for (const [x, h] of [[-96, 27], [-113, 23], [-129, 18], [-143, 13]] as const) {
    roundRect(ctx, x - 3, 15 - h, 6, h * 2, 3);
    ctx.fillStyle = C.metal[1];
    ctx.fill();
    stroke(ctx, C.outline, 2.6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 1.4, 15 - h + 4, 1.6, h * 2 - 10);
  }
  bar(ctx, 8, -4, 15, 13, C.wood, 2.8);
  bulb(ctx, -158, 15);
  // El catalejo: tres tubos que se abren hacia delante, con sus anillas y la lente.
  bar(ctx, 6, -26, -1, 17, C.brass, 3);
  bar(ctx, -22, -54, -1, 23, C.copper, 3);
  bar(ctx, -50, -84, -1, 29, C.brass, 3);
  for (const [x, h] of [[-24, 25], [-52, 31], [-83, 34]] as const) bar(ctx, x + 3, x - 3, -1, h, C.brass, 2.6);
  ellipse(ctx, -87, -1, 5, 14, C.glass[1]);
  ctx.beginPath();
  ctx.ellipse(-87, -1, 5, 14, 0, 0, TAU);
  stroke(ctx, C.outline, 2.6);
  ellipse(ctx, -88, -6, 2, 5, '#ffffff');
  // Las ataduras.
  for (const x of [-14, -66]) {
    for (const dx of [-3, 3]) {
      ctx.beginPath();
      ctx.moveTo(x + dx, -12);
      ctx.lineTo(x + dx - 2, 20);
      stroke(ctx, '#6a4a1a', 4.6);
      ctx.beginPath();
      ctx.moveTo(x + dx, -11);
      ctx.lineTo(x + dx - 2, 19);
      stroke(ctx, '#f0d9a4', 2.4);
    }
  }
  mitten(ctx, -44, 20);
  mitten(ctx, -13, 21);
}

// ---------------------------------------------------------------------------
// B: inquilino del deposito

/** Solo asoma la frente con un ojo enorme; la tapa del deposito, de sombrero. */
function paintTankHead(ctx: Ctx, mood: BlasterMood): void {
  const r = 50;
  ctx.beginPath();
  ctx.ellipse(0, 8, r, r * 0.96, 0, 0, TAU);
  shaded(ctx, 0, 8, r, C.skin, 4.6);
  freckles(ctx, C.led, [[r * 0.66, 6, 6], [r * 0.76, 16, 4.6], [r * 0.56, 20, 4.6]]);
  const e = { x: -12, y: -11, r: 25 };
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  eye(ctx, e.x, e.y, e.r, e.r, C.outline, false, true, mood === 'talk' ? -0.1 : -0.36);
  // Un aro de color alrededor de la pupila, para que el ojo diga algo mas que blanco.
  ctx.beginPath();
  ctx.arc(e.x + e.r * (mood === 'talk' ? -0.1 : -0.36), e.y + 1, e.r * 0.55, 0, TAU);
  stroke(ctx, C.copper[1], 4);
  if (mood === 'hurt') {
    ellipse(ctx, e.x, e.y, e.r + 1, e.r + 1, C.skin[1]);
    ctx.beginPath();
    for (const side of [-1, 1]) {
      ctx.moveTo(e.x + side * e.r * 0.7, e.y - e.r * 0.5);
      ctx.lineTo(e.x + side * e.r * 0.12, e.y);
      ctx.lineTo(e.x + side * e.r * 0.7, e.y + e.r * 0.5);
    }
    stroke(ctx, C.outline, 4.6);
  } else if (mood !== 'talk') {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(e.x, e.y, e.r, e.r, 0, 0, TAU);
    ctx.clip();
    const [left, right, below] = mood === 'aim' ? [0.42, 0.42, 0.5] : mood === 'rage' ? [0.1, 0.72, 1.2] : [0.6, 0.44, 1.2];
    ctx.fillStyle = C.skin[1];
    ctx.beginPath();
    ctx.moveTo(e.x - e.r * 1.2, e.y - e.r * 1.3);
    ctx.lineTo(e.x + e.r * 1.2, e.y - e.r * 1.3);
    ctx.lineTo(e.x + e.r * 1.2, e.y - e.r * right);
    ctx.lineTo(e.x - e.r * 1.2, e.y - e.r * left);
    ctx.closePath();
    ctx.fill();
    stroke(ctx, C.outline, 3.6);
    // Apuntando, tambien sube el parpado de abajo: entrecierra el ojo.
    ctx.beginPath();
    ctx.rect(e.x - e.r * 1.2, e.y + e.r * below, e.r * 2.4, e.r);
    ctx.fill();
    stroke(ctx, C.outline, 3.6);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r, 0, TAU);
    stroke(ctx, C.outline, 3);
  }
  // La tapa: un cono de tablas con su remate de cobre y el alero.
  ctx.translate(0, -6);
  ctx.beginPath();
  ctx.moveTo(-70, -30);
  ctx.quadraticCurveTo(-30, -52, 0, -94);
  ctx.quadraticCurveTo(30, -52, 70, -30);
  ctx.quadraticCurveTo(0, -12, -70, -30);
  ctx.closePath();
  shaded(ctx, -8, -40, 66, C.wood, 4.6);
  for (const x of [-42, -14, 14, 42]) {
    ctx.beginPath();
    ctx.moveTo(x * 0.05, -90);
    ctx.quadraticCurveTo(x * 0.5, -52, x, -24);
    stroke(ctx, 'rgba(62, 32, 12, 0.65)', 2.6);
  }
  ctx.beginPath();
  ctx.moveTo(-73, -31);
  ctx.quadraticCurveTo(0, -10, 73, -31);
  stroke(ctx, C.outline, 11);
  ctx.beginPath();
  ctx.moveTo(-72, -32);
  ctx.quadraticCurveTo(0, -11, 72, -32);
  stroke(ctx, C.copper[1], 5.4);
  circle(ctx, 0, -96, 9, C.outline);
  circle(ctx, 0, -96, 6, C.copper[1]);
  circle(ctx, -2, -98, 2.4, C.copper[0]);
  ellipse(ctx, -30, -52, 13, 4, 'rgba(255, 255, 255, 0.35)', -0.7);
}

/** Una tuberia de cobre por tramos, con su llave de paso, que acaba en un embudo con la bombilla dentro. */
function paintPipe(ctx: Ctx): void {
  bar(ctx, 12, -58, 0, 21, C.copper, 3.4);
  bar(ctx, -54, -116, 0, 21, C.copper, 3.4);
  for (const x of [8, -56]) bar(ctx, x + 5, x - 5, 0, 28, C.brass, 3);
  ctx.beginPath();
  ctx.moveTo(-110, -11);
  ctx.quadraticCurveTo(-126, -13, -140, -28);
  ctx.lineTo(-140, 28);
  ctx.quadraticCurveTo(-126, 13, -110, 11);
  ctx.closePath();
  ctx.fillStyle = tube(ctx, -28, 28, C.brass);
  ctx.fill();
  stroke(ctx, C.outline, 3.8);
  ellipse(ctx, -140, 0, 11, 30, C.outline);
  ellipse(ctx, -140, 0, 7.5, 25.5, C.copper[2]);
  bulb(ctx, -139, 0, 8);
  // La llave de paso.
  bar(ctx, -81, -87, -17, 14, C.metal, 2.8);
  ctx.beginPath();
  ctx.ellipse(-84, -26, 15, 5.5, 0, 0, TAU);
  ctx.fillStyle = '#e4533f';
  ctx.fill();
  stroke(ctx, C.outline, 3);
  ellipse(ctx, -88, -27.5, 6, 1.6, 'rgba(255, 255, 255, 0.6)');
}

// ---------------------------------------------------------------------------
// C: deshollinador

function paintSweepBody(ctx: Ctx): void {
  segment(ctx, 6, -74, 38, 34);
  segment(ctx, 2, -98, 35, 28, 0, false);
  // Tirantes de laton.
  for (const x of [-14, 20]) {
    ctx.beginPath();
    ctx.moveTo(x, -92);
    ctx.quadraticCurveTo(x - 5, -66, x - 2, -40);
    stroke(ctx, C.outline, 8);
    ctx.beginPath();
    ctx.moveTo(x, -92);
    ctx.quadraticCurveTo(x - 5, -66, x - 2, -40);
    stroke(ctx, C.brass[1], 4);
  }
  scarfWrap(ctx, 2, -112, 37, 17);
}

/** Chistera abollada, con la cinta de cobre y un parche. */
function topHat(ctx: Ctx, r: number): void {
  ctx.save();
  ctx.translate(r * 0.08, -r * 0.62);
  ctx.rotate(0.1);
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-r * 0.68, 0);
  ctx.quadraticCurveTo(-r * 0.62, -r * 0.62, -r * 0.8, -r * 1.12);
  ctx.quadraticCurveTo(-r * 0.3, -r * 1.02, 0, -r * 1.2);
  ctx.quadraticCurveTo(r * 0.4, -r * 1.34, r * 0.82, -r * 1.1);
  ctx.quadraticCurveTo(r * 0.6, -r * 0.6, r * 0.7, 0);
  ctx.closePath();
  shaded(ctx, 0, -r * 0.6, r, C.soot, 4.4);
  ctx.beginPath();
  ctx.moveTo(-r * 0.68, -r * 0.08);
  ctx.quadraticCurveTo(0, r * 0.1, r * 0.7, -r * 0.08);
  ctx.lineTo(r * 0.64, -r * 0.4);
  ctx.quadraticCurveTo(0, -r * 0.2, -r * 0.65, -r * 0.4);
  ctx.closePath();
  ctx.fillStyle = C.copper[1];
  ctx.fill();
  stroke(ctx, C.outline, 3.4);
  // El ala.
  ctx.beginPath();
  ctx.ellipse(0, r * 0.02, r * 1.2, r * 0.2, 0, 0, TAU);
  shaded(ctx, 0, 0, r * 1.2, C.soot, 4.2);
  // El parche, cosido.
  ctx.save();
  ctx.translate(r * 0.3, -r * 0.8);
  ctx.rotate(0.24);
  ctx.fillStyle = C.belly[1];
  ctx.fillRect(-r * 0.15, -r * 0.15, r * 0.3, r * 0.3);
  ctx.beginPath();
  ctx.rect(-r * 0.15, -r * 0.15, r * 0.3, r * 0.3);
  stroke(ctx, C.outline, 2.4);
  ctx.restore();
  ellipse(ctx, -r * 0.42, -r * 0.78, r * 0.09, r * 0.26, 'rgba(255, 255, 255, 0.32)', 0.1);
  ctx.restore();
}

function paintSweepHead(ctx: Ctx, mood: BlasterMood): void {
  const r = 47;
  skull(ctx, r);
  // Hollin en la mejilla y en la frente.
  for (const [x, y, rx, ry, a] of [[0.5, 0.12, 0.26, 0.14, -0.4], [0.42, 0.36, 0.17, 0.09, -0.3], [-0.66, 0.24, 0.13, 0.08, 0.4]] as const) ellipse(ctx, x * r, y * r, rx * r, ry * r, 'rgba(22, 22, 34, 0.56)', a);
  eyes(ctx, mood, r);
  mouth(ctx, mood, -r * 0.28, r * 0.5, r * 0.26);
  topHat(ctx, r);
}

/** El cepillo de deshollinar: una vara por tramos con un erizo redondo de cerdas y la bombilla en medio. */
function paintBrush(ctx: Ctx): void {
  bar(ctx, 58, -20, 0, 9, C.wood, 3);
  bar(ctx, -16, -112, 0, 9, C.wood, 3);
  for (const x of [54, -18, -108]) bar(ctx, x + 5, x - 5, 0, 14, C.brass, 2.8);
  const x = -136;
  const bristles = (color: string, width: number, shorter: number) => {
    ctx.lineCap = 'round';
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * TAU;
      const r = 31 - (i % 2) * 4 - shorter;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 6, Math.sin(a) * 6);
      ctx.lineTo(x + Math.cos(a) * r, Math.sin(a) * r);
      stroke(ctx, color, width);
    }
  };
  bristles(C.outline, 9, 0);
  bristles(C.soot[1], 4.6, 1);
  ctx.save();
  ctx.translate(-1, -1.5);
  bristles('rgba(150, 160, 200, 0.55)', 1.6, 5);
  ctx.restore();
  circle(ctx, x, 0, 13, C.outline);
  circle(ctx, x, 0, 10, C.brass[1]);
  bulb(ctx, x, 0, 6);
  mitten(ctx, -46, 3);
  mitten(ctx, 6, 3);
}

// ---------------------------------------------------------------------------

const BODIES: Record<BlasterDesign, ((ctx: Ctx) => void) | null> = { chimney: paintChimneyBody, tank: null, sweep: paintSweepBody };
const HEADS: Record<BlasterDesign, (ctx: Ctx, mood: BlasterMood) => void> = { chimney: paintChimneyHead, tank: paintTankHead, sweep: paintSweepHead };
const GUNS: Record<BlasterDesign, (ctx: Ctx) => void> = { chimney: paintAntenna, tank: paintPipe, sweep: paintBrush };

/** Con cuerpo aparte. El del deposito no lo tiene: solo se le ve la cabeza. */
export const hasBlasterBody = (design: BlasterDesign): boolean => BODIES[design] !== null;

export function paintBlasterBody(ctx: Ctx, design: BlasterDesign): void {
  ctx.translate(BLASTER_SIZE.body.cx, BLASTER_SIZE.body.cy);
  BODIES[design]?.(ctx);
}

export function paintBlasterHead(ctx: Ctx, design: BlasterDesign, mood: BlasterMood): void {
  ctx.translate(BLASTER_SIZE.head.cx, BLASTER_SIZE.head.cy);
  HEADS[design](ctx, mood);
}

/** El trasto con el que apunta, tendido hacia la izquierda, con su eje en 0, 0. */
export function paintBlasterGun(ctx: Ctx, design: BlasterDesign): void {
  ctx.translate(BLASTER_SIZE.gun.cx, BLASTER_SIZE.gun.cy);
  GUNS[design](ctx);
}
