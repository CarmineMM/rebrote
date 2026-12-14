/**
 * Arte de Melissa, la Mensajera (T-065), jefa del brote 6, sin Phaser: lo registra `textures.ts` y lo colocan `melissaView.ts`
 * (en el tablero) y la foto de la ficha (`portrait.ts`). La Melissa real llegaba en un correo con un documento y se reenviaba
 * sola a cincuenta contactos. En el juego es una abeja cartera regordeta, con gorra, saca de cuero llena de cartas y una corneta
 * de posta, que flota detras de un escudo plantado en el suelo (ML-01). Sin logotipos de correos reales ni de programas: la
 * corneta es un instrumento de laton, no un emblema, y las insignias son un sobre, un hexagono o una banderita. Tres
 * propuestas, que se comparan en `/proposals/jefes.html`:
 * - **Sobre** (`envelope`): el escudo es un sobre gigante de pie, con su lacre rojo y su sello.
 * - **Panal** (`honeycomb`): el escudo es un panal de siete celdas de miel, con una gota que cuelga.
 * - **Buzon** (`mailbox`): el escudo es un buzon de pie, con su ranura, una carta asomando y la banderita levantada.
 * Mismo estilo que el resto (guia de graficos, seccion 10): degradado con la luz arriba a la izquierda, contorno del mismo tono
 * mas oscuro, un reflejo suave y cara tierna. Mira a la izquierda, como todos los enemigos.
 *
 * El juego usa `MELISSA_DESIGN`, el sobre (ML-01, hasta que Carmine elija). Piezas: la abeja con cada cara (`MelissaMood`), un
 * ala (la vista pone dos y las bate), la carta y la nota que vuelan, y la sombra de su casilla. El escudo de cada propuesta esta
 * en `melissaShieldArt.ts`, con las utilidades de dibujo de aqui.
 */
import { type Ctx, circle, ellipse } from './canvasKit';

export type MelissaDesign = 'envelope' | 'honeycomb' | 'mailbox';

/**
 * Lo que pone la cara: tranquila tras su escudo, hablando, tocando la corneta (mofletes hinchados y la corneta en la boca),
 * decidida en la pelea a saltos y dolorida.
 */
export type MelissaMood = 'calm' | 'talk' | 'horn' | 'rush' | 'hurt';

export const MELISSA_MOODS: readonly MelissaMood[] = ['calm', 'talk', 'horn', 'rush', 'hurt'];

export interface MelissaProposal {
  readonly id: MelissaDesign;
  readonly letter: string;
  readonly name: string;
  /** Nombre corto, para el rotulo del tablero de la galeria. */
  readonly short: string;
  readonly about: string;
}

/** Las propuestas de la galeria (ML-01). Sus textos no los ve el jugador: van en espanol sin `src/i18n/`. */
export const MELISSA_DESIGNS: readonly MelissaProposal[] = [
  {
    id: 'envelope',
    letter: 'A',
    name: 'Abeja cartera tras un sobre gigante',
    short: 'Sobre',
    about:
      'Una abeja cartera regordeta, con gorra, saca de cuero llena de cartas y corneta de posta, que flota detrás de un sobre gigante plantado en el suelo, con su lacre rojo y su sello. Al vaciarlo, el sobre se abre y vuelan las cartas.',
  },
  {
    id: 'honeycomb',
    letter: 'B',
    name: 'Abeja cartera tras un panal',
    short: 'Panal',
    about: 'La misma abeja, detrás de un escudo de panal de siete celdas de miel, con una gota que cuelga. Las balas se quedan pegadas en la miel.',
  },
  {
    id: 'mailbox',
    letter: 'C',
    name: 'Abeja cartera tras un buzón',
    short: 'Buzón',
    about: 'La misma abeja, detrás de un buzón de pie con su ranura, una carta asomando y la banderita levantada. Sin colores ni formas de ningún correo real.',
  },
];

