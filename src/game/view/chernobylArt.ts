/**
 * Arte de Chernobyl, el Fundidor (T-080), jefe del brote 7, sin Phaser: las tres propuestas de CH-02 (`CHERNOBYL_DESIGNS`).
 * Las compara la galeria `/proposals/jefes.html`. Tambien sus medidas y montajes (`CHERNOBYL_SIZE`, `CHERNOBYL_RIGS`) y los
 * pintores del cuerpo, la cabeza con tres caras (`ChernobylMood`) y una pata. Lo del suelo (la escoria, la casilla al rojo,
 * las gotas de metal y el calor) va en `slagArt.ts`; los registra `chernobylTextures.ts`.
 *
 * Es un fundidor (CH-01): metal al rojo, escoria, crisol y forja. Nada de radiacion, simbolos nucleares ni nada que recuerde
 * al accidente. Gruñon y cansado de tanto calor: los parpados le pesan, y al fundir los entorna y abre la boca, que brilla.
 *
 * Mismo estilo que los bichos (`bugArt.ts`, de donde saca las utilidades): degradado con la luz arriba a la izquierda,
 * contorno oscuro, ojos con brillo y pecas de pixel, que en el son chispas. Medidas en pixeles de diseno con 160 por
 * casilla, los pies en 0, 0 y mirando a la izquierda, por donde avanza.
 */
import { type Ctx, circle, ellipse } from './canvasKit';
import { brow, eye, freckles, jointedLeg, radial, roundRect, stroke, type LegMount, type Point } from './bugArt';

export type ChernobylDesign = 'beetle' | 'slug' | 'smith';
export const CHERNOBYL_DESIGN_IDS: readonly ChernobylDesign[] = ['beetle', 'slug', 'smith'];

/** Caras: tranquilo (gruñon, con los parpados pesados), fundiendo (entornados y la boca al rojo) y dolorido. */
export type ChernobylMood = 'idle' | 'melt' | 'hurt';
export const CHERNOBYL_MOODS: readonly ChernobylMood[] = ['idle', 'melt', 'hurt'];

export interface ChernobylProposal {
  readonly id: ChernobylDesign;
  readonly letter: string;
  readonly name: string;
  /** Para el rotulo de la galeria. */
  readonly short: string;
  readonly about: string;
}

export const CHERNOBYL_DESIGNS: readonly ChernobylProposal[] = [
  {
    id: 'beetle',
    letter: 'A',
    name: 'Escarabajo de forja',
    short: 'escarabajo',
    about:
      'Un escarabajo enorme de caparazón negro como el carbón, con grietas al rojo y la barriga incandescente. Lleva a la espalda un crisol de hierro remachado lleno de metal fundido, y de su pico salta el chorro con el que funde lo que tiene delante.',
  },
  {
    id: 'slug',
    letter: 'B',
    name: 'Babosa de metal fundido',
    short: 'babosa',
    about:
      'Una babosa de metal fundido con costra de escoria por encima: las placas oscuras dejan ver el naranja por las juntas y gotea al avanzar. Sin patas: ondula. Los ojos van en dos antenas y escupe el metal por la boca.',
  },
  {
    id: 'smith',
    letter: 'C',
    name: 'Herrero con cucharón',
    short: 'herrero',
    about:
      'Un bicho herrero, rechoncho y tiznado, con delantal de cuero, gafas de forja en la frente, bigote y botas. Lleva delante un cucharón de colada con el metal al rojo y lo vuelca sobre lo que le estorba.',
  },
];

/** La que usa el juego (CH-02): el escarabajo, la propuesta A, elegida por Carmine el 16 dic 2026. Las otras quedan como referencia. */
export const CHERNOBYL_DESIGN: ChernobylDesign = 'beetle';

// ---------------------------------------------------------------------------
// Medidas y montaje

/**
 * Lienzos de las piezas, en pixeles de diseno. `cx`, `cy` es el punto por el que se coloca cada una: el ancla del cuerpo y el
 * centro de la cabeza. La pata cuelga de su cadera (`hipX`, `hipY`).
 */
export const CHERNOBYL_SIZE = {
  body: { width: 360, height: 300, cx: 186, cy: 220 },
  head: { width: 170, height: 170, cx: 85, cy: 95 },
  leg: { width: 70, height: 80, hipX: 30, hipY: 16 },
} as const;

