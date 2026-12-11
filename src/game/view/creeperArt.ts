/**
 * Pintores del Creeper, sin Phaser (T-008, T-059, antes en `textures.ts`): la cabeza de monitor con sus caras y sus dos
 * pantallas (`CREEPER_SCREEN`, `CREEPER_SCREENS`), los anillos y las rayas del gusano acelerado.
 *
 * Pintan con Canvas 2D en medidas de diseno; `textures.ts` los registra como texturas.
 */
import { text } from '../../i18n';
import { type Ctx, circle, ellipse } from './canvasKit';
import { WORM_SIZE, roundRect } from './wormArt';

/**
 * Pantalla de la cabeza del Creeper (T-008), en pixeles de su textura (la misma medida que la cabeza del gusano).
 * `bar` es la barra de "cargando" que se llena mientras se prepara: la vista pinta encima lo que lleva.
 */
export const CREEPER_SCREEN = {
  x: 23,
  y: 37,
  width: 52,
  height: 46,
  bar: { x: 31, y: 74, width: 36, height: 5 },
  /** Punta de la antena, donde parpadea su luz. */
  antenna: { x: 67, y: 9 },
} as const;
// ---------------------------------------------------------------------------
// Creeper (T-008)

/** Carcasa del Creeper: plastico crema de ordenador antiguo, con contorno marron. */
const CASING = { light: '#fff7e2', mid: '#efe0bc', dark: '#c9b48a', back: '#b9a479', outline: '#5a4528' } as const;

export interface CreeperScreenPalette {
  /** Fosforo de la cara (y su brillo) sobre el fondo oscuro de la pantalla. */
  phosphor: string;
  glow: string;
  bg: readonly [string, string];
  /** Cejas de enfado (fase 2). */
  angry: boolean;
}

export const CREEPER_SCREENS = {
  calm: { phosphor: '#39ff88', glow: 'rgba(57, 255, 136, 0.9)', bg: ['#123a24', '#071a10'], angry: false },
  angry: { phosphor: '#ff5a7a', glow: 'rgba(255, 70, 110, 0.95)', bg: ['#40101e', '#1c050b'], angry: true },
} as const satisfies Record<string, CreeperScreenPalette>;

export type CreeperMood = 'idle' | 'bite' | 'hurt' | 'loading';

/**
 * Cabeza del Creeper: un monitor antiguo de carcasa crema, visto un poco de lado, con una antena de luz roja en lo
 * alto (se movia por ARPANET). La cara va en la pantalla, en fosforo verde (rojo en la fase 2) con lineas de barrido.
 * - idle: ojos grandes que miran adelante y sonrisa de pillo.
 * - bite: boca abierta con dientes de pixel; en la fase 2, ademas, cejas de enfado (todas las caras de la fase 2).
 * - hurt: ojos apretados y la imagen con un tiron de interferencia.
 * - loading: ojos cerrados de concentracion, "CARGANDO" (o "LOADING") y el marco de la barra (la vista la va llenando).
 */
