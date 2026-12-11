/**
 * Arte de Michelangelo, el Paciente (T-056), jefe del brote 5, sin Phaser: lo registra `textures.ts` y lo colocan
 * `michelangeloView.ts` (en el tablero) y la foto de la ficha (`portrait.ts`). El Michelangelo real dormia todo el ano en los
 * disquetes y despertaba cada 6 de marzo, el cumpleanos del escultor. En el juego es una estatua de marmol blanco con forma de
 * bicho, dormida en medio del campo, con grietas que brillan al despertar (MI-14). Sin copiar ninguna escultura conocida: es un
 * bicho, no una persona, y no imita ninguna postura famosa. Tres propuestas, que se comparan en `/proposals/jefes.html`:
 * - **Pedestal** (`pedestal`): un bicho regordete sentado sobre un pedestal, con los bracitos cruzados y las antenas enroscadas;
 *   en el pedestal, una placa con forma de disquete y la fecha, 6·III.
 * - **Escarabajo** (`scarab`): un escarabajo grande tumbado sobre una losa, con el caparazon tallado en pistas, como un disco.
 * - **Polilla** (`moth`): una polilla con las alas plegadas, de pie sobre un capitel de columna.
 * Mismo estilo que el resto (guia de graficos, seccion 10): degradado con la luz arriba a la izquierda, contorno del mismo tono
 * mas oscuro, un reflejo suave y cara tierna. Aqui el marmol: blanco roto con vetas grises (el de sus tropas, Marmol blanco,
 * B5-02) y sombras frias. Mira a la izquierda, como todos los enemigos.
 *
 * El juego usa `STATUE_DESIGN`, el pedestal (elegido por Carmine). Ademas de la figura con cada cara (`StatueMood`), el
 * brillo de las grietas, la esquirla y la marca de la casilla.
 */
import { type Ctx, circle, ellipse } from './canvasKit';

export type StatueDesign = 'pedestal' | 'scarab' | 'moth';

/**
 * Lo que pone la cara: dormido (ojos cerrados), entreabriendo un ojo (al saltar y al hablar dormido), despierto (ojos que
 * brillan), mordiendo y dolorido.
 */
export type StatueMood = 'sleep' | 'stir' | 'awake' | 'bite' | 'hurt';

export const STATUE_MOODS: readonly StatueMood[] = ['sleep', 'stir', 'awake', 'bite', 'hurt'];

export interface StatueProposal {
  readonly id: StatueDesign;
  readonly letter: string;
  readonly name: string;
  /** Nombre corto, para el rotulo del tablero de la galeria. */
  readonly short: string;
  readonly about: string;
}

/** Las propuestas de la galeria (MI-14). Sus textos no los ve el jugador: van en espanol sin `src/i18n/`. */
export const STATUE_DESIGNS: readonly StatueProposal[] = [
  {
    id: 'pedestal',
    letter: 'A',
    name: 'Bicho de mármol sobre un pedestal',
    short: 'Pedestal',
    about:
      'Un bicho regordete de mármol blanco, sentado con los bracitos cruzados y las antenas enroscadas, sobre un pedestal con una placa en forma de disquete y la fecha: 6·III. Al despertar, las grietas le brillan y abre los ojos.',
  },
  {
    id: 'scarab',
    letter: 'B',
    name: 'Escarabajo tumbado sobre una losa',
    short: 'Escarabajo',
    about: 'Un escarabajo grande de mármol, tumbado sobre una losa, con el caparazón tallado en pistas, como un disco. Al despertar se le abren grietas que brillan entre las pistas.',
  },
  {
    id: 'moth',
    letter: 'C',
    name: 'Polilla en un capitel',
    short: 'Polilla',
    about: 'Una polilla de mármol con las alas plegadas, de pie sobre un capitel de columna, con las antenas como plumas. Al despertar se le agrietan las alas.',
  },
];

/** La que usa el juego: el pedestal (MI-14, Carmine la eligio en `/proposals/jefes.html` el 10 dic 2026). Las otras quedan como referencia. */
export const STATUE_DESIGN: StatueDesign = 'pedestal';

