/**
 * El plano del Invernadero (T-074, IV-03): donde esta cada sitio (el Laboratorio de Patty, el Taller de Ada, el Refugio y la
 * mesa de investigacion, T-083) y los pintores de Canvas 2D, sin Phaser, de sus muebles. La escena los monta en `greenhousePlan.ts` sobre el refugio de
 * noche, y React coloca encima los rotulos de cada sitio con estas mismas medidas.
 *
 * Todo en coordenadas del mundo, en el diseno de 1600 x 900 (ADR-0007). Cada pieza se pinta en su propia caja (`box`) para
 * que la escena la ponga entre los bustos: detras, la estanteria de Patty, el tablero de Ada y la litera; delante, la mesa,
 * el banco y las cajas. Antes de vencer a Melissa (IV-02) el Taller, el Refugio y la mesa no estan: en su sitio, el almacen.
 */
import { type Ctx, circle, ellipse } from './canvasKit';

/** Los sitios del Invernadero. */
export type GreenhouseSite = 'lab' | 'workshop' | 'refuge' | 'research';

export const GREENHOUSE_SITES: readonly GreenhouseSite[] = ['lab', 'research', 'workshop', 'refuge'];

export interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** Medidas del plano. */
export const GREENHOUSE = {
  /** La caja de cada sitio: la que se toca (React) y a la que se acerca la camara al ir (la escena). */
  spots: {
    lab: { x: 60, y: 430, w: 520, h: 420 },
    workshop: { x: 600, y: 420, w: 470, h: 430 },
    refuge: { x: 1080, y: 440, w: 510, h: 430 },
    /** La mesa de investigacion (T-083): un tablon en la ventana del fondo, entre el Laboratorio y el Taller. */
    research: { x: 460, y: 236, w: 380, h: 172 },
  } satisfies Record<GreenhouseSite, Box>,
  /** Los bustos de quien lleva el Laboratorio y el Taller, detras de su mesa. */
  busts: {
    patty: { x: 268, y: 448, w: 222, h: 250 },
    ada: { x: 846, y: 446, w: 222, h: 250 },
  },
  /** La disparadora del vivero, en su lata sobre la mesa de Patty, y la ballesta sobre el banco de Ada. */
  nursery: { x: 466, y: 560, w: 124, h: 124 },
  /** La disparadora de la mesa de investigacion, en su maceta, bajo la lupa (T-083). */
  researchShooter: { x: 650, y: 256, w: 100, h: 100 },
  crossbow: { x: 650, y: 486, w: 210, h: 210 },
  /** Los tarros de Patty: su izquierda y el color de su luz. */
  jars: [
    { x: 96, color: 0xff6e6e },
    { x: 160, color: 0x78dcff },
    { x: 224, color: 0xffd65a },
  ],
  /** Cuanto se acerca la camara al ir a un sitio, y a que altura de su caja mira (0 arriba, 1 abajo). */
  visit: { zoom: 2.6, lookY: 0.4 },
} as const;

/** Las piezas del plano: cada una con su caja en el mundo y su pintor, que pinta en coordenadas del mundo. */
export interface GreenhousePiece {
  readonly box: Box;
  readonly paint: (ctx: Ctx) => void;
}

/** Rellena y perfila un trazado (en la sintaxis de SVG, como en la maqueta de la galeria). */
function shape(ctx: Ctx, d: string, fill: string | null, stroke: string | null = null, width = 2): void {
  const path = new Path2D(d);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill(path);
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke(path);
  }
}

/** Un rectangulo con las esquinas redondeadas, relleno y perfilado. */
function block(ctx: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string, stroke: string | null = null, width = 2): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

/** Una rueda dentada: `teeth` dientes alrededor de un aro de radio `r`. */
export function gearPath(cx: number, cy: number, r: number, teeth: number): string {
  const points: string[] = [];
  for (let i = 0; i < teeth * 4; i++) {
    const a = (i / (teeth * 4)) * Math.PI * 2;
    const rr = i % 4 < 2 ? r : r * 0.78;
    points.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
  }
  return `M${points.join(' L')} Z`;
}

