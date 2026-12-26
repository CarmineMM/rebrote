/**
 * Arte de los planos abiertos del encargo (T-115): el negro del rotulo (1) y lo alto de la tercera torre, con Moira de
 * espaldas y su mechon que se apaga (2) y sus dos guardias en silueta (3). Al otro lado del ventanal, el cementerio de
 * maquinas. Canvas 2D sin Phaser, en coordenadas del diseno. Los primeros planos, en `errandCloseArt.ts`.
 */
import { fallenMast, junk } from '../landscapes/scrapyard';
import { AI_COLORS } from './aiArt';
import { type ArtEnv, type CinematicArt, sec } from './art';
import { paintEyeWall } from './emptyTowerKit';
import { paintGuard, SNUFFER_GUARD, TRIDENT_GUARD } from './errandGuards';
import { type Ctx, type Pt, clamp, glow, lerp, polylinePart, seeded, vertical } from './geometry';
import { live, painted } from './herArt';
import { MOIRA, paintMoira } from './moiraArt';
import { moiraLocks, paintLock, paintRoots, type MoiraLocks } from './moiraHair';
import { pts, sampleCurve, softSpot } from './moiraKit';
import { FULL_BOX, ease } from './shots';

// --- Plano 1: el rotulo -----------------------------------------------------------------------------------------------

function paintBlack(ctx: Ctx): void {
  ctx.fillStyle = '#030306';
  ctx.fillRect(FULL_BOX.x, FULL_BOX.y, FULL_BOX.w, FULL_BOX.h);
}

