/**
 * Lo que pinta la galeria de artilugios para los ingenios de Ada (T-081, IG-09): las dos propuestas de la rueda dentada y las
 * dos de los abrojos, con los pintores del juego (`deviceArt.ts`), cada una en su vitrina y en un carril del tablero.
 *
 * Solo con `npm run dev`, en `/proposals/artilugios.html`. Canvas 2D sin Phaser; el gusano y la disparadora son los de la
 * galeria de la ballesta (`gadgetLabStage.ts`). Los numeros son una copia para enseñar: los de verdad van en balance.
 */
import { CALTROPS, GEAR_WHEEL } from '../game/config/balance';
import {
  CALTROP_SIZE,
  CALTROP_DESIGNS,
  GEAR_WHEEL_SIZE,
  WHEEL_DESIGNS,
  paintCaltrop,
  paintGearWheel,
  type CaltropDesign,
  type WheelDesign,
} from '../game/view/deviceArt';
import { SHOOTER } from '../game/view/shooterShape';
import { drawDamage, drawWorm, groundShadow, type LabArt } from './gadgetLabStage';

type Ctx = CanvasRenderingContext2D;

/** Pixeles de diseño por casilla, como en el juego, y resolucion a la que se pintan las imagenes. */
const UNITS = 160;
const RES = 3;

/** Lo que dura una vuelta de la vitrina, en segundos. */
export const DEVICE_LOOP = 3.2;

/** Nombre corto y que es cada propuesta, para Carmine. */
export const WHEEL_PROPOSALS: Record<WheelDesign, { letter: string; name: string; about: string }> = {
  brass: {
    letter: 'a',
    name: 'Engranaje de latón',
    about: 'Un engranaje de latón tan alto como una tropa: doce dientes, cinco huecos entre los radios, el cubo de acero y el lazo coral de Ada atado en un radio.',
  },
  wooden: {
    letter: 'b',
    name: 'Rueda de madera',
    about: 'Una rueda de tablas con su veta, un aro de hierro remachado y diez dientes de hierro; una cuerda cruzada sujeta las tablas y lleva el lazo de Ada.',
  },
};

export const CALTROP_PROPOSALS: Record<CaltropDesign, { letter: string; name: string; about: string }> = {
  star: {
    letter: 'a',
    name: 'Estrellas de chapa',
    about: 'Estrellas de chapa de cuatro puntas, dobladas: una apunta al cielo. Un remache de latón en medio. Cinco por casilla.',
  },
  nails: {
    letter: 'b',
    name: 'Clavos en cruz',
    about: 'Tres clavos soldados: dos tumbados en aspa y uno de pie, con la soldadura de latón en medio. Cinco por casilla.',
  },
};

function sprite(width: number, height: number, paint: (ctx: Ctx) => void): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width * RES);
  canvas.height = Math.ceil(height * RES);
  const ctx = canvas.getContext('2d') as Ctx;
  ctx.scale(RES, RES);
  paint(ctx);
  return canvas;
}

export interface DeviceArt {
  wheel: Record<WheelDesign, HTMLCanvasElement>;
  caltrop: Record<CaltropDesign, HTMLCanvasElement>;
  shooter: HTMLCanvasElement;
}

export function createDeviceArt(): DeviceArt {
  const wheel = Object.fromEntries(WHEEL_DESIGNS.map((d) => [d, sprite(GEAR_WHEEL_SIZE.width, GEAR_WHEEL_SIZE.height, (ctx) => paintGearWheel(ctx, d))])) as DeviceArt['wheel'];
  const caltrop = Object.fromEntries(CALTROP_DESIGNS.map((d) => [d, sprite(CALTROP_SIZE.width, CALTROP_SIZE.height, (ctx) => paintCaltrop(ctx, d))])) as DeviceArt['caltrop'];
  return { wheel, caltrop, shooter: sprite(SHOOTER.size.width, SHOOTER.size.height, (ctx) => SHOOTER.paint(ctx, 1, 'normal')) };
}

function lawn(ctx: Ctx, width: number, height: number, cell: number, top: number): void {
  ctx.fillStyle = '#4f8f3a';
  ctx.fillRect(0, 0, width, height);
  for (let col = 0; col * cell < width; col++) {
    ctx.fillStyle = col % 2 === 0 ? '#7fce5d' : '#70c051';
    ctx.fillRect(col * cell, top, cell + 0.5, height - top);
  }
}

/** La rueda con el eje en (`x`, `y` - radio): sus dientes tocan el suelo en `y`. Gira `angle`. */
function drawWheel(ctx: Ctx, image: HTMLCanvasElement, x: number, y: number, cell: number, angle: number): void {
  const diameter = cell * 0.86;
  const scale = diameter / (GEAR_WHEEL_SIZE.radius * 2);
  groundShadow(ctx, x, y, diameter * 0.35);
  ctx.save();
  ctx.translate(x, y - diameter / 2 - Math.abs(Math.sin(angle * 6)) * cell * 0.025);
  ctx.rotate(angle);
  ctx.drawImage(image, (-GEAR_WHEEL_SIZE.width / 2) * scale, (-GEAR_WHEEL_SIZE.height / 2) * scale, GEAR_WHEEL_SIZE.width * scale, GEAR_WHEEL_SIZE.height * scale);
  ctx.restore();
}

