/**
 * Propuesta C de T-054: el campo abierto. El mas luminoso: el de la esperanza. Un campo de hierba alta bajo un cielo grande
 * (el horizonte, bajo y lejano), postes de luz caidos entre la hierba y la carretera vieja que sale por la izquierda del
 * tablero y se va, cada vez mas fina, hasta la torre de la IA en el horizonte. A la derecha, el suelo corrupto de siempre.
 *
 * Es el paisaje que usa el juego en el segundo acto (`OUTSIDE_SCENERY` en `scenery.ts`), con la placa reconquistada como
 * suelo.
 */
import { P, cwAt } from '../boardCanvas';
import type { Ctx } from '../canvasKit';
import { SCENERY, WORLD } from '../layout';
import { between, pick } from '../random';
import type { LandscapeDesign, LandscapeLight } from './design';
import {
  acrossWorld,
  backY,
  blade,
  corruptX,
  fallenPole,
  fallenPoleLamp,
  farTree,
  fillWave,
  grassAlongBack,
  grassClump,
  paintCrackedRoad,
  paintOutside,
  waveY,
  wildflower,
  type OutsideParts,
  type Waves,
} from './outsideKit';

/** Donde esta la torre de la IA, en pantalla: su pie, escondido tras el horizonte. */
export const FIELD_TOWER = { x: 1250, y: 352, scale: 0.52 } as const;

const FAR: Waves = [
  [0.0031, 1.2, 7],
  [0.011, 0.3, 3],
];
const MID: Waves = [
  [0.0024, 2.0, 9],
  [0.0075, 1.1, 5],
];
const FAR_Y = 330;
const MID_Y = 350;

const GOLD = ['#b8d860', '#9fca4e', '#cfe07a', '#86b543', '#e0d878'] as const;
const DEEP = ['#76ad3e', '#5f9a35', '#8cbf48', '#6aa23a'] as const;
const CORRUPT = ['#4d3d5c', '#5f4b70', '#3e3150'] as const;

/** Carretera que se va hasta la torre: del camino de la izquierda, detras del tablero, hasta el pie de la torre. */
function roadPoint(t: number): { x: number; y: number } {
  const start = P((SCENERY.path.fromX + SCENERY.path.toX) / 2, SCENERY.hedgeY);
  const c1 = { x: start.x + 120, y: start.y - 34 };
  const c2 = { x: 760, y: MID_Y - 4 };
  const end = { x: FIELD_TOWER.x - 6, y: FAR_Y + 4 };
  const u = 1 - t;
  return {
    x: u * u * u * start.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * end.x,
    y: u * u * u * start.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * end.y,
  };
}

/** Ancho de la carretera lejana en `t` (0, junto al tablero; 1, en la torre). */
const roadWidth = (t: number) => {
  const near = cwAt(SCENERY.path.fromX, SCENERY.hedgeY) * (SCENERY.path.toX - SCENERY.path.fromX);
  return near * Math.pow(1 - t, 1.6) + 1.5;
};

function paintFarRoad(ctx: Ctx): void {
  const steps = 60;
  const left: Array<{ x: number; y: number }> = [];
  const right: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const p = roadPoint(t);
    // La carretera va casi tumbada: su ancho se ve sobre todo en vertical (mas cerca, mas alto).
    const w = roadWidth(t);
    left.push({ x: p.x, y: p.y - w * 0.3 });
    right.push({ x: p.x, y: p.y + w * 0.3 });
  }
  ctx.beginPath();
  left.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i].x, right[i].y);
  ctx.closePath();
  ctx.fillStyle = '#9b978f';
  ctx.fill();
  ctx.strokeStyle = 'rgba(90, 84, 74, 0.7)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // La raya del centro, discontinua.
  ctx.strokeStyle = 'rgba(244, 226, 150, 0.7)';
  for (let i = 0; i < steps; i += 3) {
    const a = roadPoint(i / steps);
    const b = roadPoint((i + 1.4) / steps);
    ctx.lineWidth = Math.max(0.6, roadWidth(i / steps) * 0.03);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
}

