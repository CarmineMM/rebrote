/**
 * Arte de Nimda, el de las Mil Puertas (T-094), jefe del brote 9, sin Phaser: las tres propuestas de NI-10 (`NIMDA_DESIGNS`).
 * Las compara la galeria `/proposals/jefes.html`. Tambien sus medidas y montajes (`NIMDA_SIZE`, `NIMDA_RIGS`) y los pintores de sus
 * piezas: lo que asoma por la puerta, el cuerpo entero, la cabeza con cuatro caras (`NimdaMood`), la pata y las llaves. Los registra
 * `nimdaTextures.ts` y los monta `nimdaFigure.ts`.
 *
 * Se le ve de dos maneras: asomado de medio cuerpo a una puerta (`peek`), y a pie cuando ya no le quedan (`afoot`). Lleva la tinta de sus
 * tropas y de sus puertas (casi negro con brillo morado, luz lila y laton, `doorArt.ts`). Nunca dice nada del nombre al reves (NI-01).
 *
 * Mismo estilo que los gusanos (`wormArt.ts`): degradado con la luz arriba a la izquierda, contorno oscuro y ojos con brillo. Medidas en
 * pixeles de diseno con 160 por casilla, los pies en 0, 0 y mirando a la izquierda.
 */
import { type Ctx, circle, ellipse } from './canvasKit';
import { eye, freckles, jointedLeg, radial, stroke, type Point } from './bugArt';

export type NimdaDesign = 'porter' | 'door' | 'heads';
export const NIMDA_DESIGN_IDS: readonly NimdaDesign[] = ['porter', 'door', 'heads'];

/** Caras: tranquilo, enfadado (a pie), mordiendo (o hablando) y dolorido. */
export type NimdaMood = 'idle' | 'angry' | 'bite' | 'hurt';
export const NIMDA_MOODS: readonly NimdaMood[] = ['idle', 'angry', 'bite', 'hurt'];

export interface NimdaProposal {
  readonly id: NimdaDesign;
  readonly letter: string;
  readonly name: string;
  /** Para el rotulo de la galeria. */
  readonly short: string;
  readonly about: string;
}

export const NIMDA_DESIGNS: readonly NimdaProposal[] = [
  {
    id: 'porter',
    letter: 'A',
    name: 'Ciempiés portero',
    short: 'portero',
    about:
      'Un ciempiés con gorra, librea, guantes blancos y un bigote muy cuidado, que lleva las llaves de todas las puertas. Se asoma de medio cuerpo, agitando el manojo; a pie se le ve entero, con sus zapatitos.',
  },
  {
    id: 'door',
    letter: 'B',
    name: 'La puerta es él',
    short: 'puerta',
    about:
      'Una puerta con patas: la mirilla es su ojo, el buzón su boca y el pomo su nariz. Asomado es la puerta que de pronto te mira; a pie, se levanta y echa a andar. Es la que menos se distingue de las demás puertas.',
  },
  {
    id: 'heads',
    letter: 'C',
    name: 'Gusano de cinco cabezas',
    short: 'cinco cabezas',
    about:
      'Un gusano con una cabeza por carril, cada una a lo suyo. Asomado saca la grande y otra curiosa por detrás; a pie se le ven las cinco, discutiendo por dónde ir.',
  },
];

/** La que usa el juego: el portero (NI-10, Carmine, 23 dic 2026). */
export const NIMDA_DESIGN: NimdaDesign = 'porter';

// ---------------------------------------------------------------------------
// Medidas y montaje

/** Lienzos de las piezas. `cx`, `cy` es el punto por el que se coloca cada una: el pie en los cuerpos, el centro en la cabeza y de donde cuelga la pata y las llaves. */
export const NIMDA_SIZE = {
  neck: { width: 240, height: 220, cx: 130, cy: 200 },
  body: { width: 380, height: 280, cx: 170, cy: 250 },
  head: { width: 230, height: 230, cx: 115, cy: 130 },
  leg: { width: 60, height: 76, cx: 34, cy: 10 },
  keys: { width: 84, height: 104, cx: 42, cy: 12 },
} as const;

/** Donde va una pieza, cuanto se estira y cuanto gira. */
export interface NimdaPlace extends Point {
  readonly scale: number;
  readonly angle: number;
}

export interface NimdaLeg extends Point {
  readonly scale: number;
  /** Las de atras van por detras del cuerpo, mas oscuras. */
  readonly back: boolean;
}

