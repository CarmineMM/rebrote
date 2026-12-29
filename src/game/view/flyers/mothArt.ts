/**
 * La polilla con macetas de balcon (T-117, DR-03: la A), sin Phaser. Una propuesta de la galeria, no la del juego: alas grandes de
 * polvo con un ojo pintado, antenas de pluma y una jardinera con tres macetas.
 */
import { freckles, jointedLeg, stroke, type Point } from '../bugArt';
import { circle, ellipse, leafShape, type Ctx } from '../canvasKit';
import type { CityMood, CityPalette } from '../cityTroops/design';
import { STREET, face, shine, tube } from '../cityTroops/kit';
import { band, furBall, tufts } from './artKit';
import type { FlyerDesign } from './design';

const MOTH: CityPalette = {
  outline: '#3a2c24',
  skin: ['#fbf1de', '#cdb694', '#84694b'],
  accent: '#93765a',
  belly: '#fff8ea',
  cheek: 'rgba(255, 130, 150, 0.55)',
  led: '#c9ff6a',
};

function paintBody(ctx: Ctx): void {
  const p = MOTH;
  // El abdomen, largo y a rayas, y el cuello de pelo.
  furBall(ctx, { x: 34, y: 8, rx: 46, ry: 23, tufts: 22, depth: 5 }, p.skin, p.outline, () => {
    for (const x of [24, 42, 60]) band(ctx, x, x + 8, 7, 40, p.accent);
  });
  furBall(ctx, { x: -14, y: 0, rx: 33, ry: 31, tufts: 20, depth: 8 }, p.skin, p.outline);
  tufts(ctx, 'rgba(255, 255, 255, 0.75)', [
    [-32, -12],
    [-20, -20],
    [-24, 2],
    [-8, -8],
  ]);
  freckles(ctx, p.led, [
    [52, 4, 5],
    [70, 10, 4],
    [36, 14, 4],
  ]);
  shine(ctx, -20, -18, 11, 4.6);
}

/** Antena de pluma: el eje y sus barbas a los dos lados. */
function plume(ctx: Ctx, from: Point, bend: Point, to: Point, color: string, fill: string): void {
  ctx.lineCap = 'round';
  const at = (t: number): Point => ({
    x: (1 - t) ** 2 * from.x + 2 * (1 - t) * t * bend.x + t * t * to.x,
    y: (1 - t) ** 2 * from.y + 2 * (1 - t) * t * bend.y + t * t * to.y,
  });
  for (const [paint, width] of [
    [color, 5.4],
    [fill, 2.4],
  ] as const) {
    for (let i = 2; i <= 9; i++) {
      const p = at(i / 9);
      const barb = 11 * Math.sin((i / 9) * Math.PI * 0.85) + 2;
      ctx.beginPath();
      ctx.moveTo(p.x - 3, p.y - barb);
      ctx.lineTo(p.x, p.y);
      ctx.lineTo(p.x - 3, p.y + barb);
      stroke(ctx, paint, width);
    }
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.quadraticCurveTo(bend.x, bend.y, to.x, to.y);
    stroke(ctx, paint, width + 0.8);
  }
}

function paintHead(ctx: Ctx, mood: CityMood): void {
  const p = MOTH;
  plume(ctx, { x: 6, y: -18 }, { x: 0, y: -42 }, { x: -22, y: -56 }, p.outline, p.skin[1]);
  plume(ctx, { x: -8, y: -16 }, { x: -20, y: -34 }, { x: -46, y: -38 }, p.outline, p.skin[0]);
  furBall(ctx, { x: 0, y: 0, rx: 26, ry: 23, tufts: 16, depth: 5 }, p.skin, p.outline);
  face(ctx, mood, p, {
    eyes: [
      { x: -13, y: -3, rx: 9.5, ry: 10.5 },
      { x: 6, y: -4, rx: 8, ry: 9.5 },
    ],
    mouth: { x: -11, y: 12 },
    lips: 'pucker',
    scale: 0.8,
  });
}

/** Un ala de polvo: abanico ancho con dos cenefas y un ojo pintado, el que asusta a los pajaros. */
function paintWing(ctx: Ctx): void {
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-26, -34, -34, -84, -20, -112);
    ctx.quadraticCurveTo(-6, -122, 14, -110);
    ctx.quadraticCurveTo(26, -112, 38, -96);
    ctx.quadraticCurveTo(52, -90, 54, -70);
    ctx.quadraticCurveTo(62, -52, 48, -34);
    ctx.quadraticCurveTo(24, -8, 0, 0);
    ctx.closePath();
  };
  ctx.lineJoin = 'round';
  path();
  const g = ctx.createRadialGradient(0, 0, 8, 6, -56, 92);
  g.addColorStop(0, '#8d7152');
  g.addColorStop(0.45, '#d9c39d');
  g.addColorStop(1, '#a88a66');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  path();
  ctx.clip();
  for (const [r, color, width] of [
    [100, '#6d533b', 7],
    [84, '#f5e8cd', 5],
    [40, '#8a6c4d', 6],
  ] as const) {
    ctx.beginPath();
    ctx.arc(0, 0, r, Math.PI * 1.1, Math.PI * 2.1);
    stroke(ctx, color, width);
  }
  circle(ctx, 14, -64, 15, '#5d4632');
  circle(ctx, 14, -64, 11, '#f0c75a');
  circle(ctx, 13, -64, 6.5, '#2c2018');
  circle(ctx, 10, -67, 2.4, '#ffffff');
  ctx.restore();
  path();
  stroke(ctx, MOTH.outline, 3.2);
}

