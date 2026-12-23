/**
 * Arte de Sasser, el Reinicio (T-101), jefe del brote 10, sin Phaser: los pintores de sus piezas en las tres propuestas de SS-10. Las compara
 * la galeria `/proposals/jefes.html` (`SASSER_DESIGNS`). Las piezas: el anillo del cuerpo, la cabeza con seis caras (`SasserMood`), la luz
 * encendida y apagada, y lo que lleva detras (la farola o el enchufe). Como se montan, en `sasserRig.ts`.
 *
 * Las tres son un gusano de noche, anil como el cielo a oscuras, con OCHO luces ambar en el cuerpo: se encienden todas al pararse a contar y
 * se apagan de una en una, asi que la cuenta se lee en el sin mirar arriba. El ambar es el de sus siluetas (`REBOOT_INK`). Ni ventanas
 * de aviso, ni logotipos, ni el mensaje del virus de verdad.
 *
 * Mismo estilo que los gusanos (`wormArt.ts`): degradado con la luz arriba a la izquierda, contorno oscuro y pecas de virus en verde.
 * Medidas en pixeles de diseno con 160 por casilla, mirando a la izquierda.
 */
import { type Ctx, circle, ellipse } from './canvasKit';
import { eye, freckles, radial, roundRect, stroke } from './bugArt';
import { REBOOT_INK } from './rebootArt';

export type SasserDesign = 'lanterns' | 'streetlight' | 'cable';
export const SASSER_DESIGN_IDS: readonly SasserDesign[] = ['lanterns', 'streetlight', 'cable'];

/** Caras: tranquilo, enfurecido, contando, mordiendo, dolorido y bizco (aturdido tras cancelarle la cuenta). */
export type SasserMood = 'idle' | 'angry' | 'count' | 'bite' | 'hurt' | 'dizzy';
export const SASSER_MOODS: readonly SasserMood[] = ['idle', 'angry', 'count', 'bite', 'hurt', 'dizzy'];

export interface SasserProposal {
  readonly id: SasserDesign;
  readonly letter: string;
  readonly name: string;
  /** Para el rotulo de la galeria. */
  readonly short: string;
  readonly about: string;
}

export const SASSER_DESIGNS: readonly SasserProposal[] = [
  {
    id: 'lanterns',
    letter: 'A',
    name: 'Gusano de luz',
    short: 'farolillos',
    about:
      'Un gusano gordo con gorro de dormir y ocho farolillos de papel en el lomo. Al contar se arquea y los enciende todos; se apagan de la cola a la cabeza. Si se lo cancelan, los farolillos revientan y se quedan colgando.',
  },
  {
    id: 'streetlight',
    letter: 'B',
    name: 'Gusano farola',
    short: 'farola',
    about:
      'Un gusano que lleva una farola a cuestas, como un caracol su casa. Alrededor del farol hay ocho bombillas, que se apagan en círculo, como un reloj. Al contar, la farola se pone derecha.',
  },
  {
    id: 'cable',
    letter: 'C',
    name: 'Gusano cable',
    short: 'cable',
    about:
      'Un cable grueso con el enchufe en la cola y la cabeza de interruptor. Lleva una luz en cada tramo. Al contar se levanta como una cobra y las luces se apagan del enchufe al interruptor.',
  },
];

/** La que usa el juego hasta que Carmine elija en la galeria (SS-10): los farolillos, la recomendada. */
export const SASSER_DESIGN: SasserDesign = 'lanterns';

/**
 * Lienzos de las piezas, en pixeles de diseno. `cx`, `cy` es el punto por el que se coloca cada una: el centro en el anillo y la cabeza, el
 * pie en la luz y la farola, y donde nace el enchufe.
 */
export const SASSER_SIZE = {
  ring: { width: 112, height: 112, cx: 56, cy: 56 },
  head: { width: 270, height: 250, cx: 150, cy: 150 },
  light: { width: 52, height: 64, cx: 26, cy: 60 },
  pack: { width: 240, height: 290, cx: 120, cy: 274 },
  plug: { width: 110, height: 70, cx: 20, cy: 35 },
  star: 30,
} as const;

