/**
 * Los escudos de Melissa (T-065, ML-01), uno por propuesta, sin Phaser: el sobre gigante con su lacre (A), el panal de siete
 * celdas (B) y el buzon de pie (C). Separado de `melissaArt.ts`, del que usa los colores y las utilidades de dibujo; lo registra
 * `sleeperTextures.ts`. Plantado en el suelo, se coloca por su base.
 */
import { type Ctx, circle, ellipse } from './canvasKit';
import { BEE, MELISSA_SIZE, POST, envelopeIcon, linear, radial, roundRect, shine, stroke, tube, type MelissaDesign, type Point } from './melissaArt';

/** Sobre (A): un sobre gigante de pie, con la solapa, el lacre rojo, el sello y las lineas de la direccion. */
function paintEnvelopeShield(ctx: Ctx): void {
  const [l, t, w, h] = [-70, -192, 140, 184];
  // Canto, para que tenga cuerpo.
  roundRect(ctx, l + 7, t - 5, w, h, 8);
  ctx.fillStyle = POST.paperDark;
  ctx.fill();
  stroke(ctx, POST.paperEdge, 3);
  roundRect(ctx, l, t, w, h, 8);
  ctx.fillStyle = linear(ctx, l, t, l + w, t + h, [POST.paper, '#f6e7c4', POST.paperDark]);
  ctx.fill();
  stroke(ctx, POST.paperEdge, 3.4);
  // Pliegues de abajo y solapa de arriba.
  ctx.beginPath();
  ctx.moveTo(l + 4, t + h - 4);
  ctx.lineTo(-6, -92);
  ctx.moveTo(l + w - 4, t + h - 4);
  ctx.lineTo(6, -92);
  stroke(ctx, 'rgba(138, 106, 58, 0.45)', 2.4);
  ctx.beginPath();
  ctx.moveTo(l + 3, t + 4);
  ctx.lineTo(0, -92);
  ctx.lineTo(l + w - 3, t + 4);
  ctx.closePath();
  ctx.fillStyle = 'rgba(226, 204, 152, 0.6)';
  ctx.fill();
  stroke(ctx, POST.paperEdge, 3);
  // Sello arriba a la derecha: bordes dentados y una florecita.
  ctx.save();
  ctx.translate(40, -168);
  ctx.rotate(0.08);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-14, -16, 28, 32);
  ctx.fillStyle = '#ffffff';
  for (let i = -14; i <= 14; i += 7) {
    circle(ctx, i, -16, 2.6, '#f6e7c4');
    circle(ctx, i, 16, 2.6, '#f6e7c4');
  }
  ctx.fillStyle = '#9fd6f2';
  ctx.fillRect(-10, -12, 20, 24);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    circle(ctx, Math.cos(a) * 5, -2 + Math.sin(a) * 5, 3.4, '#ff9ec2');
  }
  circle(ctx, 0, -2, 2.6, '#ffd23f');
  ctx.restore();
  // Lineas de la direccion.
  for (const [y, len] of [
    [-48, 74],
    [-34, 58],
    [-20, 82],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(-52, y);
    ctx.lineTo(-52 + len, y);
    stroke(ctx, 'rgba(90, 110, 150, 0.55)', 3);
  }
  // Lacre: una gota ondulada con un hexagono grabado.
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const r = 24 + Math.sin(a * 8) * 2.4;
    const px = Math.cos(a) * r;
    const py = -96 + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = radial(ctx, 0, -96, 24, ['#ff8a7a', POST.wax, POST.waxDark]);
  ctx.fill();
  stroke(ctx, POST.waxDark, 2.6);
  ctx.beginPath();
  ctx.arc(0, -96, 15, 0, Math.PI * 2);
  stroke(ctx, 'rgba(120, 10, 10, 0.6)', 2.4);
  hexagonPath(ctx, 0, -96, 8);
  stroke(ctx, 'rgba(255, 190, 170, 0.8)', 2.4);
  shine(ctx, -8, -106, 7, 3, 0.6);
  shine(ctx, l + 24, t + 22, 18, 7, 0.5);
}

function hexagonPath(ctx: Ctx, x: number, y: number, r: number): void {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 3;
    if (i === 0) ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    else ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath();
}

