/**
 * Las tres propuestas de la que dispara (T-091, TC-04), sin Phaser: el escarabajo bombardero con un bote de espray de
 * abdomen, la chinche con un extintor y la arana con un surtidor de gasolina.
 *
 * Todas llevan un tubo que apunta hacia delante, por encima o al lado de la cabeza: es lo que dice "esta dispara" en la
 * silueta. El extintor va cromado y el surtidor en crema: el rojo es del quemado.
 */
import { freckles, jointedLeg, radial, roundRect, stroke } from '../bugArt';
import { circle, ellipse, type Ctx } from '../canvasKit';
import type { CityMood, CityPalette, CityTroopDesign } from './design';
import { STREET, blob, face, feeler, rivet, shine, tube } from './kit';

// ---------------------------------------------------------------------------
// A: escarabajo bombardero con bote de espray

const BOMBARDIER: CityPalette = {
  outline: '#43300f',
  skin: ['#fff0ae', '#dcb24a', '#80601c'],
  accent: '#a47c28',
  belly: '#fff6d2',
  cheek: 'rgba(255, 110, 160, 0.6)',
  led: '#c9ff6a',
};

/** Pintura del bote: rosa de grafiti. No es de ningun estado y no hay otra tropa de la ciudad de ese color. */
const PAINT = ['#ffd0ea', '#ff5fb0', '#b02a75'] as const;

function paintBombardierBody(ctx: Ctx): void {
  const p = BOMBARDIER;
  // Torax y la cuna del abdomen, donde encaja el bote.
  ctx.beginPath();
  ctx.moveTo(-34, 6);
  ctx.quadraticCurveTo(-30, 26, 10, 27);
  ctx.quadraticCurveTo(66, 27, 78, 2);
  ctx.quadraticCurveTo(70, -8, 50, -6);
  ctx.lineTo(-20, -14);
  ctx.closePath();
  ctx.fillStyle = radial(ctx, 10, 0, 74, p.skin);
  ctx.fill();
  stroke(ctx, p.outline, 3.4);
  for (const x of [14, 34, 54]) {
    ctx.beginPath();
    ctx.moveTo(x, 6);
    ctx.quadraticCurveTo(x + 6, 14, x + 1, 24);
    stroke(ctx, p.accent, 3.2);
  }
  blob(ctx, -26, -4, 26, 22, p.skin, p.outline, 0.1);
  freckles(ctx, p.led, [
    [44, 10, 4.6],
    [62, 6, 3.6],
  ]);
}

function paintBombardierHead(ctx: Ctx, mood: CityMood): void {
  const p = BOMBARDIER;
  feeler(ctx, [{ x: -12, y: -18 }, { x: -34, y: -36 }, { x: -50, y: -30 }], p.outline, 3.4, p.skin[0]);
  feeler(ctx, [{ x: -20, y: -10 }, { x: -44, y: -18 }, { x: -56, y: -8 }], p.outline, 3.4, p.skin[0]);
  blob(ctx, 0, 0, 31, 26, p.skin, p.outline);
  face(ctx, mood, p, {
    eyes: [
      { x: -14, y: -4, rx: 10, ry: 11 },
      { x: 8, y: -5, rx: 8.5, ry: 10 },
    ],
    mouth: { x: -14, y: 14 },
    lips: 'pucker',
  });
  // Un churrete de pintura en el moflete.
  ellipse(ctx, 18, 9, 5.5, 3.6, PAINT[1], 0.4);
  circle(ctx, 24, 15, 2.2, PAINT[1]);
  shine(ctx, -10, -19, 9, 3.2);
}

