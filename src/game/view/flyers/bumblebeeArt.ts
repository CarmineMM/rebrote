/**
 * El abejorro con conos de obra (T-117, DR-03: la C), sin Phaser. Una propuesta de la galeria, no la del juego: gordo, peludo y con alas
 * demasiado pequenas para lo que pesa; de las patas le cuelga una pila de tres conos y suelta el de abajo.
 *
 * No es la abeja de Melissa (T-065): redondo, con collar amarillo, franjas anchas y la cola blanca de los abejorros.
 */
import { jointedLeg, freckles, stroke } from '../bugArt';
import { circle, ellipse, type Ctx } from '../canvasKit';
import type { CityMood, CityPalette } from '../cityTroops/design';
import { STREET, face, feeler, shine, tube } from '../cityTroops/kit';
import { band, furBall, membrane, tufts } from './artKit';
import type { FlyerDesign } from './design';

const BEE: CityPalette = {
  outline: '#2f1d17',
  skin: ['#fff0b0', '#f6bd38', '#a9691a'],
  accent: '#43302e',
  belly: '#fff6e2',
  cheek: 'rgba(255, 120, 130, 0.6)',
  led: '#c9ff6a',
};

function paintBody(ctx: Ctx): void {
  const p = BEE;
  furBall(ctx, { x: 12, y: 0, rx: 54, ry: 43, tufts: 26, depth: 7 }, p.skin, p.outline, () => {
    band(ctx, -16, 6, 12, 60, p.accent);
    band(ctx, 27, 46, 13, 60, p.accent);
    band(ctx, 48, 96, 14, 60, p.belly);
    // El bulto: sombra abajo y luz arriba, por encima de las franjas.
    const g = ctx.createLinearGradient(0, -46, 8, 48);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.32)');
    g.addColorStop(0.42, 'rgba(255, 255, 255, 0)');
    g.addColorStop(1, 'rgba(47, 22, 16, 0.5)');
    ctx.fillStyle = g;
    ctx.fillRect(-60, -60, 160, 120);
  });
  tufts(ctx, 'rgba(255, 250, 215, 0.75)', [
    [-34, -20],
    [-28, -6],
    [12, -30],
    [16, -14],
    [17, 4],
  ]);
  tufts(ctx, 'rgba(255, 255, 255, 0.28)', [
    [-8, -30],
    [-4, -14],
    [37, -24],
    [40, -8],
  ]);
  freckles(ctx, p.led, [
    [0, 10, 6],
    [8, 20, 4],
    [43, 12, 5],
  ]);
  shine(ctx, -10, -30, 17, 6, -0.3, 0.4);
}

function paintHead(ctx: Ctx, mood: CityMood): void {
  const p = BEE;
  feeler(ctx, [{ x: -8, y: -20 }, { x: -18, y: -40 }, { x: -36, y: -38 }], p.outline, 3.6, p.skin[0]);
  feeler(ctx, [{ x: 8, y: -22 }, { x: 2, y: -44 }, { x: -16, y: -50 }], p.outline, 3.6, p.skin[0]);
  furBall(ctx, { x: 0, y: 0, rx: 28, ry: 25, tufts: 17, depth: 5 }, p.skin, p.outline, () => {
    // El flequillo oscuro, que baja entre los ojos.
    ctx.beginPath();
    ctx.moveTo(-26, -34);
    ctx.lineTo(34, -34);
    ctx.lineTo(34, -4);
    ctx.quadraticCurveTo(18, -16, 4, -13);
    ctx.quadraticCurveTo(-3, -4, -7, -13);
    ctx.quadraticCurveTo(-18, -17, -30, -11);
    ctx.closePath();
    ctx.fillStyle = p.accent;
    ctx.fill();
  });
  face(ctx, mood, p, {
    eyes: [
      { x: -14, y: -2, rx: 8.5, ry: 10 },
      { x: 5, y: -3, rx: 7.5, ry: 9 },
    ],
    mouth: { x: -11, y: 14 },
    lips: 'pucker',
    scale: 0.86,
  });
}

/** Cuatro patas cortas que se juntan en el gancho. */
function paintGrip(ctx: Ctx): void {
  const p = BEE;
  for (const [x, knee] of [
    [-24, -20],
    [30, 24],
    [-10, -11],
    [16, 14],
  ] as const) {
    jointedLeg(ctx, [{ x, y: -10 }, { x: knee, y: 6 }, { x: knee * 0.14, y: 15 }], 6, p.accent, p.outline);
  }
}

