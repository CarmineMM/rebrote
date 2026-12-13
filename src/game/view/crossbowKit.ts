/**
 * Piezas comunes de la ballesta (T-064): medidas, paleta de madera, cuerda y latón, y lo que comparten las tres propuestas.
 *
 * Sin Phaser. Lo comun es la parte de arriba: la cureña (la viga por la que corre el virote), el arco con sus puntas de
 * latón, la cuerda que se tensa, la nuez, el virote y piezas sueltas (tablas, clavos, muelles, ataduras de cuerda). Cada
 * propuesta (`crossbowDesigns.ts`) pone debajo su montura y su mecanismo. Medidas en pixeles de diseño, 160 por casilla.
 * Los colores son los de Ada (`characters/adaKit.ts`): lo suyo es de latón, madera y cuerda, sin nada electronico.
 */
import { type Ctx, circle, ellipse } from './canvasKit';
import { BRASS, BRASS_LINE } from './characters/adaKit';
import { roundRectPath } from './characters/kit';
import { curveTube, fillStroke } from './shooters/kit';

export { BRASS, BRASS_LINE, circle, curveTube, ellipse, fillStroke, roundRectPath };
export type { Ctx };

/**
 * Textura de la ballesta: 168 de ancho (1,05 casillas, como el muro) y 180 de alto (como la disparadora), con los pies en
 * el suelo. `muzzleX`, `muzzleY`: punta del virote cargado; de ahi sale el que vuela.
 */
export const CROSSBOW_SIZE = { width: 168, height: 180, footX: 84, footY: 174, muzzleX: 154, muzzleY: 89 } as const;

/** Tres tonos (luz, medio y sombra) y su contorno. */
export interface Tone {
  readonly fill: readonly [string, string, string];
  readonly line: string;
}

/** Paleta de la ballesta: maderas, latón y cuerda de Ada, y el coral y el vaquero de su peto. */
export const CROSSBOW_COLORS = {
  /** Tablas: las patas, las varas, la caja. */
  wood: { fill: ['#f8dcaa', '#d39a5a', '#93592a'], line: '#4a2a10' },
  /** La cureña, algo mas tostada para que el virote claro se lea encima. */
  stock: { fill: ['#f0bf86', '#b8763a', '#74421a'], line: '#3e220a' },
  /** Madera oscura y dura: el arco y la culata. */
  darkWood: { fill: ['#eab47c', '#a86a34', '#663a16'], line: '#3a1e08' },
  /** Madera clara: el asta del virote. */
  paleWood: { fill: ['#fffaf0', '#f6deb2', '#c89c5c'], line: '#4a2a10' },
  brass: { fill: BRASS, line: BRASS_LINE },
  /** Cuerda de las ataduras: la de la sudadera de Ada (`ada.ts`). */
  rope: { fill: ['#fff0c8', '#e2c48a', '#a8844a'], line: '#6a4a1a' },
  /** Plumas del virote: el coral del parche del peto de Ada. */
  fletch: { fill: ['#ffc2b2', '#ee7a62', '#b03e28'], line: '#6a1e10' },
  /** Pintura azul vaquero, el del peto de Ada: el banderin y la caja. */
  denim: { fill: ['#a8cbf6', '#5a8ad0', '#2a4f8a'], line: '#1a2f55' },
  /** Cuerda del arco: clara y con contorno, para que se lea tensa sobre el cesped. */
  string: { core: '#fffaf0', line: '#4a2a10' },
  /** Vetas de la madera. */
  grain: 'rgba(90, 50, 16, 0.32)',
  shine: 'rgba(255, 255, 255, 0.4)',
} as const;

/** Linea por la que corre el virote (`y`, su eje) y la cureña: arriba, abajo, cola y frente. */
export const RAIL = { y: CROSSBOW_SIZE.muzzleY, top: 92, bottom: 112, backX: 30, frontX: 148 } as const;

