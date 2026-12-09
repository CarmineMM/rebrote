import { BOARD } from '../../config/balance';
import type { BoardPoint } from '../../core/board';
import { P, boardRect, cwAt } from '../boardCanvas';
import { type Ctx, circle, ellipse, leafShape, smallFlower } from '../canvasKit';
import { SCENERY, VIEW, WORLD } from '../layout';
import type { ScreenPoint } from '../perspective';
import { pick, seededRandom } from '../random';

/**
 * Piezas del terreno (`TEX.land`), sin Phaser: lo que pintan los paisajes (`LandscapeDesign`, T-054). Hasta T-054 vivian en
 * `textures.ts` como un solo terreno, el del jardin del refugio (`garden.ts`); se sacaron tal cual, asi que ese terreno sale
 * igual que antes. Los paisajes de afuera reutilizan las que no son del jardin: el suelo corrupto de la derecha, su brillo y
 * el corte de tierra de delante.
 */

/**
 * El cielo solo se pinta hasta donde lo tapan las colinas, y el terreno solo desde las colinas hacia abajo:
 * menos pixeles que rellenar en cada frame (importa en equipos sin GPU potente).
 */
export const SKY_HEIGHT = 360;
export const LAND_TOP = 250;
/** Rectangulo del mundo que cubre la textura de brillo del suelo corrupto. */
export const CORRUPTION_GLOW_AREA = { x: 1180, y: 330, width: WORLD.right - 1180, height: 560 } as const;

// ---------------------------------------------------------------------------
// Terreno: colinas, ciudad lejana, seto, laterales, cesped y corte de tierra

export interface Building {
  x: number;
  width: number;
  top: number;
  antenna: boolean;
  glitch: boolean;
}

export const SKYLINE_BASE = 420;

/** La ciudad lejana: lo que la naturaleza protege. Los edificios de la derecha ya estan "corruptos". */
export const BUILDINGS: Building[] = (() => {
  const rand = seededRandom(99);
  const list: Building[] = [];
  let x = 880;
  while (x < 1360) {
    const width = 20 + rand() * 30;
    const tall = 1 - Math.abs(x - 1100) / 520;
    const height = 70 + rand() * 80 * tall;
    list.push({ x, width, top: 330 - height + 40, antenna: height > 115 && rand() > 0.3, glitch: x > 1200 && rand() > 0.45 });
    x += width + 2 + rand() * 6;
  }
  return list;
})();

/** Luces rojas en lo alto de las antenas; parpadean en ambience.ts. */
export const SKYLINE_LIGHTS: ScreenPoint[] = BUILDINGS.filter((b) => b.antenna).map((b) => ({
  x: b.x + b.width / 2,
  y: b.top - 18,
}));

/** Cuantas cosas sueltas poner a lo ancho del mundo, a partir de las que se pensaron para el diseno. */
export const acrossWorld = (countInDesign: number) => Math.round((countInDesign * WORLD.width) / VIEW.width);