/** Una cuerda corta con su gancho, que se mete por la punta del cono de arriba. */
function paintRope(ctx: Ctx): void {
  ctx.lineCap = 'round';
  for (const [color, width] of [
    [STREET.outline, 8],
    ['#e9d5a4', 4.4],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(0, 15);
    stroke(ctx, color, width);
  }
  circle(ctx, 0, 0, 7, STREET.outline);
  circle(ctx, 0, 0, 4.4, STREET.steel[1]);
  circle(ctx, 0, 0, 2, STREET.outline);
}

const CONE = { half: 22, tip: 5, base: 28 } as const;

/** Un cono de obra de pie: naranja con dos franjas blancas y su base cuadrada. El 0, 0 es su centro. */
export function paintCone(ctx: Ctx): void {
  const { half, tip, base } = CONE;
  ctx.lineJoin = 'round';
  // La base, vista algo desde arriba.
  ctx.beginPath();
  ctx.moveTo(-base + 3, half - 7);
  ctx.lineTo(base - 3, half - 7);
  ctx.lineTo(base, half + 1);
  ctx.quadraticCurveTo(0, half + 6, -base, half + 1);
  ctx.closePath();
  ctx.fillStyle = tube(ctx, -base, base, ['#ff9a4a', '#ee6414', '#a63a08']);
  ctx.fill();
  stroke(ctx, STREET.outline, 3);
  const wide = 17;
  /** Lo ancho del cono a la altura `t` (0 arriba, 1 abajo). */
  const at = (t: number) => tip + (wide - tip) * t;
  const y = (t: number) => -half + (half * 2 - 7) * t;
  const cut = (t0: number, t1: number) => {
    ctx.beginPath();
    ctx.moveTo(-at(t0), y(t0));
    ctx.quadraticCurveTo(0, y(t0) + 3, at(t0), y(t0));
    ctx.lineTo(at(t1), y(t1));
    ctx.quadraticCurveTo(0, y(t1) + 5, -at(t1), y(t1));
    ctx.closePath();
  };
  cut(0, 1);
  ctx.fillStyle = tube(ctx, -wide, wide, ['#ffb06a', '#fb7420', '#b8450c']);
  ctx.fill();
  for (const [t0, t1] of [
    [0.24, 0.42],
    [0.6, 0.8],
  ] as const) {
    cut(t0, t1);
    ctx.fillStyle = tube(ctx, -wide, wide, ['#ffffff', '#f3f1ea', '#b9b4aa']);
    ctx.fill();
  }
  cut(0, 1);
  stroke(ctx, STREET.outline, 3);
  ellipse(ctx, 0, -half + 1, tip - 1, 2, STREET.outline);
}

const WING = { fill: ['rgba(240, 250, 255, 0.86)', 'rgba(205, 230, 240, 0.72)', 'rgba(170, 205, 222, 0.8)'], vein: 'rgba(70, 90, 110, 0.55)', outline: '#3b4a5c' } as const;

export const BUMBLEBEE: FlyerDesign = {
  id: 'bumblebee',
  letter: 'C',
  name: 'Abejorro con conos de obra',
  about:
    'Un abejorro gordo y peludo, con alas pequeñas para lo que pesa. Le cuelga una pila de tres conos de obra y suelta el de abajo: siempre se ve cuántos le quedan. El cono cae de punta y su naranja se ve sobre cualquier suelo.',
  palette: BEE,
  size: 0.92,
  body: { width: 156, height: 120, cx: 66, cy: 60, at: { x: 0, y: 0 }, paint: paintBody },
  head: { width: 100, height: 104, cx: 56, cy: 66, at: { x: -46, y: 5 }, paint: paintHead },
  wing: { width: 84, height: 96, cx: 42, cy: 88, paint: (ctx) => membrane(ctx, 78, 34, WING) },
  wings: [
    { x: 14, y: -34, angle: 42, swing: 34, phase: 0.12, scale: 0.86, far: true },
    { x: 4, y: -34, angle: 14, swing: 34, phase: 0.04, far: true },
    { x: 24, y: -30, angle: 52, swing: 36, phase: 0.08, scale: 0.86 },
    { x: 14, y: -30, angle: 24, swing: 36, phase: 0 },
  ],
  flap: { hz: 10, squash: 0.45 },
  grip: { width: 96, height: 60, cx: 46, cy: 22, at: { x: 4, y: 38 }, paint: paintGrip },
  cargo: {
    at: { x: 5, y: 53 },
    rig: { width: 24, height: 34, cx: 12, cy: 10, at: { x: 0, y: 0 }, front: false, paint: paintRope },
    load: { width: 66, height: 60, cx: 33, cy: 29, paint: paintCone },
    spots: [
      { x: 0, y: 32 },
      { x: 0, y: 49 },
      { x: 0, y: 66 },
    ],
    spin: 180,
    swing: 5,
  },
  bob: 6,
  medal: { x: 32, y: -21 },
  hitBox: { left: -90, right: 80, top: -76, bottom: 150 },
};
