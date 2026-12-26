/**
 * Las tres propuestas de la que dispara de lejos (T-091, TC-05), sin Phaser: la mantis farola, el saltamontes con una antena
 * de television por ballesta y el caracol con una camara de trafico. El juego usa la mantis: es Spotter (T-108), que estrena Blaster, el brote 11.
 *
 * Son altas o llevan algo alto, y estan quietas: se leen al fondo del tablero. Ninguna pasa de la altura del Brick y lo que
 * sube es estrecho, para no tapar el carril de arriba (`cityTroops.test.ts`). Cada una avisa a su manera (`CityAim`).
 */
import { freckles, jointedLeg, radial, roundRect, stroke, type Point } from '../bugArt';
import { circle, ellipse, type Ctx } from '../canvasKit';
import type { CityMood, CityPalette, CityTroopDesign } from './design';
import { STREET, blob, face, feeler, linear, rivet, shine, tube } from './kit';

/** Linea gorda con contorno que pasa por una curva: postes, varillas y brazos. */
function rod(ctx: Ctx, path: () => void, width: number, fill: string | CanvasGradient, outline: string = STREET.outline): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  path();
  stroke(ctx, outline, width + 5);
  path();
  ctx.strokeStyle = fill;
  ctx.lineWidth = width;
  ctx.stroke();
}

const line = (ctx: Ctx, ...points: Point[]) => () => {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (const p of points.slice(1)) ctx.lineTo(p.x, p.y);
};

// ---------------------------------------------------------------------------
// A: mantis farola

const MANTIS: CityPalette = {
  outline: '#3a3a12',
  skin: ['#fffcd6', '#f0de82', '#ab9240'],
  accent: '#c4ab4c',
  belly: '#fffde0',
  cheek: 'rgba(255, 140, 150, 0.6)',
  led: '#c9ff6a',
};

function paintMantisBody(ctx: Ctx): void {
  const p = MANTIS;
  // Abdomen largo hacia atras, con las alas plegadas.
  ctx.beginPath();
  ctx.moveTo(-14, -2);
  ctx.quadraticCurveTo(26, -28, 78, -4);
  ctx.quadraticCurveTo(88, 6, 74, 12);
  ctx.quadraticCurveTo(24, 24, -12, 14);
  ctx.closePath();
  ctx.fillStyle = radial(ctx, 26, -4, 60, p.skin);
  ctx.fill();
  stroke(ctx, p.outline, 3.4);
  ctx.beginPath();
  ctx.moveTo(-4, -4);
  ctx.quadraticCurveTo(36, -12, 78, 2);
  stroke(ctx, p.accent, 3);
  ctx.beginPath();
  ctx.moveTo(6, 6);
  ctx.quadraticCurveTo(36, 2, 66, 10);
  stroke(ctx, p.accent, 2.4);
  // Torax largo y erguido, el cuello de mantis.
  rod(
    ctx,
    () => {
      ctx.beginPath();
      ctx.moveTo(-4, 4);
      ctx.quadraticCurveTo(-14, -30, -34, -60);
    },
    17,
    linear(ctx, -34, -60, 0, 0, [p.skin[0], p.skin[1], p.skin[2]]),
    p.outline,
  );
  freckles(ctx, p.led, [
    [50, 0, 5],
    [62, 6, 3.6],
    [-14, -26, 4],
  ]);
}

function paintMantisHead(ctx: Ctx, mood: CityMood): void {
  const p = MANTIS;
  feeler(ctx, [{ x: 0, y: -16 }, { x: 14, y: -34 }, { x: 30, y: -34 }], p.outline, 2.8);
  // Cabeza en triangulo con los ojos en las esquinas.
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-30, -12);
  ctx.quadraticCurveTo(-2, -28, 28, -14);
  ctx.quadraticCurveTo(26, 8, -2, 24);
  ctx.quadraticCurveTo(-18, 26, -20, 12);
  ctx.closePath();
  ctx.fillStyle = radial(ctx, 0, -2, 34, p.skin);
  ctx.fill();
  stroke(ctx, p.outline, 3.4);
  face(ctx, mood, p, {
    eyes: [
      { x: -20, y: -6, rx: 11, ry: 12.5 },
      { x: 16, y: -9, rx: 10, ry: 11.5 },
    ],
    mouth: { x: -10, y: 14 },
    lips: 'pucker',
    scale: 0.85,
  });
}

