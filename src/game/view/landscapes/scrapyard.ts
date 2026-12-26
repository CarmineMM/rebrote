/**
 * Propuesta B de T-054: el cementerio de maquinas. Montanas de chatarra electronica (monitores, teclados, cajas y placas)
 * cubiertas de enredaderas, torres de antenas caidas con su luz roja y cables por el suelo. A la izquierda, un monton de
 * chatarra con un monitor viejo del que sale una planta y un paso de chapas remachadas. A lo lejos, la torre del ojo.
 */
import { P, boardRect, cwAt } from '../boardCanvas';
import { type Ctx, circle, ellipse } from '../canvasKit';
import { SCENERY, WORLD } from '../layout';
import { between, pick } from '../random';
import type { LandscapeDesign, LandscapeLight } from './design';
import {
  acrossWorld,
  backY,
  corruptX,
  fillWave,
  grassAlongBack,
  grassClump,
  paintOutside,
  vine,
  waveY,
  type OutsideParts,
  type Waves,
} from './outsideKit';

export const SCRAP_TOWER = { x: 1270, y: 346, scale: 0.6 } as const;

const FAR: Waves = [
  [0.0042, 0.5, 34],
  [0.013, 1.7, 12],
];
const NEAR: Waves = [
  [0.0052, 2.2, 24],
  [0.016, 0.7, 9],
];
const FAR_Y = 318;
const NEAR_Y = 360;
const GREEN = ['#5ea83a', '#7cc24a', '#4c9234'] as const;

/** Una pieza de chatarra en la cresta de un monton: monitor, caja, teclado o placa. */
export function junk(ctx: Ctx, rand: () => number, x: number, y: number, size: number, body: string, dark: string, detail: boolean): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(between(rand, -0.5, 0.5));
  const kind = Math.floor(rand() * 4);
  if (kind === 0) {
    // Monitor de tubo.
    ctx.fillStyle = body;
    ctx.fillRect(-size * 0.6, -size, size * 1.2, size);
    ctx.fillStyle = dark;
    ctx.fillRect(-size * 0.45, -size * 0.85, size * 0.9, size * 0.65);
    if (detail && rand() > 0.6) circle(ctx, 0, -size * 0.55, size * 0.18, pick(rand, GREEN));
  } else if (kind === 1) {
    // Caja de ordenador.
    ctx.fillStyle = body;
    ctx.fillRect(-size * 0.35, -size * 1.2, size * 0.7, size * 1.2);
    ctx.fillStyle = dark;
    ctx.fillRect(-size * 0.25, -size * 1.05, size * 0.5, size * 0.12);
  } else if (kind === 2) {
    // Teclado.
    ctx.fillStyle = body;
    ctx.fillRect(-size * 0.8, -size * 0.25, size * 1.6, size * 0.25);
    if (detail) {
      ctx.fillStyle = dark;
      for (let k = -0.7; k < 0.7; k += 0.16) ctx.fillRect(size * k, -size * 0.2, size * 0.1, size * 0.07);
    }
  } else {
    // Placa de circuito.
    ctx.fillStyle = detail ? '#3f7a52' : body;
    ctx.fillRect(-size * 0.7, -size * 0.5, size * 1.4, size * 0.5);
    if (detail) {
      ctx.fillStyle = '#d8a640';
      ctx.fillRect(-size * 0.5, -size * 0.3, size * 0.9, size * 0.05);
      ctx.fillRect(-size * 0.2, -size * 0.45, size * 0.05, size * 0.4);
    }
  }
  ctx.restore();
}

/** Torre de antenas tumbada: dos largueros con su celosia y la luz roja en la punta (que parpadea, `life.lights`). */
export function fallenMast(ctx: Ctx, from: readonly [number, number], to: readonly [number, number], width: number, color: string): void {
  const [x0, y0] = from;
  const [x1, y1] = to;
  const angle = Math.atan2(y1 - y0, x1 - x0);
  const length = Math.hypot(x1 - x0, y1 - y0);
  ctx.save();
  ctx.translate(x0, y0);
  ctx.rotate(angle);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1, width * 0.14);
  ctx.beginPath();
  ctx.moveTo(0, -width / 2);
  ctx.lineTo(length, -width * 0.15);
  ctx.moveTo(0, width / 2);
  ctx.lineTo(length, width * 0.15);
  let up = true;
  for (let t = 0; t < length; t += width * 0.9) {
    const k = t / length;
    const half = (width / 2) * (1 - k * 0.7);
    ctx.moveTo(t, up ? -half : half);
    ctx.lineTo(t + width * 0.9, up ? half : -half);
    up = !up;
  }
  ctx.stroke();
  ctx.restore();
}

