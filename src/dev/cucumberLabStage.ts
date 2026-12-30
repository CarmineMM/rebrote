/**
 * Lo que pinta la galeria de la antiaerea (T-118, `cucumberLab.tsx`): cada propuesta del pepinillo disparando a una Dropper, sus caras quietas y
 * un trozo de tablero con las tres detras de una disparadora.
 *
 * Solo desarrollo. Canvas 2D sin Phaser, con los pintores y el movimiento del juego (`view/cucumber/`).
 */
import { ANTIAIR } from '../game/config/balance';
import { CUCUMBER_DESIGNS, CUCUMBER_PLANTS, type CucumberDesign } from '../game/view/cucumber/designs';
import { CUCUMBER_SIZE, FRUIT_FACES, FRUIT_SIZE, SEED_SIZE, paintFruit, paintJetSeed, type FruitFace } from '../game/view/cucumber/kit';
import { fruitFor, fruitShape, leanTo } from '../game/view/cucumber/motion';
import { flyerDesign } from '../game/view/flyers/catalog';
import type { PieceSize } from '../game/view/cityTroops/design';
import type { FlyerDesign } from '../game/view/flyers/design';
import { SHOOTER } from '../game/view/shooterShape';
import { groundShadow } from './gadgetLabStage';

type Ctx = CanvasRenderingContext2D;
type Sprite = HTMLCanvasElement;

const UNITS = 160;
const RES = 3;
const FLYER: FlyerDesign = flyerDesign('dragonfly');
const RELOAD = ANTIAIR.fireIntervalMs;

function sprite(width: number, height: number, paint: (ctx: Ctx) => void): Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width * RES);
  canvas.height = Math.ceil(height * RES);
  const ctx = canvas.getContext('2d') as Ctx;
  ctx.scale(RES, RES);
  paint(ctx);
  return canvas;
}

export interface CucumberArt {
  readonly back: Record<CucumberDesign, Sprite>;
  readonly front: Record<CucumberDesign, Sprite>;
  readonly fruit: Record<FruitFace, Sprite>;
  readonly seed: Sprite;
  readonly shooter: Sprite;
  readonly flyer: { readonly body: Sprite; readonly head: Sprite; readonly wing: Sprite; readonly rig: Sprite; readonly load: Sprite };
}

export function createCucumberArt(): CucumberArt {
  const plant = (part: 'back' | 'front') =>
    Object.fromEntries(CUCUMBER_DESIGNS.map((design) => [design, sprite(CUCUMBER_SIZE.width, CUCUMBER_SIZE.height, CUCUMBER_PLANTS[design][part])])) as Record<CucumberDesign, Sprite>;
  const { body, head, wing, cargo } = FLYER;
  const piece = (size: PieceSize, paint: (ctx: Ctx) => void) =>
    sprite(size.width, size.height, (ctx) => {
      ctx.translate(size.cx, size.cy);
      paint(ctx);
    });
  return {
    back: plant('back'),
    front: plant('front'),
    fruit: Object.fromEntries(FRUIT_FACES.map((face) => [face, sprite(FRUIT_SIZE.width, FRUIT_SIZE.height, (ctx) => paintFruit(ctx, face))])) as Record<FruitFace, Sprite>,
    seed: sprite(SEED_SIZE.width, SEED_SIZE.height, paintJetSeed),
    shooter: sprite(SHOOTER.size.width, SHOOTER.size.height, (ctx) => SHOOTER.paint(ctx, 1, 'normal')),
    flyer: {
      body: piece(body, body.paint),
      head: piece(head, (ctx) => head.paint(ctx, 'idle')),
      wing: piece(wing, wing.paint),
      rig: piece(cargo.rig, cargo.rig.paint),
      load: piece(cargo.load, cargo.load.paint),
    },
  };
}

interface Pose {
  readonly reloadMs: number;
  readonly lean: number;
  /** El fruto que dispara. */
  readonly active: number;
  readonly asleep?: boolean;
}

