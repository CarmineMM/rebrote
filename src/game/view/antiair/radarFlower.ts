/**
 * Propuesta e) de la antiaerea (T-118), "La flor radar": una pasionaria abierta como una antena parabolica, que busca lo que vuela y le lanza polen.
 *
 * Sus tres estigmas, de verdad en la planta, son sus tres carriles: se enciende y dispara el que mira al de su blanco. En reposo barre el cielo y
 * suelta ondas; al tirar, los petalos se recogen y se vuelven a abrir. Lila, blanca y azul: ninguna otra planta del jardin lo es. Sin Phaser.
 */
import { circle, ellipse, type Ctx } from '../canvasKit';
import { fillStroke } from '../shooters/kit';
import { clamp, ease, mix, shotBeat, turn, type AntiairDesign, type Moment, type Part, type Placed, type Point } from './design';
import { paintCurl, paintFace, paintLeaf, type Face } from './kit';

const C = {
  outline: '#23543a',
  body: ['#d3f3a0', '#7cc060', '#347a48'],
  petal: ['#ffffff', '#dccbff', '#a58ae8'],
  petalLine: '#54409a',
  crown: ['#4b2aa8', '#f4f0ff', '#3f7be8'],
  heart: ['#fdf6a8', '#c8d94a'],
  heartLine: '#6b6a14',
  /** Las bolas de las antenas: amarillas y redondas. */
  ball: ['#fffbd0', '#ffd23a', '#ee8a1e'],
  ballLine: '#7a3f08',
  arm: ['#e6f59a', '#4b6b1e'],
  leaf: { fill: ['#86cf72', '#358450'], line: '#1d5538', vein: 'rgba(225, 250, 195, 0.55)' },
} as const;

/** El centro del plato, desde los pies, y lo aplastado que se ve de lado. */
const DISH: Point = { x: 0, y: -88 };
const FLAT = 0.5;
const SHOT_MS = 260;

/** El plato: diez petalos, la corona de filamentos y el corazon. Eje en el centro. */
function paintDish(ctx: Ctx): void {
  ctx.save();
  ctx.scale(1, FLAT);
  // Debajo asoma el canto, para que se lea hondo.
  ellipse(ctx, 0, 14, 58, 58, C.body[2]);
  const petal = (i: number, length: number, width: number, tint: string) => {
    ctx.save();
    ctx.rotate((i / 10) * Math.PI * 2 + Math.PI / 10);
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.bezierCurveTo(30, -width, length * 0.86, -width, length, 0);
    ctx.bezierCurveTo(length * 0.86, width, 30, width, 18, 0);
    ctx.closePath();
    const g = ctx.createLinearGradient(22, 0, length, 0);
    g.addColorStop(0, C.petal[2]);
    g.addColorStop(0.5, tint);
    g.addColorStop(1, C.petal[0]);
    fillStroke(ctx, g, C.petalLine, 3);
    ctx.restore();
  };
  for (let i = 0; i < 10; i += 2) petal(i, 80, 21, C.petal[1]);
  for (let i = 1; i < 10; i += 2) petal(i, 77, 20, C.petal[1]);
  // La corona: filamentos morados por dentro, blancos en medio y azules en la punta.
  ctx.lineCap = 'round';
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    for (const [from, to, color] of [[16, 32, C.crown[0]], [32, 41, C.crown[1]], [41, 54, C.crown[2]]] as const) {
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * from, Math.sin(a) * from);
      ctx.lineTo(Math.cos(a) * to, Math.sin(a) * to);
      ctx.strokeStyle = color;
      ctx.lineWidth = 4.6;
      ctx.stroke();
    }
  }
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(-6, -8, 3, 0, 0, 22);
  g.addColorStop(0, C.heart[0]);
  g.addColorStop(1, C.heart[1]);
  fillStroke(ctx, g, C.heartLine, 3);
  ctx.restore();
}

