/**
 * Pintores de los gusanos, sin Phaser: medidas, paletas, cabezas, anillos, armaduras y escupitajo.
 *
 * Pintores de los gusanos, sin Phaser (T-059, antes en `textures.ts`): medidas (`WORM_SIZE`), paletas de cada tropa
 * (`WORM_PALETTES`), cabezas con sus caras, anillos, la armadura del acorazado y del Copycat (`FLOPPY_ARMOR`) y el
 * escupitajo (`SPIT_SIZE`).
 *
 * Pintan con Canvas 2D en medidas de diseno; `textures.ts` los registra como texturas.
 */
import { type Ctx, circle, ellipse } from './canvasKit';

/**
 * Gusano (T-002): la cabeza y los anillos van en texturas separadas para que el cuerpo ondule.
 * `head.cx, cy` es el centro de la cabeza dentro de su textura. Medidas de diseno: 160 px por casilla.
 */
export const WORM_SIZE = {
  head: { width: 104, height: 104, cx: 52, cy: 62, r: 34 },
  segment: { size: 64, r: 27 },
} as const;
/** Escupitajo (T-007): una gota de moco verde que vuela a la izquierda. `cx` es el centro de la gota (la estela va detras). */
export const SPIT_SIZE = { width: 46, height: 30, cx: 15 } as const;
export function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
/**
 * Colores de cada gusano. El escupidor (T-007) es rosa chicle con la boca fruncida, para leerse de un vistazo
 * frente al morado del gusano; los dos llevan las luces verde neon de la corrupcion. Las tropas del brote 2 (T-025) se
 * leen distintas de un vistazo: los copiones en aguamarina (el escupidor, en amarillo limon) con las luces moradas, como
 * una copia en negativo del gusano; el juglar, rojo amapola, con su gorro.
 */
interface WormPalette {
  outline: string;
  /** Degradado de la cabeza y de los anillos: luz, medio y sombra. */
  head: readonly [string, string, string];
  segment: readonly [string, string, string];
  /** Banda de luz de los anillos y pecas de pixel de la nuca. */
  led: string;
  cheek: string;
  /** Boca: la que muerde, la de piñon que escupe (escupidor) o la que recita (juglar, T-025). */
  mouth: 'bite' | 'pucker' | 'sing';
  /** Antena con bombilla en la coronilla. El juglar no la lleva: ahi va su gorro (T-025). */
  antenna: boolean;
}

export const WORM_PALETTES = {
  worm: {
    outline: '#4a2a7a',
    head: ['#ead6ff', '#b48cff', '#7a4cc8'],
    segment: ['#dcc2ff', '#a77cf2', '#6c40b8'],
    led: 'rgba(57, 255, 136, 0.9)',
    cheek: 'rgba(255, 120, 170, 0.55)',
    mouth: 'bite',
    antenna: true,
  },
  spitter: {
    outline: '#7a1d4c',
    head: ['#ffe6f3', '#ff8cc6', '#d8458f'],
    segment: ['#ffdcee', '#ff80be', '#c43c83'],
    led: 'rgba(57, 255, 136, 0.95)',
    cheek: 'rgba(255, 70, 110, 0.5)',
    mouth: 'pucker',
    antenna: true,
  },
  copycat: {
    outline: '#11544a',
    head: ['#dcfff7', '#5fdcc4', '#25927f'],
    segment: ['#cdfaee', '#52d1b8', '#1f8473'],
    led: 'rgba(196, 150, 255, 0.95)',
    cheek: 'rgba(255, 120, 170, 0.5)',
    mouth: 'bite',
    antenna: true,
  },
  copycatSpitter: {
    outline: '#73520a',
    head: ['#fffbe0', '#ffd84a', '#d99e10'],
    segment: ['#fff5c8', '#ffcf3a', '#c98d0c'],
    led: 'rgba(170, 110, 255, 0.95)',
    cheek: 'rgba(255, 110, 80, 0.5)',
    mouth: 'pucker',
    antenna: true,
  },
  minstrel: {
    outline: '#741422',
    head: ['#ffe4e0', '#ff6b66', '#cc323e'],
    segment: ['#ffd8d4', '#ff625e', '#bf2c38'],
    led: 'rgba(57, 255, 136, 0.95)',
    cheek: 'rgba(255, 200, 90, 0.6)',
    mouth: 'sing',
    antenna: false,
  },
} as const satisfies Record<string, WormPalette>;

