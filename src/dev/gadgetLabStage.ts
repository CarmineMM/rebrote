/**
 * Lo que pinta la galeria de artilugios (T-064): las texturas de las propuestas ya pintadas, el reloj de la recarga y los
 * dibujos de la vitrina, del tablero, de la silueta y del virote.
 *
 * Solo con `npm run dev`, en `/proposals/artilugios.html`. Canvas 2D sin Phaser: los pintores de la ballesta, la
 * disparadora, el muro y el gusano son los del juego, y cada fotograma de la cuerda es una imagen pintada una vez, como las
 * texturas del juego. Los tiempos y los daños son una copia para enseñar (BA-01, BA-02): los de verdad van en balance.
 */
import {
  BOLT_SIZE,
  CROSSBOW_DESIGNS,
  CROSSBOW_DRAW_FRAMES,
  CROSSBOW_SIZE,
  PIERCE_FLASH_SIZE,
  paintBolt,
  paintCrossbow,
  paintPierceFlash,
  type CrossbowDesign,
} from '../game/view/crossbowArt';
import { CROSSBOW, SHOOTER as BALANCE_SHOOTER } from '../game/config/balance';
import { boltDamage } from '../game/core/gadgets';
import { SEED_SIZE, paintSeed } from '../game/view/plantArt';
import { SHOOTER } from '../game/view/shooterShape';
import { WALL_SIZE, paintWall } from '../game/view/wallArt';
import { WORM_PALETTES, WORM_SIZE, paintWormHead, paintWormSegment } from '../game/view/wormArt';

type Ctx = CanvasRenderingContext2D;

/** Pixeles de diseño por casilla, como en el juego. */
const UNITS = 160;
/** Resolucion a la que se pintan las imagenes (como el nivel grafico Ultra en una pantalla de 2x). */
const RES = 3;

/** Copia para enseñar (BA-01 y BA-02, PROVISIONAL): recarga, velocidad del virote, a cuantos atraviesa y cuanto quita. */
export const SHOW = {
  reload: CROSSBOW.fireIntervalMs / 1000,
  boltCellsPerSecond: CROSSBOW.boltSpeed,
  damage: [0, 1, 2, 3].map((order) => Math.round(boltDamage(order))),
  /** Cada cuanto dispara la disparadora de al lado y a que velocidad va su semilla. */
  seedEvery: BALANCE_SHOOTER.fireIntervalMs / 1000,
  seedCellsPerSecond: BALANCE_SHOOTER.bulletSpeed,
} as const;

/** Cuando cambia cada fotograma de la cuerda en la recarga (segundos desde el disparo) y cuando cae el virote. */
const DRAW_STEPS: ReadonlyArray<readonly [number, number]> = [
  [0, CROSSBOW_DRAW_FRAMES[0]],
  [0.4, CROSSBOW_DRAW_FRAMES[1]],
  [0.85, CROSSBOW_DRAW_FRAMES[2]],
  [1.3, CROSSBOW_DRAW_FRAMES[3]],
];
const LOAD_AT = 1.75;

/** Nombre corto y que es cada propuesta, para Carmine. */
export const PROPOSALS: Record<CrossbowDesign, { letter: string; name: string; about: string }> = {
  tripod: {
    letter: 'a',
    name: 'Trípode',
    about:
      'De madera, sobre un trípode de tres tablas atadas con cuerda y el banderín de Ada. Una manivela de latón enrolla un cordel que tira de la cuerda; el muelle del costado se estira al tensar.',
  },
  wheel: {
    letter: 'b',
    name: 'Rueda',
    about:
      'Sobre la rueda de una carretilla con sus varas, como si Ada la empujara a su sitio. Un resorte gordo detrás de la cuerda se aprieta al tensar y la empuja al soltar. Lleva un lápiz metido en la atadura.',
  },
  toolbox: {
    letter: 'c',
    name: 'Caja',
    about:
      'Montada en el asa de una caja de herramientas azul vaquero (el peto de Ada) con un martillo y una regla asomando. Encima, un cargador con tres virotes de repuesto; una palanca de madera tensa la cuerda.',
  },
};