/** Un estigma, como una antena: un brazo fino y una bola en la punta. Eje en la raiz. */
function paintStigma(ctx: Ctx): void {
  ctx.lineCap = 'round';
  for (const [color, width] of [[C.arm[1], 7], [C.arm[0], 3]] as const) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -26);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, -34, 10.5, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(-3.5, -38, 1, 0, -34, 11);
  g.addColorStop(0, C.ball[0]);
  g.addColorStop(0.5, C.ball[1]);
  g.addColorStop(1, C.ball[2]);
  fillStroke(ctx, g, C.ballLine, 2.4);
}

function paintGlow(ctx: Ctx): void {
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
  g.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  g.addColorStop(0.35, 'rgba(255, 240, 170, 0.75)');
  g.addColorStop(1, 'rgba(255, 210, 90, 0)');
  circle(ctx, 0, 0, 24, g);
}

/** Una onda del radar: un arco que mira arriba. */
function paintWave(ctx: Ctx): void {
  for (const [color, width] of [['rgba(84, 64, 154, 0.55)', 7], ['#ffffff', 3.6]] as const) {
    ctx.beginPath();
    ctx.arc(0, 0, 30, -Math.PI * 0.76, -Math.PI * 0.24);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

/** El cuerpo, un caliz redondo con la cara y el cuello que sujeta el plato. Eje en los pies. */
function paintBody(ctx: Ctx, face: Face): void {
  ctx.beginPath();
  ctx.moveTo(-11, -90);
  ctx.quadraticCurveTo(-13, -76, -27, -68);
  ctx.bezierCurveTo(-52, -54, -50, -4, 0, -4);
  ctx.bezierCurveTo(50, -4, 52, -54, 27, -68);
  ctx.quadraticCurveTo(13, -76, 11, -90);
  ctx.closePath();
  const g = ctx.createRadialGradient(-15, -52, 5, 0, -34, 54);
  g.addColorStop(0, C.body[0]);
  g.addColorStop(0.5, C.body[1]);
  g.addColorStop(1, C.body[2]);
  fillStroke(ctx, g, C.outline, 3.4);
  ellipse(ctx, -31, -40, 4, 10, 'rgba(255, 255, 255, 0.5)', 0.3);
  ctx.translate(0, -40);
  paintFace(ctx, face, { outline: C.outline, cheek: 'rgba(255, 120, 150, 0.45)', gap: 14.5, eye: 10.5 });
}

function paintBackLeaves(ctx: Ctx): void {
  paintCurl(ctx, 34, -30, 1, 1.05, '#b4dc72', C.outline);
  for (const side of [-1, 1]) {
    const angle = (up: number) => (side > 0 ? -up : Math.PI + up);
    paintLeaf(ctx, side * 16, -14, 56, 17, angle(0.78), C.leaf);
    paintLeaf(ctx, side * 18, -12, 62, 19, angle(0.3), C.leaf);
  }
}

function paintFrontLeaves(ctx: Ctx): void {
  paintLeaf(ctx, -8, -8, 54, 18, Math.PI - 0.03, C.leaf);
  paintLeaf(ctx, 8, -8, 54, 18, 0.03, C.leaf);
  paintLeaf(ctx, -13, -4, 26, 12, 0, C.leaf);
}

/** El polen: una bola amarilla con su corona de filamentos. */
function paintPollen(ctx: Ctx): void {
  ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    for (const [from, to, color, width] of [[5, 15, C.petalLine, 5.4], [5, 11, C.petal[0], 3], [11, 15, C.crown[2], 3]] as const) {
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * from, Math.sin(a) * from);
      ctx.lineTo(Math.cos(a) * to, Math.sin(a) * to);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(-2, -3, 1, 0, 0, 8);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.4, '#ffe95a');
  g.addColorStop(1, '#f0a020');
  fillStroke(ctx, g, '#7a4a08', 2);
}

const body = (kind: Face): Part => ({ width: 100, height: 100, cx: 50, cy: 94, paint: (ctx) => paintBody(ctx, kind) });

const PARTS = {
  backLeaves: { width: 176, height: 82, cx: 84, cy: 70, paint: paintBackLeaves },
  ready: body('ready'),
  spent: body('spent'),
  asleep: body('asleep'),
  dish: { width: 172, height: 92, cx: 86, cy: 44, paint: paintDish },
  stigma: { width: 30, height: 58, cx: 15, cy: 50, paint: paintStigma },
  glow: { width: 48, height: 48, cx: 24, cy: 24, paint: paintGlow },
  wave: { width: 68, height: 40, cx: 34, cy: 36, paint: paintWave },
  frontLeaves: { width: 132, height: 36, cx: 66, cy: 26, paint: paintFrontLeaves },
} satisfies Record<string, Part>;

const POLLEN: Part = { width: 38, height: 38, cx: 19, cy: 19, paint: paintPollen };

/** Lo inclinado que esta el plato: hacia su blanco y, siempre, barriendo un poco. */
const dishTilt = (now: Moment): number => (now.asleep ? 0.42 : clamp(now.aim, -0.7, 0.7) * 0.42 + Math.sin(now.t * 1.7) * 0.05);

const STIGMAS = [-1, 0, 1] as const;
const stigmaAngle = (side: number): number => side * 0.92;

export const RADAR_FLOWER: AntiairDesign = {
  parts: PARTS,
  sideBy: 'lane',
  pose(now) {
    const { kick, load } = shotBeat(now, SHOT_MS);
    const tilt = dishTilt(now);
    const dip = kick * 7;
    const center = { x: DISH.x, y: DISH.y + dip };
    const onDish = (part: string, p: Point, extra: Omit<Placed, 'part' | 'x' | 'y'> = {}): Placed => ({ part, ...turn(p, center, tilt), ...extra, angle: (extra.angle ?? 0) + tilt });
    // Al tirar se recoge y se abre de nuevo; dormida, a medio cerrar.
    const spread = now.asleep ? 0.8 : mix(0.82, 1, ease(load * 2.2)) + kick * 0.06;
    const charged = now.asleep ? 0 : ease((load - 0.45) / 0.55);
    const look: Face = now.asleep ? 'asleep' : load < 0.3 && now.sinceMs < now.everyMs ? 'spent' : 'ready';
    const tip = (side: number) => ({ x: center.x + Math.sin(stigmaAngle(side)) * 36, y: center.y - 6 - Math.cos(stigmaAngle(side)) * 34 });
    const waves: Placed[] = now.asleep
      ? []
      : [0, 0.5].map((phase) => {
          const k = (now.t * 0.8 + phase) % 1;
          return onDish('wave', { x: center.x, y: center.y - 30 - k * 26 }, { sx: 0.6 + k * 0.9, sy: 0.6 + k * 0.9, alpha: Math.sin(k * Math.PI) * 0.8 });
        });
    return [
      { part: 'backLeaves', x: 0, y: 0 },
      { part: look, x: 0, y: 0, sx: 1 + kick * 0.07, sy: 1 - kick * 0.08 + Math.sin(now.t * 2.4) * 0.012 },
      onDish('dish', center, { sx: spread, sy: spread }),
      ...waves,
      ...STIGMAS.map((side) => {
        const fired = side === now.side && !now.asleep ? 1 - ease(load * 1.6) : 0;
        return onDish('stigma', { x: center.x + side * 6, y: center.y - 5 }, { angle: stigmaAngle(side) * (now.asleep ? 1.35 : 1), sy: 1 - fired * 0.35, sx: 1 + fired * 0.15 });
      }),
      onDish('glow', tip(now.side), { alpha: charged * (0.75 + Math.sin(now.t * 9) * 0.2) }),
      { part: 'frontLeaves', x: 0, y: 0 },
    ];
  },
  mouth(now) {
    const a = stigmaAngle(now.side);
    return turn({ x: DISH.x + Math.sin(a) * 40, y: DISH.y - 6 - Math.cos(a) * 38 }, DISH, dishTilt(now));
  },
  volley: { part: POLLEN, count: 3, gap: 0.09, spread: 5, arc: 22, spin: 2.2, shrink: 0.2 },
};