/** Brazos de presa recogidos, como si rezara. Por el hombro. */
function paintMantisArms(ctx: Ctx): void {
  const p = MANTIS;
  for (const [dx, dy, tone] of [
    [9, -5, p.skin[2]],
    [0, 0, p.skin[1]],
  ] as const) {
    rod(ctx, line(ctx, { x: dx, y: dy }, { x: dx - 28, y: dy + 18 }), 9, tone, p.outline);
    rod(ctx, line(ctx, { x: dx - 28, y: dy + 18 }, { x: dx - 38, y: dy - 9 }), 7, tone, p.outline);
    for (const t of [0.3, 0.6]) {
      ctx.beginPath();
      ctx.moveTo(dx - 32 - 10 * t, dy + 18 - 27 * t);
      ctx.lineTo(dx - 37 - 10 * t, dy + 15 - 27 * t);
      stroke(ctx, p.outline, 2.4);
    }
  }
}

/** Farola de brazo curvo que le sale del lomo y cuelga por delante de su cabeza. Por el pie del poste. */
function paintLamp(ctx: Ctx): void {
  const post = () => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -96);
    ctx.quadraticCurveTo(-2, -126, -34, -126);
    ctx.lineTo(-52, -124);
  };
  rod(ctx, post, 7, STREET.iron[1]);
  post();
  stroke(ctx, 'rgba(255, 255, 255, 0.25)', 2);
  // Peana y anilla del poste.
  roundRect(ctx, -9, -12, 18, 14, 3);
  ctx.fillStyle = STREET.iron[1];
  ctx.fill();
  stroke(ctx, STREET.outline, 2.8);
  roundRect(ctx, -7, -70, 14, 7, 2);
  ctx.fillStyle = STREET.iron[0];
  ctx.fill();
  stroke(ctx, STREET.outline, 2.4);
  // Pantalla en campana y su bombilla, mirando adelante y abajo.
  ctx.save();
  ctx.translate(-58, -118);
  ctx.rotate(0.35);
  ellipse(ctx, 0, 14, 19, 8.5, '#fff6c0');
  ctx.beginPath();
  ctx.ellipse(0, 14, 19, 8.5, 0, 0, Math.PI * 2);
  stroke(ctx, STREET.outline, 3);
  circle(ctx, 0, 13, 8, '#ffffff');
  ctx.beginPath();
  ctx.moveTo(-22, 12);
  ctx.quadraticCurveTo(-20, -14, 0, -15);
  ctx.quadraticCurveTo(20, -14, 22, 12);
  ctx.quadraticCurveTo(0, 4, -22, 12);
  ctx.closePath();
  ctx.fillStyle = tube(ctx, -22, 22, STREET.iron);
  ctx.fill();
  stroke(ctx, STREET.outline, 3);
  shine(ctx, -9, -4, 6, 2.6, -0.7, 0.55);
  ctx.restore();
}

function paintMantisLeg(ctx: Ctx): void {
  const p = MANTIS;
  jointedLeg(ctx, [{ x: 0, y: 0 }, { x: -16, y: -14 }, { x: -24, y: 54 }], 5.4, p.skin[1], p.outline);
  ellipse(ctx, -27, 54, 6, 3, p.skin[2]);
}

