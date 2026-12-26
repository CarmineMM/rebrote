/**
 * Arte de lo que duerme Blaster (T-110), sin Phaser: el parpado que cierra el ojo de la disparadora, uno por variante (`paintNapLid`), y la
 * burbuja del sueno, con su luna (`paintNapBubble`). Alrededor de la burbuja, `napView.ts` pinta lo que le queda.
 */
import { type Ctx, circle } from './canvasKit';
import { radial, stroke } from './bugArt';
import type { ShooterVariant } from './shooters/design';
import { SHOOTER_COLORS } from './shooters/kit';

/** `eyeRx`: el ancho del ojo para el que esta pintado el parpado; la vista lo ajusta al de cada disparadora. */
export const NAP_SIZE = {
  lid: { width: 44, height: 48, eyeRx: 14 },
  bubble: { width: 84, height: 96, cx: 42, cy: 38, r: 24 },
} as const;

export const NAP_TEX = { bubble: 'nap-bubble', lid: (variant: ShooterVariant) => `nap-lid-${variant}` } as const;

export const NAP_COLORS = { night: ['#8f8ad6', '#554c9c', '#322a66'], edge: '#1f1a45', moon: '#fff3c4', star: '#ffffff' } as const;

/** El color del parpado: el del cuerpo o, en la de escudo, el de la corteza clara de la cara. */
const lidColors = (variant: ShooterVariant): readonly [string, string, string] => (variant === 'shield' ? ['#fff3d8', '#efd5a4', '#d3ad74'] : SHOOTER_COLORS[variant].body);

/** El ojo cerrado: el parpado entero, la raya en arco y tres pestanas. */
export function paintNapLid(ctx: Ctx, variant: ShooterVariant): void {
  const { width, height } = NAP_SIZE.lid;
  ctx.translate(width / 2, height / 2);
  const { outline } = SHOOTER_COLORS[variant];
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 18, 0, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, 0, 0, 18, lidColors(variant));
  ctx.fill();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-13, 3);
  ctx.quadraticCurveTo(0, 15, 13, 3);
  stroke(ctx, outline, 3.6);
  for (const [x, y, dx, dy] of [[-8, 8, -3.5, 5], [0, 9.5, 0, 6], [8, 8, 3.5, 5]] as const) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + dx, y + dy);
    stroke(ctx, outline, 2.6);
  }
}

/** Burbuja redonda de noche con una luna y dos estrellas, y dos burbujitas que bajan hacia la cabeza. */
export function paintNapBubble(ctx: Ctx): void {
  const { cx, cy, r } = NAP_SIZE.bubble;
  ctx.translate(cx, cy);
  for (const [x, y, size] of [[-9, 38, 6.5], [-16, 51, 4]] as const) {
    circle(ctx, x, y, size + 2.2, NAP_COLORS.edge);
    circle(ctx, x, y, size, NAP_COLORS.night[0]);
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, 0, 0, r, NAP_COLORS.night);
  ctx.fill();
  stroke(ctx, NAP_COLORS.edge, 3.4);
  // La luna: un gajo, de punta a punta.
  ctx.beginPath();
  ctx.moveTo(4, -14);
  ctx.bezierCurveTo(-19, -14, -19, 15, 4, 14);
  ctx.bezierCurveTo(-6, 8, -6, -8, 4, -14);
  ctx.closePath();
  ctx.fillStyle = NAP_COLORS.moon;
  ctx.fill();
  circle(ctx, 10, -6, 2.4, NAP_COLORS.star);
  circle(ctx, 13, 6, 1.7, NAP_COLORS.star);
}
