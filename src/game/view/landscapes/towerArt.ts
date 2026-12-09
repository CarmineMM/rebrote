import { type Ctx, ellipse } from '../canvasKit';

/**
 * La torre de la IA a lo lejos (T-054): la misma del destino final de la ruta de brotes (`FinalSpire` en `RouteMap.tsx`),
 * una aguja oscura con dos brazos y un ojo de neon cerca de la punta. Sale en los paisajes de afuera, detras de las colinas,
 * y se ve azulada por la distancia. El ojo es otra textura para que lata y parpadee (`ambience.ts`). Sin Phaser.
 *
 * Medidas de diseno: la textura de la torre mide `width` x `height` con el pie en el centro de abajo; el ojo esta a `eyeY`
 * por encima del pie. `halo` es el lado del brillo del ojo.
 */
export const TOWER_LOOK = {
  width: 150,
  height: 430,
  eyeY: 318,
  eye: { width: 34, height: 22 },
  halo: 120,
} as const;

const BODY = { dark: '#4b4466', mid: '#5d567a', light: '#7a7397', edge: '#3a3352' };
const NEON = '#7dffc0';

/** La aguja: cuerpo que se estrecha, punta, dos brazos con lucecitas y pistas de neon que suben. */
export function paintTower(ctx: Ctx): void {
  const { width: w, height: h } = TOWER_LOOK;
  const cx = w / 2;
  const tip = 8;
  const eyeY = h - TOWER_LOOK.eyeY;
  // Cuerpo: ancho abajo, se estrecha hasta el ojo y luego la punta.
  const body = ctx.createLinearGradient(cx - 30, 0, cx + 30, 0);
  body.addColorStop(0, BODY.light);
  body.addColorStop(0.45, BODY.mid);
  body.addColorStop(1, BODY.dark);
  ctx.beginPath();
  ctx.moveTo(cx - 30, h);
  ctx.lineTo(cx - 17, eyeY + 40);
  ctx.lineTo(cx - 12, eyeY - 6);
  ctx.lineTo(cx, tip);
  ctx.lineTo(cx + 12, eyeY - 6);
  ctx.lineTo(cx + 17, eyeY + 40);
  ctx.lineTo(cx + 30, h);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = BODY.edge;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Brazos: dos travesanos con una lucecita en cada punta.
  for (const [y, half] of [
    [h - 150, 62],
    [h - 228, 46],
  ] as const) {
    ctx.fillStyle = BODY.dark;
    ctx.beginPath();
    ctx.moveTo(cx - half, y);
    ctx.lineTo(cx + half, y);
    ctx.lineTo(cx + half - 8, y + 8);
    ctx.lineTo(cx - half + 8, y + 8);
    ctx.closePath();
    ctx.fill();
    for (const side of [-1, 1]) ellipse(ctx, cx + side * (half - 3), y - 1, 3, 3, NEON);
  }

  // Pistas de neon que suben por el cuerpo hasta el ojo.
  ctx.strokeStyle = 'rgba(125, 255, 192, 0.55)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (const [x0, x1] of [
    [-14, -6],
    [12, 5],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(cx + x0, h - 6);
    ctx.lineTo(cx + x0, h - 110);
    ctx.lineTo(cx + x1, h - 170);
    ctx.lineTo(cx + x1, eyeY + 22);
    ctx.stroke();
  }

  // Cuenca del ojo, oscura: el ojo (otra textura) se pinta encima.
  ellipse(ctx, cx, eyeY, TOWER_LOOK.eye.width * 0.62, TOWER_LOOK.eye.height * 0.62, '#1d1830');
  // Antena con su luz.
  ctx.strokeStyle = BODY.edge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, tip + 2);
  ctx.lineTo(cx, 0);
  ctx.stroke();
}

/** El ojo de la torre: una almendra de neon con la pupila oscura, como los ojos de la IA (`04-historia.md`). */
export function paintTowerEye(ctx: Ctx): void {
  const { width: w, height: h } = TOWER_LOOK.eye;
  const cx = w / 2;
  const cy = h / 2;
  ctx.beginPath();
  ctx.moveTo(1, cy);
  ctx.quadraticCurveTo(cx, -h * 0.25, w - 1, cy);
  ctx.quadraticCurveTo(cx, h * 1.25, 1, cy);
  ctx.closePath();
  const iris = ctx.createRadialGradient(cx, cy, 1, cx, cy, w / 2);
  iris.addColorStop(0, '#e9fff4');
  iris.addColorStop(0.35, NEON);
  iris.addColorStop(1, '#39e58c');
  ctx.fillStyle = iris;
  ctx.fill();
  ellipse(ctx, cx, cy, 3.2, 5.2, '#10251a');
  ellipse(ctx, cx - 3, cy - 3, 1.6, 1.4, 'rgba(255, 255, 255, 0.9)');
}
