/**
 * La libelula con un saco de tuercas (T-117, DR-03: la B), sin Phaser. Una propuesta de la galeria, no la del juego: larga y fina,
 * con cuatro alas estrechas y un saco de lona del que asoman tres tuercas.
 */
import { freckles, jointedLeg, radial, stroke } from '../bugArt';
import { circle, ellipse, type Ctx } from '../canvasKit';
import type { CityMood, CityPalette } from '../cityTroops/design';
import { STREET, blob, face, linear, shine } from '../cityTroops/kit';
import { membrane } from './artKit';
import type { FlyerDesign } from './design';

const FLY: CityPalette = {
  outline: '#12332e',
  skin: ['#c4f2d2', '#3fae8c', '#17614f'],
  accent: '#0f4c40',
  belly: '#e6fbe9',
  cheek: 'rgba(255, 140, 150, 0.6)',
  led: '#c9ff6a',
};

function paintBody(ctx: Ctx): void {
  const p = FLY;
  // La cola: anillos cada vez mas finos, algo caida, con las pinzas al final.
  for (let i = 7; i >= 0; i--) {
    const t = i / 7;
    blob(ctx, 18 + i * 15, -2 + t * t * 14, 11, 10 - t * 3.6, i % 2 ? [p.skin[1], p.skin[2], p.accent] : p.skin, p.outline, 0.1 + t * 0.16, 3);
  }
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(128, 12);
    ctx.quadraticCurveTo(140, 13 + side * 4, 146, 15 + side * 7);
    stroke(ctx, p.outline, 4);
  }
  blob(ctx, -12, 0, 32, 26, p.skin, p.outline, 0.1);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(-12, 0, 30, 24, 0.1, 0, Math.PI * 2);
  ctx.clip();
  for (const x of [-20, -4, 10]) {
    ctx.beginPath();
    ctx.moveTo(x - 6, -30);
    ctx.quadraticCurveTo(x + 6, 0, x - 8, 30);
    stroke(ctx, p.accent, 4.5);
  }
  ctx.restore();
  shine(ctx, -20, -13, 13, 5);
  freckles(ctx, p.led, [
    [33, -1, 5],
    [63, 3, 4.4],
    [92, 8, 4],
  ]);
}

function paintHead(ctx: Ctx, mood: CityMood): void {
  const p = FLY;
  blob(ctx, 2, 2, 22, 21, p.skin, p.outline);
  // Los ojos enormes de las libelulas, detras de los de la cara.
  ctx.beginPath();
  ctx.ellipse(4, -12, 20, 13, -0.25, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, 2, -13, 20, ['#ffe9ad', '#d8a63c', '#80571a']);
  ctx.fill();
  stroke(ctx, p.outline, 3);
  shine(ctx, -4, -18, 7, 3.2, -0.3, 0.8);
  face(ctx, mood, p, {
    eyes: [
      { x: -12, y: 0, rx: 8, ry: 9 },
      { x: 5, y: -1, rx: 7, ry: 8.4 },
    ],
    mouth: { x: -8, y: 14 },
    lips: 'bite',
    scale: 0.72,
  });
}

function paintGrip(ctx: Ctx): void {
  const p = FLY;
  for (const [x, knee] of [
    [-24, -20],
    [20, 20],
    [-6, -9],
    [8, 12],
  ] as const) {
    jointedLeg(ctx, [{ x, y: -12 }, { x: knee, y: 4 }, { x: knee * 0.2, y: 14 }], 4.6, p.skin[2], p.outline);
  }
}