interface Box {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

/** Montaje de una postura. Las cabezas, de la de atras a la de delante: la ultima es la que habla y muerde. */
export interface NimdaStance {
  /** El cuerpo entero o, asomado, solo lo que sale por la puerta. */
  readonly torso: 'neck' | 'body';
  readonly heads: readonly NimdaPlace[];
  readonly legs: readonly NimdaLeg[];
  readonly keys: Point | null;
  /** Donde va el pico del bocadillo. */
  readonly bubble: Point;
  /** Caja holgada para el doble clic de la ficha (T-010). */
  readonly hitBox: Box;
}

export interface NimdaRig {
  readonly peek: NimdaStance;
  readonly afoot: NimdaStance;
  /** La puerta por la que se asoma es el mismo: la de siempre se esconde detras. */
  readonly isDoor: boolean;
}

const at = (x: number, y: number, scale = 1, angle = 0): NimdaPlace => ({ x, y, scale, angle });
const legs = (back: boolean, y: number, scale: number, ...xs: readonly number[]): NimdaLeg[] => xs.map((x) => ({ x, y, scale, back }));

export const NIMDA_RIGS: Record<NimdaDesign, NimdaRig> = {
  porter: {
    peek: {
      torso: 'neck',
      heads: [at(-38, -112)],
      legs: [],
      keys: { x: -84, y: -40 },
      bubble: { x: -44, y: -212 },
      hitBox: { left: -120, right: 80, top: -220, bottom: 10 },
    },
    afoot: {
      torso: 'body',
      heads: [at(-72, -132, 1.06)],
      legs: [...legs(true, -36, 0.84, 18, 54, 90, 126, 160), ...legs(false, -30, 0.92, 0, 36, 72, 108, 144)],
      keys: { x: -96, y: -58 },
      bubble: { x: -78, y: -238 },
      hitBox: { left: -150, right: 200, top: -240, bottom: 14 },
    },
    isDoor: false,
  },
  door: {
    peek: {
      torso: 'neck',
      heads: [at(-2, -82)],
      legs: [],
      keys: null,
      bubble: { x: 0, y: -196 },
      hitBox: { left: -90, right: 90, top: -190, bottom: 10 },
    },
    afoot: {
      torso: 'body',
      heads: [at(-2, -132, 1.08)],
      legs: [...legs(true, -54, 1.05, 34), ...legs(false, -50, 1.12, -30)],
      keys: null,
      bubble: { x: 0, y: -256 },
      hitBox: { left: -100, right: 100, top: -256, bottom: 14 },
    },
    isDoor: true,
  },
  heads: {
    peek: {
      torso: 'neck',
      heads: [at(34, -150, 0.5, 10), at(-44, -96, 0.94)],
      legs: [],
      keys: null,
      bubble: { x: -48, y: -190 },
      hitBox: { left: -120, right: 80, top: -196, bottom: 10 },
    },
    afoot: {
      torso: 'body',
      heads: [at(122, -152, 0.54, 12), at(66, -202, 0.56, 6), at(4, -222, 0.56, -2), at(-104, -58, 0.54, -8), at(-74, -132, 0.98)],
      legs: [],
      keys: null,
      bubble: { x: -74, y: -228 },
      hitBox: { left: -150, right: 170, top: -270, bottom: 14 },
    },
    isDoor: false,
  },
};

// ---------------------------------------------------------------------------
// Colores

export const NIMDA_COLORS = {
  outline: '#120b20',
  /** Claro, medio y oscuro de la piel: la tinta de sus tropas. */
  skin: ['#a48fd6', '#4d3a78', '#1f1733'],
  belly: ['#d9c6ff', '#8a70c4', '#45336e'],
  /** La librea: violeta vivo, para que se lea sobre la piel. */
  livery: ['#b07af0', '#7440b8', '#3f2170'],
  brass: ['#fff0b8', '#e0b04a', '#8a5f1c'],
  glove: ['#ffffff', '#efe6f7', '#b9a9cf'],
  stone: ['#c2b7dc', '#8a7fa6', '#565069'],
  wood: ['#6d589c', '#3c2d5e', '#1f1733'],
  led: '#c9a6ff',
  cheek: 'rgba(214, 150, 255, 0.5)',
  mouth: '#4a1560',
  tongue: '#c06ae0',
  tooth: '#fffaf3',
} as const;

const C = NIMDA_COLORS;
const TAU = Math.PI * 2;

// ---------------------------------------------------------------------------
// Comun a las tres

function shaded(ctx: Ctx, x: number, y: number, r: number, colors: readonly [string, string, string], width = 4): void {
  ctx.fillStyle = radial(ctx, x, y, r, colors);
  ctx.fill();
  stroke(ctx, C.outline, width);
}

function ring(ctx: Ctx, x: number, y: number, rx: number, ry: number, colors: readonly [string, string, string], angle = 0): void {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, TAU);
  shaded(ctx, x, y, Math.max(rx, ry), colors);
}