/** Cuantas luces lleva: una por segundo de la cuenta (`REBOOT.countMs`; lo vigila `sasserArt.test.ts`). */
export const SASSER_LIGHTS = 8;

/** Radio del anillo pintado: el montaje lo escala al de cada uno. */
export const RING_RADIUS = 46;

export const SASSER_COLORS = {
  outline: '#130b28',
  /** Claro, medio y oscuro de la piel. */
  skin: ['#b3a6ec', '#5f4ea6', '#2b2060'],
  /** La goma del cable. */
  rubber: ['#8d84b4', '#453c6b', '#1f1938'],
  metal: ['#f4ecd6', '#b9a77c', '#6b5a37'],
  cloth: ['#8ea2f2', '#3f55b4', '#1d2866'],
  led: '#39ff88',
  cheek: 'rgba(255, 178, 120, 0.55)',
  mouth: '#220a2c',
} as const;

const C = SASSER_COLORS;

// ---------------------------------------------------------------------------
// Cuerpo y luces

/** Anillo del cuerpo: el del gusano, con la veta ambar por dentro. El del cable es un tramo de goma con su virola. */
export function paintSasserRing(ctx: Ctx, design: SasserDesign): void {
  const { cx, cy } = SASSER_SIZE.ring;
  const r = RING_RADIUS;
  ctx.translate(cx, cy);
  if (design === 'cable') {
    roundRect(ctx, -r * 0.92, -r * 0.94, r * 1.84, r * 1.88, r * 0.56);
    const g = ctx.createLinearGradient(0, -r, 0, r);
    g.addColorStop(0, C.rubber[0]);
    g.addColorStop(0.4, C.rubber[1]);
    g.addColorStop(1, C.rubber[2]);
    ctx.fillStyle = g;
    ctx.fill();
    stroke(ctx, C.outline, 5);
    // Las estrias de la goma, a los lados de la luz.
    for (const x of [-r * 0.6, r * 0.6]) {
      ctx.beginPath();
      ctx.moveTo(x, -r * 0.7);
      ctx.lineTo(x, r * 0.7);
      stroke(ctx, 'rgba(19, 11, 40, 0.55)', 6);
    }
    ellipse(ctx, 0, -r * 0.62, r * 0.46, r * 0.12, 'rgba(255, 255, 255, 0.3)');
    return;
  }
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.96, 0, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, 0, 0, r, C.skin);
  ctx.fill();
  stroke(ctx, C.outline, 5);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, r - 3, r * 0.96 - 3, 0, 0, Math.PI * 2);
  ctx.clip();
  // La panza, mas clara, y la veta ambar.
  ellipse(ctx, -r * 0.05, r * 0.82, r * 0.78, r * 0.44, 'rgba(255, 214, 160, 0.2)');
  ctx.beginPath();
  ctx.ellipse(r * 0.16, -r * 0.08, r * 0.64, r * 0.88, 0, -1.15, 1.15);
  stroke(ctx, 'rgba(255, 194, 77, 0.6)', 3.6);
  ellipse(ctx, -r * 0.34, -r * 0.6, r * 0.28, r * 0.12, 'rgba(255, 255, 255, 0.32)', -0.5);
  ctx.restore();
}

/** Una luz del cuerpo, encendida o apagada: farolillo de papel (A), bombilla de la farola (B) o piloto del cable (C). El pie, abajo. */
export function paintSasserLight(ctx: Ctx, design: SasserDesign, lit: boolean): void {
  const { cx, cy } = SASSER_SIZE.light;
  ctx.translate(cx, cy);
  if (design === 'lanterns') paintPaperLantern(ctx, lit);
  else if (design === 'streetlight') paintBulb(ctx, lit);
  else paintPilot(ctx, lit);
}

function glass(ctx: Ctx, x: number, y: number, r: number, lit: boolean): CanvasGradient {
  const g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.25, r * 0.08, x, y, r);
  g.addColorStop(0, lit ? '#fffdf0' : '#8a84a4');
  g.addColorStop(0.5, lit ? '#ffd766' : '#544d70');
  g.addColorStop(1, lit ? '#f28a1c' : '#2c2742');
  return g;
}