function gear(ctx: Ctx, cx: number, cy: number, r: number, teeth: number, fill: string, hole = 0): void {
  shape(ctx, gearPath(cx, cy, r, teeth), fill, '#22385a', 2.5);
  if (hole > 0) circle(ctx, cx, cy, hole, '#1b2a40');
}

/** Estanteria de Patty con frascos de colores y un manojo de hierbas colgado. */
function paintShelf(ctx: Ctx): void {
  block(ctx, 84, 552, 250, 12, 3, '#8a5a32', '#3a2210');
  shape(ctx, 'M110 564 L110 590 L130 564 M300 564 L300 590 L280 564', null, '#3a2210', 5);
  shape(ctx, 'M112 552 L112 520 C112 512 132 512 132 520 L132 552 Z', '#6fd1a4', '#1d4a3a');
  shape(ctx, 'M160 552 L166 510 L180 510 L186 552 Z', '#e58bd0', '#5a1d4a');
  circle(ctx, 232, 535, 17, '#ffd36b');
  ctx.strokeStyle = '#7a5310';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#b07d4b';
  ctx.fillRect(226, 508, 12, 12);
  shape(ctx, 'M278 552 L278 524 L300 524 L300 552 Z', '#7aa7e8', '#1d3a5a');
  shape(ctx, 'M470 470 L470 520', null, '#4f7a2a', 3);
  shape(ctx, 'M450 520 C455 560 485 560 490 520 Z', '#78b84a', '#4f7a2a', 3);
}

/** Un tarro de cristal con su tapa de corcho, en una caja de 56 x 90 (la luz de color la pone la escena detras). */
export function paintJar(ctx: Ctx): void {
  shape(ctx, 'M4 20 C4 6 52 6 52 20 L54 74 C54 86 2 86 2 74 Z', 'rgba(190,225,245,0.22)', 'rgba(225,242,255,0.7)', 2.5);
  block(ctx, 12, 0, 32, 14, 4, '#b07d4b', '#6b4320');
  shape(ctx, 'M12 28 L12 66', null, 'rgba(255,255,255,0.5)', 3);
}

/** La mesa de Patty, con la lata del vivero (la disparadora va detras de la lata). */
function paintLabTable(ctx: Ctx): void {
  block(ctx, 490, 650, 76, 34, 5, '#9aa6b5', '#4b5563', 2.5);
  block(ctx, 70, 682, 500, 22, 5, '#a8743f', '#3a2210', 3);
  block(ctx, 86, 704, 468, 36, 0, '#7a4e28', '#3a2210', 3);
  block(ctx, 104, 740, 22, 100, 0, '#6b4320', '#3a2210');
  block(ctx, 514, 740, 22, 100, 0, '#6b4320', '#3a2210');
}