/** Un brillo de calor sobre el cuerpo: donde (respecto a los pies) y su radio, en pixeles de diseno. */
export interface HeatSpot extends Point {
  readonly r: number;
}

/** Montaje de Chernobyl (pies en 0, 0, mirando a la izquierda). */
export interface ChernobylRig {
  /** Donde va el ancla del cuerpo (`CHERNOBYL_SIZE.body.cx`, `cy`). */
  readonly body: Point;
  /** Centro de la cabeza. */
  readonly head: Point;
  readonly legs: readonly LegMount[];
  /** Cuanto giran las patas al andar, en grados. */
  readonly legSwing: number;
  /** De donde sale el chorro de metal al fundir: el pico del crisol, la boca o el cucharon. */
  readonly pour: Point;
  /** Brillos de calor que laten sobre el cuerpo (aditivos, con los brillos del nivel grafico). */
  readonly heat: readonly HeatSpot[];
  /** Donde va el bocadillo: por encima de el. */
  readonly bubble: Point;
  /** Lo que ondula al andar, de 0 a 1: la babosa, que no tiene patas, entera. */
  readonly ooze: number;
  /** Caja holgada para el doble clic de la ficha (T-010). */
  readonly hitBox: { readonly left: number; readonly right: number; readonly top: number; readonly bottom: number };
}

export const CHERNOBYL_RIGS: Record<ChernobylDesign, ChernobylRig> = {
  beetle: {
    body: { x: 14, y: -60 },
    head: { x: -112, y: -66 },
    legs: [
      { x: -66, y: -34, far: true, phase: 0.5 },
      { x: -4, y: -34, far: true, phase: 0 },
      { x: 58, y: -34, far: true, phase: 0.5 },
      { x: -82, y: -28, far: false, phase: 0 },
      { x: -20, y: -26, far: false, phase: 0.5 },
      { x: 42, y: -28, far: false, phase: 0 },
    ],
    legSwing: 10,
    pour: { x: -46, y: -252 },
    heat: [
      { x: 14, y: -26, r: 96 },
      { x: 30, y: -238, r: 52 },
    ],
    bubble: { x: -70, y: -270 },
    ooze: 0,
    hitBox: { left: -164, right: 146, top: -252, bottom: 10 },
  },
  slug: {
    body: { x: 6, y: -44 },
    head: { x: -112, y: -62 },
    legs: [],
    legSwing: 0,
    pour: { x: -140, y: -44 },
    heat: [
      { x: 0, y: -46, r: 120 },
      { x: -112, y: -56, r: 50 },
    ],
    bubble: { x: -80, y: -214 },
    ooze: 1,
    hitBox: { left: -170, right: 160, top: -214, bottom: 10 },
  },
  smith: {
    body: { x: 22, y: -50 },
    head: { x: 4, y: -194 },
    legs: [
      { x: 6, y: -42, far: true, phase: 0.5 },
      { x: 72, y: -36, far: true, phase: 0 },
      { x: -14, y: -38, far: false, phase: 0 },
      { x: 52, y: -32, far: false, phase: 0.5 },
    ],
    legSwing: 14,
    pour: { x: -148, y: -100 },
    heat: [
      { x: -130, y: -96, r: 46 },
      { x: 22, y: -112, r: 62 },
    ],
    bubble: { x: -20, y: -274 },
    ooze: 0,
    hitBox: { left: -170, right: 150, top: -252, bottom: 10 },
  },
};

// ---------------------------------------------------------------------------
// Colores

interface ChernobylPalette {
  readonly outline: string;
  /** Claro, medio y oscuro del cuerpo: carbon, costra o tizne. */
  readonly skin: readonly [string, string, string];
  /** Metal al rojo, del centro al borde. */
  readonly hot: readonly [string, string, string];
  /** Grietas al rojo: la de fuera y su nucleo. */
  readonly crack: string;
  readonly crackCore: string;
  readonly cheek: string;
  /** Pecas de pixel: chispas. */
  readonly led: string;
}

const HOT: readonly [string, string, string] = ['#fff4b8', '#ffa62a', '#d2400e'];

