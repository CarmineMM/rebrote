/**
 * Las fotos que encuentran en la azotea de Blaster (T-114, BL-13). Son cuatro instantaneas en abanico: Boxer, Patty y Ada,
 * pillados sin saberlo, y la mejor planta con una mirilla a lapiz rojo, nunca sobre ellos. Salen en la viñeta de Ada,
 * encima del bocadillo. Los personajes y la planta son los del juego (`CAST`, `SHOOTER`): si se redibujan, las fotos los
 * siguen. Sin Phaser: Canvas 2D, como los retratos (ADR-0019).
 */
import { SHOOTER } from '../shooterShape';
import { type Ctx, seeded } from '../cinematic/geometry';
import { CAST } from './cast';
import { type CharacterId, PORTRAIT_SIZE, type Pose } from './design';

/** Tamaño de diseño de la imagen, en unidades de pintor. */
export const PHOTOS_SIZE = { width: 472, height: 194 } as const;

/** Una instantanea: el papel, y dentro la imagen, cuadrada, con mas margen por abajo. */
export const FRAME = { width: 126, height: 152, margin: 7, image: 112 } as const;

interface Photo {
  /** De quien es: uno de los tres o la planta. */
  readonly of: CharacterId | 'plant';
  /** Centro de la foto y lo que esta girada, en radianes. */
  readonly x: number;
  readonly y: number;
  readonly turn: number;
}

/** De atras adelante, en el orden en que se tapan. La de la planta, la ultima, se ve entera. */
export const PHOTOS: readonly Photo[] = [
  { of: 'boxer', x: 76, y: 100, turn: -0.09 },
  { of: 'patty', x: 184, y: 92, turn: 0.05 },
  { of: 'ada', x: 290, y: 101, turn: -0.045 },
  { of: 'plant', x: 395, y: 96, turn: 0.085 },
];

/** Como sale cada uno: hablando, riendose o a lo suyo. Nadie mira a la camara a proposito. */
const CAUGHT: Readonly<Record<CharacterId, Pose>> = {
  boxer: { expression: 'normal', blink: false, open: true },
  patty: { expression: 'happy', blink: true, open: false },
  ada: { expression: 'happy', blink: false, open: true },
};

const SCOPE = '#d3312b';

function box(ctx: Ctx, x: number, y: number, w: number, h: number): void {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
}

/** La calle detras, desenfocada: el cielo de la mañana, unas casas con alguna ventana encendida y el cesped. */
function street(ctx: Ctx, size: number, seed: number): void {
  const random = seeded(seed);
  const sky = ctx.createLinearGradient(0, 0, 0, size);
  sky.addColorStop(0, '#8fb9cf');
  sky.addColorStop(0.7, '#f3dcb4');
  ctx.fillStyle = sky;
  box(ctx, 0, 0, size, size);
  ctx.fill();
  for (let x = -6; x < size; ) {
    const w = 22 + random() * 16;
    const top = size * (0.16 + random() * 0.3);
    ctx.fillStyle = random() < 0.5 ? '#a99a98' : '#8f94a4';
    box(ctx, x, top, w, size - top);
    ctx.fill();
    for (let row = 0; row < 3; row++) {
      ctx.fillStyle = random() < 0.35 ? '#ffe08a' : 'rgba(70, 78, 100, 0.45)';
      box(ctx, x + 5, top + 8 + row * 16, 5, 8);
      ctx.fill();
      box(ctx, x + w - 10, top + 8 + row * 16, 5, 8);
      ctx.fill();
    }
    x += w + 1;
  }
  const grass = ctx.createLinearGradient(0, size * 0.74, 0, size);
  grass.addColorStop(0, '#7fb45c');
  grass.addColorStop(1, '#4d8a40');
  ctx.fillStyle = grass;
  box(ctx, 0, size * 0.74, size, size * 0.26);
  ctx.fill();
}

/** El busto, apoyado en el borde de abajo de la foto. */
function person(ctx: Ctx, who: CharacterId, size: number): void {
  const scale = (size * 0.98) / PORTRAIT_SIZE.height;
  ctx.save();
  ctx.translate((size - PORTRAIT_SIZE.width * scale) / 2, size - PORTRAIT_SIZE.height * scale + 1);
  ctx.scale(scale, scale);
  CAST[who].paint(ctx, CAUGHT[who]);
  ctx.restore();
}