/** Bote de espray de pie, por el centro de su base: cuerpo blanco con su faja de color, hombro de metal y boquilla. */
function paintSprayCan(ctx: Ctx): void {
  const r = 25;
  ctx.lineJoin = 'round';
  roundRect(ctx, -r, -84, r * 2, 84, 7);
  ctx.fillStyle = tube(ctx, -r, r, ['#ffffff', '#eef1f6', '#a3adbe']);
  ctx.fill();
  stroke(ctx, STREET.outline, 3.4);
  // Faja de color con una salpicadura: nada de letras.
  ctx.fillStyle = tube(ctx, -r, r, PAINT);
  ctx.fillRect(-r + 1.6, -58, r * 2 - 3.2, 34);
  for (const [x, y, s] of [
    [-6, -41, 9],
    [6, -47, 5],
    [8, -35, 4],
    [-15, -34, 3],
  ] as const) {
    circle(ctx, x, y, s, '#ffffff');
  }
  // Aros de metal arriba y abajo.
  for (const y of [-84, -7]) {
    roundRect(ctx, -r - 2, y, r * 2 + 4, 8, 3);
    ctx.fillStyle = tube(ctx, -r, r, STREET.chrome);
    ctx.fill();
    stroke(ctx, STREET.outline, 2.6);
  }
  ctx.beginPath();
  ctx.moveTo(-r + 2, -84);
  ctx.quadraticCurveTo(-r + 4, -99, -9, -102);
  ctx.lineTo(9, -102);
  ctx.quadraticCurveTo(r - 4, -99, r - 2, -84);
  ctx.closePath();
  ctx.fillStyle = tube(ctx, -r, r, STREET.chrome);
  ctx.fill();
  stroke(ctx, STREET.outline, 3);
  // Boquilla, con el agujero mirando hacia delante.
  roundRect(ctx, -10, -119, 20, 18, 5);
  ctx.fillStyle = tube(ctx, -10, 10, PAINT);
  ctx.fill();
  stroke(ctx, STREET.outline, 3);
  circle(ctx, -8, -111, 3.4, STREET.outline);
  shine(ctx, -13, -68, 3.4, 12, 0, 0.8);
}

function midLeg(p: CityPalette, reach: number, width = 6.5): (ctx: Ctx) => void {
  return (ctx) => {
    const foot = { x: -7, y: reach };
    jointedLeg(ctx, [{ x: 0, y: 0 }, { x: -13, y: reach * 0.36 }, foot], width, p.skin[1], p.outline);
    ellipse(ctx, foot.x - 2, foot.y, 5.4, 3.2, p.skin[2]);
  };
}

/** El bote va tumbado hacia delante: la base, atras y abajo; la boquilla, por encima de la cabeza. */
const CAN_TILT = -52;

const SPRAY_BEETLE: CityTroopDesign = {
  id: 'sprayBeetle',
  role: 'sprayer',
  letter: 'A',
  name: 'Bombardero de espray',
  about: 'Un escarabajo bombardero con un bote de espray por abdomen: los de verdad disparan un chorro. Agita el bote antes de disparar (ese es el aviso) y suelta una nube de pintura rosa. Al caer, el bote sale zumbando.',
  palette: BOMBARDIER,
  size: 1,
  body: { width: 170, height: 80, cx: 64, cy: 38, at: { x: 0, y: -40 }, paint: paintBombardierBody },
  head: { width: 120, height: 100, cx: 72, cy: 58, at: { x: -58, y: -50 }, paint: paintBombardierHead },
  gear: {
    width: 230,
    height: 200,
    cx: 130,
    cy: 150,
    at: { x: 54, y: -2 },
    follows: 'body',
    layer: 'middle',
    wears: 1,
    paint: (ctx) => {
      ctx.rotate((CAN_TILT * Math.PI) / 180);
      paintSprayCan(ctx);
    },
  },
  leg: { width: 44, height: 50, cx: 28, cy: 10, paint: midLeg(BOMBARDIER, 26) },
  legs: [
    { x: -30, y: -28, far: true, phase: 0.5 },
    { x: 0, y: -26, far: true, phase: 0 },
    { x: 34, y: -26, far: true, phase: 0.5, flip: true },
    { x: -38, y: -25, far: false, phase: 0 },
    { x: -8, y: -23, far: false, phase: 0.5 },
    { x: 28, y: -23, far: false, phase: 0, flip: true },
  ],
  gait: { perCell: 2.8, bob: 2.6, sway: 1.8, squash: 0, legSwing: 22 },
  fall: 'rocket',
  muzzle: { x: -44, y: -116 },
  shot: 'paint',
  medal: { x: 26, y: 24 },
  back: { x: 44, y: -40 },
  hitBox: { left: -104, right: 92, top: -132, bottom: 8 },
};

// ---------------------------------------------------------------------------
// B: chinche con extintor

