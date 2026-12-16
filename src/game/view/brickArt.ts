/**
 * Arte del Brick (T-079), la tropa con escudo del brote 7, sin Phaser. Las tres propuestas de BK-02 (`BRICK_DESIGNS`), que
 * compara la galeria `/proposals/bichos.html` antes de elegir, sus medidas y montajes (`BRICK_SIZE`, `BRICK_RIGS`) y los
 * pintores del bicho: cuerpo, cabeza con tres caras (`BrickMood`) y una pata que se repite. Su escudo, con las abolladuras,
 * va en `brickShieldArt.ts`; los registra `brickTextures.ts`.
 *
 * Se llama asi por "dejar algo hecho un ladrillo", lo que hacia el virus Chernobyl con el ordenador. Es lento, testarudo y
 * va detras de su plancha: los ojos le asoman por encima, medio cerrados, como quien no piensa apartarse. De color Hierro,
 * el del brote 7 (B7-02): no lo tine la variante, porque es de este brote.
 *
 * Mismo estilo que los bichos del brote 3 (`bugArt.ts`, de donde saca las utilidades): degradado con la luz arriba a la
 * izquierda, contorno oscuro del mismo tono, reflejo suave, ojos con brillo, mejillas y pecas de pixel. Medidas en pixeles
 * de diseno con 160 por casilla, los pies en 0, 0 y mirando a la izquierda, por donde avanza.
 */
import { type Ctx, circle, ellipse } from './canvasKit';
import { brow, eye, freckles, jointedLeg, radial, roundRect, stroke, type LegMount, type Point } from './bugArt';

export type BrickDesign = 'woodlouse' | 'manhole' | 'ram';
export const BRICK_DESIGN_IDS: readonly BrickDesign[] = ['woodlouse', 'manhole', 'ram'];

/** Caras: tranquilo (testarudo, con los parpados a media asta), mordiendo y dolorido. */
export type BrickMood = 'idle' | 'attack' | 'hurt';
export const BRICK_MOODS: readonly BrickMood[] = ['idle', 'attack', 'hurt'];

export interface BrickProposal {
  readonly id: BrickDesign;
  readonly letter: string;
  readonly name: string;
  readonly about: string;
}

export const BRICK_DESIGNS: readonly BrickProposal[] = [
  {
    id: 'woodlouse',
    letter: 'A',
    name: 'Cochinilla con plancha',
    about:
      'Una cochinilla gorda de caparazón a bandas, con muchas patitas, que empuja una plancha de hierro remachada con una franja de aviso abajo. Asoma los ojos por encima, medio cerrados: no piensa apartarse.',
  },
  {
    id: 'manhole',
    letter: 'B',
    name: 'Escarabajo con tapa',
    about:
      'Un escarabajo de élitros de acero pavonado que carga de canto una tapa de alcantarilla con su dibujo de rombos y alguna mancha de óxido. La tapa redonda se lee de lejos y suena a hierro cuando le dan.',
  },
  {
    id: 'ram',
    letter: 'C',
    name: 'Ariete de chapa',
    about:
      'Un bicho cuadrado de chapa ondulada y remaches que avanza de frente con una pala curvada delante, como un ariete. Lleva un casquito con gafas y asoma por encima de la pala. El más máquina de los tres.',
  },
];

/** La que usa el juego hasta que Carmine elija en la galeria (BK-02): la cochinilla, la propuesta A. */
export const BRICK_DESIGN: BrickDesign = 'woodlouse';

// ---------------------------------------------------------------------------
// Medidas y montaje

/**
 * Lienzos de las piezas, en pixeles de diseno. `cx`, `cy` es el punto por el que se coloca cada una: el ancla del cuerpo, el
 * centro de la cabeza y la base del escudo (esta de pie en el suelo). La pata cuelga de su cadera (`hipX`, `hipY`).
 */
export const BRICK_SIZE = {
  body: { width: 260, height: 190, cx: 120, cy: 100 },
  head: { width: 130, height: 140, cx: 64, cy: 84 },
  leg: { width: 56, height: 60, hipX: 22, hipY: 14 },
  shield: { width: 160, height: 200, cx: 80, cy: 190 },
} as const;