/** Postes de la luz lejanos, aun de pie, en fila hacia la torre, con el cable que cuelga entre ellos. */
function paintFarPoles(ctx: Ctx): void {
  const poles: Array<{ x: number; y: number; h: number }> = [];
  for (let t = 0.12; t < 0.95; t += 0.11) {
    const p = roadPoint(t);
    const h = 8 + roadWidth(t) * 0.55;
    poles.push({ x: p.x + 4, y: p.y - roadWidth(t) * 0.2, h });
  }
  ctx.strokeStyle = 'rgba(80, 74, 70, 0.55)';
  ctx.lineWidth = 1;
  for (let i = 1; i < poles.length; i++) {
    const a = poles[i - 1];
    const b = poles[i];
    ctx.beginPath();
    ctx.moveTo(a.x, a.y - a.h);
    ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y - a.h + b.y - b.h) / 2 + 4, b.x, b.y - b.h);
    ctx.stroke();
  }
  for (const { x, y, h } of poles) {
    ctx.strokeStyle = '#6b625a';
    ctx.lineWidth = Math.max(1, h * 0.08);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - h);
    ctx.moveTo(x - h * 0.22, y - h * 0.85);
    ctx.lineTo(x + h * 0.22, y - h * 0.85);
    ctx.stroke();
  }
}

