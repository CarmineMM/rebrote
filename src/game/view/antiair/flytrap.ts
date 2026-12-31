/**
 * La antiaerea del juego (T-118, propuesta d, "El cepo"), el atrapamoscas: una atrapamoscas abierta hacia el cielo como una almeja, que dispara las espinas de su borde.
 *
 * Nueve espinas en tres grupos: al tirar salen las del lado de su blanco, el cepo se cierra de golpe y, mientras recarga, se abre y le
 * vuelven a crecer. Verde por fuera y vino, coral y amarillo por dentro, ancha y a ras de suelo: ni tallo largo ni cabeza que muerde. Sin Phaser.
 */
import { circle, ellipse, type Ctx } from '../canvasKit';
import { fillStroke } from '../shooters/kit';
import { clamp, ease, mix, shotBeat, turn, type AntiairDesign, type Moment, type Part, type Placed, type Point } from './design';
import { paintFace, paintLeaf, paintStalk, type Face } from './kit';

const C = {
  outline: '#1f5130',
  skin: ['#d9f58c', '#86c94a', '#3b8c3c'],
  /** Por dentro, de la garganta al borde: vino, coral y amarillo, sin corte con la piel. Con el borde blanco y pepitas parecia una sandia. */
  inside: ['#5c0f3c', '#c92f62', '#ff8a5c', '#ffe07a'],
  lip: '#fff2a0',
  hair: '#ffe9c0',
  spine: ['#fffbe0', '#ffd98a', '#e8703a'],
  spineLine: '#7a3a12',
  leaf: { fill: ['#8fd45f', '#3b8a3a'], line: '#1f5a2a', vein: 'rgba(230, 250, 180, 0.55)' },
} as const;

/** La bisagra del cepo, desde los pies, y lo que mide: medio ancho, y alto de la valva de atras. */
const HINGE: Point = { x: 0, y: -38 };
const REACH = { x: 62, top: 66 } as const;
/** Donde arranca el borde de la valva de atras sobre la bisagra. */
const RIM_Y = -30;
const SPINES = 9;
const SNAP_MS = 240;

/** La valva de atras: su cara de dentro, partida arriba en dos lobulos. Eje en el centro de su borde de abajo. */
function paintBackLobe(ctx: Ctx): void {
  const { x: rx, top } = REACH;
  const lobe = () => {
    ctx.beginPath();
    ctx.moveTo(-rx - 3, 4);
    ctx.bezierCurveTo(-rx - 8, -top * 0.7, -rx * 0.66, -top * 1.2, -rx * 0.3, -top * 1.04);
    ctx.quadraticCurveTo(-rx * 0.1, -top * 0.98, 0, -top * 0.8);
    ctx.quadraticCurveTo(rx * 0.1, -top * 0.98, rx * 0.3, -top * 1.04);
    ctx.bezierCurveTo(rx * 0.66, -top * 1.2, rx + 8, -top * 0.7, rx + 3, 4);
    ctx.quadraticCurveTo(0, 46, -rx - 3, 4);
    ctx.closePath();
  };
  lobe();
  const g = ctx.createRadialGradient(0, 16, 14, 0, 2, 84);
  g.addColorStop(0, C.inside[0]);
  g.addColorStop(0.42, C.inside[1]);
  g.addColorStop(0.74, C.inside[2]);
  g.addColorStop(1, C.inside[3]);
  fillStroke(ctx, g, C.outline, 3.4);
  ctx.save();
  lobe();
  ctx.clip();
  // El nervio del medio y las venas de cada lobulo, en abanico.
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(92, 15, 60, 0.42)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 20);
  ctx.lineTo(0, -top * 0.78);
  ctx.stroke();
  ctx.lineWidth = 2;
  for (const side of [-1, 1]) {
    for (const [x, y] of [[20, -62], [40, -52], [56, -32], [62, -10]] as const) {
      ctx.beginPath();
      ctx.moveTo(side * 5, 12);
      ctx.quadraticCurveTo(side * x * 0.42, y * 0.62, side * x, y);
      ctx.stroke();
    }
  }
  ctx.restore();
  // Los pelos que la hacen saltar: tres por lobulo, como en la de verdad.
  for (const side of [-1, 1]) {
    for (const [x, y] of [[22, -40], [40, -26], [20, -18]] as const) {
      ctx.beginPath();
      ctx.moveTo(side * x, y + 7);
      ctx.lineTo(side * (x + 2), y - 5);
      ctx.strokeStyle = C.hair;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      circle(ctx, side * (x + 2), y - 6, 2.4, C.hair);
    }
  }
}