// ---------------------------------------------------------------------------
// Medidas

/**
 * Lienzos, en pixeles de diseno (160 por casilla, como el gusano). La figura entera (con su base) se coloca por sus pies
 * (`footX`, `footY`): el centro de la base, en el suelo. Cabe en su casilla de ancho, y es algo mas alta que ancha.
 */
export const STATUE_SIZE = {
  figure: { width: 270, height: 276, footX: 135, footY: 262 },
  /** Esquirla de marmol que salta al recibir un golpe, al aplastar algo y al desmoronarse. */
  chip: { width: 28, height: 22 },
  /** La marca de la casilla a la que saltara (MI-06): grietas en el suelo, del tamano de una casilla. */
  mark: { width: 180, height: 110 },
} as const;

/** Lo que cada propuesta necesita saber de si misma para la vista: donde le sale el bocadillo y su caja de doble clic. */
export interface StatueRig {
  /** Encima de la cabeza: el pico del bocadillo. */
  readonly bubble: Point;
  /** La boca: de ahi saltan las esquirlas al morder. */
  readonly mouth: Point;
  /** El centro del cuerpo: de ahi salen los destellos y el brillo. */
  readonly heart: Point;
  /** Caja de doble clic, respecto a los pies. */
  readonly hitBox: { readonly left: number; readonly right: number; readonly top: number; readonly bottom: number };
}

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** Todo respecto a los pies (el centro de la base, en el suelo), en pixeles de diseno. */
export const STATUE_RIGS: Readonly<Record<StatueDesign, StatueRig>> = {
  pedestal: { bubble: { x: -10, y: -232 }, mouth: { x: -44, y: -150 }, heart: { x: 0, y: -120 }, hitBox: { left: -96, right: 96, top: -236, bottom: 6 } },
  scarab: { bubble: { x: -30, y: -170 }, mouth: { x: -88, y: -78 }, heart: { x: 0, y: -80 }, hitBox: { left: -110, right: 110, top: -170, bottom: 6 } },
  moth: { bubble: { x: -6, y: -236 }, mouth: { x: -36, y: -150 }, heart: { x: 0, y: -120 }, hitBox: { left: -92, right: 92, top: -238, bottom: 6 } },
};

// ---------------------------------------------------------------------------
// Colores

/** Marmol blanco con vetas grises, sombras frias; el contorno, gris azulado. */
export const MARBLE = {
  light: '#fbfaf6',
  mid: '#e7e4dc',
  dark: '#b9b6b0',
  deep: '#8f8c88',
  vein: 'rgba(120, 118, 122, 0.55)',
  outline: '#5e5b63',
  blush: 'rgba(232, 170, 170, 0.45)',
} as const;

/** Las grietas al despertar: un oro verdoso que brilla (el de la placa reconquistada y el del virus que despierta). */
export const CRACK = {
  glow: '#d8ff7a',
  core: '#fffbe0',
  dark: '#4a4652',
} as const;

const INK = '#2c2a33';

// ---------------------------------------------------------------------------
// Utilidades

function stroke(ctx: Ctx, color: string, width: number): void {
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

function radial(ctx: Ctx, x: number, y: number, r: number): CanvasGradient {
  const g = ctx.createRadialGradient(x - r * 0.45, y - r * 0.5, r * 0.08, x, y, r * 1.15);
  g.addColorStop(0, MARBLE.light);
  g.addColorStop(0.55, MARBLE.mid);
  g.addColorStop(1, MARBLE.dark);
  return g;
}

function linear(ctx: Ctx, x0: number, y0: number, x1: number, y1: number): CanvasGradient {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, MARBLE.light);
  g.addColorStop(0.5, MARBLE.mid);
  g.addColorStop(1, MARBLE.dark);
  return g;
}

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Reflejo suave arriba a la izquierda. */
function shine(ctx: Ctx, x: number, y: number, rx: number, ry: number, alpha = 0.6): void {
  ellipse(ctx, x, y, rx, ry, `rgba(255, 255, 255, ${alpha})`, -0.5);
}