const STINKBUG: CityPalette = {
  outline: '#38291c',
  skin: ['#f1ddbb', '#b9956a', '#6a4d33'],
  accent: '#7f5f40',
  belly: '#fbeed6',
  cheek: 'rgba(255, 130, 150, 0.55)',
  led: '#c9ff6a',
};

function paintStinkbugBody(ctx: Ctx): void {
  const p = STINKBUG;
  // Cuerpo de escudo: hombros en punta delante y el borde a rayas, como las de verdad.
  const shape = () => {
    ctx.beginPath();
    ctx.moveTo(-52, 4);
    ctx.lineTo(-44, -26);
    ctx.quadraticCurveTo(10, -46, 60, -18);
    ctx.quadraticCurveTo(88, -2, 84, 14);
    ctx.quadraticCurveTo(20, 34, -44, 20);
    ctx.closePath();
  };
  ctx.lineJoin = 'round';
  shape();
  ctx.fillStyle = radial(ctx, 6, -8, 82, p.skin);
  ctx.fill();
  stroke(ctx, p.outline, 3.6);
  ctx.save();
  shape();
  ctx.clip();
  for (let i = 0; i < 7; i++) {
    const x = -34 + i * 18;
    ctx.beginPath();
    ctx.moveTo(x, 10);
    ctx.lineTo(x + 9, 10);
    ctx.lineTo(x + 7, 32);
    ctx.lineTo(x - 2, 32);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? p.outline : p.belly;
    ctx.globalAlpha = 0.75;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  // El triangulo del lomo.
  ctx.beginPath();
  ctx.moveTo(-34, -28);
  ctx.lineTo(18, -36);
  ctx.lineTo(48, 2);
  ctx.closePath();
  stroke(ctx, p.accent, 3);
  freckles(ctx, p.led, [
    [64, -4, 5],
    [54, 6, 3.6],
  ]);
}

function paintStinkbugHead(ctx: Ctx, mood: CityMood): void {
  const p = STINKBUG;
  feeler(ctx, [{ x: -8, y: -16 }, { x: -24, y: -40 }, { x: -46, y: -42 }], p.outline, 4);
  feeler(ctx, [{ x: 8, y: -18 }, { x: 0, y: -44 }, { x: -18, y: -54 }], p.outline, 4);
  // Bandas claras en las antenas: es lo que tienen las de verdad.
  circle(ctx, -28, -36, 2.6, p.belly);
  circle(ctx, -3, -43, 2.6, p.belly);
  blob(ctx, 0, 0, 29, 24, p.skin, p.outline);
  face(ctx, mood, p, {
    eyes: [
      { x: -13, y: -3, rx: 9.5, ry: 10 },
      { x: 8, y: -4, rx: 8, ry: 9 },
    ],
    mouth: { x: -13, y: 13 },
    lips: 'pucker',
  });
  shine(ctx, -8, -17, 8, 3);
}

/** Extintor cromado de pie, por su base: panza redonda, cincha, valvula con su manometro y la maneta. */
function paintExtinguisher(ctx: Ctx): void {
  const r = 25;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-r, 0);
  ctx.lineTo(-r, -66);
  ctx.quadraticCurveTo(-r, -90, -8, -92);
  ctx.lineTo(8, -92);
  ctx.quadraticCurveTo(r, -90, r, -66);
  ctx.lineTo(r, 0);
  ctx.quadraticCurveTo(0, 9, -r, 0);
  ctx.closePath();
  ctx.fillStyle = tube(ctx, -r, r, STREET.chrome);
  ctx.fill();
  stroke(ctx, STREET.outline, 3.6);
  // Etiqueta amarilla con una llama tachada dibujada, sin letras.
  roundRect(ctx, -15, -58, 30, 30, 5);
  ctx.fillStyle = STREET.yellow[1];
  ctx.fill();
  stroke(ctx, STREET.outline, 2.2);
  ctx.beginPath();
  ctx.moveTo(0, -53);
  ctx.quadraticCurveTo(11, -42, 5, -34);
  ctx.quadraticCurveTo(0, -31, -5, -34);
  ctx.quadraticCurveTo(-10, -42, 0, -53);
  ctx.fillStyle = STREET.outline;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-11, -54);
  ctx.lineTo(11, -32);
  stroke(ctx, '#ffffff', 3);
  // Cincha que lo sujeta.
  ctx.fillStyle = STREET.rubber;
  ctx.fillRect(-r - 1, -20, r * 2 + 2, 9);
  // Valvula, maneta y manometro.
  roundRect(ctx, -8, -106, 16, 16, 3);
  ctx.fillStyle = STREET.iron[1];
  ctx.fill();
  stroke(ctx, STREET.outline, 2.8);
  ctx.beginPath();
  ctx.moveTo(-4, -108);
  ctx.lineTo(30, -122);
  stroke(ctx, STREET.outline, 9);
  ctx.beginPath();
  ctx.moveTo(-4, -108);
  ctx.lineTo(30, -122);
  stroke(ctx, STREET.iron[0], 4.4);
  ctx.beginPath();
  ctx.moveTo(4, -100);
  ctx.lineTo(32, -106);
  stroke(ctx, STREET.outline, 6.5);
  circle(ctx, 14, -94, 8, STREET.outline);
  circle(ctx, 14, -94, 5.8, '#ffffff');
  ctx.beginPath();
  ctx.moveTo(14, -94);
  ctx.lineTo(17, -98);
  stroke(ctx, '#2f8f4a', 2.2);
  shine(ctx, -13, -48, 3.6, 24, 0, 0.9);
}

