/**
 * El gusano aviador, la propuesta A de Slammer (T-123, SM-11), sin Phaser: un gusano diminuto y amarillo con gorro y gafas de aviador, y dos alas de
 * hojalata remachada que pliega para lanzarse de cabeza. Detras lleva una bufanda corta.
 */
import { freckles, radial, stroke } from '../bugArt';
import { ellipse, type Ctx } from '../canvasKit';
import { blob, linear, rivet, shine } from '../cityTroops/kit';
import type { SlammerDesign, SlammerMood, SlammerPalette } from './design';
import { bolt, goggle, mouth } from './kit';

const BOSS: SlammerPalette = {
  outline: '#3a1a44',
  skin: ['#fffbd0', '#ffd22e', '#d08a10'],
  belly: '#fff6d8',
  gear: ['#a8654a', '#74392f', '#43201f'],
  metal: ['#ffffff', '#c9d4e4', '#6f7c98'],
  cloth: ['#ff9d8a', '#ef4438', '#a31c2c'],
  lens: ['#ffffff', '#d6f6ff', '#7fcdea'],
  cheek: 'rgba(255, 120, 110, 0.55)',
  led: '#fffdf0',
};

/** La copia: palida y morada, sin nada de color que confunda con el. */
const COPY: SlammerPalette = {
  outline: '#33264f',
  skin: ['#f6f0ff', '#b6a2e4', '#6b55a3'],
  belly: '#ece4ff',
  gear: ['#9389b0', '#5f547f', '#362d52'],
  metal: ['#f4f0ff', '#b3abc9', '#665d85'],
  cloth: ['#d8cdf5', '#9684c8', '#57478a'],
  lens: ['#ffffff', '#e2dbf7', '#a294cf'],
  cheek: 'rgba(180, 130, 220, 0.45)',
  led: '#ffffff',
};

/** Los anillos, de la cola al cuello: el de delante tapa al de detras. */
const RINGS = [
  [88, -14, 12, 11],
  [68, -2, 18, 17],
  [40, 6, 24, 23],
  [6, 5, 31, 29],
] as const;

function paintBody(ctx: Ctx, p: SlammerPalette): void {
  for (const [i, [x, y, rx, ry]] of RINGS.entries()) {
    blob(ctx, x, y, rx, ry, p.skin, p.outline, -0.1, 4.4);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, rx - 2, ry - 2, -0.1, 0, Math.PI * 2);
    ctx.clip();
    ellipse(ctx, x - rx * 0.1, y + ry * 0.94, rx * 0.86, ry * 0.5, p.belly);
    ctx.restore();
    shine(ctx, x - rx * 0.28, y - ry * 0.52, rx * 0.34, ry * 0.15);
    if (i < 3) freckles(ctx, p.led, [[x + rx * 0.3, y - ry * 0.1, 4.5]]);
  }
  // El arnes de hojalata donde van atornilladas las alas.
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(6, 5, 31, 29, -0.1, 0, Math.PI * 2);
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(8, -32);
  ctx.quadraticCurveTo(24, 4, 10, 40);
  stroke(ctx, p.outline, 19);
  stroke(ctx, p.metal[1], 12);
  ctx.beginPath();
  ctx.moveTo(5, -32);
  ctx.quadraticCurveTo(20, 4, 7, 40);
  stroke(ctx, 'rgba(255, 255, 255, 0.55)', 3);
  ctx.restore();
  for (const y of [-12, 6, 22]) rivet(ctx, 15 - Math.abs(y - 4) * 0.12, y, 2.4);
}

function paintHead(ctx: Ctx, mood: SlammerMood, p: SlammerPalette): void {
  blob(ctx, 0, 0, 37, 35, p.skin, p.outline, 0, 4.6);
  ellipse(ctx, 12, 19, 8, 5.5, p.cheek);
  // El gorro de cuero, con su orejera y la hebilla suelta.
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-33, -14);
  ctx.bezierCurveTo(-32, -44, 20, -52, 37, -16);
  ctx.bezierCurveTo(44, 2, 38, 18, 31, 27);
  ctx.bezierCurveTo(20, 24, 14, 10, 17, -7);
  ctx.bezierCurveTo(4, -15, -18, -18, -33, -14);
  ctx.closePath();
  ctx.fillStyle = radial(ctx, 4, -14, 46, p.gear);
  ctx.fill();
  stroke(ctx, p.outline, 4.4);
  ctx.beginPath();
  ctx.moveTo(-12, -37);
  ctx.quadraticCurveTo(-2, -28, 0, -14);
  ctx.setLineDash([4, 4]);
  stroke(ctx, 'rgba(255, 235, 210, 0.55)', 2.2);
  ctx.setLineDash([]);
  shine(ctx, 2, -34, 11, 4, -0.1, 0.35);
  bolt(ctx, 27, 2, 17, [p.led, p.led, p.led], p.outline, 0.12);
  // La goma de las gafas.
  ctx.beginPath();
  ctx.moveTo(8, -8);
  ctx.quadraticCurveTo(24, -14, 37, -12);
  stroke(ctx, p.outline, 9);
  stroke(ctx, p.metal[2], 4.6);
  goggle(ctx, mood, 7, -6, 13, p);
  goggle(ctx, mood, -22, -5, 14.5, p);
  mouth(ctx, mood, { x: -14, y: 20 }, 0.95, p.outline);
}