/** Montaje del Brick (pies en 0, 0, mirando a la izquierda). */
export interface BrickRig {
  /** Donde va el ancla del cuerpo (`BRICK_SIZE.body.cx`, `cy`). */
  readonly body: Point;
  /** Centro de la cabeza: los ojos asoman enteros por encima del escudo (si no, la plancha le tapa la cara). */
  readonly head: Point;
  /** Base del escudo, en el suelo delante de el: ahi rebotan las semillas. */
  readonly shield: Point;
  /** Punto del escudo donde se ven los golpes de las semillas, respecto a su base. */
  readonly strike: Point;
  readonly legs: readonly LegMount[];
  /** Cuanto giran las patas al andar, en grados, hacia delante y hacia atras. */
  readonly legSwing: number;
  /** Medallita de nivel respecto al centro de la cabeza: en la nuca, sin tapar los ojos. */
  readonly medal: Point;
  /** Caja holgada para el doble clic de la ficha (T-010). */
  readonly hitBox: { readonly left: number; readonly right: number; readonly top: number; readonly bottom: number };
}

export const BRICK_RIGS: Record<BrickDesign, BrickRig> = {
  woodlouse: {
    body: { x: 26, y: -56 },
    head: { x: -34, y: -126 },
    shield: { x: -72, y: 3 },
    strike: { x: 0, y: -70 },
    legs: [
      { x: -8, y: -24, far: true, phase: 0.33 },
      { x: 24, y: -24, far: true, phase: 0.83 },
      { x: 56, y: -24, far: true, phase: 0.33 },
      { x: -22, y: -20, far: false, phase: 0.83 },
      { x: 8, y: -18, far: false, phase: 0.33 },
      { x: 38, y: -18, far: false, phase: 0.83 },
      { x: 68, y: -20, far: false, phase: 0.33 },
    ],
    legSwing: 12,
    medal: { x: 26, y: 4 },
    hitBox: { left: -116, right: 116, top: -196, bottom: 10 },
  },
  manhole: {
    body: { x: 28, y: -54 },
    head: { x: -30, y: -128 },
    shield: { x: -74, y: 3 },
    strike: { x: 0, y: -62 },
    legs: [
      { x: 2, y: -26, far: true, phase: 0.5 },
      { x: 34, y: -26, far: true, phase: 0 },
      { x: 64, y: -26, far: true, phase: 0.5 },
      { x: -12, y: -22, far: false, phase: 0 },
      { x: 20, y: -20, far: false, phase: 0.5 },
      { x: 52, y: -22, far: false, phase: 0 },
    ],
    legSwing: 15,
    medal: { x: 28, y: 2 },
    hitBox: { left: -128, right: 112, top: -196, bottom: 10 },
  },
  ram: {
    body: { x: 30, y: -60 },
    head: { x: -24, y: -144 },
    shield: { x: -70, y: 3 },
    strike: { x: -6, y: -70 },
    legs: [
      { x: 14, y: -26, far: true, phase: 0.5 },
      { x: 66, y: -26, far: true, phase: 0 },
      { x: -6, y: -22, far: false, phase: 0 },
      { x: 46, y: -22, far: false, phase: 0.5 },
    ],
    legSwing: 11,
    medal: { x: 26, y: 0 },
    hitBox: { left: -112, right: 120, top: -212, bottom: 10 },
  },
};

// ---------------------------------------------------------------------------
// Colores

interface BrickPalette {
  readonly outline: string;
  /** Claro, medio y oscuro del cuerpo. */
  readonly skin: readonly [string, string, string];
  /** Bandas, rayas o costuras del caparazon. */
  readonly accent: string;
  /** Barriga y cara, mas claras. */
  readonly belly: string;
  readonly cheek: string;
  /** Luces de virus: pecas de pixel. */
  readonly led: string;
}

/** Colores del bicho en cada propuesta: Hierro (B7-02), acero gris azulado, cada uno con su matiz. */
export const BRICK_PALETTES: Record<BrickDesign, BrickPalette> = {
  woodlouse: {
    outline: '#1b2236',
    skin: ['#c3cbe2', '#7884a6', '#3b4566'],
    accent: '#56618a',
    belly: '#dde2f0',
    cheek: 'rgba(255, 150, 190, 0.55)',
    led: '#8af7ff',
  },
  manhole: {
    outline: '#13232f',
    skin: ['#a9d2da', '#4f8597', '#1f3a4b'],
    accent: '#2b5366',
    belly: '#cde6ea',
    cheek: 'rgba(255, 150, 190, 0.5)',
    led: '#b7ff6a',
  },
  ram: {
    outline: '#1b2130',
    skin: ['#d4dae6', '#8590a6', '#434c62'],
    accent: '#5d6880',
    belly: '#e8ecf4',
    cheek: 'rgba(255, 150, 190, 0.5)',
    led: '#8af7ff',
  },
};

