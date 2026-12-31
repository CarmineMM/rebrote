/**
 * Propuesta f) de la antiaerea (T-118), "La jarra": una planta jarro, tambien carnivora, panzuda y con tapa, que escupe su jugo pegajoso al cielo.
 *
 * Mientras recarga se va llenando e hinchando con la tapa a medio bajar; al tirar la tapa salta, la panza se aplasta y sale el goteron. Dormida, la
 * tapa le cierra la boca. Vino y crema con pecas: no tiene dientes ni muerde. Siempre mas ancha que alta, tambien al tirar. Sin Phaser.
 */
import { circle, ellipse, type Ctx } from '../canvasKit';
import { fillStroke } from '../shooters/kit';
import { clamp, ease, mix, shotBeat, turn, type AntiairDesign, type Moment, type Part, type Placed, type Point } from './design';
import { paintCurl, paintFace, paintLeaf, paintStalk, type Face } from './kit';

const C = {
  outline: '#4a1a34',
  belly: ['#eef7a0', '#a9cf4e', '#5f8f34'],
  blush: 'rgba(178, 40, 84, 0.8)',
  freckle: 'rgba(150, 30, 76, 0.62)',
  lip: ['#ffe9b8', '#c22f5e'],
  throat: '#3a0f28',
  soup: ['#f8ffb0', '#c4ee3a', '#7cb81c'],
  lid: ['#f08a94', '#b82a58'],
  leaf: { fill: ['#9ad65e', '#3f8b3c'], line: '#1f5a2a', vein: 'rgba(230, 250, 180, 0.55)' },
} as const;

const SHOT_MS = 280;
/** Donde pivota al inclinarse, y el centro de su boca, desde los pies. */
const FOOT: Point = { x: 0, y: -10 };
const MOUTH: Point = { x: 0, y: -90 };
const LIP = { rx: 47, ry: 16 } as const;

function bellyPath(ctx: Ctx): void {
  const top = MOUTH.y - FOOT.y;
  ctx.beginPath();
  ctx.moveTo(-40, top);
  ctx.bezierCurveTo(-42, top + 14, -72, top + 20, -70, -30);
  ctx.bezierCurveTo(-67, -2, -36, 8, 0, 8);
  ctx.bezierCurveTo(36, 8, 67, -2, 70, -30);
  ctx.bezierCurveTo(72, top + 20, 42, top + 14, 40, top);
  ctx.closePath();
}

/** La panza con su cara. Eje en `FOOT`. */
function paintBelly(ctx: Ctx, face: Face): void {
  const top = MOUTH.y - FOOT.y;
  bellyPath(ctx);
  const g = ctx.createRadialGradient(-22, -42, 6, 0, -28, 80);
  g.addColorStop(0, C.belly[0]);
  g.addColorStop(0.5, C.belly[1]);
  g.addColorStop(1, C.belly[2]);
  fillStroke(ctx, g, C.outline, 3.6);
  ctx.save();
  bellyPath(ctx);
  ctx.clip();
  // Sonrojada hacia la boca, y pecas de vino.
  const blush = ctx.createLinearGradient(0, top, 0, top + 46);
  blush.addColorStop(0, C.blush);
  blush.addColorStop(1, 'rgba(178, 40, 84, 0)');
  ctx.fillStyle = blush;
  ctx.fillRect(-70, top, 140, 48);
  for (const [x, y, r, turned] of [[-49, -44, 5, 0.6], [-57, -24, 4, 0.2], [48, -48, 5.4, -0.5], [58, -28, 3.8, 0], [-26, -58, 3.6, 0.4], [30, -60, 3.4, -0.4], [-42, -7, 4.2, 0.9], [44, -8, 4.6, -0.8], [4, -58, 3, 0]] as const) {
    ellipse(ctx, x, y, r, r * 0.68, C.freckle, turned);
  }
  ctx.restore();
  ellipse(ctx, -43, -36, 5, 12, 'rgba(255, 255, 255, 0.5)', 0.24);
  ctx.translate(0, -32);
  paintFace(ctx, face, { outline: C.outline, cheek: 'rgba(255, 96, 120, 0.5)', gap: 17, eye: 12.5 });
}

/** El labio de costillas: `front`, la mitad que tapa el jugo. Eje en el centro de la boca. */
function paintLip(ctx: Ctx, front: boolean): void {
  if (!front) ellipse(ctx, 0, 0, LIP.rx, LIP.ry, C.throat);
  const [from, to] = front ? [0, Math.PI] : [Math.PI, Math.PI * 2];
  const ring = (width: number, style: string) => {
    ctx.beginPath();
    ctx.ellipse(0, 0, LIP.rx, LIP.ry, 0, from, to);
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.stroke();
  };
  ring(18, C.outline);
  ring(12.4, C.lip[0]);
  ctx.lineCap = 'butt';
  const ribs = 11;
  for (let i = 0; i < ribs; i++) {
    const a = mix(from, to, (i + 0.5) / ribs);
    const [x, y] = [Math.cos(a) * LIP.rx, Math.sin(a) * LIP.ry];
    const out = Math.hypot(Math.cos(a), Math.sin(a) * 0.9);
    ctx.beginPath();
    ctx.moveTo(x - (Math.cos(a) / out) * 6, y - (Math.sin(a) / out) * 6);
    ctx.lineTo(x + (Math.cos(a) / out) * 6, y + (Math.sin(a) / out) * 6);
    ctx.strokeStyle = C.lip[1];
    ctx.lineWidth = 5;
    ctx.stroke();
  }
}