/** Un ala de hojalata: tres chapas remachadas en abanico, desde 0, 0 hacia arriba. */
function paintWing(ctx: Ctx, p: SlammerPalette): void {
  ctx.lineJoin = 'round';
  for (const [angle, length, width] of [[0.44, 66, 24], [0.2, 86, 26], [-0.06, 100, 27]] as const) {
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(-width * 0.26, 4);
    ctx.lineTo(-width * 0.5, -length * 0.8);
    ctx.quadraticCurveTo(-width * 0.44, -length * 1.02, width * 0.06, -length);
    ctx.quadraticCurveTo(width * 0.56, -length * 0.94, width * 0.5, -length * 0.74);
    ctx.lineTo(width * 0.3, 4);
    ctx.closePath();
    ctx.fillStyle = linear(ctx, -width / 2, -length, width / 2, 0, p.metal);
    ctx.fill();
    stroke(ctx, p.outline, 4);
    ctx.beginPath();
    ctx.moveTo(-width * 0.2, -length * 0.82);
    ctx.lineTo(-width * 0.06, -length * 0.24);
    stroke(ctx, 'rgba(255, 255, 255, 0.75)', 3.2);
    rivet(ctx, width * 0.12, -length * 0.84, 2);
    ctx.restore();
  }
  blob(ctx, 2, -4, 11, 11, p.metal, p.outline, 0, 3.4);
  rivet(ctx, 2, -4, 2.8);
}

function paintScarf(ctx: Ctx, p: SlammerPalette): void {
  ctx.lineJoin = 'round';
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(-4, -10);
    ctx.bezierCurveTo(20, -24, 40, 4, 74, -12);
    ctx.lineTo(70, 2);
    ctx.lineTo(80, 12);
    ctx.bezierCurveTo(44, 28, 22, 4, -4, 12);
    ctx.closePath();
  };
  path();
  ctx.fillStyle = linear(ctx, 0, -14, 20, 24, p.cloth);
  ctx.fill();
  stroke(ctx, p.outline, 4);
  ctx.beginPath();
  ctx.moveTo(8, -6);
  ctx.bezierCurveTo(26, -12, 40, 8, 62, 0);
  stroke(ctx, 'rgba(255, 255, 255, 0.45)', 3);
}

export const AVIATOR: SlammerDesign = {
  id: 'aviator',
  letter: 'A',
  name: 'Gusano aviador',
  short: 'gusano aviador',
  about:
    'Un gusano diminuto con gorro y gafas de aviador, y dos alas de hojalata remachada. Para lanzarse las pliega y cae de cabeza, con la bufanda detrás. Sigue siendo un gusano, como lo fue, y las gafas le dan la cara.',
  palettes: { boss: BOSS, copy: COPY },
  size: 0.52,
  body: { width: 168, height: 96, cx: 46, cy: 48, at: { x: 0, y: 0 }, paint: paintBody },
  head: { width: 104, height: 104, cx: 54, cy: 56, at: { x: -34, y: -12 }, paint: paintHead },
  wing: { width: 110, height: 128, cx: 46, cy: 112, paint: paintWing },
  wings: [
    { x: 20, y: -14, open: 30, shut: 78, scale: 0.84, far: true },
    { x: 8, y: -12, open: -8, shut: 66 },
  ],
  beat: { hz: 5.5, swing: 24, squash: 0.28 },
  trail: { width: 100, height: 60, cx: 10, cy: 28, at: { x: -8, y: 16 }, angle: 14, front: true, paint: paintScarf },
  lead: 180,
  bob: 7,
  stars: { x: -30, y: -62 },
  belly: 34,
  hitBox: { left: -84, right: 104, top: -116, bottom: 46 },
};
