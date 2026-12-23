/**
 * La ciudad que se recupera, el paisaje del tercer acto (T-097, desde el brote 10), al amanecer (LC-02). Fue la propuesta A
 * de T-054. Al fondo, la ciudad apagada: edificios sin luz con alguna ventana verde
 * (plantas que asoman) y hiedra trepando por las fachadas; los de la derecha, corruptos. Detras del tablero, la acera con
 * su bordillo roto; a la izquierda, una calle de asfalto agrietado que las raices levantan, con su paso de cebra y un
 * semaforo torcido que aun parpadea en ambar. A la derecha, el suelo corrupto de siempre.
 */
import { P, boardRect, cwAt } from '../boardCanvas';
import { type Ctx, circle, ellipse } from '../canvasKit';
import { SCENERY, WORLD } from '../layout';
import { between, pick, seededRandom } from '../random';
import type { LandscapeDesign, LandscapeLight, LandscapeSky } from './design';
import { LAND_TOP } from './landKit';
import { backY, corruptX, grassAlongBack, grassClump, paintOutside, vine, type OutsideParts } from './outsideKit';

interface Tower {
  x: number;
  width: number;
  top: number;
  base: number;
  far: boolean;
  glitch: boolean;
}

/** Los edificios, de atras adelante: una fila lejana y palida y otra cerca y oscura. */
export const CITY_SKYLINE: readonly Tower[] = (() => {
  const rand = seededRandom(1205);
  const list: Tower[] = [];
  for (const far of [true, false]) {
    let x = WORLD.left - 20;
    while (x < WORLD.right) {
      const width = far ? between(rand, 26, 56) : between(rand, 40, 84);
      // Ninguno pasa de `LAND_TOP` (la textura del terreno empieza ahi: saldria cortado) ni tapa el cielo.
      const height = far ? between(rand, 34, 108) : between(rand, 44, 104) * (rand() > 0.8 ? 1.28 : 1);
      const base = far ? 372 : 392;
      list.push({ x, width, top: base - height, base, far, glitch: x > 1180 && rand() > 0.4 });
      x += width + (far ? between(rand, 2, 18) : between(rand, 16, 70));
    }
  }
  return list;
})();

const WALL = { far: ['#a5afc2', '#98a3b7'], near: ['#66718a', '#56607a'] } as const;
const GREEN = ['#6fbf5a', '#86cf6a', '#5aa846'] as const;

function paintBuilding(ctx: Ctx, rand: () => number, b: Tower): void {
  const [light, dark] = b.far ? WALL.far : WALL.near;
  const g = ctx.createLinearGradient(b.x, 0, b.x + b.width, 0);
  g.addColorStop(0, light);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.fillRect(b.x, b.top, b.width, b.base - b.top);
  // Remate de la azotea: unos tienen el borde roto.
  ctx.fillStyle = dark;
  ctx.fillRect(b.x - 2, b.top - 3, b.width + 4, 4);
  // Ventanas apagadas; alguna, verde: una planta que asoma.
  const step = b.far ? 9 : 13;
  for (let wy = b.top + 8; wy < b.base - 14; wy += step) {
    for (let wx = b.x + 5; wx < b.x + b.width - 7; wx += step - 2) {
      const r = rand();
      if (r < 0.35) continue;
      const w = b.far ? 4 : 6;
      const h = b.far ? 5 : 8;
      if (r > 0.93 && !b.glitch) {
        ctx.fillStyle = '#3a4a3a';
        ctx.fillRect(wx, wy, w, h);
        circle(ctx, wx + w / 2, wy + h * 0.35, w * 0.6, pick(rand, GREEN));
      } else {
        ctx.fillStyle = b.far ? '#8c97ab' : '#454f66';
        ctx.fillRect(wx, wy, w, h);
      }
    }
  }
  if (!b.far && !b.glitch && rand() > 0.3) {
    // Hiedra que sube por una esquina de la fachada.
    const side = rand() > 0.5 ? b.x + 3 : b.x + b.width - 3;
    const height = (b.base - b.top) * between(rand, 0.35, 0.85);
    const points: Array<[number, number]> = [];
    for (let y = b.base; y > b.base - height; y -= 10) points.push([side + between(rand, -4, 4), y]);
    vine(ctx, rand, points, 7);
  }
  if (!b.glitch && rand() > 0.6) {
    // Un arbolito en la azotea.
    const tx = b.x + between(rand, 6, b.width - 6);
    circle(ctx, tx, b.top - 6, b.far ? 4 : 7, b.far ? '#8fbf86' : '#5aa846');
    circle(ctx, tx - 2, b.top - 8, b.far ? 2.5 : 4, b.far ? '#a8d29f' : '#7cc24a');
  }
  if (b.glitch) {
    for (let i = 0; i < 4; i++) {
      const sy = b.top + rand() * (b.base - b.top - 20);
      ctx.fillStyle = pick(rand, ['rgba(180, 140, 255, 0.55)', 'rgba(125, 255, 192, 0.45)', light]);
      ctx.fillRect(b.x + (rand() - 0.5) * 12, sy, b.width, 4 + rand() * 8);
    }
  }
}

