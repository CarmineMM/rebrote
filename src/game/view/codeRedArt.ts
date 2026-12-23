/**
 * Arte de Code Red, la Marea Roja (T-089), jefe del brote 8, sin Phaser: las tres propuestas de CE-07 (`CODE_RED_DESIGNS`).
 * Las compara la galeria `/proposals/jefes.html`. Tambien sus medidas y montajes (`CODE_RED_SIZE`, `CODE_RED_RIGS`) y los
 * pintores de sus piezas: lo de atras, el cuerpo, la cabeza con cinco caras (`CodeRedMood`) y la espuma de delante. Lo de la marea en
 * el suelo (la orilla y el frente de espuma) va en `tideArt.ts`; los registra `codeRedTextures.ts`.
 *
 * Es un gusano enorme que va y viene con la marea (CE-03). Granate vino con espuma, como sus tropas (`garnet`, `troopTint.ts`), y
 * nunca rojo puro, que es del quemado y de lo fundido por Chernobyl. Ni latas ni marcas ni el mensaje del virus (CE-01).
 *
 * Mismo estilo que los gusanos (`wormArt.ts`): degradado con la luz arriba a la izquierda, contorno oscuro, ojos con brillo y
 * luces de virus en verde. Medidas en pixeles de diseno con 160 por casilla, los pies en 0, 0 y mirando a la izquierda.
 */
import { type Ctx, circle, ellipse } from './canvasKit';
import { eye, freckles, radial, stroke, type Point } from './bugArt';

export type CodeRedDesign = 'wave' | 'lighthouse' | 'shell';
export const CODE_RED_DESIGN_IDS: readonly CodeRedDesign[] = ['wave', 'lighthouse', 'shell'];

/** Caras: tranquilo, enfurecido, mordiendo (o gritando), dormido con la marea baja y dolorido. */
export type CodeRedMood = 'idle' | 'angry' | 'bite' | 'sleep' | 'hurt';
export const CODE_RED_MOODS: readonly CodeRedMood[] = ['idle', 'angry', 'bite', 'sleep', 'hurt'];

export interface CodeRedProposal {
  readonly id: CodeRedDesign;
  readonly letter: string;
  readonly name: string;
  /** Para el rotulo de la galeria. */
  readonly short: string;
  readonly about: string;
}

export const CODE_RED_DESIGNS: readonly CodeRedProposal[] = [
  {
    id: 'wave',
    letter: 'A',
    name: 'La ola',
    short: 'ola',
    about:
      'Un gusano enorme que asoma de una ola granate, con la cresta de espuma por encima de la cabeza. Al subir la marea la ola lo levanta; al bajar se deshace y él se queda tumbado en el charco, roncando.',
  },
  {
    id: 'lighthouse',
    letter: 'B',
    name: 'Gusano faro',
    short: 'faro',
    about:
      'Un gusano de pie, a franjas granates y crema como un faro, con la linterna por sombrero. En la pleamar la luz gira y llama a sus tropas; en la bajamar se apaga y él da cabezadas.',
  },
  {
    id: 'shell',
    letter: 'C',
    name: 'Gusano caracola',
    short: 'caracola',
    about:
      'Un gusano dentro de una caracola granate con la espiral de espuma. En la pleamar asoma y grita; en la bajamar se mete dentro a dormir y solo se ve la caracola.',
  },
];

/** La que usa el juego hasta que Carmine elija en la galeria (CE-07): la ola, la recomendada. */
export const CODE_RED_DESIGN: CodeRedDesign = 'wave';

// ---------------------------------------------------------------------------
// Medidas y montaje

/**
 * Lienzos de las piezas, en pixeles de diseno. `cx`, `cy` es el punto por el que se coloca cada una: el pie en lo de atras, el
 * cuerpo y la espuma de delante, y el centro en la cabeza y en la burbuja del ronquido.
 */
export const CODE_RED_SIZE = {
  back: { width: 430, height: 340, cx: 220, cy: 312 },
  body: { width: 300, height: 260, cx: 150, cy: 230 },
  head: { width: 230, height: 250, cx: 115, cy: 145 },
  front: { width: 430, height: 130, cx: 215, cy: 96 },
  beam: { width: 420, height: 120, cx: 0, cy: 60 },
  snore: 48,
} as const;