function plant(ctx: Ctx, size: number): void {
  const { width, height } = SHOOTER.size;
  const scale = (size * 0.8) / Math.max(width, height);
  ctx.save();
  ctx.translate((size - width * scale) / 2, size * 0.94 - height * scale);
  ctx.scale(scale, scale);
  SHOOTER.paint(ctx, 3, 'normal');
  ctx.restore();
}

/** La mirilla a lapiz rojo, repasada dos veces, encima de la foto de la planta. */
function scope(ctx: Ctx, size: number): void {
  const c = { x: size * 0.5, y: size * 0.52 };
  const r = size * 0.34;
  ctx.strokeStyle = SCOPE;
  ctx.lineCap = 'round';
  for (const [shift, width] of [
    [0, 3],
    [1.6, 1.4],
  ] as const) {
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.arc(c.x + shift, c.y - shift, r, 0, Math.PI * 2);
    ctx.stroke();
    for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      ctx.beginPath();
      ctx.moveTo(c.x + x * (r - 9) + shift, c.y + y * (r - 9) - shift);
      ctx.lineTo(c.x + x * (r + 9) + shift, c.y + y * (r + 9) - shift);
      ctx.stroke();
    }
  }
}

function snapshot(ctx: Ctx, photo: Photo, seed: number): void {
  const { width, height, margin, image } = FRAME;
  ctx.save();
  ctx.translate(photo.x, photo.y);
  ctx.rotate(photo.turn);
  ctx.translate(-width / 2, -height / 2);
  // La sombra sobre la de detras y el papel.
  ctx.fillStyle = 'rgba(20, 16, 10, 0.28)';
  box(ctx, -2, 3, width + 4, height + 1);
  ctx.fill();
  const paper = ctx.createLinearGradient(0, 0, width, height);
  paper.addColorStop(0, '#fffdf6');
  paper.addColorStop(1, '#e9e2d2');
  ctx.fillStyle = paper;
  box(ctx, 0, 0, width, height);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90, 78, 56, 0.55)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.save();
  ctx.translate(margin, margin);
  box(ctx, 0, 0, image, image);
  ctx.clip();
  street(ctx, image, seed);
  if (photo.of === 'plant') plant(ctx, image);
  else person(ctx, photo.of, image);
  // El color de una instantanea: calido, con las esquinas oscuras (la hizo por el catalejo) y un reflejo de lado a lado.
  ctx.fillStyle = 'rgba(255, 196, 110, 0.12)';
  box(ctx, 0, 0, image, image);
  ctx.fill();
  const corners = ctx.createRadialGradient(image / 2, image / 2, image * 0.42, image / 2, image / 2, image * 0.74);
  corners.addColorStop(0, 'rgba(30, 18, 28, 0)');
  corners.addColorStop(1, 'rgba(30, 18, 28, 0.62)');
  ctx.fillStyle = corners;
  box(ctx, 0, 0, image, image);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.13)';
  ctx.beginPath();
  ctx.moveTo(image * 0.62, 0);
  ctx.lineTo(image * 0.86, 0);
  ctx.lineTo(image * 0.36, image);
  ctx.lineTo(image * 0.12, image);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(40, 32, 24, 0.5)';
  box(ctx, margin, margin, image, image);
  ctx.stroke();
  if (photo.of === 'plant') {
    ctx.translate(margin, margin);
    scope(ctx, image);
  }
  ctx.restore();
}

/** Pinta las cuatro fotos en `PHOTOS_SIZE`. Siempre igual: el azar de la calle va con semilla. */
export function paintRooftopPhotos(ctx: Ctx): void {
  PHOTOS.forEach((photo, i) => snapshot(ctx, photo, 114 + i));
}

/** Resolucion de la imagen: el triple del tamaño de diseño, porque se ve mas grande que un retrato. */
const PHOTOS_SCALE = 3;

let cached: string | null = null;

/** Las fotos como imagen (data URL de un PNG), pintadas una vez. Sin DOM (tests), cadena vacia. */
export function rooftopPhotosUrl(): string {
  if (cached !== null) return cached;
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = PHOTOS_SIZE.width * PHOTOS_SCALE;
  canvas.height = PHOTOS_SIZE.height * PHOTOS_SCALE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.scale(PHOTOS_SCALE, PHOTOS_SCALE);
  paintRooftopPhotos(ctx);
  cached = canvas.toDataURL('image/png');
  return cached;
}