function background(ctx: Ctx, rand: () => number): void {
  // Neblina de la calle lejana, bajo los edificios: cubre lo que el cielo no llega a tapar.
  const haze = ctx.createLinearGradient(0, 340, 0, 400);
  haze.addColorStop(0, '#e8cfc0');
  haze.addColorStop(1, '#a89c9c');
  ctx.fillStyle = haze;
  ctx.fillRect(WORLD.left, 346, WORLD.width, WORLD.bottom - 346);
  for (const b of CITY_SKYLINE) {
    paintBuilding(ctx, rand, b);
    // Entre los edificios cercanos, arboles que han crecido en la calle.
    if (!b.far && !b.glitch) {
      const tx = b.x + b.width + between(rand, 4, 14);
      for (let k = 0; k < 3; k++) {
        const r = between(rand, 10, 18);
        circle(ctx, tx + k * 9, 392 - r * 0.9 - k * 3, r, '#4c9234');
        circle(ctx, tx + k * 9 - r * 0.3, 392 - r * 1.2 - k * 3, r * 0.55, '#6fb848');
      }
    }
  }
  // La luz del amanecer sobre las fachadas: calida, mas fuerte abajo, donde el sol asoma (solo lo ya pintado).
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  const glow = ctx.createLinearGradient(0, LAND_TOP, 0, 400);
  glow.addColorStop(0, 'rgba(255, 176, 120, 0.12)');
  glow.addColorStop(1, 'rgba(255, 190, 140, 0.36)');
  ctx.fillStyle = glow;
  ctx.fillRect(WORLD.left, LAND_TOP, WORLD.width, 400 - LAND_TOP);
  ctx.restore();
}

function backLine(ctx: Ctx, rand: () => number): void {
  const y = backY();
  const corrupt = corruptX();
  // La acera: la cara de arriba clara y el bordillo delante.
  ctx.fillStyle = '#c9c6bd';
  ctx.fillRect(WORLD.left, y - 12, WORLD.width, 9);
  ctx.fillStyle = '#9d9a92';
  ctx.fillRect(WORLD.left, y - 3, WORLD.width, 6);
  // Juntas de las losas, grietas y hierba en ellas.
  ctx.strokeStyle = 'rgba(90, 86, 78, 0.55)';
  ctx.lineWidth = 1.5;
  for (let x = WORLD.left; x < WORLD.right; x += 34) {
    ctx.beginPath();
    ctx.moveTo(x, y - 12);
    ctx.lineTo(x - 2, y - 3);
    ctx.stroke();
    if (x < corrupt && rand() > 0.45) grassClump(ctx, rand, x + between(rand, -3, 3), y - 2, between(rand, 8, 16), GREEN, 4);
  }
  // Raices que levantan el bordillo en algunos sitios.
  for (let x = WORLD.left + 60; x < corrupt - 60; x += between(rand, 180, 340)) {
    ctx.strokeStyle = '#7a5434';
    ctx.lineCap = 'round';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x - 26, y + 2);
    ctx.quadraticCurveTo(x, y - 22, x + 30, y + 2);
    ctx.stroke();
    ctx.save();
    ctx.translate(x + 2, y - 14);
    ctx.rotate(between(rand, -0.25, 0.25));
    ctx.fillStyle = '#d3d0c7';
    ctx.fillRect(-14, -5, 28, 8);
    ctx.fillStyle = '#a19e96';
    ctx.fillRect(-14, 3, 28, 4);
    ctx.restore();
  }
  // Lo corrupto: el bordillo se vuelve morado y le salen pixeles.
  ctx.fillStyle = 'rgba(70, 45, 95, 0.75)';
  ctx.fillRect(corrupt, y - 13, WORLD.right - corrupt, 17);
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = pick(rand, ['#5c4a66', 'rgba(125, 255, 192, 0.5)', '#3a2d44']);
    ctx.fillRect(corrupt + rand() * (WORLD.right - corrupt), y - 14 + rand() * 18, 4, 4);
  }
}