function paintPaperLantern(ctx: Ctx, lit: boolean): void {
  // El palo.
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -16);
  stroke(ctx, C.outline, 7);
  const y = -34;
  ctx.beginPath();
  ctx.ellipse(0, y, 21, 18, 0, 0, Math.PI * 2);
  ctx.fillStyle = glass(ctx, 0, y, 22, lit);
  ctx.fill();
  stroke(ctx, C.outline, 4);
  // Las varillas del papel.
  for (const dy of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(-17, y + dy * 0.9);
    ctx.quadraticCurveTo(0, y + dy + 4, 17, y + dy * 0.9);
    stroke(ctx, lit ? 'rgba(160, 78, 10, 0.55)' : 'rgba(16, 10, 30, 0.6)', 2);
  }
  ctx.fillStyle = C.outline;
  roundRect(ctx, -10, y - 22, 20, 7, 2);
  ctx.fill();
  roundRect(ctx, -10, y + 14, 20, 7, 2);
  ctx.fill();
}

function paintBulb(ctx: Ctx, lit: boolean): void {
  ctx.fillStyle = C.metal[1];
  roundRect(ctx, -8, -13, 16, 13, 3);
  ctx.fill();
  stroke(ctx, C.outline, 3.4);
  circle(ctx, 0, -27, 16, glass(ctx, 0, -27, 17, lit));
  ctx.beginPath();
  ctx.arc(0, -27, 16, 0, Math.PI * 2);
  stroke(ctx, C.outline, 3.8);
  ellipse(ctx, -6, -33, 5, 3, `rgba(255, 255, 255, ${lit ? 0.9 : 0.35})`, -0.6);
}

/** El piloto va encima de su tramo de cable: el pie es su centro. */
function paintPilot(ctx: Ctx, lit: boolean): void {
  const y = -20;
  circle(ctx, 0, y, 18, C.outline);
  circle(ctx, 0, y, 15, C.metal[1]);
  circle(ctx, 0, y, 11.5, glass(ctx, 0, y, 12, lit));
  ellipse(ctx, -4, y - 4.5, 4, 2.6, `rgba(255, 255, 255, ${lit ? 0.95 : 0.35})`, -0.6);
}

// ---------------------------------------------------------------------------
// Lo que lleva detras

/** Las ocho bombillas de la farola, alrededor de su farol, de la de arriba a la izquierda dando la vuelta. Respecto a su pie. */
export const LAMP = { x: 0, y: -168, r: 66 } as const;