/** El jugo que asoma por la boca, con sus burbujas. */
function paintSoup(ctx: Ctx): void {
  ctx.beginPath();
  ctx.ellipse(0, 0, 40, 14, 0, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(-8, -4, 2, 0, 0, 36);
  g.addColorStop(0, C.soup[0]);
  g.addColorStop(0.5, C.soup[1]);
  g.addColorStop(1, C.soup[2]);
  ctx.fillStyle = g;
  ctx.fill();
  for (const [x, y, r] of [[-14, -7, 7], [6, -10, 9], [20, -4, 5.4]] as const) {
    circle(ctx, x, y, r, C.soup[1]);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = C.soup[2];
    ctx.lineWidth = 1.8;
    ctx.stroke();
    circle(ctx, x - r * 0.3, y - r * 0.35, r * 0.3, '#ffffff');
  }
}

/** La tapa, de pie. Eje en la bisagra: al bajar se aplasta y pasa por encima de la boca. */
function paintLid(ctx: Ctx): void {
  ctx.beginPath();
  // Una hoja ancha con una sola punta, echada a un lado: partida en dos lobulos, su silueta se prestaba a otra cosa.
  ctx.moveTo(-14, 2);
  ctx.bezierCurveTo(-58, 4, -64, -24, -44, -35);
  ctx.bezierCurveTo(-20, -46, 14, -40, 44, -54);
  ctx.bezierCurveTo(50, -34, 58, 2, 14, 2);
  ctx.closePath();
  const g = ctx.createRadialGradient(-12, -32, 4, 0, -24, 48);
  g.addColorStop(0, C.lid[0]);
  g.addColorStop(1, C.lid[1]);
  fillStroke(ctx, g, C.outline, 3.4);
  ctx.strokeStyle = 'rgba(255, 226, 190, 0.7)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -3);
  ctx.quadraticCurveTo(10, -22, 36, -44);
  for (const [x0, y0, x1, y1, x2, y2] of [[-4, -6, -22, -8, -46, -20], [3, -15, -10, -24, -24, -32], [12, -24, 6, -32, 4, -37], [4, -14, 22, -12, 38, -16], [14, -25, 28, -26, 44, -32]] as const) {
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(x1, y1, x2, y2);
  }
  ctx.stroke();
}

function paintBackLeaves(ctx: Ctx): void {
  paintCurl(ctx, -44, -34, -1, 0.95, '#b4dc72', C.leaf.line);
  paintLeaf(ctx, -16, -14, 68, 24, Math.PI + 0.36, C.leaf);
  paintLeaf(ctx, 16, -14, 68, 24, -0.36, C.leaf);
}

/** Una jarrita que cuelga a su lado, con su tapa. Eje en la raiz del tallo. */
function paintBaby(ctx: Ctx): void {
  paintStalk(ctx, { x: 0, y: 0 }, { x: 14, y: -34 }, { x: 25, y: -29 }, 7, 5, '#8fce56', C.leaf.line);
  ctx.translate(27, -10);
  ctx.beginPath();
  ctx.moveTo(-9, -16);
  ctx.bezierCurveTo(-18, -8, -18, 8, 0, 8);
  ctx.bezierCurveTo(18, 8, 18, -8, 9, -16);
  ctx.closePath();
  fillStroke(ctx, C.belly[1], C.outline, 2.4);
  ellipse(ctx, 6, -1, 2.6, 1.8, C.freckle);
  ellipse(ctx, 1, 4, 2, 1.4, C.freckle);
  ellipse(ctx, -7, -3, 2, 4.4, 'rgba(255, 255, 255, 0.55)', 0.3);
  ctx.beginPath();
  ctx.ellipse(0, -16, 11, 4.4, 0, 0, Math.PI * 2);
  fillStroke(ctx, C.lid[1], C.outline, 2.4);
}

function paintFrontLeaves(ctx: Ctx): void {
  paintLeaf(ctx, -8, -8, 60, 19, Math.PI - 0.02, C.leaf);
  paintLeaf(ctx, 8, -8, 60, 19, 0.02, C.leaf);
  paintLeaf(ctx, -15, -4, 30, 13, 0, C.leaf);
}

/** El goteron, hacia la derecha. */
function paintGob(ctx: Ctx): void {
  ctx.beginPath();
  ctx.moveTo(-17, 0);
  ctx.quadraticCurveTo(-11, -9, -2, -12);
  ctx.bezierCurveTo(10, -16, 20, -8, 19, 1);
  ctx.bezierCurveTo(18, 13, 6, 15, -3, 11);
  ctx.quadraticCurveTo(-11, 8, -17, 0);
  ctx.closePath();
  const g = ctx.createRadialGradient(4, -5, 1, 6, 0, 18);
  g.addColorStop(0, C.soup[0]);
  g.addColorStop(0.5, C.soup[1]);
  g.addColorStop(1, C.soup[2]);
  fillStroke(ctx, g, '#446a10', 2.4);
  ellipse(ctx, 5, -6, 4.6, 2.6, 'rgba(255, 255, 255, 0.9)', -0.3);
  circle(ctx, 11, 4, 2, 'rgba(255, 255, 255, 0.6)');
}

const belly = (kind: Face): Part => ({ width: 156, height: 104, cx: 78, cy: 90, paint: (ctx) => paintBelly(ctx, kind) });
const lip = (front: boolean): Part => ({ width: 120, height: 58, cx: 60, cy: 29, paint: (ctx) => paintLip(ctx, front) });

const PARTS = {
  backLeaves: { width: 184, height: 80, cx: 98, cy: 68, paint: paintBackLeaves },
  baby: { width: 58, height: 52, cx: 8, cy: 44, paint: paintBaby },
  ready: belly('ready'),
  spent: belly('spent'),
  asleep: belly('asleep'),
  lid: { width: 124, height: 66, cx: 62, cy: 58, paint: paintLid },
  lipBack: lip(false),
  soup: { width: 88, height: 40, cx: 44, cy: 24, paint: paintSoup },
  lipFront: lip(true),
  frontLeaves: { width: 144, height: 36, cx: 72, cy: 26, paint: paintFrontLeaves },
} satisfies Record<string, Part>;

const GOB: Part = { width: 50, height: 34, cx: 26, cy: 17, paint: paintGob };

const lean = (now: Moment): number => (now.asleep ? 0.1 : clamp(now.aim, -0.6, 0.6) * 0.3) + Math.sin(now.t * 1.8) * 0.015;

/** Lo que se aplasta: de golpe al tirar, floja despues y cada vez mas hinchada. Nunca crece a lo alto. */
function squeeze(now: Moment): { readonly sx: number; readonly sy: number } {
  if (now.asleep) return { sx: 1.03, sy: 0.93 };
  const { kick, load } = shotBeat(now, SHOT_MS);
  const full = ease(load);
  const breath = Math.sin(now.t * 2.6) * 0.012;
  return { sx: mix(0.93, 1.02, full) + kick * 0.14 - breath, sy: mix(0.92, 1, full) - kick * 0.16 + breath };
}

export const PITCHER: AntiairDesign = {
  parts: PARTS,
  sideBy: 'lane',
  pose(now) {
    const { kick, load } = shotBeat(now, SHOT_MS);
    const { sx, sy } = squeeze(now);
    const tilt = lean(now);
    const top: Point = { x: 0, y: FOOT.y + (MOUTH.y - FOOT.y) * sy };
    const place = (part: string, p: Point, extra: Omit<Placed, 'part' | 'x' | 'y'> = {}): Placed => ({ part, ...turn(p, FOOT, tilt), ...extra, angle: (extra.angle ?? 0) + tilt });
    // De pie del todo al tirar; a medias mientras se llena; dormida, cerrada sobre la boca.
    const lid = now.asleep ? -0.62 : mix(0.5, 0.92, ease((load - 0.55) / 0.4)) * (1 - kick) + kick;
    // Abierta cuelga hacia un lado, con hueco entre ella y la boca: encima de la boca, la silueta era un monton de pisos. Al saltar se va mas.
    const open = now.asleep ? 0 : ease((lid - 0.4) / 0.5);
    const hinge = { x: -26 * open, y: top.y - LIP.ry * mix(1, 0.8, open) - 1 };
    const cover = place('lid', hinge, { sy: lid, sx: sx * mix(1, 0.86, open), angle: now.asleep ? 0 : Math.sin(now.t * 2.1) * 0.03 - open * 0.62 - kick * 0.2 });
    const level = now.asleep ? 0.7 : ease((load - 0.1) / 0.8);
    const bubble = 1 + Math.sin(now.t * 7) * 0.05 * level;
    const look: Face = now.asleep ? 'asleep' : load < 0.3 && now.sinceMs < now.everyMs ? 'spent' : 'ready';
    const mouth: Placed[] = [
      place('lipBack', top, { sx }),
      ...(level > 0.02 ? [place('soup', { x: top.x, y: top.y + mix(9, 0, level) }, { sx: sx * mix(0.7, 1, level), sy: level * bubble })] : []),
      place('lipFront', top, { sx }),
    ];
    return [
      { part: 'backLeaves', x: 0, y: 0 },
      ...(lid > 0 ? [cover] : []),
      place(look, FOOT, { sx, sy }),
      ...mouth,
      ...(lid > 0 ? [] : [cover]),
      { part: 'frontLeaves', x: 0, y: 0 },
      { part: 'baby', x: 40, y: -4, angle: Math.sin(now.t * 2) * 0.05 },
    ];
  },
  mouth(now) {
    return turn({ x: 0, y: MOUTH.y - 12 }, FOOT, lean(now));
  },
  volley: { part: GOB, count: 4, gap: 0.075, spread: 4, arc: 30, spin: 0, shrink: 0.22 },
};