/** Nuez: ahi se engancha la cuerda tensada y apoya la cola del virote cargado. */
export const LATCH = { x: 78 } as const;

/** Virote: de la cola a la punta, grosor del asta y largo de la punta de latón. */
export const BOLT = { length: CROSSBOW_SIZE.muzzleX - LATCH.x, shaft: 6, head: 17 } as const;

/** Arco: centro (donde se ata a la cureña), lo que sube cada brazo, punta en reposo y cuanto se doblan al tensar. */
export const PROD = { x: 140, y: 101, reach: 54, tipX: 125, bend: 10, lift: 4 } as const;

export interface Point {
  x: number;
  y: number;
}

/** Donde cae cada pieza que se mueve con la cuerda tensada `draw` (0 suelta, 1 tensa del todo). */
export interface CrossbowRig {
  draw: number;
  /** Puntas del arco. */
  top: Point;
  bottom: Point;
  /** Donde la cuerda tira del virote: va de las puntas (suelta) a la nuez (tensa). */
  apex: Point;
}

export function crossbowRig(draw: number): CrossbowRig {
  const d = Math.min(1, Math.max(0, draw));
  const tipX = PROD.tipX - PROD.bend * d;
  // Suelta, la cuerda queda recta entre las puntas, un pelo por detras.
  const apexX = tipX - 2 + (LATCH.x - (tipX - 2)) * d;
  return {
    draw: d,
    top: { x: tipX, y: PROD.y - PROD.reach + PROD.lift * d },
    bottom: { x: tipX, y: PROD.y + PROD.reach - PROD.lift * d },
    apex: { x: apexX, y: RAIL.y + 1 },
  };
}

// --- Rellenos

/** Degradado lineal de un lado a otro de una pieza (de `a`, la luz, a `b`, la sombra). */
export function sideFill(ctx: Ctx, a: Point, b: Point, tone: Tone): CanvasGradient {
  const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
  g.addColorStop(0, tone.fill[0]);
  g.addColorStop(0.45, tone.fill[1]);
  g.addColorStop(1, tone.fill[2]);
  return g;
}

/** Degradado radial con la luz arriba a la izquierda. */
export function litFill(ctx: Ctx, x: number, y: number, r: number, tone: Tone): CanvasGradient {
  const g = ctx.createRadialGradient(x - r * 0.42, y - r * 0.5, r * 0.08, x, y, r * 1.1);
  g.addColorStop(0, tone.fill[0]);
  g.addColorStop(0.5, tone.fill[1]);
  g.addColorStop(1, tone.fill[2]);
  return g;
}

