/**
 * Arte de los ingenios de Ada (T-081): la rueda dentada y una estrella de los abrojos, pintados con Canvas 2D sin Phaser,
 * en medidas de diseño. Son de Ada, como la ballesta: madera, cuerda y metal, sin chips, sin motor ni luces y sin cara (no
 * son plantas). Dos propuestas de cada uno para que Carmine elija (IG-09, `/proposals/artilugios.html`); el juego pinta las
 * de `WHEEL_DESIGN` y `CALTROP_DESIGN`.
 * - Rueda: a) `brass`, un engranaje de laton tan alto como una tropa, con cinco huecos, cubo de acero y un lazo coral; b)
 *   `wooden`, una rueda de tablas con dientes de hierro remachados y un aro de hierro.
 * - Abrojos: a) `star`, una estrella de chapa de cuatro puntas, doblada, con una punta hacia arriba; b) `nails`, tres clavos
 *   soldados en cruz, con la punta de uno hacia arriba.
 * Se ven de frente (la rueda rueda hacia la derecha, de cara a la camara) y la estrella, tumbada en el suelo desde arriba.
 */

type Ctx = CanvasRenderingContext2D;

export type WheelDesign = 'brass' | 'wooden';
export type CaltropDesign = 'star' | 'nails';

export const WHEEL_DESIGNS: readonly WheelDesign[] = ['brass', 'wooden'];
export const CALTROP_DESIGNS: readonly CaltropDesign[] = ['star', 'nails'];

/** Las del juego (IG-09): las a), elegidas por Carmine el 17 dic 2026. */
export const WHEEL_DESIGN: WheelDesign = 'brass';
export const CALTROP_DESIGN: CaltropDesign = 'star';

/** La rueda: un disco cuadrado con el eje en el centro. `radius`, hasta la punta de los dientes. */
export const GEAR_WHEEL_SIZE = { width: 176, height: 176, radius: 84 } as const;

/** Una estrella de los abrojos, tumbada: el centro en el suelo (`footY`). */
export const CALTROP_SIZE = { width: 64, height: 48, footY: 30 } as const;

/** Claves de sus texturas (las registra `registerDeviceTextures`). */
export const wheelTexture = (design: WheelDesign = WHEEL_DESIGN): string => `unit-wheel-${design}`;
export const caltropTexture = (design: CaltropDesign = CALTROP_DESIGN): string => `unit-caltrop-${design}`;

/** Colores de Ada (los de la ballesta): laton, acero, madera, hierro, coral y su contorno oscuro. */
export const DEVICE_COLORS = {
  brassLight: '#fff2c0',
  brass: '#e0b04a',
  brassDark: '#9a6a1c',
  brassLine: '#5a3a0c',
  steelLight: '#e4ecf4',
  steel: '#9aaabb',
  steelDark: '#4c5a6a',
  steelLine: '#26303c',
  woodLight: '#e2b47a',
  wood: '#b07a40',
  woodDark: '#74491f',
  woodLine: '#3d2410',
  coral: '#f2735a',
  coralDark: '#8a3524',
  tinLight: '#f1f5fa',
  tin: '#b9c4d0',
  tinDark: '#6f7d8c',
  tinLine: '#2f3946',
} as const;

const C = DEVICE_COLORS;

// ---------------------------------------------------------------------------
// La rueda dentada