/** Caras del gusano: tranquila, atacando (o cargando, o tomando aire), dolorida y, solo el juglar (T-025), recitando. */
type WormMood = 'idle' | 'bite' | 'hurt' | 'sing';

/** Verde moco del escupitajo (T-007), con contorno oscuro para leerse sobre el cesped. */
const GOO = { light: '#f0fff6', mid: '#6dffad', dark: '#1cc066', outline: '#0e6a3a' } as const;

/**
 * Cabeza del gusano, mirando a la izquierda (por donde avanza), con una antena de cable y bombilla y pecas de pixel
 * verde neon: un virus, pero simpatico. El color sale de la paleta.
 * - idle: sonrisa con un dientecito (el escupidor: boca de piñon con una gotita de moco).
 * - bite: boca abierta y cejas decididas, va a morder (el escupidor: mofletes hinchados, va a escupir).
 * - hurt: ojos apretados (>_<) y boca de "ay".
 */
export function paintWormHead(ctx: Ctx, mood: WormMood, palette: WormPalette): void {
  const { cx, cy, r } = WORM_SIZE.head;
  const outline = palette.outline;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Antena: un cable que sale de la coronilla con una bombilla encendida.
  if (palette.antenna) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + 10, cy - r + 5);
    ctx.quadraticCurveTo(cx + 13, cy - r - 12, cx + 24, cy - r - 17);
    ctx.stroke();
    circle(ctx, cx + 26, cy - r - 18, 8, 'rgba(57, 255, 136, 0.3)');
    const bulb = ctx.createRadialGradient(cx + 24, cy - r - 20, 1, cx + 26, cy - r - 18, 6);
    bulb.addColorStop(0, '#eafff3');
    bulb.addColorStop(0.5, '#39ff88');
    bulb.addColorStop(1, '#13a352');
    circle(ctx, cx + 26, cy - r - 18, 5.5, bulb);
  }

  // Cabeza
  const head = ctx.createRadialGradient(cx - 12, cy - 14, 4, cx, cy, r);
  head.addColorStop(0, palette.head[0]);
  head.addColorStop(0.45, palette.head[1]);
  head.addColorStop(1, palette.head[2]);
  circle(ctx, cx, cy, r, head);
  ctx.strokeStyle = outline;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  // Pecas de pixel en la nuca
  ctx.fillStyle = palette.led;
  for (const [dx, dy, s] of [
    [16, 0, 5],
    [23, 7, 4],
    [14, 11, 3.5],
    [22, -8, 3],
  ] as const) {
    ctx.fillRect(cx + dx, cy + dy, s, s);
  }

  // Ojos: el de delante mas grande, mirando hacia donde va.
  const eyes = [
    { x: cx - 13, y: cy - 6, rx: 11, ry: 13, pupil: 6 },
    { x: cx + 9, y: cy - 8, rx: 9, ry: 11.5, pupil: 5 },
  ];
  // El juglar (T-025) cierra los ojos, contento, al tomar aire y al recitar.
  const blissful = palette.mouth === 'sing' && (mood === 'bite' || mood === 'sing');
  if (blissful) {
    ctx.strokeStyle = '#1d1030';
    ctx.lineWidth = 3.4;
    for (const eye of eyes) {
      ctx.beginPath();
      ctx.arc(eye.x, eye.y + 3, eye.rx * 0.62, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
    // Cejas altas.
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.6;
    for (const eye of eyes) {
      ctx.beginPath();
      ctx.arc(eye.x, eye.y - eye.ry + 1, eye.rx * 0.7, Math.PI * 1.2, Math.PI * 1.8);
      ctx.stroke();
    }
  } else if (mood === 'hurt') {
    ctx.strokeStyle = '#1d1030';
    ctx.lineWidth = 3.2;
    eyes.forEach((eye, i) => {
      const dir = i === 0 ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(eye.x - dir * 6, eye.y - 7);
      ctx.lineTo(eye.x + dir * 5, eye.y);
      ctx.lineTo(eye.x - dir * 6, eye.y + 7);
      ctx.stroke();
    });
  } else {
    for (const eye of eyes) {
      ellipse(ctx, eye.x, eye.y, eye.rx, eye.ry, '#ffffff');
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(eye.x, eye.y, eye.rx, eye.ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      const px = eye.x - eye.rx * 0.38;
      const py = eye.y + 1;
      circle(ctx, px, py, eye.pupil, '#1d1030');
      circle(ctx, px - 2, py - 3, eye.pupil * 0.4, '#ffffff');
    }
    if (mood === 'bite') {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3;
      for (const eye of eyes) {
        ctx.beginPath();
        ctx.moveTo(eye.x - eye.rx, eye.y - eye.ry - 1);
        ctx.lineTo(eye.x + eye.rx * 0.6, eye.y - eye.ry + 5);
        ctx.stroke();
      }
    }
  }

  const mx = cx - 17;
  const my = cy + 16;
  if (palette.mouth === 'pucker') {
    paintPuckerMouth(ctx, mood === 'sing' ? 'bite' : mood, mx, my, palette);
  } else if (palette.mouth === 'sing') {
    paintSingMouth(ctx, mood, mx, my, palette);
  } else {
    ellipse(ctx, cx - 24, cy + 11, 6.5, 4, palette.cheek);
    paintBiteMouth(ctx, mood === 'sing' ? 'bite' : mood, mx, my, outline);
  }

  // Reflejo
  ellipse(ctx, cx - 12, cy - 22, 10, 5.5, 'rgba(255, 255, 255, 0.45)', -0.5);
}

/**
 * Boca del juglar (T-025): sonrisa de quien va a cantar; tomando aire (`bite`), los mofletes hinchados y los labios
 * apretados (el aviso, F-04); recitando (`sing`), la boca muy abierta, redonda, con la lengua; dolorido, de "ay".
 */
function paintSingMouth(ctx: Ctx, mood: WormMood, mx: number, my: number, palette: WormPalette): void {
  const outline = palette.outline;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.5;
  if (mood === 'hurt') {
    ellipse(ctx, mx, my + 2, 5, 6, '#3a1640');
    ctx.beginPath();
    ctx.ellipse(mx, my + 2, 5, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }
  if (mood === 'bite') {
    for (const [x, y, rx, ry] of [
      [mx - 10, my - 1, 12, 11],
      [mx + 9, my + 1, 10, 9.5],
    ] as const) {
      const g = ctx.createRadialGradient(x - 3, y - 4, 1, x, y, rx);
      g.addColorStop(0, palette.head[0]);
      g.addColorStop(0.6, palette.head[1]);
      g.addColorStop(1, palette.head[2]);
      ellipse(ctx, x, y, rx, ry, g);
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ellipse(ctx, x, y + 2, rx * 0.55, ry * 0.4, palette.cheek);
    }
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(mx - 5, my + 3);
    ctx.lineTo(mx + 1, my + 3);
    ctx.stroke();
    return;
  }
  ellipse(ctx, mx - 8, my - 4, 6.5, 4, palette.cheek);
  if (mood === 'sing') {
    ellipse(ctx, mx - 2, my + 2, 9, 11, '#3a1640');
    ellipse(ctx, mx - 1, my + 8, 5.5, 3.5, '#ff7aa8');
    ctx.beginPath();
    ctx.ellipse(mx - 2, my + 2, 9, 11, 0, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }
  // Tranquilo: sonrisa ancha, lista para cantar.
  ctx.beginPath();
  ctx.arc(mx, my - 4, 9, 0.18 * Math.PI, 0.82 * Math.PI);
  ctx.stroke();
}

/** Boca del gusano que muerde: sonrisa con un dientecito, abierta con dientes, o de "ay". */
function paintBiteMouth(ctx: Ctx, mood: Exclude<WormMood, 'sing'>, mx: number, my: number, outline: string): void {
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.5;
  if (mood === 'bite') {
    ellipse(ctx, mx - 2, my + 1, 11, 10, '#3a1640');
    ellipse(ctx, mx - 1, my + 6.5, 6.5, 3.5, '#ff7aa8');
    ctx.fillStyle = '#ffffff';
    for (const tx of [mx - 7, mx + 2]) {
      ctx.beginPath();
      ctx.moveTo(tx, my - 8);
      ctx.lineTo(tx + 5, my - 8);
      ctx.lineTo(tx + 2.5, my - 3);
      ctx.closePath();
      ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(mx - 2, my + 1, 11, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (mood === 'hurt') {
    ellipse(ctx, mx, my + 2, 5, 6, '#3a1640');
    ctx.beginPath();
    ctx.ellipse(mx, my + 2, 5, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(mx + 1, my - 3, 8, 0.2 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(mx - 2, my + 4.5, 4.5, 4);
    ctx.strokeRect(mx - 2, my + 4.5, 4.5, 4);
  }
}

/**
 * Boca del escupidor (T-007): labios en piñon con una gotita de moco colgando. Cargando, los mofletes se hinchan
 * como globos y los labios se aprietan; dolorido, la boca se abre de "ay".
 */
function paintPuckerMouth(ctx: Ctx, mood: Exclude<WormMood, 'sing'>, mx: number, my: number, palette: WormPalette): void {
  const outline = palette.outline;
  const lips = (x: number, y: number, rx: number, ry: number) => {
    ellipse(ctx, x, y, rx, ry, '#ff5c9a');
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ellipse(ctx, x - rx * 0.35, y - ry * 0.45, rx * 0.35, ry * 0.22, 'rgba(255, 255, 255, 0.6)');
  };
  if (mood === 'hurt') {
    ellipse(ctx, mx - 6, my + 9, 5, 3, palette.cheek);
    ellipse(ctx, mx - 1, my + 1, 5.5, 6.5, '#3a1640');
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(mx - 1, my + 1, 5.5, 6.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }
  if (mood === 'bite') {
    // Mofletes hinchados: dos globos que asoman a los lados de la boca.
    for (const [x, y, rx, ry] of [
      [mx - 9, my - 1, 11, 10],
      [mx + 9, my + 1, 10, 9],
    ] as const) {
      const g = ctx.createRadialGradient(x - 3, y - 4, 1, x, y, rx);
      g.addColorStop(0, '#fff0f7');
      g.addColorStop(0.6, palette.head[1]);
      g.addColorStop(1, palette.head[2]);
      ellipse(ctx, x, y, rx, ry, g);
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ellipse(ctx, x, y + 2, rx * 0.55, ry * 0.4, palette.cheek);
    }
    lips(mx - 4, my + 3, 5, 4);
    circle(ctx, mx - 4, my + 3, 1.6, '#3a1640');
    return;
  }
  ellipse(ctx, mx - 8, my - 4, 6.5, 4, palette.cheek);
  lips(mx - 3, my + 1, 6.5, 5.5);
  circle(ctx, mx - 3, my + 1, 2.4, '#3a1640');
  // Gotita de moco que cuelga del labio.
  const drop = ctx.createRadialGradient(mx - 5, my + 9, 0.5, mx - 4, my + 10, 4);
  drop.addColorStop(0, GOO.light);
  drop.addColorStop(0.5, GOO.mid);
  drop.addColorStop(1, GOO.dark);
  ctx.fillStyle = drop;
  ctx.beginPath();
  ctx.moveTo(mx - 5.5, my + 5);
  ctx.quadraticCurveTo(mx - 8, my + 10, mx - 4, my + 12.5);
  ctx.quadraticCurveTo(mx - 0.5, my + 10, mx - 2.5, my + 5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = GOO.outline;
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

/** Anillo del cuerpo del gusano: color de su paleta con una banda de luz verde neon, como un LED. */
export function paintWormSegment(ctx: Ctx, w: number, palette: WormPalette): void {
  const c = w / 2;
  const { r } = WORM_SIZE.segment;
  const g = ctx.createRadialGradient(c - 9, c - 10, 3, c, c, r);
  g.addColorStop(0, palette.segment[0]);
  g.addColorStop(0.5, palette.segment[1]);
  g.addColorStop(1, palette.segment[2]);
  circle(ctx, c, c, r, g);

  // La banda se ve en el lado derecho: el anillo de delante tapa el izquierdo.
  ctx.save();
  ctx.beginPath();
  ctx.arc(c, c, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = palette.led;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(c + 9, c, 7, r + 2, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = palette.outline;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(c, c, r, 0, Math.PI * 2);
  ctx.stroke();
  ellipse(ctx, c - 9, c - 12, 8, 5, 'rgba(255, 255, 255, 0.4)', -0.5);
}

/**
 * Material de la armadura. El acorazado (T-007), de acero: azul acero claro con contorno oscuro y remaches. El acorazado
 * copion (T-025), de disquete: plastico negro con remaches plateados y una etiqueta blanca en cada pieza (`label`).
 */
interface ArmorLook {
  readonly light: string;
  readonly mid: string;
  readonly dark: string;
  readonly outline: string;
  readonly rivet: string;
  readonly label: boolean;
}

const STEEL: ArmorLook = { light: '#f5f9fd', mid: '#b4c5d6', dark: '#6d8399', outline: '#2f4155', rivet: '#e8f0f8', label: false };
export const FLOPPY_ARMOR: ArmorLook = { light: '#6a748a', mid: '#3a4252', dark: '#1d2129', outline: '#0b0d12', rivet: '#d5dce6', label: true };

/** Etiqueta de disquete: un rectangulo blanco con dos rayas de color (T-025). */
function floppyLabel(ctx: Ctx, x: number, y: number, w: number, h: number, angle = 0): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  roundRect(ctx, -w / 2, -h / 2, w, h, 2);
  ctx.fillStyle = '#fbf8f0';
  ctx.fill();
  ctx.strokeStyle = 'rgba(11, 13, 18, 0.6)';
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.fillStyle = '#ff5a5f';
  ctx.fillRect(-w / 2 + 3, -h / 2 + h * 0.28, w - 6, Math.max(1.4, h * 0.16));
  ctx.fillStyle = '#8a5cf0';
  ctx.fillRect(-w / 2 + 3, -h / 2 + h * 0.6, w - 6, Math.max(1.4, h * 0.16));
  ctx.restore();
}

function rivet(ctx: Ctx, x: number, y: number, r: number, look: ArmorLook = STEEL): void {
  circle(ctx, x, y, r, look.rivet);
  ctx.strokeStyle = look.outline;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  circle(ctx, x - r * 0.3, y - r * 0.3, r * 0.35, '#ffffff');
}

/**
 * Casco del acorazado (T-007): una cupula de acero con cresta y remaches, del mismo tamano que la cabeza del gusano
 * para ir encima de ella. El ala queda sobre los ojos, que asoman por debajo; la antena sale por un aro de la cupula.
 * El del acorazado copion (T-025) es de plastico de disquete, con su etiqueta en un lado.
 */
export function paintArmorHelmet(ctx: Ctx, look: ArmorLook = STEEL): void {
  const { cx, cy, r } = WORM_SIZE.head;
  const domeX = cx + 2;
  const domeY = cy - 17;
  const rx = r + 6;
  const ry = 27;
  ctx.lineJoin = 'round';

  const dome = ctx.createRadialGradient(domeX - 14, domeY - 18, 3, domeX, domeY, rx);
  dome.addColorStop(0, look.light);
  dome.addColorStop(0.5, look.mid);
  dome.addColorStop(1, look.dark);
  ctx.beginPath();
  ctx.ellipse(domeX, domeY, rx, ry, 0, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = dome;
  ctx.fill();
  ctx.strokeStyle = look.outline;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Cresta de delante a atras.
  ctx.strokeStyle = look.outline;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(domeX, domeY, rx * 0.55, ry + 2, 0, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.strokeStyle = look.mid;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Aro por el que sale la antena del gusano.
  ctx.strokeStyle = look.outline;
  ctx.lineWidth = 2;
  ellipse(ctx, cx + 15, cy - r - 8, 5, 3, look.dark, 0.3);
  ctx.beginPath();
  ctx.ellipse(cx + 15, cy - r - 8, 5, 3, 0.3, 0, Math.PI * 2);
  ctx.stroke();

  // Ala sobre los ojos.
  const brim = ctx.createLinearGradient(0, domeY - 3, 0, domeY + 6);
  brim.addColorStop(0, look.light);
  brim.addColorStop(1, look.dark);
  ctx.fillStyle = brim;
  ctx.beginPath();
  ctx.roundRect(cx - r - 9, domeY - 3, 2 * r + 15, 9, 4.5);
  ctx.fill();
  ctx.strokeStyle = look.outline;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  for (const x of [cx - r - 2, cx - 6, cx + r - 2]) rivet(ctx, x, domeY + 1.5, 2.4, look);
  if (look.label) {
    floppyLabel(ctx, domeX + 9, domeY - 12, 20, 11, 0.12);
  } else {
    rivet(ctx, domeX - 18, domeY - 14, 2.6, look);
    rivet(ctx, domeX + 16, domeY - 15, 2.6, look);
  }

  // Reflejo
  ellipse(ctx, domeX - 15, domeY - 15, 9, 4.5, look.label ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 0.7)', -0.45);
}

/**
 * Placa de un anillo del acorazado (T-007): una concha de acero sobre la parte de arriba del anillo, del mismo tamano
 * que su textura. Las placas se solapan de la cola a la cabeza, como las de un pangolin. Las del acorazado copion (T-025)
 * son de disquete: plastico negro con una etiqueta en vez del remache.
 */
export function paintArmorPlate(ctx: Ctx, w: number, look: ArmorLook = STEEL): void {
  const c = w / 2;
  const r = WORM_SIZE.segment.r + 3;
  const bottom = c + 3;
  const g = ctx.createRadialGradient(c - 8, c - 14, 2, c, c - 4, r);
  g.addColorStop(0, look.light);
  g.addColorStop(0.55, look.mid);
  g.addColorStop(1, look.dark);
  ctx.beginPath();
  ctx.arc(c, c, r, Math.PI + 0.12, -0.12);
  ctx.quadraticCurveTo(c, bottom + 6, c - r * Math.cos(0.12), c - r * Math.sin(0.12));
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = look.outline;
  ctx.lineWidth = 2.8;
  ctx.lineJoin = 'round';
  ctx.stroke();
  // Junta central y remache.
  ctx.strokeStyle = 'rgba(47, 65, 85, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(c, c + 2, r * 0.62, Math.PI + 0.35, -0.35);
  ctx.stroke();
  if (look.label) floppyLabel(ctx, c + 3, c - 12, 16, 9, 0.15);
  else rivet(ctx, c + 7, c - 14, 2.6, look);
  ellipse(ctx, c - 8, c - 14, 7, 3.5, look.label ? 'rgba(255, 255, 255, 0.28)' : 'rgba(255, 255, 255, 0.65)', -0.45);
}

/** Escupitajo (T-007): gota de moco verde neon con contorno oscuro y una estela de gotitas detras (a la derecha). */
export function paintSpit(ctx: Ctx, _w: number, h: number): void {
  const cy = h / 2;
  const cx = SPIT_SIZE.cx;
  const drops: Array<[number, number, number]> = [
    [cx + 23, cy - 3, 2.6],
    [cx + 16, cy + 3, 3.6],
    [cx + 10, cy - 1, 5.2],
  ];
  for (const [x, y, r] of drops) {
    circle(ctx, x, y, r + 1.2, GOO.outline);
    circle(ctx, x, y, r, GOO.mid);
  }
  const g = ctx.createRadialGradient(cx - 3, cy - 4, 1, cx, cy, 11);
  g.addColorStop(0, GOO.light);
  g.addColorStop(0.45, GOO.mid);
  g.addColorStop(1, GOO.dark);
  ctx.beginPath();
  ctx.moveTo(cx - 11, cy);
  ctx.bezierCurveTo(cx - 11, cy - 9, cx + 4, cy - 11, cx + 11, cy - 4);
  ctx.quadraticCurveTo(cx + 13, cy, cx + 11, cy + 4);
  ctx.bezierCurveTo(cx + 4, cy + 11, cx - 11, cy + 9, cx - 11, cy);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = GOO.outline;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ellipse(ctx, cx - 4, cy - 4, 4, 2.4, 'rgba(255, 255, 255, 0.85)', -0.4);
  // Un pixel de la corrupcion dentro de la gota.
  ctx.fillStyle = 'rgba(180, 140, 255, 0.9)';
  ctx.fillRect(cx + 2, cy + 1, 3.5, 3.5);
}