export function hillPath(ctx: Ctx, baseY: number, waves: Array<[number, number, number]>): void {
  ctx.beginPath();
  ctx.moveTo(WORLD.left, WORLD.bottom);
  for (let x = WORLD.left; x <= WORLD.right; x += 8) {
    let y = baseY;
    for (const [freq, phase, amp] of waves) y -= amp * Math.sin(x * freq + phase);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(WORLD.right, WORLD.bottom);
  ctx.closePath();
}

export function hillY(x: number, baseY: number, waves: Array<[number, number, number]>): number {
  let y = baseY;
  for (const [freq, phase, amp] of waves) y -= amp * Math.sin(x * freq + phase);
  return y;
}

export function roundTree(ctx: Ctx, x: number, y: number, r: number, dark: string, light: string): void {
  ctx.fillStyle = '#6b5340';
  ctx.fillRect(x - r * 0.12, y - r * 0.2, r * 0.24, r * 0.9);
  circle(ctx, x, y - r * 0.6, r, dark);
  circle(ctx, x - r * 0.3, y - r * 0.85, r * 0.55, light);
}

export function paintHills(ctx: Ctx, rand: () => number): void {
  const farWaves: Array<[number, number, number]> = [
    [0.004, 0.6, 26],
    [0.011, 2.1, 10],
  ];
  hillPath(ctx, 318, farWaves);
  const far = ctx.createLinearGradient(0, 260, 0, 380);
  far.addColorStop(0, '#b4e2a6');
  far.addColorStop(1, '#93cf8a');
  ctx.fillStyle = far;
  ctx.fill();
  for (let i = 0; i < acrossWorld(26); i++) {
    const x = WORLD.left + rand() * WORLD.width;
    roundTree(ctx, x, hillY(x, 318, farWaves) + 6, 7 + rand() * 5, '#8cc983', '#a6db9b');
  }

  // Ciudad lejana sobre las colinas del fondo.
  for (const b of BUILDINGS) {
    ctx.fillStyle = '#a5bfd2';
    ctx.fillRect(b.x, b.top, b.width, SKYLINE_BASE - b.top);
    ctx.fillStyle = '#c9dbe7';
    for (let wy = b.top + 8; wy < SKYLINE_BASE - 40; wy += 11) {
      for (let wx = b.x + 4; wx < b.x + b.width - 6; wx += 8) {
        if (rand() > 0.35) ctx.fillRect(wx, wy, 4, 5);
      }
    }
    if (b.antenna) {
      ctx.strokeStyle = '#8aa5ba';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b.x + b.width / 2, b.top);
      ctx.lineTo(b.x + b.width / 2, b.top - 18);
      ctx.stroke();
    }
    if (b.glitch) {
      // Rodajas desplazadas y bloques de color: el edificio "falla" como una imagen corrupta.
      for (let i = 0; i < 4; i++) {
        const sy = b.top + rand() * (SKYLINE_BASE - b.top - 60);
        const sh = 4 + rand() * 8;
        const dx = (rand() - 0.5) * 12;
        ctx.fillStyle = pick(rand, ['rgba(180, 140, 255, 0.55)', 'rgba(125, 255, 192, 0.45)', '#a5bfd2']);
        ctx.fillRect(b.x + dx, sy, b.width, sh);
      }
    }
  }

  const nearWaves: Array<[number, number, number]> = [
    [0.0032, 2.4, 22],
    [0.009, 0.4, 12],
  ];
  hillPath(ctx, 362, nearWaves);
  const near = ctx.createLinearGradient(0, 300, 0, 400);
  near.addColorStop(0, '#8fd07f');
  near.addColorStop(1, '#62ad55');
  ctx.fillStyle = near;
  ctx.fill();
  for (let i = 0; i < acrossWorld(18); i++) {
    const x = WORLD.left + rand() * WORLD.width;
    roundTree(ctx, x, hillY(x, 362, nearWaves) + 8, 11 + rand() * 7, '#4f9a47', '#6fbb5f');
  }

  // La corrupcion tambien tine las colinas de la derecha.
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  const tint = ctx.createLinearGradient(VIEW.width * 0.62, 0, VIEW.width, 0);
  tint.addColorStop(0, 'rgba(110, 70, 160, 0)');
  tint.addColorStop(1, 'rgba(110, 70, 160, 0.38)');
  ctx.fillStyle = tint;
  ctx.fillRect(WORLD.left, LAND_TOP, WORLD.width, WORLD.bottom - LAND_TOP);
  ctx.restore();
}

export function paintMeadow(ctx: Ctx): void {
  const top = P(0, SCENERY.hedgeY).y - 12;
  const g = ctx.createLinearGradient(0, top, 0, VIEW.height);
  g.addColorStop(0, '#5aa346');
  g.addColorStop(1, '#43893a');
  ctx.fillStyle = g;
  ctx.fillRect(WORLD.left, top, WORLD.width, WORLD.bottom - top);
}