export const CHERNOBYL_PALETTES: Record<ChernobylDesign, ChernobylPalette> = {
  beetle: { outline: '#0c0709', skin: ['#6d6470', '#2f2a35', '#141118'], hot: HOT, crack: '#ff6a12', crackCore: '#ffd76a', cheek: 'rgba(255, 120, 70, 0.55)', led: '#ffcf5a' },
  slug: { outline: '#140b08', skin: ['#65524a', '#33261f', '#180f0c'], hot: HOT, crack: '#ff7a1a', crackCore: '#ffe08a', cheek: 'rgba(255, 140, 90, 0.55)', led: '#fff1a0' },
  smith: { outline: '#120b08', skin: ['#6b5a50', '#3a2e28', '#1c1512'], hot: HOT, crack: '#ff6a12', crackCore: '#ffd76a', cheek: 'rgba(255, 130, 100, 0.55)', led: '#ffcf5a' },
};

// ---------------------------------------------------------------------------
// Comun a las tres

/** Grieta al rojo que sigue `points`: naranja por fuera y amarilla por dentro. */
function crack(ctx: Ctx, points: readonly (readonly [number, number])[], p: ChernobylPalette, width = 5): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  };
  path();
  stroke(ctx, p.crack, width);
  path();
  stroke(ctx, p.crackCore, width * 0.4);
}

/** Superficie de metal fundido en una elipse: amarilla en el centro y roja al borde, con un brillo. */
function molten(ctx: Ctx, x: number, y: number, rx: number, ry: number, p: ChernobylPalette): void {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(x - rx * 0.2, y - ry * 0.2, 1, x, y, rx);
  g.addColorStop(0, p.hot[0]);
  g.addColorStop(0.55, p.hot[1]);
  g.addColorStop(1, p.hot[2]);
  ctx.fillStyle = g;
  ctx.fill();
  ellipse(ctx, x - rx * 0.35, y - ry * 0.25, rx * 0.25, ry * 0.3, 'rgba(255, 255, 255, 0.7)');
}

/**
 * Cara: dos ojos (el de atras mas pequeno) y la boca. Tranquilo, con los parpados pesados y morro de gruñon; fundiendo,
 * los ojos entornados con la ceja y la boca abierta, al rojo por dentro; dolorido, los ojos apretados y una "o".
 */
function face(ctx: Ctx, mood: ChernobylMood, p: ChernobylPalette, eyes: readonly (Point & { r: number })[], mouth: Point, lid: string): void {
  const outline = p.outline;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  eyes.forEach((e, i) => {
    eye(ctx, e.x, e.y, e.r, e.r * 1.05, outline, mood === 'hurt', i === 0);
    if (mood === 'hurt') return;
    const shut = mood === 'melt' ? 0.95 : 0.62;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(e.x, e.y, e.r, e.r * 1.05, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = lid;
    ctx.fillRect(e.x - e.r - 2, e.y - e.r * 1.2, e.r * 2 + 4, e.r * shut);
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(e.x - e.r, e.y - e.r * 1.2 + e.r * shut + (mood === 'melt' ? -3 : 0));
    ctx.lineTo(e.x + e.r, e.y - e.r * 1.2 + e.r * shut);
    stroke(ctx, outline, 2.6);
    ctx.beginPath();
    ctx.ellipse(e.x, e.y, e.r, e.r * 1.05, 0, 0, Math.PI * 2);
    stroke(ctx, outline, 2.4);
    if (mood === 'melt') brow(ctx, e.x, e.y - 4, e.r, e.r, outline);
  });
  const { x, y } = mouth;
  ellipse(ctx, x + 18, y - 6, 7, 4.5, p.cheek);
  if (mood === 'hurt') {
    ellipse(ctx, x, y + 1, 6, 5.4, '#3a1010');
    ctx.beginPath();
    ctx.ellipse(x, y + 1, 6, 5.4, 0, 0, Math.PI * 2);
    stroke(ctx, outline, 2.2);
  } else if (mood === 'melt') {
    // Abierta y al rojo, como la boca de un horno, con los dientes de arriba.
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 4);
    ctx.quadraticCurveTo(x - 1, y + 16, x + 11, y - 5);
    ctx.closePath();
    const g = ctx.createRadialGradient(x - 1, y + 2, 1, x - 1, y + 2, 13);
    g.addColorStop(0, p.hot[0]);
    g.addColorStop(0.6, p.hot[1]);
    g.addColorStop(1, p.hot[2]);
    ctx.fillStyle = g;
    ctx.fill();
    stroke(ctx, outline, 2.6);
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(x - 9, y - 4, 4, 4);
    ctx.fillRect(x + 2, y - 4.6, 4, 4);
  } else {
    // Morro de gruñon: hacia abajo, con un colmillo.
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 3);
    ctx.quadraticCurveTo(x, y - 4, x + 10, y + 3);
    stroke(ctx, outline, 2.8);
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    ctx.moveTo(x + 2, y - 1);
    ctx.lineTo(x + 6, y - 0.4);
    ctx.lineTo(x + 4.4, y + 3.6);
    ctx.closePath();
    ctx.fill();
  }
}