/** La que usa el juego: el sobre (ML-01), hasta que Carmine elija en `/proposals/jefes.html`. */
export const MELISSA_DESIGN: MelissaDesign = 'envelope';

// ---------------------------------------------------------------------------
// Medidas

/**
 * Lienzos, en pixeles de diseno (160 por casilla, como el gusano). La abeja flota: se coloca por el punto del suelo bajo ella
 * (`footX`, `footY`). El escudo se planta en el suelo delante de ella (a la izquierda) y se coloca por su base.
 */
export const MELISSA_SIZE = {
  figure: { width: 300, height: 300, footX: 170, footY: 290 },
  wing: { width: 130, height: 96, rootX: 14, rootY: 84 },
  shield: { width: 220, height: 220, footX: 110, footY: 212 },
  /** La carta que vuela al recibir golpes, al posarse, al vaciarse el escudo y en el envio masivo. */
  letter: { width: 40, height: 30 },
  /** La nota que sale de la corneta. */
  note: { width: 30, height: 40 },
  /** Su sombra en la casilla a la que volara (ML-03 y ML-10), del tamano de una casilla. */
  mark: { width: 180, height: 110 },
} as const;

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** Donde esta cada cosa, respecto al punto del suelo bajo ella, en pixeles de diseno. */
export const MELISSA_RIG = {
  /** Encima de la gorra: el pico del bocadillo. */
  bubble: { x: -46, y: -272 },
  mouth: { x: -58, y: -174 },
  /** El centro del cuerpo: de ahi salen los destellos. */
  heart: { x: 0, y: -150 },
  /** La boca de la corneta, levantada: de ahi salen las notas y las ondas. */
  bell: { x: -134, y: -196 },
  /** La saca: de ahi salen las cartas. */
  satchel: { x: 40, y: -100 },
  /** La raiz de cada ala (la de atras y la de delante). */
  wings: [
    { x: -12, y: -188 },
    { x: 6, y: -184 },
  ],
  /** La base del escudo, en el suelo delante de ella, y su centro (donde chocan las balas). */
  shield: { x: -54, y: 0 },
  shieldHeart: { x: -54, y: -100 },
  /** Caja de doble clic, respecto al suelo bajo ella. */
  hitBox: { left: -140, right: 116, top: -276, bottom: 6 },
} as const;

// ---------------------------------------------------------------------------
// Colores

/** Abeja: amarillo miel con rayas de chocolate; contorno ambar oscuro. */
export const BEE = {
  light: '#fff6c0',
  mid: '#ffd84a',
  dark: '#e8a418',
  stripe: '#4a2c12',
  outline: '#6b3d08',
  blush: 'rgba(255, 120, 110, 0.5)',
  ink: '#2a1a0c',
} as const;

/** Lo de cartera: gorra azul marino, cuero, laton y el rojo del lacre. */
export const POST = {
  cap: '#2f4f9e',
  capDark: '#1c2c5c',
  leather: '#b8743a',
  leatherDark: '#7a4a1c',
  brass: '#f2c14e',
  brassDark: '#a8701a',
  paper: '#fffaf0',
  paperDark: '#e2cc98',
  paperEdge: '#8a6a3a',
  wax: '#d63a3a',
  waxDark: '#8a1414',
} as const;

// ---------------------------------------------------------------------------
// Utilidades

export function stroke(ctx: Ctx, color: string, width: number): void {
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Degradado redondo con la luz arriba a la izquierda. */
export function radial(ctx: Ctx, x: number, y: number, r: number, stops: readonly [string, string, string]): CanvasGradient {
  const g = ctx.createRadialGradient(x - r * 0.45, y - r * 0.5, r * 0.08, x, y, r * 1.15);
  g.addColorStop(0, stops[0]);
  g.addColorStop(0.55, stops[1]);
  g.addColorStop(1, stops[2]);
  return g;
}

export function linear(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, stops: readonly [string, string, string]): CanvasGradient {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, stops[0]);
  g.addColorStop(0.5, stops[1]);
  g.addColorStop(1, stops[2]);
  return g;
}