/** La valva de delante, un cuenco por fuera: ahi va la cara. Eje en el centro de su borde. */
function paintFrontLobe(ctx: Ctx, face: Face): void {
  const rx = REACH.x + 4;
  const bowl = () => {
    ctx.beginPath();
    ctx.moveTo(-rx, -4);
    ctx.quadraticCurveTo(0, 26, rx, -4);
    ctx.bezierCurveTo(rx + 2, 40, 34, 66, 0, 66);
    ctx.bezierCurveTo(-34, 66, -rx - 2, 40, -rx, -4);
    ctx.closePath();
  };
  // Las pestanas del borde de delante, por detras de el: no se tiran, son las que hacen de reja al cerrarse.
  for (const x of [-52, -35, -17.5, 0, 17.5, 35, 52]) {
    const y = 11 - (x / rx) ** 2 * 15;
    ctx.beginPath();
    ctx.moveTo(x - 5, y + 4);
    ctx.quadraticCurveTo(x * 1.06 - 3, y - 10, x * 1.18, y - 20);
    ctx.quadraticCurveTo(x * 1.06 + 4, y - 8, x + 5, y + 4);
    ctx.closePath();
    fillStroke(ctx, C.spine[0], C.spineLine, 2);
  }
  bowl();
  const g = ctx.createRadialGradient(-20, 18, 6, 0, 26, 72);
  g.addColorStop(0, C.skin[0]);
  g.addColorStop(0.5, C.skin[1]);
  g.addColorStop(1, C.skin[2]);
  fillStroke(ctx, g, C.outline, 3.4);
  // El labio, claro, y un brillo.
  ctx.beginPath();
  ctx.moveTo(-rx + 4, 0);
  ctx.quadraticCurveTo(0, 30, rx - 4, 0);
  ctx.strokeStyle = C.lip;
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.stroke();
  ellipse(ctx, -45, 22, 4.5, 11, 'rgba(255, 255, 255, 0.45)', 0.35);
  ctx.translate(0, 36);
  paintFace(ctx, face, { outline: C.outline, cheek: 'rgba(255, 110, 110, 0.45)', gap: 17, eye: 11 });
}

/** Una espina, apuntando hacia arriba, con el eje en su raiz. */
function paintSpine(ctx: Ctx): void {
  ctx.beginPath();
  ctx.moveTo(-5.4, 2);
  ctx.quadraticCurveTo(-3.6, -14, 0, -29);
  ctx.quadraticCurveTo(3.6, -14, 5.4, 2);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, 2, 0, -29);
  g.addColorStop(0, C.spine[2]);
  g.addColorStop(0.42, C.spine[1]);
  g.addColorStop(1, C.spine[0]);
  fillStroke(ctx, g, C.spineLine, 2);
}

/** Un cepo pequeno, cerrado, en la punta de su tallo. Eje en la raiz del tallo. */
function paintBaby(ctx: Ctx): void {
  paintStalk(ctx, { x: 0, y: 0 }, { x: 4, y: -20 }, { x: 18, y: -30 }, 9, 7, C.skin[1], C.outline);
  ctx.translate(23, -37);
  ctx.rotate(0.5);
  for (const x of [-9, -3, 3, 9]) {
    ctx.beginPath();
    ctx.moveTo(x - 2.2, -6);
    ctx.lineTo(x * 1.25, -17);
    ctx.lineTo(x + 2.2, -6);
    ctx.closePath();
    fillStroke(ctx, C.spine[1], C.spineLine, 1.4);
  }
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 11, 0, 0, Math.PI * 2);
  fillStroke(ctx, C.skin[1], C.outline, 2.4);
  ctx.beginPath();
  ctx.moveTo(-12, -4);
  ctx.quadraticCurveTo(0, -9, 12, -4);
  ctx.strokeStyle = C.inside[2];
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.stroke();
  ellipse(ctx, -5, 3, 4, 2.4, 'rgba(255, 255, 255, 0.45)');
}

function paintBackLeaves(ctx: Ctx): void {
  paintLeaf(ctx, -14, -12, 66, 24, Math.PI + 0.42, C.leaf);
  paintLeaf(ctx, 14, -12, 66, 24, -0.42, C.leaf);
}

function paintFrontLeaves(ctx: Ctx): void {
  paintLeaf(ctx, -6, -9, 58, 20, Math.PI - 0.04, C.leaf);
  paintLeaf(ctx, 6, -9, 58, 20, 0.04, C.leaf);
  paintLeaf(ctx, -14, -4, 28, 13, 0, C.leaf);
}