/** Antena curva con su bolita al rojo. */
function antenna(ctx: Ctx, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, p: ChernobylPalette): void {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  stroke(ctx, p.outline, 3.4);
  circle(ctx, x1, y1, 5, p.outline);
  circle(ctx, x1, y1, 3.4, p.hot[1]);
}

// ---------------------------------------------------------------------------
// A: escarabajo de forja

function paintBeetleBody(ctx: Ctx, p: ChernobylPalette): void {
  ctx.lineJoin = 'round';
  // Barriga incandescente, asomando por debajo del caparazon.
  ctx.beginPath();
  ctx.ellipse(0, 34, 114, 26, 0, 0, Math.PI * 2);
  const belly = ctx.createLinearGradient(0, 10, 0, 60);
  belly.addColorStop(0, p.hot[0]);
  belly.addColorStop(0.45, p.hot[1]);
  belly.addColorStop(1, p.hot[2]);
  ctx.fillStyle = belly;
  ctx.fill();
  stroke(ctx, p.outline, 3.6);
  // Caparazon en cupula, negro como el carbon.
  const shell = () => {
    ctx.beginPath();
    ctx.moveTo(-116, 32);
    ctx.bezierCurveTo(-126, -42, -62, -96, 10, -96);
    ctx.bezierCurveTo(84, -96, 134, -48, 128, 32);
    ctx.quadraticCurveTo(6, 52, -116, 32);
    ctx.closePath();
  };
  shell();
  ctx.fillStyle = radial(ctx, -22, -42, 146, p.skin);
  ctx.fill();
  stroke(ctx, p.outline, 4);
  ctx.save();
  shell();
  ctx.clip();
  // La raya de los elitros y las grietas al rojo.
  ctx.beginPath();
  ctx.moveTo(24, -98);
  ctx.quadraticCurveTo(0, -30, -6, 44);
  stroke(ctx, p.outline, 3.4);
  crack(ctx, [[-86, 4], [-68, -10], [-74, -30], [-56, -46]], p);
  crack(ctx, [[62, 14], [80, -4], [72, -24], [92, -40]], p);
  crack(ctx, [[-26, 26], [-8, 14], [-16, -4], [0, -18]], p, 4);
  crack(ctx, [[104, 22], [114, 8]], p, 4);
  ctx.restore();
  ellipse(ctx, -44, -60, 30, 10, 'rgba(255, 255, 255, 0.25)', -0.45);
  freckles(ctx, p.led, [
    [38, -64, 4],
    [-30, -70, 3],
    [86, -54, 3],
  ]);
  // El crisol a la espalda: hierro remachado, con el metal al rojo arriba y el pico hacia delante.
  ctx.beginPath();
  ctx.moveTo(-40, -176);
  ctx.lineTo(74, -176);
  ctx.quadraticCurveTo(70, -120, 56, -86);
  ctx.lineTo(-22, -86);
  ctx.quadraticCurveTo(-36, -120, -40, -176);
  ctx.closePath();
  ctx.fillStyle = radial(ctx, 4, -150, 96, ['#a7adb8', '#5e6470', '#2a2e36']);
  ctx.fill();
  stroke(ctx, p.outline, 4);
  ctx.beginPath();
  ctx.moveTo(-32, -124);
  ctx.quadraticCurveTo(17, -116, 66, -124);
  stroke(ctx, '#363b44', 7);
  for (const x of [-20, 4, 30, 54]) {
    circle(ctx, x, -122, 3.6, '#c9ced8');
    circle(ctx, x - 1, -123, 1.4, '#ffffff');
  }
  // Asas.
  ctx.beginPath();
  ctx.arc(80, -146, 13, -1.3, 1.3);
  stroke(ctx, p.outline, 6);
  ctx.beginPath();
  ctx.arc(80, -146, 13, -1.3, 1.3);
  stroke(ctx, '#5e6470', 3);
  // Pico, hacia delante y arriba.
  ctx.beginPath();
  ctx.moveTo(-34, -186);
  ctx.lineTo(-62, -194);
  ctx.lineTo(-36, -166);
  ctx.closePath();
  ctx.fillStyle = '#4b505b';
  ctx.fill();
  stroke(ctx, p.outline, 3.4);
  // Boca del crisol con el metal.
  ellipse(ctx, 17, -178, 60, 15, '#2a2e36');
  ctx.beginPath();
  ctx.ellipse(17, -178, 60, 15, 0, 0, Math.PI * 2);
  stroke(ctx, p.outline, 3.6);
  molten(ctx, 17, -178, 51, 10, p);
  circle(ctx, -58, -192, 5, p.hot[1]);
}