/** Camino de un engranaje de `teeth` dientes: raiz en `root`, punta en `tip`, dientes algo mas estrechos arriba. */
function gearPath(ctx: Ctx, cx: number, cy: number, teeth: number, root: number, tip: number): void {
  const step = (Math.PI * 2) / teeth;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = i * step - Math.PI / 2;
    const corners: ReadonlyArray<readonly [number, number]> = [
      [a - step * 0.3, root],
      [a - step * 0.18, tip],
      [a + step * 0.18, tip],
      [a + step * 0.3, root],
    ];
    corners.forEach(([angle, r], k) => {
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      if (i === 0 && k === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    // Entre diente y diente, la raiz en curva.
    ctx.arc(cx, cy, root, a + step * 0.3, a + step * 0.7);
  }
  ctx.closePath();
}

/** Brillo suave arriba a la izquierda, como todo el arte del juego. */
function sheen(ctx: Ctx, cx: number, cy: number, r: number): void {
  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = r * 0.07;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.84, Math.PI * 1.08, Math.PI * 1.42);
  ctx.stroke();
  ctx.restore();
}

/** El lazo coral de Ada atado a un radio: dos lazadas y dos cabos. */
function ribbon(ctx: Ctx, x: number, y: number, size: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = C.coral;
  ctx.strokeStyle = C.coralDark;
  ctx.lineWidth = size * 0.12;
  ctx.lineJoin = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(side * size * 0.9, -size * 0.7, side * size, 0);
    ctx.quadraticCurveTo(side * size * 0.9, size * 0.55, 0, 0);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(side * size * 0.45, size * 1.15);
    ctx.lineTo(side * size * 0.2, size * 1.05);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/** Cubo de acero con su tuerca. */
function hub(ctx: Ctx, cx: number, cy: number, r: number): void {
  const fill = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.4, r * 0.1, cx, cy, r);
  fill.addColorStop(0, C.steelLight);
  fill.addColorStop(0.55, C.steel);
  fill.addColorStop(1, C.steelDark);
  ctx.fillStyle = fill;
  ctx.strokeStyle = C.steelLine;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const x = cx + Math.cos(a) * r * 0.5;
    const y = cy + Math.sin(a) * r * 0.5;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = C.steelDark;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.stroke();
}

/** a) Engranaje de laton: doce dientes, cinco huecos entre los radios, cubo de acero y el lazo de Ada. */
function paintBrassWheel(ctx: Ctx): void {
  const { width, height, radius } = GEAR_WHEEL_SIZE;
  const cx = width / 2;
  const cy = height / 2;
  const root = radius * 0.82;
  const body = ctx.createRadialGradient(cx - radius * 0.35, cy - radius * 0.4, radius * 0.1, cx, cy, radius);
  body.addColorStop(0, C.brassLight);
  body.addColorStop(0.5, C.brass);
  body.addColorStop(1, C.brassDark);
  gearPath(ctx, cx, cy, 12, root, radius);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = C.brassLine;
  ctx.lineWidth = 4.5;
  ctx.lineJoin = 'round';
  ctx.stroke();
  // El aro de dentro y los cinco huecos entre los radios.
  ctx.strokeStyle = 'rgba(90, 58, 12, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, root * 0.8, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2 + Math.PI / 5;
    const hx = cx + Math.cos(a) * root * 0.48;
    const hy = cy + Math.sin(a) * root * 0.48;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(0, 0, root * 0.2, root * 0.15, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#3a2608';
    ctx.fill();
    ctx.strokeStyle = C.brassLine;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }
  hub(ctx, cx, cy, radius * 0.2);
  // El lazo, en el radio de arriba: se ve girar con la rueda.
  ribbon(ctx, cx, cy - root * 0.62, radius * 0.17);
  sheen(ctx, cx, cy, radius);
}

/** b) Rueda de madera: tablas con su veta, un aro de hierro y dientes de hierro remachados. */
function paintWoodenWheel(ctx: Ctx): void {
  const { width, height, radius } = GEAR_WHEEL_SIZE;
  const cx = width / 2;
  const cy = height / 2;
  const rim = radius * 0.8;
  // Los dientes de hierro, debajo del aro.
  const iron = ctx.createRadialGradient(cx - radius * 0.3, cy - radius * 0.3, radius * 0.2, cx, cy, radius);
  iron.addColorStop(0, C.steelLight);
  iron.addColorStop(0.7, C.steel);
  iron.addColorStop(1, C.steelDark);
  gearPath(ctx, cx, cy, 10, rim, radius);
  ctx.fillStyle = iron;
  ctx.fill();
  ctx.strokeStyle = C.steelLine;
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';
  ctx.stroke();
  // Las tablas: un disco de madera con las juntas en vertical.
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, rim * 0.9, 0, Math.PI * 2);
  const wood = ctx.createLinearGradient(cx - rim, cy - rim, cx + rim, cy + rim);
  wood.addColorStop(0, C.woodLight);
  wood.addColorStop(0.5, C.wood);
  wood.addColorStop(1, C.woodDark);
  ctx.fillStyle = wood;
  ctx.fill();
  ctx.clip();
  ctx.strokeStyle = 'rgba(61, 36, 16, 0.55)';
  ctx.lineWidth = 2.5;
  for (let x = cx - rim; x <= cx + rim; x += rim * 0.45) {
    ctx.beginPath();
    ctx.moveTo(x, cy - rim);
    ctx.lineTo(x, cy + rim);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(61, 36, 16, 0.25)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) {
    const x = cx - rim * 0.9 + i * rim * 0.36;
    ctx.beginPath();
    ctx.moveTo(x, cy - rim);
    ctx.bezierCurveTo(x + 6, cy - rim * 0.3, x - 6, cy + rim * 0.3, x + 3, cy + rim);
    ctx.stroke();
  }
  ctx.restore();
  // El aro de hierro con sus remaches.
  ctx.strokeStyle = C.steelLine;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(cx, cy, rim * 0.9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = C.steel;
  ctx.lineWidth = 5;
  ctx.stroke();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI * 2) / 10 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * rim * 0.9, cy + Math.sin(a) * rim * 0.9, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = C.steelLight;
    ctx.fill();
    ctx.strokeStyle = C.steelLine;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  // Una cuerda cruzada que sujeta las tablas, y el cubo.
  ctx.strokeStyle = '#f1e2bb';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - rim * 0.55, cy - rim * 0.55);
  ctx.lineTo(cx + rim * 0.55, cy + rim * 0.55);
  ctx.moveTo(cx + rim * 0.55, cy - rim * 0.55);
  ctx.lineTo(cx - rim * 0.55, cy + rim * 0.55);
  ctx.stroke();
  hub(ctx, cx, cy, radius * 0.22);
  ribbon(ctx, cx + rim * 0.36, cy - rim * 0.36, radius * 0.15);
  sheen(ctx, cx, cy, radius);
}

