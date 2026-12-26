/**
 * Los trozos de azotea en los que se asoma Blaster (T-110), sin Phaser: uno por propuesta de BL-09 (`BlasterDesign`). Cada uno va en dos o
 * tres capas (`RoofPart`), para que el gusano salga de entre ellas: lo de detras (`back`), lo que lo tapa (`front`) y el pie (`base`), que
 * tapa tambien la vuelta que da a la chimenea. Medidas en pixeles de diseno con 160 por casilla y los pies en 0, 0.
 */
import { type Ctx, circle, ellipse, smallFlower } from './canvasKit';
import { roundRect, stroke } from './bugArt';
import { BLASTER_COLORS, type BlasterDesign } from './blasterArt';

export type RoofPart = 'back' | 'front' | 'base';
/** Las capas que tiene cada azotea, de atras adelante. */
export const ROOF_PARTS: Record<BlasterDesign, readonly RoofPart[]> = { chimney: ['front', 'base'], tank: ['back', 'front', 'base'], sweep: ['front', 'base'] };

export const ROOF_SIZE = { width: 220, height: 170, cx: 110, cy: 160 } as const;

export const ROOF_COLORS = {
  outline: '#1d1830',
  brick: ['#e59b78', '#bd6748', '#7a3a26'],
  mortar: 'rgba(66, 26, 20, 0.5)',
  stone: ['#f1ece2', '#c6bfb4', '#847c78'],
  tile: ['#e88f66', '#c25c3c', '#7b3222'],
  wood: BLASTER_COLORS.wood,
  hoop: ['#c6d0e0', '#7e8ba3', '#454f68'],
  moss: ['#a6d65a', '#5f9a34'],
} as const;

const C = ROOF_COLORS;
type Tones = readonly [string, string, string];

/** De izquierda a derecha, con la luz a la izquierda: lo que da volumen a un muro o a un cilindro. */
function across(ctx: Ctx, x0: number, x1: number, colors: Tones, round = false): CanvasGradient {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, round ? colors[1] : colors[0]);
  g.addColorStop(round ? 0.28 : 0.4, round ? colors[0] : colors[1]);
  if (round) g.addColorStop(0.62, colors[1]);
  g.addColorStop(1, colors[2]);
  return g;
}

function box(ctx: Ctx, x: number, y: number, w: number, h: number, colors: Tones, r = 3, round = false): void {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = across(ctx, x, x + w, colors, round);
  ctx.fill();
  stroke(ctx, C.outline, 4);
}

/** Muro de ladrillo con sus hiladas; alguno, mas claro o mas oscuro. */
function brickWall(ctx: Ctx, x: number, y: number, w: number, h: number, rowH: number, brickW: number): void {
  box(ctx, x, y, w, h, C.brick);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 2, y + 2, w - 4, h - 4);
  ctx.clip();
  const rows = Math.ceil(h / rowH);
  for (let row = 0; row < rows; row++) {
    const top = y + row * rowH;
    const shift = row % 2 === 0 ? 0 : brickW / 2;
    for (let i = -1; i * brickW < w + brickW; i++) {
      const left = x + i * brickW + shift;
      const pick = (row * 5 + i * 3 + 20) % 7;
      if (pick === 1 || pick === 4) {
        ctx.fillStyle = pick === 1 ? 'rgba(255, 214, 176, 0.3)' : 'rgba(80, 26, 20, 0.24)';
        ctx.fillRect(left, top, brickW, rowH);
      }
      ctx.beginPath();
      ctx.moveTo(left, top);
      ctx.lineTo(left, top + rowH);
      stroke(ctx, C.mortar, 2.2);
    }
    ctx.beginPath();
    ctx.moveTo(x, top + rowH);
    ctx.lineTo(x + w, top + rowH);
    stroke(ctx, C.mortar, 2.2);
  }
  ctx.restore();
}

