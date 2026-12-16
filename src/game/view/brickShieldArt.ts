/**
 * Los escudos del Brick (T-079, BK-02), uno por propuesta, sin Phaser. La plancha de hierro remachada (A), la tapa de
 * alcantarilla (B) y la pala del ariete (C), cada uno en tres estados de abolladura (`BrickDent`) que la vista cambia con la
 * vida. Separado de `brickArt.ts`, de donde saca las medidas; lo registra `brickTextures.ts`. De pie en el suelo, se coloca
 * por su base (`BRICK_SIZE.shield`).
 *
 * Se ve de frente, algo girado hacia la camara y con su canto, para que se lea de lejos como lo que para las semillas. Es de
 * Hierro, el color del brote 7 (B7-02): el mismo acero gris azulado que las tropas que vuelven en el.
 */
import { type Ctx, circle, ellipse } from './canvasKit';
import { radial, roundRect, stroke } from './bugArt';
import { BRICK_SIZE, type BrickDesign } from './brickArt';

/** Abolladuras del escudo: 0, nuevo; 1, abollado (le quedan menos de dos tercios de vida); 2, molido (menos de un tercio). */
export type BrickDent = 0 | 1 | 2;
export const BRICK_DENTS: readonly BrickDent[] = [0, 1, 2];

/** Estado del escudo con la vida que le queda (de 0 a 1). */
export function brickDent(hpFraction: number): BrickDent {
  return hpFraction > 2 / 3 ? 0 : hpFraction > 1 / 3 ? 1 : 2;
}

/** Hierro de las planchas: el del tinte del brote 7, con su canto y sus remaches. */
const IRON = {
  outline: '#1c2430',
  light: '#e6edf6',
  mid: '#8c9dba',
  dark: '#46567a',
  edge: '#2e3a52',
  rivet: '#d7e0ee',
  /** Franja de aviso de la plancha: amarillo y negro, que no se confunden con el quemado. */
  warnYellow: '#ffd23f',
  warnBlack: '#26262e',
  /** Hierro colado de la tapa, mas oscuro, y sus manchas de oxido, apagadas. */
  cast: ['#b9c3d3', '#66738c', '#2f3850'] as const,
  rust: 'rgba(150, 96, 60, 0.5)',
} as const;

function linear(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, colors: readonly [string, string, string]): CanvasGradient {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, colors[0]);
  g.addColorStop(0.5, colors[1]);
  g.addColorStop(1, colors[2]);
  return g;
}

function rivet(ctx: Ctx, x: number, y: number, r = 3): void {
  circle(ctx, x, y, r + 1.2, IRON.outline);
  circle(ctx, x, y, r, IRON.rivet);
  circle(ctx, x - r * 0.35, y - r * 0.35, r * 0.35, '#ffffff');
}

/**
 * Abolladuras: hoyos con la sombra arriba a la izquierda y la luz abajo a la derecha (la luz viene de arriba a la
 * izquierda). `spots` van de la que sale antes a la que sale despues; el estado 1 pinta las tres primeras y el 2, todas.
 */
function dents(ctx: Ctx, dent: BrickDent, spots: ReadonlyArray<readonly [number, number, number]>): void {
  const shown = dent === 0 ? 0 : dent === 1 ? 3 : spots.length;
  for (const [x, y, r] of spots.slice(0, shown)) {
    ellipse(ctx, x, y, r, r * 0.82, 'rgba(18, 26, 42, 0.3)');
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.82, 0, Math.PI * 0.95, Math.PI * 1.75);
    stroke(ctx, 'rgba(10, 14, 24, 0.55)', 2.4);
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.8, r * 0.64, 0, Math.PI * 0.05, Math.PI * 0.75);
    stroke(ctx, 'rgba(255, 255, 255, 0.6)', 2);
  }
}