function background(ctx: Ctx, rand: () => number): void {
  // Horizonte lejano y azulado, bajo: deja un cielo grande.
  fillWave(ctx, FAR_Y, FAR, '#c4e4c4', '#a7d3a2', 40);
  for (let i = 0; i < acrossWorld(22); i++) {
    const x = WORLD.left + rand() * WORLD.width;
    farTree(ctx, x, waveY(x, FAR_Y, FAR) + 3, between(rand, 3, 6), '#9ccb97', '#b3dbad');
  }
  // El campo que sube hasta el tablero, dorado y verde.
  fillWave(ctx, MID_Y, MID, '#b5d873', '#8fc254', 50);
  // Franjas de hierba segada a lo lejos.
  for (let i = 0; i < acrossWorld(14); i++) {
    const x = WORLD.left + rand() * WORLD.width;
    const y = waveY(x, MID_Y, MID) + between(rand, 4, 22);
    ctx.fillStyle = pick(rand, ['rgba(255, 246, 180, 0.25)', 'rgba(90, 140, 50, 0.18)']);
    ctx.beginPath();
    ctx.ellipse(x, y, between(rand, 40, 120), between(rand, 2, 4), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  paintFarRoad(ctx);
  paintFarPoles(ctx);
  // Matorrales y arbolitos sueltos en el campo de en medio.
  for (let i = 0; i < acrossWorld(10); i++) {
    const x = WORLD.left + rand() * WORLD.width;
    farTree(ctx, x, waveY(x, MID_Y, MID) + between(rand, 6, 14), between(rand, 6, 10), '#6fae4c', '#8cc760');
  }
  // Hierba lejana sobre la loma, en briznas finas.
  for (let x = WORLD.left; x < WORLD.right; x += 3) {
    const y = waveY(x, MID_Y, MID) + between(rand, 0, 26);
    blade(ctx, x, y, between(rand, 3, 7), between(rand, -2, 2), 1.2, pick(rand, GOLD));
  }
  // Un poste caido lejos, a medio camino, entre la hierba.
  fallenPole(ctx, [610, 372], [700, 364], 5);
}

function backLine(ctx: Ctx, rand: () => number): void {
  const y = backY();
  const roadFrom = P(SCENERY.path.fromX - 0.05, SCENERY.hedgeY).x;
  const roadTo = P(SCENERY.path.toX + 0.12, SCENERY.hedgeY).x;
  const corrupt = corruptX();
  // Hierba alta en tres filas, la de delante mas alta. Donde pasa la carretera, nada.
  for (const [row, height] of [
    [-10, 18],
    [-4, 24],
    [2, 30],
  ] as const) {
    for (let x = WORLD.left; x < WORLD.right; x += between(rand, 2.5, 5)) {
      if (x > roadFrom && x < roadTo) continue;
      const bad = x > corrupt + between(rand, -20, 20);
      blade(ctx, x, y + row, height * between(rand, 0.55, 1.1), between(rand, -5, 5), 2.4, pick(rand, bad ? CORRUPT : row < 2 ? DEEP : GOLD));
    }
  }
  // Flores silvestres entre la hierba (no en el suelo corrupto).
  for (let x = WORLD.left + 10; x < corrupt - 20; x += between(rand, 22, 60)) {
    if (x > roadFrom - 6 && x < roadTo + 6) continue;
    wildflower(ctx, rand, x, y + between(rand, -2, 6), between(rand, 2.6, 4));
  }
}

function left(ctx: Ctx, rand: () => number): void {
  const top = backY();
  const bottom = P(0, SCENERY.frontEdgeY).y;
  const edge = (y: number) => P(SCENERY.path.fromX - 0.04, (y - top) / (bottom - top) * SCENERY.frontEdgeY + SCENERY.hedgeY).x;
  // Hierba alta, por filas de atras adelante: cuanto mas cerca, mas alta.
  for (let y = top + 6; y < bottom + 4; y += 7) {
    const near = (y - top) / (bottom - top);
    const height = 16 + near * 34;
    const right = edge(y);
    for (let x = WORLD.left - 10; x < right; x += between(rand, 3, 6) + near * 3) {
      blade(ctx, x, y, height * between(rand, 0.6, 1.1), between(rand, -height * 0.25, height * 0.25), 2 + near * 2.5, pick(rand, rand() > 0.35 ? GOLD : DEEP));
    }
    // Flores, mas a la izquierda que junto a la carretera.
    if (rand() > 0.35) wildflower(ctx, rand, between(rand, WORLD.left, right - 30), y, 3 + near * 4);
  }
  // La carretera vieja.
  paintCrackedRoad(ctx, rand, { body: '#8b8984', dark: '#5e5c58', line: '#f4e296' });
  // Hierba que se come el borde izquierdo de la carretera.
  for (let lane = 0.1; lane < SCENERY.frontEdgeY; lane += 0.16) {
    const p = P(SCENERY.path.fromX + between(rand, -0.02, 0.06), lane);
    grassClump(ctx, rand, p.x, p.y, 10 + lane * 4, GOLD, 4);
  }
  // Una farola caida en la hierba, con su lampara (que aun parpadea).
  fallenPole(ctx, POLE.from, POLE.to, POLE.width);
  // La hierba le crece por encima.
  const [x0, y0] = POLE.from;
  const [x1, y1] = POLE.to;
  for (let i = 0; i < 22; i++) {
    const t = rand();
    grassClump(ctx, rand, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + between(rand, 4, 12), between(rand, 12, 22), GOLD, 4);
  }
}

const PARTS: OutsideParts = { seed: 5401, background, ground: ['#a4cc62', '#6aa23f'], backLine, left };

/** La farola caida de la izquierda: su lampara aun parpadea (`life.lights`). */
const POLE = { from: [-110, 706], to: [100, 650], width: 14 } as const;
const LAMP = fallenPoleLamp(POLE.from, POLE.to, POLE.width);

const LIGHTS: LandscapeLight[] = [{ x: LAMP.x, y: LAMP.y, color: 0xfff1b0, glow: 0xffe27a, radius: 3.2 }];

export const FIELD_LANDSCAPE: LandscapeDesign = {
  id: 'field',
  paintLand(ctx, floor, grid) {
    paintOutside(ctx, PARTS, floor, grid);
  },
  life: {
    tree: false,
    flowers: true,
    lights: LIGHTS,
    tower: FIELD_TOWER,
    grass: grassAlongBack(77, 0xe8f0a0, [
      [-300, 560],
      [-180, 610],
      [20, 520],
      [-60, 800],
      [-250, 830],
      [110, 760],
    ]),
  },
};