// ---------------------------------------------------------------------------
// Cara: comun a las tres propuestas

/**
 * Cara del Brick: dos ojos (el de atras mas pequeno) y la boca. Tranquilo, con los parpados a media asta, testarudo;
 * mordiendo, el ceno y la boca abierta con dientes; dolorido, los ojos apretados y una "o".
 */
function face(ctx: Ctx, mood: BrickMood, palette: BrickPalette, eyes: readonly (Point & { r: number })[], mouthAt: Point, lid: string): void {
  const outline = palette.outline;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  eyes.forEach((e, i) => {
    eye(ctx, e.x, e.y, e.r, e.r * 1.1, outline, mood === 'hurt', i === 0);
    if (mood === 'hurt') return;
    // Parpado a media asta: la mitad de arriba del ojo, del color de la piel.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(e.x, e.y, e.r, e.r * 1.1, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = lid;
    ctx.fillRect(e.x - e.r - 2, e.y - e.r * 1.2, e.r * 2 + 4, e.r * (mood === 'attack' ? 0.75 : 0.95));
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(e.x - e.r, e.y - e.r * (mood === 'attack' ? 0.38 : 0.18));
    ctx.lineTo(e.x + e.r, e.y - e.r * (mood === 'attack' ? 0.12 : 0.18));
    stroke(ctx, outline, 2.4);
    ctx.beginPath();
    ctx.ellipse(e.x, e.y, e.r, e.r * 1.1, 0, 0, Math.PI * 2);
    stroke(ctx, outline, 2.2);
    if (mood === 'attack') brow(ctx, e.x, e.y - 3, e.r, e.r, outline);
  });
  const { x, y } = mouthAt;
  ellipse(ctx, x + 14, y - 5, 6.5, 4, palette.cheek);
  if (mood === 'hurt') {
    ellipse(ctx, x, y + 1, 5.5, 4.8, '#3a1020');
    ctx.beginPath();
    ctx.ellipse(x, y + 1, 5.5, 4.8, 0, 0, Math.PI * 2);
    stroke(ctx, outline, 2);
  } else if (mood === 'attack') {
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 3);
    ctx.quadraticCurveTo(x, y + 13, x + 9, y - 4);
    ctx.closePath();
    ctx.fillStyle = '#3a1020';
    ctx.fill();
    stroke(ctx, outline, 2.4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 7, y - 3, 3.4, 4);
    ctx.fillRect(x + 2, y - 3.4, 3.4, 4);
  } else {
    // Morro torcido de testarudo, con un dientecito.
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 1);
    ctx.quadraticCurveTo(x - 1, y - 2, x + 8, y + 2);
    stroke(ctx, outline, 2.5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 3, y, 3.2, 3);
  }
}

/** Antena curva con su bolita, de (`x0`, `y0`) a (`x1`, `y1`). */
function antenna(ctx: Ctx, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, palette: BrickPalette, tip: string): void {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  stroke(ctx, palette.outline, 3.2);
  circle(ctx, x1, y1, 4.6, palette.outline);
  circle(ctx, x1, y1, 3.2, tip);
}

// ---------------------------------------------------------------------------
// A: cochinilla

