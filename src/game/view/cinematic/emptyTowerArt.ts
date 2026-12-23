/**
 * Arte de la escena 1 de la torre vacia, "La torre" (T-096): ella de espaldas ante el ventanal (plano 1), la carcasa hueca a la
 * que Ada da la vuelta (plano 2) y los cajones de los que salen volando sus papeles (plano 3).
 * Pintores de Canvas 2D sin Phaser, en coordenadas del diseno. Los de la escena 2, en `emptyPlansArt.ts`.
 */
import { AI_HEIGHT, ARM_DOWN, HEAD, STRAIGHT_FRONT, TORSO, flip, limbPath } from './aiArt';
import { type ArtEnv, type CinematicArt, sec } from './art';
import {
  type LeafKind,
  lampLight,
  paintAdaArm,
  paintCrewFromBehind,
  paintDrawerWall,
  paintEyeWall,
  paintLantern,
  paintLeaf,
} from './emptyTowerKit';
import { type Ctx, type Pt, clamp, lerp, mirror, roundRect, seeded, smoothPath, vertical } from './geometry';
import { live, painted } from './herArt';
import { pts, softSpot } from './moiraKit';
import { paintBust } from './refugeArt';
import { FULL_BOX, ease } from './shots';

// --- Plano 1: ahi esta ------------------------------------------------------------------------------------------------

/** El ventanal del plano 1 y la luna, detras de ella: el ojo de la torre visto por dentro, con ella de pupila. */
const VIEW = { x: 800, y: 312, rx: 660, ry: 270, moon: 158 } as const;

/** Donde esta ella: los pies y su escala. La misma silueta que la seguia desde la torre en la salida (`HER_ON_TOWER`). */
export const HER_AT_WINDOW = { x: 800, y: 640, scale: 0.8 } as const;