// --- Imagenes pintadas una vez

function sprite(width: number, height: number, paint: (ctx: Ctx) => void): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width * RES);
  canvas.height = Math.ceil(height * RES);
  const ctx = canvas.getContext('2d') as Ctx;
  ctx.scale(RES, RES);
  paint(ctx);
  return canvas;
}

export interface LabArt {
  crossbow(design: CrossbowDesign, draw: number, loaded: boolean): HTMLCanvasElement;
  /** Pinta la ballesta al momento, con la cuerda en cualquier punto (para comparar con los fotogramas sueltos). */
  liveCrossbow(design: CrossbowDesign, draw: number, loaded: boolean): HTMLCanvasElement;
  shooter: HTMLCanvasElement;
  wall: HTMLCanvasElement;
  wormHead: { idle: HTMLCanvasElement; hurt: HTMLCanvasElement };
  wormSegment: HTMLCanvasElement;
  seed: HTMLCanvasElement;
  bolt: HTMLCanvasElement;
  flash: HTMLCanvasElement;
}

export function createLabArt(): LabArt {
  const frames = new Map<string, HTMLCanvasElement>();
  const key = (design: CrossbowDesign, draw: number, loaded: boolean) => `${design}:${draw}:${loaded}`;
  for (const design of CROSSBOW_DESIGNS)
    for (const draw of CROSSBOW_DRAW_FRAMES)
      for (const loaded of [false, true])
        frames.set(
          key(design, draw, loaded),
          sprite(CROSSBOW_SIZE.width, CROSSBOW_SIZE.height, (ctx) => paintCrossbow(ctx, design, { draw, loaded })),
        );
  const live = document.createElement('canvas');
  live.width = CROSSBOW_SIZE.width * RES;
  live.height = CROSSBOW_SIZE.height * RES;
  const palette = WORM_PALETTES.worm;
  const { head, segment } = WORM_SIZE;
  return {
    crossbow: (design, draw, loaded) => frames.get(key(design, draw, loaded)) ?? frames.get(key(design, 1, loaded))!,
    liveCrossbow(design, draw, loaded) {
      const ctx = live.getContext('2d') as Ctx;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, live.width, live.height);
      ctx.scale(RES, RES);
      paintCrossbow(ctx, design, { draw, loaded });
      return live;
    },
    shooter: sprite(SHOOTER.size.width, SHOOTER.size.height, (ctx) => SHOOTER.paint(ctx, 1, 'normal')),
    wall: sprite(WALL_SIZE.width, WALL_SIZE.height, (ctx) => paintWall(ctx, 0)),
    wormHead: {
      idle: sprite(head.width, head.height, (ctx) => paintWormHead(ctx, 'idle', palette)),
      hurt: sprite(head.width, head.height, (ctx) => paintWormHead(ctx, 'hurt', palette)),
    },
    wormSegment: sprite(segment.size, segment.size, (ctx) => paintWormSegment(ctx, segment.size, palette)),
    seed: sprite(SEED_SIZE.width, SEED_SIZE.height, (ctx) => paintSeed(ctx, SEED_SIZE.width, SEED_SIZE.height)),
    bolt: sprite(BOLT_SIZE.width, BOLT_SIZE.height, (ctx) => paintBolt(ctx, BOLT_SIZE.width, BOLT_SIZE.height)),
    flash: sprite(PIERCE_FLASH_SIZE.width, PIERCE_FLASH_SIZE.height, (ctx) =>
      paintPierceFlash(ctx, PIERCE_FLASH_SIZE.width, PIERCE_FLASH_SIZE.height),
    ),
  };
}

// --- Reloj de la recarga

export interface CrossbowMoment {
  draw: number;
  loaded: boolean;
  /** Retroceso al disparar (0 a 1) y el "clic" de cada fotograma nuevo (0 a 1), para dar vida a los saltos. */
  kick: number;
  click: number;
}