function strokeLine(ctx: Ctx, points: readonly Point[], color: string, width: number): void {
  ctx.beginPath();
  points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

// --- Piezas sueltas

/** Clavo: cabeza oscura con un brillo. */
export function paintNail(ctx: Ctx, x: number, y: number, r = 2.2): void {
  circle(ctx, x, y, r, '#5a4030');
  circle(ctx, x - r * 0.35, y - r * 0.35, r * 0.4, 'rgba(255, 240, 220, 0.8)');
}

/** Remache o tornillo de latón. */
export function paintRivet(ctx: Ctx, x: number, y: number, r = 3): void {
  circle(ctx, x, y, r, litFill(ctx, x, y, r, CROSSBOW_COLORS.brass));
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = BRASS_LINE;
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

/**
 * Tabla de `from` a `to`, de `width` de ancho, con las puntas redondas, la luz en el canto de arriba, dos vetas y un clavo
 * en cada punta si `nails`.
 */
export function paintPlank(ctx: Ctx, from: Point, to: Point, width: number, tone: Tone = CROSSBOW_COLORS.wood, nails = true): void {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  ctx.save();
  ctx.translate(from.x, from.y);
  ctx.rotate(Math.atan2(to.y - from.y, to.x - from.x));
  roundRectPath(ctx, 0, -width / 2, length, width, Math.min(5, width / 2));
  fillStroke(ctx, sideFill(ctx, { x: 0, y: -width / 2 }, { x: 0, y: width / 2 }, tone), tone.line, 2.4);
  for (const [k, from0, to0] of [
    [-0.18, 0.12, 0.62],
    [0.2, 0.4, 0.9],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(length * from0, width * k);
    ctx.quadraticCurveTo(length * (from0 + to0) * 0.5, width * (k + 0.12), length * to0, width * k);
    ctx.strokeStyle = CROSSBOW_COLORS.grain;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(4, -width / 2 + 2.2);
  ctx.lineTo(length - 4, -width / 2 + 2.2);
  ctx.strokeStyle = CROSSBOW_COLORS.shine;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.stroke();
  if (nails) {
    paintNail(ctx, 6, 0, Math.min(2.2, width * 0.2));
    paintNail(ctx, length - 6, 0, Math.min(2.2, width * 0.2));
  }
  ctx.restore();
}

/** Atadura de cuerda: una banda de `w` x `h` centrada en (`x`, `y`), girada `angle`, con las vueltas en diagonal. */
export function paintLashing(ctx: Ctx, x: number, y: number, w: number, h: number, angle = 0): void {
  const tone = CROSSBOW_COLORS.rope;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  roundRectPath(ctx, -w / 2, -h / 2, w, h, Math.min(3, w / 2));
  fillStroke(ctx, sideFill(ctx, { x: 0, y: -h / 2 }, { x: 0, y: h / 2 }, tone), tone.line, 1.8);
  ctx.save();
  roundRectPath(ctx, -w / 2, -h / 2, w, h, Math.min(3, w / 2));
  ctx.clip();
  ctx.strokeStyle = 'rgba(106, 74, 26, 0.7)';
  ctx.lineWidth = 1.2;
  // Cada vuelta, recortada a la banda a mano: lo que sobra no debe contar como pintado fuera de la textura.
  const slant = h * 0.5;
  for (let k = -w / 2 - slant; k < w / 2; k += 3.4) {
    const t0 = Math.max(0, (-w / 2 - k) / slant);
    const t1 = Math.min(1, (w / 2 - k) / slant);
    if (t1 <= t0) continue;
    ctx.beginPath();
    ctx.moveTo(k + slant * t0, -h / 2 + h * t0);
    ctx.lineTo(k + slant * t1, -h / 2 + h * t1);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

/**
 * Muelle de latón a lo largo de x, de `x0` a `x1`, con `turns` vueltas de radio `r` alrededor de `y`. Las vueltas de detras
 * van en sombra y las de delante con luz: apretado tiene las vueltas juntas y estirado, separadas.
 */
export function paintCoil(ctx: Ctx, x0: number, x1: number, y: number, r: number, turns: number, wire = 2.6): void {
  const steps = Math.max(24, Math.round(turns * 20));
  const lean = r * 0.42;
  const at = (i: number) => {
    const t = i / steps;
    const a = t * turns * Math.PI * 2;
    return { x: x0 + (x1 - x0) * t + lean * Math.sin(a), y: y - r * Math.cos(a), front: Math.sin(a) > 0 };
  };
  // Detras, en sombra.
  for (const front of [false, true]) {
    let run: Point[] = [];
    const flush = () => {
      if (run.length > 1) {
        strokeLine(ctx, run, BRASS_LINE, wire + 2.2);
        strokeLine(ctx, run, front ? BRASS[1] : BRASS[2], wire);
        if (front) strokeLine(ctx, run, 'rgba(255, 248, 210, 0.75)', wire * 0.35);
      }
      run = [];
    };
    for (let i = 0; i <= steps; i++) {
      const p = at(i);
      if (p.front === front) run.push(p);
      else {
        if (run.length) run.push(p);
        flush();
      }
    }
    flush();
  }
}

// --- La parte de arriba: arco, cureña, cuerda y virote

/** Un brazo del arco, del centro a su punta, curvado hacia delante y afilado; con su puntera de latón. */
function paintLimb(ctx: Ctx, tip: Point): void {
  const tone = CROSSBOW_COLORS.darkWood;
  const up = tip.y < PROD.y ? -1 : 1;
  const from = { x: PROD.x, y: PROD.y };
  const via = { x: PROD.x + 6, y: PROD.y + up * PROD.reach * 0.62 };
  curveTube(ctx, from, via, tip, 20, 10, true);
  fillStroke(ctx, sideFill(ctx, { x: PROD.x - 14, y: PROD.y }, { x: PROD.x + 12, y: PROD.y }, tone), tone.line, 3);
  // Brillo por el lomo.
  ctx.beginPath();
  ctx.moveTo(from.x - 2, from.y + up * 8);
  ctx.quadraticCurveTo(via.x - 4, via.y, tip.x + 2, tip.y - up * 6);
  ctx.strokeStyle = 'rgba(255, 236, 200, 0.55)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.stroke();
  // Puntera de latón donde se ata la cuerda.
  circle(ctx, tip.x, tip.y, 6.6, litFill(ctx, tip.x, tip.y, 6.6, CROSSBOW_COLORS.brass));
  ctx.beginPath();
  ctx.arc(tip.x, tip.y, 6.6, 0, Math.PI * 2);
  ctx.strokeStyle = BRASS_LINE;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  circle(ctx, tip.x - 2, tip.y - 2.2, 1.9, 'rgba(255, 255, 255, 0.85)');
}

/** Los dos brazos del arco (van detras de la cureña, que tapa su centro). */
export function paintProd(ctx: Ctx, rig: CrossbowRig): void {
  paintLimb(ctx, rig.top);
  paintLimb(ctx, rig.bottom);
}

/**
 * Cureña: la viga de la ballesta, con la cola redonda, la canal del virote, la nuez de latón, el gatillo y el frente atado
 * al arco con cuerda. `backX` deja que una propuesta la alargue por detras.
 */
export function paintTiller(ctx: Ctx, backX: number = RAIL.backX): void {
  const tone = CROSSBOW_COLORS.stock;
  const { top, bottom, frontX } = RAIL;
  // Gatillo: una palanquita de latón bajo la nuez.
  ctx.beginPath();
  ctx.moveTo(LATCH.x - 4, bottom - 2);
  ctx.quadraticCurveTo(LATCH.x - 7, bottom + 10, LATCH.x - 14, bottom + 13);
  ctx.strokeStyle = BRASS_LINE;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = BRASS[1];
  ctx.lineWidth = 3;
  ctx.stroke();

  roundRectPath(ctx, backX, top, frontX - backX, bottom - top, 7);
  fillStroke(ctx, sideFill(ctx, { x: 0, y: top }, { x: 0, y: bottom }, tone), tone.line, 3);
  // Canal del virote y una veta.
  ctx.beginPath();
  ctx.moveTo(LATCH.x + 6, top + 3);
  ctx.lineTo(frontX - 8, top + 3);
  ctx.strokeStyle = 'rgba(74, 42, 16, 0.45)';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(backX + 10, bottom - 4);
  ctx.quadraticCurveTo((backX + LATCH.x) / 2, bottom - 6, LATCH.x + 20, bottom - 4);
  ctx.strokeStyle = CROSSBOW_COLORS.grain;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(backX + 6, top + 3);
  ctx.lineTo(LATCH.x - 9, top + 3);
  ctx.strokeStyle = 'rgba(255, 240, 210, 0.55)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // Dos flejes de latón que abrazan la cureña.
  for (const x of [backX + 16, LATCH.x + 22]) {
    roundRectPath(ctx, x - 3, top - 1, 6, bottom - top + 2, 2);
    fillStroke(ctx, litFill(ctx, x - 1, top + 3, 8, CROSSBOW_COLORS.brass), BRASS_LINE, 1.6);
  }

  // Frente: el arco atado con cuerda y una caperuza de latón.
  roundRectPath(ctx, frontX - 6, top - 1, 9, bottom - top + 2, 3);
  fillStroke(ctx, litFill(ctx, frontX - 2, top + 4, 8, CROSSBOW_COLORS.brass), BRASS_LINE, 2);
  paintLashing(ctx, PROD.x - 1, (top + bottom) / 2 + 1, 15, bottom - top + 12);

  // Nuez: una rueda de latón con su muesca.
  const nut = { x: LATCH.x - 3, y: top + 3 };
  circle(ctx, nut.x, nut.y, 5.4, litFill(ctx, nut.x, nut.y, 5.4, CROSSBOW_COLORS.brass));
  ctx.beginPath();
  ctx.arc(nut.x, nut.y, 5.4, 0, Math.PI * 2);
  ctx.strokeStyle = BRASS_LINE;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  circle(ctx, nut.x + 0.6, nut.y + 0.4, 1.6, BRASS_LINE);
}

/**
 * Virote con la cola en `nockX` y su eje a la altura `y`: asta de madera clara, punta de latón en hoja, una atadura detras
 * de la punta y dos plumas coral con una raya clara. Nada que ver con la semilla redonda y verde de las disparadoras.
 */
export function paintBoltBody(ctx: Ctx, nockX: number, y: number): void {
  const { length, shaft, head } = BOLT;
  const tipX = nockX + length;
  const fletch = CROSSBOW_COLORS.fletch;
  // Plumas, arriba y abajo.
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(nockX + 3, y + side * 2);
    ctx.lineTo(nockX + 24, y + side * 2);
    ctx.quadraticCurveTo(nockX + 13, y + side * 5, nockX + 5, y + side * 11.5);
    ctx.quadraticCurveTo(nockX + 1.5, y + side * 8, nockX + 3, y + side * 2);
    ctx.closePath();
    fillStroke(ctx, sideFill(ctx, { x: nockX, y: y + side * 11 }, { x: nockX + 22, y }, fletch), fletch.line, 1.8);
    ctx.beginPath();
    ctx.moveTo(nockX + 8, y + side * 3.6);
    ctx.lineTo(nockX + 6, y + side * 8.4);
    ctx.strokeStyle = 'rgba(255, 246, 230, 0.9)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  // Asta.
  const wood = CROSSBOW_COLORS.paleWood;
  roundRectPath(ctx, nockX, y - shaft / 2, length - head + 3, shaft, shaft / 2);
  fillStroke(ctx, sideFill(ctx, { x: 0, y: y - shaft / 2 }, { x: 0, y: y + shaft / 2 }, wood), wood.line, 1.8);
  // Culo del virote, de latón, con su muesca.
  roundRectPath(ctx, nockX - 2, y - shaft / 2 - 0.6, 5, shaft + 1.2, 1.6);
  fillStroke(ctx, BRASS[1], BRASS_LINE, 1.2);
  // Punta de latón en forma de hoja, con su atadura detras.
  const baseX = tipX - head;
  ctx.beginPath();
  ctx.moveTo(baseX, y - 2.4);
  ctx.quadraticCurveTo(baseX + head * 0.3, y - 7.4, baseX + head * 0.55, y - 6);
  ctx.quadraticCurveTo(baseX + head * 0.85, y - 3.4, tipX, y);
  ctx.quadraticCurveTo(baseX + head * 0.85, y + 3.4, baseX + head * 0.55, y + 6);
  ctx.quadraticCurveTo(baseX + head * 0.3, y + 7.4, baseX, y + 2.4);
  ctx.closePath();
  fillStroke(ctx, sideFill(ctx, { x: baseX, y: y - 6 }, { x: baseX + 4, y: y + 6 }, CROSSBOW_COLORS.brass), BRASS_LINE, 1.6);
  ctx.beginPath();
  ctx.moveTo(baseX + 3, y - 1.4);
  ctx.quadraticCurveTo(baseX + head * 0.5, y - 3.8, tipX - 3, y - 0.6);
  ctx.strokeStyle = 'rgba(255, 255, 240, 0.85)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  paintLashing(ctx, baseX - 2.5, y, 4.5, shaft + 2.4);
}

/** Cuerda del arco: de punta a punta pasando por donde tira (`apex`). Clara con contorno oscuro. */
export function paintString(ctx: Ctx, rig: CrossbowRig): void {
  const points = [rig.top, rig.apex, rig.bottom];
  strokeLine(ctx, points, CROSSBOW_COLORS.string.line, 5);
  strokeLine(ctx, points, CROSSBOW_COLORS.string.core, 2.4);
}

/** Taco de latón que corre por la canal con la cuerda: de aqui tiran el muelle, la manivela o la palanca. */
export function paintSlider(ctx: Ctx, rig: CrossbowRig): void {
  const { x } = rig.apex;
  roundRectPath(ctx, x - 8, RAIL.top - 4, 10, 8, 3);
  fillStroke(ctx, litFill(ctx, x - 4, RAIL.top - 1, 7, CROSSBOW_COLORS.brass), BRASS_LINE, 1.8);
}

/** Banderin de Ada: un palito con un triangulo azul vaquero y un engranaje coral, ondeando hacia atras. */
export function paintPennant(ctx: Ctx, foot: Point, height: number): void {
  const top = { x: foot.x - 2, y: foot.y - height };
  strokeLine(ctx, [foot, top], CROSSBOW_COLORS.darkWood.line, 4.2);
  strokeLine(ctx, [foot, top], CROSSBOW_COLORS.wood.fill[1], 2);
  const denim = CROSSBOW_COLORS.denim;
  ctx.beginPath();
  ctx.moveTo(top.x, top.y + 1);
  ctx.quadraticCurveTo(top.x - 10, top.y + 2, top.x - 22, top.y + 7);
  ctx.quadraticCurveTo(top.x - 12, top.y + 10, top.x, top.y + 15);
  ctx.closePath();
  fillStroke(ctx, sideFill(ctx, { x: top.x - 20, y: top.y }, { x: top.x, y: top.y + 16 }, denim), denim.line, 1.8);
  circle(ctx, top.x - 8, top.y + 8, 2.6, CROSSBOW_COLORS.fletch.fill[1]);
  circle(ctx, top.x, top.y, 2.4, litFill(ctx, top.x, top.y, 2.4, CROSSBOW_COLORS.brass));
}

/** Lapiz amarillo con su goma, como los de los moños de Ada: metido en una atadura. */
export function paintTuckedPencil(ctx: Ctx, from: Point, to: Point): void {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  ctx.save();
  ctx.translate(from.x, from.y);
  ctx.rotate(Math.atan2(to.y - from.y, to.x - from.x));
  // Mina y madera afilada en `from`, goma en `to`.
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(9, -3.2);
  ctx.lineTo(9, 3.2);
  ctx.closePath();
  fillStroke(ctx, '#f4d9a8', '#5a3a14', 1.2);
  ellipse(ctx, 1.6, 0, 1.8, 1, '#3a2a20');
  roundRectPath(ctx, 9, -3.2, length - 15, 6.4, 1.2);
  fillStroke(ctx, sideFill(ctx, { x: 0, y: -3 }, { x: 0, y: 3 }, { fill: ['#fff3a0', '#f2c832', '#b88a10'], line: '#5a3c08' }), '#5a3c08', 1.2);
  roundRectPath(ctx, length - 7, -3.4, 3, 6.8, 0.6);
  fillStroke(ctx, BRASS[1], BRASS_LINE, 1);
  roundRectPath(ctx, length - 4.5, -3.2, 4.5, 6.4, 2.2);
  fillStroke(ctx, '#ff9fb0', '#8a2a3a', 1);
  ctx.restore();
}