function button(ctx: Ctx, x: number, y: number, r = 5): void {
  circle(ctx, x, y, r + 2, C.outline);
  circle(ctx, x, y, r, C.brass[1]);
  circle(ctx, x - r * 0.3, y - r * 0.35, r * 0.45, C.brass[0]);
}

/** Antena con su bombilla lila. */
function antenna(ctx: Ctx, x0: number, y0: number, x1: number, y1: number): void {
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(x0, y1, x1, y1);
  stroke(ctx, C.outline, 5);
  circle(ctx, x1, y1, 11, 'rgba(201, 166, 255, 0.35)');
  circle(ctx, x1, y1, 7, C.led);
  circle(ctx, x1 - 2, y1 - 2.4, 2.8, '#ffffff');
}

/** Guante blanco agarrado a algo: la palma y tres dedos hacia `dir` (-1, izquierda). */
function glove(ctx: Ctx, x: number, y: number, dir: -1 | 1, size = 1): void {
  const r = 10 * size;
  for (const dy of [-0.8, 0, 0.8]) {
    ctx.beginPath();
    ctx.ellipse(x + dir * r * 0.9, y + dy * r, r * 0.78, r * 0.44, 0, 0, TAU);
    shaded(ctx, x + dir * r * 0.9, y + dy * r, r, C.glove, 2.6);
  }
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  shaded(ctx, x, y, r, C.glove, 2.8);
}

/** Brazo de manga morada, de `from` a `to` pasando por `elbow`, con su puno de laton. La mano va aparte. */
function sleeve(ctx: Ctx, from: Point, elbow: Point, to: Point): void {
  jointedLeg(ctx, [from, elbow, to], 13, C.livery[1], C.outline);
  circle(ctx, to.x, to.y, 8, C.outline);
  circle(ctx, to.x, to.y, 5.6, C.brass[1]);
}

/** Borde de dentro del marco de la puerta, a la derecha (`doorArt.ts`, a su tamano en el cesped): lo que asoma no lo pisa. */
const JAMB = 37;

/** Pinta lo que sale por el hueco: recortado en el marco y con la parte de atras deshecha en la luz de la puerta. */
function throughDoor(ctx: Ctx, paint: () => void): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(-200, -220, 200 + JAMB, 240);
  ctx.clip();
  paint();
  const g = ctx.createLinearGradient(JAMB - 26, 0, JAMB, 0);
  g.addColorStop(0, 'rgba(0, 0, 0, 0)');
  g.addColorStop(1, 'rgba(0, 0, 0, 1)');
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = g;
  ctx.fillRect(JAMB - 26, -220, 60, 240);
  ctx.restore();
}

