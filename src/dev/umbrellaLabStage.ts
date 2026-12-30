/**
 * Lo que pinta la galeria del paraguas (T-119, `umbrellaLab.tsx`): cada propuesta parando las tuercas de una Dropper, sus cinco varillas rotas
 * una a una, encima de cada pieza que puede cubrir y un trozo de tablero.
 *
 * Solo desarrollo. Canvas 2D sin Phaser, con los pintores del juego.
 */
import { SHOOTER } from '../game/view/shooterShape';
import type { ShooterCannons, ShooterVariant } from '../game/view/shooters/design';
import { CROSSBOW_DESIGN, CROSSBOW_SIZE, paintCrossbow } from '../game/view/crossbowArt';
import { CUCUMBER_SIZE } from '../game/view/cucumber/kit';
import { paintWholeCucumber } from '../game/view/cucumber/textures';
import { flyerDesign } from '../game/view/flyers/catalog';
import { MEDAL } from '../game/view/levelMedal';
import { paintMedal } from '../game/view/plantArt';
import { SLINGSHOT_DESIGN, SLINGSHOT_FRAMES, SLINGSHOT_SIZE, paintSlingshot } from '../game/view/slingshotArt';
import { UMBRELLA_DESIGNS, UMBRELLA_SHAPES, type UmbrellaDesign } from '../game/view/umbrella/designs';
import { CANOPY_SIZE, POLE_FOOT, paintPole } from '../game/view/umbrella/kit';
import { UMBRELLA_SPOTS, type UmbrellaSpot } from '../game/view/umbrella/spots';
import { groundShadow } from './gadgetLabStage';

type Ctx = CanvasRenderingContext2D;
type Sprite = HTMLCanvasElement;

const UNITS = 160;
const RES = 3;
const RIBS = [5, 4, 3, 2, 1] as const;
/** Lo que hay entre dos carriles, en anchos de casilla: el del fondo, donde mas se tapan (0,70; delante, 0,81). */
const LANE_STEP = 0.72;

interface Piece {
  readonly sprite: Sprite;
  readonly size: { readonly width: number; readonly height: number; readonly footX: number; readonly footY: number };
  /** Lo alto de su cabeza sobre los pies y lo que se aparta del centro. */
  readonly head: UmbrellaSpot;
}

export type PieceId = 'one' | 'two' | 'three' | 'fire' | 'ice' | 'shield' | 'antiair' | 'crossbow' | 'slingshot';
export const PIECES: readonly PieceId[] = ['one', 'three', 'fire', 'shield', 'antiair', 'crossbow', 'slingshot'];

/** Donde va la copa sobre cada pieza, desde sus pies: donde la pone el juego. */
const HEADS: Record<PieceId, UmbrellaSpot> = {
  one: UMBRELLA_SPOTS.shooter[1],
  two: UMBRELLA_SPOTS.shooter[2],
  three: UMBRELLA_SPOTS.shooter[3],
  fire: UMBRELLA_SPOTS.shooter[1],
  ice: UMBRELLA_SPOTS.shooter[1],
  shield: UMBRELLA_SPOTS.shooter[1],
  antiair: UMBRELLA_SPOTS.antiair,
  crossbow: UMBRELLA_SPOTS.crossbow,
  slingshot: UMBRELLA_SPOTS.slingshot,
};

function sprite(width: number, height: number, paint: (ctx: Ctx) => void): Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width * RES);
  canvas.height = Math.ceil(height * RES);
  const ctx = canvas.getContext('2d') as Ctx;
  ctx.scale(RES, RES);
  paint(ctx);
  return canvas;
}

export interface UmbrellaArt {
  readonly pieces: Record<PieceId, Piece>;
  readonly canopy: Record<UmbrellaDesign, readonly Sprite[]>;
  readonly load: Sprite;
}

const LOAD = flyerDesign('dragonfly').cargo.load;