/** Como se coloca una pieza con la marea alta y con la marea baja: donde, y cuanto se estira. */
export interface TidePose extends Point {
  readonly scaleX: number;
  readonly scaleY: number;
  readonly angle: number;
}

/** Montaje de Code Red (pies en 0, 0, mirando a la izquierda). De la marea alta a la baja, cada pieza va de `high` a `low`. */
export interface CodeRedRig {
  readonly back: { readonly high: TidePose; readonly low: TidePose } | null;
  readonly body: { readonly high: TidePose; readonly low: TidePose };
  readonly head: { readonly high: TidePose; readonly low: TidePose };
  readonly front: { readonly high: TidePose; readonly low: TidePose };
  /** La cabeza va por detras del cuerpo (la caracola, que se mete dentro). */
  readonly headBehind: boolean;
  /** Donde nace la luz que gira, respecto a la cabeza (el faro), o null. */
  readonly beam: Point | null;
  /** Donde sale la burbuja del ronquido, dormido. */
  readonly snore: Point;
  /** Donde va el bocadillo, con la marea alta: por encima de el. */
  readonly bubble: Point;
  /** Caja holgada para el doble clic de la ficha (T-010). */
  readonly hitBox: { readonly left: number; readonly right: number; readonly top: number; readonly bottom: number };
}

const at = (x: number, y: number, scaleX = 1, scaleY = scaleX, angle = 0): TidePose => ({ x, y, scaleX, scaleY, angle });

export const CODE_RED_RIGS: Record<CodeRedDesign, CodeRedRig> = {
  wave: {
    back: { high: at(24, 4), low: at(30, 6, 0.96, 0.2) },
    body: { high: at(18, 0), low: at(34, 4, 1.12, 0.42) },
    head: { high: at(-50, -134), low: at(-92, -52, 0.98, 0.94, -8) },
    front: { high: at(0, 10), low: at(6, 10, 0.92, 0.62) },
    headBehind: false,
    beam: null,
    snore: { x: -146, y: -66 },
    bubble: { x: -70, y: -288 },
    hitBox: { left: -170, right: 180, top: -290, bottom: 14 },
  },
  lighthouse: {
    back: null,
    body: { high: at(20, 2), low: at(26, 4, 1.1, 0.6) },
    head: { high: at(0, -176), low: at(-34, -104, 0.98, 0.98, -14) },
    front: { high: at(8, 10, 0.86, 1), low: at(8, 10, 0.78, 0.6) },
    headBehind: false,
    beam: { x: 12, y: -84 },
    snore: { x: -90, y: -112 },
    bubble: { x: -10, y: -310 },
    hitBox: { left: -110, right: 130, top: -310, bottom: 14 },
  },
  shell: {
    back: null,
    body: { high: at(26, 0), low: at(26, 4, 1.02, 0.95) },
    head: { high: at(-94, -78, 0.92), low: at(-6, -62, 0.55) },
    front: { high: at(0, 10, 0.94, 0.9), low: at(12, 10, 0.8, 0.55) },
    headBehind: true,
    beam: null,
    snore: { x: -96, y: -50 },
    bubble: { x: -80, y: -230 },
    hitBox: { left: -170, right: 160, top: -230, bottom: 14 },
  },
};

// ---------------------------------------------------------------------------
// Colores

/** Granate vino con espuma, los de sus tropas (`garnet`), y las luces de virus en verde, como las de todos los gusanos. */
export const CODE_RED_COLORS = {
  outline: '#2a0713',
  /** Claro, medio y oscuro de la piel. */
  skin: ['#e0a0b5', '#9c3560', '#561433'],
  /** La ola: mas honda que la piel, para que el se lea delante. */
  water: ['#a84470', '#74203f', '#380b1e'],
  foam: '#fdeff0',
  foamShade: '#e7b9c6',
  led: '#39ff88',
  cheek: 'rgba(255, 170, 190, 0.6)',
  mouth: '#3a0616',
} as const;

const C = CODE_RED_COLORS;

// ---------------------------------------------------------------------------
// Comun a las tres

