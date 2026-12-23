/**
 * Las tres propuestas de la tropa comun de la ciudad (T-091, TC-02), sin Phaser: la hormiga con una chapa de botella de
 * casco, la cucaracha con un vaso de carton encima y el pececillo de plata con escamas de monedas.
 *
 * Es la que mas se repite: sale a decenas. Por eso son bajas, con pocas piezas y una sola textura de pata. Los objetos no
 * llevan marcas ni letras.
 */
import { freckles, jointedLeg, radial, stroke } from '../bugArt';
import { circle, ellipse, type Ctx } from '../canvasKit';
import type { CityMood, CityPalette, CityTroopDesign } from './design';
import { STREET, blob, face, feeler, shine, tube } from './kit';

/** Pata corta de bicho: cadera en 0, 0, rodilla hacia delante y el pie abajo. */
function shortLeg(p: CityPalette, reach: number, width = 6): (ctx: Ctx) => void {
  return (ctx) => {
    const foot = { x: -8, y: reach };
    jointedLeg(ctx, [{ x: 0, y: 0 }, { x: -11, y: reach * 0.32 }, foot], width, p.skin[1], p.outline);
    ellipse(ctx, foot.x - 2, foot.y, 5, 3, p.skin[2]);
  };
}

// ---------------------------------------------------------------------------
// A: hormiga con chapa de botella

const ANT: CityPalette = {
  outline: '#371f1a',
  skin: ['#f6cfb4', '#b27a62', '#653f35'],
  accent: '#87553f',
  belly: '#ffe3d2',
  cheek: 'rgba(255, 120, 150, 0.6)',
  led: '#c9ff6a',
};

function paintAntBody(ctx: Ctx): void {
  const p = ANT;
  // Abdomen gordo con sus anillos, detras; el nudo y el torax, delante.
  blob(ctx, 46, -10, 40, 32, p.skin, p.outline, -0.12);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(46, -10, 38, 30, -0.12, 0, Math.PI * 2);
  ctx.clip();
  for (const x of [34, 56, 74]) {
    ctx.beginPath();
    ctx.ellipse(x + 26, -8, 34, 44, -0.1, Math.PI * 0.62, Math.PI * 1.38);
    stroke(ctx, p.accent, 4);
  }
  ctx.restore();
  blob(ctx, 0, -2, 11, 11, p.skin, p.outline);
  blob(ctx, -22, -4, 24, 18, p.skin, p.outline, 0.08);
  shine(ctx, 34, -26, 16, 6);
  shine(ctx, -28, -12, 8, 3.4);
  freckles(ctx, p.led, [
    [52, -18, 5],
    [64, -6, 4],
    [44, -2, 3],
  ]);
}

function paintAntHead(ctx: Ctx, mood: CityMood): void {
  const p = ANT;
  // Antenas acodadas: salen por debajo del borde de la chapa.
  feeler(ctx, [{ x: -20, y: -12 }, { x: -36, y: -34 }, { x: -52, y: -26 }, { x: -53, y: -25 }], p.outline, 3.6, p.skin[0]);
  feeler(ctx, [{ x: 2, y: -16 }, { x: -10, y: -42 }, { x: -28, y: -46 }, { x: -29, y: -46 }], p.outline, 3.6, p.skin[0]);
  // Pinzas pequenas, abiertas al morder.
  const open = mood === 'attack' ? 0.55 : 0.12;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(-26, 14);
    ctx.rotate(side * open);
    ctx.beginPath();
    ctx.moveTo(4, side * 2);
    ctx.quadraticCurveTo(-14, side * 3, -13, side * 12);
    ctx.quadraticCurveTo(-4, side * 8, 6, side * 9);
    ctx.closePath();
    ctx.fillStyle = p.skin[2];
    ctx.fill();
    stroke(ctx, p.outline, 2.2);
    ctx.restore();
  }
  blob(ctx, 0, 0, 34, 29, p.skin, p.outline, -0.08);
  face(ctx, mood, p, {
    eyes: [
      { x: -16, y: -2, rx: 9.5, ry: 11 },
      { x: 6, y: -3, rx: 8.5, ry: 10 },
    ],
    mouth: { x: -14, y: 17 },
    lips: 'bite',
  });
}