/** La planta con los pies en (`x`, `y`). */
export function drawCucumber(ctx: Ctx, art: CucumberArt, design: CucumberDesign, x: number, y: number, scale: number, pose: Pose): void {
  const plant = CUCUMBER_PLANTS[design];
  const { width, height, footX, footY } = CUCUMBER_SIZE;
  groundShadow(ctx, x, y, 66 * scale);
  const at = { x: x - footX * scale, y: y - footY * scale };
  ctx.drawImage(art.back[design], at.x, at.y, width * scale, height * scale);
  plant.fruits.forEach((spot, i) => {
    const shape = fruitShape(i === pose.active ? pose.reloadMs : 0, RELOAD);
    ctx.save();
    ctx.translate(at.x + spot.x * scale, at.y + spot.y * scale);
    ctx.rotate(spot.tilt + (pose.asleep ? 0.5 : i === pose.active ? pose.lean : 0));
    ctx.scale(shape.wide * spot.size * scale, shape.tall * spot.size * scale);
    ctx.drawImage(art.fruit[pose.asleep ? 'asleep' : shape.face], -FRUIT_SIZE.rootX, -FRUIT_SIZE.rootY, FRUIT_SIZE.width, FRUIT_SIZE.height);
    ctx.restore();
  });
  ctx.drawImage(art.front[design], at.x, at.y, width * scale, height * scale);
}

const rad = (degrees: number): number => (degrees * Math.PI) / 180;

function drawPiece(ctx: Ctx, image: Sprite, size: PieceSize, x: number, y: number, angle = 0): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.drawImage(image, -size.cx, -size.cy, size.width, size.height);
  ctx.restore();
}

/** Una Dropper con su centro en (`x`, `y`), aleteando. */
function drawFlyer(ctx: Ctx, art: CucumberArt, x: number, y: number, scale: number, t: number, hurt: number): void {
  const { body, head, wing, wings, cargo } = FLYER;
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 3) * 6 * scale);
  ctx.rotate(hurt * 0.25);
  ctx.scale(scale, scale);
  const flap = (far: boolean) => {
    for (const mount of wings) if ((mount.far ?? false) === far) drawPiece(ctx, art.flyer.wing, wing, mount.x, mount.y, rad(mount.angle + mount.swing * Math.sin((t * 9 + mount.phase) * Math.PI * 2)));
  };
  flap(true);
  for (const spot of cargo.spots) drawPiece(ctx, art.flyer.load, cargo.load, cargo.at.x + spot.x, cargo.at.y + spot.y, rad(spot.angle ?? 0));
  drawPiece(ctx, art.flyer.rig, cargo.rig, cargo.at.x + cargo.rig.at.x, cargo.at.y + cargo.rig.at.y);
  drawPiece(ctx, art.flyer.body, body, body.at.x, body.at.y);
  drawPiece(ctx, art.flyer.head, head, head.at.x, head.at.y);
  flap(false);
  ctx.restore();
}

/** El chorro de `from` a `to` con `k` (0 a 1) de vuelo: una ristra de semillas en arco. */
function drawJet(ctx: Ctx, art: CucumberArt, from: { x: number; y: number }, to: { x: number; y: number }, k: number, scale: number): void {
  for (let i = 0; i < 6; i++) {
    const u = k * 1.3 - i * 0.07;
    if (u <= 0 || u >= 1) continue;
    const at = (v: number) => ({ x: from.x + (to.x - from.x) * v, y: from.y + (to.y - from.y) * v - Math.sin(v * Math.PI) * 26 * scale });
    const p = at(u);
    const q = at(Math.min(1, u + 0.02));
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(Math.atan2(q.y - p.y, q.x - p.x));
    const s = scale * (1.15 - i * 0.09);
    ctx.drawImage(art.seed, -SEED_SIZE.cx * s, -SEED_SIZE.cy * s, SEED_SIZE.width * s, SEED_SIZE.height * s);
    ctx.restore();
  }
}

