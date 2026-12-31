/**
 * Piezas del pepinillo del diablo (T-118): medidas, colores y pintores del fruto, sus hojas, su tallo, su flor y la semilla que lanza.
 *
 * Sin Phaser. El fruto va en su propia textura (`paintFruit`), con los pies abajo y la boca arriba: la galeria lo hincha, lo encoge y lo inclina
 * (`motion.ts`), y cada propuesta (`designs.ts`) dice donde nace y que tiene detras y delante. Para que nadie lo confunda con una disparadora
 * no tiene canon ni mira de lado: mira arriba con dos ojos y lleva un cuello de petalos amarillos. Es de pepinillo, con vetas y verruguitas: sin
 * costillas ni pinchos (no es un cactus) y sin dientes. Medidas en pixeles de diseno, 160 por casilla.
 */
import { circle, ellipse, leafShape, smallFlower, type Ctx } from '../canvasKit';
import { curveTube, fillStroke } from '../shooters/kit';

export type { Ctx };

/** La planta sin sus frutos: como la disparadora de alta, con los pies en el suelo. */
export const CUCUMBER_SIZE = { width: 176, height: 180, footX: 88, footY: 174 } as const;

/** Un fruto a tamano 1: `rootX`, `rootY`, donde se agarra; `mouthY`, su boca. */
export const FRUIT_SIZE = { width: 116, height: 146, rootX: 58, rootY: 136, mouthY: 26 } as const;

/** La cara del fruto: lleno y atento, recien exprimido o dormido. */
export type FruitFace = 'ready' | 'spent' | 'asleep';
export const FRUIT_FACES: readonly FruitFace[] = ['ready', 'spent', 'asleep'];

export const CUCUMBER_COLORS = {
  outline: '#1d4a2c',
  /** Verde de pepino, mas oscuro que el de la disparadora. */
  body: ['#b6de6e', '#5a9c3f', '#235c36'],
  stripe: 'rgba(240, 252, 184, 0.7)',
  bump: '#a5d46a',
  /** Cuello de petalos: lo que mas se ve de lejos. */
  petal: ['#fff3a0', '#ffcf2e', '#e89a12'],
  petalLine: '#8a5406',
  mouth: '#c8e67a',
  bore: '#17331c',
  /** Jugo: lo que brilla en la boca y la estela del chorro. */
  juice: '#e8ffb0',
  leaf: ['#8fd45f', '#3b8a3a'],
  leafLine: '#1f5a2a',
  vein: 'rgba(230, 250, 180, 0.55)',
  stem: ['#b4dc72', '#4f933f'],
  cheek: 'rgba(255, 120, 110, 0.42)',
  /** Semillas: pardas y con brillo, como las de verdad. */
  seed: ['#fff0c0', '#c9843a', '#7a4316'],
  seedLine: '#4a240a',
} as const;

const C = CUCUMBER_COLORS;
const X = FRUIT_SIZE.rootX;

/** Contorno del fruto: ovalado, algo mas gordo abajo. */
function fruitPath(ctx: Ctx): void {
  const top = FRUIT_SIZE.mouthY + 4;
  const bottom = FRUIT_SIZE.rootY;
  ctx.beginPath();
  ctx.moveTo(X, bottom);
  ctx.bezierCurveTo(X + 34, bottom, X + 42, bottom - 24, X + 39, bottom - 48);
  ctx.bezierCurveTo(X + 37, bottom - 74, X + 31, top + 10, X + 16, top);
  ctx.lineTo(X - 14, top);
  ctx.bezierCurveTo(X - 30, top + 6, X - 37, bottom - 76, X - 36, bottom - 50);
  ctx.bezierCurveTo(X - 35, bottom - 24, X - 32, bottom, X, bottom);
  ctx.closePath();
}