/** Grieta en zigzag, con el borde claro debajo: solo en el escudo molido. */
function crack(ctx: Ctx, points: ReadonlyArray<readonly [number, number]>): void {
  const path = (dx: number, dy: number) => {
    ctx.beginPath();
    ctx.moveTo(points[0][0] + dx, points[0][1] + dy);
    for (const [x, y] of points.slice(1)) ctx.lineTo(x + dx, y + dy);
  };
  ctx.lineJoin = 'miter';
  path(1.5, 1.5);
  stroke(ctx, 'rgba(255, 255, 255, 0.5)', 2);
  path(0, 0);
  stroke(ctx, IRON.outline, 3);
}

// ---------------------------------------------------------------------------
// A: plancha remachada

function paintPlate(ctx: Ctx, dent: BrickDent): void {
  const [l, t, w, h] = [-36, -114, 72, 114];
  // Canto, para que se vea gruesa.
  roundRect(ctx, l + 8, t - 5, w, h, 9);
  ctx.fillStyle = IRON.edge;
  ctx.fill();
  stroke(ctx, IRON.outline, 3);
  const plate = () => roundRect(ctx, l, t, w, h, 9);
  plate();
  ctx.fillStyle = linear(ctx, l, t, l + w, t + h, [IRON.light, IRON.mid, IRON.dark]);
  ctx.fill();
  ctx.save();
  plate();
  ctx.clip();
  // Franja de aviso abajo, en diagonal.
  ctx.fillStyle = IRON.warnBlack;
  ctx.fillRect(l, -24, w, 16);
  ctx.fillStyle = IRON.warnYellow;
  for (let x = l - 16; x < l + w; x += 16) {
    ctx.beginPath();
    ctx.moveTo(x, -8);
    ctx.lineTo(x + 8, -8);
    ctx.lineTo(x + 16, -24);
    ctx.lineTo(x + 8, -24);
    ctx.closePath();
    ctx.fill();
  }
  // Refuerzo en medio y el reflejo de arriba.
  ctx.fillStyle = 'rgba(20, 28, 44, 0.25)';
  ctx.fillRect(l, -66, w, 10);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.fillRect(l, -68, w, 2.4);
  dents(ctx, dent, [
    [-12, -88, 9],
    [14, -44, 8],
    [-4, -38, 6],
    [16, -96, 7],
    [-18, -48, 6],
    [4, -78, 5],
  ]);
  if (dent === 2) {
    crack(ctx, [
      [-36, -84],
      [-22, -78],
      [-16, -66],
      [-4, -62],
    ]);
  }
  ellipse(ctx, -16, -100, 12, 5, 'rgba(255, 255, 255, 0.45)', -0.4);
  ctx.restore();
  plate();
  stroke(ctx, IRON.outline, 3.4);
  for (const y of [-104, -61, -32]) {
    rivet(ctx, l + 8, y);
    rivet(ctx, l + w - 8, y);
  }
  rivet(ctx, 0, -104);
  // Molido: la esquina de arriba doblada hacia atras.
  if (dent === 2) {
    ctx.beginPath();
    ctx.moveTo(l + w - 22, t);
    ctx.lineTo(l + w, t + 20);
    ctx.lineTo(l + w - 10, t + 6);
    ctx.closePath();
    ctx.fillStyle = IRON.edge;
    ctx.fill();
    stroke(ctx, IRON.outline, 2.4);
  }
}

// ---------------------------------------------------------------------------
// B: tapa de alcantarilla

