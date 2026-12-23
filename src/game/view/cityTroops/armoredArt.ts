/**
 * Las dos propuestas de la acorazada de la ciudad (T-091, TC-03), sin Phaser. Son el escarabajo de la propuesta B del Brick
 * (`brickArt.ts`, BK-02), que Carmine eligio en pequeno, con su tapa de alcantarilla a la espalda, de caparazon, o delante,
 * de canto, como en aquella propuesta.
 *
 * No lleva escudo: solo mucha vida. La tapa se abolla con ella (`CityWear`), como las placas del acorazado. Mide unos dos
 * tercios del Brick del juego (`cityTroops.test.ts`).
 */
import { freckles, jointedLeg, radial, roundRect, stroke } from '../bugArt';
import { BRICK_RIGS, BRICK_SIZE, paintBrickBody, paintBrickHead, paintBrickLeg } from '../brickArt';
import { BRICK_DENTS, paintBrickShield } from '../brickShieldArt';
import { circle, ellipse, type Ctx } from '../canvasKit';
import type { CityMood, CityPalette, CityTroopDesign, CityWear } from './design';
import { STREET, blob, face, feeler, shine } from './kit';

/** Tamano del Brick del juego respecto al gusano (`BRICK_LOOK.size`): la referencia de los dos tercios. */
export const BRICK_REFERENCE_SIZE = 1.12;

// ---------------------------------------------------------------------------
// A: la tapa a la espalda

/** El mismo acero pavonado de la propuesta B, un punto mas claro: sobre el suelo oscuro de la ciudad se perdia. */
const BEETLE: CityPalette = {
  outline: '#13232f',
  skin: ['#c6ecec', '#62a3ad', '#2a5160'],
  accent: '#3a6f7d',
  belly: '#dff3f2',
  cheek: 'rgba(255, 140, 180, 0.6)',
  led: '#c9ff6a',
};

function paintShellBody(ctx: Ctx): void {
  const p = BEETLE;
  // Solo se le ve la barriga y el borde de los elitros: lo demas va debajo de la tapa.
  blob(ctx, 6, 0, 74, 26, p.skin, p.outline);
  for (const x of [-34, -10, 14, 38]) {
    ctx.beginPath();
    ctx.moveTo(x, 8);
    ctx.quadraticCurveTo(x + 6, 16, x + 2, 24);
    stroke(ctx, p.accent, 3);
  }
  freckles(ctx, p.led, [
    [60, 6, 5],
    [70, 0, 3.6],
  ]);
}

function paintShellHead(ctx: Ctx, mood: CityMood): void {
  const p = BEETLE;
  feeler(ctx, [{ x: -8, y: -22 }, { x: -22, y: -48 }, { x: -40, y: -48 }], p.outline, 3.4, p.skin[0]);
  feeler(ctx, [{ x: 8, y: -24 }, { x: 4, y: -52 }, { x: -12, y: -60 }], p.outline, 3.4, p.skin[0]);
  // Pinzas del escarabajo, abiertas al morder.
  const open = mood === 'attack' ? 0.5 : 0.12;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(-26, 16);
    ctx.rotate(side * open);
    ctx.beginPath();
    ctx.moveTo(2, side * 2);
    ctx.quadraticCurveTo(-20, side * 3, -20, side * 14);
    ctx.quadraticCurveTo(-8, side * 8, 4, side * 8);
    ctx.closePath();
    ctx.fillStyle = p.skin[2];
    ctx.fill();
    stroke(ctx, p.outline, 2.4);
    ctx.restore();
  }
  blob(ctx, 0, 0, 33, 28, p.skin, p.outline, 0.05);
  face(ctx, mood, p, {
    eyes: [
      { x: -13, y: -4, rx: 9.5, ry: 10.5 },
      { x: 9, y: -5, rx: 8, ry: 9.5 },
    ],
    mouth: { x: -13, y: 15 },
    lips: 'bite',
  });
  shine(ctx, -10, -21, 10, 3.6);
}

const TILT = -0.13;
const LID = { rx: 78, ry: 47 } as const;

/** Hoyos de la tapa, del que sale antes al que sale despues: el desgaste 1 pinta tres; el 2, todos. */
const DENTS: ReadonlyArray<readonly [number, number, number]> = [
  [-30, -16, 11],
  [30, 10, 11],
  [6, -26, 8],
  [40, -14, 9],
  [-44, 8, 8],
  [-4, 24, 9],
];