interface Eyes {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/** Ojos con su parpado o su ceja. Tranquilo, a media asta: mira por encima del hombro. Enfadado, las cejas se juntan. */
function eyes(ctx: Ctx, mood: NimdaMood, list: readonly Eyes[], lid: string): void {
  ctx.lineCap = 'round';
  list.forEach((e, i) => {
    eye(ctx, e.x, e.y, e.r, e.r * 1.1, C.outline, false, i === 0);
    if (mood === 'hurt') {
      // La piel es oscura: el ojo apretado se pinta sobre el parpado claro para que se vea.
      ellipse(ctx, e.x, e.y, e.r + 1, e.r * 1.1 + 1, lid);
      const dir = i === 0 ? 1 : -1;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      if (list.length === 1) {
        // Con un solo ojo, apretado por los dos lados.
        for (const side of [-1, 1]) {
          ctx.moveTo(e.x + side * e.r * 0.62, e.y - e.r * 0.6);
          ctx.lineTo(e.x + side * e.r * 0.1, e.y);
          ctx.lineTo(e.x + side * e.r * 0.62, e.y + e.r * 0.6);
        }
        stroke(ctx, C.outline, 4);
        return;
      }
      ctx.moveTo(e.x - dir * e.r * 0.6, e.y - e.r * 0.6);
      ctx.lineTo(e.x + dir * e.r * 0.5, e.y);
      ctx.lineTo(e.x - dir * e.r * 0.6, e.y + e.r * 0.6);
      stroke(ctx, C.outline, 4);
      return;
    }
    if (mood === 'bite') return;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(e.x, e.y, e.r, e.r * 1.1, 0, 0, TAU);
    ctx.clip();
    ctx.fillStyle = lid;
    ctx.beginPath();
    const inner = i === 0 ? 1 : -1;
    const drop = mood === 'angry' ? 0.5 : 0;
    ctx.moveTo(e.x - e.r * 1.2, e.y - e.r * 1.4);
    ctx.lineTo(e.x + e.r * 1.2, e.y - e.r * 1.4);
    ctx.lineTo(e.x + e.r * 1.2, e.y - e.r * (0.42 - inner * drop));
    ctx.lineTo(e.x - e.r * 1.2, e.y - e.r * (0.42 + inner * drop));
    ctx.closePath();
    ctx.fill();
    stroke(ctx, C.outline, 3);
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(e.x, e.y, e.r, e.r * 1.1, 0, 0, TAU);
    stroke(ctx, C.outline, 2.6);
  });
}

/** Boca con el centro en (x, y), de ancho `w`: sonrisa de lado, dientes apretados, abierta o de "ay". */
function mouth(ctx: Ctx, mood: NimdaMood, x: number, y: number, w: number): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  if (mood === 'idle') {
    ctx.moveTo(x - w, y - 1);
    ctx.quadraticCurveTo(x, y + w * 0.7, x + w, y - w * 0.3);
    stroke(ctx, C.outline, 3.8);
    return;
  }
  if (mood === 'hurt') {
    ctx.ellipse(x, y + 2, w * 0.5, w * 0.46, 0, 0, TAU);
    ctx.fillStyle = C.mouth;
    ctx.fill();
    stroke(ctx, C.outline, 3);
    return;
  }
  const open = mood === 'bite' ? 1.5 : 0.66;
  const lips = () => {
    ctx.beginPath();
    ctx.moveTo(x - w, y - w * 0.3);
    ctx.quadraticCurveTo(x, y - w * 0.1, x + w, y - w * 0.34);
    ctx.quadraticCurveTo(x + w * 0.7, y + w * open, x, y + w * open);
    ctx.quadraticCurveTo(x - w * 0.8, y + w * open, x - w, y - w * 0.3);
    ctx.closePath();
  };
  lips();
  ctx.fillStyle = mood === 'bite' ? C.mouth : C.tooth;
  ctx.fill();
  if (mood === 'bite') {
    ctx.save();
    ctx.clip();
    ellipse(ctx, x, y + w * 1.25, w * 0.62, w * 0.5, C.tongue);
    ctx.fillStyle = C.tooth;
    for (const dx of [-0.55, 0, 0.55]) ctx.fillRect(x + dx * w - w * 0.17, y - w * 0.3, w * 0.34, w * 0.42);
    ctx.restore();
    lips();
  } else {
    for (const dx of [-0.45, 0, 0.45]) {
      ctx.moveTo(x + dx * w, y - w * 0.2);
      ctx.lineTo(x + dx * w, y + w * open * 0.86);
    }
  }
  stroke(ctx, C.outline, 3.4);
}

/** Cabeza redonda de gusano, con su brillo y sus pecas de luz. Encima va la cara. */
function skull(ctx: Ctx, r: number): void {
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.96, 0, 0, TAU);
  shaded(ctx, 0, 0, r, C.skin, 4.6);
  ellipse(ctx, -r * 0.4, -r * 0.56, r * 0.26, r * 0.12, 'rgba(255, 255, 255, 0.4)', -0.45);
  freckles(ctx, C.led, [
    [r * 0.6, r * 0.04, 7],
    [r * 0.72, r * 0.24, 5],
    [r * 0.54, r * 0.34, 5],
  ]);
  ellipse(ctx, r * 0.12, r * 0.3, r * 0.17, r * 0.1, C.cheek);
}

// ---------------------------------------------------------------------------
// A: ciempies portero

/** Un tramo de librea: el anillo violeta con su raya de laton y su boton. */
function liveryRing(ctx: Ctx, x: number, y: number, rx: number, ry: number, angle = 0): void {
  ring(ctx, x, y, rx, ry, C.livery, angle);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, rx - 2, ry - 2, angle, 0, TAU);
  ctx.clip();
  ctx.beginPath();
  ctx.ellipse(x + rx * 0.3, y, rx * 0.66, ry * 1.02, angle, 1.75, 4.5);
  stroke(ctx, C.brass[1], 4);
  ctx.restore();
}

function paintPorterNeck(ctx: Ctx): void {
  throughDoor(ctx, () => {
    liveryRing(ctx, 26, -48, 34, 38);
    liveryRing(ctx, 0, -62, 36, 38);
  });
  // El brazo de atras, agarrado al marco por la derecha.
  sleeve(ctx, { x: 6, y: -70 }, { x: 36, y: -92 }, { x: 58, y: -74 });
  glove(ctx, 65, -70, -1);
  liveryRing(ctx, -22, -76, 37, 38);
  // Pechera, cuello blanco y pajarita de laton.
  button(ctx, -46, -58);
  button(ctx, -36, -44);
  // El brazo de delante, con el que ensena las llaves.
  sleeve(ctx, { x: -14, y: -62 }, { x: -44, y: -30 }, { x: -76, y: -42 });
  glove(ctx, -84, -44, -1);
}