/** La trama de puntos de un tebeo, que se pierde hacia los bordes: negro, pero no vacio. */
function paintDots(ctx: Ctx): void {
  const step = 26;
  ctx.fillStyle = '#6a6f9a';
  for (let row = 0, y = -60; y < 960; y += step * 0.86, row++) {
    for (let x = (row % 2) * (step / 2) - 160; x < 1760; x += step) {
      const far = Math.hypot((x - 800) / 900, (y - 400) / 520);
      const size = clamp(1 - far) * 5.4;
      if (size < 0.5) continue;
      ctx.globalAlpha = 0.24 * clamp(1.1 - far);
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

/** Los bordes a oscuras, para que se mire al centro. */
function paintEdge(ctx: Ctx): void {
  const { x, y, w, h } = FULL_BOX;
  const shade = ctx.createRadialGradient(800, 380, 420, 800, 420, 1180);
  shade.addColorStop(0, 'rgba(3, 3, 7, 0)');
  shade.addColorStop(0.55, 'rgba(3, 3, 7, 0.35)');
  shade.addColorStop(1, 'rgba(3, 3, 7, 0.92)');
  ctx.fillStyle = shade;
  ctx.fillRect(x, y, w, h);
}

// --- La tercera torre -------------------------------------------------------------------------------------------------

/** El ventanal, el ojo de siempre, y el suelo donde pisa Moira. */
const VIEW = { x: 800, y: 330, rx: 700, ry: 268, floor: 566 } as const;

/** Donde esta Moira: los pies y su escala. */
export const MOIRA_SPOT = { x: 800, y: 612, scale: 0.72 } as const;

/** El plano 2 es el mismo sitio visto de cerca: lo que crece y el punto que se queda quieto. */
const CLOSER = { scale: 1.36, x: 800, y: 340 } as const;

/** Un pintor del plano abierto, visto de cerca. */
const closer =
  <T extends unknown[]>(paint: (ctx: Ctx, ...rest: T) => void) =>
  (ctx: Ctx, ...rest: T): void => {
    ctx.save();
    ctx.translate(CLOSER.x, CLOSER.y);
    ctx.scale(CLOSER.scale, CLOSER.scale);
    ctx.translate(-CLOSER.x, -CLOSER.y);
    paint(ctx, ...rest);
    ctx.restore();
  };

/** Las antenas caidas del cementerio, con su luz roja en la punta. */
const MASTS = [
  { from: [250, 470], to: [560, 372], width: 22 },
  { from: [1330, 486], to: [1050, 402], width: 18 },
] as const;

/** Las crestas de chatarra, de lejos a cerca: donde empiezan, lo que ondulan, su color y lo grandes que son las piezas. */
const RIDGES = [
  { y: 404, wave: 24, body: '#5b3a44', dark: '#4a2f3b', size: 13, step: 15 },
  { y: 452, wave: 20, body: '#38263a', dark: '#2a1c2e', size: 21, step: 21 },
  { y: 502, wave: 14, body: '#1d1526', dark: '#130d1b', size: 34, step: 31 },
] as const;

/** Al otro lado del ventanal: la noche con el resplandor de los hornos y montanas de maquinas muertas hasta el horizonte. */
function paintYard(ctx: Ctx, env: ArtEnv): void {
  const { x, y, w, h } = FULL_BOX;
  ctx.fillStyle = vertical(ctx, y, 560, ['#07060f', '#120d1f', '#33192c', '#7c3a36', '#c9693f']);
  ctx.fillRect(x, y, w, h);
  if (env.look.glows) {
    softSpot(ctx, 800, 430, 760, 190, '255, 158, 92', 0.5);
    softSpot(ctx, 800, 400, 330, 210, '255, 196, 138', 0.42);
  }
  // Humo de las fabricas, en jirones.
  for (const [cx, cy, rx, ry, a] of [
    [430, 246, 300, 26, 0.5],
    [1130, 206, 330, 30, 0.5],
    [760, 160, 380, 22, 0.4],
    [980, 300, 220, 14, 0.35],
  ] as const) softSpot(ctx, cx, cy, rx, ry, '20, 12, 26', a);
  const random = seeded(1150);
  for (const [i, ridge] of RIDGES.entries()) {
    const top = (px: number) => ridge.y + Math.sin(px * 0.0052 + i * 2.1) * ridge.wave + Math.sin(px * 0.017 + i) * ridge.wave * 0.4;
    ctx.fillStyle = ridge.body;
    ctx.beginPath();
    ctx.moveTo(60, 720);
    for (let px = 60; px <= 1540; px += 12) ctx.lineTo(px, top(px));
    ctx.lineTo(1540, 720);
    ctx.closePath();
    ctx.fill();
    for (let px = 60; px < 1540; px += ridge.step * (0.7 + random() * 0.6)) junk(ctx, random, px, top(px) + 4, ridge.size * (0.7 + random() * 0.6), ridge.body, ridge.dark, false);
    if (i === 0) for (const mast of MASTS) fallenMast(ctx, mast.from, mast.to, mast.width, '#2f2032');
  }
}

/** Las luces rojas de las antenas: laten despacio, cada una a su ritmo. */
function drawBeacons(ctx: Ctx, t: number, env: ArtEnv): void {
  MASTS.forEach(({ to }, i) => {
    const on = env.look.still ? 0.8 : clamp(0.5 + 0.9 * Math.sin(sec(t) * 2.1 + i * 2.4));
    if (env.look.glows) glow(ctx, to[0], to[1], 34, 'rgba(255, 74, 66, 0.8)', on);
    ctx.globalAlpha *= 0.35 + 0.65 * on;
    ctx.fillStyle = '#ff7a6c';
    ctx.beginPath();
    ctx.arc(to[0], to[1], 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha /= 0.35 + 0.65 * on;
  });
}

/** Por donde se va cada mechon por el suelo, hacia su torre: a la izquierda, hacia nosotros y a la derecha. */
const STREAMS: readonly (readonly Pt[])[] = [
  pts([752, 616], [690, 632], [560, 640], [380, 672], [150, 738], [-120, 842], [-420, 980]),
  pts([800, 620], [806, 652], [792, 710], [812, 800], [786, 920], [806, 1120]),
  pts([848, 616], [910, 632], [1040, 640], [1220, 672], [1450, 738], [1720, 842], [2020, 980]),
];
const STREAM_CABLES = 9;

/** Un mechon por el suelo: un haz de cables que se ensancha hacia nosotros. Encendido, con su luz; apagado, gris. */
function paintStream(ctx: Ctx, index: number, alive: number, glows: boolean): void {
  const line = sampleCurve(STREAMS[index], 8);
  const random = seeded(31 + index);
  const spread = (p: Pt) => lerp(5, 34, clamp((p.y - 612) / 330));
  if (glows && alive > 0) {
    for (let i = 4; i < line.length; i += 5) softSpot(ctx, line[i].x, line[i].y, 40 + spread(line[i]) * 2.4, 12 + spread(line[i]) * 0.9, '125, 255, 192', 0.13 * alive);
  }
  for (let c = 0; c < STREAM_CABLES; c++) {
    const u = (c / (STREAM_CABLES - 1)) * 2 - 1;
    const phase = random() * 6;
    const path = line.map((p, i) => {
      const off = (u + Math.sin(i * 0.32 + phase) * 0.3) * spread(p);
      // El que viene hacia nosotros se abre a lo ancho; los otros dos, en vertical.
      return index === 1 ? { x: p.x + off, y: p.y } : { x: p.x, y: p.y + off * 0.62 };
    });
    const width = 2.2 + random() * 1.6;
    const lit = alive * [0.35, 0.9, 0.25, 0.6, 1, 0.3, 0.75, 0.2, 0.5][c];
    for (const [color, w, a] of [
      [alive > 0 ? AI_COLORS.cable : '#1f232a', width * 1.8, 1],
      [alive > 0 ? AI_COLORS.cableShine : '#434a55', width * 0.6, 0.7],
      [AI_COLORS.light, width * 0.9, lit * 0.8],
      [AI_COLORS.lightCore, width * 0.36, lit * lit],
    ] as const) {
      if (a <= 0) continue;
      ctx.globalAlpha = a;
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.beginPath();
      path.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

/** La sala: la pared del ventanal, el suelo pulido con el resplandor de los hornos y los haces de los mechones. */
function paintHall(ctx: Ctx, env: ArtEnv): void {
  const { x, w } = FULL_BOX;
  paintEyeWall(ctx, VIEW.x, VIEW.y, VIEW.rx, VIEW.ry);
  ctx.fillStyle = vertical(ctx, VIEW.floor, 1110, ['#3a2438', '#1c1428', '#0a0713']);
  ctx.fillRect(x, VIEW.floor, w, 1110 - VIEW.floor);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(210, 130, 110, 0.13)';
  for (let i = -9; i <= 9; i++) {
    ctx.beginPath();
    ctx.moveTo(800 + i * 88, VIEW.floor);
    ctx.lineTo(800 + i * 340, 1110);
    ctx.stroke();
  }
  for (const y of [594, 638, 712, 836]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.stroke();
  }
  softSpot(ctx, 800, 640, 720, 96, '255, 150, 96', 0.26);
  // La sombra de Moira, larga, hacia nosotros.
  ctx.beginPath();
  ctx.moveTo(752, 612);
  ctx.lineTo(848, 612);
  ctx.lineTo(930, 1110);
  ctx.lineTo(670, 1110);
  ctx.closePath();
  ctx.fillStyle = vertical(ctx, 612, 1110, ['rgba(5, 4, 11, 0.85)', 'rgba(5, 4, 11, 0.1)']);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 190, 150, 0.35)';
  ctx.fillRect(x, VIEW.floor - 2, w, 3);
  STREAMS.forEach((_, i) => paintStream(ctx, i, i === 0 ? 0 : 1, env.look.glows));
}

/** Los mechones con la primera torre caida: el primero, apagado para siempre (`04-historia.md`). */
export const LOCKS_NOW: MoiraLocks = [0, 1, 1];

function atMoira(ctx: Ctx, paint: () => void): void {
  ctx.save();
  ctx.translate(MOIRA_SPOT.x, MOIRA_SPOT.y);
  ctx.scale(MOIRA_SPOT.scale, MOIRA_SPOT.scale);
  paint();
  ctx.restore();
}

const paintMoiraBack = (ctx: Ctx, env: ArtEnv): void => atMoira(ctx, () => paintMoira(ctx, MOIRA, 'back', { rim: true, glows: env.look.glows }, { locks: LOCKS_NOW, eyes: [0, 0] }));

/** Cuando se apaga el mechon del plano 2, en ms, y lo que tarda. */
export const THREAD_DIES = { at: 1500, ms: 1250 } as const;

/** El mechon que se apaga, todavia encendido: va encima de Moira y se desvanece. */
function paintLockLit(ctx: Ctx, env: ArtEnv): void {
  paintStream(ctx, 0, 1, env.look.glows);
  atMoira(ctx, () => {
    const lock = moiraLocks(MOIRA.hair, 'back')[0];
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    paintRoots(ctx, lock, 1);
    paintLock(ctx, MOIRA.hair, lock, 1, { rim: true, glows: env.look.glows });
  });
}

/** Lo ultimo de su luz: una chispa que baja por el mechon y se va por el suelo hacia la torre que ya no esta. */
function drawLockSpark(ctx: Ctx, t: number, env: ArtEnv): void {
  if (env.look.still) return;
  const p = (t - THREAD_DIES.at - 260) / (THREAD_DIES.ms + 500);
  if (p <= 0 || p >= 1) return;
  const { center } = moiraLocks(MOIRA.hair, 'back')[0];
  const { x, y, scale } = MOIRA_SPOT;
  const path = [...center.map((q) => ({ x: x + q.x * scale, y: y + q.y * scale })), ...STREAMS[0].slice(1, 5)];
  const at = polylinePart(path, ease('in', p)).at(-1);
  if (!at) return;
  const left = 1 - p * p;
  if (env.look.glows) glow(ctx, at.x, at.y, 46, 'rgba(125, 255, 192, 0.75)', left);
  ctx.globalAlpha *= left;
  ctx.fillStyle = AI_COLORS.lightCore;
  ctx.beginPath();
  ctx.ellipse(at.x, at.y, 3.4, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha /= left;
}

/** Ceniza de los hornos, que cae despacio. */
function drawDust(ctx: Ctx, t: number, env: ArtEnv): void {
  const random = seeded(815);
  const count = Math.round(40 * env.look.particles);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const phase = random() * 10;
    const speed = 9 + random() * 15;
    const x = 120 + random() * 1360 + Math.sin(sec(t) * 0.5 + phase) * 22;
    const y = ((random() * 760 + sec(t) * speed) % 760) - 20;
    ctx.globalAlpha = 0.12 + 0.34 * Math.sin(sec(t) * 0.8 + phase) ** 2;
    ctx.fillStyle = i % 3 === 0 ? '#ffb98a' : '#d9c3c8';
    ctx.beginPath();
    ctx.arc(x, y, 1.1 + random() * 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// --- Plano 3: los guardias --------------------------------------------------------------------------------------------

/** Donde pisa cada guardia y a que escala: mas cerca de nosotros que ella. */
export const GUARD_SPOTS = { snuffer: { x: 352, y: 842, scale: 0.94 }, trident: { x: 1238, y: 842, scale: 0.98 } } as const;

/** Los dos faroles de la sala: el del guardia de la pertiga, recien apagado; el otro sigue encendido. */
const LAMPS = { off: { x: 372, y: 148 }, on: { x: 1216, y: 148 } } as const;

function paintHangingLamp(ctx: Ctx, x: number, y: number, on: boolean, glows: boolean): void {
  if (on && glows) {
    glow(ctx, x, y, 210, 'rgba(255, 190, 120, 0.4)');
    glow(ctx, x, y, 70, 'rgba(255, 220, 160, 0.75)');
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#0a0812';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, -420);
  ctx.lineTo(0, -58);
  ctx.stroke();
  // El cristal, el tejadillo y la base.
  ctx.fillStyle = on ? vertical(ctx, -40, 40, ['#ffe6ae', '#ffbf6e', '#d97b3a']) : vertical(ctx, -40, 40, ['#241d33', '#171223', '#100c19']);
  ctx.beginPath();
  ctx.moveTo(-27, -36);
  ctx.lineTo(27, -36);
  ctx.lineTo(19, 38);
  ctx.lineTo(-19, 38);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0a0812';
  ctx.beginPath();
  ctx.moveTo(-36, -34);
  ctx.lineTo(0, -62);
  ctx.lineTo(36, -34);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-23, 36, 46, 9);
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-27, -36);
  ctx.lineTo(-19, 38);
  ctx.moveTo(27, -36);
  ctx.lineTo(19, 38);
  ctx.moveTo(0, -36);
  ctx.lineTo(0, 38);
  ctx.stroke();
  ctx.strokeStyle = on ? 'rgba(255, 220, 170, 0.8)' : 'rgba(255, 170, 130, 0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-36, -34);
  ctx.lineTo(0, -62);
  ctx.lineTo(36, -34);
  ctx.stroke();
  ctx.restore();
}

function paintLamps(ctx: Ctx, env: ArtEnv): void {
  paintHangingLamp(ctx, LAMPS.off.x, LAMPS.off.y, false, env.look.glows);
  paintHangingLamp(ctx, LAMPS.on.x, LAMPS.on.y, true, env.look.glows);
}

/** El humo del farol que acaban de apagar: un hilo que sube y se deshace. */
function drawLampSmoke(ctx: Ctx, t: number, env: ArtEnv): void {
  const time = env.look.still ? 1.4 : sec(t);
  const { x, y } = LAMPS.off;
  for (let i = 0; i < 16; i++) {
    const p = (i / 16 + time * 0.16) % 1;
    softSpot(ctx, x + Math.sin(p * 7 + time * 0.7) * (4 + p * 22), y - 58 - p * 170, 7 + p * 20, 10 + p * 24, '196, 186, 206', 0.24 * (1 - p) * clamp(p * 8));
  }
}

const inFront = (who: typeof SNUFFER_GUARD, spot: (typeof GUARD_SPOTS)['snuffer'] | (typeof GUARD_SPOTS)['trident']) =>
  painted(FULL_BOX, (ctx, env) => {
    ctx.save();
    ctx.translate(spot.x, spot.y);
    ctx.scale(spot.scale, spot.scale);
    paintGuard(ctx, who, env.look.glows);
    ctx.restore();
  });

export const ERRAND_ART: Readonly<Record<string, CinematicArt>> = {
  errandBlack: painted(FULL_BOX, paintBlack),
  errandDots: painted(FULL_BOX, paintDots),
  errandEdge: painted(FULL_BOX, paintEdge),
  spireYard: painted(FULL_BOX, paintYard),
  spireYardClose: painted(FULL_BOX, closer(paintYard)),
  spireBeacons: live(drawBeacons),
  spireBeaconsClose: live(closer(drawBeacons)),
  spireHall: painted(FULL_BOX, paintHall),
  spireHallClose: painted(FULL_BOX, closer(paintHall)),
  moiraBack: painted(FULL_BOX, paintMoiraBack),
  moiraBackClose: painted(FULL_BOX, closer(paintMoiraBack)),
  lockLitClose: painted(FULL_BOX, closer(paintLockLit)),
  lockSparkClose: live(closer(drawLockSpark)),
  spireDust: live(drawDust),
  guardLamps: painted(FULL_BOX, paintLamps),
  lampSmoke: live(drawLampSmoke),
  guardSnuffer: inFront(SNUFFER_GUARD, GUARD_SPOTS.snuffer),
  guardTrident: inFront(TRIDENT_GUARD, GUARD_SPOTS.trident),
};