/** Manguera y trompeta del extintor, que lleva por delante de la cara. Por donde sale la manguera de la valvula. */
function paintHorn(ctx: Ctx): void {
  ctx.lineCap = 'round';
  const hose = () => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-34, -22, -40, 10, -58, 20);
  };
  hose();
  stroke(ctx, STREET.outline, 10.5);
  hose();
  stroke(ctx, '#4a4e5e', 5.4);
  ctx.save();
  ctx.translate(-56, 19);
  ctx.rotate(-0.06);
  ctx.beginPath();
  ctx.moveTo(6, -6);
  ctx.lineTo(-34, -17);
  ctx.quadraticCurveTo(-39, 0, -34, 17);
  ctx.lineTo(6, 6);
  ctx.closePath();
  ctx.fillStyle = STREET.rubber;
  ctx.fill();
  stroke(ctx, STREET.outline, 3);
  ellipse(ctx, -34, 0, 6, 17, '#11131a');
  ctx.beginPath();
  ctx.ellipse(-34, 0, 6, 17, 0, 0, Math.PI * 2);
  stroke(ctx, '#8a90a4', 2.4);
  ctx.restore();
}

const FOAM_BUG: CityTroopDesign = {
  id: 'foamBug',
  role: 'sprayer',
  letter: 'B',
  name: 'Chinche con extintor',
  about: 'Una chinche de campo con un extintor cromado a cuestas; dispara bolas de espuma por la trompeta. El extintor no es rojo a propósito: ese color es del quemado. La espuma blanca puede recordar a la escarcha.',
  palette: STINKBUG,
  size: 1,
  body: { width: 180, height: 100, cx: 74, cy: 56, at: { x: 0, y: -38 }, paint: paintStinkbugBody },
  head: { width: 110, height: 110, cx: 62, cy: 72, at: { x: -60, y: -46 }, paint: paintStinkbugHead },
  gear: {
    width: 150,
    height: 170,
    cx: 70,
    cy: 146,
    at: { x: 30, y: -18 },
    follows: 'body',
    layer: 'middle',
    wears: 1,
    paint: (ctx) => {
      ctx.rotate(0.16);
      paintExtinguisher(ctx);
    },
  },
  tool: { width: 130, height: 90, cx: 108, cy: 40, at: { x: 38, y: -112 }, paint: paintHorn },
  leg: { width: 44, height: 46, cx: 28, cy: 10, paint: midLeg(STINKBUG, 24) },
  legs: [
    { x: -26, y: -26, far: true, phase: 0.5 },
    { x: 6, y: -26, far: true, phase: 0 },
    { x: 40, y: -26, far: true, phase: 0.5, flip: true },
    { x: -34, y: -22, far: false, phase: 0 },
    { x: 0, y: -21, far: false, phase: 0.5 },
    { x: 36, y: -22, far: false, phase: 0, flip: true },
  ],
  gait: { perCell: 2.6, bob: 2.8, sway: 1.8, squash: 0, legSwing: 20 },
  fall: 'rocket',
  muzzle: { x: -58, y: -132 },
  shot: 'foam',
  medal: { x: 28, y: 18 },
  back: { x: 58, y: -30 },
  hitBox: { left: -108, right: 92, top: -176, bottom: 8 },
};

