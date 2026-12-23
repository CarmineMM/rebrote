/**
 * Arte del reinicio (T-100), sin Phaser: la sombra de Sasser con sus farolillos, el simbolo de "en espera" y el aro de quien ya se levanto.
 *
 * Sasser va PROVISIONAL (SS-10 se decide en T-101): un gusano a contraluz que se arquea sobre el tablero, sin cara ni detalles, con ocho
 * farolillos en el lomo (`LANTERNS`), que se encienden todos al empezar a contar y se apagan de uno en uno.
 *
 * El ambar es de sus farolillos y de todo lo que hace: el borde de las siluetas, su simbolo y el aro de quien se levanta. No es el rojo
 * de la casilla de Chernobyl ni el lila de las marcas de Nimda. La silueta de cada tropa no se dibuja aqui: sale de las piezas de su foto
 * (`rebootTextures.ts`). Medidas en pixeles de diseno, con 160 por casilla.
 */
import { circle, ellipse, type Ctx } from './canvasKit';

export const REBOOT_INK = { fill: '#16122a', edge: '#ffc24d', soft: '#ffe3a1', deep: '#8a5a12', spent: '#8f8aa0' } as const;

/** Lienzos de cada pieza. La sombra de Sasser, con los pies en `footY`; la silueta, tumbada y centrada en `cx`, `cy`. */
export const REBOOT_SIZE = {
  shade: { width: 330, height: 290, footY: 268 },
  lantern: { width: 44, height: 56 },
  fallen: { width: 330, height: 180, cx: 150, cy: 112 },
  standby: { width: 56, height: 56 },
  ring: { width: 170, height: 170 },
} as const;

/** Lo que se aplasta una tropa para verse tumbada en el suelo, y el grueso de su borde. */
export const FALLEN = { squash: 0.52, edge: 5 } as const;

/** El arco del lomo: el centro de la elipse por la que va, sus radios y su angulo en la cola (bajo el suelo, a la derecha) y en la cabeza. */
const SPINE = { x: 188, y: 236, rx: 98, ry: 134, tail: 0.05 * Math.PI, head: -0.84 * Math.PI } as const;

function spine(t: number): { x: number; y: number; r: number; angle: number } {
  const angle = SPINE.tail + t * (SPINE.head - SPINE.tail);
  return { x: SPINE.x + Math.cos(angle) * SPINE.rx, y: SPINE.y + Math.sin(angle) * SPINE.ry, r: 33 + Math.sin(t * Math.PI) * 9, angle };
}

/** Donde va cada farolillo, en el lienzo de la sombra, de la cabeza a la cola: el primero en apagarse es el de la cola. */
export const LANTERNS: ReadonlyArray<{ readonly x: number; readonly y: number; readonly angle: number }> = Array.from({ length: 8 }, (_, i) => {
  const { x, y, r, angle } = spine(0.87 - (i / 7) * 0.71);
  // Hacia fuera del arco.
  const [ox, oy] = [Math.cos(angle) / SPINE.rx, Math.sin(angle) / SPINE.ry];
  const length = Math.hypot(ox, oy);
  const [nx, ny] = [ox / length, oy / length];
  return { x: x + nx * (r - 2), y: y + ny * (r - 2), angle: (Math.atan2(nx, -ny) * 180) / Math.PI };
});

/** La sombra de Sasser: anillos oscuros con un filo de luz por arriba, y la cabeza, mas grande y agachada hacia el tablero. */
export function paintSasserShade(ctx: Ctx): void {
  const rings = Array.from({ length: 11 }, (_, i) => spine(i / 10));
  const head = rings[rings.length - 1];
  const shapes = [...rings.slice(0, -1), { x: head.x - 12, y: head.y - 8, r: 49 }];
  const { footY } = REBOOT_SIZE.shade;
  ellipse(ctx, 176, footY - 2, 138, 15, 'rgba(8, 5, 18, 0.55)');
  ctx.save();
  // Lo que queda bajo el suelo no se ve: asoma de la tierra.
  ctx.beginPath();
  ctx.rect(0, 0, REBOOT_SIZE.shade.width, footY);
  ctx.clip();
  for (const { x, y, r } of shapes) circle(ctx, x, y, r + 4, '#e79a3c');
  for (const { x, y, r } of shapes) {
    const g = ctx.createLinearGradient(x, y - r, x, y + r);
    g.addColorStop(0, '#3a2c58');
    g.addColorStop(0.45, '#231a3b');
    g.addColorStop(1, '#130e22');
    circle(ctx, x, y + 1.5, r, g);
  }
  // Las costuras entre anillos, para que se lea un gusano y no un tunel.
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(8, 5, 18, 0.7)';
  ctx.lineWidth = 4;
  for (let i = 1; i < shapes.length - 1; i++) {
    const [a, b] = [shapes[i - 1], shapes[i]];
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    ctx.beginPath();
    ctx.arc((a.x + b.x) / 2 - Math.cos(angle) * 14, (a.y + b.y) / 2 - Math.sin(angle) * 14, b.r * 0.92, angle - 0.7, angle + 0.7);
    ctx.stroke();
  }
  ctx.restore();
  // Dos antenas romas en la cabeza.
  ctx.strokeStyle = '#231a3b';
  ctx.lineWidth = 8;
  for (const dx of [-30, -4]) {
    ctx.beginPath();
    ctx.moveTo(head.x + dx, head.y - 48);
    ctx.quadraticCurveTo(head.x + dx - 6, head.y - 70, head.x + dx - 20, head.y - 76);
    ctx.stroke();
  }
}

/** Un farolillo de papel sobre su palo, encendido o apagado. Los pies del palo, en el centro de abajo. */
export function paintLantern(ctx: Ctx, lit: boolean): void {
  const { width, height } = REBOOT_SIZE.lantern;
  const cx = width / 2;
  ctx.fillStyle = '#130e22';
  ctx.fillRect(cx - 2.5, height - 16, 5, 16);
  const [x, y] = [cx, 24];
  const g = ctx.createRadialGradient(x, y + 2, 2, x, y, 19);
  g.addColorStop(0, lit ? '#fffbe6' : '#6a6480');
  g.addColorStop(0.5, lit ? '#ffd56b' : '#4a4460');
  g.addColorStop(1, lit ? '#f08c1e' : '#2c2740');
  ctx.beginPath();
  ctx.ellipse(x, y, 17, 15.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#1a1230';
  ctx.stroke();
  // Las varillas del papel.
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = lit ? 'rgba(150, 70, 10, 0.55)' : 'rgba(16, 10, 30, 0.6)';
  for (const dy of [-6, 0, 6]) {
    ctx.beginPath();
    ctx.moveTo(x - 14, y + dy);
    ctx.quadraticCurveTo(x, y + dy + 3, x + 14, y + dy);
    ctx.stroke();
  }
  ctx.fillStyle = '#1a1230';
  ctx.fillRect(x - 8, 5, 16, 5);
  ctx.fillRect(x - 8, 37, 16, 5);
}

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