function paintManhole(ctx: Ctx, dent: BrickDent): void {
  const [cx, cy, rx, ry] = [0, -60, 52, 58];
  ellipse(ctx, cx + 8, cy - 3, rx, ry, IRON.edge);
  ctx.beginPath();
  ctx.ellipse(cx + 8, cy - 3, rx, ry, 0, 0, Math.PI * 2);
  stroke(ctx, IRON.outline, 3);
  const disc = () => {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  };
  disc();
  ctx.fillStyle = radial(ctx, cx - 6, cy - 8, 64, IRON.cast);
  ctx.fill();
  ctx.save();
  disc();
  ctx.clip();
  // Dibujo de rombos en relieve dentro del aro.
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx - 11, ry - 11, 0, 0, Math.PI * 2);
  ctx.clip();
  for (let d = -110; d <= 110; d += 13) {
    ctx.beginPath();
    ctx.moveTo(cx + d - 60, cy - 60);
    ctx.lineTo(cx + d + 60, cy + 60);
    ctx.moveTo(cx + d + 60, cy - 60);
    ctx.lineTo(cx + d - 60, cy + 60);
    stroke(ctx, 'rgba(255, 255, 255, 0.22)', 3);
  }
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx - 11, ry - 11, 0, 0, Math.PI * 2);
  stroke(ctx, IRON.outline, 2.6);
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx - 6, ry - 6, 0, 0, Math.PI * 2);
  stroke(ctx, 'rgba(255, 255, 255, 0.3)', 2);
  // Oxido apagado y las dos ranuras para levantarla.
  for (const [x, y, r] of [
    [-26, -28, 11],
    [30, -86, 8],
    [18, -24, 6],
  ] as const) {
    ellipse(ctx, x, y, r, r * 0.7, IRON.rust, 0.4);
  }
  for (const x of [-20, 20]) {
    roundRect(ctx, cx + x - 7, cy - 3, 14, 6, 3);
    ctx.fillStyle = IRON.outline;
    ctx.fill();
  }
  dents(ctx, dent, [
    [-18, -84, 9],
    [20, -42, 9],
    [-2, -50, 6],
    [24, -78, 7],
    [-30, -50, 7],
    [2, -22, 6],
  ]);
  if (dent === 2) {
    crack(ctx, [
      [-2, -118],
      [4, -100],
      [-6, -88],
      [2, -72],
    ]);
  }
  ellipse(ctx, -22, -96, 14, 5, 'rgba(255, 255, 255, 0.4)', -0.6);
  ctx.restore();
  disc();
  stroke(ctx, IRON.outline, 3.4);
  // Molida: le falta un mordisco del borde.
  if (dent === 2) {
    ctx.beginPath();
    ctx.arc(cx + 44, cy - 30, 10, 0, Math.PI * 2);
    ctx.fillStyle = IRON.edge;
    ctx.fill();
    stroke(ctx, IRON.outline, 2.4);
  }
}

// ---------------------------------------------------------------------------
// C: pala del ariete