/** Reflejo suave arriba a la izquierda. */
export function shine(ctx: Ctx, x: number, y: number, rx: number, ry: number, alpha = 0.6): void {
  ellipse(ctx, x, y, rx, ry, `rgba(255, 255, 255, ${alpha})`, -0.5);
}

/** Un trazo con su contorno: primero grueso y oscuro, encima fino y del color. */
export function tube(ctx: Ctx, path: () => void, color: string, outline: string, width: number): void {
  path();
  stroke(ctx, outline, width + 4);
  path();
  stroke(ctx, color, width);
}

/** Un sobre pequeno de frente: papel, la solapa en V y el lacre. Lo usan la insignia, la saca y la carta que vuela. */
export function envelopeIcon(ctx: Ctx, x: number, y: number, w: number, h: number, seal = true): void {
  roundRect(ctx, x, y, w, h, Math.min(w, h) * 0.12);
  ctx.fillStyle = linear(ctx, x, y, x + w, y + h, [POST.paper, '#f6e7c4', POST.paperDark]);
  ctx.fill();
  stroke(ctx, POST.paperEdge, Math.max(1.6, w * 0.06));
  ctx.beginPath();
  ctx.moveTo(x + w * 0.06, y + h * 0.12);
  ctx.lineTo(x + w / 2, y + h * 0.6);
  ctx.lineTo(x + w * 0.94, y + h * 0.12);
  stroke(ctx, POST.paperEdge, Math.max(1.2, w * 0.045));
  if (seal) circle(ctx, x + w / 2, y + h * 0.6, Math.max(2.4, h * 0.16), POST.wax);
}

// ---------------------------------------------------------------------------
// La corneta de posta

/**
 * La corneta de posta: un tubo de laton enroscado en un aro, con la boquilla a un lado y la campana abierta al otro, y un
 * cordon rojo con su borla. `x`, `y`: el centro del aro; `angle`: hacia donde mira la campana (0, a la izquierda).
 */
function postHorn(ctx: Ctx, x: number, y: number, angle: number, size = 1): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  // El cordon, por detras.
  ctx.beginPath();
  ctx.moveTo(-6, 12);
  ctx.quadraticCurveTo(2, 34, 12, 30);
  stroke(ctx, '#b02020', 3);
  ellipse(ctx, 13, 34, 4, 7, POST.wax);
  // El aro enroscado: dos vueltas.
  for (const r of [16, 10]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    stroke(ctx, POST.brassDark, 9);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    stroke(ctx, POST.brass, 5);
  }
  // La boquilla, a la derecha.
  tube(ctx, () => {
    ctx.beginPath();
    ctx.moveTo(14, -6);
    ctx.lineTo(30, -10);
  }, POST.brass, POST.brassDark, 5);
  ellipse(ctx, 32, -10, 3, 5, POST.brassDark);
  // La campana, a la izquierda: un tubo que se abre en cono.
  tube(ctx, () => {
    ctx.beginPath();
    ctx.moveTo(-14, -6);
    ctx.lineTo(-28, -8);
  }, POST.brass, POST.brassDark, 6);
  ctx.beginPath();
  ctx.moveTo(-26, -12);
  ctx.quadraticCurveTo(-36, -14, -48, -24);
  ctx.lineTo(-48, 10);
  ctx.quadraticCurveTo(-36, -2, -26, -4);
  ctx.closePath();
  ctx.fillStyle = linear(ctx, -48, -24, -26, 10, ['#fff1b8', POST.brass, POST.brassDark]);
  ctx.fill();
  stroke(ctx, POST.brassDark, 2.6);
  ellipse(ctx, -48, -7, 5, 17, '#7a4a0c');
  shine(ctx, -6, -12, 6, 3, 0.75);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// La abeja