const MASTS: Array<{ from: readonly [number, number]; to: readonly [number, number]; width: number; color: string }> = [
  { from: [60, 328], to: [470, 262], width: 18, color: '#6e7288' },
  { from: [1480, 362], to: [1830, 300], width: 22, color: '#525669' },
];

function background(ctx: Ctx, rand: () => number): void {
  // Montanas de chatarra lejanas, azuladas.
  fillWave(ctx, FAR_Y, FAR, '#a4a9bd', '#8e93a8', 50);
  for (let x = WORLD.left; x < WORLD.right; x += between(rand, 7, 14)) {
    junk(ctx, rand, x, waveY(x, FAR_Y, FAR) + 3, between(rand, 6, 12), '#979cb1', '#8186a0', false);
  }
  for (const mast of MASTS.slice(0, 1)) fallenMast(ctx, mast.from, mast.to, mast.width, mast.color);
  // Enredaderas que cuelgan de las crestas lejanas.
  for (let i = 0; i < acrossWorld(16); i++) {
    const x = WORLD.left + rand() * WORLD.width;
    const y = waveY(x, FAR_Y, FAR);
    vine(ctx, rand, [
      [x, y],
      [x + between(rand, -6, 6), y + between(rand, 10, 22)],
    ], 5, ['#7fb36a', '#93c47c']);
  }
  // Montones cercanos, mas oscuros y con mas detalle.
  fillWave(ctx, NEAR_Y, NEAR, '#767a8e', '#5f6376', 50);
  for (let x = WORLD.left; x < WORLD.right; x += between(rand, 10, 20)) {
    junk(ctx, rand, x, waveY(x, NEAR_Y, NEAR) + 5, between(rand, 12, 24), pick(rand, ['#8a8ea1', '#7b7f92', '#9da1b2']), '#4a4e60', true);
    // Mas chatarra por la ladera.
    if (rand() > 0.5) junk(ctx, rand, x + between(rand, -8, 8), waveY(x, NEAR_Y, NEAR) + between(rand, 14, 30), between(rand, 10, 18), pick(rand, ['#7b7f92', '#6d7184']), '#43475a', true);
  }
  for (const mast of MASTS.slice(1)) fallenMast(ctx, mast.from, mast.to, mast.width, mast.color);
  for (let i = 0; i < acrossWorld(22); i++) {
    const x = WORLD.left + rand() * WORLD.width;
    const y = waveY(x, NEAR_Y, NEAR);
    const points: Array<[number, number]> = [[x, y - 4]];
    for (let k = 1; k < 4; k++) points.push([x + between(rand, -10, 10) * k, y + k * between(rand, 5, 9)]);
    vine(ctx, rand, points, 7);
  }
}

function backLine(ctx: Ctx, rand: () => number): void {
  const y = backY();
  const corrupt = corruptX();
  // Una cresta baja de chatarra con musgo, y cables que salen hacia el tablero.
  for (let x = WORLD.left; x < WORLD.right; x += between(rand, 9, 16)) {
    const bad = x > corrupt;
    junk(ctx, rand, x, y + 2, between(rand, 8, 14), bad ? '#4d3d5c' : pick(rand, ['#9da1b2', '#8a8ea1', '#b0b3c0']), bad ? '#2b2034' : '#4a4e60', !bad);
    if (!bad && rand() > 0.55) grassClump(ctx, rand, x + between(rand, -4, 4), y + 3, between(rand, 9, 16), GREEN, 4);
  }
  ctx.lineCap = 'round';
  for (let x = WORLD.left + 40; x < corrupt; x += between(rand, 120, 220)) {
    ctx.strokeStyle = pick(rand, ['#2c2f3a', '#7a2f2f', '#2f4f7a']);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + 20, y + 10, x - 10, y + 14, x + between(rand, 10, 40), y + 6);
    ctx.stroke();
  }
}

/** El monitor viejo de la izquierda, con la planta que sale de su pantalla rota; su pantalla parpadea (`life.lights`). */
const MONITOR = { x: 62, y: 612, size: 78 } as const;