function paintWoodlouseBody(ctx: Ctx, p: BrickPalette): void {
  ctx.lineJoin = 'round';
  // Barriga oscura asomando por debajo del caparazon.
  ellipse(ctx, 2, 32, 74, 14, p.skin[2]);
  // Caparazon en cupula.
  const dome = () => {
    ctx.beginPath();
    ctx.moveTo(-74, 34);
    ctx.bezierCurveTo(-82, -30, -30, -56, 10, -54);
    ctx.bezierCurveTo(56, -52, 96, -24, 92, 34);
    ctx.quadraticCurveTo(10, 44, -74, 34);
    ctx.closePath();
  };
  dome();
  ctx.fillStyle = radial(ctx, -10, -14, 92, p.skin);
  ctx.fill();
  stroke(ctx, p.outline, 3.6);
  // Bandas: cada una con su borde claro, como placas que se solapan.
  ctx.save();
  dome();
  ctx.clip();
  for (let i = 0; i < 6; i++) {
    const x = -48 + i * 25;
    ctx.beginPath();
    ctx.moveTo(x - 6, 40);
    ctx.quadraticCurveTo(x - 14, -10, x + 4, -60);
    stroke(ctx, p.accent, 4);
    ctx.beginPath();
    ctx.moveTo(x - 2, 40);
    ctx.quadraticCurveTo(x - 10, -10, x + 8, -60);
    stroke(ctx, 'rgba(255, 255, 255, 0.28)', 2.4);
  }
  ctx.restore();
  // Colita de placas pequenas detras.
  for (const [x, y, r] of [
    [90, 26, 11],
    [100, 30, 8],
  ] as const) {
    ellipse(ctx, x, y, r, r * 0.75, p.skin[1]);
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.75, 0, 0, Math.PI * 2);
    stroke(ctx, p.outline, 2.6);
  }
  freckles(ctx, p.led, [
    [22, -30, 4],
    [46, -18, 3],
    [-8, -38, 3],
  ]);
  ellipse(ctx, -30, -30, 22, 8, 'rgba(255, 255, 255, 0.4)', -0.5);
}

function paintWoodlouseHead(ctx: Ctx, mood: BrickMood, p: BrickPalette): void {
  antenna(ctx, -10, -20, -34, -54, -40, -66, p, p.led);
  antenna(ctx, 6, -22, 4, -56, 16, -64, p, p.led);
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 28, -0.1, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, -6, -6, 36, p.skin);
  ctx.fill();
  stroke(ctx, p.outline, 3.4);
  // Visera de placa sobre los ojos.
  ctx.beginPath();
  ctx.moveTo(-32, -10);
  ctx.quadraticCurveTo(-4, -34, 30, -14);
  stroke(ctx, p.accent, 4);
  face(
    ctx,
    mood,
    p,
    [
      { x: -14, y: -4, r: 9 },
      { x: 8, y: -6, r: 7.5 },
    ],
    { x: -18, y: 14 },
    p.skin[1],
  );
  ellipse(ctx, -16, -20, 9, 4, 'rgba(255, 255, 255, 0.45)', -0.4);
}

function paintWoodlouseLeg(ctx: Ctx, p: BrickPalette): void {
  const { hipX, hipY } = BRICK_SIZE.leg;
  const foot = { x: hipX + 3, y: hipY + 21 };
  jointedLeg(ctx, [{ x: hipX, y: hipY }, { x: hipX - 5, y: hipY + 10 }, foot], 7, p.skin[1], p.outline);
  ellipse(ctx, foot.x - 2, foot.y + 1, 5, 3.4, p.skin[2]);
}

// ---------------------------------------------------------------------------
// B: escarabajo

function paintBeetleBody(ctx: Ctx, p: BrickPalette): void {
  ctx.lineJoin = 'round';
  ellipse(ctx, -4, 30, 64, 13, p.skin[2]);
  // Pronoto, delante, y los elitros, redondos y brillantes.
  ctx.beginPath();
  ctx.ellipse(-52, -6, 28, 30, 0.2, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, -56, -14, 32, p.skin);
  ctx.fill();
  stroke(ctx, p.outline, 3.4);
  ctx.beginPath();
  ctx.ellipse(14, -2, 74, 46, -0.06, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, 0, -12, 80, p.skin);
  ctx.fill();
  stroke(ctx, p.outline, 3.6);
  // Costura de los elitros y sus estrias.
  ctx.beginPath();
  ctx.moveTo(-54, -20);
  ctx.quadraticCurveTo(10, -58, 84, -14);
  stroke(ctx, p.outline, 2.6);
  for (const dy of [-6, 10, 24]) {
    ctx.beginPath();
    ctx.moveTo(-50, dy - 6);
    ctx.quadraticCurveTo(14, dy - 40 + Math.abs(dy) * 0.6, 82, dy);
    stroke(ctx, p.accent, 2);
  }
  freckles(ctx, p.led, [
    [36, -20, 4],
    [54, -6, 3],
  ]);
  // Brillo de metal pavonado: una franja ancha y otra fina.
  ellipse(ctx, -6, -30, 34, 7, 'rgba(255, 255, 255, 0.42)', -0.18);
  ellipse(ctx, 40, -26, 12, 3, 'rgba(255, 255, 255, 0.5)', 0.1);
}

