/**
 * La pulga del muelle, la propuesta C de Slammer (T-123, SM-11), sin Phaser: una pulga redonda con antifaz y capa de heroe, que va subida a un muelle.
 * Arriba da botes en el aire y cae de pie, con el muelle por delante.
 */
import { jointedLeg, radial, stroke } from '../bugArt';
import { ellipse, type Ctx } from '../canvasKit';
import { blob, linear, shine } from '../cityTroops/kit';
import type { SlammerDesign, SlammerMood, SlammerPalette } from './design';
import { bolt, lid, mouth, pupil } from './kit';

const BOSS: SlammerPalette = {
  outline: '#3b1414',
  skin: ['#ffe0b0', '#ff9a3c', '#b94a14'],
  belly: '#ffe9c8',
  gear: ['#6f63d8', '#3c2f9c', '#1e1658'],
  metal: ['#ffffff', '#c9d4e4', '#6f7c98'],
  cloth: ['#8a7bff', '#4a39c8', '#261a74'],
  lens: ['#ffffff', '#ffffff', '#e8e2ff'],
  cheek: 'rgba(255, 90, 90, 0.5)',
  led: '#fff3a0',
};

const COPY: SlammerPalette = {
  outline: '#33264f',
  skin: ['#f6f0ff', '#b6a2e4', '#6b55a3'],
  belly: '#ece4ff',
  gear: ['#8d80ad', '#5b4f7d', '#352b52'],
  metal: ['#f4f0ff', '#b3abc9', '#665d85'],
  cloth: ['#d8cdf5', '#9684c8', '#57478a'],
  lens: ['#ffffff', '#ffffff', '#e2dbf7'],
  cheek: 'rgba(180, 130, 220, 0.45)',
  led: '#ffffff',
};

function paintBody(ctx: Ctx, p: SlammerPalette): void {
  // Las patas de atras, dobladas, que se agarran al muelle.
  for (const [hip, knee, foot] of [[26, 46, 20], [10, 30, 6]] as const) {
    jointedLeg(ctx, [{ x: hip, y: 12 }, { x: knee, y: 26 }, { x: foot, y: 46 }], 8, p.skin[2], p.outline);
  }
  blob(ctx, 12, -4, 42, 36, p.skin, p.outline, 0.16, 4.6);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(12, -4, 40, 34, 0.16, 0, Math.PI * 2);
  ctx.clip();
  ellipse(ctx, -2, 30, 36, 15, p.belly);
  for (const x of [22, 36, 49]) {
    ctx.beginPath();
    ctx.moveTo(x - 6, -42);
    ctx.quadraticCurveTo(x + 9, -6, x - 10, 34);
    stroke(ctx, 'rgba(120, 40, 20, 0.42)', 4);
  }
  ctx.restore();
  shine(ctx, 4, -26, 15, 5.5, 0);
  bolt(ctx, 2, 8, 28, [p.led, p.led, p.led], p.outline, 0.1);
  // El brazo, en la cadera.
  jointedLeg(ctx, [{ x: -14, y: 6 }, { x: -26, y: 20 }, { x: -12, y: 26 }], 7, p.skin[1], p.outline);
}

function paintHead(ctx: Ctx, mood: SlammerMood, p: SlammerPalette): void {
  ctx.lineCap = 'round';
  for (const x of [-8, 10]) {
    for (const [color, w] of [[p.outline, 7.4], [p.skin[1], 3]] as const) {
      ctx.beginPath();
      ctx.moveTo(x, -24);
      ctx.quadraticCurveTo(x - 4, -40, x - 16, -44);
      stroke(ctx, color, w);
    }
  }
  blob(ctx, 0, 0, 32, 29, p.skin, p.outline, 0, 4.6);
  shine(ctx, 8, -19, 10, 4, 0.2);
  // El antifaz, con su nudo detras.
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-35, -13);
  ctx.quadraticCurveTo(-10, -23, 33, -12);
  ctx.lineTo(46, -20);
  ctx.lineTo(42, -5);
  ctx.lineTo(47, 8);
  ctx.lineTo(32, 3);
  ctx.quadraticCurveTo(-6, 15, -35, 6);
  ctx.closePath();
  ctx.fillStyle = radial(ctx, 0, -6, 40, p.gear);
  ctx.fill();
  stroke(ctx, p.outline, 4);
  for (const [x, r] of [[8, 10.5], [-18, 12]] as const) {
    ellipse(ctx, x, -5, r, r, p.lens[0]);
    ctx.beginPath();
    ctx.arc(x, -5, r, 0, Math.PI * 2);
    stroke(ctx, p.outline, 3);
    pupil(ctx, mood, x, -5, r * 0.95);
    if (mood === 'rage' || mood === 'dive') lid(ctx, x, -5, r - 0.6, p.gear[1], p.outline, mood === 'rage' ? 0.5 : 0.36);
  }
  ellipse(ctx, 12, 15, 6, 4, p.cheek);
  mouth(ctx, mood, { x: -10, y: 18 }, 0.76, p.outline);
}