function paintMonitor(ctx: Ctx, rand: () => number): void {
  const { x, y, size } = MONITOR;
  ellipse(ctx, x + 6, y + 4, size * 0.85, size * 0.2, 'rgba(30, 30, 40, 0.3)');
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.08);
  ctx.fillStyle = '#c9c4b4';
  ctx.fillRect(-size * 0.6, -size, size * 1.2, size);
  ctx.fillStyle = '#a9a494';
  ctx.fillRect(-size * 0.6, -size * 0.12, size * 1.2, size * 0.12);
  ctx.fillStyle = '#1f2a24';
  ctx.fillRect(-size * 0.47, -size * 0.88, size * 0.94, size * 0.66);
  // Cristal roto: unos trozos y la planta que sale.
  ctx.strokeStyle = 'rgba(190, 230, 210, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-size * 0.1, -size * 0.55);
  ctx.lineTo(-size * 0.35, -size * 0.8);
  ctx.moveTo(-size * 0.1, -size * 0.55);
  ctx.lineTo(size * 0.3, -size * 0.7);
  ctx.moveTo(-size * 0.1, -size * 0.55);
  ctx.lineTo(size * 0.1, -size * 0.28);
  ctx.stroke();
  ctx.restore();
  vine(ctx, rand, [
    [x - size * 0.05, y - size * 0.5],
    [x - size * 0.25, y - size * 0.95],
    [x - size * 0.1, y - size * 1.3],
    [x + size * 0.2, y - size * 1.45],
  ], 13);
  vine(ctx, rand, [
    [x + size * 0.05, y - size * 0.45],
    [x + size * 0.5, y - size * 0.8],
    [x + size * 0.75, y - size * 0.6],
  ], 11);
}

function left(ctx: Ctx, rand: () => number): void {
  const top = backY();
  // Tierra con musgo y piezas sueltas por el suelo.
  for (let i = 0; i < 70; i++) {
    const x = between(rand, WORLD.left, 150);
    const y = between(rand, top + 10, 850);
    const near = (y - top) / (850 - top);
    junk(ctx, rand, x, y, 8 + near * 16, pick(rand, ['#9da1b2', '#8a8ea1', '#b0b3c0', '#7b7f92']), '#4a4e60', true);
    if (rand() > 0.5) grassClump(ctx, rand, x + between(rand, -10, 10), y + 2, 10 + near * 14, GREEN, 4);
  }
  // Cables que serpentean hacia el camino.
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const y0 = between(rand, top + 30, 820);
    ctx.strokeStyle = pick(rand, ['#2c2f3a', '#8a3030', '#2f4f7a', '#3a6b3a']);
    ctx.lineWidth = 3 + ((y0 - top) / 470) * 3;
    ctx.beginPath();
    ctx.moveTo(WORLD.left, y0);
    ctx.bezierCurveTo(-200, y0 + between(rand, -40, 40), -40, y0 + between(rand, -40, 40), P(SCENERY.path.fromX, (y0 - top) / 95).x, y0 + between(rand, -10, 10));
    ctx.stroke();
  }
  paintMonitor(ctx, rand);
  // El paso de chapas remachadas de la franja del camino.
  const { fromX, toX } = SCENERY.path;
  const bottom = SCENERY.frontEdgeY;
  for (let y = -0.05; y < bottom; y += 0.5) {
    boardRect(ctx, fromX + 0.02, y + 0.02, toX - 0.02, Math.min(bottom, y + 0.5) - 0.02);
    ctx.fillStyle = pick(rand, ['#8f96a3', '#9aa1ad', '#878e9b']);
    ctx.fill();
    ctx.strokeStyle = '#5d636e';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    for (const [rx, ry] of [
      [fromX + 0.08, y + 0.08],
      [toX - 0.08, y + 0.08],
      [fromX + 0.08, y + 0.42],
      [toX - 0.08, y + 0.42],
    ] as const) {
      if (ry > bottom) continue;
      const p = P(rx, ry);
      circle(ctx, p.x, p.y, cwAt(rx, ry) * 0.018, '#5d636e');
    }
    if (rand() > 0.5) {
      const p = P(between(rand, fromX + 0.1, toX - 0.1), y + between(rand, 0.1, 0.4));
      ellipse(ctx, p.x, p.y, cwAt(fromX, y) * 0.12, cwAt(fromX, y) * 0.05, 'rgba(160, 90, 50, 0.45)');
    }
  }
}

const PARTS: OutsideParts = { seed: 3313, background, ground: ['#8e9874', '#6b7752'], backLine, left };

const LIGHTS: LandscapeLight[] = [
  ...MASTS.map((m) => ({ x: m.to[0], y: m.to[1], color: 0xff6b6b, glow: 0xff5a5a, radius: m.width * 0.22 })),
  { x: MONITOR.x - MONITOR.size * 0.25, y: MONITOR.y - MONITOR.size * 0.7, color: 0x7dffc0, glow: 0x39ff88, radius: 3 },
];

export const SCRAPYARD_LANDSCAPE: LandscapeDesign = {
  id: 'scrapyard',
  paintLand(ctx, floor, grid) {
    paintOutside(ctx, PARTS, floor, grid);
  },
  life: {
    tree: false,
    flowers: false,
    lights: LIGHTS,
    tower: SCRAP_TOWER,
    grass: grassAlongBack(53, 0xd8e8b0, [
      [-320, 700],
      [60, 560],
    ]),
  },
};