function paintBeetleHead(ctx: Ctx, mood: BrickMood, p: BrickPalette): void {
  antenna(ctx, -8, -22, -26, -52, -36, -58, p, p.skin[0]);
  antenna(ctx, 8, -24, 12, -54, 22, -60, p, p.skin[0]);
  // Pinzas, detras de la cabeza: abiertas al morder.
  const open = mood === 'attack' ? 0.5 : 0.15;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(-26, 18);
    ctx.rotate(side * open);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-22, side * 2, -24, side * 14);
    ctx.quadraticCurveTo(-12, side * 6, 0, side * 6);
    ctx.closePath();
    ctx.fillStyle = p.skin[2];
    ctx.fill();
    stroke(ctx, p.outline, 2.4);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.ellipse(0, 2, 32, 26, 0.05, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, -6, -4, 34, p.skin);
  ctx.fill();
  stroke(ctx, p.outline, 3.4);
  face(
    ctx,
    mood,
    p,
    [
      { x: -12, y: -4, r: 8.5 },
      { x: 9, y: -6, r: 7 },
    ],
    { x: -16, y: 14 },
    p.skin[1],
  );
  ellipse(ctx, -12, -18, 9, 4, 'rgba(255, 255, 255, 0.45)', -0.4);
}

function paintBeetleLeg(ctx: Ctx, p: BrickPalette): void {
  const { hipX, hipY } = BRICK_SIZE.leg;
  const knee = { x: hipX - 9, y: hipY + 10 };
  const foot = { x: hipX + 2, y: hipY + 24 };
  jointedLeg(ctx, [{ x: hipX, y: hipY }, knee, foot], 6, p.skin[2], p.outline);
  // Pinchitos de la pata.
  ctx.beginPath();
  ctx.moveTo(knee.x + 2, knee.y + 4);
  ctx.lineTo(knee.x - 4, knee.y + 7);
  stroke(ctx, p.outline, 2);
  ellipse(ctx, foot.x - 1, foot.y + 1, 5, 3, p.skin[2]);
}

// ---------------------------------------------------------------------------
// C: ariete de chapa

function paintRamBody(ctx: Ctx, p: BrickPalette): void {
  ctx.lineJoin = 'round';
  ellipse(ctx, 0, 34, 74, 12, p.skin[2]);
  // Caja de chapa con las esquinas redondas, algo mas alta detras.
  const box = () => {
    ctx.beginPath();
    ctx.moveTo(-70, 34);
    ctx.lineTo(-74, -18);
    ctx.quadraticCurveTo(-72, -40, -48, -42);
    ctx.lineTo(60, -50);
    ctx.quadraticCurveTo(86, -50, 88, -24);
    ctx.lineTo(90, 34);
    ctx.closePath();
  };
  box();
  const g = ctx.createLinearGradient(0, -50, 0, 40);
  g.addColorStop(0, p.skin[0]);
  g.addColorStop(0.5, p.skin[1]);
  g.addColorStop(1, p.skin[2]);
  ctx.fillStyle = g;
  ctx.fill();
  stroke(ctx, p.outline, 3.6);
  // Chapa ondulada: franjas claras y oscuras.
  ctx.save();
  box();
  ctx.clip();
  for (let x = -66; x < 92; x += 14) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.fillRect(x, -54, 5, 92);
    ctx.fillStyle = 'rgba(20, 26, 40, 0.22)';
    ctx.fillRect(x + 7, -54, 4, 92);
  }
  ctx.restore();
  // Faja de remaches.
  ctx.beginPath();
  ctx.moveTo(-72, 12);
  ctx.lineTo(90, 6);
  stroke(ctx, p.accent, 6);
  for (let x = -60; x <= 84; x += 24) {
    circle(ctx, x, 12 - (x + 72) * 0.037, 3.6, p.outline);
    circle(ctx, x, 12 - (x + 72) * 0.037, 2.4, p.skin[0]);
  }
  // Chimenea de escape detras, con su humito de luces.
  roundRect(ctx, 64, -72, 14, 26, 4);
  ctx.fillStyle = p.skin[2];
  ctx.fill();
  stroke(ctx, p.outline, 2.6);
  freckles(ctx, p.led, [
    [70, -80, 4],
    [76, -90, 3],
    [20, -26, 4],
  ]);
  ellipse(ctx, -36, -30, 26, 6, 'rgba(255, 255, 255, 0.4)', -0.08);
}

