/**
 * Lo que pinta la galeria de la antiaerea para sus propuestas nuevas (T-118, `cucumberLab.tsx`): cada una tirando a una Dropper, sus momentos
 * quietos, las tres en el tablero y sus siluetas al lado de la disparadora.
 *
 * Solo desarrollo. Canvas 2D sin Phaser, con los pintores y el movimiento de `view/antiair/`.
 */
import { ANTIAIR } from '../game/config/balance';
import { ANTIAIR_DESIGNS, ANTIAIR_LOOKS, type AntiairLook } from '../game/view/antiair/catalog';
import type { LaneSide, Moment, Part, Point } from '../game/view/antiair/design';
import { SHOOTER } from '../game/view/shooterShape';
import { FLYER_SCALE, UNITS, drawCucumber, drawFlyer, lawn, skyAndGrass, sprite, type CucumberArt } from './cucumberLabStage';
import { groundShadow } from './gadgetLabStage';

type Ctx = CanvasRenderingContext2D;
type Sprite = HTMLCanvasElement;

const RELOAD = ANTIAIR.fireIntervalMs;
/** Desde donde se mide hacia donde esta su blanco: a la altura de la cabeza. */
const HEAD_Y = -70;

export interface AntiairArt {
  readonly parts: Record<AntiairLook, Record<string, Sprite>>;
  readonly shots: Record<AntiairLook, Sprite>;
  readonly cucumber: CucumberArt;
}

const partSprite = ({ width, height, cx, cy, paint }: Part): Sprite =>
  sprite(width, height, (ctx) => {
    ctx.translate(cx, cy);
    paint(ctx);
  });

export function createAntiairArt(cucumber: CucumberArt): AntiairArt {
  const each = <T,>(make: (look: AntiairLook) => T) => Object.fromEntries(ANTIAIR_LOOKS.map((look) => [look, make(look)])) as Record<AntiairLook, T>;
  return {
    parts: each((look) => Object.fromEntries(Object.entries(ANTIAIR_DESIGNS[look].parts).map(([name, part]) => [name, partSprite(part)]))),
    shots: each((look) => partSprite(ANTIAIR_DESIGNS[look].volley.part)),
    cucumber,
  };
}

/** La planta con los pies en (`x`, `y`). */
function drawPlant(ctx: Ctx, art: AntiairArt, look: AntiairLook, x: number, y: number, scale: number, now: Moment): void {
  groundShadow(ctx, x, y, 66 * scale);
  const { parts, pose } = ANTIAIR_DESIGNS[look];
  for (const { part, x: dx, y: dy, angle = 0, sx = 1, sy = 1, alpha = 1 } of pose(now)) {
    const { width, height, cx, cy } = parts[part];
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(x + dx * scale, y + dy * scale);
    ctx.rotate(angle);
    ctx.scale(sx * scale, sy * scale);
    ctx.drawImage(art.parts[look][part], -cx, -cy, width, height);
    ctx.restore();
  }
}

/** Lo que lanza, de `from` a `to`, con `k` (0 a 1) de vuelo. */
function drawVolley(ctx: Ctx, art: AntiairArt, look: AntiairLook, from: Point, to: Point, k: number, scale: number, t: number): void {
  const { part, count, gap, spread, arc, spin, shrink } = ANTIAIR_DESIGNS[look].volley;
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const across = { x: -(to.y - from.y) / length, y: (to.x - from.x) / length };
  for (let i = count - 1; i >= 0; i--) {
    const u = k * (1 + gap * count) - i * gap;
    if (u <= 0 || u >= 1) continue;
    const off = (i - (count - 1) / 2) * spread * scale;
    const at = (v: number) => {
      const open = Math.sin(v * Math.PI);
      return { x: from.x + (to.x - from.x) * v + across.x * off * open, y: from.y + (to.y - from.y) * v + across.y * off * open - open * arc * scale };
    };
    const [p, q] = [at(u), at(Math.min(1, u + 0.02))];
    const s = scale * (1 - i * shrink);
    ctx.save();
    ctx.translate(p.x, p.y);
    // La espina esta pintada hacia arriba; el goteron, hacia la derecha.
    ctx.rotate(spin ? t * spin * Math.PI * 2 + i : Math.atan2(q.y - p.y, q.x - p.x) + (part.height > part.width ? Math.PI / 2 : 0));
    ctx.drawImage(art.shots[look], -part.cx * s, -part.cy * s, part.width * s, part.height * s);
    ctx.restore();
  }
}