// ---------------------------------------------------------------------------
// C: arana con surtidor de gasolina

const SPIDER: CityPalette = {
  outline: '#33121f',
  skin: ['#efa9bd', '#a44a66', '#5a2138'],
  accent: '#7c3049',
  belly: '#ffd9e2',
  cheek: 'rgba(255, 170, 190, 0.65)',
  led: '#c9ff6a',
};

/** Gasolina: verde lima, para que no parezca una llama ni moco. */
export const FUEL = ['#fbffc0', '#d8f04a', '#8aa018'] as const;

function paintSpiderBody(ctx: Ctx): void {
  const p = SPIDER;
  // Barriga redonda, medio tapada por el surtidor, y el torax delante.
  blob(ctx, 34, -4, 42, 30, p.skin, p.outline);
  blob(ctx, -20, 2, 26, 20, p.skin, p.outline);
  for (const [x, y] of [
    [58, 8],
    [44, 16],
    [66, -6],
  ] as const) {
    circle(ctx, x, y, 3.6, p.belly);
  }
}

function paintSpiderHead(ctx: Ctx, mood: CityMood): void {
  const p = SPIDER;
  blob(ctx, 0, 0, 32, 27, p.skin, p.outline);
  // Dos ojos pequenos arriba y dos grandes: cuatro bastan para que sea arana sin dar grima.
  for (const [x, y] of [
    [-10, -20],
    [8, -21],
  ] as const) {
    circle(ctx, x, y, 5.4, p.outline);
    circle(ctx, x, y, 3.8, '#ffffff');
    circle(ctx, x - 1.2, y + 0.4, 2, '#1d1030');
  }
  face(ctx, mood, p, {
    eyes: [
      { x: -14, y: -1, rx: 10, ry: 10.5 },
      { x: 9, y: -2, rx: 9, ry: 10 },
    ],
    mouth: { x: -13, y: 16 },
    lips: 'pucker',
  });
  shine(ctx, 14, -16, 7, 3, 0.4);
}

/** Surtidor antiguo de pie, por su base: caja crema redondeada con su faja, la esfera del contador y el globo encima. */
function paintPump(ctx: Ctx): void {
  ctx.lineJoin = 'round';
  roundRect(ctx, -29, -92, 58, 92, 12);
  ctx.fillStyle = tube(ctx, -29, 29, ['#fffdf2', '#f1e6c8', '#ab9a70']);
  ctx.fill();
  stroke(ctx, STREET.outline, 3.6);
  ctx.fillStyle = tube(ctx, -29, 29, ['#8fe0bd', '#3aa884', '#1f6a55']);
  ctx.fillRect(-27.4, -34, 54.8, 16);
  // El contador, con su aguja.
  circle(ctx, -2, -62, 19, STREET.outline);
  circle(ctx, -2, -62, 15.6, '#ffffff');
  for (let i = 0; i < 6; i++) {
    const a = Math.PI * (0.85 + i * 0.26);
    ctx.beginPath();
    ctx.moveTo(-2 + Math.cos(a) * 11, -62 + Math.sin(a) * 11);
    ctx.lineTo(-2 + Math.cos(a) * 14, -62 + Math.sin(a) * 14);
    stroke(ctx, STREET.outline, 1.8);
  }
  ctx.beginPath();
  ctx.moveTo(-2, -62);
  ctx.lineTo(6, -71);
  stroke(ctx, '#c02a55', 2.8);
  circle(ctx, -2, -62, 2.8, STREET.outline);
  for (const [x, y] of [
    [-21, -9],
    [21, -9],
    [21, -84],
  ] as const) {
    rivet(ctx, x, y, 2.2);
  }
  // El globo de arriba, con gasolina dentro.
  roundRect(ctx, -11, -100, 22, 10, 3);
  ctx.fillStyle = STREET.iron[1];
  ctx.fill();
  stroke(ctx, STREET.outline, 2.6);
  blob(ctx, 0, -115, 17, 17, FUEL, STREET.outline, 0, 3.2);
  shine(ctx, -6, -121, 5, 3, -0.5, 0.85);
  shine(ctx, -18, -44, 3, 20, 0, 0.7);
}