/** Espuma: bolitas blancas a lo largo de `points`, con su sombra rosada por debajo. Cada punto, su radio. */
function foam(ctx: Ctx, points: ReadonlyArray<readonly [number, number, number]>): void {
  for (const [x, y, r] of points) circle(ctx, x, y, r + 2.4, C.outline);
  for (const [x, y, r] of points) circle(ctx, x, y, r, C.foamShade);
  for (const [x, y, r] of points) circle(ctx, x - r * 0.16, y - r * 0.22, r * 0.8, C.foam);
}

/** Anillo del cuerpo: el del gusano, enorme, con su banda de luz. */
function ring(ctx: Ctx, x: number, y: number, rx: number, ry: number, colors: readonly [string, string, string] = C.skin, led = true): void {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, x, y, Math.max(rx, ry), colors);
  ctx.fill();
  stroke(ctx, C.outline, 4);
  if (!led) return;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, rx - 2, ry - 2, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.beginPath();
  ctx.ellipse(x + rx * 0.16, y - ry * 0.1, rx * 0.66, ry * 0.9, 0, -1.2, 1.2);
  stroke(ctx, 'rgba(57, 255, 136, 0.7)', 3.4);
  ctx.restore();
}

/** Antena de cable con su bombilla verde, como la de los gusanos pero grande. */
function antenna(ctx: Ctx, x0: number, y0: number, x1: number, y1: number): void {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(x0 + 2, y1 - 2, x1, y1);
  stroke(ctx, C.outline, 4.6);
  circle(ctx, x1 + 2, y1 - 2, 12, 'rgba(57, 255, 136, 0.28)');
  const bulb = ctx.createRadialGradient(x1, y1 - 4, 1, x1 + 2, y1 - 2, 8.5);
  bulb.addColorStop(0, '#eafff3');
  bulb.addColorStop(0.5, C.led);
  bulb.addColorStop(1, '#13a352');
  circle(ctx, x1 + 2, y1 - 2, 8, bulb);
}

/**
 * La cara, con el centro de la cabeza en 0, 0: dos ojos (el de atras mas pequeno), parpados de mandon y la boca. Dormido, los ojos
 * cerrados y la boca floja; enfurecido, las cejas y los dientes; mordiendo, la boca abierta de par en par.
 */