/** Verruguitas de pepinillo, redondas y con su brillo. */
const BUMPS: ReadonlyArray<readonly [number, number, number]> = [
  [-30, 104, 4.2],
  [-19, 119, 3.8],
  [29, 100, 4],
  [20, 118, 4.4],
  [2, 112, 3.4],
  [-3, 128, 3.8],
  [31, 78, 3],
  [-31, 80, 3],
];

/** Vetas palidas: de donde a donde y lo gruesas que son. */
const STREAKS: ReadonlyArray<readonly [number, number, number, number, number]> = [
  [-13, 40, -24, 58, 3.4],
  [-2, 38, -4, 50, 3],
  [9, 40, 19, 56, 3.4],
  [16, 104, 15, 114, 3],
  [-12, 106, -10, 116, 3],
];

function paintPetals(ctx: Ctx, front: boolean): void {
  const y = FRUIT_SIZE.mouthY + 3;
  // Cinco, como la flor del pepino: detras de la boca, los que se abren hacia arriba; delante, los que se doblan sobre el fruto.
  const petals: ReadonlyArray<readonly [number, number, number]> = front
    ? [
        [-7, Math.PI * 0.74, 23],
        [7, Math.PI * 0.26, 23],
      ]
    : [
        [-8, -Math.PI * 0.84, 27],
        [8, -Math.PI * 0.16, 27],
        [0, -Math.PI * 0.5, 21],
      ];
  for (const [dx, angle, length] of petals) {
    leafShape(ctx, X + dx, y, length, length * 0.72, angle);
    const g = ctx.createLinearGradient(X + dx, y, X + dx + Math.cos(angle) * length, y + Math.sin(angle) * length);
    g.addColorStop(0, C.petal[2]);
    g.addColorStop(0.45, C.petal[1]);
    g.addColorStop(1, C.petal[0]);
    fillStroke(ctx, g, C.petalLine, 2.2);
  }
}

