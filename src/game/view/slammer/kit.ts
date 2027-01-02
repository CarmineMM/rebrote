/**
 * Lo que comparten las tres propuestas de Slammer (T-123), sin Phaser: las gafas de aviador con los ojos dentro (`goggle`), el ojo que da vueltas al
 * marearse, la boca de cada cara y el rayo de su marca. Lo demas sale del kit de la ciudad (`cityTroops/kit.ts`).
 */
import { radial, stroke, type Point } from '../bugArt';
import { circle, ellipse, type Ctx } from '../canvasKit';
import type { SlammerMood, SlammerPalette, Three } from './design';

const DARK = '#1d1030';

/** Espiral del mareo. */
function dizzySpiral(ctx: Ctx, x: number, y: number, r: number): void {
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    const a = t * Math.PI * 4.2;
    ctx.lineTo(x + Math.cos(a) * r * 0.82 * t, y + Math.sin(a) * r * 0.82 * t);
  }
  stroke(ctx, DARK, 3.4);
}

/** La pupila segun la cara: mira adelante, se afila en picado, da vueltas mareado. Va dentro de un ojo de radio `r`. */
export function pupil(ctx: Ctx, mood: SlammerMood, x: number, y: number, r: number): void {
  if (mood === 'dizzy') return dizzySpiral(ctx, x, y, r);
  const fierce = mood === 'dive' || mood === 'rage';
  const px = x - r * (fierce ? 0.42 : 0.28);
  ellipse(ctx, px, y + r * 0.06, r * (fierce ? 0.34 : 0.44), r * (fierce ? 0.5 : 0.52), DARK);
  circle(ctx, px - r * 0.12, y - r * 0.2, r * 0.17, '#ffffff');
}

/** Parpado que baja hacia delante: la mirada de quien va a por ti. */
export function lid(ctx: Ctx, x: number, y: number, r: number, color: string, outline: string, drop = 0.5): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(x - r * 1.2, y - r * (1 - drop * 2));
  ctx.lineTo(x + r * 1.2, y - r * 0.72);
  ctx.lineTo(x + r * 1.2, y - r * 1.4);
  ctx.lineTo(x - r * 1.2, y - r * 1.4);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  stroke(ctx, outline, 3);
  ctx.restore();
}

/** Un cristal de las gafas, con su aro de metal y el ojo dentro. */
export function goggle(ctx: Ctx, mood: SlammerMood, x: number, y: number, r: number, p: SlammerPalette): void {
  circle(ctx, x, y, r + 5.5, p.outline);
  ctx.beginPath();
  ctx.arc(x, y, r + 3, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, x, y, r + 4, p.metal);
  ctx.fill();
  circle(ctx, x, y, r, p.outline);
  ctx.beginPath();
  ctx.arc(x, y, r - 1.8, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, x, y, r, p.lens);
  ctx.fill();
  pupil(ctx, mood, x, y, r * 0.88);
  if (mood === 'rage' || mood === 'dive') lid(ctx, x, y, r - 1.5, p.gear[1], p.outline, mood === 'rage' ? 0.5 : 0.36);
  ctx.beginPath();
  ctx.arc(x, y, r * 0.7, Math.PI * 1.12, Math.PI * 1.42);
  ctx.lineCap = 'round';
  stroke(ctx, 'rgba(255, 255, 255, 0.85)', 3);
}

/** La boca de cada cara, en `at`: sonrisa de listo, dientes al lanzarse, abierta hablando y con la lengua fuera mareado. */
export function mouth(ctx: Ctx, mood: SlammerMood, { x, y }: Point, k: number, outline: string): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (mood === 'idle') {
    ctx.beginPath();
    ctx.moveTo(x - 9 * k, y - 2 * k);
    ctx.quadraticCurveTo(x - 1 * k, y + 8 * k, x + 11 * k, y - 4 * k);
    stroke(ctx, outline, 3.4);
    ctx.beginPath();
    ctx.moveTo(x - 4 * k, y + 1.5 * k);
    ctx.lineTo(x - 2 * k, y + 8 * k);
    ctx.lineTo(x + 2 * k, y + 2.6 * k);
    ctx.closePath();
    ctx.fillStyle = '#fffaf3';
    ctx.fill();
    stroke(ctx, outline, 2);
    return;
  }
  if (mood === 'dizzy') {
    ctx.beginPath();
    ctx.moveTo(x - 11 * k, y);
    ctx.quadraticCurveTo(x - 6 * k, y - 6 * k, x - 1 * k, y);
    ctx.quadraticCurveTo(x + 4 * k, y + 6 * k, x + 10 * k, y);
    stroke(ctx, outline, 3.4);
    ctx.beginPath();
    ctx.ellipse(x + 3 * k, y + 8 * k, 4.6 * k, 6.4 * k, 0.2, 0, Math.PI * 2);
    ctx.fillStyle = '#ff8fa3';
    ctx.fill();
    stroke(ctx, outline, 2.4);
    return;
  }
  const open = mood === 'talk' ? 11 : 8;
  ctx.beginPath();
  ctx.moveTo(x - 12 * k, y - 4 * k);
  ctx.quadraticCurveTo(x, y - 1 * k, x + 12 * k, y - 6 * k);
  ctx.quadraticCurveTo(x + 7 * k, y + open * k, x - 3 * k, y + open * k);
  ctx.quadraticCurveTo(x - 11 * k, y + (open - 3) * k, x - 12 * k, y - 4 * k);
  ctx.closePath();
  ctx.fillStyle = '#5c1838';
  ctx.fill();
  if (mood !== 'talk') {
    ctx.save();
    ctx.clip();
    ctx.beginPath();
    for (let i = 0; i <= 5; i++) ctx.lineTo(x + (-12 + i * 5) * k, y + (i % 2 ? 3.4 : -2.5) * k);
    ctx.lineTo(x + 13 * k, y - 8 * k);
    ctx.lineTo(x - 13 * k, y - 8 * k);
    ctx.closePath();
    ctx.fillStyle = '#fffaf3';
    ctx.fill();
    ctx.restore();
  } else ellipse(ctx, x - 1 * k, y + 7 * k, 5 * k, 3.4 * k, '#ff8fa3');
  ctx.beginPath();
  ctx.moveTo(x - 12 * k, y - 4 * k);
  ctx.quadraticCurveTo(x, y - 1 * k, x + 12 * k, y - 6 * k);
  ctx.quadraticCurveTo(x + 7 * k, y + open * k, x - 3 * k, y + open * k);
  ctx.quadraticCurveTo(x - 11 * k, y + (open - 3) * k, x - 12 * k, y - 4 * k);
  ctx.closePath();
  stroke(ctx, outline, 3.2);
}

/** Su marca: un rayo de `h` de alto centrado en `x`, `y`. */
export function bolt(ctx: Ctx, x: number, y: number, h: number, colors: Three, outline: string, angle = 0): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const u = h / 20;
  ctx.beginPath();
  for (const [bx, by] of [[3, -10], [-6, 2], [-0.5, 2], [-3, 10], [6, -2.5], [0.5, -2.5]] as const) ctx.lineTo(bx * u, by * u);
  ctx.closePath();
  ctx.lineJoin = 'round';
  stroke(ctx, outline, 5 * Math.min(1, u));
  ctx.fillStyle = colors[0];
  ctx.fill();
  ctx.restore();
}