function paintRamHead(ctx: Ctx, mood: BrickMood, p: BrickPalette): void {
  // Casquito de chapa con su cresta.
  ctx.beginPath();
  ctx.ellipse(0, 4, 32, 26, 0, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, -6, -2, 34, [p.belly, p.skin[0], p.skin[1]]);
  ctx.fill();
  stroke(ctx, p.outline, 3.4);
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.quadraticCurveTo(-32, -34, 0, -34);
  ctx.quadraticCurveTo(32, -34, 34, 0);
  ctx.closePath();
  ctx.fillStyle = radial(ctx, -8, -24, 40, p.skin);
  ctx.fill();
  stroke(ctx, p.outline, 3.2);
  roundRect(ctx, -6, -44, 14, 12, 3);
  ctx.fillStyle = p.skin[1];
  ctx.fill();
  stroke(ctx, p.outline, 2.4);
  // Gafas de soldador subidas al casco, y los ojos debajo.
  ctx.beginPath();
  ctx.moveTo(-32, -10);
  ctx.lineTo(32, -10);
  stroke(ctx, p.outline, 4);
  for (const x of [-16, 8]) {
    circle(ctx, x, -14, 8, p.outline);
    circle(ctx, x, -14, 6, '#7fd8ff');
    circle(ctx, x - 2, -16, 2, '#ffffff');
  }
  face(
    ctx,
    mood,
    p,
    [
      { x: -12, y: 6, r: 8 },
      { x: 9, y: 5, r: 6.5 },
    ],
    { x: -18, y: 20 },
    p.skin[0],
  );
  ellipse(ctx, -14, -28, 9, 3.6, 'rgba(255, 255, 255, 0.5)', -0.3);
}

function paintRamLeg(ctx: Ctx, p: BrickPalette): void {
  const { hipX, hipY } = BRICK_SIZE.leg;
  // Pata de piston: muslo gordo, la barra y el pie plano.
  roundRect(ctx, hipX - 8, hipY - 4, 16, 16, 5);
  ctx.fillStyle = p.skin[1];
  ctx.fill();
  stroke(ctx, p.outline, 2.6);
  ctx.fillStyle = p.belly;
  ctx.fillRect(hipX - 3, hipY + 12, 6, 10);
  ctx.strokeStyle = p.outline;
  ctx.lineWidth = 2;
  ctx.strokeRect(hipX - 3, hipY + 12, 6, 10);
  roundRect(ctx, hipX - 11, hipY + 21, 22, 7, 3);
  ctx.fillStyle = p.skin[2];
  ctx.fill();
  stroke(ctx, p.outline, 2.4);
}

// ---------------------------------------------------------------------------
// Pintores de cada pieza

type BodyPainter = (ctx: Ctx, p: BrickPalette) => void;
type HeadPainter = (ctx: Ctx, mood: BrickMood, p: BrickPalette) => void;

const PAINTERS: Record<BrickDesign, { body: BodyPainter; head: HeadPainter; leg: BodyPainter }> = {
  woodlouse: { body: paintWoodlouseBody, head: paintWoodlouseHead, leg: paintWoodlouseLeg },
  manhole: { body: paintBeetleBody, head: paintBeetleHead, leg: paintBeetleLeg },
  ram: { body: paintRamBody, head: paintRamHead, leg: paintRamLeg },
};

/** Cuerpo del Brick, en su lienzo (`BRICK_SIZE.body`). */
export function paintBrickBody(ctx: Ctx, design: BrickDesign): void {
  ctx.translate(BRICK_SIZE.body.cx, BRICK_SIZE.body.cy);
  PAINTERS[design].body(ctx, BRICK_PALETTES[design]);
}

/** Cabeza del Brick con su cara, en su lienzo (`BRICK_SIZE.head`). */
export function paintBrickHead(ctx: Ctx, design: BrickDesign, mood: BrickMood): void {
  ctx.translate(BRICK_SIZE.head.cx, BRICK_SIZE.head.cy);
  PAINTERS[design].head(ctx, mood, BRICK_PALETTES[design]);
}

/** Una pata del Brick, colgando de su cadera, en su lienzo (`BRICK_SIZE.leg`). */
export function paintBrickLeg(ctx: Ctx, design: BrickDesign): void {
  PAINTERS[design].leg(ctx, BRICK_PALETTES[design]);
}