/** Las patitas que cuelgan: flota, no toca el suelo. */
function legs(ctx: Ctx, mood: MelissaMood): void {
  const tuck = mood === 'rush' ? 6 : 0;
  for (const [x0, y0, x1, y1] of [
    [-22, -122, -30, -94 + tuck],
    [-2, -118, -6, -90 + tuck],
    [22, -106, 26, -82 + tuck],
    [40, -100, 48, -78 + tuck],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2 + 4, (y0 + y1) / 2, x1, y1);
    stroke(ctx, BEE.stripe, 5);
    circle(ctx, x1, y1 + 2, 5, BEE.stripe);
  }
}

/** El abdomen a rayas, con su aguijon romo. */
function abdomen(ctx: Ctx): void {
  const shape = () => {
    ctx.beginPath();
    ctx.ellipse(40, -132, 62, 50, 0.35, 0, Math.PI * 2);
  };
  // Aguijon, por detras.
  ctx.beginPath();
  ctx.moveTo(92, -98);
  ctx.quadraticCurveTo(112, -92, 118, -84);
  ctx.quadraticCurveTo(106, -82, 94, -86);
  ctx.closePath();
  ctx.fillStyle = BEE.stripe;
  ctx.fill();
  shape();
  ctx.fillStyle = radial(ctx, 40, -132, 62, [BEE.light, BEE.mid, BEE.dark]);
  ctx.fill();
  ctx.save();
  shape();
  ctx.clip();
  ctx.translate(40, -132);
  ctx.rotate(0.35);
  for (const x of [-12, 14, 40]) {
    ctx.fillStyle = BEE.stripe;
    ctx.fillRect(x, -60, 13, 120);
  }
  ctx.restore();
  shape();
  stroke(ctx, BEE.outline, 3.4);
  shine(ctx, 18, -164, 18, 8, 0.55);
}

/** El torax peludo: un circulo con el borde de pelusa. */
function thorax(ctx: Ctx): void {
  const fill = radial(ctx, -6, -160, 38, ['#ffe9a0', '#f2b630', '#c98012']);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    circle(ctx, -6 + Math.cos(a) * 34, -160 + Math.sin(a) * 34, 8, BEE.outline);
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    circle(ctx, -6 + Math.cos(a) * 33, -160 + Math.sin(a) * 33, 6, '#f2b630');
  }
  circle(ctx, -6, -160, 34, fill);
}

/** La saca de cuero a un costado, con la correa cruzada y dos cartas asomando. */
function satchel(ctx: Ctx): void {
  // La correa, cruzando el pecho.
  tube(ctx, () => {
    ctx.beginPath();
    ctx.moveTo(-30, -192);
    ctx.quadraticCurveTo(-4, -150, 22, -116);
  }, POST.leather, POST.leatherDark, 7);
  // Las cartas, por detras de la solapa.
  ctx.save();
  ctx.translate(34, -118);
  ctx.rotate(-0.25);
  envelopeIcon(ctx, -10, -18, 26, 18);
  ctx.restore();
  ctx.save();
  ctx.translate(52, -116);
  ctx.rotate(0.3);
  envelopeIcon(ctx, -10, -18, 24, 17);
  ctx.restore();
  roundRect(ctx, 14, -112, 56, 42, 10);
  ctx.fillStyle = linear(ctx, 14, -112, 70, -70, ['#d8945a', POST.leather, '#8a5022']);
  ctx.fill();
  stroke(ctx, POST.leatherDark, 3);
  // Solapa con su hebilla.
  ctx.beginPath();
  ctx.moveTo(12, -112);
  ctx.lineTo(72, -112);
  ctx.quadraticCurveTo(70, -90, 42, -88);
  ctx.quadraticCurveTo(14, -90, 12, -112);
  ctx.closePath();
  ctx.fillStyle = '#9a5c28';
  ctx.fill();
  stroke(ctx, POST.leatherDark, 2.6);
  roundRect(ctx, 36, -96, 12, 9, 2);
  ctx.fillStyle = POST.brass;
  ctx.fill();
  stroke(ctx, POST.brassDark, 1.6);
}