function paintBlade(ctx: Ctx, dent: BrickDent): void {
  const blade = (dx: number, dy: number) => {
    ctx.beginPath();
    ctx.moveTo(-46 + dx, 0 + dy);
    ctx.lineTo(30 + dx, 0 + dy);
    ctx.quadraticCurveTo(44 + dx, -62 + dy, 28 + dx, -128 + dy);
    ctx.lineTo(-24 + dx, -128 + dy);
    ctx.quadraticCurveTo(-54 + dx, -70 + dy, -46 + dx, 0 + dy);
    ctx.closePath();
  };
  blade(9, -4);
  ctx.fillStyle = IRON.edge;
  ctx.fill();
  stroke(ctx, IRON.outline, 3);
  blade(0, 0);
  ctx.fillStyle = linear(ctx, -40, -128, 30, 0, [IRON.light, IRON.mid, IRON.dark]);
  ctx.fill();
  ctx.save();
  blade(0, 0);
  ctx.clip();
  // Chapa ondulada en horizontal, curvada como la pala.
  for (let y = -120; y < 0; y += 13) {
    ctx.beginPath();
    ctx.moveTo(-60, y);
    ctx.quadraticCurveTo(0, y + 8, 60, y);
    stroke(ctx, 'rgba(255, 255, 255, 0.3)', 3);
    ctx.beginPath();
    ctx.moveTo(-60, y + 6);
    ctx.quadraticCurveTo(0, y + 14, 60, y + 6);
    stroke(ctx, 'rgba(20, 28, 44, 0.28)', 2.6);
  }
  dents(ctx, dent, [
    [-16, -96, 9],
    [12, -36, 8],
    [-20, -30, 6],
    [10, -104, 7],
    [-26, -60, 6],
    [18, -70, 5],
  ]);
  if (dent === 2) {
    crack(ctx, [
      [28, -118],
      [18, -104],
      [24, -92],
      [12, -82],
    ]);
  }
  ellipse(ctx, -20, -108, 12, 5, 'rgba(255, 255, 255, 0.45)', -0.5);
  ctx.restore();
  blade(0, 0);
  stroke(ctx, IRON.outline, 3.4);
  // Cuchilla de abajo y el morro del ariete en medio.
  ctx.beginPath();
  ctx.moveTo(-46, -3);
  ctx.lineTo(30, -3);
  stroke(ctx, IRON.light, 3);
  circle(ctx, -6, -66, 15, IRON.outline);
  circle(ctx, -6, -66, 12.5, radial(ctx, -6, -66, 14, [IRON.light, IRON.mid, IRON.dark]));
  rivet(ctx, -6, -66, 3.6);
  for (const [x, y] of [
    [-30, -112],
    [18, -112],
    [-40, -16],
    [26, -16],
  ] as const) {
    rivet(ctx, x, y);
  }
  // Molida: una esquina de arriba arrancada.
  if (dent === 2) {
    ctx.beginPath();
    ctx.moveTo(-24, -129);
    ctx.lineTo(-6, -129);
    ctx.lineTo(-20, -112);
    ctx.closePath();
    ctx.fillStyle = IRON.edge;
    ctx.fill();
    stroke(ctx, IRON.outline, 2.4);
  }
}

const SHIELD_PAINTERS: Record<BrickDesign, (ctx: Ctx, dent: BrickDent) => void> = {
  woodlouse: paintPlate,
  manhole: paintManhole,
  ram: paintBlade,
};

/** El escudo del Brick en la propuesta `design` y con sus abolladuras, en su lienzo (`BRICK_SIZE.shield`), por su base. */
export function paintBrickShield(ctx: Ctx, design: BrickDesign, dent: BrickDent): void {
  ctx.translate(BRICK_SIZE.shield.cx, BRICK_SIZE.shield.cy);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  SHIELD_PAINTERS[design](ctx, dent);
}

/**
 * Chispa del rebote (T-079): la estrella de metal que sale donde la semilla da en el escudo y el "½" que dice que el golpe
 * llega a la mitad. En su lienzo cuadrado (`BRICK_SPARK.size`), centrada.
 */
export const BRICK_SPARK = { size: 64, badge: { width: 56, height: 44 } } as const;

export function paintBrickSpark(ctx: Ctx): void {
  const c = BRICK_SPARK.size / 2;
  const g = ctx.createRadialGradient(c, c, 0, c, c, c);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.3, 'rgba(220, 238, 255, 0.85)');
  g.addColorStop(1, 'rgba(160, 200, 255, 0)');
  circle(ctx, c, c, c, g);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const r = i % 2 === 0 ? c * 0.95 : c * 0.4;
    ctx.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
}

/** Insignia "½": circulo de chapa con el numero, que sube y se apaga sobre el escudo cuando una semilla rebota. */
export function paintBrickHalfBadge(ctx: Ctx): void {
  const { width, height } = BRICK_SPARK.badge;
  // Amarillo de aviso, el de la franja de la plancha: sobre el hierro gris se lee de lejos.
  roundRect(ctx, 3, 3, width - 6, height - 6, (height - 6) / 2);
  ctx.fillStyle = linear(ctx, 0, 0, 0, height, ['#fff1a6', IRON.warnYellow, '#d9a514']);
  ctx.fill();
  stroke(ctx, IRON.outline, 3.4);
  ctx.fillStyle = IRON.outline;
  ctx.font = `900 ${height * 0.64}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('½', width / 2, height / 2 + 1);
}
