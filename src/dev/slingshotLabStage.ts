/**
 * Lo que pinta la galeria de artilugios para el Tirachinas (T-111, TI-05): las tres propuestas, cada una en su vitrina lanzando, con sus
 * fotogramas y sus elementos quietos, y en un carril detras de un muro.
 *
 * Solo con `npm run dev`, en `/proposals/artilugios.html`. Canvas 2D sin Phaser, con los pintores del juego (`slingshotArt.ts`); el gusano, el
 * muro y la disparadora son los de la galeria de la ballesta (`gadgetLabStage.ts`).
 */
import { SLINGSHOT } from '../game/config/balance';
import type { ElementType } from '../game/core/plants';
import { SHOOTER } from '../game/view/shooterShape';
import {
  DRAWN_FRAME,
  POD_SIZE,
  SLINGSHOT_DESIGN,
  SLINGSHOT_DESIGNS,
  SLINGSHOT_FRAMES,
  SLINGSHOT_MOUNTS,
  SLINGSHOT_SIZE,
  SWAY_LEAF,
  leafSway,
  paintPod,
  paintSlingshot,
  paintSwayLeaf,
  podHeight,
  podVariant,
  slingshotFrame,
  type SlingshotDesign,
} from '../game/view/slingshotArt';
import { WALL_SIZE } from '../game/view/wallArt';
import { drawDamage, drawWorm, groundShadow, type LabArt } from './gadgetLabStage';

type Ctx = CanvasRenderingContext2D;

const UNITS = 160;
const RES = 3;

export const SLINGSHOT_PROPOSALS: Record<SlingshotDesign, { letter: string; name: string; about: string }> = {
  branch: {
    letter: 'a',
    name: 'Rama en la caja',
    about: 'Una horquilla de rama viva clavada en la caja de herramientas azul de Ada, con su lápiz y un destornillador asomando. La liana es una planta: trepa por la rama, echa hojas que se mueven y un zarcillo.',
  },
  pipe: {
    letter: 'b',
    name: 'Tubería de latón',
    about: 'Codos y bridas de latón con su llave de paso coral, sobre el trípode de tablas de la ballesta. La liana va trenzada.',
  },
  wrenches: {
    letter: 'c',
    name: 'Llaves cruzadas',
    about: 'Dos llaves inglesas, una de acero y otra de latón, cruzadas, atadas con cuerda y clavadas en un taco. La liana va atada entre sus bocas.',
  },
};

const ELEMENTS: readonly (ElementType | null)[] = [null, 'fire', 'ice', 'shield'];

function sprite(width: number, height: number, paint: (ctx: Ctx) => void): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width * RES);
  canvas.height = Math.ceil(height * RES);
  const ctx = canvas.getContext('2d') as Ctx;
  ctx.scale(RES, RES);
  paint(ctx);
  return canvas;
}

export interface SlingshotLabArt {
  frame(design: SlingshotDesign, frame: number, element: ElementType | null): HTMLCanvasElement;
  leaf(element: ElementType | null): HTMLCanvasElement;
  pod(element: ElementType | null): HTMLCanvasElement;
}

export function createSlingshotArt(): SlingshotLabArt {
  const cache = new Map<string, HTMLCanvasElement>();
  const once = (key: string, make: () => HTMLCanvasElement) => {
    const old = cache.get(key) ?? make();
    cache.set(key, old);
    return old;
  };
  return {
    frame: (design, frame, element) => once(`${design}:${frame}:${element}`, () => sprite(SLINGSHOT_SIZE.width, SLINGSHOT_SIZE.height, (ctx) => paintSlingshot(ctx, design, SLINGSHOT_FRAMES[frame], element))),
    leaf: (element) => once(`leaf:${element}`, () => sprite(SWAY_LEAF.width, SWAY_LEAF.height, (ctx) => paintSwayLeaf(ctx, element))),
    pod: (element) => once(`pod:${element}`, () => sprite(POD_SIZE.width, POD_SIZE.height, (ctx) => paintPod(ctx, podVariant(element)))),
  };
}

function lawn(ctx: Ctx, width: number, height: number, cell: number, top: number): void {
  ctx.fillStyle = '#4f8f3a';
  ctx.fillRect(0, 0, width, height);
  for (let col = 0; col * cell < width; col++) {
    ctx.fillStyle = col % 2 === 0 ? '#7fce5d' : '#70c051';
    ctx.fillRect(col * cell, top, cell + 0.5, height - top);
  }
}

