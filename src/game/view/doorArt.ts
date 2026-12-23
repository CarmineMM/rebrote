/**
 * Arte de las puertas en el cesped (T-093, PU-06), sin Phaser: tres propuestas (`DOOR_DESIGNS`), la casilla marcada y la luz del suelo.
 *
 * Cada propuesta va en tres piezas: lo que se ve dentro (`paintDoorInside`), la hoja (`paintDoorLeaf`) y el marco (`paintDoorFrame`).
 * Comparten la marca de la preparacion (`paintDoorMark`) y la luz que cae al suelo (`paintDoorSpill`). Las registra `doorTextures.ts`
 * y las monta y anima `doorView.ts`.
 *
 * Todas llevan la tinta de Nimda (casi negro con brillo morado) y la misma luz lila: oscuras sobre el cesped claro, se leen de lejos
 * tambien en Bajo, y no se parecen al suelo agrietado de Michelangelo ni al rojo de Chernobyl. Son bajitas: de pie, asoman en el
 * carril de atras menos que una planta.
 */
import { type Ctx, circle, ellipse } from './canvasKit';

export type DoorDesign = 'door' | 'hatch' | 'car';

export interface DoorDesignInfo {
  readonly id: DoorDesign;
  readonly letter: string;
  readonly name: string;
  readonly about: string;
}

/** PU-06: las tres propuestas, en orden. Se ven en `/proposals/bichos.html`, pestana "Puertas". */
export const DOOR_DESIGNS: readonly DoorDesignInfo[] = [
  {
    id: 'door',
    letter: 'A',
    name: 'Puerta de pie',
    about:
      'Bajita, de tablas, con su arco de piedra, su pomo y una mirilla. Es la que se lee de más lejos y lo que dice el nombre del jefe. Al abrirse, la hoja gira hacia la derecha y no estorba a quien sale.',
  },
  {
    id: 'hatch',
    letter: 'B',
    name: 'Trampilla',
    about: 'En el suelo, con su argolla y su escalera. Cerrada no tapa nada, pero es la que más cuesta ver y se pierde con gente encima; abierta, la tapa queda de pie y sí tapa algo del carril de atrás.',
  },
  {
    id: 'car',
    letter: 'C',
    name: 'Puerta de coche',
    about: 'Una puerta de coche oxidada, plantada en el césped. Es la más graciosa y va con la chatarra de Ada y Patty, pero cuesta más verla como una puerta por la que se sale.',
  },
];

/** La que usa el juego: la puerta de pie (PU-06, Carmine, 23 dic 2026). */
export const DOOR_DESIGN: DoorDesign = 'door';

/**
 * Lienzos, en pixeles de diseno (160 por casilla). De pie, con los pies en `footY`; en el suelo (la trampilla, la marca y la luz),
 * vistos desde arriba: la vista los aplasta con la perspectiva.
 */
export const DOOR_SIZE = {
  stand: { width: 160, height: 150, footY: 140 },
  flat: { width: 180, height: 180 },
  /** Una de las dos tablas cruzadas con las que se clava una puerta de Nimda (T-094): la otra es esta, del reves. */
  plank: { width: 170, height: 110 },
} as const;

/** Como gira la hoja de cada una: por donde (de 0 a 1 de su lienzo), si es de pie, y su escala abierta (negativa: al otro lado). */
export const DOOR_HINGE: Readonly<Record<DoorDesign, { readonly x: number; readonly y: number; readonly standing: boolean; readonly open: number }>> = {
  door: { x: 122 / 160, y: 140 / 150, standing: true, open: -0.42 },
  hatch: { x: 0.5, y: 34 / 180, standing: false, open: -0.72 },
  car: { x: 132 / 160, y: 140 / 150, standing: true, open: -0.34 },
};

const INK = { line: '#120b20', deep: '#1f1733', mid: '#33274f', light: '#54437c', shine: '#b79cf0' } as const;
const LIGHT = { core: '#fffdf2', warm: '#efe2ff', edge: '#a77df5', dark: '#3a2466' } as const;
const BRASS = { base: '#e0b04a', shade: '#8a5f1c', shine: '#fff0b8' } as const;

const TAU = Math.PI * 2;

function outlined(ctx: Ctx, fill: string | CanvasGradient, width = 5, line: string = INK.line): void {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = line;
  ctx.stroke();
}