/**
 * La rueda `design` en un carril de `width` x `height`: una disparadora en la primera casilla y tres gusanos; la rueda sale por
 * la izquierda, pasa por encima de todo y a cada gusano le salta su daño al cruzarlo. La disparadora ni se entera.
 */
export function drawWheelLane(ctx: Ctx, art: DeviceArt, lab: LabArt, design: WheelDesign, width: number, height: number, t: number): void {
  const cell = height * 0.62;
  const top = height * 0.3;
  lawn(ctx, width, height, cell, top);
  const ground = height - cell * 0.18;
  const shooterScale = (cell * 0.85) / SHOOTER.size.width;
  ctx.drawImage(art.shooter, cell * 0.5 - SHOOTER.size.footX * shooterScale, ground - SHOOTER.size.footY * shooterScale, SHOOTER.size.width * shooterScale, SHOOTER.size.height * shooterScale);
  const phase = t % DEVICE_LOOP;
  const x = -cell * 0.6 + phase * GEAR_WHEEL.speed * cell;
  const worms = [2.6, 3.8, 5.0].map((c) => c * cell);
  for (const wx of worms) {
    // Desde que la rueda le paso por encima, en segundos (-1 antes).
    const hurtAge = x >= wx ? (x - wx) / (GEAR_WHEEL.speed * cell) : -1;
    drawWorm(ctx, lab, wx, ground, cell / UNITS, t, hurtAge);
    drawDamage(ctx, GEAR_WHEEL.damage, wx, ground - cell * 0.7, cell, hurtAge, true);
  }
  drawWheel(ctx, art.wheel[design], x, ground + cell * 0.04, cell, x / (cell * 0.43));
}

/** La vitrina de una rueda: grande, girando en el sitio, con su sombra. */
export function drawWheelShowcase(ctx: Ctx, art: DeviceArt, design: WheelDesign, width: number, height: number, t: number): void {
  lawn(ctx, width, height, width, height * 0.72);
  drawWheel(ctx, art.wheel[design], width / 2, height - 14, height - 30, t * 2.4);
}

/** Donde caen las cinco estrellas de una casilla, como en el juego (`DEVICE_LOOK.caltrops.spots`). */
const STAR_SPOTS: ReadonlyArray<readonly [number, number, number, boolean]> = [
  [0.22, 0.4, -12, false],
  [0.7, 0.36, 18, true],
  [0.46, 0.62, 4, false],
  [0.2, 0.84, 24, true],
  [0.76, 0.82, -20, false],
];

function drawStar(ctx: Ctx, image: HTMLCanvasElement, x: number, y: number, cell: number, turn: number, flip: boolean, alpha: number): void {
  const scale = (cell * 0.3) / CALTROP_SIZE.width;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate((turn * Math.PI) / 180);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(image, (-CALTROP_SIZE.width / 2) * scale, -CALTROP_SIZE.footY * scale, CALTROP_SIZE.width * scale, CALTROP_SIZE.height * scale);
  ctx.restore();
}

/**
 * Los abrojos `design` en una columna de tres casillas, en un tablero de `width` x `height`: caen al empezar, un gusano cruza
 * el carril de en medio y le salta su daño cada medio segundo mientras los pisa; a lo largo de la vuelta se van gastando
 * (menos estrellas y mas apagadas), como en 45 s de juego.
 */
export function drawCaltropsField(ctx: Ctx, art: DeviceArt, lab: LabArt, design: CaltropDesign, width: number, height: number, t: number): void {
  const cell = height / 3;
  ctx.fillStyle = '#4f8f3a';
  ctx.fillRect(0, 0, width, height);
  for (let lane = 0; lane < 3; lane++)
    for (let col = 0; col * cell < width; col++) {
      ctx.fillStyle = (lane + col) % 2 === 0 ? '#7fce5d' : '#70c051';
      ctx.fillRect(col * cell, lane * cell, cell + 0.5, cell + 0.5);
    }
  const phase = t % DEVICE_LOOP;
  const wear = 1 - phase / DEVICE_LOOP;
  const col = Math.floor(width / cell / 2);
  for (let lane = 0; lane < 3; lane++) {
    const keep = Math.max(1, Math.ceil(wear * STAR_SPOTS.length));
    STAR_SPOTS.forEach(([dx, dy, turn, flip], i) => {
      if (i >= keep) return;
      const fall = Math.max(0, 1 - (phase - i * 0.05 - lane * 0.12) / 0.3);
      drawStar(ctx, art.caltrop[design], (col + dx) * cell, (lane + dy) * cell - fall * cell * 0.8, cell, turn, flip, 0.7 + 0.3 * wear);
    });
  }
  // El gusano del carril de en medio cruza la columna: va el doble de rapido que en el juego para que quepa en la vuelta.
  const speed = (width + cell) / DEVICE_LOOP;
  const wx = width + cell * 0.5 - phase * speed;
  const ground = cell * 1.64;
  const onStars = wx >= col * cell && wx < (col + 1) * cell;
  const hurtAge = onStars ? (phase * 2) % 0.5 : -1;
  drawWorm(ctx, lab, wx, ground, (cell * 0.8) / UNITS, t, hurtAge);
  if (onStars) drawDamage(ctx, CALTROPS.dps / 2, wx, ground - cell * 0.55, cell, hurtAge, false);
}