export function paintCreeperHead(ctx: Ctx, mood: CreeperMood, screen: CreeperScreenPalette, scale: number): void {
  const S = CREEPER_SCREEN;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Antena con su luz.
  ctx.strokeStyle = CASING.outline;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(60, 30);
  ctx.quadraticCurveTo(62, 18, S.antenna.x, S.antenna.y + 4);
  ctx.stroke();
  circle(ctx, S.antenna.x, S.antenna.y, 8, 'rgba(255, 90, 95, 0.3)');
  const led = ctx.createRadialGradient(S.antenna.x - 1.5, S.antenna.y - 1.5, 0.5, S.antenna.x, S.antenna.y, 5.5);
  led.addColorStop(0, '#fff0f0');
  led.addColorStop(0.5, '#ff5a5f');
  led.addColorStop(1, '#a3161c');
  circle(ctx, S.antenna.x, S.antenna.y, 5, led);

  // Fondo de la carcasa (asoma arriba y a la derecha: da volumen) con su rejilla.
  roundRect(ctx, 26, 24, 66, 62, 12);
  ctx.fillStyle = CASING.back;
  ctx.fill();
  ctx.strokeStyle = CASING.outline;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(90, 69, 40, 0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(85, 38 + i * 8);
    ctx.lineTo(89, 36 + i * 8);
    ctx.stroke();
  }

  // Frente de la carcasa.
  const front = ctx.createRadialGradient(26, 36, 4, 48, 60, 50);
  front.addColorStop(0, CASING.light);
  front.addColorStop(0.5, CASING.mid);
  front.addColorStop(1, CASING.dark);
  roundRect(ctx, 15, 30, 68, 62, 13);
  ctx.fillStyle = front;
  ctx.fill();
  ctx.strokeStyle = CASING.outline;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  // Lucecita de encendido y un par de botones.
  circle(ctx, 74, 87, 2.4, screen.phosphor);
  ctx.fillStyle = 'rgba(90, 69, 40, 0.5)';
  ctx.fillRect(58, 85.5, 7, 3);
  ctx.fillRect(48, 85.5, 7, 3);

  // Pantalla.
  ctx.save();
  roundRect(ctx, S.x, S.y, S.width, S.height, 9);
  const bg = ctx.createRadialGradient(S.x + 18, S.y + 14, 2, S.x + S.width / 2, S.y + S.height / 2, 36);
  bg.addColorStop(0, screen.bg[0]);
  bg.addColorStop(1, screen.bg[1]);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.clip();

  ctx.strokeStyle = screen.phosphor;
  ctx.fillStyle = screen.phosphor;
  ctx.shadowColor = screen.glow;
  ctx.shadowBlur = 6 * scale;
  const glitch = mood === 'hurt' ? 3 : 0;
  // Ojos: el de delante (izquierda) mas grande, como los del gusano.
  const eyes = [
    { x: 37, y: 53, rx: 7.5, ry: 9.5 },
    { x: 57, y: 52, rx: 6.5, ry: 8.5 },
  ];
  if (mood === 'hurt') {
    ctx.lineWidth = 3;
    eyes.forEach((eye, i) => {
      const dir = i === 0 ? 1 : -1;
      const ex = eye.x + (i === 0 ? glitch : -glitch);
      ctx.beginPath();
      ctx.moveTo(ex - dir * 5, eye.y - 6);
      ctx.lineTo(ex + dir * 4, eye.y);
      ctx.lineTo(ex - dir * 5, eye.y + 6);
      ctx.stroke();
    });
  } else if (mood === 'loading') {
    ctx.lineWidth = 3;
    for (const eye of eyes) {
      ctx.beginPath();
      ctx.arc(eye.x, eye.y - 1, eye.rx * 0.8, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  } else {
    for (const eye of eyes) {
      ellipse(ctx, eye.x, eye.y, eye.rx, eye.ry, screen.phosphor);
    }
    ctx.shadowBlur = 0;
    for (const eye of eyes) {
      // Pupila de pixel mirando adelante, con su brillo.
      ctx.fillStyle = screen.bg[1];
      ctx.fillRect(eye.x - eye.rx * 0.75, eye.y - 2, eye.rx * 0.95, eye.ry * 0.9);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fillRect(eye.x - eye.rx * 0.55, eye.y - 1, 2.2, 2.2);
    }
    ctx.fillStyle = screen.phosphor;
    ctx.shadowBlur = 6 * scale;
  }
  if (screen.angry || mood === 'bite') {
    // Cejas: decididas al morder; de enfado, mas marcadas, en la fase 2.
    ctx.lineWidth = screen.angry ? 3.4 : 2.6;
    const tilt = screen.angry ? 7 : 4;
    for (const eye of eyes) {
      ctx.beginPath();
      ctx.moveTo(eye.x - eye.rx - 1, eye.y - eye.ry - 4);
      ctx.lineTo(eye.x + eye.rx, eye.y - eye.ry - 4 + tilt);
      ctx.stroke();
    }
  }

  // Boca.
  ctx.lineWidth = 2.6;
  if (mood === 'bite') {
    roundRect(ctx, 33, 65, 22, 12, 4);
    ctx.stroke();
    ctx.fillRect(36, 65.5, 4, 3.5);
    ctx.fillRect(47, 65.5, 4, 3.5);
    ctx.fillRect(41, 73.5, 4, 3);
  } else if (mood === 'hurt') {
    ctx.beginPath();
    ctx.moveTo(37 + glitch, 72);
    ctx.lineTo(41 + glitch, 69);
    ctx.lineTo(45 + glitch, 72);
    ctx.lineTo(49 + glitch, 69);
    ctx.lineTo(53 + glitch, 72);
    ctx.stroke();
  } else if (mood === 'loading') {
    ctx.shadowBlur = 3 * scale;
    ctx.font = '900 8px ui-monospace, "Courier New", monospace';
    ctx.textAlign = 'center';
    // En el idioma en curso (T-011): cambiar de idioma recrea el juego y vuelve a pintar las texturas.
    ctx.fillText(text().creeper.loading, S.bar.x + S.bar.width / 2, S.bar.y - 3);
    ctx.lineWidth = 1.4;
    ctx.strokeRect(S.bar.x - 1.5, S.bar.y - 1.5, S.bar.width + 3, S.bar.height + 3);
  } else {
    ctx.beginPath();
    ctx.arc(44, 63, 9, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();
    ctx.fillRect(40, 70.5, 3.5, 3.5);
  }
  ctx.shadowBlur = 0;

  // Lineas de barrido y, dolorido, una franja de interferencia.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  for (let y = S.y + 1; y < S.y + S.height; y += 3) ctx.fillRect(S.x, y, S.width, 1);
  if (mood === 'hurt') {
    ctx.fillStyle = screen.glow.replace(/[\d.]+\)$/, '0.35)');
    ctx.fillRect(S.x, 58, S.width, 4);
    ctx.fillRect(S.x, 66, S.width, 2);
  }
  // Brillo del cristal abombado.
  ellipse(ctx, S.x + 13, S.y + 9, 13, 5, 'rgba(255, 255, 255, 0.16)', -0.45);
  ctx.restore();

  // Marco de la pantalla.
  roundRect(ctx, S.x, S.y, S.width, S.height, 9);
  ctx.strokeStyle = CASING.outline;
  ctx.lineWidth = 3;
  ctx.stroke();
  // Reflejo de la carcasa.
  ellipse(ctx, 24, 35, 7, 3, 'rgba(255, 255, 255, 0.55)', -0.5);
}

/** Anillo del Creeper: un modulo de carcasa crema con rejilla y una luz de fosforo que asoma por el lado derecho. */
export function paintCreeperSegment(ctx: Ctx, w: number): void {
  const c = w / 2;
  const { r } = WORM_SIZE.segment;
  const g = ctx.createRadialGradient(c - 9, c - 10, 3, c, c, r);
  g.addColorStop(0, CASING.light);
  g.addColorStop(0.55, CASING.mid);
  g.addColorStop(1, CASING.dark);
  circle(ctx, c, c, r, g);
  ctx.save();
  ctx.beginPath();
  ctx.arc(c, c, r, 0, Math.PI * 2);
  ctx.clip();
  // Rejilla en el lado derecho (el izquierdo lo tapa el anillo de delante).
  ctx.strokeStyle = 'rgba(90, 69, 40, 0.55)';
  ctx.lineWidth = 2.4;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(c + 6, c - 4 + i * 8);
    ctx.lineTo(c + 18, c - 6 + i * 8);
    ctx.stroke();
  }
  ctx.restore();
  circle(ctx, c + 12, c + 13, 3.2, '#39ff88');
  circle(ctx, c + 12, c + 13, 1.4, '#eafff3');
  ctx.strokeStyle = CASING.outline;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(c, c, r, 0, Math.PI * 2);
  ctx.stroke();
  ellipse(ctx, c - 9, c - 12, 8, 5, 'rgba(255, 255, 255, 0.5)', -0.5);
}

/** Rayas de velocidad: tres trazos verde neon con borde oscuro, que se apagan hacia la derecha. */
export function paintHasteStreak(ctx: Ctx, w: number, h: number): void {
  ctx.lineCap = 'round';
  const lines: Array<[number, number]> = [
    [h * 0.24, 0.62],
    [h * 0.52, 0.9],
    [h * 0.8, 0.5],
  ];
  for (const [y, length] of lines) {
    const x0 = 6;
    const x1 = x0 + (w - 12) * length;
    const fade = ctx.createLinearGradient(x0, 0, x1, 0);
    fade.addColorStop(0, 'rgba(19, 96, 58, 0.95)');
    fade.addColorStop(1, 'rgba(19, 96, 58, 0)');
    ctx.strokeStyle = fade;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(x1, y);
    ctx.stroke();
    const neon = ctx.createLinearGradient(x0, 0, x1, 0);
    neon.addColorStop(0, 'rgba(234, 255, 243, 1)');
    neon.addColorStop(0.3, 'rgba(57, 255, 136, 0.95)');
    neon.addColorStop(1, 'rgba(57, 255, 136, 0)');
    ctx.strokeStyle = neon;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(x1, y);
    ctx.stroke();
  }
}