function paintPorterBody(ctx: Ctx): void {
  // De la cola, a la derecha, hacia la cabeza: piel y librea, y el pecho levantado.
  ring(ctx, 178, -32, 24, 21, C.skin);
  circle(ctx, 200, -36, 6, C.led);
  liveryRing(ctx, 150, -40, 30, 28);
  ring(ctx, 118, -44, 32, 31, C.skin);
  liveryRing(ctx, 84, -47, 35, 34);
  ring(ctx, 48, -51, 36, 36, C.skin);
  liveryRing(ctx, 12, -60, 39, 39);
  liveryRing(ctx, -18, -80, 39, 40);
  liveryRing(ctx, -44, -98, 36, 36);
  button(ctx, -56, -72, 5.5);
  button(ctx, -44, -56, 5.5);
  button(ctx, -28, -42, 5.5);
  sleeve(ctx, { x: -26, y: -84 }, { x: -58, y: -44 }, { x: -88, y: -60 });
  glove(ctx, -97, -62, -1);
}

/** Pata corta con polaina blanca y zapatito. */
function paintPorterLeg(ctx: Ctx): void {
  jointedLeg(ctx, [{ x: 0, y: 0 }, { x: 4, y: 18 }, { x: -2, y: 34 }], 10, C.skin[1], C.outline);
  ctx.beginPath();
  ctx.ellipse(-2, 33, 7.5, 6, 0, 0, TAU);
  shaded(ctx, -2, 33, 8, C.glove, 2.6);
  ctx.beginPath();
  ctx.moveTo(8, 34);
  ctx.quadraticCurveTo(10, 46, 2, 46);
  ctx.lineTo(-18, 46);
  ctx.quadraticCurveTo(-25, 37, -9, 35);
  ctx.closePath();
  ctx.fillStyle = C.outline;
  ctx.fill();
  ellipse(ctx, -13, 39.5, 4.4, 1.9, 'rgba(217, 198, 255, 0.75)', -0.25);
}

/** Gorra de portero: visera hacia la izquierda, cinta de laton con su chapa y copa violeta. */
function cap(ctx: Ctx, r: number): void {
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-r * 0.86, -r * 0.62);
  ctx.bezierCurveTo(-r * 1.02, -r * 1.16, -r * 0.7, -r * 1.56, -r * 0.02, -r * 1.56);
  ctx.bezierCurveTo(r * 0.7, -r * 1.56, r * 1.02, -r * 1.2, r * 0.78, -r * 0.62);
  ctx.closePath();
  shaded(ctx, 0, -r * 1.05, r, C.livery, 4.4);
  ellipse(ctx, -r * 0.36, -r * 1.32, r * 0.3, r * 0.09, 'rgba(255, 255, 255, 0.4)', -0.24);
  // La cinta.
  ctx.beginPath();
  ctx.moveTo(-r * 0.92, -r * 0.84);
  ctx.quadraticCurveTo(0, -r * 1.1, r * 0.86, -r * 0.86);
  ctx.lineTo(r * 0.8, -r * 0.54);
  ctx.quadraticCurveTo(0, -r * 0.78, -r * 0.9, -r * 0.5);
  ctx.closePath();
  const band = ctx.createLinearGradient(-r, 0, r, 0);
  band.addColorStop(0, C.brass[0]);
  band.addColorStop(0.4, C.brass[1]);
  band.addColorStop(1, C.brass[2]);
  ctx.fillStyle = band;
  ctx.fill();
  stroke(ctx, C.outline, 3.6);
  // La visera.
  ctx.beginPath();
  ctx.moveTo(-r * 0.92, -r * 0.6);
  ctx.quadraticCurveTo(-r * 1.36, -r * 0.5, -r * 1.3, -r * 0.3);
  ctx.quadraticCurveTo(-r * 0.7, -r * 0.62, r * 0.12, -r * 0.6);
  ctx.quadraticCurveTo(-r * 0.4, -r * 0.8, -r * 0.92, -r * 0.6);
  ctx.closePath();
  ctx.fillStyle = C.outline;
  ctx.fill();
  stroke(ctx, C.outline, 3);
  ellipse(ctx, -r * 0.98, -r * 0.48, r * 0.17, r * 0.045, 'rgba(217, 198, 255, 0.8)', -0.3);
  // La chapa: el ojo de una cerradura.
  const x = -r * 0.22;
  const y = -r * 0.98;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.2, 0, TAU);
  shaded(ctx, x, y, r * 0.2, C.brass, 3.2);
  circle(ctx, x, y - r * 0.04, r * 0.065, C.outline);
  ctx.fillStyle = C.outline;
  ctx.fillRect(x - r * 0.032, y - r * 0.02, r * 0.064, r * 0.14);
}