/** Una planta y su Dropper, que esta `side` carriles mas alla del suyo. */
function drawDuel(ctx: Ctx, art: AntiairArt, look: AntiairLook, foot: Point, flyer: Point, scale: number, t: number, side: LaneSide): void {
  const ms = (t * 1000) % RELOAD;
  const now: Moment = { sinceMs: ms, everyMs: RELOAD, aim: Math.atan2(flyer.x - foot.x, foot.y + HEAD_Y * scale - flyer.y), side, t, asleep: false };
  drawPlant(ctx, art, look, foot.x, foot.y, scale, now);
  const k = ms / ANTIAIR.flightMs;
  drawFlyer(ctx, art.cucumber, flyer.x, flyer.y, scale * FLYER_SCALE, t, Math.max(0, 1 - Math.abs(ms - ANTIAIR.flightMs - 90) / 90));
  if (k >= 1) return;
  const mouth = ANTIAIR_DESIGNS[look].mouth(now);
  drawVolley(ctx, art, look, { x: foot.x + mouth.x * scale, y: foot.y + mouth.y * scale }, flyer, k, scale, t);
}

/** Vitrina: grande, tirando a una Dropper que cruza por arriba. */
export function drawAntiairShowcase(ctx: Ctx, art: AntiairArt, look: AntiairLook, width: number, height: number, t: number): void {
  skyAndGrass(ctx, width, height);
  const x = width * (0.9 - ((t * 0.12) % 1) * 0.8);
  drawDuel(ctx, art, look, { x: width * 0.5, y: height * 0.92 }, { x, y: height * 0.17 }, 1.02, t, x < width * 0.38 ? -1 : x > width * 0.62 ? 1 : 0);
}

/** Los momentos que salen quietos, en el orden de sus rotulos. */
export const ANTIAIR_MOMENTS = ['Lista', 'Tira', 'Recién tirado', 'Recarga', 'Dormida'] as const;

export function drawAntiairMoments(ctx: Ctx, art: AntiairArt, look: AntiairLook, width: number, height: number): void {
  const n = ANTIAIR_MOMENTS.length;
  lawn(ctx, width, height, width / n, 0);
  [RELOAD, 40, 240, 640, RELOAD].forEach((sinceMs, i) =>
    drawPlant(ctx, art, look, (width / n) * (i + 0.5), height - 10, 0.46, { sinceMs, everyMs: RELOAD, aim: 0, side: 0, t: 0.4, asleep: i === n - 1 }),
  );
}

function drawShooter(ctx: Ctx, art: AntiairArt, x: number, y: number, scale: number): void {
  const { width, height, footX, footY } = SHOOTER.size;
  ctx.drawImage(art.cucumber.shooter, x - footX * scale, y - footY * scale, width * scale, height * scale);
}

/** Las tres en el tablero, una por carril, detras de una disparadora, con una Dropper encima. */
export function drawAntiairBoard(ctx: Ctx, art: AntiairArt, cell: number, width: number, height: number, t: number): void {
  lawn(ctx, width, height, cell, 0);
  const scale = cell / UNITS;
  ANTIAIR_LOOKS.forEach((look, i) => {
    const y = cell * (1.25 + i * 0.98);
    drawShooter(ctx, art, cell * 2.5, y, scale);
    drawDuel(ctx, art, look, { x: cell * 1.5, y }, { x: cell * (4.6 - i * 0.5), y: y - cell * 0.75 }, scale, t + i * 0.3, (i - 1) as LaneSide);
  });
}

/** En negro sobre claro, a tamano de tablero: la disparadora, las tres nuevas y, al final, el pepinillo de hoy. */
export function drawAntiairSilhouettes(ctx: Ctx, art: AntiairArt, cell: number, width: number, height: number): void {
  const layer = document.createElement('canvas');
  const { a: ratio } = ctx.getTransform();
  layer.width = Math.ceil(width * ratio);
  layer.height = Math.ceil(height * ratio);
  const ink = layer.getContext('2d') as Ctx;
  ink.scale(ratio, ratio);
  const scale = cell / UNITS;
  const [y, at] = [height - cell * 0.12, (i: number) => (width / 5) * (i + 0.5)];
  const still: Moment = { sinceMs: RELOAD, everyMs: RELOAD, aim: 0, side: 0, t: 0, asleep: false };
  drawShooter(ink, art, at(0), y, scale);
  ANTIAIR_LOOKS.forEach((look, i) => drawPlant(ink, art, look, at(i + 1), y, scale, still));
  drawCucumber(ink, art.cucumber, 'upright', at(4), y, scale, { reloadMs: 0, lean: 0, active: 0 });
  ink.globalCompositeOperation = 'source-in';
  ink.fillStyle = '#20301c';
  ink.fillRect(0, 0, width, height);
  ctx.fillStyle = '#d9efc0';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(layer, 0, 0, width, height);
}