function paintEyes(ctx: Ctx, face: FruitFace): void {
  for (const side of [-1, 1]) {
    const x = X + side * 13.5;
    const y = 73;
    ctx.strokeStyle = C.outline;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (face === 'ready') {
      ellipse(ctx, x, y, 11.5, 14, '#ffffff');
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(x, y, 11.5, 14, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Mira arriba.
      circle(ctx, x + 0.8, y - 5.4, 6.6, '#16241a');
      circle(ctx, x + 3, y - 8.4, 2.4, '#ffffff');
      continue;
    }
    ctx.lineWidth = 4;
    ctx.beginPath();
    if (face === 'asleep') {
      ctx.arc(x, y - 2, 9, 0.15 * Math.PI, 0.85 * Math.PI);
    } else {
      // Apretados, del esfuerzo: > y <.
      ctx.moveTo(x + side * 8, y - 8);
      ctx.lineTo(x - side * 6, y);
      ctx.lineTo(x + side * 8, y + 8);
    }
    ctx.stroke();
  }
}

function paintSmile(ctx: Ctx, face: FruitFace): void {
  const y = 95;
  ctx.strokeStyle = C.outline;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (face === 'spent') {
    ctx.ellipse(X, y + 2, 5, 4, 0, 0, Math.PI * 2);
    ctx.fillStyle = C.bore;
    ctx.fill();
  } else if (face === 'asleep') {
    ctx.moveTo(X - 4, y + 1);
    ctx.lineTo(X + 4, y + 1);
    ctx.stroke();
  } else {
    ctx.arc(X, y - 5, 8, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  }
}

/** El fruto entero, de pie, con la boca arriba. */
export function paintFruit(ctx: Ctx, face: FruitFace): void {
  const { mouthY, rootY } = FRUIT_SIZE;
  paintPetals(ctx, false);
  fruitPath(ctx);
  const g = ctx.createRadialGradient(X - 15, 62, 6, X, 88, 62);
  g.addColorStop(0, C.body[0]);
  g.addColorStop(0.45, C.body[1]);
  g.addColorStop(1, C.body[2]);
  fillStroke(ctx, g, C.outline, 3.4);

  ctx.save();
  fruitPath(ctx);
  ctx.clip();
  // Piel de pepinillo: la punta palida, vetas cortas y sueltas que salen de ella y el brillo de la piel tersa. Nada de costillas, que son de cactus.
  const tip = ctx.createLinearGradient(0, mouthY, 0, mouthY + 52);
  tip.addColorStop(0, 'rgba(244, 252, 190, 0.85)');
  tip.addColorStop(1, 'rgba(244, 252, 190, 0)');
  ctx.fillStyle = tip;
  ctx.fillRect(0, mouthY, FRUIT_SIZE.width, 54);
  ctx.strokeStyle = C.stripe;
  ctx.lineCap = 'round';
  for (const [x0, y0, x1, y1, width] of STREAKS) {
    ctx.beginPath();
    ctx.moveTo(X + x0, y0);
    ctx.quadraticCurveTo(X + (x0 + x1) / 2 + Math.sign(x1) * 2, (y0 + y1) / 2, X + x1, y1);
    ctx.lineWidth = width;
    ctx.stroke();
  }
  // Sombra abajo, donde se mete entre las hojas.
  ellipse(ctx, X, rootY + 2, 34, 14, 'rgba(16, 50, 30, 0.3)');
  ctx.restore();
  for (const [dx, y, r] of BUMPS) {
    circle(ctx, X + dx, y + r * 0.4, r, 'rgba(20, 60, 34, 0.45)');
    circle(ctx, X + dx, y, r, C.bump);
    circle(ctx, X + dx - r * 0.3, y - r * 0.35, r * 0.4, 'rgba(255, 255, 255, 0.8)');
  }
  ellipse(ctx, X - 27, 66, 4.6, 14, 'rgba(255, 255, 255, 0.42)', 0.16);

  // Mejillas y cara, sobre una zona lisa.
  ellipse(ctx, X - 25, 91, 6.5, 4.4, C.cheek);
  ellipse(ctx, X + 25, 91, 6.5, 4.4, C.cheek);
  paintEyes(ctx, face);
  paintSmile(ctx, face);

  // La boca: apretada si esta lleno, abierta y goteando recien exprimido.
  paintPetals(ctx, true);
  const open = face === 'spent';
  const rx = open ? 15 : 13;
  ellipse(ctx, X, mouthY + 3, rx, open ? 7 : 6, C.mouth);
  ctx.strokeStyle = C.outline;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(X, mouthY + 3, rx, open ? 7 : 6, 0, 0, Math.PI * 2);
  ctx.stroke();
  ellipse(ctx, X, mouthY + 3, open ? 10 : 6.5, open ? 4 : 2.6, C.bore);
  if (open) {
    ellipse(ctx, X + 11, mouthY + 12, 2.6, 4.4, C.juice);
    ellipse(ctx, X - 13, mouthY + 9, 2, 3.4, C.juice);
  } else {
    // Asoma una semilla: esta lleno.
    ellipse(ctx, X, mouthY + 0.5, 4, 3.2, C.seed[1]);
    ellipse(ctx, X - 1, mouthY - 0.6, 1.6, 1, C.seed[0]);
  }
}

/** Hoja de pepino: ancha, en corazon y con sus nervios, desde (`x`, `y`) hacia `angle`. */
export function paintVineLeaf(ctx: Ctx, x: number, y: number, size: number, angle: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(size * 0.02, -size * 0.3, size * 0.2, -size * 0.52, size * 0.4, -size * 0.4);
  ctx.quadraticCurveTo(size * 0.5, -size * 0.5, size * 0.66, -size * 0.3);
  ctx.quadraticCurveTo(size * 0.84, -size * 0.24, size, 0);
  ctx.quadraticCurveTo(size * 0.84, size * 0.24, size * 0.66, size * 0.3);
  ctx.quadraticCurveTo(size * 0.5, size * 0.5, size * 0.4, size * 0.4);
  ctx.bezierCurveTo(size * 0.2, size * 0.52, size * 0.02, size * 0.3, 0, 0);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, -size * 0.4, size * 0.4, size * 0.5);
  g.addColorStop(0, C.leaf[0]);
  g.addColorStop(1, C.leaf[1]);
  fillStroke(ctx, g, C.leafLine, 2.4);
  ctx.strokeStyle = C.vein;
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(size * 0.08, 0);
  ctx.lineTo(size * 0.86, 0);
  for (const side of [-1, 1]) {
    ctx.moveTo(size * 0.2, 0);
    ctx.lineTo(size * 0.42, side * size * 0.26);
    ctx.moveTo(size * 0.45, 0);
    ctx.lineTo(size * 0.66, side * size * 0.18);
  }
  ctx.stroke();
  ctx.restore();
}

export interface Bend {
  readonly from: { readonly x: number; readonly y: number };
  readonly via: { readonly x: number; readonly y: number };
  readonly to: { readonly x: number; readonly y: number };
}

/** Tallo con pelusa clara, de `w0` a `w1` de ancho. */
export function paintStem(ctx: Ctx, { from, via, to }: Bend, w0: number, w1: number): void {
  curveTube(ctx, from, via, to, w0, w1);
  const g = ctx.createLinearGradient(from.x - w0, 0, from.x + w0, 0);
  g.addColorStop(0, C.stem[0]);
  g.addColorStop(1, C.stem[1]);
  fillStroke(ctx, g, C.outline, 2.8);
  ctx.beginPath();
  ctx.moveTo(from.x - w0 * 0.18, from.y);
  ctx.quadraticCurveTo(via.x - w0 * 0.18, via.y, to.x - w1 * 0.18, to.y);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** Zarcillo enroscado que sale de (`x`, `y`) hacia `side`. */
export function paintTendril(ctx: Ctx, x: number, y: number, side: 1 | -1, size = 1): void {
  const curl = () => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + side * 16 * size, y - 4 * size, x + side * 20 * size, y - 18 * size);
    ctx.bezierCurveTo(x + side * 23 * size, y - 32 * size, x + side * 38 * size, y - 28 * size, x + side * 33 * size, y - 17 * size);
    ctx.quadraticCurveTo(x + side * 29 * size, y - 12 * size, x + side * 26 * size, y - 19 * size);
  };
  ctx.lineCap = 'round';
  curl();
  ctx.strokeStyle = C.outline;
  ctx.lineWidth = 5;
  ctx.stroke();
  curl();
  ctx.strokeStyle = C.stem[0];
  ctx.lineWidth = 2.4;
  ctx.stroke();
}

/** La flor amarilla de la mata. */
export function paintFlower(ctx: Ctx, x: number, y: number, r: number): void {
  smallFlower(ctx, x, y, r + 1, C.petalLine, C.petalLine);
  smallFlower(ctx, x, y, r, C.petal[1], C.petal[2]);
}

/** Una semilla del chorro, apuntando a la derecha, con su gota de jugo detras. */
export const SEED_SIZE = { width: 34, height: 18, cx: 22, cy: 9 } as const;

export function paintJetSeed(ctx: Ctx): void {
  const { cx, cy } = SEED_SIZE;
  leafShape(ctx, cx + 4, cy, 24, 6.4, Math.PI);
  ctx.fillStyle = 'rgba(232, 255, 176, 0.75)';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx, cy, 8.5, 5.6, 0, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(cx - 2, cy - 2, 0.5, cx, cy, 9);
  g.addColorStop(0, C.seed[0]);
  g.addColorStop(0.45, C.seed[1]);
  g.addColorStop(1, C.seed[2]);
  fillStroke(ctx, g, C.seedLine, 2);
}