/** El saco de lona, abierto por arriba y atado con una cuerda que cuelga de las patas. */
function paintSack(ctx: Ctx): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [color, width] of [
    [STREET.outline, 6.4],
    ['#e9d5a4', 3],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(-27, 28);
    ctx.lineTo(0, 0);
    ctx.lineTo(27, 28);
    stroke(ctx, color, width);
  }
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(-30, 28);
    ctx.quadraticCurveTo(0, 36, 30, 28);
    ctx.bezierCurveTo(42, 50, 38, 72, 16, 74);
    ctx.quadraticCurveTo(0, 78, -16, 74);
    ctx.bezierCurveTo(-38, 72, -42, 50, -30, 28);
    ctx.closePath();
  };
  path();
  ctx.fillStyle = linear(ctx, -30, 28, 24, 76, ['#f0ddb2', '#c6a56c', '#7f6238']);
  ctx.fill();
  stroke(ctx, STREET.outline, 3.2);
  // Un remiendo y las costuras.
  ctx.beginPath();
  ctx.rect(2, 48, 18, 15);
  ctx.fillStyle = '#9db27a';
  ctx.fill();
  stroke(ctx, STREET.outline, 2);
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(-29, 35);
  ctx.quadraticCurveTo(0, 43, 29, 35);
  stroke(ctx, 'rgba(80, 55, 25, 0.8)', 2.2);
  ctx.setLineDash([]);
}

/** Una tuerca hexagonal con su agujero. El 0, 0 es su centro. */
function paintNut(ctx: Ctx): void {
  const hex = (r: number) => {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.2;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
  };
  ctx.lineJoin = 'round';
  hex(17);
  ctx.fillStyle = linear(ctx, -14, -14, 14, 14, STREET.steel);
  ctx.fill();
  stroke(ctx, STREET.outline, 3.2);
  circle(ctx, 0, 0, 7.5, STREET.outline);
  circle(ctx, 0.8, 1, 5, '#39425a');
  ellipse(ctx, -7, -9, 4.6, 2, 'rgba(255, 255, 255, 0.85)', -0.6);
}

const WING = { fill: ['rgba(236, 255, 246, 0.84)', 'rgba(190, 238, 222, 0.64)', 'rgba(140, 208, 190, 0.8)'], vein: 'rgba(24, 90, 76, 0.5)', outline: '#1f5a4e' } as const;

export const DRAGONFLY: FlyerDesign = {
  id: 'dragonfly',
  letter: 'B',
  name: 'Libélula con un saco de tuercas',
  about:
    'Una libélula larga, con cuatro alas finas que baten sin parar. Del saco de lona asoman tres tuercas y tira una cada vez. Es la más ligera y la que menos tapa, pero las tuercas son pequeñas y grises: se ven menos al caer.',
  palette: FLY,
  size: 0.88,
  body: { width: 208, height: 80, cx: 52, cy: 38, at: { x: 0, y: 0 }, paint: paintBody },
  head: { width: 76, height: 72, cx: 38, cy: 40, at: { x: -48, y: 2 }, paint: paintHead },
  wing: { width: 60, height: 122, cx: 30, cy: 114, paint: (ctx) => membrane(ctx, 104, 21, WING, 2) },
  wings: [
    { x: 6, y: -20, angle: 58, swing: 20, phase: 0.5, scale: 0.88, far: true },
    { x: -14, y: -20, angle: 8, swing: 22, phase: 0.2, scale: 0.94, far: true },
    { x: 8, y: -14, angle: 74, swing: 20, phase: 0.3, scale: 0.92 },
    { x: -10, y: -16, angle: 26, swing: 22, phase: 0 },
  ],
  flap: { hz: 9, squash: 0.35 },
  grip: { width: 84, height: 56, cx: 42, cy: 24, at: { x: -8, y: 26 }, paint: paintGrip },
  cargo: {
    at: { x: -8, y: 38 },
    rig: { width: 96, height: 92, cx: 48, cy: 8, at: { x: 0, y: 0 }, front: true, paint: paintSack },
    load: { width: 44, height: 44, cx: 22, cy: 22, paint: paintNut },
    spots: [
      { x: 1, y: 20, angle: 10 },
      { x: 16, y: 27, angle: 34 },
      { x: -15, y: 27, angle: -14 },
    ],
    spin: 540,
    swing: 6,
  },
  bob: 5,
  medal: { x: 22, y: -18 },
  hitBox: { left: -84, right: 140, top: -96, bottom: 122 },
};