/** Chapa de botella: la tapa esmaltada, ancha y baja, y los picos doblados del borde. Se coloca por su base. */
function paintCap(ctx: Ctx): void {
  const teeth = 8;
  // Mas ancha que la cabeza, con los picos hacia fuera: es lo que se reconoce en la silueta.
  const [top, bottom] = [36, 50];
  /** Borde de abajo en `t` (0 a 1), que se curva porque se ve algo desde arriba. */
  const rim = (t: number) => ({ x: -bottom + t * bottom * 2, y: -1 + 9 * Math.sin(t * Math.PI) });
  /** De -1 (izquierda) a 1 (derecha): los picos de los lados se abren. */
  const t = (i: number) => ((i + 0.5) / teeth) * 2 - 1;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-top, -16);
  ctx.lineTo(rim(0).x, rim(0).y);
  for (let i = 0; i < teeth; i++) {
    const mid = rim((i + 0.5) / teeth);
    const next = rim((i + 1) / teeth);
    ctx.quadraticCurveTo(mid.x + (t(i) * 4), mid.y + 14, next.x, next.y - 4);
  }
  ctx.lineTo(top, -16);
  ctx.closePath();
  ctx.fillStyle = tube(ctx, -bottom, bottom, STREET.yellow);
  ctx.fill();
  stroke(ctx, STREET.outline, 3.2);
  // Un pliegue entre pico y pico, con su brillo.
  for (let i = 1; i < teeth; i++) {
    const at = rim(i / teeth);
    const x = (at.x / bottom) * top;
    ctx.beginPath();
    ctx.moveTo(x, -8);
    ctx.lineTo(at.x, at.y - 2);
    stroke(ctx, 'rgba(110, 70, 6, 0.85)', 2.4);
    ctx.beginPath();
    ctx.moveTo(x + 4, -7);
    ctx.lineTo(at.x + 4.6, at.y);
    stroke(ctx, 'rgba(255, 255, 255, 0.7)', 1.8);
  }
  blob(ctx, 0, -17, top, 12, STREET.yellow, STREET.outline, 0, 3);
  ctx.beginPath();
  ctx.ellipse(0, -17.5, top - 9, 7, 0, 0, Math.PI * 2);
  stroke(ctx, 'rgba(150, 100, 14, 0.65)', 2);
  shine(ctx, -12, -22, 11, 2.6, -0.12, 0.85);
}

const CAP_ANT: CityTroopDesign = {
  id: 'capAnt',
  role: 'common',
  letter: 'A',
  name: 'Hormiga con chapa',
  about: 'Una hormiga de cabeza gorda con una chapa de botella de casco. En fila se entiende sola, y es la más barata de pintar. Al caer, la chapa salta y rueda.',
  palette: ANT,
  size: 0.98,
  body: { width: 190, height: 110, cx: 80, cy: 62, at: { x: 6, y: -38 }, paint: paintAntBody },
  head: { width: 130, height: 120, cx: 72, cy: 66, at: { x: -50, y: -54 }, paint: paintAntHead },
  gear: { width: 128, height: 70, cx: 64, cy: 38, at: { x: 3, y: -21 }, follows: 'head', layer: 'front', wears: 1, paint: paintCap },
  leg: { width: 40, height: 56, cx: 26, cy: 10, paint: shortLeg(ANT, 30) },
  legs: [
    { x: -30, y: -32, far: true, phase: 0.5 },
    { x: -14, y: -31, far: true, phase: 0 },
    { x: 2, y: -32, far: true, phase: 0.5, flip: true },
    { x: -34, y: -30, far: false, phase: 0, angle: 10 },
    { x: -18, y: -29, far: false, phase: 0.5 },
    { x: -2, y: -30, far: false, phase: 0, flip: true, angle: -10 },
  ],
  gait: { perCell: 3.2, bob: 3, sway: 2.4, squash: 0, legSwing: 24 },
  fall: 'fling',
  medal: { x: 30, y: 12 },
  back: { x: 44, y: -28 },
  hitBox: { left: -100, right: 96, top: -112, bottom: 8 },
};

// ---------------------------------------------------------------------------
// B: cucaracha con un vaso de carton