function paintBeetleHead(ctx: Ctx, mood: ChernobylMood, p: ChernobylPalette): void {
  // Tenazas delante, con la punta al rojo.
  for (const [y, bend] of [
    [16, 10],
    [28, 4],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(-26, y);
    ctx.quadraticCurveTo(-54, y + bend, -62, y - 10);
    stroke(ctx, p.outline, 9);
    ctx.beginPath();
    ctx.moveTo(-26, y);
    ctx.quadraticCurveTo(-54, y + bend, -62, y - 10);
    stroke(ctx, p.skin[1], 5);
    circle(ctx, -62, y - 10, 3.4, p.hot[1]);
  }
  ctx.beginPath();
  ctx.ellipse(0, 0, 48, 42, -0.08, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, -8, -8, 50, p.skin);
  ctx.fill();
  stroke(ctx, p.outline, 4);
  // Placa de la frente, con su grieta.
  ctx.beginPath();
  ctx.moveTo(-46, -12);
  ctx.quadraticCurveTo(-8, -46, 42, -18);
  stroke(ctx, p.outline, 6);
  crack(ctx, [[8, -34], [16, -26], [12, -18]], p, 3.4);
  face(
    ctx,
    mood,
    p,
    [
      { x: -20, y: -2, r: 11 },
      { x: 6, y: -6, r: 9 },
    ],
    { x: -24, y: 22 },
    p.skin[1],
  );
  ellipse(ctx, -18, -26, 11, 4.4, 'rgba(255, 255, 255, 0.32)', -0.4);
}

function paintBeetleLeg(ctx: Ctx, p: ChernobylPalette): void {
  const { hipX, hipY } = CHERNOBYL_SIZE.leg;
  const knee = { x: hipX - 12, y: hipY + 17 };
  const foot = { x: hipX + 4, y: hipY + 36 };
  jointedLeg(ctx, [{ x: hipX, y: hipY }, knee, foot], 9, p.skin[1], p.outline);
  circle(ctx, knee.x, knee.y, 3.6, p.crack);
  ellipse(ctx, foot.x - 3, foot.y + 1, 7, 4, p.skin[2]);
}

// ---------------------------------------------------------------------------
// B: babosa de metal fundido

function slugShape(ctx: Ctx): void {
  ctx.beginPath();
  ctx.moveTo(-118, 34);
  ctx.bezierCurveTo(-140, -36, -84, -100, -10, -112);
  ctx.bezierCurveTo(62, -124, 132, -62, 150, 26);
  ctx.quadraticCurveTo(146, 44, 122, 44);
  ctx.lineTo(-104, 44);
  ctx.quadraticCurveTo(-124, 44, -118, 34);
  ctx.closePath();
}

function paintSlugBody(ctx: Ctx, p: ChernobylPalette): void {
  ctx.lineJoin = 'round';
  slugShape(ctx);
  const g = ctx.createLinearGradient(0, -120, 0, 44);
  g.addColorStop(0, p.hot[1]);
  g.addColorStop(0.65, p.hot[0]);
  g.addColorStop(1, p.hot[1]);
  ctx.fillStyle = g;
  ctx.fill();
  // Placas de costra por encima: entre ellas, las juntas al rojo.
  ctx.save();
  slugShape(ctx);
  ctx.clip();
  const plates: ReadonlyArray<readonly [number, number, number, number, number]> = [
    [-86, -52, 38, 30, -0.7],
    [-40, -86, 40, 30, -0.3],
    [14, -100, 42, 30, 0],
    [66, -84, 40, 32, 0.35],
    [112, -42, 36, 34, 0.8],
    [-50, -26, 30, 20, -0.2],
    [4, -46, 36, 24, 0],
    [56, -30, 34, 24, 0.2],
  ];
  for (const [x, y, rx, ry, rot] of plates) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    ctx.fillStyle = radial(ctx, x, y, rx * 1.1, p.skin);
    ctx.fill();
    stroke(ctx, p.outline, 3);
    ellipse(ctx, x - rx * 0.3, y - ry * 0.4, rx * 0.35, ry * 0.18, 'rgba(255, 255, 255, 0.22)', rot);
  }
  ctx.restore();
  slugShape(ctx);
  stroke(ctx, p.outline, 4);
  // Gotas que cuelgan por abajo.
  // Gotas que le resbalan por el costado, hasta el suelo.
  for (const [x, len] of [
    [-70, 14],
    [-12, 10],
    [44, 16],
    [100, 11],
  ] as const) {
    const top = 26 - len;
    ctx.beginPath();
    ctx.moveTo(x - 6, top);
    ctx.quadraticCurveTo(x - 6, top + len, x, top + len + 6);
    ctx.quadraticCurveTo(x + 6, top + len, x + 6, top);
    ctx.closePath();
    ctx.fillStyle = p.hot[1];
    ctx.fill();
    stroke(ctx, p.outline, 2.4);
    circle(ctx, x - 1, top + len, 2, p.hot[0]);
  }
  freckles(ctx, p.led, [
    [-20, -14, 4],
    [30, -10, 3],
    [86, -8, 3],
  ]);
}