export function paintHedge(ctx: Ctx, rand: () => number): void {
  const y = SCENERY.hedgeY;
  const bushes: Array<{ x: number; y: number; r: number; corrupt: boolean }> = [];
  // El seto cruza el mundo entero, tambien por el decorado extra de las pantallas anchas.
  for (let x = -7.5; x < BOARD.columns + 7.5; x += 0.17) {
    const p = P(x + rand() * 0.08, y);
    const cw = cwAt(x, y);
    const r = cw * (0.19 + rand() * 0.1);
    bushes.push({ x: p.x, y: p.y - cw * (0.16 + rand() * 0.14), r, corrupt: x > BOARD.columns + 0.25 });
  }
  for (const b of bushes) circle(ctx, b.x, b.y + b.r * 0.3, b.r * 1.05, b.corrupt ? '#352d42' : '#2b6a2b');
  for (const b of bushes) {
    const g = ctx.createRadialGradient(b.x - b.r * 0.35, b.y - b.r * 0.4, b.r * 0.1, b.x, b.y, b.r);
    g.addColorStop(0, b.corrupt ? '#6a5a82' : '#6cbf55');
    g.addColorStop(1, b.corrupt ? '#3d3450' : '#3a8436');
    circle(ctx, b.x, b.y, b.r, g);
  }
  for (const b of bushes) {
    if (rand() > 0.6) {
      const a = rand() * Math.PI * 2;
      const flower = pick(rand, ['#ffffff', '#ffd1e8', '#fff1a6']);
      if (!b.corrupt) smallFlower(ctx, b.x + Math.cos(a) * b.r * 0.5, b.y + Math.sin(a) * b.r * 0.5, b.r * 0.08, flower, '#f6c343');
    }
  }
}

