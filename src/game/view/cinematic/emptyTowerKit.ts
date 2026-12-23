/**
 * Piezas que comparten los planos de la torre vacia (T-096): el ventanal con forma de ojo, la pared de cajones, el farol, una
 * hoja suelta con sus garabatos, el brazo que un busto alarga y los tres de espaldas. Canvas 2D sin Phaser.
 */
import { ADA_LOOK } from './emptyTowerCast';
import { type Ctx, type Pt, lerp, roundRect, seeded, smoothPath, vertical } from './geometry';
import { drawWalkerBack } from './leavingArt';
import { softSpot } from './moiraKit';
import { FULL_BOX } from './shots';
import { SKINS, type Skin, paintFist, paintSleeve } from '../characters/kit';

// --- La sala ----------------------------------------------------------------------------------------------------------

/** El contorno del ventanal: una almendra, como el ojo de la torre visto por dentro. Solo el camino, sin empezarlo. */
export function eyeWindow(ctx: Ctx, cx: number, cy: number, rx: number, ry: number): void {
  ctx.moveTo(cx - rx, cy);
  ctx.quadraticCurveTo(cx, cy - 2 * ry, cx + rx, cy);
  ctx.quadraticCurveTo(cx, cy + 2 * ry, cx - rx, cy);
  ctx.closePath();
}

/** Los colores de la sala: metal morado oscuro, como la torre por fuera (`landscapes/towerArt.ts`). */
export const HALL = { deep: '#0b0916', dark: '#15112a', mid: '#221c3e', light: '#352c5a', edge: '#4a3f78' } as const;

/** La pared con el hueco del ventanal: el marco de metal con su filo de luz y las costillas que salen de el. */
export function paintEyeWall(ctx: Ctx, cx: number, cy: number, rx: number, ry: number): void {
  const { x, y, w, h } = FULL_BOX;
  const wall = () => {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    eyeWindow(ctx, cx, cy, rx, ry);
  };
  wall();
  ctx.fillStyle = vertical(ctx, y, y + h, [HALL.deep, HALL.dark, HALL.mid, HALL.dark]);
  ctx.fill('evenodd');
  ctx.save();
  wall();
  ctx.clip('evenodd');
  // Las costillas, del marco hacia fuera, y las juntas de las planchas.
  for (let i = 0; i < 28; i++) {
    const a = ((i + 0.5) / 28) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * rx * 0.4, cy + Math.sin(a) * ry * 0.4);
    ctx.lineTo(cx + Math.cos(a) * 2400, cy + Math.sin(a) * 1500);
    ctx.lineWidth = i % 4 === 0 ? 16 : 3;
    ctx.strokeStyle = i % 4 === 0 ? 'rgba(10, 8, 20, 0.55)' : 'rgba(98, 84, 150, 0.16)';
    ctx.stroke();
  }
  for (const [grow, width, color] of [
    [1.34, 5, 'rgba(98, 84, 150, 0.2)'],
    [1.16, 30, HALL.dark],
    [1.16, 4, 'rgba(110, 95, 165, 0.45)'],
    [1.05, 26, HALL.light],
    [1.09, 3, 'rgba(125, 255, 192, 0.3)'],
  ] as const) {
    ctx.beginPath();
    eyeWindow(ctx, cx, cy, rx * grow, ry * grow);
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  ctx.restore();
  // El filo por el que entra la luz de fuera.
  ctx.beginPath();
  eyeWindow(ctx, cx, cy, rx, ry);
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(205, 222, 255, 0.7)';
  ctx.stroke();
}

const DRAWER = { w: 172, h: 104, gap: 12 } as const;

/** Una hoja que asoma de un cajon: una esquina de papel, torcida. */
function paperCorner(ctx: Ctx, x: number, y: number, size: number, angle: number, shade: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = shade;
  ctx.fillRect(-size / 2, -size * 0.7, size, size);
  ctx.strokeStyle = 'rgba(90, 70, 40, 0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-size * 0.34, -size * 0.5 + i * 9);
    ctx.lineTo(size * (0.3 - i * 0.1), -size * 0.5 + i * 9);
    ctx.stroke();
  }
  ctx.restore();
}