/** Tapa de alcantarilla tumbada sobre el lomo, vista de lado y algo desde arriba: canto grueso, rombos en relieve y ranuras. */
function paintLid(ctx: Ctx, wear: CityWear): void {
  ctx.rotate(TILT);
  // El canto, debajo: es lo que la hace pesada.
  ctx.beginPath();
  ctx.ellipse(0, 0, LID.rx, LID.ry, 0, 0, Math.PI);
  ctx.lineTo(-LID.rx, 13);
  ctx.ellipse(0, 13, LID.rx, LID.ry, 0, Math.PI, 0, true);
  ctx.closePath();
  ctx.fillStyle = STREET.iron[2];
  ctx.fill();
  stroke(ctx, STREET.outline, 3.4);
  const disc = (inset = 0) => {
    ctx.beginPath();
    ctx.ellipse(0, 0, LID.rx - inset, LID.ry - inset * 0.62, 0, 0, Math.PI * 2);
  };
  disc();
  ctx.fillStyle = radial(ctx, -6, -6, 88, ['#dfe6ef', '#8a97ab', '#48536a']);
  ctx.fill();
  ctx.save();
  disc(15);
  ctx.clip();
  // Rombos en relieve, achatados por la perspectiva.
  for (let d = -170; d <= 170; d += 19) {
    for (const lean of [-1, 1]) {
      const line = (dx: number) => {
        ctx.beginPath();
        ctx.moveTo(d - lean * 60 + dx, -46);
        ctx.lineTo(d + lean * 60 + dx, 46);
      };
      line(1.6);
      stroke(ctx, 'rgba(24, 32, 48, 0.4)', 3);
      line(0);
      stroke(ctx, 'rgba(255, 255, 255, 0.42)', 2.4);
    }
  }
  ctx.restore();
  disc(15);
  stroke(ctx, STREET.outline, 2.6);
  disc(8);
  stroke(ctx, 'rgba(255, 255, 255, 0.4)', 2.2);
  // Las dos ranuras para levantarla y algo de oxido apagado.
  for (const x of [-34, 34]) {
    roundRect(ctx, x - 9, -4, 18, 8, 4);
    ctx.fillStyle = STREET.outline;
    ctx.fill();
  }
  for (const [x, y, r] of [
    [-54, 16, 10],
    [52, -18, 9],
    [12, 32, 8],
  ] as const) {
    ellipse(ctx, x, y, r, r * 0.6, 'rgba(142, 98, 66, 0.55)', 0.2);
  }
  DENTS.slice(0, wear === 0 ? 0 : wear === 1 ? 3 : DENTS.length).forEach(([x, y, r]) => {
    ellipse(ctx, x, y, r, r * 0.66, 'rgba(18, 26, 42, 0.42)');
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.66, 0, Math.PI * 0.95, Math.PI * 1.75);
    stroke(ctx, 'rgba(10, 14, 24, 0.7)', 2.6);
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.8, r * 0.5, 0, Math.PI * 0.05, Math.PI * 0.75);
    stroke(ctx, 'rgba(255, 255, 255, 0.7)', 2);
  });
  if (wear === 2) {
    // Molida: una grieta y un mordisco en el borde.
    ctx.beginPath();
    ctx.moveTo(-8, -46);
    ctx.lineTo(4, -30);
    ctx.lineTo(-8, -18);
    ctx.lineTo(4, -4);
    stroke(ctx, STREET.outline, 3.6);
    circle(ctx, 62, -30, 12, STREET.iron[2]);
    ctx.beginPath();
    ctx.arc(62, -30, 12, Math.PI * 0.55, Math.PI * 1.35);
    stroke(ctx, STREET.outline, 3);
  }
  disc();
  stroke(ctx, STREET.outline, 3.6);
  shine(ctx, -28, -34, 24, 5, -0.12, 0.65);
}

function paintBeetleLeg(ctx: Ctx): void {
  const p = BEETLE;
  const foot = { x: -4, y: 26 };
  jointedLeg(ctx, [{ x: 0, y: 0 }, { x: -12, y: 10 }, foot], 7.5, p.skin[1], p.outline);
  ellipse(ctx, foot.x - 2, foot.y, 6, 3.4, p.skin[2]);
}