const LAMP_MANTIS: CityTroopDesign = {
  id: 'lampMantis',
  role: 'spotter',
  letter: 'A',
  name: 'Mantis farola',
  about: 'Una mantis con una farola a la espalda que le cuelga por delante. Se mece, se queda quieta y alumbra con un haz a quien va a disparar: el aviso se entiende sin explicarlo, y de noche es la que mejor se ve.',
  palette: MANTIS,
  // Es la mas alta: a este tamano la farola se queda a la altura del extintor y no tapa el carril de arriba.
  size: 0.88,
  body: { width: 150, height: 130, cx: 54, cy: 88, at: { x: 0, y: -62 }, paint: paintMantisBody },
  head: { width: 90, height: 90, cx: 44, cy: 48, at: { x: -40, y: -134 }, paint: paintMantisHead },
  tool: { width: 74, height: 60, cx: 54, cy: 26, at: { x: -16, y: -22 }, paint: paintMantisArms },
  gear: { width: 110, height: 150, cx: 92, cy: 140, at: { x: 22, y: -10 }, follows: 'body', layer: 'behind', wears: 1, paint: paintLamp },
  leg: { width: 56, height: 90, cx: 40, cy: 24, paint: paintMantisLeg },
  legs: [
    { x: 4, y: -56, far: true, phase: 0.5, angle: 10 },
    { x: 34, y: -56, far: true, phase: 0, flip: true },
    { x: -2, y: -54, far: false, phase: 0 },
    { x: 28, y: -54, far: false, phase: 0.5, flip: true, angle: -8 },
  ],
  gait: { perCell: 1.8, bob: 3, sway: 3.6, squash: 0, legSwing: 12 },
  fall: 'topple',
  muzzle: { x: -46, y: -170 },
  shot: 'light',
  aim: 'beam',
  light: { x: -62, y: -104, color: 0xffe9a0, size: 90 },
  medal: { x: 30, y: 16 },
  back: { x: 40, y: -10 },
  hitBox: { left: -84, right: 92, top: -206, bottom: 8 },
};

// ---------------------------------------------------------------------------
// B: saltamontes con antena de television

const HOPPER: CityPalette = {
  outline: '#40281a',
  skin: ['#ffe6cc', '#d6a583', '#7d5340'],
  accent: '#a87456',
  belly: '#fff3e4',
  cheek: 'rgba(255, 120, 140, 0.55)',
  led: '#c9ff6a',
};

function paintHopperBody(ctx: Ctx): void {
  const p = HOPPER;
  ctx.lineJoin = 'round';
  // Abdomen largo con anillos y el ala plegada encima.
  ctx.beginPath();
  ctx.moveTo(-42, -10);
  ctx.quadraticCurveTo(20, -30, 86, -6);
  ctx.quadraticCurveTo(92, 4, 80, 10);
  ctx.quadraticCurveTo(10, 24, -40, 16);
  ctx.closePath();
  ctx.fillStyle = radial(ctx, 14, -2, 76, p.skin);
  ctx.fill();
  stroke(ctx, p.outline, 3.4);
  for (const x of [10, 28, 46, 62]) {
    ctx.beginPath();
    ctx.moveTo(x, 2);
    ctx.quadraticCurveTo(x + 6, 8, x + 2, 16);
    stroke(ctx, p.accent, 2.8);
  }
  ctx.beginPath();
  ctx.moveTo(-26, -12);
  ctx.quadraticCurveTo(30, -34, 98, -10);
  ctx.quadraticCurveTo(40, 0, -20, 2);
  ctx.closePath();
  ctx.fillStyle = '#8d6350';
  ctx.fill();
  stroke(ctx, p.outline, 2.8);
  blob(ctx, -36, 0, 22, 20, p.skin, p.outline);
  freckles(ctx, p.led, [
    [40, -12, 4.6],
    [56, -9, 3.6],
  ]);
}

function paintHopperHead(ctx: Ctx, mood: CityMood): void {
  const p = HOPPER;
  feeler(ctx, [{ x: -8, y: -18 }, { x: -30, y: -30 }, { x: -56, y: -24 }], p.outline, 2.8);
  // Cabeza larga de saltamontes, con la frente alta.
  ctx.beginPath();
  ctx.moveTo(-6, -26);
  ctx.quadraticCurveTo(26, -28, 26, 0);
  ctx.quadraticCurveTo(24, 26, -8, 28);
  ctx.quadraticCurveTo(-30, 26, -28, 4);
  ctx.quadraticCurveTo(-26, -22, -6, -26);
  ctx.closePath();
  ctx.fillStyle = radial(ctx, -2, -2, 34, p.skin);
  ctx.fill();
  stroke(ctx, p.outline, 3.4);
  face(ctx, mood, p, {
    eyes: [
      { x: -12, y: -6, rx: 10, ry: 12 },
      { x: 10, y: -8, rx: 8.5, ry: 10.5 },
    ],
    mouth: { x: -14, y: 15 },
    lips: 'pucker',
    wink: true,
  });
}