function face(ctx: Ctx, mood: CodeRedMood, r: number): void {
  const eyes = [
    { x: -r * 0.44, y: -r * 0.12, r: r * 0.25 },
    { x: r * 0.14, y: -r * 0.17, r: r * 0.21 },
  ];
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  eyes.forEach((e, i) => {
    if (mood === 'sleep') {
      ctx.beginPath();
      ctx.arc(e.x, e.y - e.r * 0.2, e.r * 0.86, 0.25, Math.PI - 0.25);
      stroke(ctx, C.outline, 4);
      return;
    }
    eye(ctx, e.x, e.y, e.r, e.r * 1.08, C.outline, mood === 'hurt', i === 0);
    if (mood === 'hurt') return;
    if (mood === 'idle') {
      // Parpado a media asta: tranquilo y mandon.
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(e.x, e.y, e.r, e.r * 1.08, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = C.skin[1];
      ctx.fillRect(e.x - e.r - 2, e.y - e.r * 1.3, e.r * 2 + 4, e.r * 0.72);
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(e.x - e.r * 0.96, e.y - e.r * 0.54);
      ctx.lineTo(e.x + e.r * 0.96, e.y - e.r * 0.54);
      stroke(ctx, C.outline, 3);
    } else {
      // Cejas que se juntan en el medio: enfadado, no preocupado.
      const inner = i === 0 ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(e.x - inner * e.r * 1.05, e.y - e.r * 1.5);
      ctx.lineTo(e.x + inner * e.r * 0.95, e.y - e.r * 0.72);
      stroke(ctx, C.outline, 5.4);
    }
  });
  ellipse(ctx, -r * 0.02, r * 0.3, r * 0.14, r * 0.09, C.cheek);
  const mx = -r * 0.36;
  const my = r * 0.38;
  if (mood === 'sleep') {
    ellipse(ctx, mx, my + 1, 7, 5, C.mouth);
    ctx.beginPath();
    ctx.ellipse(mx, my + 1, 7, 5, 0, 0, Math.PI * 2);
    stroke(ctx, C.outline, 2.6);
  } else if (mood === 'hurt') {
    ellipse(ctx, mx, my + 1, 10, 9, C.mouth);
    ctx.beginPath();
    ctx.ellipse(mx, my + 1, 10, 9, 0, 0, Math.PI * 2);
    stroke(ctx, C.outline, 3);
  } else if (mood === 'bite') {
    ctx.beginPath();
    ctx.moveTo(mx - 24, my - 12);
    ctx.quadraticCurveTo(mx - 2, my + 34, mx + 25, my - 10);
    ctx.quadraticCurveTo(mx, my - 4, mx - 24, my - 12);
    ctx.closePath();
    ctx.fillStyle = C.mouth;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ellipse(ctx, mx + 2, my + 18, 13, 8, '#e2688c');
    ctx.restore();
    stroke(ctx, C.outline, 3.6);
    ctx.fillStyle = '#fffaf3';
    for (const [dx, dy] of [[-15, -8], [-3, -5], [10, -6]] as const) {
      ctx.beginPath();
      ctx.moveTo(mx + dx - 4.5, my + dy - 1.5);
      ctx.lineTo(mx + dx + 4.5, my + dy - 1);
      ctx.lineTo(mx + dx, my + dy + 8);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    // Sonrisa de lado con un colmillo; enfurecido, los dientes apretados.
    if (mood === 'angry') {
      ctx.beginPath();
      ctx.moveTo(mx - 20, my - 4);
      ctx.quadraticCurveTo(mx, my - 9, mx + 21, my - 5);
      ctx.quadraticCurveTo(mx + 20, my + 9, mx, my + 9);
      ctx.quadraticCurveTo(mx - 19, my + 9, mx - 20, my - 4);
      ctx.closePath();
      ctx.fillStyle = '#fffaf3';
      ctx.fill();
      stroke(ctx, C.outline, 3.4);
      for (const dx of [-9, 1, 11]) {
        ctx.beginPath();
        ctx.moveTo(mx + dx, my - 6);
        ctx.lineTo(mx + dx, my + 8);
        stroke(ctx, C.outline, 2);
      }
      return;
    }
    ctx.beginPath();
    ctx.moveTo(mx - 18, my - 2);
    ctx.quadraticCurveTo(mx + 1, my + 11, mx + 21, my - 6);
    stroke(ctx, C.outline, 3.8);
    ctx.beginPath();
    ctx.moveTo(mx - 8, my + 2.5);
    ctx.lineTo(mx + 1, my + 4.5);
    ctx.lineTo(mx - 4, my + 12);
    ctx.closePath();
    ctx.fillStyle = '#fffaf3';
    ctx.fill();
    stroke(ctx, C.outline, 1.6);
  }
}

/** La cabeza redonda del gusano, enorme, con sus pecas de virus. Encima va la cara. */
function skull(ctx: Ctx, r: number): void {
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.95, 0, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, 0, 0, r, C.skin);
  ctx.fill();
  stroke(ctx, C.outline, 4.6);
  ellipse(ctx, -r * 0.36, -r * 0.6, r * 0.28, r * 0.12, 'rgba(255, 255, 255, 0.4)', -0.45);
  freckles(ctx, C.led, [
    [r * 0.56, r * 0.02, 7],
    [r * 0.7, r * 0.2, 5],
    [r * 0.52, r * 0.3, 5],
  ]);
}

/** La espuma de delante, al pie: una lengua de agua granate con crestas. La comparten las tres. */
export function paintCodeRedFront(ctx: Ctx): void {
  const { cx, cy } = CODE_RED_SIZE.front;
  ctx.translate(cx, cy);
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-186, 14);
  ctx.bezierCurveTo(-180, -14, -146, -24, -118, -14);
  ctx.bezierCurveTo(-92, -52, -46, -46, -26, -18);
  ctx.bezierCurveTo(4, -54, 52, -46, 72, -16);
  ctx.bezierCurveTo(104, -44, 150, -34, 164, -8);
  ctx.bezierCurveTo(184, -8, 192, 4, 190, 14);
  ctx.quadraticCurveTo(0, 34, -186, 14);
  ctx.closePath();
  const water = ctx.createLinearGradient(0, -46, 0, 26);
  water.addColorStop(0, C.water[0]);
  water.addColorStop(0.5, C.water[1]);
  water.addColorStop(1, C.water[2]);
  ctx.fillStyle = water;
  ctx.fill();
  stroke(ctx, C.outline, 4);
  // Vetas de luz en el agua.
  ctx.lineCap = 'round';
  for (const [x, y, w] of [[-92, -12, 34], [22, -14, 38], [120, -8, 26]] as const) {
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y + 4);
    ctx.quadraticCurveTo(x, y - 6, x + w / 2, y + 3);
    stroke(ctx, 'rgba(255, 220, 228, 0.42)', 3.4);
  }
  foam(ctx, [
    [-172, -2, 9], [-152, -14, 11], [-130, -14, 9],
    [-108, -28, 10], [-88, -40, 13], [-64, -40, 11], [-44, -30, 9],
    [-10, -32, 10], [12, -42, 13], [36, -42, 11], [56, -30, 9],
    [92, -26, 10], [114, -32, 12], [138, -26, 10], [158, -12, 9], [176, -2, 7],
  ]);
}