const LID_SHELL: CityTroopDesign = {
  id: 'lidShell',
  role: 'armored',
  letter: 'A',
  name: 'Tapa a la espalda',
  about: 'El escarabajo que elegiste, en pequeño, con la tapa de caparazón, como una tortuga. La cara va delante y a la vista: no promete que las semillas reboten ni que las demás se cubran detrás. Al caer, la tapa rueda por el suelo.',
  palette: BEETLE,
  size: 0.98,
  body: { width: 190, height: 80, cx: 88, cy: 38, at: { x: 10, y: -36 }, paint: paintShellBody },
  head: { width: 120, height: 120, cx: 66, cy: 76, at: { x: -66, y: -48 }, paint: paintShellHead },
  gear: { width: 190, height: 150, cx: 95, cy: 72, at: { x: 6, y: -34 }, follows: 'body', layer: 'middle', wears: 3, paint: paintLid },
  leg: { width: 44, height: 48, cx: 28, cy: 10, paint: paintBeetleLeg },
  legs: [
    { x: -28, y: -28, far: true, phase: 0.5 },
    { x: 8, y: -28, far: true, phase: 0 },
    { x: 44, y: -28, far: true, phase: 0.5, flip: true },
    { x: -38, y: -24, far: false, phase: 0 },
    { x: 2, y: -23, far: false, phase: 0.5 },
    { x: 40, y: -24, far: false, phase: 0, flip: true },
  ],
  gait: { perCell: 2.6, bob: 3, sway: 1.8, squash: 0, legSwing: 18 },
  fall: 'roll',
  medal: { x: 30, y: -20 },
  back: { x: 26, y: -72 },
  hitBox: { left: -106, right: 96, top: -146, bottom: 8 },
};

// ---------------------------------------------------------------------------
// B: la tapa delante, de canto

/** Las piezas de la propuesta B del Brick ya se colocan en su lienzo: aqui se deshace, que lo hace quien las registra. */
const brickPiece = (size: { cx: number; cy: number }, paint: (ctx: Ctx) => void) => (ctx: Ctx) => {
  ctx.translate(-size.cx, -size.cy);
  paint(ctx);
};

const MANHOLE = BRICK_RIGS.manhole;
const { body: BODY, head: HEAD, leg: LEG, shield: SHIELD } = BRICK_SIZE;
const LEG_SIZE = { width: LEG.width, height: LEG.height, cx: LEG.hipX, cy: LEG.hipY };

const LID_SHIELD: CityTroopDesign = {
  id: 'lidShield',
  role: 'armored',
  letter: 'B',
  name: 'Tapa delante',
  about: 'La propuesta B del Brick tal cual, a dos tercios. Es la más fiel, pero la tapa delante se lee como un escudo: el jugador esperará que las semillas reboten, y no rebotan. Al caer, la tapa se va rodando.',
  palette: { ...BEETLE, skin: ['#a9d2da', '#4f8597', '#1f3a4b'], accent: '#2b5366' },
  size: BRICK_REFERENCE_SIZE * (2 / 3),
  body: { ...BODY, at: MANHOLE.body, paint: brickPiece(BODY, (ctx) => paintBrickBody(ctx, 'manhole')) },
  head: { ...HEAD, at: MANHOLE.head, paint: (ctx, mood) => brickPiece(HEAD, (c) => paintBrickHead(c, 'manhole', mood))(ctx) },
  gear: {
    ...SHIELD,
    at: { x: MANHOLE.shield.x - MANHOLE.body.x, y: MANHOLE.shield.y - MANHOLE.body.y },
    follows: 'body',
    layer: 'front',
    wears: BRICK_DENTS.length,
    paint: (ctx, wear) => brickPiece(SHIELD, (c) => paintBrickShield(c, 'manhole', wear))(ctx),
  },
  leg: { ...LEG_SIZE, paint: brickPiece(LEG_SIZE, (ctx) => paintBrickLeg(ctx, 'manhole')) },
  legs: MANHOLE.legs,
  gait: { perCell: 2.6, bob: 4, sway: 1.4, squash: 0, legSwing: MANHOLE.legSwing },
  fall: 'roll',
  medal: MANHOLE.medal,
  back: { x: 10, y: -46 },
  hitBox: MANHOLE.hitBox,
};

export const ARMORED_DESIGNS: readonly CityTroopDesign[] = [LID_SHELL, LID_SHIELD];