/** Panal (B): siete celdas de miel en un hexagono grande, sobre dos patitas de madera, con una gota que cuelga. */
function paintHoneycombShield(ctx: Ctx): void {
  const r = 30;
  const dx = Math.sqrt(3) * r;
  const cells: readonly Point[] = [
    { x: 0, y: -104 },
    { x: -dx, y: -104 },
    { x: dx, y: -104 },
    { x: -dx / 2, y: -104 - r * 1.5 },
    { x: dx / 2, y: -104 - r * 1.5 },
    { x: -dx / 2, y: -104 + r * 1.5 },
    { x: dx / 2, y: -104 + r * 1.5 },
  ];
  // Patitas de madera.
  for (const x of [-30, 30]) {
    tube(ctx, () => {
      ctx.beginPath();
      ctx.moveTo(x, -40);
      ctx.lineTo(x * 1.2, -2);
    }, '#b8743a', '#6b3d08', 7);
  }
  // Fondo de cera, por detras de las celdas.
  for (const c of cells) {
    hexagonPath(ctx, c.x, c.y, r + 5);
    ctx.fillStyle = '#fff3c4';
    ctx.fill();
    stroke(ctx, BEE.outline, 4);
  }
  cells.forEach((c, i) => {
    hexagonPath(ctx, c.x, c.y, r - 3);
    const capped = i === 3 || i === 6;
    ctx.fillStyle = capped ? radial(ctx, c.x, c.y, r, ['#fff6d6', '#ffe8a0', '#f0c860']) : radial(ctx, c.x, c.y, r, ['#ffe08a', '#f5b52e', '#c87a0c']);
    ctx.fill();
    stroke(ctx, '#e8b040', 2);
    if (!capped) shine(ctx, c.x - 8, c.y - 10, 7, 3, 0.7);
  });
  // La gota que cuelga de la celda de abajo.
  ctx.beginPath();
  ctx.moveTo(dx / 2 - 6, -104 + r * 2.4);
  ctx.quadraticCurveTo(dx / 2 - 4, -24, dx / 2 + 2, -20);
  ctx.quadraticCurveTo(dx / 2 + 10, -24, dx / 2 + 8, -104 + r * 2.4);
  ctx.closePath();
  ctx.fillStyle = '#f5a51e';
  ctx.fill();
  stroke(ctx, '#c87a0c', 2);
  circle(ctx, dx / 2 + 2, -22, 6, '#f5a51e');
  circle(ctx, dx / 2, -24, 2, 'rgba(255, 255, 255, 0.8)');
}

/** Buzon (C): de pie, con la tapa redonda, la ranura con una carta asomando, la banderita levantada y su pata. */
function paintMailboxShield(ctx: Ctx): void {
  // Pata.
  roundRect(ctx, -12, -36, 24, 36, 4);
  ctx.fillStyle = linear(ctx, -12, -36, 12, 0, ['#8a8f98', '#5d636e', '#3c414a']);
  ctx.fill();
  stroke(ctx, '#2a2e36', 2.6);
  // Cuerpo con la tapa redonda.
  const body = () => {
    ctx.beginPath();
    ctx.moveTo(-64, -36);
    ctx.lineTo(-64, -124);
    ctx.arc(0, -124, 64, Math.PI, 0);
    ctx.lineTo(64, -36);
    ctx.closePath();
  };
  body();
  ctx.fillStyle = linear(ctx, -64, -188, 64, -36, ['#7fe6d6', '#2fa597', '#1c7a70']);
  ctx.fill();
  stroke(ctx, '#145a52', 3.4);
  // Puertecita y remaches.
  roundRect(ctx, -46, -96, 92, 52, 8);
  stroke(ctx, 'rgba(20, 90, 82, 0.7)', 2.6);
  for (const [x, y] of [
    [-38, -88],
    [38, -88],
    [-38, -52],
    [38, -52],
  ] as const) {
    circle(ctx, x, y, 3, '#bff3ea');
  }
  roundRect(ctx, -20, -76, 40, 16, 4);
  ctx.fillStyle = '#e8fffa';
  ctx.fill();
  stroke(ctx, '#145a52', 2);
  // La ranura, con una carta asomando.
  roundRect(ctx, -42, -132, 84, 14, 6);
  ctx.fillStyle = '#0f3a35';
  ctx.fill();
  ctx.save();
  ctx.translate(-6, -134);
  ctx.rotate(-0.12);
  envelopeIcon(ctx, -18, -16, 38, 24);
  ctx.restore();
  // La banderita, levantada.
  tube(ctx, () => {
    ctx.beginPath();
    ctx.moveTo(66, -96);
    ctx.lineTo(66, -150);
  }, '#d8dde4', '#3c414a', 3);
  ctx.beginPath();
  ctx.moveTo(66, -150);
  ctx.lineTo(96, -150);
  ctx.lineTo(96, -132);
  ctx.lineTo(66, -132);
  ctx.closePath();
  ctx.fillStyle = POST.wax;
  ctx.fill();
  stroke(ctx, POST.waxDark, 2.4);
  shine(ctx, -34, -160, 16, 7, 0.55);
}

/** El escudo de la propuesta `design`, plantado en el suelo: se coloca por su base. */
export function paintMelissaShield(ctx: Ctx, design: MelissaDesign): void {
  const { footX, footY } = MELISSA_SIZE.shield;
  ctx.save();
  ctx.translate(footX, footY);
  // Un poco de tierra removida en la base.
  ellipse(ctx, 0, -2, 52, 8, 'rgba(90, 60, 30, 0.35)');
  if (design === 'envelope') paintEnvelopeShield(ctx);
  else if (design === 'honeycomb') paintHoneycombShield(ctx);
  else paintMailboxShield(ctx);
  ctx.restore();
}