/** La farola: su silla en el lomo, el poste torcido y el farol redondo con su tejadillo. Las bombillas van aparte. */
export function paintStreetlight(ctx: Ctx): void {
  const { cx, cy } = SASSER_SIZE.pack;
  ctx.translate(cx, cy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // El poste, con sus anillos.
  for (const [color, width] of [[C.outline, 25], [C.rubber[1], 16]] as const) {
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(0, LAMP.y + LAMP.r - 8);
    stroke(ctx, color, width);
  }
  ctx.beginPath();
  ctx.moveTo(-4, -14);
  ctx.lineTo(-4, LAMP.y + LAMP.r);
  stroke(ctx, 'rgba(255, 255, 255, 0.26)', 3.4);
  for (const y of [-26, -84]) {
    roundRect(ctx, -16, y - 6, 32, 12, 5);
    ctx.fillStyle = C.metal[1];
    ctx.fill();
    stroke(ctx, C.outline, 3.6);
  }
  // La silla, atada al lomo.
  ctx.beginPath();
  ctx.moveTo(-44, 10);
  ctx.quadraticCurveTo(-34, -16, 0, -17);
  ctx.quadraticCurveTo(34, -16, 44, 10);
  ctx.quadraticCurveTo(0, -3, -44, 10);
  ctx.closePath();
  ctx.fillStyle = radial(ctx, 0, -4, 44, C.metal);
  ctx.fill();
  stroke(ctx, C.outline, 4);
  // El aro de las bombillas y el farol.
  for (const [color, width] of [[C.outline, 16], [C.metal[2], 8]] as const) {
    ctx.beginPath();
    ctx.arc(LAMP.x, LAMP.y, LAMP.r - 10, 0, Math.PI * 2);
    stroke(ctx, color, width);
  }
  const glow = ctx.createRadialGradient(-10, LAMP.y - 12, 4, 0, LAMP.y, 48);
  glow.addColorStop(0, '#fff6d8');
  glow.addColorStop(0.55, '#f2bf62');
  glow.addColorStop(1, '#94631e');
  circle(ctx, LAMP.x, LAMP.y, 44, glow);
  ctx.beginPath();
  ctx.arc(LAMP.x, LAMP.y, 44, 0, Math.PI * 2);
  stroke(ctx, C.outline, 4);
  // El simbolo de encender, en el cristal.
  ctx.beginPath();
  ctx.arc(0, LAMP.y + 3, 18, -Math.PI * 0.28, Math.PI * 1.28);
  stroke(ctx, REBOOT_INK.deep, 7);
  ctx.beginPath();
  ctx.moveTo(0, LAMP.y - 21);
  ctx.lineTo(0, LAMP.y - 1);
  stroke(ctx, REBOOT_INK.deep, 7);
}

/** El enchufe de la cola del cable, con sus dos patas hacia la derecha. */
export function paintPlug(ctx: Ctx): void {
  const { cx, cy } = SASSER_SIZE.plug;
  ctx.translate(cx, cy);
  ctx.lineJoin = 'round';
  for (const y of [-11, 11]) {
    roundRect(ctx, 46, y - 5, 32, 10, 4);
    ctx.fillStyle = radial(ctx, 60, y, 20, C.metal);
    ctx.fill();
    stroke(ctx, C.outline, 3.6);
  }
  ctx.beginPath();
  ctx.moveTo(-12, -13);
  ctx.lineTo(14, -24);
  ctx.quadraticCurveTo(50, -29, 50, 0);
  ctx.quadraticCurveTo(50, 29, 14, 24);
  ctx.lineTo(-12, 13);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, -26, 0, 26);
  g.addColorStop(0, C.rubber[0]);
  g.addColorStop(0.45, C.rubber[1]);
  g.addColorStop(1, C.rubber[2]);
  ctx.fillStyle = g;
  ctx.fill();
  stroke(ctx, C.outline, 4.6);
  for (const x of [10, 20, 30]) {
    ctx.beginPath();
    ctx.moveTo(x, -13);
    ctx.lineTo(x, 13);
    stroke(ctx, 'rgba(19, 11, 40, 0.5)', 4);
  }
}

/** Estrella de mareado, la que le da vueltas a la cabeza aturdido. */
export function paintDizzyStar(ctx: Ctx, size: number): void {
  const c = size / 2;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? c - 3 : c * 0.42;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    ctx.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = REBOOT_INK.soft;
  ctx.fill();
  stroke(ctx, C.outline, 3);
}

// ---------------------------------------------------------------------------
// La cabeza

/** Radio de la cabeza de cada propuesta: de el salen la cara y el gorro. */
const HEAD_RADIUS: Record<SasserDesign, number> = { lanterns: 64, streetlight: 58, cable: 60 };

export function paintSasserHead(ctx: Ctx, design: SasserDesign, mood: SasserMood): void {
  const { cx, cy } = SASSER_SIZE.head;
  ctx.translate(cx, cy);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const r = HEAD_RADIUS[design];
  if (design === 'cable') paintSwitchHead(ctx, r, mood);
  else {
    if (design === 'streetlight') paintAntennae(ctx, r, mood);
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.94, 0, 0, Math.PI * 2);
    ctx.fillStyle = radial(ctx, 0, 0, r, C.skin);
    ctx.fill();
    stroke(ctx, C.outline, 5);
    ellipse(ctx, -r * 0.4, -r * 0.62, r * 0.26, r * 0.1, 'rgba(255, 255, 255, 0.34)', -0.45);
  }
  freckles(ctx, C.led, [
    [r * 0.6, -r * 0.02, 7],
    [r * 0.74, r * 0.18, 5],
    [r * 0.56, r * 0.28, 5],
  ]);
  face(ctx, mood, r);
  if (design === 'lanterns') paintNightcap(ctx, r, mood);
}

/**
 * La cara, con el centro de la cabeza en 0, 0. Contando abre mucho los ojos, con el iris ambar de sus luces, y sonrie de oreja a oreja;
 * bizco, las pupilas se juntan y se le sale la lengua.
 */
