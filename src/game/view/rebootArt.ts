/**
 * Arte del reinicio (T-100), sin Phaser: el simbolo de "en espera" de cada silueta y el aro de quien ya se levanto. Sasser, que es quien
 * cuenta, se dibuja en `sasserArt.ts` (T-101).
 *
 * El ambar es de sus luces y de todo lo que hace: el borde de las siluetas, su simbolo y el aro de quien se levanta. No es el rojo
 * de la casilla de Chernobyl ni el lila de las marcas de Nimda. La silueta de cada tropa no se dibuja aqui: sale de las piezas de su foto
 * (`rebootTextures.ts`). Medidas en pixeles de diseno, con 160 por casilla.
 */
import { circle, type Ctx } from './canvasKit';

export const REBOOT_INK = { fill: '#16122a', edge: '#ffc24d', soft: '#ffe3a1', deep: '#8a5a12', spent: '#8f8aa0' } as const;

/** Lienzos de cada pieza. La silueta, tumbada y centrada en `cx`, `cy`. */
export const REBOOT_SIZE = {
  fallen: { width: 330, height: 180, cx: 150, cy: 112 },
  standby: { width: 56, height: 56 },
  ring: { width: 170, height: 170 },
} as const;

/** Lo que se aplasta una tropa para verse tumbada en el suelo, y el grueso de su borde. */
export const FALLEN = { squash: 0.52, edge: 5 } as const;

/** El simbolo de encender, el de "en espera" de cualquier aparato. Gastado (`spent`), gris y tachado: ya no volvera. */
export function paintStandby(ctx: Ctx, spent: boolean): void {
  const c = REBOOT_SIZE.standby.width / 2;
  circle(ctx, c, c, 25, '#130e22');
  circle(ctx, c, c, 22, spent ? '#57516d' : REBOOT_INK.edge);
  circle(ctx, c, c, 18.5, spent ? '#35304a' : '#2a1f3f');
  ctx.lineCap = 'round';
  ctx.lineWidth = 4.6;
  ctx.strokeStyle = spent ? '#b9b4cb' : REBOOT_INK.soft;
  ctx.beginPath();
  ctx.arc(c, c + 1.5, 9.5, -Math.PI * 0.28, Math.PI * 1.28);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(c, c - 11);
  ctx.lineTo(c, c - 1);
  ctx.stroke();
  if (!spent) return;
  for (const [color, width] of [['#130e22', 9], ['#ff8f8f', 4.6]] as const) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(c - 13, c + 13);
    ctx.lineTo(c + 13, c - 13);
    ctx.stroke();
  }
}

/** Aro a rayas en el suelo, bajo quien ya se levanto una vez. De frente: la vista lo tumba. */
export function paintRisenRing(ctx: Ctx): void {
  const c = REBOOT_SIZE.ring.width / 2;
  const dashes = 9;
  const step = (Math.PI * 2) / dashes;
  ctx.lineCap = 'round';
  for (const [color, width] of [['#1a1230', 17], [REBOOT_INK.edge, 9]] as const) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    for (let i = 0; i < dashes; i++) {
      ctx.beginPath();
      ctx.arc(c, c, 70, i * step, i * step + step * 0.55);
      ctx.stroke();
    }
  }
}