/** Una pared de cajones de archivo que se sale de la pantalla por arriba, con papeles asomando por todas partes. */
export function paintDrawerWall(ctx: Ctx): void {
  const { x, y, w, h } = FULL_BOX;
  ctx.fillStyle = HALL.deep;
  ctx.fillRect(x, y, w, h);
  const random = seeded(96);
  const cellW = DRAWER.w + DRAWER.gap;
  const cellH = DRAWER.h + DRAWER.gap;
  for (let row = 0; row * cellH < h + cellH; row++) {
    for (let column = 0; column * cellW < w + cellW; column++) {
      const dx = x + column * cellW;
      const dy = y - 24 + row * cellH;
      const stuffed = random() < 0.42;
      // Un cajon que no cierra: deja ver el hueco de encima, lleno de hojas.
      const ajar = stuffed ? 8 + random() * 12 : 0;
      ctx.fillStyle = '#050410';
      ctx.fillRect(dx - 4, dy - 4, DRAWER.w + 8, DRAWER.h + 8);
      if (stuffed) {
        for (let k = 0; k < 4; k++) paperCorner(ctx, dx + 24 + random() * (DRAWER.w - 48), dy + ajar + 8, 34 + random() * 22, (random() - 0.5) * 0.7, random() < 0.5 ? '#e9dfc6' : '#cfc2a2');
      }
      ctx.beginPath();
      roundRect(ctx, dx, dy + ajar, DRAWER.w, DRAWER.h - ajar, 7);
      ctx.fillStyle = vertical(ctx, dy, dy + DRAWER.h, [HALL.edge, '#3b3163', '#2a2349']);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#120e24';
      ctx.stroke();
      ctx.fillStyle = 'rgba(190, 175, 255, 0.22)';
      ctx.fillRect(dx + 8, dy + ajar + 4, DRAWER.w - 16, 3);
      // La etiqueta, en su marco de laton, y el tirador.
      const middle = dx + DRAWER.w / 2;
      ctx.fillStyle = '#a07a34';
      ctx.fillRect(middle - 32, dy + 32, 64, 26);
      ctx.fillStyle = '#e4d7b4';
      ctx.fillRect(middle - 28, dy + 36, 56, 18);
      ctx.fillStyle = 'rgba(60, 46, 30, 0.6)';
      ctx.fillRect(middle - 22, dy + 43, 18 + random() * 24, 3);
      ctx.beginPath();
      ctx.arc(middle, dy + 74, 13, 0.1, Math.PI - 0.1);
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#c89a48';
      ctx.stroke();
    }
  }
}

/** Oscurece una pared dejando la luz calida del farol alrededor de un punto. */
export function lampLight(ctx: Ctx, cx: number, cy: number, radius: number, dark: number, warm: number): void {
  const { x, y, w, h } = FULL_BOX;
  const shade = ctx.createRadialGradient(cx, cy, radius * 0.15, cx, cy, radius);
  shade.addColorStop(0, `rgba(8, 6, 18, ${dark * 0.12})`);
  shade.addColorStop(0.5, `rgba(8, 6, 18, ${dark * 0.62})`);
  shade.addColorStop(1, `rgba(8, 6, 18, ${dark})`);
  ctx.fillStyle = shade;
  ctx.fillRect(x, y, w, h);
  softSpot(ctx, cx, cy, radius * 0.72, radius * 0.6, '255, 186, 92', warm);
}