function face(ctx: Ctx, mood: SasserMood, r: number): void {
  const eyes = [
    { x: -r * 0.46, y: -r * 0.1, r: r * 0.25 },
    { x: r * 0.12, y: -r * 0.14, r: r * 0.22 },
  ];
  eyes.forEach((e, i) => {
    if (mood === 'dizzy') return crossEye(ctx, e.x, e.y, e.r, i === 0);
    if (mood === 'count') return litEye(ctx, e.x, e.y, e.r * 1.12);
    eye(ctx, e.x, e.y, e.r, e.r * 1.08, C.outline, mood === 'hurt', i === 0);
    if (mood === 'hurt') return;
    if (mood === 'idle') return lid(ctx, e);
    // Las cejas se juntan en el medio.
    const inner = i === 0 ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(e.x - inner * e.r * 1.05, e.y - e.r * 1.44);
    ctx.lineTo(e.x + inner * e.r * 0.95, e.y - e.r * 0.7);
    stroke(ctx, C.outline, 5.6);
  });
  ellipse(ctx, 0, r * 0.32, r * 0.15, r * 0.09, C.cheek);
  mouth(ctx, mood, -r * 0.34, r * 0.42);
}

/** Parpado a media asta: tranquilo, de quien lo tiene todo previsto. */
function lid(ctx: Ctx, e: { readonly x: number; readonly y: number; readonly r: number }): void {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(e.x, e.y, e.r, e.r * 1.08, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = C.skin[1];
  ctx.fillRect(e.x - e.r - 2, e.y - e.r * 1.3, e.r * 2 + 4, e.r * 0.8);
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(e.x - e.r * 0.96, e.y - e.r * 0.46);
  ctx.lineTo(e.x + e.r * 0.96, e.y - e.r * 0.46);
  stroke(ctx, C.outline, 3.4);
}

function litEye(ctx: Ctx, x: number, y: number, r: number): void {
  ellipse(ctx, x, y, r, r * 1.06, '#fffbea');
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 1.06, 0, 0, Math.PI * 2);
  stroke(ctx, C.outline, 3);
  const iris = ctx.createRadialGradient(x - r * 0.3, y, 1, x - r * 0.24, y, r * 0.66);
  iris.addColorStop(0, '#fff3c0');
  iris.addColorStop(0.45, REBOOT_INK.edge);
  iris.addColorStop(1, '#e0741a');
  circle(ctx, x - r * 0.24, y, r * 0.64, iris);
  circle(ctx, x - r * 0.26, y, r * 0.26, C.outline);
  circle(ctx, x - r * 0.42, y - r * 0.26, r * 0.16, '#ffffff');
}

/** Ojo de bizco: la pupila, pequena y pegada a la nariz. */
function crossEye(ctx: Ctx, x: number, y: number, r: number, front: boolean): void {
  ellipse(ctx, x, y, r, r * 1.1, '#ffffff');
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 1.1, 0, 0, Math.PI * 2);
  stroke(ctx, C.outline, 3);
  const px = x + (front ? 1 : -1) * r * 0.56;
  const py = y + r * (front ? 0.24 : -0.16);
  circle(ctx, px, py, r * 0.32, C.outline);
  circle(ctx, px - r * 0.1, py - r * 0.12, r * 0.12, '#ffffff');
}

