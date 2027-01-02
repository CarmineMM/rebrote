/**
 * La avispa del pararrayos, la propuesta B de Slammer (T-123, SM-11), sin Phaser: una avispa flaca, a rayas, con un pararrayos de cobre por aguijon. Se
 * lanza de cola, con el pararrayos por delante, y arrastra su cable de tierra.
 */
import { radial, stroke } from '../bugArt';
import { circle, ellipse, type Ctx } from '../canvasKit';
import { blob, linear, shine } from '../cityTroops/kit';
import { membrane } from '../flyers/artKit';
import type { SlammerDesign, SlammerMood, SlammerPalette } from './design';
import { lid, mouth, pupil } from './kit';

const BOSS: SlammerPalette = {
  outline: '#2c1a33',
  skin: ['#fff6b0', '#ffc61c', '#cf7f0c'],
  belly: '#fff0c0',
  gear: ['#6a4a78', '#3b2347', '#1f1027'],
  metal: ['#ffe0b8', '#e2853f', '#8e3f17'],
  cloth: ['#8ef0e0', '#2ab5a6', '#0f5f5c'],
  lens: ['#ffffff', '#fff4f0', '#e6c8cf'],
  cheek: 'rgba(255, 120, 110, 0.5)',
  led: '#eafffb',
};

const COPY: SlammerPalette = {
  outline: '#33264f',
  skin: ['#f6f0ff', '#b6a2e4', '#6b55a3'],
  belly: '#ece4ff',
  gear: ['#8d80ad', '#5b4f7d', '#352b52'],
  metal: ['#f4f0ff', '#b3abc9', '#665d85'],
  cloth: ['#d8cdf5', '#9684c8', '#57478a'],
  lens: ['#ffffff', '#f2eefc', '#c9bfe4'],
  cheek: 'rgba(180, 130, 220, 0.45)',
  led: '#ffffff',
};

/** La panza: una gota a rayas que se afila hacia la cola. */
function abdomen(ctx: Ctx): void {
  ctx.beginPath();
  ctx.moveTo(18, -4);
  ctx.bezierCurveTo(28, -34, 72, -30, 92, 8);
  ctx.bezierCurveTo(96, 18, 92, 24, 84, 24);
  ctx.bezierCurveTo(52, 30, 22, 26, 18, -4);
  ctx.closePath();
}

function paintBody(ctx: Ctx, p: SlammerPalette): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // El pararrayos: la barra, su bola, la punta y los tres pinchos.
  const rod = (x0: number, y0: number, x1: number, y1: number, width: number) => {
    for (const [color, w] of [[p.outline, width + 5], [p.metal[1], width]] as const) {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      stroke(ctx, color, w);
    }
  };
  rod(84, 14, 128, 34, 6);
  for (const [dx, dy] of [[16, -14], [20, 8], [-2, 20]] as const) rod(126, 33, 126 + dx, 33 + dy, 3.4);
  blob(ctx, 104, 23, 9.5, 9.5, p.metal, p.outline, 0, 3.4);
  circle(ctx, 101, 20, 2.6, 'rgba(255, 255, 255, 0.85)');
  // Las patas, recogidas.
  for (const [x, k] of [[-12, -18], [0, -4], [12, 10]] as const) {
    for (const [color, w] of [[p.outline, 7.4], [p.gear[1], 3.2]] as const) {
      ctx.beginPath();
      ctx.moveTo(x, 12);
      ctx.lineTo(k, 32);
      ctx.lineTo(k + 10, 42);
      stroke(ctx, color, w);
    }
  }
  abdomen(ctx);
  ctx.fillStyle = radial(ctx, 52, 0, 50, p.skin);
  ctx.fill();
  ctx.save();
  abdomen(ctx);
  ctx.clip();
  for (const x of [34, 56, 77]) {
    ctx.beginPath();
    ctx.moveTo(x + 4, -36);
    ctx.quadraticCurveTo(x + 15, 2, x - 7, 38);
    stroke(ctx, p.gear[1], 10.5);
  }
  ctx.restore();
  abdomen(ctx);
  stroke(ctx, p.outline, 4.4);
  shine(ctx, 44, -14, 13, 4.4, 0.15);
  blob(ctx, 0, 0, 24, 21, p.gear, p.outline, 0, 4.4);
  shine(ctx, -6, -11, 9, 4);
}

