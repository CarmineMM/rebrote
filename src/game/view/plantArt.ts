/**
 * Pintores de las plantas y lo que sueltan, sin Phaser: medallitas, minas, llamas, moneda, semillas y escarcha.
 *
 * Pintores de las plantas y lo que sueltan, sin Phaser (T-059, antes en `textures.ts`): medallita y brote del nivel base,
 * minas de fuego y de hielo (`MINE_SIZE`, `MINE_PALETTES`), astillas, llamas, moneda, semillas normal, de fuego y de hielo,
 * copos y escarcha.
 *
 * Pintan con Canvas 2D en medidas de diseno; `textures.ts` los registra como texturas.
 */
import type { MineElement } from '../core/plants';
import { type Ctx, circle, ellipse, leafShape } from './canvasKit';
import { MEDAL, MEDAL_SPROUT, MEDAL_TIERS, medalTier } from './levelMedal';

/**
 * Mina (T-004), en pixeles de su textura (diseno, 160 px por casilla): pies, centro del bulbo y punta de la mecha,
 * de donde salen las chispas.
 */
export const MINE_SIZE = { width: 112, height: 124, footX: 56, footY: 112, bulbY: 78, tipX: 72, tipY: 16 } as const;
/** Llama suelta: los pies van abajo, en el centro. */
export const FLAME_SIZE = { width: 32, height: 48, footY: 46 } as const;
/** Cristales de escarcha (T-005): salen de un punto de apoyo abajo, en el centro. */
export const FROST_SIZE = { width: 40, height: 44, footY: 40 } as const;
/** Bala de la disparadora: una semilla con estela. `cx` es el centro de la semilla (la estela queda detras). */
export const SEED_SIZE = { width: 48, height: 28, cx: 32 } as const;
// ---------------------------------------------------------------------------
// Unidades

/** Contorno de lo verde de las plantas (hojas de la mina). La disparadora y sus colores, en `shooters/`. */
const LEAF_OUTLINE = '#2a6b22';

/**
 * Medallita de nivel (T-003): disco con el borde ondulado como un sello, contorno oscuro para que se lea sobre
 * cualquier cabeza (tambien la azul clarita del hielo), un brillo y el numero en blanco con borde.
 * El color cambia cada 5 niveles (`medalTier`); la del nivel maximo es de cristal irisado con dos destellos.
 */
/**
 * Brote del Invernadero (T-023): un tallito que sale del borde de la medallita con dos hojas, la grande hacia arriba a la
 * izquierda (fuera de la cabeza, sobre el fondo) y la pequena hacia arriba, en el verde de la planta con su contorno, un
 * nervio claro y un ribete crema alrededor para no perderse sobre la cabeza verde, la naranja o la azul.
 */
export function paintMedalSprout(ctx: Ctx): void {
  const { x, y } = MEDAL_SPROUT.foot;
  const outline = '#2a6b22';
  const base = { x: x - 1, y: y - 5 };
  const leaves = [
    { tip: { x: x + 3, y: y - 12 }, bulge: 3 },
    { tip: { x: x - 16, y: y - 18 }, bulge: 5.5 },
  ];
  const leafPath = (tip: { x: number; y: number }, bulge: number) => {
    const mx = (base.x + tip.x) / 2;
    const my = (base.y + tip.y) / 2;
    const nx = -(tip.y - base.y);
    const ny = tip.x - base.x;
    const len = Math.hypot(nx, ny) || 1;
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.quadraticCurveTo(mx + (nx / len) * bulge, my + (ny / len) * bulge, tip.x, tip.y);
    ctx.quadraticCurveTo(mx - (nx / len) * bulge, my - (ny / len) * bulge, base.x, base.y);
    ctx.closePath();
    return { mx, my };
  };
  const stem = () => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 0.5, y - 3, base.x, base.y);
  };
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Ribete crema por fuera de todo.
  ctx.strokeStyle = '#fff7d6';
  ctx.lineWidth = 6;
  stem();
  ctx.stroke();
  ctx.lineWidth = 4.4;
  for (const { tip, bulge } of leaves) {
    leafPath(tip, bulge);
    ctx.stroke();
  }
  // Tallo.
  ctx.strokeStyle = outline;
  ctx.lineWidth = 3.6;
  stem();
  ctx.stroke();
  ctx.strokeStyle = '#6cc244';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  for (const { tip, bulge } of leaves) {
    const g = ctx.createLinearGradient(base.x, base.y, tip.x, tip.y);
    g.addColorStop(0, '#4fa832');
    g.addColorStop(1, '#c4f58a');
    const { mx, my } = leafPath(tip, bulge);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    // Nervio claro.
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.lineTo(mx + (tip.x - mx) * 0.5, my + (tip.y - my) * 0.5);
    ctx.stroke();
  }
}