/** Un semaforo torcido a la izquierda: su luz ambar parpadea (`life.lights`). */
const SIGNAL = { base: [40, 560] as const, angle: -0.14, height: 240 } as const;
const AMBER = (() => {
  const [bx, by] = SIGNAL.base;
  const top = SIGNAL.height - 26;
  return { x: bx + Math.sin(SIGNAL.angle) * top, y: by - Math.cos(SIGNAL.angle) * top };
})();

function paintSignal(ctx: Ctx): void {
  const [bx, by] = SIGNAL.base;
  ctx.save();
  ctx.translate(bx, by);
  ellipse(ctx, 6, 2, 26, 7, 'rgba(20, 20, 30, 0.25)');
  ctx.rotate(SIGNAL.angle);
  ctx.fillStyle = '#4a5160';
  ctx.fillRect(-4, -SIGNAL.height + 40, 8, SIGNAL.height - 40);
  ctx.fillStyle = '#3a404d';
  ctx.fillRect(-14, -SIGNAL.height, 28, 66);
  for (const [i, color] of [
    [0, '#5a2a2a'],
    [1, '#ffcf4a'],
    [2, '#24452e'],
  ] as const) {
    circle(ctx, 0, -SIGNAL.height + 12 + i * 21, 8, '#262a33');
    circle(ctx, 0, -SIGNAL.height + 12 + i * 21, 6.2, color);
  }
  ctx.restore();
}