function paintSlugHead(ctx: Ctx, mood: ChernobylMood, p: ChernobylPalette): void {
  // Antenas con los ojos en la punta.
  const stalks: ReadonlyArray<readonly [number, number, number, number, number]> = [
    [6, -14, 14, -56, 10],
    [-12, -16, -24, -62, 12],
  ];
  for (const [x0, y0, x1, y1] of stalks) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2 + 4, (y0 + y1) / 2, x1, y1);
    stroke(ctx, p.outline, 10);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2 + 4, (y0 + y1) / 2, x1, y1);
    stroke(ctx, p.skin[1], 6);
  }
  // La cabeza: metal fundido con un casquete de costra.
  ctx.beginPath();
  ctx.ellipse(0, 10, 46, 36, 0, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(-10, 14, 2, 0, 10, 48);
  g.addColorStop(0, p.hot[0]);
  g.addColorStop(0.6, p.hot[1]);
  g.addColorStop(1, p.hot[2]);
  ctx.fillStyle = g;
  ctx.fill();
  stroke(ctx, p.outline, 4);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 10, 46, 36, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.beginPath();
  ctx.ellipse(10, -16, 50, 26, 0.15, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, 4, -20, 50, p.skin);
  ctx.fill();
  stroke(ctx, p.outline, 3);
  ctx.restore();
  face(
    ctx,
    mood,
    p,
    stalks.map(([, , x1, y1, r]) => ({ x: x1, y: y1, r })),
    { x: -24, y: 22 },
    p.skin[1],
  );
}

// ---------------------------------------------------------------------------
// C: herrero con cucharon