const face = (kind: Face): Part => ({ width: 144, height: 100, cx: 72, cy: 26, paint: (ctx) => paintFrontLobe(ctx, kind) });
const SPINE: Part = { width: 18, height: 38, cx: 9, cy: 33, paint: paintSpine };

const PARTS = {
  backLeaves: { width: 160, height: 64, cx: 80, cy: 54, paint: paintBackLeaves },
  baby: { width: 56, height: 70, cx: 10, cy: 62, paint: paintBaby },
  back: { width: 152, height: 124, cx: 76, cy: 90, paint: paintBackLobe },
  spine: SPINE,
  ready: face('ready'),
  spent: face('spent'),
  asleep: face('asleep'),
  frontLeaves: { width: 140, height: 40, cx: 70, cy: 28, paint: paintFrontLeaves },
} satisfies Record<string, Part>;

/** Lo abierto que esta el cepo, de 0 a 1. */
function openness(now: Moment): number {
  if (now.asleep) return 0.2;
  const { sinceMs } = now;
  // Se cierra de un mordisco (70 ms), aguanta y se abre.
  if (sinceMs < 70) return mix(1, 0.12, ease(sinceMs / 70));
  // Con impulso o A toda marcha recarga antes: que le de tiempo a abrirse.
  return mix(0.12, 1, ease((sinceMs - SNAP_MS) / Math.min(420, Math.max(1, (now.everyMs - SNAP_MS) * 0.6))));
}

const lean = (now: Moment): number => (now.asleep ? 0.16 : clamp(now.aim, -0.55, 0.55) * 0.5) + Math.sin(now.t * 2.3) * 0.02;

/** La raiz de la espina `i` y hacia donde sale (radianes desde la vertical), con el cepo `open`. */
function spineAt(i: number, open: number): Point & { readonly angle: number } {
  const angle = mix(-1.32, 1.32, i / (SPINES - 1));
  const height = mix(0.25, 1, open);
  return { x: HINGE.x + Math.sin(angle) * (REACH.x + 2), y: HINGE.y + RIM_Y - Math.cos(angle) * REACH.top * 1.02 * height, angle: angle * mix(0.55, 0.9, open) };
}

const groupOf = (i: number): number => Math.floor(i / 3) - 1;

export const FLYTRAP: AntiairDesign = {
  parts: PARTS,
  sideBy: 'sight',
  pose(now) {
    const { kick, load } = shotBeat(now, SNAP_MS);
    const open = openness(now);
    const tilt = lean(now);
    const sway = Math.sin(now.t * 1.9) * 0.05;
    const place = (part: string, p: Point, extra: Omit<Placed, 'part' | 'x' | 'y'> = {}): Placed => ({ part, ...turn(p, HINGE, tilt), ...extra, angle: (extra.angle ?? 0) + tilt });
    const spines = Array.from({ length: SPINES }, (_, i) => {
      const { angle, ...root } = spineAt(i, open);
      const grown = !now.asleep && groupOf(i) === now.side ? ease((load - 0.25) / 0.7) : 1;
      return place('spine', root, { angle, sx: mix(0.5, 1, grown), sy: grown });
    }).filter(({ sy }) => (sy ?? 1) > 0.02);
    const look: Face = now.asleep ? 'asleep' : load < 0.3 && now.sinceMs < now.everyMs ? 'spent' : 'ready';
    return [
      { part: 'backLeaves', x: 0, y: 0 },
      { part: 'baby', x: 44, y: -6, angle: sway, sx: 1 },
      { part: 'baby', x: -44, y: -6, angle: -sway, sx: -1 },
      ...spines,
      place('back', { x: 0, y: HINGE.y + RIM_Y }, { sy: mix(0.25, 1, open) }),
      place(look, { x: 0, y: HINGE.y + RIM_Y + mix(-8, 4, open) }, { sx: 1 + kick * 0.05, sy: mix(1.1, 1, open) }),
      { part: 'frontLeaves', x: 0, y: 0 },
    ];
  },
  mouth(now) {
    const { x, y } = spineAt(SPINES >> 1, 1);
    return turn({ x: x + now.side * 40, y: y - 16 + Math.abs(now.side) * 26 }, HINGE, lean(now));
  },
  volley: { part: SPINE, count: 3, gap: 0.05, spread: 13, arc: 8, spin: 0, shrink: 0 },
};