function paintHead(ctx: Ctx, mood: SlammerMood, p: SlammerPalette): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Las antenas, en zigzag como un rayo.
  for (const x of [-10, 9]) {
    for (const [color, w] of [[p.outline, 8.4], [p.skin[1], 3.8]] as const) {
      ctx.beginPath();
      for (const [ax, ay] of [[x, -24], [x - 9, -38], [x + 2, -40], [x - 8, -56]] as const) ctx.lineTo(ax, ay);
      stroke(ctx, color, w);
    }
  }
  ctx.beginPath();
  ctx.moveTo(-34, -8);
  ctx.bezierCurveTo(-32, -36, 30, -36, 32, -6);
  ctx.bezierCurveTo(32, 14, 8, 34, -8, 34);
  ctx.bezierCurveTo(-22, 32, -35, 12, -34, -8);
  ctx.closePath();
  ctx.fillStyle = radial(ctx, 0, 0, 38, p.skin);
  ctx.fill();
  stroke(ctx, p.outline, 4.6);
  shine(ctx, 6, -22, 11, 4, 0.1);
  ellipse(ctx, 12, 14, 7, 4.6, p.cheek);
  for (const [x, rx, ry] of [[9, 12, 14.5], [-18, 13, 15.5]] as const) {
    ctx.beginPath();
    ctx.ellipse(x, -5, rx, ry, 0.12, 0, Math.PI * 2);
    ctx.fillStyle = p.lens[0];
    ctx.fill();
    stroke(ctx, p.outline, 3.4);
    pupil(ctx, mood, x, -4, rx);
    if (mood === 'rage' || mood === 'dive') lid(ctx, x, -5, ry - 1, p.skin[1], p.outline, mood === 'rage' ? 0.5 : 0.36);
  }
  mouth(ctx, mood, { x: -9, y: 20 }, 0.78, p.outline);
}

/** El cable de tierra, con su pinza. */
function paintCable(ctx: Ctx, p: SlammerPalette): void {
  ctx.lineCap = 'round';
  for (const [color, w] of [[p.outline, 9], [p.cloth[1], 4.6]] as const) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(14, -22, 30, 22, 46, 0);
    ctx.quadraticCurveTo(52, -8, 62, -4);
    stroke(ctx, color, w);
  }
  ctx.beginPath();
  ctx.moveTo(60, -12);
  ctx.lineTo(80, -8);
  ctx.lineTo(70, -2);
  ctx.lineTo(80, 6);
  ctx.lineTo(60, 6);
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.fillStyle = linear(ctx, 60, -12, 76, 8, p.metal);
  ctx.fill();
  stroke(ctx, p.outline, 3.4);
}

const WING = { fill: ['rgba(240, 250, 255, 0.9)', 'rgba(196, 226, 246, 0.72)', 'rgba(140, 180, 220, 0.85)'], vein: 'rgba(50, 60, 110, 0.5)', outline: '#3a3560' } as const;

export const WASP: SlammerDesign = {
  id: 'wasp',
  letter: 'B',
  name: 'Avispa del pararrayos',
  short: 'avispa',
  about:
    'Una avispa flaca con antenas en zigzag y un pararrayos de cobre por aguijón. Se lanza de cola, con el pararrayos por delante y el cable de tierra detrás. Es la que más da miedo y la que mejor cuenta que va a caer, pero deja de ser un gusano.',
  palettes: { boss: BOSS, copy: COPY },
  size: 0.5,
  body: { width: 200, height: 104, cx: 40, cy: 42, at: { x: 0, y: 0 }, paint: paintBody },
  head: { width: 92, height: 112, cx: 48, cy: 70, at: { x: -34, y: -6 }, paint: paintHead },
  wing: { width: 64, height: 126, cx: 32, cy: 118, paint: (ctx) => membrane(ctx, 108, 27, WING, 3) },
  wings: [
    { x: 8, y: -14, open: 46, shut: 84, scale: 0.84, far: true },
    { x: 2, y: -14, open: 10, shut: 74, scale: 0.94 },
  ],
  beat: { hz: 11, swing: 26, squash: 0.3 },
  trail: { width: 96, height: 50, cx: 8, cy: 24, at: { x: 100, y: 26 }, angle: 96, paint: paintCable },
  lead: 25,
  bob: 6,
  stars: { x: -32, y: -70 },
  belly: 40,
  hitBox: { left: -84, right: 150, top: -120, bottom: 52 },
};