/** Mata de musgo sobre un borde: la ciudad reverdece. */
function moss(ctx: Ctx, x: number, y: number, size: number): void {
  for (const [dx, dy, r] of [[-0.8, 0.1, 0.6], [0.8, 0.12, 0.55], [0, -0.12, 0.85]] as const) circle(ctx, x + dx * size, y + dy * size, r * size + 2, C.outline);
  for (const [dx, dy, r] of [[-0.8, 0.1, 0.6], [0.8, 0.12, 0.55], [0, -0.12, 0.85]] as const) circle(ctx, x + dx * size, y + dy * size, r * size, C.moss[1]);
  for (const [dx, dy, r] of [[-0.9, -0.1, 0.3], [-0.16, -0.42, 0.42]] as const) circle(ctx, x + dx * size, y + dy * size, r * size, C.moss[0]);
}

/** El pretil: un murete de ladrillo con su remate de piedra. */
function paintParapet(ctx: Ctx): void {
  brickWall(ctx, -84, -34, 168, 34, 12, 26);
  box(ctx, -94, -46, 188, 15, C.stone, 5);
  ellipse(ctx, -50, -42, 26, 2.4, 'rgba(255, 255, 255, 0.6)');
  moss(ctx, 70, -48, 9);
  moss(ctx, -80, -3, 7);
  smallFlower(ctx, 74, -58, 3.4, '#ffffff', '#ffd23f');
}

function paintChimneyStack(ctx: Ctx): void {
  brickWall(ctx, -40, -112, 84, 92, 13, 28);
  box(ctx, -52, -122, 108, 15, C.brick, 3);
  box(ctx, -46, -134, 96, 14, C.stone, 4);
  ellipse(ctx, -16, -130, 20, 2.4, 'rgba(255, 255, 255, 0.55)');
}

/** La boca del deposito por dentro, oscura, y su borde de atras. */
function paintTankBack(ctx: Ctx): void {
  ellipse(ctx, 0, -110, 64, 15, C.outline);
  ellipse(ctx, 0, -110, 60, 11.5, '#3b2414');
}

/** El deposito: duelas de madera con sus aros, en cilindro, con la boca abierta por delante. */
function paintTankFront(ctx: Ctx): void {
  const shape = () => {
    ctx.beginPath();
    ctx.moveTo(-62, -110);
    ctx.quadraticCurveTo(0, -84, 62, -110);
    ctx.lineTo(58, -26);
    ctx.quadraticCurveTo(0, -6, -58, -26);
    ctx.closePath();
  };
  shape();
  ctx.fillStyle = across(ctx, -62, 62, C.wood, true);
  ctx.fill();
  ctx.save();
  shape();
  ctx.clip();
  for (const x of [-48, -32, -14, 5, 24, 41, 53]) {
    ctx.beginPath();
    ctx.moveTo(x, -120);
    ctx.lineTo(x * 0.95, 0);
    stroke(ctx, 'rgba(62, 32, 12, 0.6)', 2.6);
  }
  for (const y of [-84, -46]) {
    for (const [color, width] of [[C.outline, 13], [C.hoop[1], 7.4], [C.hoop[0], 2]] as const) {
      ctx.beginPath();
      ctx.moveTo(-66, y - 2);
      ctx.quadraticCurveTo(0, y + 23, 66, y - 2);
      stroke(ctx, color, width);
    }
  }
  ctx.restore();
  shape();
  stroke(ctx, C.outline, 4.6);
  moss(ctx, 46, -103, 7);
}