/** La insignia de la gorra: distinta en cada propuesta (un sobre, un hexagono, una banderita). */
function badge(ctx: Ctx, design: MelissaDesign): void {
  if (design === 'envelope') {
    envelopeIcon(ctx, -70, -238, 20, 14, false);
  } else if (design === 'honeycomb') {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 6 + (i * Math.PI) / 3;
      const px = -60 + Math.cos(a) * 9;
      const py = -231 + Math.sin(a) * 9;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = POST.brass;
    ctx.fill();
    stroke(ctx, POST.brassDark, 2);
  } else {
    ctx.beginPath();
    ctx.moveTo(-66, -222);
    ctx.lineTo(-66, -242);
    stroke(ctx, POST.paper, 2.6);
    ctx.beginPath();
    ctx.moveTo(-66, -242);
    ctx.lineTo(-50, -237);
    ctx.lineTo(-66, -231);
    ctx.closePath();
    ctx.fillStyle = POST.wax;
    ctx.fill();
  }
}

/** La cabeza con su gorra de cartera y las antenas que salen por arriba. */
function head(ctx: Ctx, design: MelissaDesign): void {
  circle(ctx, -48, -196, 44, radial(ctx, -48, -196, 44, [BEE.light, BEE.mid, BEE.dark]));
  ctx.beginPath();
  ctx.arc(-48, -196, 44, 0, Math.PI * 2);
  stroke(ctx, BEE.outline, 3.4);
  shine(ctx, -70, -214, 10, 5, 0.5);
  // Antenas.
  for (const [x0, x1, y1] of [
    [-66, -90, -262],
    [-36, -22, -266],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(x0, -240);
    ctx.quadraticCurveTo((x0 + x1) / 2, -262, x1, y1);
    stroke(ctx, BEE.stripe, 4);
    circle(ctx, x1, y1, 7, radial(ctx, x1, y1, 7, ['#ffe9a0', '#f2b630', '#c98012']));
  }
  // Gorra: la copa, la cinta y la visera hacia la izquierda.
  ctx.beginPath();
  ctx.moveTo(-94, -224);
  ctx.bezierCurveTo(-92, -252, -60, -262, -36, -256);
  ctx.bezierCurveTo(-14, -250, -4, -238, -6, -224);
  ctx.closePath();
  ctx.fillStyle = radial(ctx, -50, -244, 44, ['#5a7fd0', POST.cap, '#22397a']);
  ctx.fill();
  stroke(ctx, POST.capDark, 3);
  roundRect(ctx, -94, -228, 88, 10, 4);
  ctx.fillStyle = POST.capDark;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-92, -220);
  ctx.quadraticCurveTo(-110, -220, -120, -212);
  ctx.quadraticCurveTo(-102, -208, -84, -214);
  ctx.closePath();
  ctx.fillStyle = '#1a2347';
  ctx.fill();
  stroke(ctx, POST.capDark, 2);
  shine(ctx, -64, -250, 12, 4, 0.4);
  badge(ctx, design);
}