/** Burbuja del ronquido (dormido): hinchada y con brillo. */
export function paintSnore(ctx: Ctx, size: number): void {
  const c = size / 2;
  const g = ctx.createRadialGradient(c - 5, c - 6, 1, c, c, c - 3);
  g.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  g.addColorStop(0.55, 'rgba(253, 226, 232, 0.55)');
  g.addColorStop(1, 'rgba(231, 160, 184, 0.75)');
  circle(ctx, c, c, c - 3, g);
  ctx.beginPath();
  ctx.arc(c, c, c - 3, 0, Math.PI * 2);
  stroke(ctx, 'rgba(110, 32, 62, 0.75)', 2);
  ellipse(ctx, c - 7, c - 8, 4.6, 3, '#ffffff', -0.6);
}

// ---------------------------------------------------------------------------
// A: la ola

/** La ola de atras: sube por la derecha y se riza hacia la izquierda por encima de su cabeza. */
function paintWaveBack(ctx: Ctx): void {
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(160, 8);
  ctx.bezierCurveTo(184, -96, 156, -230, 36, -266);
  ctx.bezierCurveTo(-44, -286, -132, -262, -166, -196);
  ctx.bezierCurveTo(-172, -176, -166, -164, -156, -160);
  ctx.bezierCurveTo(-142, -206, -76, -230, -30, -196);
  ctx.bezierCurveTo(18, -156, 0, -62, -40, 8);
  ctx.closePath();
  const water = ctx.createLinearGradient(-60, -250, 90, 10);
  water.addColorStop(0, C.water[0]);
  water.addColorStop(0.45, C.water[1]);
  water.addColorStop(1, C.water[2]);
  ctx.fillStyle = water;
  ctx.fill();
  stroke(ctx, C.outline, 4.6);
  // Las vetas de la ola, que siguen su curva.
  ctx.lineCap = 'round';
  for (const [k, alpha] of [[0, 0.5], [1, 0.36], [2, 0.26]] as const) {
    ctx.beginPath();
    ctx.moveTo(146 - k * 34, -8);
    ctx.bezierCurveTo(158 - k * 34, -96, 126 - k * 28, -190 + k * 14, 34 - k * 14, -222 + k * 16);
    stroke(ctx, `rgba(255, 214, 224, ${alpha})`, 4.4 - k * 0.6);
  }
  // La cresta: espuma que se deshace por la punta.
  foam(ctx, [
    [150, -170, 9], [134, -198, 12], [112, -222, 14], [86, -242, 16], [54, -257, 18], [18, -267, 19], [-20, -270, 19],
    [-58, -264, 18], [-92, -252, 17], [-122, -234, 16], [-146, -210, 14], [-160, -184, 12], [-162, -160, 9], [-154, -142, 6],
  ]);
  for (const [x, y, r] of [[-184, -168, 4.5], [-166, -122, 3.6], [168, -192, 4], [-150, -254, 4.6]] as const) circle(ctx, x, y, r, C.foam);
}