/** El farol: base y tapa de laton, el cristal con la llama dentro y el asa. Con (x, y) en el centro de su base. */
export function paintLantern(ctx: Ctx, x: number, y: number, size: number, glows: boolean): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 100, size / 100);
  if (glows) softSpot(ctx, 0, -46, 190, 170, '255, 196, 104', 0.6);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#4a3210';
  ctx.beginPath();
  ctx.arc(0, -88, 25, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  roundRect(ctx, -24, -80, 48, 64, 12);
  ctx.fillStyle = vertical(ctx, -80, -16, ['#fff6cf', '#ffd98a', '#ffb347']);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  smoothPath(ctx, [{ x: 0, y: -66 }, { x: 9, y: -40 }, { x: 0, y: -26 }, { x: -9, y: -40 }], true);
  ctx.fillStyle = '#fffdf0';
  ctx.fill();
  for (const [top, w, h] of [
    [-94, 40, 16],
    [-18, 60, 18],
  ] as const) {
    ctx.beginPath();
    roundRect(ctx, -w / 2, top, w, h, 6);
    ctx.fillStyle = vertical(ctx, top, top + h, ['#ffe9a8', '#c8923a', '#7a5216']);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// --- El papel ---------------------------------------------------------------------------------------------------------

export const INK = '#2a2c3a';

/** Lo que hay dibujado en una hoja suelta: renglones, el plano de un gusano, una torre o un engranaje. */
export type LeafKind = 0 | 1 | 2 | 3;

/** Una hoja suelta de `w` x `h`, centrada en (0, 0), con su garabato. */
export function paintLeaf(ctx: Ctx, w: number, h: number, kind: LeafKind): void {
  ctx.fillStyle = '#efe6cf';
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = 'rgba(112, 88, 48, 0.55)';
  ctx.lineWidth = Math.max(1, w * 0.018);
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1.2, w * 0.026);
  ctx.beginPath();
  if (kind === 1) {
    // Un gusano, bola a bola, como los imprime ella.
    for (let i = 0; i < 4; i++) {
      const cx = -w * 0.26 + i * w * 0.17;
      ctx.moveTo(cx + w * 0.11, -h * 0.12);
      ctx.arc(cx, -h * 0.12, w * 0.11, 0, Math.PI * 2);
    }
  } else if (kind === 2) {
    ctx.moveTo(-w * 0.13, h * 0.1);
    ctx.lineTo(0, -h * 0.38);
    ctx.lineTo(w * 0.13, h * 0.1);
    ctx.moveTo(-w * 0.2, -h * 0.08);
    ctx.lineTo(w * 0.2, -h * 0.08);
  } else if (kind === 3) {
    ctx.arc(0, -h * 0.12, w * 0.16, 0, Math.PI * 2);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.moveTo(Math.cos(a) * w * 0.16, -h * 0.12 + Math.sin(a) * w * 0.16);
      ctx.lineTo(Math.cos(a) * w * 0.25, -h * 0.12 + Math.sin(a) * w * 0.25);
    }
  }
  // Los renglones: la hoja entera si no hay dibujo; si lo hay, solo debajo.
  for (let y = kind === 0 ? -h * 0.34 : h * 0.22; y < h * 0.4; y += h * 0.11) {
    ctx.moveTo(-w * 0.34, y);
    ctx.lineTo(w * (0.34 - (Math.round(y) % 3) * 0.07), y);
  }
  ctx.stroke();
}

// --- La gente ---------------------------------------------------------------------------------------------------------

/** Un brazo que un busto alarga hacia algo: la manga (o la piel) del hombro a la muñeca y el puño que agarra. */
export interface Reach {
  readonly from: Pt;
  readonly via: Pt;
  readonly to: Pt;
  /** Hacia donde cae el puño, en radianes. */
  readonly angle: number;
  readonly colors: readonly [string, string, string];
  readonly outline: string;
  readonly width: number;
  readonly skin: Skin;
}

/** Pinta el brazo y su mano; `held`, lo que lleva agarrado, entre el dorso y los dedos. */
export function paintReach(ctx: Ctx, arm: Reach, held?: () => void): void {
  paintSleeve(ctx, arm.from, arm.via, arm.to, arm.width, arm.colors, arm.outline);
  const dx = arm.to.x - arm.via.x;
  const dy = arm.to.y - arm.via.y;
  const len = Math.hypot(dx, dy) || 1;
  paintFist(ctx, arm.to.x + (dx / len) * arm.width * 0.34, arm.to.y + (dy / len) * arm.width * 0.34, arm.width * 1.14, arm.angle, arm.skin, held);
}