const ROACH: CityPalette = {
  outline: '#432a12',
  skin: ['#f3cf96', '#bd8644', '#6d4620'],
  accent: '#8e5f2c',
  belly: '#ffe9c4',
  cheek: 'rgba(255, 130, 150, 0.55)',
  led: '#c9ff6a',
};

function paintRoachBody(ctx: Ctx): void {
  const p = ROACH;
  // Asoma por debajo del vaso: un ovalo bajo y dos colas cortas detras.
  feeler(ctx, [{ x: 62, y: -4 }, { x: 78, y: -14 }, { x: 88, y: -12 }], p.outline, 4);
  feeler(ctx, [{ x: 60, y: 2 }, { x: 78, y: 0 }, { x: 90, y: 4 }], p.outline, 4);
  blob(ctx, 4, 0, 66, 20, p.skin, p.outline);
  for (const x of [-20, 2, 24, 44]) {
    ctx.beginPath();
    ctx.moveTo(x, 4);
    ctx.quadraticCurveTo(x + 5, 12, x + 1, 18);
    stroke(ctx, p.accent, 3);
  }
}

function paintRoachHead(ctx: Ctx, mood: CityMood): void {
  const p = ROACH;
  // Antenas largas hacia delante y hacia arriba.
  feeler(ctx, [{ x: -14, y: -16 }, { x: -38, y: -52 }, { x: -64, y: -44 }], p.outline, 3, p.skin[0]);
  feeler(ctx, [{ x: -24, y: -8 }, { x: -52, y: -26 }, { x: -68, y: -8 }], p.outline, 3, p.skin[0]);
  blob(ctx, 0, 0, 31, 26, [p.belly, p.skin[0], p.skin[1]], p.outline);
  face(ctx, mood, p, {
    eyes: [
      { x: -14, y: -5, rx: 10, ry: 11 },
      { x: 8, y: -6, rx: 8.5, ry: 10 },
    ],
    mouth: { x: -12, y: 14 },
    lips: 'bite',
  });
}