/** Las patas del deposito, con su travesano, sobre una losa. */
function paintTankLegs(ctx: Ctx): void {
  for (const [x0, x1] of [[-50, 50], [50, -50]] as const) {
    ctx.beginPath();
    ctx.moveTo(x0, -26);
    ctx.lineTo(x1, -10);
    stroke(ctx, C.outline, 8);
    ctx.beginPath();
    ctx.moveTo(x0, -26);
    ctx.lineTo(x1, -10);
    stroke(ctx, C.hoop[1], 3.6);
  }
  for (const x of [-56, 44]) box(ctx, x, -32, 12, 26, C.wood, 2);
  box(ctx, -80, -12, 160, 12, C.stone, 4);
  moss(ctx, -70, -13, 6);
  // La gotera y su charquito.
  ellipse(ctx, 16, -12, 13, 2.6, '#8fd6f5');
}

/** Tejas: hiladas de medias lunas, cada una montada en la de abajo. */
function paintTiles(ctx: Ctx): void {
  const shape = () => {
    ctx.beginPath();
    ctx.moveTo(-70, -84);
    ctx.lineTo(70, -84);
    ctx.lineTo(96, -8);
    ctx.lineTo(-96, -8);
    ctx.closePath();
  };
  shape();
  ctx.fillStyle = C.tile[2];
  ctx.fill();
  ctx.save();
  shape();
  ctx.clip();
  const rows = 4;
  for (let row = rows - 1; row >= 0; row--) {
    const y = -84 + (row + 1) * 19;
    const count = 7 + (row % 2);
    const half = 78 + row * 8;
    for (let i = 0; i < count; i++) {
      const w = (half * 2) / count;
      const x = -half + (i + 0.5) * w;
      ctx.beginPath();
      ctx.moveTo(x - w / 2, y - 22);
      ctx.lineTo(x - w / 2, y - 6);
      ctx.quadraticCurveTo(x, y + 12, x + w / 2, y - 6);
      ctx.lineTo(x + w / 2, y - 22);
      ctx.closePath();
      const g = ctx.createLinearGradient(x - w / 2, y - 20, x + w / 2, y + 4);
      const warm = (row * 3 + i * 2) % 5 === 0;
      g.addColorStop(0, warm ? '#f3ab7e' : C.tile[0]);
      g.addColorStop(1, warm ? '#cf7046' : C.tile[1]);
      ctx.fillStyle = g;
      ctx.fill();
      stroke(ctx, 'rgba(74, 24, 20, 0.85)', 2.8);
    }
  }
  ctx.restore();
  shape();
  stroke(ctx, C.outline, 4.4);
  // La cumbrera y el canalon.
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.ellipse(-62 + i * 25, -86, 15, 9.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = across(ctx, -77 + i * 25, -47 + i * 25, C.tile);
    ctx.fill();
    stroke(ctx, C.outline, 3.6);
  }
  box(ctx, -100, -12, 200, 12, C.hoop, 5);
  moss(ctx, 78, -14, 7);
  moss(ctx, -46, -94, 6);
}

/** Un cañon de barro al lado, del que se cuelga el gato (o el hollin). */
function paintPot(ctx: Ctx): void {
  ctx.beginPath();
  ctx.moveTo(50, -76);
  ctx.lineTo(53, -122);
  ctx.lineTo(79, -122);
  ctx.lineTo(82, -76);
  ctx.closePath();
  ctx.fillStyle = across(ctx, 50, 82, C.brick, true);
  ctx.fill();
  stroke(ctx, C.outline, 4);
  box(ctx, 47, -132, 38, 13, C.brick, 5, true);
  ellipse(ctx, 66, -131, 13, 3, '#2a1822');
}

const PAINTERS: Record<BlasterDesign, Partial<Record<RoofPart, (ctx: Ctx) => void>>> = {
  chimney: { front: paintChimneyStack, base: paintParapet },
  tank: { back: paintTankBack, front: paintTankFront, base: paintTankLegs },
  sweep: { front: paintPot, base: paintTiles },
};

export function paintRoof(ctx: Ctx, design: BlasterDesign, part: RoofPart): void {
  ctx.translate(ROOF_SIZE.cx, ROOF_SIZE.cy);
  PAINTERS[design][part]?.(ctx);
}