function paintSmithBody(ctx: Ctx, p: ChernobylPalette): void {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // Abdomen detras, a segmentos.
  ctx.beginPath();
  ctx.ellipse(74, -4, 62, 44, 0.1, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, 62, -16, 66, p.skin);
  ctx.fill();
  stroke(ctx, p.outline, 3.8);
  for (const x of [56, 80, 104]) {
    ctx.beginPath();
    ctx.moveTo(x, -42);
    ctx.quadraticCurveTo(x + 8, -4, x, 36);
    stroke(ctx, p.outline, 2.4);
  }
  // Torso rechoncho.
  ctx.beginPath();
  ctx.ellipse(0, -62, 60, 76, 0, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, -12, -84, 78, p.skin);
  ctx.fill();
  stroke(ctx, p.outline, 4);
  // Delantal de cuero, con pespunte y bolsillo.
  const apron = () => {
    ctx.beginPath();
    ctx.moveTo(-54, -104);
    ctx.lineTo(20, -110);
    ctx.quadraticCurveTo(34, -30, 28, 30);
    ctx.quadraticCurveTo(-14, 44, -60, 30);
    ctx.quadraticCurveTo(-68, -34, -54, -104);
    ctx.closePath();
  };
  apron();
  const leather = ctx.createLinearGradient(-60, -110, 20, 40);
  leather.addColorStop(0, '#b47a46');
  leather.addColorStop(1, '#6b4020');
  ctx.fillStyle = leather;
  ctx.fill();
  stroke(ctx, p.outline, 3.6);
  ctx.save();
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(-48, -96);
  ctx.lineTo(14, -101);
  ctx.quadraticCurveTo(26, -30, 21, 23);
  ctx.quadraticCurveTo(-14, 35, -53, 23);
  ctx.quadraticCurveTo(-60, -34, -48, -96);
  stroke(ctx, '#f0c98e', 1.8);
  ctx.restore();
  roundRect(ctx, -40, -34, 34, 24, 5);
  ctx.fillStyle = '#8a5530';
  ctx.fill();
  stroke(ctx, p.outline, 2.6);
  // Tirantes hacia el cuello.
  ctx.beginPath();
  ctx.moveTo(-50, -104);
  ctx.lineTo(-32, -134);
  ctx.moveTo(16, -110);
  ctx.lineTo(10, -138);
  stroke(ctx, '#6b4020', 5);
  // Brazo y cucharon de colada, delante.
  ctx.beginPath();
  ctx.moveTo(-6, -96);
  ctx.quadraticCurveTo(-46, -86, -62, -60);
  stroke(ctx, p.outline, 15);
  ctx.beginPath();
  ctx.moveTo(-6, -96);
  ctx.quadraticCurveTo(-46, -86, -62, -60);
  stroke(ctx, p.skin[1], 10);
  ctx.beginPath();
  ctx.moveTo(-24, -76);
  ctx.lineTo(-136, -44);
  stroke(ctx, p.outline, 9);
  ctx.beginPath();
  ctx.moveTo(-24, -76);
  ctx.lineTo(-136, -44);
  stroke(ctx, '#6a707c', 4.6);
  circle(ctx, -62, -62, 9, p.skin[1]);
  ctx.beginPath();
  ctx.arc(-62, -62, 9, 0, Math.PI * 2);
  stroke(ctx, p.outline, 3);
  // La taza del cucharon, con el metal.
  ctx.beginPath();
  ctx.moveTo(-178, -46);
  ctx.quadraticCurveTo(-176, -8, -152, -6);
  ctx.quadraticCurveTo(-128, -8, -126, -46);
  ctx.closePath();
  ctx.fillStyle = radial(ctx, -160, -30, 30, ['#a7adb8', '#5e6470', '#2a2e36']);
  ctx.fill();
  stroke(ctx, p.outline, 3.6);
  molten(ctx, -152, -46, 25, 7, p);
  ctx.beginPath();
  ctx.ellipse(-152, -46, 26, 8, 0, 0, Math.PI * 2);
  stroke(ctx, p.outline, 3);
  freckles(ctx, p.led, [
    [36, -120, 4],
    [44, -76, 3],
    [-36, -128, 3],
  ]);
}