export function paintMedal(ctx: Ctx, level: number): void {
  const palette = MEDAL_TIERS[medalTier(level)];
  const c = MEDAL.size / 2;
  const r = MEDAL.radius;
  const top = medalTier(level) === MEDAL_TIERS.length - 1;

  // Borde ondulado: 14 ondas algo mas oscuras que el disco.
  const waves = 14;
  ctx.beginPath();
  for (let i = 0; i <= waves * 8; i++) {
    const a = (i / (waves * 8)) * Math.PI * 2;
    const radius = r + 1.6 + 1.4 * Math.cos(a * waves);
    const x = c + Math.cos(a) * radius;
    const y = c + Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = palette.dark;
  ctx.fill();
  ctx.strokeStyle = palette.outline;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Disco con la luz arriba a la izquierda.
  const disc = ctx.createRadialGradient(c - 4, c - 5, 1, c, c, r);
  disc.addColorStop(0, palette.light);
  disc.addColorStop(0.5, palette.mid);
  disc.addColorStop(1, palette.dark);
  circle(ctx, c, c, r - 1, disc);
  ctx.strokeStyle = palette.outline;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(c, c, r - 1, 0, Math.PI * 2);
  ctx.stroke();
  // Aro claro por dentro y reflejo.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(c, c, r - 3.6, Math.PI * 0.95, Math.PI * 1.75);
  ctx.stroke();
  ellipse(ctx, c - 5, c - 6.5, 4.2, 2.2, 'rgba(255, 255, 255, 0.55)', -0.6);

  // Numero: blanco con el borde del contorno, algo mas pequeno con dos cifras.
  const text = String(level);
  ctx.font = `900 ${text.length > 1 ? 17 : 21}px ui-rounded, "Nunito", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = palette.outline;
  ctx.lineWidth = 4;
  ctx.strokeText(text, c, c + 1);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, c, c + 1);

  if (top) {
    sparkleStar(ctx, c + r - 1, c - r + 2, 4.5);
    sparkleStar(ctx, c - r + 2, c + r - 3, 3);
  }
}

/** Destello de cuatro puntas, blanco con borde claro. */
function sparkleStar(ctx: Ctx, x: number, y: number, size: number): void {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const radius = i % 2 === 0 ? size : size * 0.32;
    ctx.lineTo(x + Math.cos(a) * radius, y + Math.sin(a) * radius);
  }
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = 'rgba(122, 98, 255, 0.8)';
  ctx.lineWidth = 0.9;
  ctx.stroke();
}

/** Colores y detalles de la mina de cada elemento. La forma es la misma: bulbo medio enterrado con un rabito de mecha. */
interface MinePalette {
  outline: string;
  /** Bulbo: luz dormida, luz en cuenta atras, tono y sombra. */
  bulb: readonly [string, string, string, string];
  /** Gajos del bulbo. */
  ribs: string;
  /** Rabito que hace de mecha. */
  fuse: string;
  /** Boca en "o" del susto. */
  mouth: string;
  cheek: string;
  /** Gota de sudor del susto, con borde si no se leeria sobre el bulbo. */
  sweat: { fill: string; stroke: string | null };
  /** Punta de la mecha: chispa (fuego) o copo (hielo), mas grande en cuenta atras. */
  tip: (ctx: Ctx, x: number, y: number, armed: boolean) => void;
  /** Gorro de nieve en lo alto del bulbo, con dos goterones. */
  snowCap: boolean;
}

export const MINE_PALETTES: Record<MineElement, MinePalette> = {
  // Fuego (T-004): guindilla con una mecha que chisporrotea.
  fire: {
    outline: '#8a2410',
    bulb: ['#ffe6a0', '#fff6c8', '#ff8f3a', '#d8361a'],
    ribs: 'rgba(160, 30, 10, 0.35)',
    fuse: '#6b4a2a',
    mouth: '#4a1208',
    cheek: 'rgba(255, 70, 50, 0.5)',
    sweat: { fill: '#bfe9ff', stroke: null },
    tip: paintSparkTip,
    snowCap: false,
  },
  // Hielo (T-005): bulbo escarchado con gorro de nieve y un copo en la punta del rabito helado.
  ice: {
    outline: '#1f5a8a',
    bulb: ['#f4fcff', '#ffffff', '#9fdcff', '#3f92d0'],
    ribs: 'rgba(40, 110, 170, 0.35)',
    fuse: '#6fa8c8',
    mouth: '#123a5a',
    cheek: 'rgba(255, 110, 160, 0.55)',
    sweat: { fill: '#e8f8ff', stroke: '#3f92d0' },
    tip: paintFlakeTip,
    snowCap: true,
  },
};

/** Brasa de la mecha de fuego: chispa grande con rayos en cuenta atras. */
function paintSparkTip(ctx: Ctx, tipX: number, tipY: number, armed: boolean): void {
  const spark = ctx.createRadialGradient(tipX, tipY, 0, tipX, tipY, armed ? 13 : 7);
  spark.addColorStop(0, 'rgba(255, 255, 230, 1)');
  spark.addColorStop(0.35, armed ? 'rgba(255, 210, 74, 0.95)' : 'rgba(255, 170, 60, 0.9)');
  spark.addColorStop(1, 'rgba(255, 90, 30, 0)');
  ctx.fillStyle = spark;
  ctx.beginPath();
  ctx.arc(tipX, tipY, armed ? 13 : 7, 0, Math.PI * 2);
  ctx.fill();
  if (armed) {
    ctx.strokeStyle = 'rgba(255, 236, 140, 0.95)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      ctx.beginPath();
      ctx.moveTo(tipX + Math.cos(a) * 6, tipY + Math.sin(a) * 6);
      ctx.lineTo(tipX + Math.cos(a) * 12, tipY + Math.sin(a) * 12);
      ctx.stroke();
    }
  }
}

/** Copo en la punta del rabito helado: con un halo frio en cuenta atras. */
function paintFlakeTip(ctx: Ctx, tipX: number, tipY: number, armed: boolean): void {
  if (armed) {
    const halo = ctx.createRadialGradient(tipX, tipY, 0, tipX, tipY, 15);
    halo.addColorStop(0, 'rgba(230, 250, 255, 0.95)');
    halo.addColorStop(0.45, 'rgba(160, 220, 255, 0.6)');
    halo.addColorStop(1, 'rgba(120, 200, 255, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(tipX, tipY, 15, 0, Math.PI * 2);
    ctx.fill();
  }
  drawSnowflake(ctx, tipX, tipY, armed ? 9.5 : 7);
}

/**
 * Mina (T-004): un bulbo medio enterrado en un monticulo de tierra, con un rabito que hace de mecha. Dormida, cierra
 * los ojos y sonrie; en cuenta atras, abre mucho los ojos, la boca en "o", suda y la punta de la mecha brilla.
 * Cada elemento pone sus colores y su punta (`MINE_PALETTES`): guindilla con chispa (fuego) o bulbo escarchado
 * con gorro de nieve y un copo (hielo, T-005).
 */
/** Astilla de corteza (T-024): un trozo de placa con su borde claro, para las particulas del muro. */
export function paintBarkChip(ctx: Ctx, w: number, h: number): void {
  ctx.beginPath();
  ctx.moveTo(w * 0.1, h * 0.55);
  ctx.quadraticCurveTo(w * 0.35, h * 0.05, w * 0.85, h * 0.2);
  ctx.lineTo(w * 0.92, h * 0.72);
  ctx.quadraticCurveTo(w * 0.5, h * 0.98, w * 0.1, h * 0.55);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#e6c08a');
  g.addColorStop(1, '#8a5a2e');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#4a2c12';
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(w * 0.22, h * 0.48);
  ctx.quadraticCurveTo(w * 0.4, h * 0.2, w * 0.78, h * 0.28);
  ctx.strokeStyle = 'rgba(255, 233, 190, 0.8)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

export function paintMine(ctx: Ctx, armed: boolean, palette: MinePalette): void {
  const cx = MINE_SIZE.footX;
  const cy = MINE_SIZE.bulbY;
  const { outline } = palette;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Monticulo de atras
  ellipse(ctx, cx, MINE_SIZE.footY - 4, 44, 12, '#5e3b20');

  // Rabito con dos hojas y la mecha que sale de el
  ctx.strokeStyle = '#3f9a35';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx - 2, cy - 24);
  ctx.quadraticCurveTo(cx - 4, cy - 38, cx + 6, cy - 44);
  ctx.stroke();
  for (const [angle, length] of [
    [Math.PI + 0.5, 20],
    [-0.35, 18],
  ] as const) {
    leafShape(ctx, cx - 2, cy - 27, length, 7, angle);
    ctx.fillStyle = '#62c046';
    ctx.fill();
    ctx.strokeStyle = LEAF_OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
  ctx.strokeStyle = palette.fuse;
  ctx.lineWidth = 3;
  ctx.beginPath();
  const { tipX, tipY } = MINE_SIZE;
  ctx.moveTo(cx + 6, cy - 44);
  ctx.bezierCurveTo(cx + 14, cy - 50, tipX - 8, tipY + 4, tipX, tipY);
  ctx.stroke();
  palette.tip(ctx, tipX, tipY, armed);

  // Bulbo
  const rx = 31;
  const ry = 29;
  const body = ctx.createRadialGradient(cx - 11, cy - 13, 3, cx, cy, rx + 4);
  body.addColorStop(0, armed ? palette.bulb[1] : palette.bulb[0]);
  body.addColorStop(0.45, palette.bulb[2]);
  body.addColorStop(1, palette.bulb[3]);
  ellipse(ctx, cx, cy, rx, ry, body);
  // Gajos, como una calabacita
  ctx.strokeStyle = palette.ribs;
  ctx.lineWidth = 2.2;
  for (const dx of [-12, 12]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * 0.4, cy - ry + 3);
    ctx.quadraticCurveTo(cx + dx * 1.35, cy, cx + dx * 0.55, cy + ry - 4);
    ctx.stroke();
  }
  if (palette.snowCap) paintSnowCap(ctx, cx, cy, rx, ry);
  ctx.strokeStyle = outline;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Cara
  const eyeY = cy - 2;
  const eyes = [cx - 10, cx + 10];
  if (armed) {
    for (const ex of eyes) {
      ellipse(ctx, ex, eyeY, 7.5, 9, '#ffffff');
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 7.5, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
      circle(ctx, ex + 1, eyeY + 1, 3, '#1d1030');
      circle(ctx, ex, eyeY - 1, 1.1, '#ffffff');
      // Cejas levantadas de susto
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(ex - 6, eyeY - 14 + (ex < cx ? 2 : -1));
      ctx.quadraticCurveTo(ex, eyeY - 17, ex + 6, eyeY - 14 + (ex < cx ? -1 : 2));
      ctx.stroke();
    }
    ellipse(ctx, cx, cy + 15, 5, 6, palette.mouth);
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 15, 5, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Gota de sudor
    ctx.fillStyle = palette.sweat.fill;
    ctx.beginPath();
    ctx.moveTo(cx + 26, cy - 20);
    ctx.quadraticCurveTo(cx + 31, cy - 11, cx + 26, cy - 9);
    ctx.quadraticCurveTo(cx + 21, cy - 11, cx + 26, cy - 20);
    ctx.fill();
    if (palette.sweat.stroke) {
      ctx.strokeStyle = palette.sweat.stroke;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  } else {
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.6;
    for (const ex of eyes) {
      ctx.beginPath();
      ctx.arc(ex, eyeY - 3, 5.5, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
    }
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy + 9, 5, 0.25 * Math.PI, 0.75 * Math.PI);
    ctx.stroke();
  }
  ellipse(ctx, cx - 19, cy + 8, 5.5, 3.5, palette.cheek);
  ellipse(ctx, cx + 19, cy + 8, 5.5, 3.5, palette.cheek);
  // Reflejo
  ellipse(ctx, cx - 13, cy - 17, 9, 5, 'rgba(255, 255, 255, 0.5)', -0.6);

  // Labio del monticulo por delante: tapa el pie del bulbo, que queda medio enterrado.
  const lip = ctx.createLinearGradient(0, MINE_SIZE.footY - 14, 0, MINE_SIZE.footY + 6);
  lip.addColorStop(0, '#9a6a42');
  lip.addColorStop(1, '#6e4628');
  ctx.fillStyle = lip;
  ctx.beginPath();
  ctx.moveTo(cx - 44, MINE_SIZE.footY - 4);
  ctx.quadraticCurveTo(cx - 30, MINE_SIZE.footY - 16, cx, MINE_SIZE.footY - 12);
  ctx.quadraticCurveTo(cx + 30, MINE_SIZE.footY - 16, cx + 44, MINE_SIZE.footY - 4);
  ctx.quadraticCurveTo(cx, MINE_SIZE.footY + 10, cx - 44, MINE_SIZE.footY - 4);
  ctx.fill();
  for (const [dx, dy, r] of [
    [-24, -6, 2.4],
    [-8, -3, 1.8],
    [14, -5, 2.2],
    [28, -4, 1.6],
  ] as const) {
    circle(ctx, cx + dx, MINE_SIZE.footY + dy, r, '#b88a5e');
  }
}

/** Gorro de nieve sobre el bulbo de la mina de hielo: tapa lo alto y cae en dos goterones por los lados, lejos de los ojos. */
function paintSnowCap(ctx: Ctx, cx: number, cy: number, rx: number, ry: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.clip();
  const edge = () => {
    ctx.moveTo(cx + rx + 2, cy - 13);
    ctx.quadraticCurveTo(cx + 27, cy - 3, cx + 23, cy - 5);
    ctx.quadraticCurveTo(cx + 19, cy - 8, cx + 14, cy - 15);
    ctx.quadraticCurveTo(cx, cy - 20, cx - 14, cy - 15);
    ctx.quadraticCurveTo(cx - 19, cy - 9, cx - 23, cy - 4);
    ctx.quadraticCurveTo(cx - 28, cy - 2, cx - rx - 2, cy - 12);
  };
  ctx.beginPath();
  ctx.moveTo(cx - rx - 2, cy - ry - 2);
  ctx.lineTo(cx + rx + 2, cy - ry - 2);
  edge();
  ctx.closePath();
  const snow = ctx.createLinearGradient(0, cy - ry, 0, cy - 2);
  snow.addColorStop(0, '#ffffff');
  snow.addColorStop(1, '#e2f5ff');
  ctx.fillStyle = snow;
  ctx.fill();
  ctx.beginPath();
  edge();
  ctx.strokeStyle = 'rgba(31, 90, 138, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  // Brillos de escarcha en la parte de abajo del bulbo.
  for (const [dx, dy, r] of [
    [-20, 14, 2.6],
    [16, 18, 2.2],
    [3, 22, 1.8],
  ] as const) {
    star4(ctx, cx + dx, cy + dy, r, 'rgba(255, 255, 255, 0.9)');
  }
}

/** Llama: gota de fuego hacia arriba, roja por fuera, amarilla y blanca por dentro. */
export function paintFlame(ctx: Ctx, w: number, h: number): void {
  const cx = w / 2;
  const base = FLAME_SIZE.footY - 12;
  const drop = (top: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(cx, top);
    ctx.bezierCurveTo(cx + r * 0.45, top + (base - top) * 0.4, cx + r, base - r * 0.6, cx + r, base);
    ctx.arc(cx, base, r, 0, Math.PI);
    ctx.bezierCurveTo(cx - r, base - r * 0.6, cx - r * 0.45, top + (base - top) * 0.4, cx, top);
    ctx.closePath();
  };
  const outer = ctx.createRadialGradient(cx, base + 4, 1, cx, base - 6, h * 0.75);
  outer.addColorStop(0, '#ffd04a');
  outer.addColorStop(0.45, '#ff7a2a');
  outer.addColorStop(1, 'rgba(220, 50, 20, 0.85)');
  drop(2, w / 2 - 3);
  ctx.fillStyle = outer;
  ctx.fill();
  const inner = ctx.createRadialGradient(cx, base + 3, 1, cx, base, 12);
  inner.addColorStop(0, '#fffbe6');
  inner.addColorStop(1, '#ffd04a');
  drop(base - 20, 7);
  ctx.fillStyle = inner;
  ctx.fill();
}

export function paintCoin(ctx: Ctx, w: number, h: number): void {
  const cx = w / 2;
  const cy = h / 2;
  const r = w / 2 - 3;
  const g = ctx.createRadialGradient(cx - 8, cy - 10, 2, cx, cy, r);
  g.addColorStop(0, '#fff6c0');
  g.addColorStop(0.55, '#ffd23f');
  g.addColorStop(1, '#dc9d16');
  circle(ctx, cx, cy, r, g);
  ctx.strokeStyle = '#b07a0e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(176, 122, 14, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
  ctx.stroke();
  // Brote en relieve: la moneda del juego es un "rebrote".
  ctx.strokeStyle = '#4f9e3a';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy + 12);
  ctx.lineTo(cx, cy - 2);
  ctx.stroke();
  for (const angle of [-2.4, -0.75]) {
    leafShape(ctx, cx, cy - 1, 14, 5, angle);
    ctx.fillStyle = '#5fb846';
    ctx.fill();
  }
  ellipse(ctx, cx - 10, cy - 13, 9, 4.5, 'rgba(255, 255, 255, 0.6)', -0.6);
}

/** Semilla que dispara la disparadora: verde lima, con brillo, una hojita y estela hacia atras. */
export function paintSeed(ctx: Ctx, _w: number, h: number): void {
  const cy = h / 2;
  const cx = SEED_SIZE.cx;
  const trail = ctx.createLinearGradient(2, 0, cx - 2, 0);
  trail.addColorStop(0, 'rgba(214, 255, 150, 0)');
  trail.addColorStop(1, 'rgba(214, 255, 150, 0.6)');
  ctx.fillStyle = trail;
  ctx.beginPath();
  ctx.moveTo(2, cy);
  ctx.quadraticCurveTo(cx - 14, cy - 7, cx - 2, cy - 7.5);
  ctx.lineTo(cx - 2, cy + 7.5);
  ctx.quadraticCurveTo(cx - 14, cy + 7, 2, cy);
  ctx.fill();

  leafShape(ctx, cx + 2, cy - 7, 8, 3.2, -1.1);
  ctx.fillStyle = '#7fcf5f';
  ctx.fill();

  const g = ctx.createRadialGradient(cx - 3, cy - 4, 1, cx, cy, 10);
  g.addColorStop(0, '#fbffd6');
  g.addColorStop(0.5, '#b9ec5c');
  g.addColorStop(1, '#5aa82b');
  ellipse(ctx, cx, cy, 10, 8.5, g);
  ctx.strokeStyle = '#2f6b1f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 10, 8.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ellipse(ctx, cx - 3, cy - 3.5, 3.5, 2.2, 'rgba(255, 255, 255, 0.85)', -0.4);
}

/** Semilla de fuego (T-004): naranja, con una brasa dentro y una estela de llamas. */
export function paintFireSeed(ctx: Ctx, _w: number, h: number): void {
  const cy = h / 2;
  const cx = SEED_SIZE.cx;
  const trail = ctx.createLinearGradient(0, 0, cx - 2, 0);
  trail.addColorStop(0, 'rgba(255, 120, 40, 0)');
  trail.addColorStop(0.6, 'rgba(255, 140, 50, 0.6)');
  trail.addColorStop(1, 'rgba(255, 210, 90, 0.9)');
  ctx.fillStyle = trail;
  ctx.beginPath();
  ctx.moveTo(0, cy - 2);
  ctx.quadraticCurveTo(cx - 20, cy - 12, cx - 12, cy - 6);
  ctx.quadraticCurveTo(cx - 8, cy - 11, cx - 2, cy - 8.5);
  ctx.lineTo(cx - 2, cy + 8.5);
  ctx.quadraticCurveTo(cx - 9, cy + 10, cx - 13, cy + 5);
  ctx.quadraticCurveTo(cx - 20, cy + 10, 0, cy + 2);
  ctx.closePath();
  ctx.fill();

  const g = ctx.createRadialGradient(cx - 3, cy - 4, 1, cx, cy, 10.5);
  g.addColorStop(0, '#fff6c8');
  g.addColorStop(0.5, '#ffb347');
  g.addColorStop(1, '#e2541f');
  ellipse(ctx, cx, cy, 10, 8.5, g);
  ctx.strokeStyle = '#8a2410';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 10, 8.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ellipse(ctx, cx + 2, cy + 1.5, 3.2, 2.6, 'rgba(255, 240, 160, 0.9)');
  ellipse(ctx, cx - 3, cy - 3.5, 3.5, 2.2, 'rgba(255, 255, 255, 0.85)', -0.4);
}

/** Semilla de hielo (T-005): azul clara, con un cristal blanco dentro y una estela de escarcha con copitos. */
export function paintIceSeed(ctx: Ctx, _w: number, h: number): void {
  const cy = h / 2;
  const cx = SEED_SIZE.cx;
  const trail = ctx.createLinearGradient(1, 0, cx - 2, 0);
  trail.addColorStop(0, 'rgba(170, 225, 255, 0)');
  trail.addColorStop(1, 'rgba(170, 225, 255, 0.8)');
  ctx.fillStyle = trail;
  ctx.beginPath();
  ctx.moveTo(1, cy);
  ctx.quadraticCurveTo(cx - 14, cy - 9, cx - 2, cy - 8.5);
  ctx.lineTo(cx - 2, cy + 8.5);
  ctx.quadraticCurveTo(cx - 14, cy + 9, 1, cy);
  ctx.fill();
  for (const [x, y, r] of [
    [8, cy - 3, 1.7],
    [15, cy + 3.5, 1.4],
    [4, cy + 1.5, 1],
  ] as const) {
    circle(ctx, x, y, r, 'rgba(255, 255, 255, 0.95)');
  }

  const g = ctx.createRadialGradient(cx - 3, cy - 4, 1, cx, cy, 10.5);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.5, '#a8e4ff');
  g.addColorStop(1, '#4a9fd8');
  ellipse(ctx, cx, cy, 10, 8.5, g);
  ctx.strokeStyle = '#1f5a8a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 10, 8.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  star4(ctx, cx + 1.5, cy + 1, 4.4, '#ffffff');
  ellipse(ctx, cx - 3.5, cy - 3.5, 3, 1.8, 'rgba(255, 255, 255, 0.85)', -0.4);
}

/** Estrellita de cuatro puntas rellena (brillos de escarcha). */
function star4(ctx: Ctx, x: number, y: number, r: number, fill: string): void {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

/** Copo de seis brazos con ramitas: blanco con borde azul, para que se lea tambien sobre el cesped claro. */
function drawSnowflake(ctx: Ctx, x: number, y: number, r: number): void {
  ctx.save();
  ctx.lineCap = 'round';
  const arms = () => {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 2;
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      const bx = x + Math.cos(a) * r * 0.55;
      const by = y + Math.sin(a) * r * 0.55;
      for (const side of [-1, 1]) {
        const b = a + side * 0.8;
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(b) * r * 0.34, by + Math.sin(b) * r * 0.34);
      }
    }
  };
  arms();
  ctx.strokeStyle = '#3f8fc8';
  ctx.lineWidth = r * 0.36;
  ctx.stroke();
  arms();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = r * 0.17;
  ctx.stroke();
  circle(ctx, x, y, r * 0.2, '#ffffff');
  ctx.restore();
}

export function paintSnowflake(ctx: Ctx, w: number, h: number): void {
  drawSnowflake(ctx, w / 2, h / 2, w / 2 - 2.5);
}

/** Escarcha (T-005): tres cristales de hielo en abanico que salen de un punto, con un brillo. */
export function paintFrost(ctx: Ctx, w: number): void {
  const cx = w / 2;
  const foot = FROST_SIZE.footY;
  ctx.lineJoin = 'round';
  const crystal = (angle: number, length: number, width: number) => {
    ctx.save();
    ctx.translate(cx, foot);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(-width / 2, 0);
    ctx.lineTo(-width / 2, -length * 0.7);
    ctx.lineTo(0, -length);
    ctx.lineTo(width / 2, -length * 0.7);
    ctx.lineTo(width / 2, 0);
    ctx.closePath();
    const g = ctx.createLinearGradient(-width / 2, 0, width / 2, 0);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.5, '#a8e4ff');
    g.addColorStop(1, '#5cb0e4');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = '#1f5a8a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-width * 0.12, -length * 0.92);
    ctx.lineTo(-width * 0.12, -3);
    ctx.stroke();
    ctx.restore();
  };
  crystal(-0.6, 22, 9);
  crystal(0.6, 20, 9);
  crystal(0, 33, 11);
  star4(ctx, cx + 7, foot - 25, 4.5, '#ffffff');
}