function paintWaveBody(ctx: Ctx): void {
  ring(ctx, 52, -26, 60, 48);
  ring(ctx, 34, -66, 58, 48);
  ring(ctx, 4, -96, 54, 47);
  ring(ctx, -28, -114, 50, 45, C.skin, false);
}

function paintWaveHead(ctx: Ctx, mood: CodeRedMood): void {
  const r = 62;
  antenna(ctx, 18, -r + 6, 44, -r - 32);
  skull(ctx, r);
  // Flequillo de espuma: la cresta de la ola, que se le queda encima.
  foam(ctx, [[34, -50, 9], [16, -60, 12], [-8, -63, 13], [-30, -54, 10], [-44, -42, 7]]);
  face(ctx, mood, r);
}

// ---------------------------------------------------------------------------
// B: gusano faro

const CREAM: readonly [string, string, string] = ['#fffaf0', '#f0d8cf', '#c79a9c'];

function paintLighthouseBody(ctx: Ctx): void {
  // Las rocas del pie.
  for (const [x, y, rx, ry] of [[-44, -8, 34, 22], [58, -10, 38, 24], [6, -4, 44, 20]] as const) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = radial(ctx, x, y, rx, ['#a58d98', '#6a5560', '#352830']);
    ctx.fill();
    stroke(ctx, C.outline, 3.6);
  }
  ring(ctx, 6, -36, 60, 34, C.skin);
  ring(ctx, 4, -70, 55, 32, CREAM, false);
  ring(ctx, 0, -102, 51, 31, C.skin);
  ring(ctx, -4, -132, 47, 30, CREAM, false);
}

function paintLighthouseHead(ctx: Ctx, mood: CodeRedMood): void {
  const r = 54;
  const lit = mood !== 'sleep';
  skull(ctx, r);
  // La linterna por sombrero: barandilla, cristales, la luz y su cupula con la antena.
  const x = 12;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 26, -58);
  ctx.lineTo(x - 22, -104);
  ctx.lineTo(x + 22, -104);
  ctx.lineTo(x + 26, -58);
  ctx.closePath();
  const glass = ctx.createRadialGradient(x, -82, 2, x, -82, 32);
  glass.addColorStop(0, lit ? '#ffffff' : '#7d6a74');
  glass.addColorStop(0.5, lit ? '#ffe9c4' : '#55434d');
  glass.addColorStop(1, lit ? '#f3a9b8' : '#33252d');
  ctx.fillStyle = glass;
  ctx.fill();
  stroke(ctx, C.outline, 3.8);
  for (const dx of [-9, 9]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, -60);
    ctx.lineTo(x + dx * 0.9, -103);
    stroke(ctx, C.outline, 2.8);
  }
  ctx.beginPath();
  ctx.ellipse(x, -54, 38, 9, 0, 0, Math.PI * 2);
  ctx.fillStyle = C.skin[1];
  ctx.fill();
  stroke(ctx, C.outline, 3.8);
  ctx.beginPath();
  ctx.moveTo(x - 30, -102);
  ctx.quadraticCurveTo(x, -140, x + 30, -102);
  ctx.closePath();
  ctx.fillStyle = radial(ctx, x, -112, 32, C.skin);
  ctx.fill();
  stroke(ctx, C.outline, 3.8);
  circle(ctx, x, -124, 6.4, C.outline);
  circle(ctx, x, -124, 4.4, lit ? C.led : '#3d6b50');
  face(ctx, mood, r);
}

/** El haz del faro: un cono de luz que se deshace. Aditivo, con los brillos del nivel grafico. */
export function paintBeam(ctx: Ctx): void {
  const { width, height, cy } = CODE_RED_SIZE.beam;
  const g = ctx.createLinearGradient(0, 0, width, 0);
  g.addColorStop(0, 'rgba(255, 236, 214, 0.85)');
  g.addColorStop(0.4, 'rgba(255, 206, 206, 0.36)');
  g.addColorStop(1, 'rgba(255, 190, 200, 0)');
  ctx.beginPath();
  ctx.moveTo(0, cy - 9);
  ctx.lineTo(width, 0);
  ctx.lineTo(width, height);
  ctx.lineTo(0, cy + 9);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
}