export function paintFlowerBed(ctx: Ctx, rand: () => number): void {
  const { fromX, toX } = SCENERY.flowerBed;
  const bottom = SCENERY.frontEdgeY;
  boardRect(ctx, fromX, 0, toX, bottom);
  const g = ctx.createLinearGradient(0, P(0, 0).y, 0, P(0, bottom).y);
  g.addColorStop(0, '#6a4a30');
  g.addColorStop(1, '#5a3c25');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#4a2f1c';
  for (let x = fromX + 0.15; x < toX - 0.05; x += 0.2) {
    ctx.lineWidth = 3;
    const a = P(x, 0.05);
    const b = P(x, bottom - 0.05);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  for (let i = 0; i < 160; i++) {
    const p = P(fromX + rand() * (toX - fromX), rand() * bottom);
    ctx.fillStyle = pick(rand, ['rgba(140, 100, 70, 0.6)', 'rgba(60, 38, 22, 0.6)']);
    ctx.fillRect(p.x, p.y, 2, 2);
  }
  // Borde de piedritas
  for (let y = 0; y < bottom; y += 0.12) {
    const p = P(toX, y);
    ellipse(ctx, p.x, p.y, cwAt(toX, y) * 0.04, cwAt(toX, y) * 0.028, pick(rand, ['#b7a58c', '#cbbca5', '#9f8f78']));
  }
}

export function paintPath(ctx: Ctx, rand: () => number): void {
  const { fromX, toX } = SCENERY.path;
  const bottom = SCENERY.frontEdgeY;
  boardRect(ctx, fromX, -0.05, toX, bottom);
  ctx.fillStyle = '#b9a47c';
  ctx.fill();
  ctx.lineJoin = 'round';
  for (let y = -0.05; y < bottom; ) {
    const rowH = 0.22 + rand() * 0.1;
    for (let x = fromX; x < toX - 0.02; ) {
      const stoneW = Math.min(0.2 + rand() * 0.16, toX - x);
      const gap = 0.025;
      boardRect(ctx, x + gap, y + gap, x + stoneW - gap, Math.min(y + rowH, bottom) - gap);
      const shade = pick(rand, ['#dccba3', '#cdb88d', '#e6d7b4', '#c3ad82']);
      ctx.fillStyle = shade;
      ctx.strokeStyle = shade;
      ctx.lineWidth = cwAt(x, y) * 0.04;
      ctx.stroke();
      ctx.fill();
      ctx.strokeStyle = 'rgba(120, 98, 62, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      x += stoneW;
    }
    y += rowH;
  }
}

/** Trazas de circuito que salen de cada agujero: la IA "cablea" el suelo. */
export const CIRCUITS: BoardPoint[][] = (() => {
  const rand = seededRandom(1234);
  const traces: BoardPoint[][] = [];
  for (let lane = 0; lane < BOARD.lanes; lane++) {
    for (let k = 0; k < 3; k++) {
      let x = SCENERY.holeX + (rand() - 0.5) * 0.3;
      let y = lane + 0.5 + (rand() - 0.5) * 0.3;
      const trace: BoardPoint[] = [{ x, y }];
      for (let step = 0; step < 4; step++) {
        if (step % 2 === 0) x += 0.2 + rand() * 0.6;
        else y += (rand() - 0.5) * 0.7;
        x = Math.min(x, SCENERY.corruption.toX);
        trace.push({ x, y });
      }
      traces.push(trace);
    }
  }
  return traces;
})();

export function strokeTrace(ctx: Ctx, trace: BoardPoint[]): void {
  ctx.beginPath();
  trace.forEach((pt, i) => {
    const p = P(pt.x, pt.y);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();
}

export function holeShape(lane: number): { x: number; y: number; rx: number; ry: number } {
  const p = P(SCENERY.holeX, lane + 0.5);
  const cw = cwAt(SCENERY.holeX, lane + 0.5);
  const laneH = P(SCENERY.holeX, lane + 1).y - P(SCENERY.holeX, lane).y;
  return { x: p.x, y: p.y, rx: cw * 0.3, ry: laneH * 0.26 };
}

export function paintCorruption(ctx: Ctx, rand: () => number): void {
  const { fromX, toX } = SCENERY.corruption;
  const bottom = SCENERY.frontEdgeY;
  boardRect(ctx, fromX, -0.05, toX, bottom);
  const left = P(fromX, 2.5).x;
  const g = ctx.createLinearGradient(left, 0, left + 260, 0);
  g.addColorStop(0, '#4b3b52');
  g.addColorStop(1, '#2b2034');
  ctx.fillStyle = g;
  ctx.fill();

  // Borde mordido: cuadraditos que se comen el cesped por la derecha.
  for (let i = 0; i < 140; i++) {
    const x = fromX - 0.12 + rand() * 0.22;
    const y = rand() * BOARD.lanes;
    const p = P(x, y);
    const s = cwAt(x, y) * (0.03 + rand() * 0.05);
    ctx.fillStyle = pick(rand, ['#4b3b52', '#3a2d44', '#5c4a66', 'rgba(125, 255, 192, 0.5)']);
    ctx.fillRect(Math.round(p.x - s / 2), Math.round(p.y - s / 2), s, s);
  }

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const trace of CIRCUITS) {
    ctx.strokeStyle = 'rgba(57, 229, 140, 0.45)';
    ctx.lineWidth = cwAt(trace[0].x, trace[0].y) * 0.025;
    strokeTrace(ctx, trace);
    const end = P(trace[trace.length - 1].x, trace[trace.length - 1].y);
    circle(ctx, end.x, end.y, 3, '#7dffc0');
  }

  for (let lane = 0; lane < BOARD.lanes; lane++) {
    const { x, y, rx, ry } = holeShape(lane);
    ellipse(ctx, x, y + ry * 0.15, rx * 1.35, ry * 1.45, '#5b4636');
    ellipse(ctx, x, y - ry * 0.1, rx * 1.2, ry * 1.1, '#73594a');
    const inner = ctx.createRadialGradient(x, y + ry * 0.2, 1, x, y, rx);
    inner.addColorStop(0, '#030207');
    inner.addColorStop(1, '#22172b');
    ellipse(ctx, x, y, rx, ry, inner);
    ctx.strokeStyle = 'rgba(57, 229, 140, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 10; i++) {
      const a = rand() * Math.PI * 2;
      const d = 1.3 + rand() * 0.9;
      ctx.fillStyle = pick(rand, ['rgba(125, 255, 192, 0.35)', 'rgba(180, 140, 255, 0.35)', '#3a2d44']);
      ctx.fillRect(x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, 4, 4);
    }
  }
}

export function paintCorruptionGlow(ctx: Ctx, _w: number, _h: number, scale: number): void {
  ctx.translate(-CORRUPTION_GLOW_AREA.x, -CORRUPTION_GLOW_AREA.y);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = '#39ff88';
  // El desenfoque de sombra no lo escala la transformacion del contexto.
  ctx.shadowBlur = 14 * scale;
  for (const trace of CIRCUITS) {
    ctx.strokeStyle = '#8affc8';
    ctx.lineWidth = cwAt(trace[0].x, trace[0].y) * 0.02;
    strokeTrace(ctx, trace);
    const end = P(trace[trace.length - 1].x, trace[trace.length - 1].y);
    circle(ctx, end.x, end.y, 3.5, '#d6ffe9');
  }
  for (let lane = 0; lane < BOARD.lanes; lane++) {
    const { x, y, rx, ry } = holeShape(lane);
    ctx.strokeStyle = '#7dffc0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** Linea donde empieza el corte de tierra (borde delantero del terreno). */
export const cutTop = () => P(0, SCENERY.frontEdgeY).y;

/**
 * Corte de tierra delante del terreno, como una maqueta. En pantallas altas se ve mas hondo,
 * asi que abajo hay sorpresas: raices, semillas brotando y los cables de la corrupcion.
 */
export function paintFrontCut(ctx: Ctx, rand: () => number): void {
  const top = cutTop();
  const left = WORLD.left;
  const width = WORLD.width;
  const bottom = WORLD.bottom;
  const soil = ctx.createLinearGradient(0, top, 0, bottom);
  soil.addColorStop(0, '#7d5435');
  soil.addColorStop(0.35, '#5e3d25');
  soil.addColorStop(1, '#3a2415');
  ctx.fillStyle = soil;
  ctx.fillRect(left, top, width, bottom - top);

  // Debajo del suelo corrupto la tierra tambien se tine.
  const corruptX = P(SCENERY.corruption.fromX, SCENERY.frontEdgeY).x;
  const purple = ctx.createLinearGradient(corruptX - 40, 0, corruptX + 120, 0);
  purple.addColorStop(0, 'rgba(70, 40, 90, 0)');
  purple.addColorStop(1, 'rgba(70, 40, 90, 0.6)');
  ctx.fillStyle = purple;
  ctx.fillRect(corruptX - 40, top, WORLD.right - corruptX + 40, bottom - top);

  // Vetas de tierra, cada vez mas tenues hacia abajo.
  ctx.lineWidth = 2;
  for (let k = 0; k < 7; k++) {
    const y0 = top + 16 + k * (k < 2 ? 14 : 30);
    ctx.strokeStyle = `rgba(60, 35, 20, ${0.5 - k * 0.05})`;
    ctx.beginPath();
    for (let x = left; x <= WORLD.right; x += 20) {
      const y = y0 + Math.sin(x * 0.02 + k * 2) * (3 + k);
      if (x === left) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  for (let i = 0; i < acrossWorld(200); i++) {
    ellipse(ctx, left + rand() * width, top + 10 + rand() * (bottom - top - 10), 3 + rand() * 7, 2 + rand() * 5, pick(rand, ['#9a8068', '#6e5440', '#b19a80', '#857060']));
  }
  // Raicillas del cesped.
  ctx.strokeStyle = 'rgba(176, 130, 85, 0.6)';
  ctx.lineWidth = 2;
  for (let i = 0; i < acrossWorld(18); i++) {
    const x = left + rand() * width;
    ctx.beginPath();
    ctx.moveTo(x, top + 4);
    ctx.bezierCurveTo(x + 10, top + 16, x - 8, top + 26, x + 6, top + 34 + rand() * 18);
    ctx.stroke();
  }
  // Semillas que brotan bajo tierra (lado del jardin).
  for (let i = 0; i < 9; i++) {
    const x = left + 120 + rand() * (corruptX - left - 220);
    const y = top + 70 + rand() * (bottom - top - 100);
    ellipse(ctx, x, y, 7, 5, '#c9a46a', -0.4);
    ctx.strokeStyle = '#7fcf5f';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x + 2, y - 4);
    ctx.quadraticCurveTo(x + 6, y - 14, x + 2, y - 22);
    ctx.stroke();
    leafShape(ctx, x + 2, y - 20, 9, 3.5, -2.3);
    ctx.fillStyle = '#7fcf5f';
    ctx.fill();
  }
  // Cables de la corrupcion que se meten bajo tierra.
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < 6; i++) {
    let x = corruptX + 30 + rand() * (WORLD.right - corruptX - 60);
    let y = top + 6;
    ctx.strokeStyle = 'rgba(57, 229, 140, 0.4)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let step = 0; step < 4; step++) {
      if (step % 2 === 0) y += 30 + rand() * 60;
      else x += (rand() - 0.5) * 120;
      ctx.lineTo(x, Math.min(y, bottom - 10));
    }
    ctx.stroke();
    circle(ctx, x, Math.min(y, bottom - 10), 3, 'rgba(125, 255, 192, 0.8)');
  }
  // Labio de cesped que cae sobre el corte.
  for (let x = left - 10; x < WORLD.right + 10; x += 9) {
    const corrupt = x > corruptX;
    ellipse(ctx, x, top + 1, 8, 4 + rand() * 4, corrupt ? '#3b2f47' : '#4f9a3c');
  }
}

export function paintTrunk(ctx: Ctx): void {
  const base = cutTop() + 4;
  ctx.beginPath();
  ctx.moveTo(-40, base);
  ctx.bezierCurveTo(-30, 600, -20, 300, -10, 120);
  ctx.lineTo(62, 120);
  ctx.bezierCurveTo(70, 300, 64, 560, 92, 760);
  ctx.bezierCurveTo(110, 830, 150, base - 10, 200, base);
  ctx.closePath();
  const bark = ctx.createLinearGradient(-20, 0, 140, 0);
  bark.addColorStop(0, '#4a311d');
  bark.addColorStop(0.7, '#7a5333');
  bark.addColorStop(1, '#8d6440');
  ctx.fillStyle = bark;
  ctx.fill();

  ctx.strokeStyle = 'rgba(50, 30, 15, 0.45)';
  ctx.lineWidth = 3;
  for (let k = 0; k < 5; k++) {
    const x = 4 + k * 12;
    ctx.beginPath();
    ctx.moveTo(x, 130);
    ctx.bezierCurveTo(x + 6, 380, x - 4, 600, x + 10 + k * 6, base - 6);
    ctx.stroke();
  }
  // Raices que se meten en el bancal.
  ctx.strokeStyle = '#6e4a2c';
  ctx.lineCap = 'round';
  for (const [x, y, ex, ey, wdt] of [
    [80, 800, 190, 850, 14],
    [70, 760, 160, 790, 9],
  ] as const) {
    ctx.lineWidth = wdt;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo((x + ex) / 2, y - 10, ex, ey);
    ctx.stroke();
  }
  // Y las que se ven en el corte de tierra, bajando hondo.
  ctx.strokeStyle = '#5c3d24';
  for (const [x, ex, depth, wdt] of [
    [-20, -120, 170, 16],
    [30, 10, 220, 20],
    [90, 210, 150, 14],
    [140, 300, 90, 9],
  ] as const) {
    ctx.lineWidth = wdt;
    ctx.beginPath();
    ctx.moveTo(x, base - 6);
    ctx.bezierCurveTo(x, base + depth * 0.4, ex, base + depth * 0.5, ex, base + depth);
    ctx.stroke();
  }
}