function left(ctx: Ctx, rand: () => number): void {
  const fromX = -9;
  const toX = SCENERY.path.fromX;
  const bottom = SCENERY.frontEdgeY;
  // La calle.
  boardRect(ctx, fromX, -0.05, toX, bottom);
  ctx.fillStyle = '#62646b';
  ctx.fill();
  for (let i = 0; i < 260; i++) {
    const x = between(rand, fromX, toX);
    const y = between(rand, 0, bottom);
    const p = P(x, y);
    const cw = cwAt(x, y);
    ellipse(ctx, p.x, p.y, cw * between(rand, 0.05, 0.16), cw * between(rand, 0.02, 0.05), pick(rand, ['rgba(255,255,255,0.05)', 'rgba(0,0,0,0.09)']));
  }
  // Paso de cebra, medio borrado.
  for (let i = 0; i < 6; i++) {
    const x = -3.3 + i * 0.4;
    boardRect(ctx, x, 1.7, x + 0.22, 2.7);
    ctx.fillStyle = `rgba(236, 232, 220, ${between(rand, 0.45, 0.8)})`;
    ctx.fill();
  }
  // Raya discontinua del carril.
  for (let y = 0.05; y < bottom; y += 0.7) {
    boardRect(ctx, -1.75, y, -1.68, Math.min(bottom, y + 0.38));
    ctx.fillStyle = 'rgba(244, 226, 150, 0.6)';
    ctx.fill();
  }
  // Grietas con hierba, raices que levantan placas de asfalto y una alcantarilla.
  for (let i = 0; i < 22; i++) {
    let x = between(rand, -5.5, toX - 0.1);
    let y = between(rand, 0.05, bottom - 0.2);
    ctx.strokeStyle = '#3c3e44';
    ctx.lineWidth = 2;
    ctx.beginPath();
    let p = P(x, y);
    ctx.moveTo(p.x, p.y);
    for (let k = 0; k < 5; k++) {
      x += between(rand, -0.25, 0.25);
      y += between(rand, -0.12, 0.2);
      p = P(x, y);
      ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
    grassClump(ctx, rand, p.x, p.y, between(rand, 9, 18), GREEN, 5);
  }
  for (const [x, y, size] of [
    [-2.6, 0.7, 1],
    [-1.25, 3.4, 1.25],
    [-4.2, 2.9, 1.1],
  ] as const) {
    const p = P(x, y);
    const cw = cwAt(x, y) * size;
    // La raiz.
    ctx.strokeStyle = '#7a5434';
    ctx.lineCap = 'round';
    ctx.lineWidth = cw * 0.09;
    ctx.beginPath();
    ctx.moveTo(p.x - cw * 0.6, p.y + cw * 0.05);
    ctx.quadraticCurveTo(p.x, p.y - cw * 0.32, p.x + cw * 0.55, p.y);
    ctx.stroke();
    // La placa de asfalto levantada, con su sombra.
    ctx.save();
    ctx.translate(p.x, p.y - cw * 0.12);
    ctx.rotate(between(rand, -0.3, 0.3));
    ctx.fillStyle = 'rgba(20, 20, 26, 0.35)';
    ctx.fillRect(-cw * 0.28, cw * 0.05, cw * 0.56, cw * 0.12);
    ctx.fillStyle = '#74767d';
    ctx.fillRect(-cw * 0.3, -cw * 0.1, cw * 0.6, cw * 0.16);
    ctx.fillStyle = '#55575d';
    ctx.fillRect(-cw * 0.3, cw * 0.06, cw * 0.6, cw * 0.05);
    ctx.restore();
    grassClump(ctx, rand, p.x - cw * 0.45, p.y + cw * 0.04, cw * 0.22, GREEN, 5);
    grassClump(ctx, rand, p.x + cw * 0.42, p.y + cw * 0.02, cw * 0.18, GREEN, 4);
  }
  const hole = P(-2.3, 4.2);
  const hw = cwAt(-2.3, 4.2);
  ellipse(ctx, hole.x, hole.y, hw * 0.32, hw * 0.13, '#4a4c52');
  ellipse(ctx, hole.x, hole.y, hw * 0.27, hw * 0.1, '#5d6066');
  ctx.strokeStyle = '#46484e';
  ctx.lineWidth = 1.5;
  for (let k = -2; k <= 2; k++) {
    ctx.beginPath();
    ctx.moveTo(hole.x - hw * 0.22, hole.y + k * hw * 0.03);
    ctx.lineTo(hole.x + hw * 0.22, hole.y + k * hw * 0.03);
    ctx.stroke();
  }
  // La acera de la franja del camino: losas de hormigon con musgo en las juntas.
  const { fromX: px0, toX: px1 } = SCENERY.path;
  boardRect(ctx, px0, -0.05, px1, bottom);
  ctx.fillStyle = '#bdb9ae';
  ctx.fill();
  for (let y = -0.05; y < bottom; y += 0.34) {
    for (let x = px0; x < px1 - 0.02; x += 0.34) {
      boardRect(ctx, x + 0.02, y + 0.02, Math.min(px1, x + 0.34) - 0.02, Math.min(bottom, y + 0.34) - 0.02);
      ctx.fillStyle = pick(rand, ['#cfcbc0', '#c4c0b4', '#d8d4ca', '#b8b4a8']);
      ctx.fill();
      ctx.strokeStyle = 'rgba(95, 140, 60, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  paintSignal(ctx);
}

const PARTS: OutsideParts = { seed: 1207, background, ground: ['#8c8e93', '#6e7076'], backLine, left };

const LIGHTS: LandscapeLight[] = [{ x: AMBER.x, y: AMBER.y, color: 0xffcf4a, glow: 0xffb020, radius: 5.5 }];

/** El amanecer de los brotes 10 a 12 (LC-02): el sol, bajo, asoma entre los edificios. La lluvia y la noche llegan despues. */
const DAWN: LandscapeSky = {
  id: 'dawn',
  stops: ['#4a74b8', '#6f9ad0', '#f3c3a6', '#ffe0b0', '#fff0d2'],
  sun: { x: 1040, y: 236, tint: 0xffe2b0, halo: 0xffc48a },
  cloudTint: 0xffe3d2,
};

export const CITY_LANDSCAPE: LandscapeDesign = {
  id: 'city',
  sky: DAWN,
  paintLand(ctx, floor, grid) {
    paintOutside(ctx, PARTS, floor, grid);
  },
  life: {
    tree: false,
    flowers: false,
    lights: LIGHTS,
    tower: null,
    grass: grassAlongBack(91, 0xd8f0c0, [
      [-300, 600],
      [40, 700],
      [-210, 790],
    ]),
  },
};