export function createUmbrellaArt(): UmbrellaArt {
  const shooter = (id: PieceId, cannons: ShooterCannons, variant: ShooterVariant, level: number): Piece => ({
    size: SHOOTER.size,
    head: HEADS[id],
    sprite: sprite(SHOOTER.size.width, SHOOTER.size.height, (ctx) => {
      SHOOTER.paint(ctx, cannons, variant);
      const at = SHOOTER.medal(cannons);
      ctx.translate(at.x - MEDAL.size / 2, at.y - MEDAL.size / 2);
      paintMedal(ctx, level);
    }),
  });
  return {
    pieces: {
      one: shooter('one', 1, 'normal', 10),
      two: shooter('two', 2, 'normal', 10),
      three: shooter('three', 3, 'normal', 12),
      fire: shooter('fire', 1, 'fire', 5),
      ice: shooter('ice', 1, 'ice', 5),
      shield: shooter('shield', 1, 'shield', 11),
      antiair: { size: CUCUMBER_SIZE, head: HEADS.antiair, sprite: sprite(CUCUMBER_SIZE.width, CUCUMBER_SIZE.height, paintWholeCucumber) },
      crossbow: { size: CROSSBOW_SIZE, head: HEADS.crossbow, sprite: sprite(CROSSBOW_SIZE.width, CROSSBOW_SIZE.height, (ctx) => paintCrossbow(ctx, CROSSBOW_DESIGN, { draw: 1, loaded: true })) },
      slingshot: { size: SLINGSHOT_SIZE, head: HEADS.slingshot, sprite: sprite(SLINGSHOT_SIZE.width, SLINGSHOT_SIZE.height, (ctx) => paintSlingshot(ctx, SLINGSHOT_DESIGN, SLINGSHOT_FRAMES[0])) },
    },
    canopy: Object.fromEntries(
      UMBRELLA_DESIGNS.map((design) => [
        design,
        [0, 1, 2, 3, 4, 5].map((left) =>
          sprite(CANOPY_SIZE.width, CANOPY_SIZE.height, (ctx) => {
            ctx.translate(CANOPY_SIZE.cx, CANOPY_SIZE.cy);
            if (left > 0) UMBRELLA_SHAPES[design].canopy(ctx, left);
          }),
        ),
      ]),
    ) as unknown as Record<UmbrellaDesign, readonly Sprite[]>,
    load: sprite(LOAD.width, LOAD.height, (ctx) => {
      ctx.translate(LOAD.cx, LOAD.cy);
      LOAD.paint(ctx);
    }),
  };
}

/** La pieza con los pies en (`x`, `y`) y su paraguas; `knock`, de 0 a 1, lo que lo hunde un golpe. `design` null, sin paraguas. */
export function drawCovered(ctx: Ctx, art: UmbrellaArt, design: UmbrellaDesign | null, id: PieceId, x: number, y: number, scale: number, left = 5, knock = 0): void {
  const { sprite: image, size, head } = art.pieces[id];
  groundShadow(ctx, x, y, 62 * scale);
  const shape = design ? UMBRELLA_SHAPES[design] : null;
  const at = { x: x + head.x * scale, y: y - (head.up - (shape?.sink ?? 0) - knock * 9) * scale };
  if (shape?.pole && left > 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    // Clavado detras, a la izquierda: del lado de la nuca, lejos del canon.
    paintPole(ctx, { x: head.x, y: -(head.up + 12) }, POLE_FOOT);
    ctx.restore();
  }
  const squash = 1 - knock * 0.03;
  ctx.drawImage(image, x - size.footX * scale, y - size.footY * scale * squash, size.width * scale, size.height * scale * squash);
  if (!design) return;
  ctx.save();
  ctx.translate(at.x, at.y);
  const wide = scale * UMBRELLA_SHAPES[design].size;
  ctx.rotate(UMBRELLA_SHAPES[design].tilt);
  ctx.scale(wide * (1 + knock * 0.06), wide * (1 - knock * 0.16));
  ctx.drawImage(art.canopy[design][left], -CANOPY_SIZE.cx, -CANOPY_SIZE.cy, CANOPY_SIZE.width, CANOPY_SIZE.height);
  ctx.restore();
}