/** Pistola del surtidor con su manguera, que lleva en alto con las patas de delante. */
function paintNozzle(ctx: Ctx): void {
  ctx.lineCap = 'round';
  const hose = () => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-10, 40, -46, 34, -52, 6);
  };
  hose();
  stroke(ctx, STREET.outline, 10);
  hose();
  stroke(ctx, '#4a4e5e', 5);
  ctx.save();
  ctx.translate(-54, -2);
  // Empunadura, gatillo y cano hacia delante.
  roundRect(ctx, -12, -12, 26, 18, 6);
  ctx.fillStyle = '#3aa884';
  ctx.fill();
  stroke(ctx, STREET.outline, 3);
  ctx.beginPath();
  ctx.moveTo(-10, -6);
  ctx.quadraticCurveTo(-28, -10, -40, -2);
  stroke(ctx, STREET.outline, 12);
  ctx.beginPath();
  ctx.moveTo(-10, -6);
  ctx.quadraticCurveTo(-28, -10, -40, -2);
  stroke(ctx, STREET.steel[1], 6.4);
  ctx.restore();
}

/** Pata de arana: sube mucho antes de bajar. */
function paintSpiderLeg(ctx: Ctx): void {
  const p = SPIDER;
  jointedLeg(ctx, [{ x: 0, y: 0 }, { x: -28, y: -30 }, { x: -46, y: 32 }], 6.4, p.skin[1], p.outline);
  circle(ctx, -28, -30, 4.8, p.skin[0]);
  ellipse(ctx, -47, 32, 4.8, 3, p.skin[2]);
}

const PUMP_SPIDER: CityTroopDesign = {
  id: 'pumpSpider',
  role: 'sprayer',
  letter: 'C',
  name: 'Araña con surtidor',
  about: 'Una araña con un surtidor antiguo por barriga y la pistola en alto; dispara gotas de gasolina verde lima. Es la más cargada de detalle y la que más piezas pinta. Hay a quien las arañas le dan miedo.',
  palette: SPIDER,
  size: 0.98,
  body: { width: 170, height: 90, cx: 66, cy: 46, at: { x: 2, y: -40 }, paint: paintSpiderBody },
  head: { width: 100, height: 90, cx: 50, cy: 52, at: { x: -46, y: -50 }, paint: paintSpiderHead },
  gear: { width: 90, height: 150, cx: 45, cy: 142, at: { x: 40, y: 0 }, follows: 'body', layer: 'middle', wears: 1, paint: paintPump },
  tool: { width: 130, height: 80, cx: 112, cy: 32, at: { x: 12, y: -56 }, paint: paintNozzle },
  leg: { width: 76, height: 92, cx: 62, cy: 44, paint: paintSpiderLeg },
  legs: [
    { x: -30, y: -36, far: true, phase: 0.5, angle: 12 },
    { x: 4, y: -36, far: true, phase: 0, angle: -10 },
    { x: 40, y: -36, far: true, phase: 0.5, flip: true, angle: 14 },
    { x: 58, y: -36, far: true, phase: 0, flip: true, angle: -6 },
    { x: -36, y: -32, far: false, phase: 0, angle: 6 },
    { x: 2, y: -32, far: false, phase: 0.5, angle: -16 },
    { x: 30, y: -32, far: false, phase: 0, flip: true, angle: 20 },
    { x: 56, y: -32, far: false, phase: 0.5, flip: true, angle: 2 },
  ],
  gait: { perCell: 2.4, bob: 3.4, sway: 1.6, squash: 0, legSwing: 13 },
  fall: 'fling',
  muzzle: { x: -82, y: -100 },
  shot: 'fuel',
  medal: { x: 30, y: 12 },
  back: { x: 40, y: -40 },
  hitBox: { left: -104, right: 108, top: -176, bottom: 8 },
};

export const SPRAYER_DESIGNS: readonly CityTroopDesign[] = [SPRAY_BEETLE, FOAM_BUG, PUMP_SPIDER];
