/**
 * Ada de espaldas para los planos de la torre vacia (T-096): el peto con los tirantes cruzados, la camiseta de rayas y los
 * dos moños con sus lapices. Boxer y Patty de espaldas ya estan en `leavingArt.ts`. Canvas 2D sin Phaser.
 */
import { type Ctx, roundRect, vertical } from './geometry';

const DENIM = ['#6f9de0', '#3a64a4'] as const;
const DENIM_LINE = '#1a2f55';
const TEE = '#f2e8d4';
const HAIR = '#6a3f24';
const HAIR_LINE = '#26140a';
const SKIN = '#e8b994';

/** Con los pies en (0, 0), como `drawWalkerBack`; mide unas 285 unidades: es la mas baja de los tres. */
function paintBack(ctx: Ctx): void {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Perneras anchas y botas.
  for (const side of [-1, 1]) {
    ctx.strokeStyle = DENIM[1];
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(side * 14, -100);
    ctx.lineTo(side * 16, -14);
    ctx.stroke();
    ctx.fillStyle = '#5a3518';
    ctx.beginPath();
    ctx.ellipse(side * 17, -5, 16, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Los brazos: manga corta de rayas y el antebrazo al aire.
  for (const side of [-1, 1]) {
    ctx.strokeStyle = SKIN;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(side * 38, -176);
    ctx.lineTo(side * 42, -128);
    ctx.stroke();
    ctx.strokeStyle = TEE;
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(side * 30, -200);
    ctx.lineTo(side * 38, -174);
    ctx.stroke();
  }
  // La camiseta, con sus rayas.
  ctx.beginPath();
  roundRect(ctx, -34, -214, 68, 80, 18);
  ctx.fillStyle = TEE;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#c4574a';
  for (const y of [-204, -190, -176]) ctx.fillRect(-40, y, 80, 5);
  ctx.restore();
  // El peto: la parte de abajo y los tirantes, que se cruzan.
  ctx.beginPath();
  roundRect(ctx, -36, -162, 72, 72, 12);
  ctx.fillStyle = vertical(ctx, -162, -90, DENIM);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = DENIM_LINE;
  ctx.stroke();
  ctx.lineWidth = 11;
  ctx.strokeStyle = DENIM[1];
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 22, -210);
    ctx.lineTo(side * -14, -156);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, -180, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#e0b04a';
  ctx.fill();
  // Cuello, cabeza y los dos moños, con un lapiz clavado en cada uno.
  ctx.fillStyle = SKIN;
  ctx.fillRect(-8, -228, 16, 18);
  for (const [side, pencil] of [
    [-1, '#f2c832'],
    [1, '#4fb45a'],
  ] as const) {
    ctx.strokeStyle = pencil;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(side * 14, -270);
    ctx.lineTo(side * 44, -296);
    ctx.stroke();
  }
  ctx.fillStyle = HAIR;
  ctx.strokeStyle = HAIR_LINE;
  ctx.lineWidth = 2.5;
  for (const [x, y, r] of [
    [0, -248, 31],
    [-23, -279, 14],
    [23, -280, 14],
  ] as const) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // La raya del pelo y la correa de las gafas.
  ctx.beginPath();
  ctx.moveTo(0, -278);
  ctx.lineTo(0, -222);
  ctx.stroke();
  ctx.strokeStyle = '#a8682e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-30, -254);
  ctx.quadraticCurveTo(0, -246, 30, -254);
  ctx.stroke();
  ctx.restore();
}

export const ADA_LOOK = { paintBack } as const;