/** Bigote de puntas rizadas, claro. Con la boca abierta se levanta. */
function moustache(ctx: Ctx, x: number, y: number, w: number, lift: number): void {
  ctx.lineJoin = 'round';
  for (const dir of [-1, 1] as const) {
    const tip = w * (dir < 0 ? 1 : 0.94);
    ctx.beginPath();
    ctx.moveTo(x, y - w * 0.12);
    ctx.bezierCurveTo(x + dir * tip * 0.4, y - w * 0.36, x + dir * tip * 0.72, y + w * 0.3, x + dir * tip * 1.08, y - w * (0.3 + lift));
    ctx.bezierCurveTo(x + dir * tip * 1.12, y + w * 0.3, x + dir * tip * 0.5, y + w * 0.52, x, y + w * 0.16);
    ctx.closePath();
    ctx.fillStyle = C.glove[1];
    ctx.fill();
    stroke(ctx, C.outline, 3);
  }
}

function paintPorterHead(ctx: Ctx, mood: NimdaMood): void {
  const r = 50;
  antenna(ctx, 30, -r * 0.7, 62, -r - 12);
  skull(ctx, r);
  eyes(ctx, mood, [{ x: -r * 0.46, y: -r * 0.12, r: r * 0.27 }, { x: r * 0.12, y: -r * 0.14, r: r * 0.23 }], C.skin[0]);
  const talking = mood === 'bite';
  if (talking || mood === 'hurt' || mood === 'angry') mouth(ctx, mood, -r * 0.3, r * 0.56, r * 0.27);
  moustache(ctx, -r * 0.28, r * (talking ? 0.33 : 0.38), r * 0.52, mood === 'angry' ? 0.3 : talking ? 0.2 : 0);
  cap(ctx, r);
}

/** El manojo: una argolla y tres llaves de laton, plata y lila. */
export function paintNimdaKeys(ctx: Ctx): void {
  ctx.translate(NIMDA_SIZE.keys.cx, NIMDA_SIZE.keys.cy);
  const key = (angle: number, length: number, color: string, shine: string) => {
    ctx.save();
    ctx.translate(0, 20);
    ctx.rotate(angle);
    ctx.lineCap = 'round';
    const shape = (line: string, extra: number) => {
      ctx.beginPath();
      ctx.arc(0, 14, 8, 0, TAU);
      ctx.moveTo(0, 23);
      ctx.lineTo(0, length);
      ctx.moveTo(0, length - 3);
      ctx.lineTo(9, length - 3);
      ctx.moveTo(0, length - 12);
      ctx.lineTo(7, length - 12);
      stroke(ctx, line, 5 + extra);
    };
    shape(C.outline, 5);
    shape(color, 0);
    ctx.beginPath();
    ctx.arc(0, 14, 8, 2.6, 4.4);
    stroke(ctx, shine, 2);
    ctx.restore();
  };
  key(0.62, 54, '#b9b4c9', '#ffffff');
  key(-0.58, 56, C.led, '#ffffff');
  key(0.04, 62, C.brass[1], C.brass[0]);
  for (const [color, width] of [[C.outline, 9], [C.brass[1], 4.6]] as const) {
    ctx.beginPath();
    ctx.arc(0, 10, 13, 0, TAU);
    stroke(ctx, color, width);
  }
}

// ---------------------------------------------------------------------------
// B: la puerta es el

/** Arco de `half` de medio ancho, con los pies en `foot` y la clave en `top`. */
function arch(ctx: Ctx, half: number, top: number, foot: number): void {
  const spring = top + half * 0.74;
  ctx.beginPath();
  ctx.moveTo(-half, foot);
  ctx.lineTo(-half, spring);
  ctx.bezierCurveTo(-half, top + half * 0.12, -half * 0.55, top, 0, top);
  ctx.bezierCurveTo(half * 0.55, top, half, top + half * 0.12, half, spring);
  ctx.lineTo(half, foot);
  ctx.closePath();
}