/** Una planta y su Dropper, que cruza de derecha a izquierda; `lanes`, a cuantos carriles del suyo va. */
function drawDuel(ctx: Ctx, art: CucumberArt, design: CucumberDesign, foot: { x: number; y: number }, flyer: { x: number; y: number }, scale: number, t: number, lanes: number): void {
  const ms = (t * 1000) % RELOAD;
  const { fruits, maxLean } = CUCUMBER_PLANTS[design];
  const active = fruitFor(fruits, lanes);
  const spot = fruits[active];
  const root = { x: foot.x + (spot.x - CUCUMBER_SIZE.footX) * scale, y: foot.y + (spot.y - CUCUMBER_SIZE.footY) * scale };
  const lean = leanTo(flyer.x - root.x, root.y - flyer.y, maxLean + Math.abs(spot.tilt)) - spot.tilt;
  const angle = spot.tilt + Math.max(-maxLean, Math.min(maxLean, lean));
  const reach = (FRUIT_SIZE.rootY - FRUIT_SIZE.mouthY) * spot.size * scale;
  drawCucumber(ctx, art, design, foot.x, foot.y, scale, { reloadMs: ms === 0 ? 0 : RELOAD - ms, lean: angle - spot.tilt, active });
  const k = ms / ANTIAIR.flightMs;
  const hurt = Math.max(0, 1 - Math.abs(ms - ANTIAIR.flightMs - 90) / 90);
  drawFlyer(ctx, art, flyer.x, flyer.y, scale * FLYER.size * 0.8, t, hurt);
  if (k < 1) drawJet(ctx, art, { x: root.x + Math.sin(angle) * reach, y: root.y - Math.cos(angle) * reach }, flyer, k, scale);
}

function lawn(ctx: Ctx, width: number, height: number, cell: number, top: number): void {
  ctx.fillStyle = '#4f8f3a';
  ctx.fillRect(0, 0, width, height);
  for (let col = 0; col * cell < width; col++) {
    ctx.fillStyle = col % 2 === 0 ? '#7fce5d' : '#70c051';
    ctx.fillRect(col * cell, top, cell + 0.5, height - top);
  }
}

/** Vitrina: grande, tirando a una Dropper que cruza por arriba. */
export function drawCucumberShowcase(ctx: Ctx, art: CucumberArt, design: CucumberDesign, width: number, height: number, t: number): void {
  const sky = ctx.createLinearGradient(0, 0, 0, height * 0.7);
  sky.addColorStop(0, '#bfe6ff');
  sky.addColorStop(1, '#e9f8d8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#7fce5d';
  ctx.fillRect(0, height * 0.74, width, height * 0.26);
  const x = width * (0.9 - ((t * 0.12) % 1) * 0.8);
  drawDuel(ctx, art, design, { x: width * 0.5, y: height * 0.92 }, { x, y: height * 0.2 }, 1.02, t, x < width * 0.38 ? -1 : x > width * 0.62 ? 1 : 0);
}

/** Quieta: lista, soltando el chorro, encogida y dormida. */
export function drawCucumberFaces(ctx: Ctx, art: CucumberArt, design: CucumberDesign, width: number, height: number): void {
  lawn(ctx, width, height, width / 4, 0);
  const poses: readonly Pose[] = [
    { reloadMs: 0, lean: 0, active: 0 },
    { reloadMs: RELOAD - 40, lean: 0.2, active: 0 },
    { reloadMs: RELOAD - 260, lean: 0.2, active: 0 },
    { reloadMs: 0, lean: 0, active: 0, asleep: true },
  ];
  poses.forEach((pose, i) => drawCucumber(ctx, art, design, (width / 4) * (i + 0.5), height - 12, 0.56, pose));
}

/** Las tres en el tablero, una por carril, detras de una disparadora, con una Dropper encima. */
export function drawCucumberBoard(ctx: Ctx, art: CucumberArt, cell: number, width: number, height: number, t: number): void {
  lawn(ctx, width, height, cell, 0);
  const scale = cell / UNITS;
  CUCUMBER_DESIGNS.forEach((design, i) => {
    const y = cell * (1.25 + i * 0.98);
    ctx.drawImage(art.shooter, cell * 2.5 - SHOOTER.size.footX * scale, y - SHOOTER.size.footY * scale, SHOOTER.size.width * scale, SHOOTER.size.height * scale);
    drawDuel(ctx, art, design, { x: cell * 1.5, y }, { x: cell * (4.6 - i * 0.5), y: y - cell * 0.75 }, scale, t + i * 0.3, i - 1);
  });
}