/** Antena de tejado tumbada sobre el lomo: el mastil, los travesanos cada vez mas cortos y, delante, el arco con su cuerda. */
function paintAerial(ctx: Ctx): void {
  const metal = STREET.steel[1];
  // Mastil corto que la sujeta al lomo.
  rod(ctx, line(ctx, { x: 4, y: 34 }, { x: 4, y: 0 }), 6, STREET.iron[1]);
  // Cuerda del arco, de punta a punta hasta el enganche de atras.
  ctx.beginPath();
  ctx.moveTo(-44, -44);
  ctx.lineTo(26, 0);
  ctx.lineTo(-44, 40);
  stroke(ctx, STREET.outline, 3.4);
  ctx.beginPath();
  ctx.moveTo(-44, -44);
  ctx.lineTo(26, 0);
  ctx.lineTo(-44, 40);
  stroke(ctx, '#f4f0dc', 1.6);
  rod(ctx, line(ctx, { x: 74, y: 0 }, { x: -84, y: 0 }), 5.4, metal);
  for (const [x, h] of [
    [64, 26],
    [44, 22],
    [-6, 17],
    [-24, 14],
  ] as const) {
    rod(ctx, line(ctx, { x: x + 3, y: -h }, { x: x - 3, y: h }), 4, metal);
    circle(ctx, x, 0, 4.4, STREET.outline);
  }
  // El arco: el travesano mas largo, curvado hacia atras.
  rod(
    ctx,
    () => {
      ctx.beginPath();
      ctx.moveTo(-42, -45);
      ctx.quadraticCurveTo(-74, 0, -42, 41);
    },
    5.4,
    STREET.steel[0],
  );
  // La varilla cargada, con su punta de goma.
  circle(ctx, -86, 0, 6, STREET.outline);
  circle(ctx, -86, 0, 3.8, STREET.yellow[1]);
}

/** Pata de andar: las cuatro de delante. */
function paintHopperLeg(ctx: Ctx): void {
  const p = HOPPER;
  jointedLeg(ctx, [{ x: 0, y: 0 }, { x: -8, y: 12 }, { x: -6, y: 30 }], 6, p.skin[1], p.outline);
  ellipse(ctx, -8, 30, 5, 3, p.skin[2]);
}

/** Pata de saltar plegada: el muslo gordo sube y la pierna baja hasta el suelo. Va como `tool`: no anda con las demas. */
function paintHopperThigh(ctx: Ctx): void {
  const p = HOPPER;
  jointedLeg(ctx, [{ x: 34, y: -30 }, { x: 48, y: 34 }, { x: 36, y: 36 }], 5.4, p.skin[1], p.outline);
  ctx.beginPath();
  ctx.moveTo(-6, 8);
  ctx.quadraticCurveTo(0, -20, 34, -38);
  ctx.quadraticCurveTo(44, -32, 38, -22);
  ctx.quadraticCurveTo(22, 8, 4, 16);
  ctx.closePath();
  ctx.fillStyle = radial(ctx, 14, -10, 34, p.skin);
  ctx.fill();
  stroke(ctx, p.outline, 3.2);
  for (const t of [0.25, 0.45, 0.65]) {
    ctx.beginPath();
    ctx.moveTo(2 + t * 34, 6 - t * 44);
    ctx.lineTo(12 + t * 32, 6 - t * 36);
    stroke(ctx, p.accent, 2.4);
  }
}