/** Como esta la ballesta `since` segundos despues de disparar. Con `smooth`, la cuerda se tensa sin saltos. */
export function crossbowMoment(since: number, smooth: boolean): CrossbowMoment {
  const kick = since < 0.2 ? Math.sin((since / 0.2) * Math.PI) * (1 - since / 0.2) : 0;
  let draw = 0;
  let changedAt = 0;
  if (smooth) {
    const u = Math.min(1, Math.max(0, (since - DRAW_STEPS[1][0]) / (DRAW_STEPS[3][0] - DRAW_STEPS[1][0] + 0.2)));
    draw = u * u * (3 - 2 * u);
  } else {
    for (const [at, value] of DRAW_STEPS) {
      if (since >= at) {
        draw = value;
        changedAt = at;
      }
    }
  }
  const loaded = since >= LOAD_AT;
  if (loaded) changedAt = LOAD_AT;
  const click = changedAt > 0 ? Math.exp(-(since - changedAt) / 0.05) : 0;
  return { draw, loaded, kick, click };
}

/** Tiempo desde el ultimo disparo de la ballesta. Dispara en cuanto puede: cada `SHOW.reload`. */
export function sinceShot(t: number): number {
  return ((t % SHOW.reload) + SHOW.reload) % SHOW.reload;
}

// --- Piezas en pantalla

/** Pinta una imagen de diseño con sus pies (`footX`, `footY`) en (`x`, `y`) a `scale` pixeles por unidad. */
function drawAtFoot(ctx: Ctx, image: CanvasImageSource, size: { width: number; height: number; footX: number; footY: number }, x: number, y: number, scale: number, squash = 1): void {
  const w = size.width * scale;
  const h = size.height * scale * squash;
  ctx.drawImage(image, x - size.footX * scale, y - size.footY * scale * squash, w, h);
}

export function groundShadow(ctx: Ctx, x: number, y: number, rx: number): void {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, rx * 0.22, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20, 60, 10, 0.22)';
  ctx.fill();
}

/** Ballesta en (`x`, `y`) (sus pies) a `scale` pixeles por unidad, `since` segundos despues de disparar. */
export function drawCrossbow(ctx: Ctx, art: LabArt, design: CrossbowDesign, x: number, y: number, scale: number, since: number, smooth: boolean): void {
  const m = crossbowMoment(since, smooth);
  const image = smooth ? art.liveCrossbow(design, m.draw, m.loaded) : art.crossbow(design, m.draw, m.loaded);
  groundShadow(ctx, x, y, 62 * scale);
  // Retroceso hacia atras y un aplaston de nada con cada clic de la manivela.
  drawAtFoot(ctx, image, CROSSBOW_SIZE, x - m.kick * 7 * scale, y, scale, 1 - m.click * 0.035 + m.kick * 0.02);
}

/** Donde sale el virote: la boca de la ballesta con los pies en (`x`, `y`). */
function muzzleAt(x: number, y: number, scale: number) {
  return { x: x + (CROSSBOW_SIZE.muzzleX - CROSSBOW_SIZE.footX) * scale, y: y - (CROSSBOW_SIZE.footY - CROSSBOW_SIZE.muzzleY) * scale };
}

/** Virote con la punta en (`tipX`, `y`). */
function drawBolt(ctx: Ctx, art: LabArt, tipX: number, y: number, scale: number, alpha = 1): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(art.bolt, tipX - BOLT_SIZE.tipX * scale, y - BOLT_SIZE.cy * scale, BOLT_SIZE.width * scale, BOLT_SIZE.height * scale);
  ctx.restore();
}

/** Destello `age` segundos despues de atravesar, centrado en (`x`, `y`). */
function drawFlash(ctx: Ctx, art: LabArt, x: number, y: number, size: number, age: number): void {
  if (age < 0 || age > 0.3) return;
  const grow = Math.min(1, age / 0.06);
  const fade = age < 0.1 ? 1 : 1 - (age - 0.1) / 0.2;
  const s = size * (0.5 + 0.6 * grow);
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(x, y);
  ctx.rotate(age * 3);
  ctx.drawImage(art.flash, -s / 2, -s / 2, s, s);
  ctx.restore();
}