function paintSmithHead(ctx: Ctx, mood: ChernobylMood, p: ChernobylPalette): void {
  antenna(ctx, 16, -30, 30, -64, 46, -70, p);
  antenna(ctx, 2, -34, 0, -70, -12, -78, p);
  ctx.beginPath();
  ctx.ellipse(0, 0, 44, 40, 0, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, -8, -8, 46, p.skin);
  ctx.fill();
  stroke(ctx, p.outline, 4);
  // Tizne en la mejilla.
  ellipse(ctx, 16, 14, 12, 7, 'rgba(0, 0, 0, 0.25)', 0.3);
  face(
    ctx,
    mood,
    p,
    [
      { x: -18, y: 2, r: 10 },
      { x: 6, y: 0, r: 8.4 },
    ],
    { x: -18, y: 28 },
    p.skin[1],
  );
  // Bigote, encima de la boca.
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-14, 18);
    ctx.quadraticCurveTo(-14 + dir * 12, 14, -14 + dir * 18, 24);
    stroke(ctx, p.outline, 6);
    ctx.beginPath();
    ctx.moveTo(-14, 18);
    ctx.quadraticCurveTo(-14 + dir * 12, 14, -14 + dir * 18, 24);
    stroke(ctx, '#4a3c36', 3.4);
  }
  // Gafas de forja subidas a la frente: la cinta y dos cristales que reflejan el fuego.
  ctx.beginPath();
  ctx.moveTo(-44, -18);
  ctx.quadraticCurveTo(0, -36, 44, -20);
  stroke(ctx, '#3a2a20', 7);
  for (const [x, y, r] of [
    [-16, -24, 12],
    [12, -26, 10],
  ] as const) {
    circle(ctx, x, y, r + 3, '#4a4f58');
    ctx.beginPath();
    ctx.arc(x, y, r + 3, 0, Math.PI * 2);
    stroke(ctx, p.outline, 2.6);
    circle(ctx, x, y, r, radial(ctx, x, y, r, [p.hot[0], p.hot[1], '#7a2a0c']));
    ellipse(ctx, x - r * 0.35, y - r * 0.35, r * 0.3, r * 0.18, 'rgba(255, 255, 255, 0.85)', -0.6);
  }
}

function paintSmithLeg(ctx: Ctx, p: ChernobylPalette): void {
  const { hipX, hipY } = CHERNOBYL_SIZE.leg;
  const foot = { x: hipX - 2, y: hipY + 34 };
  jointedLeg(ctx, [{ x: hipX, y: hipY }, { x: hipX - 8, y: hipY + 16 }, foot], 12, p.skin[1], p.outline);
  // Bota.
  roundRect(ctx, foot.x - 15, foot.y - 4, 24, 13, 5);
  ctx.fillStyle = '#2a1e16';
  ctx.fill();
  stroke(ctx, p.outline, 2.6);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.fillRect(foot.x - 11, foot.y - 2, 8, 2.4);
}

// ---------------------------------------------------------------------------
// Pintores de cada pieza

type BodyPainter = (ctx: Ctx, p: ChernobylPalette) => void;
type HeadPainter = (ctx: Ctx, mood: ChernobylMood, p: ChernobylPalette) => void;

const PAINTERS: Record<ChernobylDesign, { body: BodyPainter; head: HeadPainter; leg: BodyPainter | null }> = {
  beetle: { body: paintBeetleBody, head: paintBeetleHead, leg: paintBeetleLeg },
  slug: { body: paintSlugBody, head: paintSlugHead, leg: null },
  smith: { body: paintSmithBody, head: paintSmithHead, leg: paintSmithLeg },
};

/** ¿Tiene patas? La babosa no: ondula. */
export function hasLegs(design: ChernobylDesign): boolean {
  return PAINTERS[design].leg !== null;
}

/** Cuerpo de Chernobyl, en su lienzo (`CHERNOBYL_SIZE.body`). */
export function paintChernobylBody(ctx: Ctx, design: ChernobylDesign): void {
  ctx.translate(CHERNOBYL_SIZE.body.cx, CHERNOBYL_SIZE.body.cy);
  PAINTERS[design].body(ctx, CHERNOBYL_PALETTES[design]);
}

/** Cabeza de Chernobyl con su cara, en su lienzo (`CHERNOBYL_SIZE.head`). */
export function paintChernobylHead(ctx: Ctx, design: ChernobylDesign, mood: ChernobylMood): void {
  ctx.translate(CHERNOBYL_SIZE.head.cx, CHERNOBYL_SIZE.head.cy);
  PAINTERS[design].head(ctx, mood, CHERNOBYL_PALETTES[design]);
}

/** Una pata, colgando de su cadera, en su lienzo (`CHERNOBYL_SIZE.leg`). La babosa no tiene: no pinta nada. */
export function paintChernobylLeg(ctx: Ctx, design: ChernobylDesign): void {
  PAINTERS[design].leg?.(ctx, CHERNOBYL_PALETTES[design]);
}