function mouth(ctx: Ctx, mood: SasserMood, x: number, y: number): void {
  if (mood === 'hurt') {
    ellipse(ctx, x, y, 11, 10, C.mouth);
    ctx.beginPath();
    ctx.ellipse(x, y, 11, 10, 0, 0, Math.PI * 2);
    stroke(ctx, C.outline, 3);
    return;
  }
  if (mood === 'dizzy') {
    // Boca torcida, con la lengua fuera.
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 1);
    ctx.quadraticCurveTo(x - 9, y + 24, x + 4, y + 23);
    ctx.quadraticCurveTo(x + 14, y + 20, x + 10, y + 1);
    ctx.closePath();
    ctx.fillStyle = '#ee7f9e';
    ctx.fill();
    stroke(ctx, C.outline, 3.2);
    ctx.beginPath();
    ctx.moveTo(x - 22, y - 3);
    ctx.quadraticCurveTo(x - 12, y - 10, x - 4, y + 1);
    ctx.quadraticCurveTo(x + 6, y + 8, x + 24, y - 6);
    stroke(ctx, C.outline, 4);
    return;
  }
  if (mood === 'bite') {
    const jaws = () => {
      ctx.beginPath();
      ctx.moveTo(x - 25, y - 14);
      ctx.quadraticCurveTo(x - 2, y + 34, x + 27, y - 12);
      ctx.quadraticCurveTo(x, y - 6, x - 25, y - 14);
      ctx.closePath();
    };
    filled(ctx, jaws, C.mouth, 3.8, () => ellipse(ctx, x + 2, y + 13, 14, 8, '#d9688f'));
    ctx.fillStyle = '#fffaf0';
    for (const [dx, dy] of [[-15, -10], [-2, -7], [12, -8]] as const) {
      ctx.beginPath();
      ctx.moveTo(x + dx - 5, y + dy - 1.5);
      ctx.lineTo(x + dx + 5, y + dy - 1);
      ctx.lineTo(x + dx, y + dy + 9);
      ctx.closePath();
      ctx.fill();
    }
    return;
  }
  if (mood === 'idle') {
    ctx.beginPath();
    ctx.moveTo(x - 19, y - 3);
    ctx.quadraticCurveTo(x + 1, y + 11, x + 23, y - 8);
    stroke(ctx, C.outline, 4);
    return;
  }
  // Enfurecido, los dientes apretados; contando, la sonrisa mas ancha, de quien ya ha ganado.
  const wide = mood === 'count' ? 30 : 22;
  const grin = () => {
    ctx.beginPath();
    ctx.moveTo(x - wide, y - (mood === 'count' ? 10 : 4));
    ctx.quadraticCurveTo(x, y - (mood === 'count' ? 0 : 9), x + wide, y - (mood === 'count' ? 13 : 5));
    ctx.quadraticCurveTo(x + wide * 0.8, y + 14, x, y + 13);
    ctx.quadraticCurveTo(x - wide * 0.86, y + 12, x - wide, y - (mood === 'count' ? 10 : 4));
    ctx.closePath();
  };
  filled(ctx, grin, '#fffaf0', 3.8, () => {
    for (let dx = -wide + 11; dx < wide; dx += 11) {
      ctx.beginPath();
      ctx.moveTo(x + dx, y - 14);
      ctx.lineTo(x + dx, y + 15);
      stroke(ctx, C.outline, 2.2);
    }
  });
}

/** Rellena la forma de `trace`, pinta `inside` recortado a ella y repasa su contorno (recortar pierde el trazo: se vuelve a hacer). */
function filled(ctx: Ctx, trace: () => void, fill: string | CanvasGradient, line: number, inside: () => void): void {
  trace();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.save();
  ctx.clip();
  inside();
  ctx.restore();
  trace();
  stroke(ctx, C.outline, line);
}

/** Gorro de dormir, con la punta caida por delante y su borla, que es otra lucecita: "Buenas noches". */
function paintNightcap(ctx: Ctx, r: number, mood: SasserMood): void {
  const lit = mood !== 'hurt' && mood !== 'dizzy';
  const cloth = () => {
    ctx.beginPath();
    ctx.moveTo(r * 0.74, -r * 0.52);
    ctx.bezierCurveTo(r * 0.62, -r * 1.5, -r * 0.5, -r * 1.86, -r * 1.24, -r * 1.12);
    ctx.bezierCurveTo(-r * 1.42, -r * 0.94, -r * 1.5, -r * 0.7, -r * 1.42, -r * 0.42);
    ctx.bezierCurveTo(-r * 1.24, -r * 0.8, -r * 1.02, -r * 0.94, -r * 0.72, -r * 0.7);
    ctx.closePath();
  };
  const g = ctx.createLinearGradient(-r, -r * 1.6, r * 0.6, -r * 0.4);
  g.addColorStop(0, C.cloth[0]);
  g.addColorStop(0.55, C.cloth[1]);
  g.addColorStop(1, C.cloth[2]);
  // Las rayas de la tela, que siguen la caida.
  filled(ctx, cloth, g, 5, () => {
    for (const t of [0, 1, 2]) {
      ctx.beginPath();
      ctx.moveTo(r * (0.3 - t * 0.52), -r * 1.7);
      ctx.quadraticCurveTo(r * (0.24 - t * 0.5), -r * 1.1, r * (-0.02 - t * 0.46), -r * 0.5);
      stroke(ctx, 'rgba(236, 240, 255, 0.5)', 8);
    }
  });
  // La vuelta del gorro.
  for (const [color, width] of [[C.outline, 25], ['#e9ecff', 16]] as const) {
    ctx.beginPath();
    ctx.moveTo(-r * 0.76, -r * 0.62);
    ctx.quadraticCurveTo(-r * 0.02, -r * 1.02, r * 0.76, -r * 0.5);
    stroke(ctx, color, width);
  }
  const [bx, by] = [-r * 1.42, -r * 0.3];
  circle(ctx, bx, by, 17, C.outline);
  circle(ctx, bx, by, 13.4, glass(ctx, bx, by, 14, lit));
}