const AERIAL_HOPPER: CityTroopDesign = {
  id: 'aerialHopper',
  role: 'spotter',
  letter: 'B',
  name: 'Saltamontes con antena',
  about: 'Un saltamontes tumbado que usa una antena de tejado de ballesta: guiña un ojo, manda ondas y dispara una varilla. Dos parecidos que vigilar: el Skipper también es un saltamontes, y la ballesta es de Ada.',
  palette: HOPPER,
  size: 1,
  body: { width: 180, height: 80, cx: 66, cy: 46, at: { x: 6, y: -34 }, paint: paintHopperBody },
  head: { width: 110, height: 90, cx: 68, cy: 46, at: { x: -58, y: -48 }, paint: paintHopperHead },
  tool: { width: 80, height: 100, cx: 18, cy: 52, at: { x: 30, y: -4 }, paint: paintHopperThigh },
  gear: { width: 190, height: 120, cx: 104, cy: 62, at: { x: 10, y: -66 }, follows: 'body', layer: 'middle', wears: 1, paint: paintAerial },
  leg: { width: 36, height: 50, cx: 24, cy: 10, paint: paintHopperLeg },
  legs: [
    { x: -36, y: -30, far: true, phase: 0.5 },
    { x: -14, y: -30, far: true, phase: 0 },
    { x: -42, y: -28, far: false, phase: 0 },
    { x: -20, y: -28, far: false, phase: 0.5 },
  ],
  gait: { perCell: 2.2, bob: 3, sway: 1.8, squash: 0, legSwing: 18 },
  fall: 'fling',
  muzzle: { x: -76, y: -100 },
  shot: 'rod',
  aim: 'waves',
  medal: { x: 24, y: 20 },
  back: { x: 50, y: -16 },
  hitBox: { left: -108, right: 106, top: -148, bottom: 8 },
};

// ---------------------------------------------------------------------------
// C: caracol con camara de trafico

const SNAIL: CityPalette = {
  outline: '#432b33',
  skin: ['#ffeadb', '#e2b8a8', '#94685f'],
  accent: '#c08a7c',
  belly: '#fff6ee',
  cheek: 'rgba(255, 120, 150, 0.55)',
  led: '#c9ff6a',
};

function paintSnailBody(ctx: Ctx): void {
  const p = SNAIL;
  // El pie: largo y plano, con el borde ondulado y el cuello que sube.
  ctx.beginPath();
  ctx.moveTo(-52, -44);
  ctx.quadraticCurveTo(-34, -30, -28, -14);
  ctx.quadraticCurveTo(30, -26, 70, -2);
  ctx.quadraticCurveTo(96, 8, 104, 16);
  ctx.quadraticCurveTo(20, 24, -62, 16);
  ctx.quadraticCurveTo(-76, 10, -72, -8);
  ctx.quadraticCurveTo(-72, -30, -72, -42);
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.fillStyle = radial(ctx, -8, -10, 96, p.skin);
  ctx.fill();
  stroke(ctx, p.outline, 3.4);
  for (let x = -54; x < 88; x += 18) {
    ctx.beginPath();
    ctx.arc(x, 14, 6, Math.PI, 0);
    stroke(ctx, p.accent, 2.2);
  }
  // Concha en espiral.
  blob(ctx, 18, -36, 45, 41, ['#f6d9a8', '#b98a63', '#6b4636'], p.outline, 0, 3.6);
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const a = 0.4 + t * Math.PI * 4.1;
    const r = 37 * (1 - t * 0.9);
    const x = 18 + Math.cos(a) * r;
    const y = -35 + Math.sin(a) * r * 0.92;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  stroke(ctx, '#7c5140', 4);
  shine(ctx, 2, -60, 13, 6);
  freckles(ctx, p.led, [
    [48, -44, 5],
    [40, -58, 3.6],
  ]);
}

function paintSnailHead(ctx: Ctx, mood: CityMood): void {
  const p = SNAIL;
  // Los ojos van en sus cuernos, como en los de verdad.
  const stalks: ReadonlyArray<readonly [Point, Point]> = [
    [{ x: -8, y: -12 }, { x: -20, y: -42 }],
    [{ x: 8, y: -12 }, { x: 14, y: -44 }],
  ];
  for (const [from, to] of stalks) rod(ctx, line(ctx, from, to), 7, p.skin[1], p.outline);
  blob(ctx, 0, 0, 27, 24, p.skin, p.outline);
  face(ctx, mood, p, {
    eyes: [
      { x: -20, y: -44, rx: 11, ry: 12 },
      { x: 14, y: -46, rx: 10, ry: 11 },
    ],
    mouth: { x: -10, y: 6 },
    lips: 'pucker',
  });
  feeler(ctx, [{ x: -20, y: 10 }, { x: -30, y: 14 }, { x: -36, y: 12 }], p.outline, 4);
}