function paintNightView(ctx: Ctx, env: ArtEnv): void {
  const { x, y, w, h } = FULL_BOX;
  ctx.fillStyle = vertical(ctx, y, 640, ['#050a1c', '#0e1838', '#24336a', '#4a5c93']);
  ctx.fillRect(x, y, w, h);
  const random = seeded(960);
  ctx.fillStyle = '#eef3ff';
  for (let i = 0; i < Math.round(120 * Math.max(0.4, env.look.life)); i++) {
    ctx.globalAlpha = 0.25 + random() * 0.6;
    ctx.beginPath();
    ctx.arc(120 + random() * 1360, 20 + random() * 420, 0.9 + random() * 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  softSpot(ctx, VIEW.x, VIEW.y - 20, 560, 470, '176, 200, 255', 0.5);
  ctx.beginPath();
  ctx.arc(VIEW.x, VIEW.y - 20, VIEW.moon, 0, Math.PI * 2);
  ctx.fillStyle = vertical(ctx, 120, 460, ['#fffef2', '#eef0e4', '#cfd8e8']);
  ctx.fill();
  ctx.fillStyle = 'rgba(150, 165, 195, 0.28)';
  for (const [dx, dy, r] of [
    [-88, -54, 26],
    [-104, 30, 17],
    [92, -70, 19],
    [104, 26, 30],
    [70, 92, 15],
    [-62, 98, 21],
  ] as const) {
    ctx.beginPath();
    ctx.arc(VIEW.x + dx, VIEW.y - 20 + dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Nubes finas que cruzan por delante de la luna. */
function paintNightClouds(ctx: Ctx): void {
  for (const [cx, cy, rx, ry, a] of [
    [360, 250, 260, 26, 0.5],
    [980, 372, 320, 24, 0.55],
    [620, 420, 300, 30, 0.5],
    [1290, 236, 210, 20, 0.4],
    [820, 190, 190, 12, 0.35],
  ] as const) {
    softSpot(ctx, cx, cy, rx, ry, '30, 42, 88', a);
    softSpot(ctx, cx + 20, cy - ry * 0.4, rx * 0.8, ry * 0.4, '170, 190, 235', a * 0.5);
  }
}

/** La pared del ventanal y el suelo pulido donde cae la luz, con la sombra de ella hacia nosotros. */
function paintTopHall(ctx: Ctx): void {
  paintEyeWall(ctx, VIEW.x, VIEW.y, VIEW.rx, VIEW.ry);
  const floor = 596;
  const { x, w } = FULL_BOX;
  ctx.fillStyle = vertical(ctx, floor, 1110, ['#2c2650', '#1a1535', '#0a0817']);
  ctx.fillRect(x, floor, w, 1110 - floor);
  ctx.strokeStyle = 'rgba(150, 140, 215, 0.16)';
  ctx.lineWidth = 2;
  for (let i = -9; i <= 9; i++) {
    ctx.beginPath();
    ctx.moveTo(800 + i * 86, floor);
    ctx.lineTo(800 + i * 330, 1110);
    ctx.stroke();
  }
  for (const y of [622, 664, 734, 850]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.stroke();
  }
  // El charco de luna, con forma de ojo tumbado, y su sombra larga en medio.
  softSpot(ctx, 800, 720, 760, 150, '176, 200, 255', 0.42);
  softSpot(ctx, 800, 700, 430, 84, '220, 232, 255', 0.34);
  ctx.beginPath();
  ctx.moveTo(748, 636);
  ctx.lineTo(852, 636);
  ctx.lineTo(912, 1110);
  ctx.lineTo(688, 1110);
  ctx.closePath();
  ctx.fillStyle = vertical(ctx, 636, 1110, ['rgba(6, 5, 16, 0.8)', 'rgba(6, 5, 16, 0.1)']);
  ctx.fill();
  ctx.fillStyle = 'rgba(205, 222, 255, 0.35)';
  ctx.fillRect(x, floor - 2, w, 3);
}

function paintHerAtWindow(ctx: Ctx, env: ArtEnv): void {
  ctx.save();
  ctx.translate(HER_AT_WINDOW.x, HER_AT_WINDOW.y);
  ctx.scale(HER_AT_WINDOW.scale, HER_AT_WINDOW.scale);
  env.ai.paint(ctx, 'back', { rim: true, glows: env.look.glows });
  ctx.restore();
}

/** Polvo que flota en la luz de la luna. */
function drawHallDust(ctx: Ctx, t: number, env: ArtEnv): void {
  const random = seeded(77);
  const count = Math.round(46 * env.look.particles);
  ctx.save();
  ctx.fillStyle = '#dfe8ff';
  for (let i = 0; i < count; i++) {
    const phase = random() * 10;
    const x = 260 + random() * 1080;
    const y = 90 + random() * 640;
    ctx.globalAlpha = 0.12 + 0.4 * Math.sin(sec(t) * 0.7 + phase) ** 2;
    ctx.beginPath();
    ctx.arc(x + Math.sin(sec(t) * 0.4 + phase) * 26, y + Math.cos(sec(t) * 0.3 + phase) * 16, 1.2 + random() * 1.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Los tres, recien llegados, de espaldas a nosotros: Boxer estira el brazo y no deja pasar a nadie. */
const paintArrivedCrew = (ctx: Ctx, env: ArtEnv): void =>
  paintCrewFromBehind(
    ctx,
    [
      { who: 'patty', x: 150, y: 858, scale: 1.32 },
      { who: 'ada', x: 470, y: 866, scale: 1.32 },
      { who: 'boxer', x: 306, y: 872, scale: 1.42, arm: { from: { x: 30, y: -232 }, via: { x: 66, y: -196 }, to: { x: 104, y: -180 } } },
    ],
    'rgba(190, 210, 255, 0.95)',
    0.56,
    env.look.glows,
  );

// --- Plano 2: esta vacia ----------------------------------------------------------------------------------------------

/** La carcasa: donde pisa (fuera de la pantalla) y a que escala, para que el pecho quede en medio. */
export const SHELL = { x: 1000, y: 1120, scale: 1.66 } as const;
const SHELL_BOX = { x: 660, y: 20, w: 680, h: 1120 } as const;

/** El hueco del pecho, en unidades de la figura: lado derecho, de la clavicula a la cintura. */
const CHEST: readonly Pt[] = pts([0, -494], [30, -488], [46, -470], [44, -444], [38, -416], [33, -388], [24, -362], [0, -354]);

const PLASTIC = ['#8f8aa8', '#6b6685', '#474260'] as const;

function paintCloseWindow(ctx: Ctx): void {
  const { x, y, w, h } = FULL_BOX;
  ctx.fillStyle = vertical(ctx, y, 900, ['#0a1230', '#1b2856', '#42548e', '#2a3767']);
  ctx.fillRect(x, y, w, h);
  softSpot(ctx, 1000, 250, 560, 520, '186, 206, 255', 0.55);
  ctx.beginPath();
  ctx.arc(1000, 250, 330, 0, Math.PI * 2);
  ctx.fillStyle = vertical(ctx, -80, 580, ['#fbfaf0', '#e2e6ea', '#b7c4dc']);
  ctx.fill();
  ctx.fillStyle = 'rgba(150, 165, 195, 0.25)';
  for (const [cx, cy, r] of [
    [760, 170, 44],
    [1240, 140, 56],
    [1262, 330, 34],
    [742, 350, 30],
  ] as const) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  paintEyeWall(ctx, 1000, 300, 980, 420);
}

function paintShellBack(ctx: Ctx, env: ArtEnv): void {
  ctx.save();
  ctx.translate(SHELL.x, SHELL.y);
  ctx.scale(SHELL.scale, SHELL.scale);
  env.ai.paint(ctx, 'back', { rim: true, glows: env.look.glows });
  ctx.restore();
}

/** Las capas de la impresion sobre una pieza: rayas finas de lado a lado, como en todo lo que sale de sus impresoras. */
function printLines(ctx: Ctx, top: number, bottom: number): void {
  ctx.lineWidth = 0.8;
  for (let y = top; y < bottom; y += 3.4) {
    ctx.strokeStyle = 'rgba(28, 22, 48, 0.3)';
    ctx.beginPath();
    ctx.moveTo(-130, y);
    ctx.lineTo(130, y);
    ctx.stroke();
  }
}

/** De frente: un maniqui impreso, sin acabar, con el pecho abierto, sin nada dentro y sin ojos. */
function paintShellFront(ctx: Ctx, env: ArtEnv): void {
  ctx.save();
  ctx.translate(SHELL.x, SHELL.y);
  ctx.scale(SHELL.scale, SHELL.scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // El pelo, muerto: la misma masa, gris y sin luz.
  ctx.beginPath();
  smoothPath(ctx, [...STRAIGHT_FRONT, ...mirror(STRAIGHT_FRONT).slice(1, -1)], true, 0.9);
  ctx.fillStyle = vertical(ctx, -630, -200, ['#24212f', '#17151f']);
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#3a3648';
  for (const x of [-52, -44, 44, 52]) {
    ctx.beginPath();
    smoothPath(ctx, pts([x * 0.6, -606], [x * 0.9, -560], [x * 1.12, -480], [x, -300], [x * 0.95, 0]));
    ctx.stroke();
  }
  const parts: ((c: Ctx) => void)[] = [
    (c) => limbPath(c, ARM_DOWN),
    (c) => limbPath(c, flip(ARM_DOWN)),
    (c) => smoothPath(c, [...mirror(TORSO), ...TORSO], true, 0.85),
    (c) => smoothPath(c, [...HEAD, ...mirror(HEAD).slice(1, -1)], true),
  ];
  const skin = ctx.createLinearGradient(-80, 0, 80, 0);
  // La luz calida del farol llega por la izquierda, donde esta Ada; la de la luna, por detras.
  [...['#d8b489', '#a3907f'], ...PLASTIC.slice(1)].forEach((color, i) => skin.addColorStop(i / 3, color));
  for (const part of parts) {
    ctx.beginPath();
    part(ctx);
    ctx.lineWidth = 5;
    ctx.strokeStyle = env.look.glows ? 'rgba(200, 216, 255, 0.55)' : '#8892b4';
    ctx.stroke();
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.save();
    ctx.clip();
    printLines(ctx, -632, 0);
    ctx.restore();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#221d36';
    ctx.stroke();
  }
  // Las juntas: hombros, cuello y la costura del medio.
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = 'rgba(34, 29, 54, 0.8)';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * 70, -478, 15, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, -352);
  ctx.lineTo(0, 0);
  ctx.moveTo(-13, -520);
  ctx.lineTo(13, -520);
  ctx.stroke();
  // El pelo por delante, a los lados de la cara.
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#201d2a';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    smoothPath(ctx, pts([0, -627], [side * 21, -620], [side * 33, -600], [side * 39, -570], [side * 43, -534], [side * 50, -490]));
    ctx.stroke();
  }
  // La cara: dos cuencas vacias, y nada mas que la marca de la nariz y la boca. No hay nadie.
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * 12.5, -578, 8.6, 5.2, side * -0.12, 0, Math.PI * 2);
    ctx.fillStyle = '#08060f';
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = '#2b2541';
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(side * 12.5, -575.6, 6, 2, side * -0.12, 0.2, Math.PI - 0.2);
    ctx.strokeStyle = 'rgba(230, 214, 190, 0.5)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(34, 29, 54, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-1, -566);
  ctx.lineTo(2.4, -560);
  ctx.moveTo(-6, -550);
  ctx.lineTo(6, -550);
  ctx.stroke();
  // El pecho abierto.
  const chest = [...CHEST, ...mirror(CHEST).slice(1, -1)];
  ctx.beginPath();
  smoothPath(ctx, chest, true, 0.7);
  ctx.fillStyle = '#07050e';
  ctx.fill();
  ctx.save();
  ctx.clip();
  // El relleno en rejilla de una impresion a medias, al fondo, y las costillas que sujetan la cascara.
  ctx.strokeStyle = 'rgba(120, 112, 160, 0.34)';
  ctx.lineWidth = 1.6;
  for (let i = -14; i < 14; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 13 - 60, -500);
    ctx.lineTo(i * 13 + 60, -350);
    ctx.moveTo(i * 13 + 60, -500);
    ctx.lineTo(i * 13 - 60, -350);
    ctx.stroke();
  }
  const depth = ctx.createRadialGradient(0, -424, 8, 0, -424, 80);
  depth.addColorStop(0, 'rgba(4, 3, 9, 0.95)');
  depth.addColorStop(1, 'rgba(4, 3, 9, 0.1)');
  ctx.fillStyle = depth;
  ctx.fillRect(-60, -500, 120, 160);
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#4c4668';
  for (const [y, dip] of [
    [-468, 10],
    [-436, 11],
    [-404, 10],
  ] as const) {
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 52, y - 4);
      ctx.quadraticCurveTo(side * 34, y + dip, side * 19, y + dip - 3);
      ctx.stroke();
    }
  }
  ctx.restore();
  // El canto de la cascara: se ve lo fina que es.
  ctx.beginPath();
  smoothPath(ctx, chest, true, 0.7);
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#b9a48c';
  ctx.stroke();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = '#221d36';
  ctx.stroke();
  ctx.restore();
}

/** Los cables que cuelgan del hueco: sueltos, sin llegar a ningun sitio. Cada uno, de donde sale, lo que baja y su color. */
const LOOSE: readonly { readonly x: number; readonly y: number; readonly drop: number; readonly lean: number; readonly color: string }[] = [
  { x: -27, y: -474, drop: 96, lean: -5, color: '#3f7d72' },
  { x: -14, y: -482, drop: 146, lean: 6, color: '#a8485a' },
  { x: -2, y: -484, drop: 74, lean: -8, color: '#4a5a9a' },
  { x: 9, y: -482, drop: 178, lean: 9, color: '#3f7d72' },
  { x: 20, y: -478, drop: 112, lean: -4, color: '#c29a45' },
  { x: 31, y: -470, drop: 66, lean: 5, color: '#4a5a9a' },
];

/** Cuando deja de moverse la carcasa: el giro la deja balanceando los cables, cada vez menos. */
export const SHELL_TURN = { at: 1050, ms: 420 } as const;

function drawLooseCables(ctx: Ctx, t: number, env: ArtEnv): void {
  // Aparecen con la cara de delante, cuando ya casi se le ve el pecho.
  const seen = clamp((t - SHELL_TURN.at - SHELL_TURN.ms * 0.4) / 260);
  if (seen <= 0) return;
  const since = Math.max(0, t - SHELL_TURN.at - SHELL_TURN.ms);
  const swing = env.look.still ? 0 : 0.6 + 2.6 * Math.exp(-since / 1300);
  ctx.save();
  ctx.globalAlpha *= seen;
  ctx.translate(SHELL.x, SHELL.y);
  ctx.scale(SHELL.scale, SHELL.scale);
  ctx.lineCap = 'round';
  LOOSE.forEach((wire, i) => {
    const wave = Math.sin(sec(t) * 2.4 + i * 1.3) * swing * (wire.drop / 60);
    const end = { x: wire.x + wire.lean + wave * 1.6, y: wire.y + wire.drop };
    const line = [{ x: wire.x, y: wire.y }, { x: wire.x - wire.lean * 0.6, y: wire.y + wire.drop * 0.4 }, { x: wire.x + wire.lean * 0.5 + wave, y: wire.y + wire.drop * 0.75 }, end];
    for (const [width, color] of [
      [5.4, '#120d1e'],
      [3.4, wire.color],
      [1, 'rgba(255, 244, 220, 0.4)'],
    ] as const) {
      ctx.beginPath();
      smoothPath(ctx, line);
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
    // La punta pelada, con sus hilos de cobre.
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = '#ffc27a';
    for (const spread of [-2.4, 0, 2.4]) {
      ctx.beginPath();
      ctx.moveTo(end.x, end.y);
      ctx.lineTo(end.x + spread, end.y + 7);
      ctx.stroke();
    }
    // Un chispazo de vez en cuando, en el mas largo.
    const spark = (t + 400) % 2300;
    if (i === 3 && !env.look.still && t > SHELL_TURN.at + SHELL_TURN.ms && spark < 130) {
      if (env.look.glows) softSpot(ctx, end.x, end.y + 6, 26, 26, '150, 255, 210', 0.8);
      ctx.strokeStyle = '#eafff6';
      ctx.lineWidth = 1.6;
      for (let k = 0; k < 5; k++) {
        const a = k * 1.27 + 0.4;
        ctx.beginPath();
        ctx.moveTo(end.x + Math.cos(a) * 3, end.y + 6 + Math.sin(a) * 3);
        ctx.lineTo(end.x + Math.cos(a) * 11, end.y + 6 + Math.sin(a) * 11);
        ctx.stroke();
      }
    }
  });
  ctx.restore();
}

/** Ada, a la izquierda: la ha agarrado del brazo para darle la vuelta. */
function drawAdaTurning(ctx: Ctx, t: number, env: ArtEnv): void {
  if (env.look.glows) softSpot(ctx, 560, 420, 560, 460, '255, 190, 104', 0.2);
  paintAdaArm(ctx, { x: 486, y: 834 }, { x: 690, y: 770 }, { x: 836, y: 566 }, -0.5);
  // Reflejada: la mano del engranaje queda al otro lado y es la libre la que tira.
  paintBust(ctx, t, env, 'ada:doubtful', 400, 912, 1.42, true);
}

// --- Plano 3: papel ---------------------------------------------------------------------------------------------------

/** El cajon del que tira Ada: donde esta y cuando se abre. */
export const DRAWER_OUT = { x: 960, y: 430, w: 330, h: 176, at: 700, ms: 420 } as const;

/** Las hojas que salen volando: cuantas, lo que tarda cada una en caer y cada cuanto vuelve a salir otra. */
export const SHEETS = { count: 34, burstMs: 1100, fallMs: 3600 } as const;

export interface FlyingSheet {
  readonly x: number;
  readonly y: number;
  readonly angle: number;
  /** De canto a de frente, como una hoja que da vueltas en el aire. */
  readonly flat: number;
  readonly size: number;
  readonly kind: LeafKind;
}

/**
 * Donde va la hoja `i` a los `t` ms del plano, o null si no ha salido: salta del cajon hacia fuera y cae planeando. Las que
 * acaban de caer vuelven a salir, mas despacio, y asi no se queda quieto mientras se lee. Quietas, a media caida.
 */
export function sheetAt(i: number, t: number, still = false): FlyingSheet | null {
  const random = seeded(3000 + i * 17);
  const [side, speed, lift, spin, size, kind, delay] = [random(), random(), random(), random(), random(), random(), random()];
  const start = DRAWER_OUT.at + DRAWER_OUT.ms * 0.5 + delay * SHEETS.burstMs;
  // Cada una cae a su ritmo: tras el primer estallido, ya no salen juntas.
  const fall = SHEETS.fallMs * (0.75 + 0.7 * speed);
  const elapsed = still ? fall * (0.1 + 0.62 * delay) : t - start;
  if (elapsed < 0) return null;
  const p = (elapsed % fall) / fall;
  const aim = lerp(-1, 1, side);
  const rise = Math.sin(clamp(p / 0.22) * Math.PI * 0.5);
  return {
    x: DRAWER_OUT.x + aim * (260 + 560 * lift) * (1 - (1 - p) ** 2.2) + Math.sin(p * 9 + i) * 40 * p,
    y: DRAWER_OUT.y - 60 - (120 + 300 * lift) * rise + 1260 * Math.max(0, p - 0.16) ** 1.35,
    angle: aim * 1.4 * p + Math.sin(p * 11 + i) * 0.5,
    flat: 0.3 + 0.7 * Math.abs(Math.cos(p * (5 + spin * 5) + i)),
    size: 58 + size * 40,
    kind: Math.floor(kind * 4) as LeafKind,
  };
}

const paintArchive = (ctx: Ctx): void => {
  paintDrawerWall(ctx);
  lampLight(ctx, 860, 330, 1250, 0.9, 0.3);
};

/** Cuanto ha salido el cajon, de 0 a 1. */
const drawerOut = (t: number, still: boolean): number => (still ? 1 : ease('back', (t - DRAWER_OUT.at) / DRAWER_OUT.ms));

function drawAdaDrawer(ctx: Ctx, t: number, env: ArtEnv): void {
  const { x, y, w, h } = DRAWER_OUT;
  const out = drawerOut(t, env.look.still);
  const grow = 0.62 + 0.38 * out;
  const front = { x: x - (w * grow) / 2, y: y - (h * grow) / 2 + 60 * out, w: w * grow, h: h * grow };
  // El hueco que deja en la pared y los lados del cajon, que viene hacia nosotros.
  const hole = { x: x - w * 0.31, y: y - h * 0.31 - 8, w: w * 0.62, h: h * 0.62 };
  ctx.fillStyle = '#050410';
  ctx.fillRect(hole.x - 6, hole.y - 6, hole.w + 12, hole.h + 12);
  ctx.beginPath();
  ctx.moveTo(hole.x, hole.y);
  ctx.lineTo(hole.x + hole.w, hole.y);
  ctx.lineTo(front.x + front.w, front.y);
  ctx.lineTo(front.x, front.y);
  ctx.closePath();
  ctx.fillStyle = '#171130';
  ctx.fill();
  // El montón de hojas de dentro.
  const random = seeded(12);
  ctx.save();
  for (let i = 0; i < 22; i++) {
    const along = random();
    const px = lerp(hole.x + 24, front.x + 30, along) + random() * lerp(hole.w - 48, front.w - 60, along);
    const py = lerp(hole.y, front.y, along);
    ctx.save();
    ctx.translate(px, py - 12 * out);
    ctx.rotate((random() - 0.5) * 0.9);
    ctx.scale(0.5 + along * 0.4, 0.5 + along * 0.4);
    paintLeaf(ctx, 78, 100, Math.floor(random() * 4) as LeafKind);
    ctx.restore();
  }
  ctx.restore();
  ctx.beginPath();
  roundRect(ctx, front.x, front.y, front.w, front.h, 12);
  ctx.fillStyle = vertical(ctx, front.y, front.y + front.h, ['#7c6fb4', '#5a4d8c', '#3b3163']);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#120e24';
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 226, 170, 0.4)';
  ctx.fillRect(front.x + 14, front.y + 7, front.w - 28, 4);
  ctx.fillStyle = '#b98c3c';
  ctx.fillRect(x - 58, front.y + front.h * 0.2, 116, 46);
  ctx.fillStyle = '#f0e5c4';
  ctx.fillRect(x - 51, front.y + front.h * 0.2 + 6, 102, 34);
  ctx.fillStyle = 'rgba(60, 46, 30, 0.65)';
  ctx.fillRect(x - 38, front.y + front.h * 0.2 + 15, 66, 5);
  ctx.fillRect(x - 38, front.y + front.h * 0.2 + 26, 44, 5);
  const handle = { x: x - 40, y: front.y + front.h * 0.74 };
  ctx.beginPath();
  roundRect(ctx, x - 62, handle.y - 8, 124, 17, 8);
  ctx.fillStyle = vertical(ctx, handle.y - 8, handle.y + 9, ['#ffe9a8', '#c8923a', '#7a5216']);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#4a3210';
  ctx.stroke();
  // Ada tira de el.
  paintAdaArm(ctx, { x: 476, y: 834 }, { x: 700, y: 800 }, { x: handle.x - 30, y: handle.y + 22 }, -0.5);
  paintBust(ctx, t, env, 'ada:normal', 390, 912, 1.42, true);
}

function drawSheets(ctx: Ctx, t: number, env: ArtEnv, near: boolean): void {
  // En los niveles bajos salen menos, pero salen: son lo que cuenta el plano.
  const count = Math.round(SHEETS.count * clamp(env.look.particles, 0.45, 1));
  for (let i = 0; i < count; i++) {
    if ((i % 7 === 0) !== near) continue;
    const sheet = sheetAt(i, t, env.look.still);
    if (!sheet) continue;
    const size = sheet.size * (near ? 1.6 : 1);
    ctx.save();
    ctx.translate(sheet.x, sheet.y);
    ctx.rotate(sheet.angle);
    ctx.scale(sheet.flat, 1);
    paintLeaf(ctx, size, size * 1.32, sheet.kind);
    if (sheet.flat < 0.6) {
      ctx.fillStyle = 'rgba(70, 52, 30, 0.22)';
      ctx.fillRect(-size / 2, -size * 0.66, size, size * 1.32);
    }
    ctx.restore();
  }
}

/** Las pilas de papel del suelo, delante, con el farol encima. */
function paintPaperPiles(ctx: Ctx, env: ArtEnv): void {
  const random = seeded(64);
  for (const [x, top] of [
    [1240, 700],
    [1420, 610],
    [1610, 740],
    [-40, 760],
    [1810, 640],
  ] as const) {
    for (let y = 1120; y > top; y -= 9) {
      const shift = (random() - 0.5) * 18;
      ctx.fillStyle = random() < 0.5 ? '#c9bb98' : '#ad9f80';
      ctx.fillRect(x - 90 + shift, y - 9, 180, 9);
      ctx.fillStyle = 'rgba(66, 50, 28, 0.5)';
      ctx.fillRect(x - 90 + shift, y - 1.6, 180, 1.6);
    }
  }
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  const shade = ctx.createLinearGradient(0, 600, 0, 1050);
  shade.addColorStop(0, 'rgba(30, 20, 40, 0.12)');
  shade.addColorStop(1, 'rgba(14, 9, 26, 0.86)');
  ctx.fillStyle = shade;
  ctx.fillRect(FULL_BOX.x, 560, FULL_BOX.w, 560);
  ctx.restore();
  paintLantern(ctx, 1420, 612, 112, env.look.glows);
}

/** Los pilares de la entrada, muy cerca y a oscuras: enmarcan el plano 1. */
function paintDoorPillars(ctx: Ctx): void {
  for (const [x, w] of [
    [FULL_BOX.x, 330],
    [1690, 320],
  ] as const) {
    ctx.fillStyle = '#06050d';
    ctx.fillRect(x, FULL_BOX.y, w, FULL_BOX.h);
    ctx.fillStyle = 'rgba(150, 170, 230, 0.28)';
    ctx.fillRect(x < 0 ? x + w - 4 : x, FULL_BOX.y, 4, FULL_BOX.h);
  }
}

export const EMPTY_TOWER_ART: Readonly<Record<string, CinematicArt>> = {
  hallSky: painted(FULL_BOX, paintNightView),
  hallClouds: painted(FULL_BOX, paintNightClouds),
  hall: painted(FULL_BOX, paintTopHall),
  herAtWindow: painted({ x: 480, y: 80, w: 640, h: AI_HEIGHT }, paintHerAtWindow, true),
  hallDust: live(drawHallDust),
  crewArrived: painted({ x: -60, y: 340, w: 760, h: 770 }, paintArrivedCrew),
  hallPillars: painted(FULL_BOX, paintDoorPillars),
  closeWindow: painted(FULL_BOX, paintCloseWindow),
  shellBack: painted(SHELL_BOX, paintShellBack, true),
  shellFront: painted(SHELL_BOX, paintShellFront),
  shellCables: live(drawLooseCables),
  adaTurning: live(drawAdaTurning),
  archive: painted(FULL_BOX, paintArchive),
  adaDrawer: live(drawAdaDrawer),
  sheets: live((ctx, t, env) => drawSheets(ctx, t, env, false)),
  sheetsNear: live((ctx, t, env) => drawSheets(ctx, t, env, true)),
  paperPiles: painted({ x: FULL_BOX.x, y: 440, w: FULL_BOX.w, h: 670 }, paintPaperPiles),
};