/** Vaso de refresco boca abajo, con su faja de carton y la pajita que lo atraviesa. Por el centro del borde de abajo. */
function paintCup(ctx: Ctx): void {
  const side = (y: number) => 38 + (y + 88) * 0.2;
  const wall = (y0: number, y1: number) => {
    ctx.beginPath();
    ctx.moveTo(-side(y0), y0);
    ctx.quadraticCurveTo(0, y0 + 7, side(y0), y0);
    ctx.lineTo(side(y1), y1);
    ctx.quadraticCurveTo(0, y1 + 9, -side(y1), y1);
    ctx.closePath();
  };
  // La pajita, a rayas y doblada: sin ella el vaso parecia un cubo.
  const straw = () => {
    ctx.beginPath();
    ctx.moveTo(10, -86);
    ctx.lineTo(18, -124);
    ctx.lineTo(42, -134);
  };
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'round';
  straw();
  stroke(ctx, STREET.outline, 13);
  straw();
  stroke(ctx, '#ffffff', 7.4);
  ctx.setLineDash([6, 6]);
  straw();
  stroke(ctx, '#2fae8a', 7.4);
  ctx.setLineDash([]);
  wall(-88, -2);
  ctx.fillStyle = tube(ctx, -56, 56, STREET.paper);
  ctx.fill();
  stroke(ctx, STREET.outline, 3.4);
  // Dos ondas de color y la faja de carton, lisa.
  for (const [y, color, width] of [
    [-74, '#2fae8a', 6],
    [-20, '#2fae8a', 5],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(-side(y) + 1.5, y);
    ctx.quadraticCurveTo(0, y + 8, side(y) - 1.5, y);
    stroke(ctx, color, width);
  }
  wall(-62, -32);
  ctx.fillStyle = tube(ctx, -52, 52, ['#eccfa6', '#cda475', '#94703f']);
  ctx.fill();
  stroke(ctx, STREET.outline, 2.6);
  // Un dibujo simple en la faja: un grano de cafe.
  ctx.save();
  ctx.translate(-4, -43);
  ctx.rotate(0.5);
  ellipse(ctx, 0, 0, 7, 10, '#6b4326');
  ctx.beginPath();
  ctx.moveTo(0, -9);
  ctx.quadraticCurveTo(4, 0, 0, 9);
  stroke(ctx, '#eccfa6', 2);
  ctx.restore();
  // La base del vaso, arriba, hundida.
  ctx.beginPath();
  ctx.ellipse(0, -88, 38, 8, 0, Math.PI, Math.PI * 2);
  ctx.quadraticCurveTo(0, -79, -38, -88);
  ctx.closePath();
  ctx.fillStyle = '#efe8d9';
  ctx.fill();
  stroke(ctx, STREET.outline, 2.8);
  // El borde enrollado, abajo.
  ctx.lineCap = 'round';
  for (const [color, width] of [
    [STREET.outline, 13],
    ['#fffaf0', 7.5],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(-55, -3);
    ctx.quadraticCurveTo(0, 8, 55, -3);
    stroke(ctx, color, width);
  }
  shine(ctx, -30, -46, 4, 30, 0.1, 0.5);
}

const CUP_ROACH: CityTroopDesign = {
  id: 'cupRoach',
  role: 'common',
  letter: 'B',
  name: 'Cucaracha con vaso',
  about: 'Una cucaracha color caramelo que vive bajo un vaso con pajita, como un cangrejo ermitaño. El vaso blanco es lo que mejor se ve sobre el suelo oscuro. Al caer, el vaso la tapa y se arruga.',
  palette: ROACH,
  size: 0.98,
  body: { width: 190, height: 70, cx: 84, cy: 34, at: { x: 10, y: -26 }, paint: paintRoachBody },
  head: { width: 130, height: 110, cx: 82, cy: 70, at: { x: -54, y: -36 }, paint: paintRoachHead },
  gear: { width: 140, height: 164, cx: 70, cy: 148, at: { x: 2, y: -2 }, follows: 'body', layer: 'middle', wears: 1, paint: paintCup },
  leg: { width: 40, height: 40, cx: 26, cy: 10, paint: shortLeg(ROACH, 20) },
  legs: [
    { x: -26, y: -20, far: true, phase: 0.5 },
    { x: 8, y: -20, far: true, phase: 0 },
    { x: 42, y: -20, far: true, phase: 0.5, flip: true },
    { x: -34, y: -17, far: false, phase: 0 },
    { x: 0, y: -16, far: false, phase: 0.5 },
    { x: 34, y: -17, far: false, phase: 0, flip: true },
  ],
  gait: { perCell: 3.4, bob: 2.4, sway: 3, squash: 0, legSwing: 26 },
  fall: 'cover',
  medal: { x: 34, y: -16 },
  back: { x: 20, y: -80 },
  hitBox: { left: -110, right: 100, top: -120, bottom: 8 },
};

// ---------------------------------------------------------------------------
// C: pececillo de plata con escamas de monedas

const SILVERFISH: CityPalette = {
  outline: '#3f3424',
  skin: ['#fffdf2', '#eddcb6', '#a38c62'],
  accent: '#b8a274',
  belly: '#ffffff',
  cheek: 'rgba(255, 140, 165, 0.6)',
  led: '#c9ff6a',
};

function paintSilverfishBody(ctx: Ctx): void {
  const p = SILVERFISH;
  // Tres colas finas y un cuerpo de gota que se estrecha hacia atras.
  feeler(ctx, [{ x: 66, y: 2 }, { x: 92, y: -16 }, { x: 112, y: -22 }], p.outline, 3.4);
  feeler(ctx, [{ x: 68, y: 6 }, { x: 96, y: 2 }, { x: 118, y: 6 }], p.outline, 3.4);
  feeler(ctx, [{ x: 66, y: 10 }, { x: 88, y: 18 }, { x: 108, y: 20 }], p.outline, 3.4);
  ctx.beginPath();
  ctx.moveTo(-58, 8);
  ctx.bezierCurveTo(-60, -30, -20, -36, 6, -30);
  ctx.bezierCurveTo(40, -24, 64, -8, 76, 6);
  ctx.bezierCurveTo(50, 20, -20, 26, -58, 8);
  ctx.closePath();
  ctx.fillStyle = radial(ctx, 0, -8, 72, p.skin);
  ctx.fill();
  stroke(ctx, p.outline, 3.4);
}

function paintSilverfishHead(ctx: Ctx, mood: CityMood): void {
  const p = SILVERFISH;
  feeler(ctx, [{ x: -10, y: -18 }, { x: -30, y: -50 }, { x: -62, y: -52 }], p.outline, 3);
  feeler(ctx, [{ x: -22, y: -10 }, { x: -48, y: -26 }, { x: -72, y: -20 }], p.outline, 3);
  blob(ctx, 0, 0, 30, 25, p.skin, p.outline);
  face(ctx, mood, p, {
    eyes: [
      { x: -14, y: -4, rx: 9.5, ry: 10.5 },
      { x: 7, y: -5, rx: 8, ry: 9.5 },
    ],
    mouth: { x: -13, y: 13 },
    lips: 'bite',
  });
}

/** Una moneda vieja con agujero: no se confunde con las que recoge el jugador, que son doradas y macizas. */
function paintOldCoin(ctx: Ctx, x: number, y: number, r: number, metal: readonly [string, string, string]): void {
  blob(ctx, x, y, r, r, metal, STREET.outline, 0, 2.8);
  ctx.beginPath();
  ctx.arc(x, y, r * 0.72, 0, Math.PI * 2);
  stroke(ctx, 'rgba(30, 30, 40, 0.35)', 1.6);
  circle(ctx, x, y, r * 0.26, STREET.outline);
  shine(ctx, x - r * 0.35, y - r * 0.45, r * 0.34, r * 0.16, -0.6, 0.75);
}

/** Las escamas: tres filas de monedas que se solapan de atras adelante, como tejas. Se coloca por el centro del lomo. */
function paintCoinCoat(ctx: Ctx): void {
  const nickel = STREET.steel;
  const copper = ['#f0c6a4', '#a8714f', '#5d3a2a'] as const;
  const brass = ['#f4e6ae', '#b9a052', '#6d5a22'] as const;
  const rows: ReadonlyArray<readonly [number, number, number, readonly [string, string, string]]> = [
    [58, 8, 9, nickel],
    [44, 0, 12, copper],
    [40, 13, 10, brass],
    [26, -8, 14, nickel],
    [22, 10, 13, copper],
    [6, -14, 16, brass],
    [2, 8, 15, nickel],
    [-16, -16, 16, nickel],
    [-20, 7, 15, brass],
    [-36, -8, 15, copper],
  ];
  for (const [x, y, r, metal] of rows) paintOldCoin(ctx, x, y, r, metal);
}

const COIN_SILVERFISH: CityTroopDesign = {
  id: 'coinSilverfish',
  role: 'common',
  letter: 'C',
  name: 'Pececillo de monedas',
  about: 'Un pececillo de plata con el lomo cubierto de monedas viejas con agujero. Bajito, culebrea al andar y brilla. Ojo: el jugador recoge monedas del suelo, y con muchas de estas puede dudar.',
  palette: SILVERFISH,
  size: 1.04,
  body: { width: 200, height: 90, cx: 70, cy: 46, at: { x: 4, y: -26 }, paint: paintSilverfishBody },
  head: { width: 130, height: 100, cx: 84, cy: 64, at: { x: -54, y: -34 }, paint: paintSilverfishHead },
  gear: { width: 140, height: 80, cx: 62, cy: 42, at: { x: 0, y: -6 }, follows: 'body', layer: 'middle', wears: 1, paint: paintCoinCoat },
  leg: { width: 40, height: 34, cx: 26, cy: 10, paint: shortLeg(SILVERFISH, 14, 5) },
  legs: [
    { x: -34, y: -14, far: true, phase: 0.5 },
    { x: -10, y: -14, far: true, phase: 0 },
    { x: 14, y: -14, far: true, phase: 0.5 },
    { x: -40, y: -11, far: false, phase: 0 },
    { x: -16, y: -10, far: false, phase: 0.5 },
    { x: 8, y: -11, far: false, phase: 0 },
  ],
  gait: { perCell: 4, bob: 1.4, sway: 5, squash: 0.05, legSwing: 28 },
  fall: 'fling',
  medal: { x: 28, y: -20 },
  back: { x: 20, y: -26 },
  hitBox: { left: -112, right: 110, top: -92, bottom: 8 },
};

export const COMMON_DESIGNS: readonly CityTroopDesign[] = [CAP_ANT, CUP_ROACH, COIN_SILVERFISH];