/** Camara de trafico sobre su poste a rayas, con visera, objetivo y piloto. Por el pie del poste. */
function paintCamera(ctx: Ctx): void {
  rod(ctx, line(ctx, { x: 0, y: 2 }, { x: 0, y: -26 }), 7, STREET.yellow[1]);
  for (const y of [-6, -18]) {
    ctx.beginPath();
    ctx.moveTo(-3.5, y);
    ctx.lineTo(3.5, y - 5);
    stroke(ctx, STREET.outline, 4);
  }
  ctx.save();
  ctx.translate(0, -44);
  ctx.rotate(-0.06);
  // Caja, visera y objetivo.
  roundRect(ctx, -32, -17, 66, 34, 6);
  ctx.fillStyle = linear(ctx, 0, -17, 0, 17, ['#ffffff', '#dfe4ec', '#98a2b5']);
  ctx.fill();
  stroke(ctx, STREET.outline, 3.4);
  ctx.beginPath();
  ctx.moveTo(-44, -20);
  ctx.lineTo(38, -23);
  ctx.lineTo(38, -13);
  ctx.lineTo(-44, -10);
  ctx.closePath();
  ctx.fillStyle = STREET.iron[1];
  ctx.fill();
  stroke(ctx, STREET.outline, 3);
  roundRect(ctx, -44, -11, 16, 24, 4);
  ctx.fillStyle = STREET.iron[2];
  ctx.fill();
  stroke(ctx, STREET.outline, 3);
  ellipse(ctx, -44, 1, 5.5, 10, '#0d1118');
  ctx.beginPath();
  ctx.ellipse(-44, 1, 5.5, 10, 0, 0, Math.PI * 2);
  stroke(ctx, '#c4ccda', 2.4);
  ellipse(ctx, -45.5, -3, 1.8, 3, '#ffffff');
  circle(ctx, 22, 2, 5.2, STREET.outline);
  circle(ctx, 22, 2, 3.6, '#c9ff6a');
  rivet(ctx, 4, 8, 1.9);
  ctx.restore();
}

const CAMERA_SNAIL: CityTroopDesign = {
  id: 'cameraSnail',
  role: 'spotter',
  letter: 'C',
  name: 'Caracol con cámara',
  about: 'Un caracol con una cámara de tráfico en la concha: la gira, encuadra a su blanco y le dispara el flash. Un caracol se entiende como lento, y aquí solo importa que se queda quieto. Es la que menos se parece a un tirador.',
  palette: SNAIL,
  size: 0.98,
  body: { width: 200, height: 120, cx: 84, cy: 90, at: { x: 0, y: -14 }, paint: paintSnailBody },
  head: { width: 90, height: 110, cx: 46, cy: 72, at: { x: -62, y: -66 }, paint: paintSnailHead },
  gear: { width: 110, height: 90, cx: 60, cy: 78, at: { x: 20, y: -72 }, follows: 'body', layer: 'front', wears: 1, paint: paintCamera },
  legs: [],
  gait: { perCell: 1.6, bob: 0, sway: 0.8, squash: 0.07, legSwing: 0 },
  fall: 'hide',
  muzzle: { x: -30, y: -130 },
  shot: 'photo',
  aim: 'focus',
  light: { x: -46, y: -42, color: 0xffffff, size: 60 },
  medal: { x: 28, y: 8 },
  back: { x: 26, y: -66 },
  hitBox: { left: -98, right: 106, top: -160, bottom: 8 },
};

export const SPOTTER_DESIGNS: readonly CityTroopDesign[] = [LAMP_MANTIS, AERIAL_HOPPER, CAMERA_SNAIL];