/** El muelle, desde 0, 0 hacia abajo: cinco vueltas y su tope de goma. */
function paintSpring(ctx: Ctx, p: SlammerPalette): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const turns = 5;
  const pitch = 13;
  for (const [color, w] of [[p.outline, 11], [p.metal[1], 6]] as const) {
    ctx.beginPath();
    for (let i = 0; i <= turns; i++) ctx.lineTo(i % 2 ? 22 : -22, 6 + i * pitch);
    stroke(ctx, color, w);
  }
  for (let i = 0; i < turns; i += 2) {
    ctx.beginPath();
    ctx.moveTo(-14, 6 + i * pitch + 1);
    ctx.lineTo(8, 6 + i * pitch + 8);
    stroke(ctx, 'rgba(255, 255, 255, 0.9)', 2.4);
  }
  for (const y of [0, 6 + turns * pitch + 4]) {
    ctx.beginPath();
    ctx.ellipse(0, y, 28, 7.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = linear(ctx, -28, 0, 28, 0, p.gear);
    ctx.fill();
    stroke(ctx, p.outline, 3.6);
  }
}

function paintCape(ctx: Ctx, p: SlammerPalette): void {
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -12);
  ctx.bezierCurveTo(30, -34, 70, -20, 104, -34);
  ctx.quadraticCurveTo(98, -12, 110, 4);
  ctx.quadraticCurveTo(94, 12, 98, 34);
  ctx.bezierCurveTo(64, 26, 30, 42, -6, 12);
  ctx.closePath();
  ctx.fillStyle = linear(ctx, 0, -30, 60, 40, p.cloth);
  ctx.fill();
  stroke(ctx, p.outline, 4.4);
  for (const y of [-12, 4]) {
    ctx.beginPath();
    ctx.moveTo(16, y);
    ctx.quadraticCurveTo(50, y - 6, 88, y * 1.5);
    stroke(ctx, 'rgba(20, 10, 60, 0.3)', 3.4);
  }
}

export const FLEA: SlammerDesign = {
  id: 'flea',
  letter: 'C',
  name: 'Pulga del muelle',
  short: 'pulga',
  about:
    'Una pulga redonda con antifaz y capa, subida a un muelle. Da botes en el aire, cae de pie con el muelle por delante y, si choca con un paraguas, sale despedida. Es la más graciosa; el muelle tapa algo de la planta a la que cae.',
  palettes: { boss: BOSS, copy: COPY },
  size: 0.48,
  body: { width: 128, height: 112, cx: 44, cy: 50, at: { x: 0, y: 0 }, paint: paintBody },
  head: { width: 100, height: 90, cx: 44, cy: 52, at: { x: -30, y: -20 }, paint: paintHead },
  wing: { width: 72, height: 100, cx: 36, cy: 12, paint: paintSpring },
  wings: [{ x: 12, y: 42, open: 0, shut: 0 }],
  beat: { hz: 1.5, swing: 0, squash: 0.45 },
  trail: { width: 128, height: 88, cx: 12, cy: 42, at: { x: 0, y: -16 }, angle: 12, paint: paintCape },
  lead: 90,
  bob: 16,
  stars: { x: -26, y: -78 },
  belly: 84,
  hitBox: { left: -72, right: 116, top: -72, bottom: 124 },
};