/** La rueda dentada de diseño `design`, de frente, con el eje en el centro del lienzo (`GEAR_WHEEL_SIZE`). */
export function paintGearWheel(ctx: Ctx, design: WheelDesign = WHEEL_DESIGN): void {
  if (design === 'wooden') paintWoodenWheel(ctx);
  else paintBrassWheel(ctx);
}

// ---------------------------------------------------------------------------
// Los abrojos

/** Aplastado de lo que esta tumbado en el suelo: la camara lo ve un poco desde arriba. */
const FLAT = 0.55;

/** Una punta de la estrella, de `(x, y)` hacia el angulo `a`, de largo `len` y ancho `base`. */
function spike(ctx: Ctx, x: number, y: number, a: number, len: number, base: number, fill: string | CanvasGradient): void {
  const tipX = x + Math.cos(a) * len;
  const tipY = y + Math.sin(a) * len * FLAT;
  const side = a + Math.PI / 2;
  ctx.beginPath();
  ctx.moveTo(x + Math.cos(side) * base, y + Math.sin(side) * base * FLAT);
  ctx.lineTo(tipX, tipY);
  ctx.lineTo(x - Math.cos(side) * base, y - Math.sin(side) * base * FLAT);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.stroke();
}

/** a) Estrella de chapa doblada: cuatro puntas tumbadas, una doblada hacia arriba, y un remache en el centro. */
function paintStar(ctx: Ctx): void {
  const { width, footY } = CALTROP_SIZE;
  const cx = width / 2;
  const cy = footY;
  const tin = ctx.createLinearGradient(cx - 24, cy - 18, cx + 24, cy + 14);
  tin.addColorStop(0, C.tinLight);
  tin.addColorStop(0.55, C.tin);
  tin.addColorStop(1, C.tinDark);
  ctx.strokeStyle = C.tinLine;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  // Sombrita debajo.
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.beginPath();
  ctx.ellipse(cx + 2, cy + 4, 22, 22 * FLAT * 0.7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Las tres tumbadas.
  for (const a of [Math.PI * 0.1, Math.PI * 0.6, Math.PI * 1.1]) spike(ctx, cx, cy, a, 26, 7, tin);
  // La que se dobla hacia arriba: corta, clara, apuntando al cielo.
  ctx.beginPath();
  ctx.moveTo(cx - 6, cy);
  ctx.lineTo(cx + 3, cy - 24);
  ctx.lineTo(cx + 7, cy + 1);
  ctx.closePath();
  const up = ctx.createLinearGradient(cx - 6, cy - 24, cx + 7, cy);
  up.addColorStop(0, C.tinLight);
  up.addColorStop(1, C.tin);
  ctx.fillStyle = up;
  ctx.fill();
  ctx.stroke();
  // El remache.
  ctx.beginPath();
  ctx.ellipse(cx, cy, 4.5, 3.4, 0, 0, Math.PI * 2);
  ctx.fillStyle = C.brass;
  ctx.fill();
  ctx.strokeStyle = C.brassLine;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.beginPath();
  ctx.arc(cx - 1.4, cy - 1.2, 1.3, 0, Math.PI * 2);
  ctx.fill();
}

/** Un clavo tumbado, de la cabeza a la punta. */
function nail(ctx: Ctx, x0: number, y0: number, x1: number, y1: number): void {
  ctx.strokeStyle = C.steelLine;
  ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.strokeStyle = C.steel;
  ctx.lineWidth = 3.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x0, y0, 5, 3.4, 0, 0, Math.PI * 2);
  ctx.fillStyle = C.steelLight;
  ctx.fill();
  ctx.strokeStyle = C.steelLine;
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

/** b) Clavos soldados en cruz: dos tumbados en aspa y uno de pie con la punta arriba, y la soldadura en medio. */
function paintNails(ctx: Ctx): void {
  const { width, footY } = CALTROP_SIZE;
  const cx = width / 2;
  const cy = footY;
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.beginPath();
  ctx.ellipse(cx + 2, cy + 4, 22, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  nail(ctx, cx - 22, cy - 7, cx + 22, cy + 7);
  nail(ctx, cx + 20, cy - 8, cx - 20, cy + 8);
  nail(ctx, cx + 1, cy + 4, cx - 1, cy - 24);
  // La soldadura, un borron de laton oscuro.
  ctx.beginPath();
  ctx.ellipse(cx, cy, 6.5, 4.6, 0, 0, Math.PI * 2);
  ctx.fillStyle = C.brassDark;
  ctx.fill();
  ctx.strokeStyle = C.brassLine;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

/** Una estrella de los abrojos de diseño `design`, tumbada en el suelo (`CALTROP_SIZE`). */
export function paintCaltrop(ctx: Ctx, design: CaltropDesign = CALTROP_DESIGN): void {
  if (design === 'nails') paintNails(ctx);
  else paintStar(ctx);
}

/** Lo que pinta una textura: la clave, su tamaño de diseño y su pintor (`paintTexture` de `textures.ts`). */
type Paint = (key: string, width: number, height: number, painter: (ctx: Ctx) => void) => void;

/** Las texturas de los ingenios (las llama `registerTextures`; la galeria pasa todos los diseños). */
export function registerDeviceTextures(paint: Paint, wheels: readonly WheelDesign[] = [WHEEL_DESIGN], caltrops: readonly CaltropDesign[] = [CALTROP_DESIGN]): void {
  for (const design of wheels) paint(wheelTexture(design), GEAR_WHEEL_SIZE.width, GEAR_WHEEL_SIZE.height, (ctx) => paintGearWheel(ctx, design));
  for (const design of caltrops) paint(caltropTexture(design), CALTROP_SIZE.width, CALTROP_SIZE.height, (ctx) => paintCaltrop(ctx, design));
}