/** La puerta sin cara: el marco de piedra y la hoja de tablas, con el pie en `foot`. */
function doorBody(ctx: Ctx, foot: number): void {
  arch(ctx, 74, foot - 172, foot);
  shaded(ctx, 0, foot - 90, 110, C.stone, 5);
  ctx.save();
  arch(ctx, 72, foot - 170, foot);
  ctx.clip();
  for (const y of [-32, -66, -100]) {
    ctx.fillStyle = 'rgba(18, 11, 32, 0.5)';
    ctx.fillRect(-74, foot + y, 148, 3.4);
  }
  ctx.restore();
  arch(ctx, 55, foot - 154, foot);
  const g = ctx.createLinearGradient(-55, foot - 154, 55, foot);
  C.wood.forEach((color, i) => g.addColorStop(i / 2, color));
  ctx.fillStyle = g;
  ctx.fill();
  stroke(ctx, C.outline, 4.6);
  ctx.save();
  arch(ctx, 53, foot - 152, foot);
  ctx.clip();
  for (const x of [-28, 0, 28]) {
    ctx.fillStyle = C.outline;
    ctx.fillRect(x - 1.5, foot - 160, 3, 160);
    ctx.fillStyle = 'rgba(183, 156, 240, 0.22)';
    ctx.fillRect(x + 1.5, foot - 160, 2.6, 160);
  }
  for (const y of [-22, -136]) {
    ctx.fillStyle = C.outline;
    ctx.fillRect(-56, foot + y - 8, 112, 16);
    ctx.fillStyle = C.brass[2];
    ctx.fillRect(-56, foot + y - 5, 112, 10);
    for (const x of [-40, -14, 14, 40]) circle(ctx, x, foot + y, 3, C.brass[0]);
  }
  ctx.restore();
  // La clave del arco.
  ctx.beginPath();
  ctx.moveTo(-17, foot - 178);
  ctx.lineTo(17, foot - 178);
  ctx.lineTo(11, foot - 148);
  ctx.lineTo(-11, foot - 148);
  ctx.closePath();
  shaded(ctx, 0, foot - 164, 18, C.brass, 4);
}

function paintDoorNeck(ctx: Ctx): void {
  doorBody(ctx, 0);
}

function paintDoorBody(ctx: Ctx): void {
  doorBody(ctx, -48);
  // Los brazos: manguitos y guantes, en jarras.
  jointedLeg(ctx, [{ x: 70, y: -128 }, { x: 98, y: -104 }, { x: 74, y: -84 }], 11, C.skin[1], C.outline);
  jointedLeg(ctx, [{ x: -70, y: -128 }, { x: -100, y: -108 }, { x: -78, y: -86 }], 11, C.skin[1], C.outline);
  glove(ctx, 72, -84, -1, 1.05);
  glove(ctx, -74, -86, 1, 1.05);
}

/** Pata larga de bicho, con bota. */
function paintDoorLeg(ctx: Ctx): void {
  jointedLeg(ctx, [{ x: 0, y: -4 }, { x: 7, y: 18 }, { x: 0, y: 36 }], 13, C.skin[1], C.outline);
  ctx.beginPath();
  ctx.moveTo(11, 28);
  ctx.quadraticCurveTo(14, 48, 4, 48);
  ctx.lineTo(-20, 48);
  ctx.quadraticCurveTo(-30, 36, -9, 34);
  ctx.lineTo(-9, 28);
  ctx.closePath();
  shaded(ctx, -4, 38, 20, C.livery, 3.4);
}

/** Su cara, con el centro entre el ojo y la boca: la mirilla, el pomo por nariz y el buzon por boca. */
function paintDoorHead(ctx: Ctx, mood: NimdaMood): void {
  const r = 25;
  circle(ctx, -4, -24, r + 10, C.outline);
  ctx.beginPath();
  ctx.arc(-4, -24, r + 7, 0, TAU);
  shaded(ctx, -4, -24, r + 7, C.brass, 0.1);
  eyes(ctx, mood, [{ x: -4, y: -24, r }], C.wood[0]);
  // El pomo.
  button(ctx, -22, 16, 8);
  // El buzon: un marco de laton que se abre de par en par al hablar.
  const open = mood === 'bite' ? 19 : mood === 'hurt' ? 11 : 7;
  ctx.beginPath();
  ctx.roundRect(-36, 34 - 6, 66, open + 14, 7);
  shaded(ctx, -4, 38, 40, C.brass, 3.6);
  ctx.beginPath();
  ctx.roundRect(-29, 34, 52, open + 2, 4);
  ctx.fillStyle = C.mouth;
  ctx.fill();
  stroke(ctx, C.outline, 2.6);
  ctx.fillStyle = C.tooth;
  if (mood === 'bite' || mood === 'angry') {
    for (const x of [-24, -10, 4]) {
      ctx.beginPath();
      ctx.moveTo(x, 35);
      ctx.lineTo(x + 12, 35);
      ctx.lineTo(x + 6, 35 + (mood === 'bite' ? 10 : 7));
      ctx.closePath();
      ctx.fill();
    }
  }
}