/** Azar fijo para las vetas: cada textura sale igual en cada partida. */
function seeded(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Vetas grises finas que serpentean por dentro de la forma ya trazada (`clip`). */
function veins(ctx: Ctx, clip: () => void, box: { x: number; y: number; w: number; h: number }, seed: number, count = 4): void {
  const random = seeded(seed);
  ctx.save();
  clip();
  ctx.clip();
  for (let i = 0; i < count; i++) {
    let x = box.x + random() * box.w;
    let y = box.y + random() * box.h * 0.3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k < 6; k++) {
      x += (random() - 0.3) * box.w * 0.22;
      y += box.h * (0.1 + random() * 0.12);
      ctx.quadraticCurveTo(x + (random() - 0.5) * 18, y - 10, x, y);
    }
    stroke(ctx, MARBLE.vein, 1 + random() * 1.4);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Grietas

/** Grietas de cada propuesta, respecto a los pies: quebradas que cruzan el cuerpo. Las mismas en la textura y en el brillo. */
const CRACKS: Readonly<Record<StatueDesign, ReadonlyArray<readonly Point[]>>> = {
  pedestal: [
    [{ x: -20, y: -206 }, { x: -12, y: -184 }, { x: -26, y: -166 }, { x: -14, y: -146 }],
    [{ x: 34, y: -150 }, { x: 22, y: -128 }, { x: 36, y: -108 }, { x: 24, y: -84 }, { x: 32, y: -66 }],
    [{ x: -50, y: -110 }, { x: -34, y: -96 }, { x: -44, y: -78 }],
    [{ x: 6, y: -40 }, { x: 14, y: -22 }, { x: 2, y: -6 }],
  ],
  scarab: [
    [{ x: -40, y: -150 }, { x: -28, y: -124 }, { x: -42, y: -100 }, { x: -30, y: -72 }],
    [{ x: 30, y: -146 }, { x: 44, y: -118 }, { x: 30, y: -94 }, { x: 46, y: -64 }],
    [{ x: 86, y: -96 }, { x: 70, y: -80 }, { x: 82, y: -58 }],
  ],
  moth: [
    [{ x: 10, y: -196 }, { x: 22, y: -170 }, { x: 8, y: -146 }, { x: 22, y: -120 }, { x: 10, y: -96 }],
    [{ x: 52, y: -156 }, { x: 40, y: -132 }, { x: 54, y: -108 }],
    [{ x: -30, y: -126 }, { x: -18, y: -110 }, { x: -28, y: -92 }],
  ],
};

function crackPath(ctx: Ctx, points: readonly Point[]): void {
  ctx.beginPath();
  points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
}

/** Grietas oscuras talladas en el marmol (despierto): se ven aunque no brillen. */
function darkCracks(ctx: Ctx, design: StatueDesign): void {
  for (const crack of CRACKS[design]) {
    crackPath(ctx, crack);
    stroke(ctx, CRACK.dark, 3.2);
  }
}

/**
 * Lo que brilla en las grietas al despertar: la vista lo pone encima, aditivo, y lo hace latir. Un halo ancho y un nucleo
 * claro, en la misma quebrada que `darkCracks`.
 */
export function paintStatueCracks(ctx: Ctx, design: StatueDesign): void {
  const { footX, footY } = STATUE_SIZE.figure;
  ctx.save();
  ctx.translate(footX, footY);
  for (const crack of CRACKS[design]) {
    crackPath(ctx, crack);
    stroke(ctx, 'rgba(216, 255, 122, 0.35)', 12);
    crackPath(ctx, crack);
    stroke(ctx, CRACK.glow, 5);
    crackPath(ctx, crack);
    stroke(ctx, CRACK.core, 2);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Caras

/** Ojos y boca de cada propuesta, respecto a los pies. Mira a la izquierda: el ojo de delante es el de la izquierda. */
const FACES: Readonly<Record<StatueDesign, { eyes: readonly [Point, Point]; r: number; mouth: Point; blush: Point }>> = {
  pedestal: { eyes: [{ x: -52, y: -176 }, { x: -18, y: -180 }], r: 10, mouth: { x: -40, y: -152 }, blush: { x: -62, y: -160 } },
  scarab: { eyes: [{ x: -92, y: -104 }, { x: -66, y: -108 }], r: 8, mouth: { x: -84, y: -82 }, blush: { x: -100, y: -90 } },
  moth: { eyes: [{ x: -44, y: -180 }, { x: -12, y: -184 }], r: 11, mouth: { x: -32, y: -154 }, blush: { x: -54, y: -162 } },
};

function face(ctx: Ctx, design: StatueDesign, mood: StatueMood): void {
  const { eyes, r, mouth, blush } = FACES[design];
  if (mood === 'sleep' || mood === 'stir') ellipse(ctx, blush.x, blush.y, r * 0.9, r * 0.5, MARBLE.blush);
  eyes.forEach((at, i) => {
    const open = mood === 'awake' || mood === 'bite' || (mood === 'stir' && i === 0);
    if (mood === 'hurt') {
      ctx.beginPath();
      ctx.moveTo(at.x - r * 0.7, at.y - r * 0.5);
      ctx.lineTo(at.x + r * 0.5, at.y);
      ctx.lineTo(at.x - r * 0.7, at.y + r * 0.5);
      stroke(ctx, INK, 3);
      return;
    }
    if (!open) {
      // Dormido: un arco hacia abajo, con pestanas.
      ctx.beginPath();
      ctx.arc(at.x, at.y - r * 0.2, r * 0.8, 0.15 * Math.PI, 0.85 * Math.PI);
      stroke(ctx, MARBLE.outline, 3);
      return;
    }
    const awake = mood !== 'stir';
    ellipse(ctx, at.x, at.y, r, r * 1.1, awake ? '#1b2a10' : '#ffffff');
    ctx.beginPath();
    ctx.ellipse(at.x, at.y, r, r * 1.1, 0, 0, Math.PI * 2);
    stroke(ctx, MARBLE.outline, 2.4);
    if (awake) {
      // Despierto, los ojos le brillan como las grietas.
      circle(ctx, at.x - r * 0.25, at.y, r * 0.62, CRACK.glow);
      circle(ctx, at.x - r * 0.45, at.y - r * 0.35, r * 0.25, CRACK.core);
      ctx.beginPath();
      ctx.moveTo(at.x - r * 1.2, at.y - r * 1.7);
      ctx.lineTo(at.x + r, at.y - r * 1.25);
      stroke(ctx, MARBLE.outline, 3.4);
    } else {
      circle(ctx, at.x - r * 0.3, at.y + 1, r * 0.5, INK);
      circle(ctx, at.x - r * 0.45, at.y - r * 0.25, r * 0.2, '#ffffff');
    }
  });
  if (mood === 'bite') {
    ctx.beginPath();
    ctx.ellipse(mouth.x, mouth.y + 2, r * 1.2, r * 1, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#3b3640';
    ctx.fill();
    stroke(ctx, MARBLE.outline, 2.4);
    for (const dx of [-r * 0.6, r * 0.4]) {
      ctx.beginPath();
      ctx.moveTo(mouth.x + dx - 3, mouth.y - r * 0.7);
      ctx.lineTo(mouth.x + dx + 3, mouth.y - r * 0.7);
      ctx.lineTo(mouth.x + dx, mouth.y);
      ctx.closePath();
      ctx.fillStyle = MARBLE.light;
      ctx.fill();
    }
  } else if (mood === 'awake') {
    ctx.beginPath();
    ctx.moveTo(mouth.x - r * 0.9, mouth.y + 2);
    ctx.quadraticCurveTo(mouth.x, mouth.y - 4, mouth.x + r * 0.9, mouth.y + 2);
    stroke(ctx, MARBLE.outline, 3);
  } else if (mood === 'hurt') {
    ctx.beginPath();
    ctx.ellipse(mouth.x, mouth.y + 2, r * 0.5, r * 0.6, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#3b3640';
    ctx.fill();
  } else {
    // Dormido: una sonrisa tranquila.
    ctx.beginPath();
    ctx.arc(mouth.x, mouth.y - 4, r * 0.7, 0.2 * Math.PI, 0.8 * Math.PI);
    stroke(ctx, MARBLE.outline, 2.6);
  }
}

// ---------------------------------------------------------------------------
// Figuras

/** Pedestal (A): base cuadrada con su placa en forma de disquete y la fecha 6·III. */
function paintPedestalBase(ctx: Ctx): void {
  roundRect(ctx, -78, -64, 156, 64, 8);
  ctx.fillStyle = linear(ctx, -78, -64, 78, 0);
  ctx.fill();
  stroke(ctx, MARBLE.outline, 3.2);
  roundRect(ctx, -90, -72, 180, 14, 6);
  ctx.fillStyle = linear(ctx, -90, -72, 90, -58);
  ctx.fill();
  stroke(ctx, MARBLE.outline, 3);
  // Placa con forma de disquete: cuadrada, con la esquina cortada, la ventanita y la fecha.
  ctx.beginPath();
  ctx.moveTo(-30, -48);
  ctx.lineTo(22, -48);
  ctx.lineTo(30, -40);
  ctx.lineTo(30, -10);
  ctx.lineTo(-30, -10);
  ctx.closePath();
  ctx.fillStyle = MARBLE.dark;
  ctx.fill();
  stroke(ctx, MARBLE.outline, 2.2);
  ctx.fillStyle = MARBLE.deep;
  ctx.fillRect(-12, -46, 22, 9);
  ctx.fillStyle = MARBLE.outline;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('6·III', 0, -16);
  veins(ctx, () => roundRect(ctx, -78, -64, 156, 64, 8), { x: -78, y: -64, w: 156, h: 64 }, 11, 3);
}

/** Bicho del pedestal (A): regordete, sentado, con los bracitos cruzados y las antenas enroscadas. */
function paintPedestalBug(ctx: Ctx, mood: StatueMood): void {
  const awake = mood === 'awake' || mood === 'bite' || mood === 'hurt';
  // Patitas de atras, asomando bajo la barriga.
  for (const x of [-46, 40]) {
    ellipse(ctx, x, -76, 20, 10, MARBLE.mid);
    ctx.beginPath();
    ctx.ellipse(x, -76, 20, 10, 0, 0, Math.PI * 2);
    stroke(ctx, MARBLE.outline, 2.6);
  }
  // Cuerpo: una pera ancha.
  const body = () => {
    ctx.beginPath();
    ctx.moveTo(-58, -78);
    ctx.bezierCurveTo(-76, -120, -60, -150, -28, -150);
    ctx.lineTo(30, -150);
    ctx.bezierCurveTo(66, -150, 78, -116, 62, -78);
    ctx.closePath();
  };
  body();
  ctx.fillStyle = radial(ctx, 0, -110, 76);
  ctx.fill();
  stroke(ctx, MARBLE.outline, 3.4);
  veins(ctx, body, { x: -70, y: -150, w: 140, h: 74 }, 7, 4);
  // Barriga con anillos.
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(-4, -94 - i * 14, 34 - i * 4, 6, 0, 0, Math.PI);
    stroke(ctx, MARBLE.dark, 2);
  }
  // Cabeza redonda, algo adelantada (mira a la izquierda).
  const head = () => {
    ctx.beginPath();
    ctx.ellipse(-28, -176, 52, 46, 0, 0, Math.PI * 2);
  };
  head();
  ctx.fillStyle = radial(ctx, -28, -176, 52);
  ctx.fill();
  stroke(ctx, MARBLE.outline, 3.4);
  veins(ctx, head, { x: -80, y: -222, w: 104, h: 92 }, 3, 3);
  shine(ctx, -50, -204, 16, 8);
  // Antenas enroscadas.
  for (const [x, dir] of [
    [-48, -1],
    [-12, 1],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(x, -216);
    ctx.quadraticCurveTo(x + dir * 6, -236, x + dir * 18, -238);
    ctx.arc(x + dir * 18, -230, 8, -Math.PI / 2, dir > 0 ? Math.PI * 0.9 : Math.PI * 0.1, dir < 0);
    stroke(ctx, MARBLE.outline, 6);
    ctx.beginPath();
    ctx.moveTo(x, -216);
    ctx.quadraticCurveTo(x + dir * 6, -236, x + dir * 18, -238);
    ctx.arc(x + dir * 18, -230, 8, -Math.PI / 2, dir > 0 ? Math.PI * 0.9 : Math.PI * 0.1, dir < 0);
    stroke(ctx, MARBLE.mid, 3);
  }
  // Bracitos cruzados sobre la barriga (despierto, abiertos: listo para morder).
  if (awake) {
    for (const [x, dir] of [
      [-56, -1],
      [50, 1],
    ] as const) {
      ctx.beginPath();
      ctx.moveTo(x, -124);
      ctx.quadraticCurveTo(x + dir * 22, -112, x + dir * 20, -90);
      stroke(ctx, MARBLE.outline, 14);
      ctx.beginPath();
      ctx.moveTo(x, -124);
      ctx.quadraticCurveTo(x + dir * 22, -112, x + dir * 20, -90);
      stroke(ctx, MARBLE.mid, 9);
    }
  } else {
    for (const [from, to] of [
      [{ x: -52, y: -126 }, { x: 22, y: -108 }],
      [{ x: 48, y: -126 }, { x: -24, y: -106 }],
    ] as const) {
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.quadraticCurveTo((from.x + to.x) / 2, -102, to.x, to.y);
      stroke(ctx, MARBLE.outline, 14);
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.quadraticCurveTo((from.x + to.x) / 2, -102, to.x, to.y);
      stroke(ctx, MARBLE.mid, 9);
    }
  }
}

/** Escarabajo (B): tumbado sobre una losa, con el caparazon tallado en pistas como un disco. */
function paintScarab(ctx: Ctx, mood: StatueMood): void {
  // Losa.
  roundRect(ctx, -106, -34, 212, 34, 8);
  ctx.fillStyle = linear(ctx, -106, -34, 106, 0);
  ctx.fill();
  stroke(ctx, MARBLE.outline, 3);
  veins(ctx, () => roundRect(ctx, -106, -34, 212, 34, 8), { x: -106, y: -34, w: 212, h: 34 }, 21, 2);
  // Patas.
  for (const x of [-60, -10, 40, 80]) {
    ctx.beginPath();
    ctx.moveTo(x, -50);
    ctx.lineTo(x - 14, -36);
    stroke(ctx, MARBLE.outline, 9);
    ctx.beginPath();
    ctx.moveTo(x, -50);
    ctx.lineTo(x - 14, -36);
    stroke(ctx, MARBLE.mid, 5);
  }
  // Caparazon: una cupula ancha con pistas concentricas (como un disco) y la raya del medio.
  const shell = () => {
    ctx.beginPath();
    ctx.ellipse(18, -82, 92, 58, 0, Math.PI, 0);
    ctx.lineTo(110, -44);
    ctx.lineTo(-74, -44);
    ctx.closePath();
  };
  shell();
  ctx.fillStyle = radial(ctx, 10, -100, 96);
  ctx.fill();
  stroke(ctx, MARBLE.outline, 3.4);
  ctx.save();
  shell();
  ctx.clip();
  for (let i = 1; i <= 4; i++) {
    ctx.beginPath();
    ctx.ellipse(24, -40, 20 * i, 14 * i, 0, Math.PI, 0);
    stroke(ctx, MARBLE.dark, 1.8);
  }
  ctx.restore();
  veins(ctx, shell, { x: -74, y: -140, w: 184, h: 96 }, 5, 4);
  ctx.beginPath();
  ctx.moveTo(18, -140);
  ctx.lineTo(18, -44);
  stroke(ctx, MARBLE.outline, 2.2);
  shine(ctx, -10, -122, 26, 10);
  // Cabeza, delante a la izquierda, con dos cuernecillos.
  const head = () => {
    ctx.beginPath();
    ctx.ellipse(-82, -92, 38, 32, 0, 0, Math.PI * 2);
  };
  head();
  ctx.fillStyle = radial(ctx, -82, -92, 38);
  ctx.fill();
  stroke(ctx, MARBLE.outline, 3.2);
  for (const dx of [-14, 8]) {
    ctx.beginPath();
    ctx.moveTo(-82 + dx, -120);
    ctx.quadraticCurveTo(-90 + dx, -140, -100 + dx, -146);
    stroke(ctx, MARBLE.outline, 6);
    ctx.beginPath();
    ctx.moveTo(-82 + dx, -120);
    ctx.quadraticCurveTo(-90 + dx, -140, -100 + dx, -146);
    stroke(ctx, MARBLE.mid, 3);
  }
  shine(ctx, -96, -110, 10, 5);
  if (mood === 'bite') ellipse(ctx, -118, -86, 8, 6, MARBLE.deep);
}

/** Capitel (C): una columna corta con volutas. */
function paintCapital(ctx: Ctx): void {
  roundRect(ctx, -46, -60, 92, 60, 6);
  ctx.fillStyle = linear(ctx, -46, -60, 46, 0);
  ctx.fill();
  stroke(ctx, MARBLE.outline, 3);
  for (const x of [-26, -8, 10, 28]) {
    ctx.beginPath();
    ctx.moveTo(x, -54);
    ctx.lineTo(x, -6);
    stroke(ctx, MARBLE.dark, 2.2);
  }
  roundRect(ctx, -84, -76, 168, 18, 8);
  ctx.fillStyle = linear(ctx, -84, -76, 84, -58);
  ctx.fill();
  stroke(ctx, MARBLE.outline, 3);
  for (const x of [-78, 78]) {
    circle(ctx, x, -66, 12, MARBLE.mid);
    ctx.beginPath();
    ctx.arc(x, -66, 12, 0, Math.PI * 2);
    stroke(ctx, MARBLE.outline, 2.6);
    ctx.beginPath();
    ctx.arc(x, -66, 6, 0, Math.PI * 1.5);
    stroke(ctx, MARBLE.outline, 2);
  }
}

/** Polilla (C): de pie, con las alas plegadas y las antenas como plumas. */
function paintMoth(ctx: Ctx, mood: StatueMood): void {
  const awake = mood === 'awake' || mood === 'bite' || mood === 'hurt';
  // Alas plegadas detras, como una capa (despierta, algo abiertas).
  const spread = awake ? 16 : 0;
  const wing = (dir: number) => () => {
    ctx.beginPath();
    ctx.moveTo(dir * 6, -170);
    ctx.bezierCurveTo(dir * (70 + spread), -178, dir * (88 + spread), -110, dir * (56 + spread), -80);
    ctx.quadraticCurveTo(dir * 26, -84, dir * 6, -98);
    ctx.closePath();
  };
  for (const dir of [1, -1]) {
    const path = wing(dir);
    path();
    ctx.fillStyle = radial(ctx, dir * 40, -140, 70);
    ctx.fill();
    stroke(ctx, MARBLE.outline, 3.2);
    veins(ctx, path, { x: dir > 0 ? 6 : -94, y: -178, w: 88, h: 98 }, dir > 0 ? 17 : 19, 3);
    ctx.beginPath();
    ctx.arc(dir * 46, -128, 12, 0, Math.PI * 2);
    stroke(ctx, MARBLE.dark, 2.4);
  }
  // Cuerpo peludito.
  const body = () => {
    ctx.beginPath();
    ctx.ellipse(0, -118, 30, 44, 0, 0, Math.PI * 2);
  };
  body();
  ctx.fillStyle = radial(ctx, 0, -118, 44);
  ctx.fill();
  stroke(ctx, MARBLE.outline, 3.2);
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(0, -96 - i * 12, 26 - i * 2, 5, 0, 0, Math.PI);
    stroke(ctx, MARBLE.dark, 1.8);
  }
  // Cabeza.
  const head = () => {
    ctx.beginPath();
    ctx.ellipse(-24, -178, 42, 36, 0, 0, Math.PI * 2);
  };
  head();
  ctx.fillStyle = radial(ctx, -24, -178, 42);
  ctx.fill();
  stroke(ctx, MARBLE.outline, 3.4);
  veins(ctx, head, { x: -66, y: -214, w: 84, h: 72 }, 9, 2);
  shine(ctx, -44, -200, 13, 7);
  // Antenas de pluma.
  for (const [x, dir] of [
    [-40, -1],
    [-6, 1],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(x, -208);
    ctx.quadraticCurveTo(x + dir * 10, -236, x + dir * 26, -244);
    stroke(ctx, MARBLE.outline, 4);
    for (let i = 1; i <= 5; i++) {
      const t = i / 6;
      const px = x + dir * 26 * t;
      const py = -208 - 34 * t;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - dir * 8, py - 6);
      stroke(ctx, MARBLE.dark, 2.4);
    }
  }
}

/**
 * La estatua entera en la propuesta `design`, con la cara de `mood`: su base, el bicho y, despierta (`awake`, `bite` y
 * `hurt`), las grietas oscuras. El brillo de las grietas va aparte (`paintStatueCracks`).
 */
export function paintStatue(ctx: Ctx, design: StatueDesign, mood: StatueMood): void {
  const { footX, footY } = STATUE_SIZE.figure;
  ctx.save();
  ctx.translate(footX, footY);
  if (design === 'pedestal') {
    paintPedestalBase(ctx);
    paintPedestalBug(ctx, mood);
  } else if (design === 'scarab') {
    paintScarab(ctx, mood);
  } else {
    paintCapital(ctx);
    paintMoth(ctx, mood);
  }
  if (mood === 'awake' || mood === 'bite' || mood === 'hurt') darkCracks(ctx, design);
  face(ctx, design, mood);
  ctx.restore();
}

/** Esquirla de marmol: un trozo anguloso, blanco con su sombra. */
export function paintStatueChip(ctx: Ctx): void {
  const { width, height } = STATUE_SIZE.chip;
  ctx.beginPath();
  ctx.moveTo(4, height * 0.6);
  ctx.lineTo(width * 0.35, 3);
  ctx.lineTo(width - 4, height * 0.3);
  ctx.lineTo(width - 6, height - 4);
  ctx.lineTo(width * 0.3, height - 3);
  ctx.closePath();
  ctx.fillStyle = linear(ctx, 0, 0, width, height);
  ctx.fill();
  stroke(ctx, MARBLE.outline, 2);
}

/**
 * La marca de la casilla a la que saltara (MI-06): el suelo agrietado en estrella desde el centro, con un borde que la vista
 * hace latir. Tiene que leerse a 568 x 320: lineas gruesas y oscuras sobre un circulo claro, no detalles finos.
 */
export function paintStatueMark(ctx: Ctx): void {
  const { width, height } = STATUE_SIZE.mark;
  const cx = width / 2;
  const cy = height / 2;
  ellipse(ctx, cx, cy, width * 0.46, height * 0.44, 'rgba(255, 214, 120, 0.28)');
  ctx.beginPath();
  ctx.ellipse(cx, cy, width * 0.46, height * 0.44, 0, 0, Math.PI * 2);
  ctx.setLineDash([14, 10]);
  stroke(ctx, 'rgba(255, 196, 64, 0.95)', 5);
  ctx.setLineDash([]);
  const random = seeded(29);
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2 + random() * 0.4;
    let x = cx;
    let y = cy;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 1; k <= 3; k++) {
      x = cx + Math.cos(angle + (random() - 0.5) * 0.5) * width * 0.14 * k;
      y = cy + Math.sin(angle + (random() - 0.5) * 0.5) * height * 0.13 * k;
      ctx.lineTo(x, y);
    }
    stroke(ctx, 'rgba(48, 36, 30, 0.85)', 6 - random() * 2);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    stroke(ctx, 'rgba(255, 236, 170, 0.5)', 1.6);
  }
  circle(ctx, cx, cy, 9, 'rgba(48, 36, 30, 0.9)');
}