/** El Tirachinas con sus pies en (`x`, `y`), con sus hojas moviendose. */
export function drawSlingshot(ctx: Ctx, art: SlingshotLabArt, design: SlingshotDesign, frame: number, element: ElementType | null, x: number, y: number, scale: number, t: number): void {
  const { width, height, footX, footY } = SLINGSHOT_SIZE;
  groundShadow(ctx, x, y, 62 * scale);
  // Las hojas sueltas, por detras.
  for (const spot of SLINGSHOT_MOUNTS[design].leaves) {
    ctx.save();
    ctx.translate(x + (spot.x - footX) * scale, y + (spot.y - footY) * scale);
    ctx.rotate(spot.angle + leafSway(spot, t));
    const k = (spot.length / SWAY_LEAF.length) * scale;
    ctx.drawImage(art.leaf(element), -SWAY_LEAF.x * k, -SWAY_LEAF.y * k, SWAY_LEAF.width * k, SWAY_LEAF.height * k);
    ctx.restore();
  }
  ctx.drawImage(art.frame(design, frame, element), x - footX * scale, y - footY * scale, width * scale, height * scale);
}

/** La vaina a `k` (0 a 1) de su vuelo de `fromX` a `toX`, con su sombra en el suelo `ground`. */
function drawPod(ctx: Ctx, art: SlingshotLabArt, element: ElementType | null, fromX: number, toX: number, ground: number, cell: number, k: number): void {
  const cells = (toX - fromX) / cell;
  const start = (SLINGSHOT_SIZE.footY - SLINGSHOT_SIZE.outY) / UNITS;
  const at = (u: number) => ({ x: fromX + (toX - fromX) * u, y: ground - podHeight(u, cells, start) * cell });
  const p = at(k);
  const q = at(Math.min(1, k + 0.02));
  ctx.save();
  ctx.globalAlpha = 0.25 + 0.55 * k;
  ctx.beginPath();
  ctx.ellipse(p.x, ground, cell * (0.12 + 0.12 * k), cell * (0.04 + 0.04 * k), 0, 0, Math.PI * 2);
  ctx.fillStyle = '#143c0a';
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(Math.atan2(q.y - p.y, q.x - p.x));
  const s = cell / UNITS;
  ctx.drawImage(art.pod(element), -POD_SIZE.cx * s, -POD_SIZE.cy * s, POD_SIZE.width * s, POD_SIZE.height * s);
  ctx.restore();
}

const RELOAD = SLINGSHOT.fireIntervalMs / 1000;
const FLIGHT = SLINGSHOT.flightMs / 1000;
const since = (t: number) => ((t % RELOAD) + RELOAD) % RELOAD;

/** Vitrina: grande, lanzando hacia fuera. Cada recarga, con otro elemento. */
export function drawSlingshotShowcase(ctx: Ctx, art: SlingshotLabArt, design: SlingshotDesign, width: number, height: number, t: number): void {
  lawn(ctx, width, height, width, height * 0.62);
  const scale = (height - 20) / SLINGSHOT_SIZE.height;
  const foot = { x: 20 + SLINGSHOT_SIZE.footX * scale, y: height - 14 };
  const element = ELEMENTS[Math.floor(t / RELOAD) % ELEMENTS.length];
  const ms = since(t) * 1000;
  drawSlingshot(ctx, art, design, slingshotFrame(SLINGSHOT.fireIntervalMs - ms, SLINGSHOT.fireIntervalMs), element, foot.x, foot.y, scale, t);
  const cell = UNITS * scale;
  if (since(t) < FLIGHT) drawPod(ctx, art, element, foot.x + (SLINGSHOT_SIZE.outX - SLINGSHOT_SIZE.footX) * scale, foot.x + cell * 3, foot.y, cell, since(t) / FLIGHT);
}