/** Dos antenas con una bombilla en cada punta (la farola). */
function paintAntennae(ctx: Ctx, r: number, mood: SasserMood): void {
  const lit = mood !== 'hurt' && mood !== 'dizzy';
  for (const [x0, x1, y1] of [[-r * 0.3, -r * 0.72, -r * 1.56], [r * 0.24, r * 0.3, -r * 1.66]] as const) {
    ctx.beginPath();
    ctx.moveTo(x0, -r * 0.8);
    ctx.quadraticCurveTo(x0, y1 * 0.92, x1, y1);
    stroke(ctx, C.outline, 6);
    circle(ctx, x1, y1, 13, C.outline);
    circle(ctx, x1, y1, 9.6, glass(ctx, x1, y1, 10, lit));
  }
}

/** Cabeza cuadrada de interruptor (el cable): la tecla en la frente, hundida del lado encendido mientras cuenta. */
function paintSwitchHead(ctx: Ctx, r: number, mood: SasserMood): void {
  roundRect(ctx, -r, -r * 1.24, r * 2, r * 2.12, r * 0.5);
  const g = ctx.createLinearGradient(-r, -r, r * 0.6, r);
  g.addColorStop(0, C.skin[0]);
  g.addColorStop(0.45, C.skin[1]);
  g.addColorStop(1, C.skin[2]);
  ctx.fillStyle = g;
  ctx.fill();
  stroke(ctx, C.outline, 5);
  const on = mood === 'count';
  const [w, h, x, y] = [r * 1.24, r * 0.6, -r * 0.1, -r * 0.8];
  roundRect(ctx, x - w / 2 - 6, y - h / 2 - 6, w + 12, h + 12, 13);
  ctx.fillStyle = C.outline;
  ctx.fill();
  // Las dos mitades de la tecla: la que esta apretada, mas honda.
  for (const [side, pressed, mark] of [[-1, on, 'I'], [1, !on, 'O']] as const) {
    ctx.save();
    roundRect(ctx, x - w / 2, y - h / 2, w, h, 9);
    ctx.clip();
    const half = side < 0 ? x - w / 2 : x;
    const shade = ctx.createLinearGradient(half, 0, half + w / 2, 0);
    const lit = side < 0 && on;
    const [hi, lo] = lit ? ['#fff0b8', '#f2a02c'] : pressed ? ['#4b4270', '#2c2546'] : ['#e9e3fb', '#a99fd0'];
    shade.addColorStop(side < 0 ? 0 : 1, hi);
    shade.addColorStop(side < 0 ? 1 : 0, lo);
    ctx.fillStyle = shade;
    ctx.fillRect(half, y - h / 2, w / 2, h);
    ctx.restore();
    const ink = lit ? REBOOT_INK.deep : pressed ? '#8f86b8' : '#4b4270';
    const mx = half + w / 4;
    ctx.beginPath();
    if (mark === 'I') {
      ctx.moveTo(mx, y - 8);
      ctx.lineTo(mx, y + 8);
    } else ctx.ellipse(mx, y, 6, 8, 0, 0, Math.PI * 2);
    stroke(ctx, ink, 4.6);
  }
}