// ---------------------------------------------------------------------------
// C: gusano de cinco cabezas

/** Un cuello de gusano: anillos de `from` a `to`, de `r0` a `r1`. */
function neck(ctx: Ctx, from: Point, bend: Point, to: Point, r0: number, r1: number, count: number): void {
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const u = 1 - t;
    const x = u * u * from.x + 2 * u * t * bend.x + t * t * to.x;
    const y = u * u * from.y + 2 * u * t * bend.y + t * t * to.y;
    const r = r0 + (r1 - r0) * t;
    ring(ctx, x, y, r, r * 0.92, i % 2 === 0 ? C.skin : C.belly);
  }
}

function paintHeadsNeck(ctx: Ctx): void {
  // La curiosa sale por la esquina del hueco, por delante del arco.
  neck(ctx, { x: 14, y: -74 }, { x: 34, y: -94 }, { x: 34, y: -126 }, 17, 13, 4);
  throughDoor(ctx, () => neck(ctx, { x: 30, y: -40 }, { x: 4, y: -44 }, { x: -20, y: -72 }, 34, 31, 4));
}

function paintHeadsBody(ctx: Ctx): void {
  // La cola y el cuerpo gordo, y un cuello para cada cabeza.
  ring(ctx, 172, -20, 20, 16, C.belly);
  ring(ctx, 146, -28, 30, 25, C.skin);
  neck(ctx, { x: 84, y: -66 }, { x: 122, y: -90 }, { x: 122, y: -128 }, 21, 13, 5);
  neck(ctx, { x: 52, y: -76 }, { x: 70, y: -130 }, { x: 66, y: -176 }, 21, 13, 6);
  neck(ctx, { x: 16, y: -76 }, { x: 8, y: -140 }, { x: 4, y: -194 }, 21, 13, 7);
  ring(ctx, 108, -40, 44, 38, C.belly);
  ring(ctx, 62, -48, 52, 46, C.skin);
  ring(ctx, 14, -52, 52, 48, C.belly);
  neck(ctx, { x: -18, y: -42 }, { x: -56, y: -18 }, { x: -84, y: -48 }, 20, 13, 4);
  neck(ctx, { x: -10, y: -66 }, { x: -34, y: -82 }, { x: -54, y: -106 }, 36, 30, 4);
}

function paintHeadsHead(ctx: Ctx, mood: NimdaMood): void {
  const r = 48;
  antenna(ctx, 14, -r + 6, 36, -r - 24);
  antenna(ctx, -12, -r + 4, -2, -r - 30);
  skull(ctx, r);
  eyes(ctx, mood, [{ x: -r * 0.44, y: -r * 0.14, r: r * 0.29 }, { x: r * 0.16, y: -r * 0.18, r: r * 0.25 }], C.skin[0]);
  mouth(ctx, mood, -r * 0.3, r * 0.42, r * 0.36);
}

// ---------------------------------------------------------------------------
// Lo que registra `nimdaTextures.ts`

interface Painters {
  readonly neck: (ctx: Ctx) => void;
  readonly body: (ctx: Ctx) => void;
  readonly head: (ctx: Ctx, mood: NimdaMood) => void;
  readonly leg: ((ctx: Ctx) => void) | null;
}

const PAINTERS: Record<NimdaDesign, Painters> = {
  porter: { neck: paintPorterNeck, body: paintPorterBody, head: paintPorterHead, leg: paintPorterLeg },
  door: { neck: paintDoorNeck, body: paintDoorBody, head: paintDoorHead, leg: paintDoorLeg },
  heads: { neck: paintHeadsNeck, body: paintHeadsBody, head: paintHeadsHead, leg: null },
};

export function paintNimdaTorso(ctx: Ctx, design: NimdaDesign, torso: NimdaStance['torso']): void {
  ctx.translate(NIMDA_SIZE[torso].cx, NIMDA_SIZE[torso].cy);
  PAINTERS[design][torso](ctx);
}

export function paintNimdaHead(ctx: Ctx, design: NimdaDesign, mood: NimdaMood): void {
  ctx.translate(NIMDA_SIZE.head.cx, NIMDA_SIZE.head.cy);
  PAINTERS[design].head(ctx, mood);
}

/** La pata, colgando de la cadera. Solo la registra quien anda con patas (`NIMDA_RIGS[design].afoot.legs`). */
export function paintNimdaLeg(ctx: Ctx, design: NimdaDesign): void {
  ctx.translate(NIMDA_SIZE.leg.cx, NIMDA_SIZE.leg.cy);
  PAINTERS[design].leg?.(ctx);
}