/** El tablero de herramientas de Ada: vaquero con costuras, remaches de laton, llaves, un martillo y engranajes. */
function paintPegboard(ctx: Ctx): void {
  block(ctx, 630, 438, 380, 206, 10, '#3f5f8c', '#18263c', 5);
  ctx.save();
  ctx.setLineDash([7, 5]);
  block(ctx, 642, 450, 356, 182, 6, 'rgba(0,0,0,0)', 'rgba(219,231,246,0.55)');
  ctx.restore();
  for (let i = 0; i < 4; i++) {
    circle(ctx, i % 2 ? 994 : 646, i < 2 ? 454 : 628, 6, '#e0b85a');
    ctx.strokeStyle = '#7a5a1a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  shape(ctx, 'M672 474 L672 560 M660 474 L684 474 L684 490 L660 490 Z', null, '#9aa6b5', 9);
  shape(ctx, 'M720 470 L720 580', null, '#8a5a32', 9);
  block(ctx, 702, 462, 36, 22, 4, '#9aa6b5', '#4b5563');
  gear(ctx, 786, 506, 26, 9, '#8eaed8', 8);
  gear(ctx, 830, 560, 18, 7, '#b8d2f2', 5);
  for (const [r, color, width] of [
    [22, '#d9b98a', 6],
    [12, '#c99a5e', 5],
  ] as const) {
    ctx.beginPath();
    ctx.arc(790, 590, r, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

/** El banco de Ada, con su tornillo y engranajes por el suelo (la ballesta va detras del tablero del banco). */
function paintBench(ctx: Ctx): void {
  block(ctx, 604, 664, 36, 26, 4, '#7c8694', '#3b4350', 2.5);
  block(ctx, 608, 688, 460, 26, 5, '#6b4320', '#2a190d', 3);
  block(ctx, 622, 714, 432, 30, 0, '#4f3018', '#2a190d', 3);
  ctx.fillStyle = '#3f2512';
  ctx.fillRect(640, 744, 22, 100);
  ctx.fillRect(1020, 744, 22, 100);
  ctx.fillRect(640, 800, 400, 12);
  gear(ctx, 720, 786, 16, 7, '#8eaed8');
  gear(ctx, 752, 790, 12, 6, '#b8d2f2');
  gear(ctx, 960, 784, 18, 8, '#8eaed8');
}

/**
 * El rincon del Refugio, preparado para los supervivientes que manda Ada: el tendedero con ropa tendida y la litera hecha,
 * aun sin nadie (llegan con T-075).
 */
function paintRefugeCorner(ctx: Ctx): void {
  shape(ctx, 'M1100 474 Q1250 500 1392 478', null, '#d9c7a0', 2.5);
  shape(ctx, 'M1150 484 L1190 488 L1186 526 L1154 522 Z', '#c8553d', '#5a2010');
  shape(ctx, 'M1220 492 L1262 492 L1266 516 L1216 516 Z', '#e0a43a', '#6b4a10');
  shape(ctx, 'M1300 490 L1336 488 L1340 534 L1318 526 L1302 534 Z', '#5a7bbf', '#1d3a6b');
  block(ctx, 1396, 470, 14, 370, 4, '#6b4320');
  block(ctx, 1562, 470, 14, 370, 4, '#6b4320');
  for (const y of [572, 742]) {
    block(ctx, 1400, y, 172, 22, 6, '#ece0c6', '#6b5a3a');
    block(ctx, 1520, y - 16, 44, 20, 8, '#fff6dc', '#6b5a3a');
  }
  // Mantas dobladas a los pies de cada cama.
  ['#7a9f4a', '#9b5fa8'].forEach((color, i) => block(ctx, 1408, 560 + i * 170, 70, 14, 4, color, '#2f2a1a'));
  ['#c8553d', '#e0a43a', '#4f8a5b', '#9b5fa8'].forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(1404 + i * 42, 764, 40, 8);
  });
  shape(ctx, 'M1396 520 L1576 520', null, '#6b4320', 8);
  shape(ctx, 'M1396 690 L1576 690', null, '#6b4320', 8);
}

/** Delante del Refugio: cajas con lo que va llegando y un saco, junto a la litera. */
function paintRefugeSupplies(ctx: Ctx): void {
  block(ctx, 1130, 700, 120, 100, 6, '#8a5a32', '#3a2210', 3);
  shape(ctx, 'M1130 750 L1250 750 M1190 700 L1190 800', null, '#3a2210', 3);
  block(ctx, 1150, 624, 86, 76, 6, '#a8743f', '#3a2210', 3);
  ellipse(ctx, 1312, 772, 52, 34, '#c9b48a');
  ctx.strokeStyle = '#6b5a3a';
  ctx.lineWidth = 3;
  ctx.stroke();
}

/**
 * La mesa de investigacion de Patty y Ada (T-083): un tablon en la ventana sobre dos escuadras, con un plano de Ada
 * clavado detras, un cuaderno de Patty abierto, una gradilla de tubos de ensayo, una lupa en su pie que mira la disparadora
 * y una llave y un destornillador. La disparadora la pone la escena, detras de su maceta (`paintResearchPot`).
 */
function paintResearchDesk(ctx: Ctx): void {
  // El plano de Ada, clavado al marco de la ventana: lineas de tiza y una rueda, nada de la planta nueva.
  ctx.save();
  ctx.translate(530, 300);
  ctx.rotate(-0.06);
  block(ctx, -44, -40, 88, 70, 3, '#2f5f9a', '#16324f', 3);
  shape(ctx, 'M-34 -28 L22 -28 M-34 -18 L6 -18 M-34 18 L30 18', null, 'rgba(232,242,255,0.75)', 2);
  shape(ctx, gearPath(20, 0, 12, 8), null, 'rgba(232,242,255,0.8)', 2);
  shape(ctx, 'M-30 8 C-20 -10 -6 -10 2 4', null, 'rgba(232,242,255,0.6)', 2);
  circle(ctx, 0, -36, 4, '#e0b85a');
  ctx.restore();
  // Escuadras y tablon.
  shape(ctx, 'M508 388 L508 430 L548 388 Z', '#6b4320', '#3a2210', 3);
  shape(ctx, 'M792 388 L792 430 L752 388 Z', '#6b4320', '#3a2210', 3);
  block(ctx, 472, 370, 356, 20, 5, '#a8743f', '#3a2210', 3);
  shape(ctx, 'M480 376 L820 376', null, 'rgba(255,230,190,0.35)', 2);
  // El cuaderno de Patty, abierto sobre el tablon, con sus notas.
  shape(ctx, 'M486 369 L498 347 L536 345 L532 369 Z', '#f4ecd4', '#6b5a3a', 2);
  shape(ctx, 'M532 369 L536 345 L574 347 L586 369 Z', '#fffaf0', '#6b5a3a', 2);
  shape(ctx, 'M500 354 L528 353 M497 360 L526 359 M541 353 L568 354 M542 359 L573 360', null, '#7a8aa8', 1.5);
  shape(ctx, 'M548 364 C552 357 560 357 563 364', null, '#4f8a5b', 2);
  // La gradilla con tres tubos de ensayo, de los colores de los tarros de Patty.
  ['#ff6e6e', '#78dcff', '#ffd65a'].forEach((color, i) => {
    const x = 606 + i * 14;
    block(ctx, x, 312, 10, 50, 5, 'rgba(190,225,245,0.3)', 'rgba(225,242,255,0.8)', 1.5);
    block(ctx, x + 1.5, 338, 7, 22, 3.5, color);
  });
  block(ctx, 600, 348, 50, 8, 2, '#8a5a32', '#3a2210', 2);
  block(ctx, 600, 360, 50, 10, 2, '#8a5a32', '#3a2210', 2);
  // La llave y el destornillador de Ada, en la punta del tablon.
  shape(ctx, 'M786 366 L816 356', null, '#9aa6b5', 6);
  circle(ctx, 820, 354, 7, '#9aa6b5');
  circle(ctx, 822, 352, 3, '#a8743f');
  shape(ctx, 'M772 368 L792 361', null, '#4b5563', 3);
  shape(ctx, 'M792 361 L806 356', null, '#c8553d', 6);
  // La lupa en su pie, mirando la disparadora.
  ellipse(ctx, 778, 367, 16, 5, '#6b4320');
  shape(ctx, 'M778 366 L772 318 L760 306', null, '#5b4a2a', 4);
  circle(ctx, 748, 300, 19, 'rgba(200,232,250,0.32)');
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 5;
  ctx.stroke();
  shape(ctx, 'M738 292 C741 287 746 285 751 285', null, 'rgba(255,255,255,0.7)', 2.5);
}

/** La maceta de barro de la disparadora de la mesa de investigacion (delante de su foto). */
function paintResearchPot(ctx: Ctx): void {
  shape(ctx, 'M678 334 L722 334 L716 370 L684 370 Z', '#b8643a', '#4a2010', 2.5);
  block(ctx, 672, 326, 56, 12, 4, '#c9764a', '#4a2010', 2.5);
}

/** Antes de Melissa, donde iran el Taller y el Refugio: cajas, sacos y macetas. */
function paintStorage(ctx: Ctx): void {
  block(ctx, 700, 640, 120, 100, 6, '#8a5a32', '#3a2210', 3);
  shape(ctx, 'M700 690 L820 690 M760 640 L760 740', null, '#3a2210', 3);
  block(ctx, 830, 670, 90, 70, 6, '#a8743f', '#3a2210', 3);
  block(ctx, 724, 560, 84, 80, 6, '#a8743f', '#3a2210', 3);
  for (const [x, y, rx, ry, color] of [
    [1010, 740, 60, 40, '#c9b48a'],
    [1090, 748, 54, 34, '#bba57a'],
  ] as const) {
    ellipse(ctx, x, y, rx, ry, color);
    ctx.strokeStyle = '#6b5a3a';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  [1240, 1380, 1500].forEach((x, i) => {
    shape(ctx, `M${x - 36} 700 L${x + 36} 700 L${x + 28} 770 L${x - 28} 770 Z`, '#b8643a', '#4a2010', 3);
    shape(ctx, `M${x} 700 C${x} 650 ${x - 6} 630 ${x - 4} ${600 - i * 20}`, null, '#3f7d2a', 5);
    shape(ctx, `M${x - 2} 650 C${x - 40} 640 ${x - 46} 610 ${x - 40} 600 C${x - 14} 606 ${x - 4} 626 ${x - 2} 650 Z`, '#74cc48', '#1f4d16');
    shape(ctx, `M${x} 630 C${x + 36} 620 ${x + 44} 590 ${x + 38} 580 C${x + 12} 586 ${x + 2} 606 ${x} 630 Z`, '#9be564', '#1f4d16');
  });
}

/** Las piezas del plano y su caja (con algo de margen para los perfiles). */
export const GREENHOUSE_PIECES = {
  shelf: { box: { x: 80, y: 466, w: 416, h: 128 }, paint: paintShelf },
  labTable: { box: { x: 66, y: 646, w: 508, h: 198 }, paint: paintLabTable },
  pegboard: { box: { x: 624, y: 432, w: 392, h: 218 }, paint: paintPegboard },
  bench: { box: { x: 600, y: 660, w: 472, h: 186 }, paint: paintBench },
  refugeCorner: { box: { x: 1094, y: 464, w: 488, h: 382 }, paint: paintRefugeCorner },
  refugeSupplies: { box: { x: 1124, y: 618, w: 244, h: 190 }, paint: paintRefugeSupplies },
  storage: { box: { x: 694, y: 520, w: 852, h: 256 }, paint: paintStorage },
  researchDesk: { box: { x: 466, y: 252, w: 368, h: 184 }, paint: paintResearchDesk },
  researchPot: { box: { x: 668, y: 322, w: 64, h: 52 }, paint: paintResearchPot },
} satisfies Record<string, GreenhousePiece>;

export type GreenhousePieceId = keyof typeof GREENHOUSE_PIECES;

/** Lo que se ve del plano: antes de vencer a Melissa (IV-02), solo el Laboratorio y el almacen; despues, tambien la mesa (T-083). */
export function greenhouseSites(workshopOpen: boolean): readonly GreenhouseSite[] {
  return workshopOpen ? GREENHOUSE_SITES : ['lab'];
}

/**
 * Adonde mira la camara al ir a `site` (en el mundo): el centro de su caja, algo por encima de la mitad, sin salirse de
 * `bounds` (lo pintado del mundo) con un encuadre de `width` x `height` unidades de diseno.
 */
export function visitFocus(site: GreenhouseSite, width: number, height: number, bounds: Box): { x: number; y: number } {
  const spot = GREENHOUSE.spots[site];
  const inside = (value: number, min: number, max: number) => (min > max ? (min + max) / 2 : Math.min(max, Math.max(min, value)));
  return {
    x: inside(spot.x + spot.w / 2, bounds.x + width / 2, bounds.x + bounds.w - width / 2),
    y: inside(spot.y + spot.h * GREENHOUSE.visit.lookY, bounds.y + height / 2, bounds.y + bounds.h - height / 2),
  };
}