function knob(ctx: Ctx, x: number, y: number, r: number): void {
  const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, 1, x, y, r);
  g.addColorStop(0, BRASS.shine);
  g.addColorStop(0.5, BRASS.base);
  g.addColorStop(1, BRASS.shade);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  outlined(ctx, g, 3);
}

/** El ojo de la cerradura, con el centro del agujero en (x, y). */
function keyhole(ctx: Ctx, x: number, y: number, r: number): void {
  ctx.beginPath();
  ctx.arc(x, y, r, Math.PI * 0.7, Math.PI * 2.3);
  ctx.lineTo(x + r * 0.95, y + r * 2.5);
  ctx.lineTo(x - r * 0.95, y + r * 2.5);
  ctx.closePath();
}

// ---------------------------------------------------------------------------
// Siluetas

/** Arco de la puerta de pie: de `x0` a `x1`, con los pies en `foot` y la clave del arco en `top`. */
function arch(ctx: Ctx, x0: number, x1: number, top: number, foot: number): void {
  const r = (x1 - x0) / 2;
  const spring = top + r * 0.72;
  ctx.beginPath();
  ctx.moveTo(x0, foot);
  ctx.lineTo(x0, spring);
  ctx.bezierCurveTo(x0, top + r * 0.12, x0 + r * 0.45, top, x0 + r, top);
  ctx.bezierCurveTo(x1 - r * 0.45, top, x1, top + r * 0.12, x1, spring);
  ctx.lineTo(x1, foot);
  ctx.closePath();
}

/** Puerta de coche vista de lado: recta por la bisagra (derecha) y con la ventanilla inclinada por delante. */
function carShape(ctx: Ctx): void {
  ctx.beginPath();
  ctx.moveTo(30, 134);
  ctx.quadraticCurveTo(24, 100, 28, 72);
  ctx.quadraticCurveTo(38, 38, 62, 20);
  ctx.quadraticCurveTo(68, 15, 78, 15);
  ctx.lineTo(120, 17);
  ctx.quadraticCurveTo(131, 18, 131, 30);
  ctx.lineTo(131, 126);
  ctx.quadraticCurveTo(131, 137, 120, 137);
  ctx.lineTo(38, 138);
  ctx.quadraticCurveTo(31, 138, 30, 134);
  ctx.closePath();
}

function roundedSquare(ctx: Ctx, inset: number, radius: number): void {
  const size = DOOR_SIZE.flat.width - inset * 2;
  ctx.beginPath();
  ctx.roundRect(inset, inset, size, size, radius);
}

/** La luz de dentro: blanca abajo, lila y morada hacia los bordes. */
function innerLight(ctx: Ctx, x: number, y: number, r: number): CanvasGradient {
  const g = ctx.createRadialGradient(x, y, 4, x, y, r);
  g.addColorStop(0, LIGHT.core);
  g.addColorStop(0.16, LIGHT.warm);
  g.addColorStop(0.5, LIGHT.edge);
  g.addColorStop(0.95, LIGHT.dark);
  return g;
}

// ---------------------------------------------------------------------------
// Las tres piezas de cada propuesta