// ---------------------------------------------------------------------------
// C: gusano caracola

function paintShellBody(ctx: Ctx): void {
  ctx.lineJoin = 'round';
  // La concha: una espiral grande con pinchos romos por encima.
  for (const [x, y, r] of [[-26, -178, 13], [16, -196, 15], [62, -188, 14], [98, -156, 13], [118, -112, 11]] as const) {
    circle(ctx, x, y, r + 3, C.outline);
    circle(ctx, x, y, r, C.foamShade);
    circle(ctx, x - 3, y - 3, r * 0.7, C.foam);
  }
  ctx.beginPath();
  ctx.moveTo(-74, -8);
  ctx.bezierCurveTo(-112, -80, -76, -186, 20, -188);
  ctx.bezierCurveTo(112, -190, 146, -88, 112, -22);
  ctx.quadraticCurveTo(96, 6, 18, 6);
  ctx.quadraticCurveTo(-50, 6, -74, -8);
  ctx.closePath();
  ctx.fillStyle = radial(ctx, 18, -92, 124, C.skin);
  ctx.fill();
  stroke(ctx, C.outline, 4.6);
  // La espiral, de espuma.
  const spiral = (width: number, color: string) => {
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      const a = -0.2 + t * Math.PI * 4.1;
      const r = 78 * (1 - t) + 5;
      const x = 36 + Math.cos(a) * r;
      const y = -92 + Math.sin(a) * r * 0.96;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    stroke(ctx, color, width);
  };
  ctx.lineCap = 'round';
  spiral(12, C.outline);
  spiral(7, C.foam);
  ellipse(ctx, -14, -154, 30, 11, 'rgba(255, 255, 255, 0.36)', -0.5);
  freckles(ctx, C.led, [
    [96, -66, 6],
    [104, -50, 4],
    [90, -42, 4],
  ]);
  // La boca de la caracola, oscura, por donde asoma.
  ctx.beginPath();
  ctx.ellipse(-52, -56, 34, 50, 0.16, 0, Math.PI * 2);
  ctx.fillStyle = '#2a0713';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-52, -56, 34, 50, 0.16, 0, Math.PI * 2);
  stroke(ctx, C.foamShade, 8);
  ctx.beginPath();
  ctx.ellipse(-52, -56, 39, 55, 0.16, 0, Math.PI * 2);
  stroke(ctx, C.outline, 3);
}

function paintShellHead(ctx: Ctx, mood: CodeRedMood): void {
  const r = 58;
  ring(ctx, 44, 12, 44, 40);
  antenna(ctx, 14, -r + 6, 36, -r - 28);
  skull(ctx, r);
  face(ctx, mood, r);
}

// ---------------------------------------------------------------------------
// Lo que registra `codeRedTextures.ts`

const PAINTERS: Record<CodeRedDesign, { back: ((ctx: Ctx) => void) | null; body: (ctx: Ctx) => void; head: (ctx: Ctx, mood: CodeRedMood) => void }> = {
  wave: { back: paintWaveBack, body: paintWaveBody, head: paintWaveHead },
  lighthouse: { back: null, body: paintLighthouseBody, head: paintLighthouseHead },
  shell: { back: null, body: paintShellBody, head: paintShellHead },
};

/** ¿Lleva una ola detras? Solo la A. */
export function hasBack(design: CodeRedDesign): boolean {
  return PAINTERS[design].back !== null;
}

export function paintCodeRedBack(ctx: Ctx, design: CodeRedDesign): void {
  ctx.translate(CODE_RED_SIZE.back.cx, CODE_RED_SIZE.back.cy);
  PAINTERS[design].back?.(ctx);
}

export function paintCodeRedBody(ctx: Ctx, design: CodeRedDesign): void {
  ctx.translate(CODE_RED_SIZE.body.cx, CODE_RED_SIZE.body.cy);
  PAINTERS[design].body(ctx);
}

export function paintCodeRedHead(ctx: Ctx, design: CodeRedDesign, mood: CodeRedMood): void {
  ctx.translate(CODE_RED_SIZE.head.cx, CODE_RED_SIZE.head.cy);
  PAINTERS[design].head(ctx, mood);
}