/** Ojos, mofletes y boca segun `mood`. Mira a la izquierda. */
function face(ctx: Ctx, mood: MelissaMood): void {
  const eyes: readonly Point[] = [
    { x: -68, y: -196 },
    { x: -40, y: -199 },
  ];
  const puffed = mood === 'horn';
  for (const at of [
    { x: -80, y: -176 },
    { x: -28, y: -178 },
  ]) {
    ellipse(ctx, at.x, at.y, puffed ? 13 : 9, puffed ? 9 : 5, BEE.blush);
  }
  for (const at of eyes) {
    if (mood === 'hurt') {
      ctx.beginPath();
      ctx.moveTo(at.x - 7, at.y - 6);
      ctx.lineTo(at.x + 5, at.y);
      ctx.lineTo(at.x - 7, at.y + 6);
      stroke(ctx, BEE.ink, 3);
      continue;
    }
    if (mood === 'horn') {
      // Soplando con ganas: ojos cerrados de gusto.
      ctx.beginPath();
      ctx.arc(at.x, at.y + 3, 8, 1.15 * Math.PI, 1.85 * Math.PI);
      stroke(ctx, BEE.ink, 3);
      continue;
    }
    ellipse(ctx, at.x, at.y, 9, 11, BEE.ink);
    circle(ctx, at.x - 3, at.y - 4, 3.6, '#ffffff');
    circle(ctx, at.x + 3, at.y + 4, 1.6, '#ffffff');
    if (mood === 'rush') {
      // Decidida: cejas hacia abajo, hacia el centro.
      ctx.beginPath();
      ctx.moveTo(at.x - 10, at.y - 18);
      ctx.lineTo(at.x + 8, at.y - 13);
      stroke(ctx, BEE.ink, 3.4);
    }
  }
  const m = { x: -56, y: -176 };
  if (mood === 'talk') {
    ellipse(ctx, m.x, m.y, 8, 7, '#7a2a1a');
    ellipse(ctx, m.x, m.y + 3, 5, 3, '#ff8a7a');
  } else if (mood === 'hurt') {
    ctx.beginPath();
    ctx.moveTo(m.x - 9, m.y + 2);
    ctx.quadraticCurveTo(m.x - 4, m.y - 4, m.x, m.y + 2);
    ctx.quadraticCurveTo(m.x + 4, m.y + 6, m.x + 9, m.y);
    stroke(ctx, BEE.ink, 2.6);
  } else if (mood === 'rush') {
    ctx.beginPath();
    ctx.moveTo(m.x - 10, m.y - 2);
    ctx.quadraticCurveTo(m.x, m.y + 8, m.x + 10, m.y - 3);
    ctx.closePath();
    ctx.fillStyle = '#7a2a1a';
    ctx.fill();
    stroke(ctx, BEE.ink, 2.2);
  } else if (mood === 'calm') {
    ctx.beginPath();
    ctx.arc(m.x, m.y - 5, 8, 0.2 * Math.PI, 0.8 * Math.PI);
    stroke(ctx, BEE.ink, 2.6);
  }
}

/** El brazo de delante y la corneta: colgando a un lado o, al tocarla (`horn`), levantada hasta la boca. */
function armAndHorn(ctx: Ctx, mood: MelissaMood): void {
  const raised = mood === 'horn';
  const hand = raised ? { x: -72, y: -166 } : { x: -44, y: -130 };
  tube(ctx, () => {
    ctx.beginPath();
    ctx.moveTo(-24, -160);
    ctx.quadraticCurveTo(raised ? -44 : -30, raised ? -150 : -138, hand.x, hand.y);
  }, BEE.stripe, BEE.ink, 6);
  if (raised) postHorn(ctx, -88, -172, -0.3);
  else postHorn(ctx, -62, -124, 0.35, 0.9);
  circle(ctx, hand.x, hand.y, 7, BEE.mid);
  ctx.beginPath();
  ctx.arc(hand.x, hand.y, 7, 0, Math.PI * 2);
  stroke(ctx, BEE.outline, 2.4);
}

/**
 * La abeja entera en la propuesta `design`, con la cara de `mood`: sin alas (las pone la vista, que las bate) ni escudo
 * (va aparte, plantado en el suelo).
 */
export function paintMelissa(ctx: Ctx, design: MelissaDesign, mood: MelissaMood): void {
  const { footX, footY } = MELISSA_SIZE.figure;
  ctx.save();
  ctx.translate(footX, footY);
  legs(ctx, mood);
  abdomen(ctx);
  thorax(ctx);
  satchel(ctx);
  head(ctx, design);
  face(ctx, mood);
  armAndHorn(ctx, mood);
  ctx.restore();
}