function paintGrip(ctx: Ctx): void {
  const p = MOTH;
  for (const [x, foot] of [
    [-26, -34],
    [24, 34],
    [-12, -20],
    [12, 22],
  ] as const) {
    jointedLeg(ctx, [{ x, y: -14 }, { x: foot * 1.15, y: 0 }, { x: foot, y: 14 }], 5, p.skin[2], p.outline);
  }
}

/** La jardinera de hierro de un balcon: dos ganchos, la barra de arriba y la de abajo con sus barrotes. */
function paintPlanter(ctx: Ctx): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const path = () => {
    ctx.beginPath();
    for (const x of [-34, 34]) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x * 1.25, 12);
    }
    ctx.rect(-50, 12, 100, 30);
    for (const x of [-34, -17, 0, 17, 34]) {
      ctx.moveTo(x, 12);
      ctx.lineTo(x, 42);
    }
  };
  path();
  stroke(ctx, STREET.outline, 7);
  path();
  stroke(ctx, STREET.iron[0], 3);
}

/** Una maceta de barro con un brote mustio. El 0, 0 es su centro. */
function paintPot(ctx: Ctx): void {
  for (const [angle, length] of [
    [-1.2, 17],
    [-1.9, 15],
    [-1.55, 21],
  ] as const) {
    leafShape(ctx, 0, -13, length, 6, angle);
    ctx.fillStyle = '#8fae4a';
    ctx.fill();
    stroke(ctx, '#33451a', 2.2);
  }
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -8);
  ctx.lineTo(14, -8);
  ctx.lineTo(10, 18);
  ctx.quadraticCurveTo(0, 21, -10, 18);
  ctx.closePath();
  ctx.fillStyle = tube(ctx, -14, 14, ['#f2b48e', '#c8744a', '#7e3f22']);
  ctx.fill();
  stroke(ctx, STREET.outline, 3);
  ctx.beginPath();
  ctx.rect(-17, -14, 34, 9);
  ctx.fillStyle = tube(ctx, -17, 17, ['#f8c4a0', '#d5825a', '#8b4828']);
  ctx.fill();
  stroke(ctx, STREET.outline, 3);
  ellipse(ctx, -6, 4, 2.4, 6, 'rgba(255, 255, 255, 0.35)');
}

export const MOTH_DESIGN: FlyerDesign = {
  id: 'moth',
  letter: 'A',
  name: 'Polilla con macetas de balcón',
  about:
    'Una polilla de alas anchas y lentas, con un ojo pintado en cada una y antenas de pluma. Lleva una jardinera de hierro con tres macetas. Es la que más se ve de lejos, y también la que más tapa lo que hay detrás.',
  palette: MOTH,
  size: 0.86,
  body: { width: 160, height: 96, cx: 62, cy: 46, at: { x: 0, y: 0 }, paint: paintBody },
  head: { width: 104, height: 108, cx: 64, cy: 74, at: { x: -42, y: 0 }, paint: paintHead },
  wing: { width: 112, height: 136, cx: 44, cy: 126, paint: paintWing },
  wings: [
    { x: 6, y: -20, angle: 40, swing: 26, phase: 0.06, scale: 0.78, far: true },
    { x: -8, y: -20, angle: -4, swing: 28, phase: 0.03, scale: 0.94, far: true },
    { x: 16, y: -12, angle: 58, swing: 26, phase: 0.03, scale: 0.8 },
    { x: 2, y: -14, angle: 14, swing: 30, phase: 0 },
  ],
  flap: { hz: 3, squash: 0.6 },
  grip: { width: 110, height: 60, cx: 55, cy: 26, at: { x: 2, y: 34 }, paint: paintGrip },
  cargo: {
    at: { x: 2, y: 48 },
    rig: { width: 116, height: 60, cx: 58, cy: 8, at: { x: 0, y: 0 }, front: true, paint: paintPlanter },
    load: { width: 64, height: 72, cx: 32, cy: 44, paint: paintPot },
    spots: [
      { x: 33, y: 20 },
      { x: 0, y: 20 },
      { x: -33, y: 20 },
    ],
    spin: 160,
    swing: 4,
  },
  bob: 9,
  medal: { x: 25, y: -15 },
  hitBox: { left: -90, right: 100, top: -110, bottom: 96 },
};