/** Numero de daño que sube y se va. */
export function drawDamage(ctx: Ctx, value: number, x: number, y: number, cell: number, age: number, big: boolean): void {
  if (age < 0 || age > 0.9) return;
  const rise = Math.min(1, age / 0.9);
  const pop = age < 0.08 ? 0.6 + (age / 0.08) * 0.5 : age < 0.16 ? 1.1 - ((age - 0.08) / 0.08) * 0.1 : 1;
  ctx.save();
  ctx.globalAlpha = age > 0.6 ? 1 - (age - 0.6) / 0.3 : 1;
  ctx.font = `900 ${Math.round(cell * (big ? 0.26 : 0.19) * pop)}px ui-rounded, Nunito, system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(2, cell * 0.04);
  ctx.strokeStyle = '#4a2a10';
  const ty = y - rise * cell * 0.45;
  ctx.strokeText(String(value), x, ty);
  ctx.fillStyle = big ? '#fff0b0' : '#ffffff';
  ctx.fillText(String(value), x, ty);
  ctx.restore();
}

/** Pose del gusano (como `WORM_LOOK` en `wormView.ts`): anillos de la cola a la cabeza y la cabeza, en unidades. */
const WORM_POSE = {
  segments: [
    { x: 62, y: -15, scale: 0.6 },
    { x: 41, y: -20, scale: 0.75 },
    { x: 16, y: -25, scale: 0.88 },
    { x: -12, y: -34, scale: 1 },
  ],
  head: { x: -38, y: -72 },
  /** Por delante de los pies, donde le da lo que viene de la izquierda (su cara). */
  front: -62,
} as const;

export function drawWorm(ctx: Ctx, art: LabArt, x: number, y: number, scale: number, t: number, hurtAge: number): void {
  const knock = hurtAge >= 0 && hurtAge < 0.25 ? Math.sin((hurtAge / 0.25) * Math.PI) * 6 * scale : 0;
  const bx = x + knock;
  groundShadow(ctx, bx + 10 * scale, y, 52 * scale);
  const seg = WORM_SIZE.segment.size;
  WORM_POSE.segments.forEach((s, i) => {
    const bob = Math.sin(t * 4 + i * 0.9) * 2 * scale;
    const size = seg * s.scale * scale;
    ctx.drawImage(art.wormSegment, bx + s.x * scale - size / 2, y + s.y * scale - size / 2 + bob, size, size);
  });
  const { head } = WORM_SIZE;
  const image = hurtAge >= 0 && hurtAge < 0.35 ? art.wormHead.hurt : art.wormHead.idle;
  const bob = Math.sin(t * 4 + 3.6) * 2.4 * scale;
  ctx.drawImage(
    image,
    bx + WORM_POSE.head.x * scale - head.cx * scale,
    y + WORM_POSE.head.y * scale - head.cy * scale + bob,
    head.width * scale,
    head.height * scale,
  );
}

// --- Vitrina: la ballesta grande, disparando hacia fuera

export function drawShowcase(ctx: Ctx, art: LabArt, design: CrossbowDesign, width: number, height: number, t: number, smooth: boolean): void {
  const g = ctx.createRadialGradient(width * 0.35, height * 0.75, 10, width * 0.4, height * 0.8, width * 0.9);
  g.addColorStop(0, '#8fd86a');
  g.addColorStop(1, '#5fae44');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);
  const scale = Math.min((height - 24) / CROSSBOW_SIZE.height, (width * 0.62) / CROSSBOW_SIZE.width);
  const foot = { x: 18 + CROSSBOW_SIZE.footX * scale, y: height - 12 };
  const since = sinceShot(t);
  drawCrossbow(ctx, art, design, foot.x, foot.y, scale, since, smooth);
  const muzzle = muzzleAt(foot.x, foot.y, scale);
  const speed = SHOW.boltCellsPerSecond * UNITS * scale;
  const tip = muzzle.x + since * speed;
  if (tip < width + BOLT_SIZE.width * scale) drawBolt(ctx, art, tip, muzzle.y, scale);
}

/** Los fotogramas de la cuerda uno al lado del otro, quietos: lo que de verdad va a haber en el juego. */
export function drawFrameStrip(ctx: Ctx, art: LabArt, design: CrossbowDesign, width: number, height: number): string[] {
  const poses: Array<readonly [number, boolean]> = [...CROSSBOW_DRAW_FRAMES.map((draw) => [draw, false] as const), [1, true]];
  const cellW = width / poses.length;
  const scale = Math.min((height - 6) / CROSSBOW_SIZE.height, (cellW - 6) / CROSSBOW_SIZE.width);
  poses.forEach(([draw, loaded], i) => {
    ctx.fillStyle = i % 2 === 0 ? '#7fce5d' : '#70c051';
    ctx.fillRect(i * cellW, 0, cellW, height);
    const x = i * cellW + cellW / 2;
    drawAtFoot(ctx, art.crossbow(design, draw, loaded), CROSSBOW_SIZE, x, height - 3, scale);
  });
  return poses.map(([draw, loaded]) => (loaded ? 'cargada' : draw === 0 ? 'suelta' : draw === 1 ? 'tensa' : `${Math.round(draw * 100)} %`));
}

// --- Tablero: un carril por propuesta, con la disparadora, la ballesta, el muro y una fila de cinco gusanos

/** Donde apoyan las plantas y los enemigos en su carril (como `PLANT_LOOK.footY` y `WORM_LOOK.footY`). */
const FOOT = { plant: 0.62, worm: 0.64 } as const;
/** Alto de un carril en anchos de casilla: el del medio del cesped a 1600 x 900 (92 px de alto por 120 de ancho). */
export const LANE_PER_CELL = 0.77;
/** Columnas (centro) de cada cosa y de los cinco gusanos en fila: al quinto no le llega (BA-01). */
const COLS = { shooter: 0.5, crossbow: 1.5, wall: 2.5, worms: [4.3, 5.1, 5.9, 6.7, 7.5] } as const;
export const BOARD_COLUMNS = 9;

export interface BoardMetrics {
  cell: number;
  left: number;
  top: number;
}

export function boardSize(cell: number, lanes: number) {
  const top = cell * 0.62;
  return { width: Math.ceil(cell * (BOARD_COLUMNS + 0.5)), height: Math.ceil(top + lanes * cell * LANE_PER_CELL + cell * 0.12), top };
}

function drawLawn(ctx: Ctx, m: BoardMetrics, lanes: number, width: number, height: number): void {
  ctx.fillStyle = '#4f8f3a';
  ctx.fillRect(0, 0, width, height);
  const laneH = m.cell * LANE_PER_CELL;
  for (let lane = 0; lane < lanes; lane++)
    for (let col = 0; col < BOARD_COLUMNS; col++) {
      ctx.fillStyle = (lane + col) % 2 === 0 ? '#7fce5d' : '#70c051';
      ctx.fillRect(m.left + col * m.cell, m.top + lane * laneH, m.cell + 0.5, laneH + 0.5);
    }
}

/** Un carril con la propuesta `design`, a `t` segundos. */
function drawLane(ctx: Ctx, art: LabArt, design: CrossbowDesign, lane: number, m: BoardMetrics, t: number, smooth: boolean, label: boolean): void {
  const { cell } = m;
  const scale = cell / UNITS;
  const laneH = cell * LANE_PER_CELL;
  const laneTop = m.top + lane * laneH;
  const colX = (col: number) => m.left + col * cell;
  const plantY = laneTop + laneH * FOOT.plant;
  const wormY = laneTop + laneH * FOOT.worm;
  const since = sinceShot(t);
  // Ballesta y virote.
  const crossbow = { x: colX(COLS.crossbow), y: plantY };
  const muzzle = muzzleAt(crossbow.x, crossbow.y, scale);
  const speed = SHOW.boltCellsPerSecond * cell;
  const hits = COLS.worms.slice(0, SHOW.damage.length).map((col) => (colX(col) + WORM_POSE.front * scale - muzzle.x) / speed);
  const hurtAge = (i: number) => {
    const boltAge = i < hits.length ? since - hits[i] : -1;
    const seedAge = i === 0 ? seedSince(t) - (colX(COLS.worms[0]) + WORM_POSE.front * scale - seedMuzzle(colX(COLS.shooter), plantY, scale).x) / (SHOW.seedCellsPerSecond * cell) : -1;
    // Lo ultimo que le dio: la edad mas pequeña que no sea negativa.
    const ages = [boltAge, seedAge].filter((a) => a >= 0);
    return ages.length ? Math.min(...ages) : -1;
  };

  ctx.save();
  // Disparadora y su semilla, para comparar tamaño y proyectil.
  groundShadow(ctx, colX(COLS.shooter), plantY, 58 * scale);
  drawAtFoot(ctx, art.shooter, SHOOTER.size, colX(COLS.shooter), plantY, scale);
  drawCrossbow(ctx, art, design, crossbow.x, crossbow.y, scale, since, smooth);
  const wallScale = (cell * 1.05) / WALL_SIZE.width;
  groundShadow(ctx, colX(COLS.wall), plantY, 66 * scale);
  drawAtFoot(ctx, art.wall, WALL_SIZE, colX(COLS.wall), plantY, wallScale);
  COLS.worms.forEach((col, i) => drawWorm(ctx, art, colX(col), wormY, scale, t + i * 0.7, hurtAge(i)));

  drawSeed(ctx, art, colX(COLS.shooter), plantY, colX(COLS.worms[0]) + WORM_POSE.front * scale, scale, cell, t);

  const last = hits[hits.length - 1];
  const tip = muzzle.x + since * speed;
  if (since < last + 0.1) drawBolt(ctx, art, tip, muzzle.y, scale, since <= last ? 1 : 1 - (since - last) / 0.1);
  hits.forEach((at, i) => {
    const x = colX(COLS.worms[i]) + WORM_POSE.front * scale;
    drawFlash(ctx, art, x + 6 * scale, muzzle.y, cell * (i === 0 ? 0.62 : 0.48), since - at);
    drawDamage(ctx, SHOW.damage[i], colX(COLS.worms[i]) - 20 * scale, wormY - 118 * scale, cell, since - at, i === 0);
  });
  if (label) {
    const p = PROPOSALS[design];
    ctx.font = `800 ${Math.max(11, Math.round(cell * 0.13))}px ui-rounded, Nunito, system-ui, sans-serif`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const text = `${p.letter}) ${p.name}`;
    const w = ctx.measureText(text).width + cell * 0.16;
    const x = colX(BOARD_COLUMNS) - cell * 0.06;
    const y = laneTop + laneH * 0.2;
    ctx.fillStyle = 'rgba(29, 43, 31, 0.78)';
    ctx.beginPath();
    ctx.roundRect(x - w, y - cell * 0.1, w, cell * 0.2, cell * 0.1);
    ctx.fill();
    ctx.fillStyle = '#f4ffe9';
    ctx.fillText(text, x - cell * 0.08, y + 1);
  }
  ctx.restore();
}

function seedMuzzle(x: number, y: number, scale: number) {
  const barrel = SHOOTER.barrels[1][0];
  return { x: x + (barrel.mouthX + 2 - SHOOTER.size.footX) * scale, y: y - (SHOOTER.size.footY - barrel.y) * scale };
}

/** La disparadora dispara medio segundo despues que la ballesta, para que no coincidan. */
function seedSince(t: number): number {
  const u = t - 0.5;
  return ((u % SHOW.seedEvery) + SHOW.seedEvery) % SHOW.seedEvery;
}

function drawSeed(ctx: Ctx, art: LabArt, x: number, y: number, hitX: number, scale: number, cell: number, t: number): void {
  const muzzle = seedMuzzle(x, y, scale);
  const since = seedSince(t);
  const cx = muzzle.x + since * SHOW.seedCellsPerSecond * cell;
  if (cx > hitX) return;
  ctx.drawImage(art.seed, cx - SEED_SIZE.cx * scale, muzzle.y - (SEED_SIZE.height / 2) * scale, SEED_SIZE.width * scale, SEED_SIZE.height * scale);
}

export function drawBoard(ctx: Ctx, art: LabArt, cell: number, width: number, height: number, t: number, smooth: boolean, label = true): void {
  const size = boardSize(cell, CROSSBOW_DESIGNS.length);
  const m = { cell, left: cell * 0.25, top: size.top };
  drawLawn(ctx, m, CROSSBOW_DESIGNS.length, width, height);
  CROSSBOW_DESIGNS.forEach((design, lane) => drawLane(ctx, art, design, lane, m, t, smooth, label));
}

// --- Silueta: la disparadora, el muro y las tres propuestas en pequeño, a color y en sombra

export const SILHOUETTE_CELLS = [48, 32, 24] as const;

export function drawSilhouettes(ctx: Ctx, art: LabArt, width: number, height: number): void {
  ctx.fillStyle = '#e9f7d8';
  ctx.fillRect(0, 0, width, height);
  const pieces: Array<{ image: HTMLCanvasElement; size: { width: number; height: number; footX: number; footY: number }; widthCells: number }> = [
    { image: art.shooter, size: SHOOTER.size, widthCells: 1 },
    { image: art.wall, size: WALL_SIZE, widthCells: 1.05 },
    ...CROSSBOW_DESIGNS.map((design) => ({ image: art.crossbow(design, 1, true), size: CROSSBOW_SIZE, widthCells: CROSSBOW_SIZE.width / UNITS })),
  ];
  const rowH = height / SILHOUETTE_CELLS.length;
  const colW = width / (pieces.length * 2 + 1);
  SILHOUETTE_CELLS.forEach((cell, row) => {
    const y = (row + 1) * rowH - rowH * 0.18;
    pieces.forEach((piece, i) => {
      const scale = (cell * piece.widthCells) / piece.size.width;
      // A color sobre cesped y, a la derecha, en sombra.
      const x = colW * (i + 1);
      ctx.fillStyle = '#7fce5d';
      ctx.fillRect(x - colW * 0.48, y - rowH * 0.74, colW * 0.96, rowH * 0.86);
      drawAtFoot(ctx, piece.image, piece.size, x, y, scale);
      const sx = colW * (pieces.length + 1 + i);
      drawAtFoot(ctx, silhouette(piece.image), piece.size, sx, y, scale);
    });
  });
}

const silhouettes = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();

function silhouette(image: HTMLCanvasElement): HTMLCanvasElement {
  const cached = silhouettes.get(image);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const ctx = canvas.getContext('2d') as Ctx;
  ctx.drawImage(image, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = '#1d2b1f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  silhouettes.set(image, canvas);
  return canvas;
}

// --- Proyectiles: la semilla y el virote, grandes y a escala de tablero, y el destello

export function drawProjectiles(ctx: Ctx, art: LabArt, width: number, height: number, t: number): void {
  ctx.fillStyle = '#7fce5d';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#70c051';
  ctx.fillRect(0, height / 2, width, height / 2);
  // Grandes (x2) arriba; a escala de tablero (120 px por casilla) abajo.
  for (const [row, scale] of [
    [0, 2],
    [1, 0.75],
  ] as const) {
    const y = height * (row === 0 ? 0.25 : 0.75);
    let x = 16;
    ctx.drawImage(art.seed, x, y - (SEED_SIZE.height / 2) * scale, SEED_SIZE.width * scale, SEED_SIZE.height * scale);
    x += SEED_SIZE.width * scale + 30;
    ctx.drawImage(art.bolt, x, y - BOLT_SIZE.cy * scale, BOLT_SIZE.width * scale, BOLT_SIZE.height * scale);
    x += BOLT_SIZE.width * scale + 40;
    const age = (t % 0.9) * 0.4;
    drawFlash(ctx, art, x + PIERCE_FLASH_SIZE.width * scale * 0.35, y, PIERCE_FLASH_SIZE.width * scale * 0.7, age);
  }
}