/** Un ala transparente con sus venas, desde la raiz (abajo a la izquierda) hacia arriba a la derecha. */
export function paintMelissaWing(ctx: Ctx): void {
  const { rootX, rootY } = MELISSA_SIZE.wing;
  ctx.save();
  ctx.translate(rootX, rootY);
  ctx.rotate(-0.6);
  const shape = () => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(20, -40, 92, -52, 108, -20);
    ctx.bezierCurveTo(114, 0, 60, 14, 0, 0);
    ctx.closePath();
  };
  shape();
  const g = ctx.createLinearGradient(0, -40, 108, 0);
  g.addColorStop(0, 'rgba(235, 248, 255, 0.85)');
  g.addColorStop(1, 'rgba(190, 220, 250, 0.55)');
  ctx.fillStyle = g;
  ctx.fill();
  stroke(ctx, 'rgba(110, 140, 190, 0.9)', 2.4);
  for (const [x, y] of [
    [70, -34],
    [96, -14],
    [60, 4],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(4, 0);
    ctx.quadraticCurveTo(x * 0.5, y * 0.6, x, y);
    stroke(ctx, 'rgba(110, 140, 190, 0.55)', 1.4);
  }
  ellipse(ctx, 46, -26, 22, 6, 'rgba(255, 255, 255, 0.7)', -0.2);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Piezas sueltas

/** La carta que vuela: un sobre pequeno con su lacre. */
export function paintMelissaLetter(ctx: Ctx): void {
  const { width, height } = MELISSA_SIZE.letter;
  envelopeIcon(ctx, 3, 3, width - 6, height - 6);
}

/** La nota que sale de la corneta: una corchea de laton con contorno oscuro. */
export function paintMelissaNote(ctx: Ctx): void {
  ctx.beginPath();
  ctx.moveTo(19, 30);
  ctx.lineTo(19, 5);
  ctx.quadraticCurveTo(26, 10, 27, 18);
  stroke(ctx, POST.brassDark, 6);
  ctx.beginPath();
  ctx.moveTo(19, 30);
  ctx.lineTo(19, 5);
  ctx.quadraticCurveTo(26, 10, 27, 18);
  stroke(ctx, POST.brass, 3);
  ellipse(ctx, 12, 31, 9, 6.5, POST.brassDark, -0.4);
  ellipse(ctx, 12, 30.5, 7, 4.6, POST.brass, -0.4);
  circle(ctx, 9, 29, 1.8, '#fff6c0');
}

/**
 * Su sombra en la casilla a la que volara (ML-03 y ML-10): una mancha oscura con un aro discontinuo amarillo y cuatro marcas
 * hacia dentro. Tiene que leerse a 568 x 320: lineas gruesas, no detalles finos.
 */
export function paintMelissaMark(ctx: Ctx): void {
  const { width, height } = MELISSA_SIZE.mark;
  const cx = width / 2;
  const cy = height / 2;
  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, width * 0.44);
  g.addColorStop(0, 'rgba(40, 26, 10, 0.55)');
  g.addColorStop(0.65, 'rgba(40, 26, 10, 0.32)');
  g.addColorStop(1, 'rgba(40, 26, 10, 0)');
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, height / width);
  circle(ctx, 0, 0, width * 0.46, g);
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(cx, cy, width * 0.44, height * 0.42, 0, 0, Math.PI * 2);
  ctx.setLineDash([16, 10]);
  stroke(ctx, 'rgba(255, 210, 63, 0.95)', 5);
  ctx.setLineDash([]);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * width * 0.4, cy + Math.sin(a) * height * 0.38);
    ctx.lineTo(cx + Math.cos(a) * width * 0.28, cy + Math.sin(a) * height * 0.26);
    stroke(ctx, 'rgba(255, 210, 63, 0.95)', 5);
  }
  envelopeIcon(ctx, cx - 15, cy - 10, 30, 20);
}