/** El brazo de Ada: al aire desde el codo, con la manga corta de rayas de su camiseta. Va por debajo de su busto. */
export function paintAdaArm(ctx: Ctx, from: Pt, via: Pt, to: Pt, angle: number): void {
  const { light, mid, dark, outline } = SKINS.warm;
  paintReach(ctx, { from, via, to, angle, colors: [light, mid, dark], outline, width: 54, skin: SKINS.warm });
  // La manga llega a un tercio del brazo: el mismo arco, hasta ahi.
  const at = (p: number): Pt => ({
    x: (1 - p) ** 2 * from.x + 2 * p * (1 - p) * via.x + p * p * to.x,
    y: (1 - p) ** 2 * from.y + 2 * p * (1 - p) * via.y + p * p * to.y,
  });
  const cuff = 0.34;
  paintSleeve(ctx, from, { x: lerp(from.x, via.x, cuff), y: lerp(from.y, via.y, cuff) }, at(cuff), 74, ['#fffaf0', '#f2e8d4', '#c9b894'], outline);
  ctx.save();
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#d0685a';
  for (const p of [0.1, 0.19, 0.28]) {
    const a = at(p - 0.02);
    const b = at(p + 0.02);
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const n = { x: (-(b.y - a.y) / len) * 32, y: ((b.x - a.x) / len) * 32 };
    ctx.beginPath();
    ctx.moveTo(a.x + n.x, a.y + n.y);
    ctx.lineTo(a.x - n.x, a.y - n.y);
    ctx.stroke();
  }
  ctx.restore();
}

/** Quien se ve de espaldas, donde pisa y a que escala. Boxer mide unas 330 unidades. */
export interface FromBehind {
  readonly who: 'boxer' | 'patty' | 'ada';
  readonly x: number;
  readonly y: number;
  readonly scale: number;
  /** Un brazo estirado, en sus unidades: del hombro a la mano. */
  readonly arm?: { readonly from: Pt; readonly via: Pt; readonly to: Pt };
}

const BACK_SLEEVES = { boxer: '#26262d', patty: '#eeebe3', ada: '#f2e8d4' } as const;

/**
 * Los tres de espaldas, a contraluz: sus colores de siempre bajo una sombra morada y un borde de luz alrededor. Va en una
 * capa propia (pintada, no viva), porque la sombra y el borde salen de todo lo que haya en ella.
 */
export function paintCrewFromBehind(ctx: Ctx, crew: readonly FromBehind[], rim: string, shade: number, glows: boolean): void {
  for (const { who, x, y, scale, arm } of crew) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    if (who === 'ada') ADA_LOOK.paintBack(ctx);
    else drawWalkerBack(ctx, who, 0);
    if (arm) {
      ctx.lineCap = 'round';
      ctx.lineWidth = 20;
      ctx.strokeStyle = BACK_SLEEVES[who];
      ctx.beginPath();
      ctx.moveTo(arm.from.x, arm.from.y);
      ctx.quadraticCurveTo(arm.via.x, arm.via.y, arm.to.x, arm.to.y);
      ctx.stroke();
      const len = Math.hypot(arm.to.x - arm.via.x, arm.to.y - arm.via.y) || 1;
      ctx.beginPath();
      ctx.arc(arm.to.x + ((arm.to.x - arm.via.x) / len) * 12, arm.to.y + ((arm.to.y - arm.via.y) / len) * 12, 11, 0, Math.PI * 2);
      ctx.fillStyle = SKINS.rosy.mid;
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = `rgba(13, 10, 28, ${shade})`;
  ctx.fillRect(FULL_BOX.x, FULL_BOX.y, FULL_BOX.w, FULL_BOX.h);
  ctx.restore();
  if (!glows || !ctx.canvas) return;
  // El borde de luz: la misma capa puesta otra vez por debajo, con su halo.
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'destination-over';
  ctx.shadowColor = rim;
  ctx.shadowBlur = 7;
  ctx.drawImage(ctx.canvas, 0, 0);
  ctx.restore();
}