function lawn(ctx: Ctx, width: number, height: number, cell: number): void {
  for (let col = 0; col * cell < width; col++) {
    ctx.fillStyle = col % 2 === 0 ? '#7fce5d' : '#70c051';
    ctx.fillRect(col * cell, 0, cell + 0.5, height);
  }
}

/** Una tuerca cada 1,2 s: cae, golpea, rebota a un lado y se rompe una varilla. Tras la quinta, vuelta a empezar. */
export function drawUmbrellaShowcase(ctx: Ctx, art: UmbrellaArt, design: UmbrellaDesign, width: number, height: number, t: number): void {
  const sky = ctx.createLinearGradient(0, 0, 0, height * 0.75);
  sky.addColorStop(0, '#bfe6ff');
  sky.addColorStop(1, '#e9f8d8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#7fce5d';
  ctx.fillRect(0, height * 0.78, width, height * 0.22);
  const every = 1.2;
  const beat = Math.floor(t / every) % 5;
  const k = (t / every) % 1;
  const hitAt = 0.5;
  const left = 5 - beat - (k > hitAt ? 1 : 0);
  const knock = k > hitAt ? Math.max(0, 1 - (k - hitAt) / 0.22) : 0;
  const foot = { x: width * 0.5, y: height * 0.94 };
  const scale = 1.12;
  drawCovered(ctx, art, design, 'one', foot.x, foot.y, scale, Math.max(0, left), knock);
  const topY = foot.y - 176 * scale;
  const after = Math.max(0, k - hitAt) / (1 - hitAt);
  const at = k <= hitAt ? { x: foot.x, y: topY * (k / hitAt) ** 2 - 20 * (1 - k / hitAt) } : { x: foot.x + after * 150, y: topY - Math.sin(Math.min(1, after * 1.1) * Math.PI) * 34 + after * after * 150 };
  ctx.save();
  ctx.globalAlpha = 1 - after ** 3;
  ctx.translate(at.x, at.y);
  ctx.rotate(t * 5);
  ctx.drawImage(art.load, -LOAD.cx, -LOAD.cy, LOAD.width, LOAD.height);
  ctx.restore();
}

/** Las cinco varillas rotas una a una. */
export function drawUmbrellaRibs(ctx: Ctx, art: UmbrellaArt, design: UmbrellaDesign, width: number, height: number): void {
  lawn(ctx, width, height, width / 5);
  RIBS.forEach((left, i) => drawCovered(ctx, art, design, 'one', (width / 5) * (i + 0.5), height - 10, 0.44, left));
}

/** Encima de cada pieza que puede cubrir, entero y con dos varillas. La primera columna, sin el. */
export function drawUmbrellaPieces(ctx: Ctx, art: UmbrellaArt, cell: number, width: number, height: number): void {
  lawn(ctx, width, height, cell);
  const scale = cell / UNITS;
  UMBRELLA_DESIGNS.forEach((design, row) => {
    const y = cell * (1.42 + row * 1.42);
    PIECES.forEach((id, i) => drawCovered(ctx, art, design, id, cell * (i + 0.5), y, scale, row === 0 || i % 2 === 0 ? 5 : 3));
  });
}

/** Un trozo de tablero con los carriles a su distancia de verdad: se ve lo que tapa la copa al carril de detras. */
export function drawUmbrellaBoard(ctx: Ctx, art: UmbrellaArt, design: UmbrellaDesign, cell: number, width: number, height: number, lane = LANE_STEP): void {
  lawn(ctx, width, height, cell);
  const scale = cell / UNITS;
  const rows: ReadonlyArray<ReadonlyArray<readonly [PieceId, number]>> = [
    [['one', 0], ['three', 5], ['antiair', 5]],
    [['fire', 5], ['one', 4], ['crossbow', 5]],
    [['shield', 3], ['three', 2], ['slingshot', 5]],
  ];
  rows.forEach((row, index) => row.forEach(([id, left], col) => drawCovered(ctx, art, left > 0 ? design : null, id, cell * (col + 0.5), cell * (1.32 + index * lane), scale, left)));
}