/** Sus fotogramas y, detras, los tres elementos: todo quieto. */
export function drawSlingshotStrip(ctx: Ctx, art: SlingshotLabArt, design: SlingshotDesign, width: number, height: number, t: number): void {
  const shown: Array<readonly [number, ElementType | null]> = [...SLINGSHOT_FRAMES.map((_, i) => [i, null] as const), [2, 'fire'], [2, 'ice'], [2, 'shield']];
  const perRow = 5;
  const cellW = width / perRow;
  const rowH = height / 2;
  const scale = Math.min((rowH - 6) / SLINGSHOT_SIZE.height, (cellW - 4) / SLINGSHOT_SIZE.width);
  ctx.fillStyle = '#7fce5d';
  ctx.fillRect(0, 0, width, height);
  shown.forEach(([frame, element], i) => drawSlingshot(ctx, art, design, frame, element, (i % perRow) * cellW + cellW / 2, (Math.floor(i / perRow) + 1) * rowH - 4, scale, t));
}

const LANE_WORMS = [5.2, 5.9, 7.6] as const;

/** Las mejoras (T-113), quietas: arriba, la horquilla del nivel 1 al 6; en medio, la liana; abajo, las dos a la vez. */
export function drawSlingshotUpgrades(ctx: Ctx, width: number, height: number): void {
  const cellW = width / 6;
  const rowH = height / 3;
  const scale = Math.min((rowH - 6) / SLINGSHOT_SIZE.height, (cellW - 4) / SLINGSHOT_SIZE.width);
  for (let step = 0; step < 6; step++) {
    [{ fork: step, vine: 0 }, { fork: 0, vine: step }, { fork: step, vine: step }].forEach((look, row) => {
      ctx.save();
      ctx.translate(step * cellW + cellW / 2 - SLINGSHOT_SIZE.footX * scale, (row + 1) * rowH - 4 - SLINGSHOT_SIZE.footY * scale);
      ctx.scale(scale, scale);
      paintSlingshot(ctx, SLINGSHOT_DESIGN, SLINGSHOT_FRAMES[DRAWN_FRAME], null, look);
      ctx.restore();
    });
  }
}

/** Un carril a `cell` px por casilla: el Tirachinas, un muro, una disparadora y tres gusanos. El de mas atras queda fuera de la zona. */
export function drawSlingshotLane(ctx: Ctx, art: SlingshotLabArt, lab: LabArt, design: SlingshotDesign, cell: number, height: number, top: number, t: number, element: ElementType | null): void {
  const ground = top + height * 0.82;
  const scale = cell / UNITS;
  const ms = since(t) * 1000;
  drawSlingshot(ctx, art, design, slingshotFrame(SLINGSHOT.fireIntervalMs - ms, SLINGSHOT.fireIntervalMs), element, cell * 0.5, ground, scale, t);
  const place = (image: HTMLCanvasElement, size: { width: number; height: number; footX: number; footY: number }, x: number) => {
    groundShadow(ctx, x, ground, 58 * scale);
    ctx.drawImage(image, x - size.footX * scale, ground - size.footY * scale, size.width * scale, size.height * scale);
  };
  place(lab.shooter, SHOOTER.size, cell * 1.5);
  place(lab.wall, WALL_SIZE, cell * 2.5);
  const hurt = since(t) - FLIGHT;
  LANE_WORMS.forEach((x, i) => {
    const inZone = x - LANE_WORMS[0] <= SLINGSHOT.blastRadius;
    drawWorm(ctx, lab, x * cell, ground, scale, t + i * 0.7, inZone ? hurt : -1);
  });
  if (hurt < 0) drawPod(ctx, art, element, cell * 0.5 + 14 * scale, LANE_WORMS[0] * cell, ground, cell, since(t) / FLIGHT);
  drawDamage(ctx, SLINGSHOT.damage, LANE_WORMS[0] * cell, ground - cell * 0.75, cell, hurt, true);
  drawDamage(ctx, SLINGSHOT.damage * SLINGSHOT.splashShare, LANE_WORMS[1] * cell, ground - cell * 0.7, cell, hurt, false);
}

/** Los tres carriles, uno por propuesta. */
export function drawSlingshotBoard(ctx: Ctx, art: SlingshotLabArt, lab: LabArt, cell: number, width: number, height: number, t: number): void {
  const top = cell * 0.55;
  lawn(ctx, width, height, cell, top);
  const lane = (height - top) / SLINGSHOT_DESIGNS.length;
  SLINGSHOT_DESIGNS.forEach((design, i) => drawSlingshotLane(ctx, art, lab, design, cell, lane, top + i * lane, t, null));
}