/** Lo que se ve dentro con la hoja abierta. */
export function paintDoorInside(ctx: Ctx, design: DoorDesign): void {
  if (design === 'hatch') {
    roundedSquare(ctx, 34, 10);
    ctx.fillStyle = innerLight(ctx, 90, 112, 86);
    ctx.fill();
    // La escalera por la que suben: dos largueros y sus peldanos.
    ctx.strokeStyle = INK.mid;
    ctx.lineCap = 'round';
    ctx.lineWidth = 7;
    for (const x of [66, 114]) {
      ctx.beginPath();
      ctx.moveTo(x, 146);
      ctx.lineTo(x + (x < 90 ? 6 : -6), 58);
      ctx.stroke();
    }
    ctx.lineWidth = 6;
    for (const y of [76, 100, 126]) {
      ctx.beginPath();
      ctx.moveTo(69, y);
      ctx.lineTo(111, y);
      ctx.stroke();
    }
    return;
  }
  if (design === 'car') carShape(ctx);
  else arch(ctx, 38, 122, 18, 140);
  ctx.fillStyle = innerLight(ctx, 80, 122, 112);
  ctx.fill();
  ctx.save();
  ctx.clip();
  // Rayos que salen hacia fuera y motas: algo hay al otro lado.
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = LIGHT.core;
  for (const [from, to] of [[42, 56], [70, 88], [104, 118]] as const) {
    ctx.beginPath();
    ctx.moveTo(80, 60);
    ctx.lineTo(from, 142);
    ctx.lineTo(to, 142);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function paintDoorPanel(ctx: Ctx): void {
  arch(ctx, 38, 122, 18, 140);
  const g = ctx.createLinearGradient(38, 20, 122, 140);
  g.addColorStop(0, INK.light);
  g.addColorStop(0.45, INK.mid);
  g.addColorStop(1, INK.deep);
  outlined(ctx, g);
  ctx.save();
  arch(ctx, 38, 122, 18, 140);
  ctx.clip();
  // Tablas, con su canto claro a la izquierda.
  for (const x of [59, 80, 101]) {
    ctx.fillStyle = INK.line;
    ctx.fillRect(x - 1.5, 10, 3, 132);
    ctx.fillStyle = 'rgba(183, 156, 240, 0.22)';
    ctx.fillRect(x + 1.5, 10, 2.5, 132);
  }
  // Dos herrajes que salen de la bisagra, a la derecha.
  for (const y of [58, 112]) {
    ctx.beginPath();
    ctx.moveTo(124, y - 6);
    ctx.lineTo(74, y - 4);
    ctx.quadraticCurveTo(60, y, 74, y + 4);
    ctx.lineTo(124, y + 6);
    ctx.closePath();
    outlined(ctx, BRASS.shade, 3);
    for (const x of [82, 98, 113]) circle(ctx, x, y, 2.2, BRASS.shine);
  }
  ctx.restore();
  // La mirilla, con luz detras: un ojito que mira.
  ctx.beginPath();
  ctx.arc(80, 40, 8, 0, TAU);
  outlined(ctx, LIGHT.warm, 4, BRASS.shade);
  circle(ctx, 78, 41, 3.6, INK.line);
  circle(ctx, 76.8, 39.6, 1.3, '#ffffff');
  knob(ctx, 50, 88, 7);
}

function paintHatchPanel(ctx: Ctx): void {
  roundedSquare(ctx, 34, 8);
  const g = ctx.createLinearGradient(34, 34, 146, 146);
  g.addColorStop(0, INK.light);
  g.addColorStop(0.5, INK.mid);
  g.addColorStop(1, INK.deep);
  outlined(ctx, g);
  for (const y of [62, 90, 118]) {
    ctx.fillStyle = INK.line;
    ctx.fillRect(37, y - 1.5, 106, 3);
    ctx.fillStyle = 'rgba(183, 156, 240, 0.25)';
    ctx.fillRect(37, y + 1.5, 106, 2.5);
  }
  for (const x of [56, 124]) {
    ctx.beginPath();
    ctx.roundRect(x - 6, 30, 12, 92, 5);
    outlined(ctx, BRASS.shade, 3);
    for (const y of [46, 76, 106]) circle(ctx, x, y, 2.4, BRASS.shine);
  }
  // La argolla.
  ctx.lineWidth = 9;
  ctx.strokeStyle = INK.line;
  ctx.beginPath();
  ctx.arc(90, 122, 11, 0, TAU);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.strokeStyle = BRASS.base;
  ctx.stroke();
}

function paintCarPanel(ctx: Ctx): void {
  carShape(ctx);
  const g = ctx.createLinearGradient(30, 20, 130, 138);
  g.addColorStop(0, '#6b5796');
  g.addColorStop(0.5, '#43345f');
  g.addColorStop(1, INK.deep);
  outlined(ctx, g);
  ctx.save();
  carShape(ctx);
  ctx.clip();
  // Oxido por abajo y en la esquina de la bisagra.
  for (const [x, y, rx, ry] of [[44, 134, 20, 10], [82, 138, 26, 9], [122, 128, 16, 15], [126, 80, 8, 12], [36, 100, 7, 11]] as const) {
    ellipse(ctx, x, y, rx, ry, '#8c4a24');
    ellipse(ctx, x - 2, y + 1, rx * 0.6, ry * 0.6, '#c4703a');
  }
  ctx.restore();
  // La ventanilla, encendida por dentro.
  ctx.beginPath();
  ctx.moveTo(42, 70);
  ctx.quadraticCurveTo(50, 42, 68, 29);
  ctx.lineTo(118, 29);
  ctx.lineTo(118, 70);
  ctx.closePath();
  const glass = ctx.createLinearGradient(42, 29, 118, 70);
  glass.addColorStop(0, LIGHT.warm);
  glass.addColorStop(1, LIGHT.edge);
  outlined(ctx, glass, 4);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.beginPath();
  ctx.moveTo(60, 66);
  ctx.lineTo(76, 33);
  ctx.lineTo(86, 33);
  ctx.lineTo(70, 66);
  ctx.closePath();
  ctx.fill();
  // Moldura y manilla.
  ctx.fillStyle = INK.line;
  ctx.fillRect(30, 102, 100, 3);
  ctx.beginPath();
  ctx.roundRect(40, 82, 24, 9, 4);
  outlined(ctx, BRASS.base, 3);
}

/** La hoja cerrada. La vista la gira desde su bisagra (`DOOR_HINGE`). */
export function paintDoorLeaf(ctx: Ctx, design: DoorDesign): void {
  if (design === 'hatch') paintHatchPanel(ctx);
  else if (design === 'car') paintCarPanel(ctx);
  else paintDoorPanel(ctx);
}

/** El marco, que va por delante de la hoja: el arco de piedra, el cerco de la trampilla o el poste de la puerta de coche. */
export function paintDoorFrame(ctx: Ctx, design: DoorDesign): void {
  if (design === 'hatch') {
    ctx.beginPath();
    ctx.roundRect(20, 20, 140, 140, 14);
    ctx.roundRect(36, 36, 108, 108, 6);
    ctx.fillStyle = '#5d5470';
    ctx.fill('evenodd');
    ctx.lineWidth = 5;
    ctx.strokeStyle = INK.line;
    ctx.stroke();
    for (const [x, y] of [[28, 28], [152, 28], [28, 152], [152, 152]] as const) circle(ctx, x, y, 3.4, '#a79cc4');
    return;
  }
  if (design === 'car') {
    // Solo el poste de la bisagra y el escalon: la puerta se sostiene sola.
    ctx.beginPath();
    ctx.roundRect(126, 12, 14, 130, 5);
    outlined(ctx, '#5d5470', 4);
    ctx.beginPath();
    ctx.roundRect(22, 134, 120, 11, 5);
    outlined(ctx, '#5d5470', 4);
    return;
  }
  ctx.save();
  // El arco de piedra: la silueta de fuera menos la de dentro.
  const outer = new Path2D();
  const inner = new Path2D();
  const trace = (path: Path2D, x0: number, x1: number, top: number) => {
    const r = (x1 - x0) / 2;
    const spring = top + r * 0.72;
    path.moveTo(x0, 141);
    path.lineTo(x0, spring);
    path.bezierCurveTo(x0, top + r * 0.12, x0 + r * 0.45, top, x0 + r, top);
    path.bezierCurveTo(x1 - r * 0.45, top, x1, top + r * 0.12, x1, spring);
    path.lineTo(x1, 141);
    path.closePath();
  };
  trace(outer, 22, 138, 5);
  trace(inner, 38, 122, 18);
  const ring = new Path2D(outer);
  ring.addPath(inner);
  const g = ctx.createLinearGradient(22, 5, 138, 141);
  g.addColorStop(0, '#a79cc4');
  g.addColorStop(0.5, '#7d7298');
  g.addColorStop(1, '#565069');
  ctx.fillStyle = g;
  ctx.fill(ring, 'evenodd');
  // Las juntas de las piedras, solo dentro del arco.
  ctx.clip(ring, 'evenodd');
  ctx.strokeStyle = 'rgba(18, 11, 32, 0.6)';
  ctx.lineWidth = 3;
  for (const y of [70, 94, 118]) {
    ctx.beginPath();
    ctx.moveTo(18, y);
    ctx.lineTo(142, y);
    ctx.stroke();
  }
  for (const a of [-2.75, -2.2, -0.94, -0.39]) {
    ctx.beginPath();
    ctx.moveTo(80 + Math.cos(a) * 30, 56 + Math.sin(a) * 26);
    ctx.lineTo(80 + Math.cos(a) * 80, 56 + Math.sin(a) * 74);
    ctx.stroke();
  }
  ctx.restore();
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK.line;
  ctx.stroke(outer);
  ctx.lineWidth = 3;
  ctx.stroke(inner);
  // La clave del arco, con su cerradura.
  ctx.beginPath();
  ctx.moveTo(66, 3);
  ctx.lineTo(94, 3);
  ctx.lineTo(89, 27);
  ctx.lineTo(71, 27);
  ctx.closePath();
  outlined(ctx, BRASS.base, 4);
  keyhole(ctx, 80, 11, 3.2);
  ctx.fillStyle = INK.line;
  ctx.fill();
}

// ---------------------------------------------------------------------------
// Lo que comparten

/**
 * La casilla marcada (PU-03): un marco de tiza lila con borde de tinta, esquinas gruesas y el ojo de una cerradura encendido en el
 * centro. Con su borde oscuro se lee sobre el cesped claro y el oscuro, sin brillos.
 */
export function paintDoorMark(ctx: Ctx): void {
  const { width } = DOOR_SIZE.flat;
  const c = width / 2;
  const g = ctx.createRadialGradient(c, c, 6, c, c, 84);
  g.addColorStop(0, 'rgba(183, 140, 255, 0.55)');
  g.addColorStop(1, 'rgba(84, 50, 160, 0.28)');
  roundedSquare(ctx, 16, 18);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineCap = 'round';
  ctx.setLineDash([18, 14]);
  for (const [line, color] of [[11, INK.line], [6, '#d9c6ff']] as const) {
    roundedSquare(ctx, 16, 18);
    ctx.lineWidth = line;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  ctx.setLineDash([]);
  // Las cuatro esquinas, seguidas: lo ultimo que se pierde en pequeno.
  const near = 16;
  const far = width - near;
  const arm = 30;
  for (const [x, y, sx, sy] of [[near, near, 1, 1], [far, near, -1, 1], [near, far, 1, -1], [far, far, -1, -1]] as const) {
    for (const [line, color] of [[17, INK.line], [10, '#f1e8ff']] as const) {
      ctx.beginPath();
      ctx.moveTo(x + sx * arm, y);
      ctx.quadraticCurveTo(x, y, x, y + sy * arm);
      ctx.lineWidth = line;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
  }
  ctx.beginPath();
  ctx.arc(c, c + 6, 36, 0, TAU);
  outlined(ctx, INK.deep, 6, '#d9c6ff');
  keyhole(ctx, c, c - 5, 11);
  ctx.fillStyle = LIGHT.core;
  ctx.fill();
}

/** La luz que cae al suelo delante de una puerta abierta: un charco lila que se apaga hacia fuera. */
export function paintDoorSpill(ctx: Ctx): void {
  const { width, height } = DOOR_SIZE.flat;
  const g = ctx.createRadialGradient(width / 2, height * 0.36, 4, width / 2, height * 0.42, width * 0.48);
  g.addColorStop(0, 'rgba(255, 250, 235, 0.85)');
  g.addColorStop(0.4, 'rgba(214, 186, 255, 0.55)');
  g.addColorStop(1, 'rgba(150, 100, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);
}

/** Una tabla clavada en diagonal, de abajo a la izquierda a arriba a la derecha, con sus clavos (T-094). Centrada en su lienzo. */
export function paintDoorPlank(ctx: Ctx): void {
  const { width, height } = DOOR_SIZE.plank;
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate(-0.46);
  const wood = ctx.createLinearGradient(0, -14, 0, 14);
  wood.addColorStop(0, '#e9b877');
  wood.addColorStop(0.55, '#c98d4b');
  wood.addColorStop(1, '#97602b');
  // Los cantos, serrados a mano: ninguno recto.
  ctx.beginPath();
  ctx.moveTo(-74, -12);
  ctx.lineTo(70, -14);
  ctx.lineTo(75, -3);
  ctx.lineTo(71, 13);
  ctx.lineTo(-71, 14);
  ctx.lineTo(-76, 3);
  ctx.closePath();
  outlined(ctx, wood, 5);
  // La veta y un nudo.
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(94, 54, 18, 0.55)';
  for (const [x0, y0, x1, y1] of [[-60, -4, -12, -6], [12, -5, 56, -4], [-52, 6, 8, 7], [24, 6, 60, 5]] as const) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, y0 - 3, x1, y1);
    ctx.stroke();
  }
  ellipse(ctx, 34, 1, 6, 3.5, 'rgba(94, 54, 18, 0.6)');
  for (const x of [-58, 58]) knob(ctx, x, 0, 6);
  ctx.restore();
}
