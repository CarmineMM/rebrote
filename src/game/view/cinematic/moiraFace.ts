/**
 * La cara de Moira (T-095, MO-02): sus rasgos y las tres maneras de ensenarla. En las unidades de la figura (`aiArt.ts`, pies
 * en 0, 0): rasgos hechos con luz sobre la silueta (`light`), la cara entera con piel (`full`) y solo ojos y boca
 * (`minimal`). En las tres, un hilo de luz fino le cruza la mejilla como una costura (MO-03). Sin Phaser: Canvas 2D.
 */
import { AI_COLORS, type AiLook } from './aiArt';
import { type Ctx, type Pt, mirror, smoothPath } from './geometry';
import { across, pts, sampleCurve, softSpot, stroke, swell } from './moiraKit';

export type MoiraFace = 'light' | 'full' | 'minimal';

/** Lo abierto que tiene cada ojo, de 0 a 1: el de la izquierda de la imagen y el de la derecha. */
export type MoiraEyes = readonly [number, number];

/** El contorno de la cara, lado derecho, de la frente a la barbilla: por dentro de la cabeza de la silueta. */
export const FACE_SIDE: readonly Pt[] = pts([0, -620], [11, -614.5], [21.5, -603.5], [26, -590], [27.2, -577], [26, -565], [22.6, -553.5], [16.6, -544], [9, -537.2], [4, -535.2], [0, -534.8]);

/** La cabeza cuando la cara se ve: el craneo de la silueta y, abajo, su mandibula (la de hoy es un ovalo liso). */
export const HEAD_WITH_JAW: readonly Pt[] = pts([0, -626], [21, -620], [30.6, -602], [31.4, -581], [27.6, -564], [23.2, -553], [16.8, -543.4], [9, -536.6], [0, -534.2]);

/** Los rasgos, lado derecho o centrados. Los del otro lado son su reflejo (`across`). */
export const FEATURES = {
  brow: pts([5.8, -588.4], [11, -590.6], [17, -591.2], [23, -588.2]),
  lidTop: pts([5.4, -576.8], [8.6, -579.6], [12.8, -580.9], [16.8, -580.2], [20.2, -577.8]),
  lidBottom: pts([20.2, -577.8], [16.6, -575.6], [12.4, -574.9], [8.6, -575.4], [5.4, -576.8]),
  crease: pts([6.8, -581.4], [12.6, -583.9], [18, -582.7], [21.2, -580]),
  noseSide: pts([4.8, -585.4], [3.4, -580], [2.7, -573], [3.2, -567], [5, -563.4], [5.2, -561], [3.4, -560.4]),
  noseBase: pts([-3.2, -560.4], [-1.4, -559.6], [0, -559.1], [1.4, -559.6], [3.2, -560.4]),
  mouth: pts([-8.2, -552], [-4.6, -552.6], [-1.6, -552.1], [0, -551.6], [1.6, -552.1], [4.6, -552.6], [8.2, -552]),
  lipTop: pts([-8.2, -552], [-4.6, -554.6], [-1.8, -556], [0, -555.1], [1.8, -556], [4.6, -554.6], [8.2, -552]),
  lipBottom: pts([8.2, -552], [5, -548.8], [2, -547.4], [0, -547.2], [-2, -547.4], [-5, -548.8], [-8.2, -552]),
  /** El hilo de la mejilla: del parpado a la mandibula, y sigue por el cuello. */
  thread: pts([15.6, -574.6], [17.4, -568.6], [17.8, -562], [15.8, -555], [13.2, -548.4], [12, -541.6]),
  neckThread: pts([10.6, -537], [9.4, -530], [9.8, -522], [12.4, -514], [17, -508]),
} as const;

/** El centro de cada ojo y el ancho del iris. */
export const MOIRA_EYE = { x: 12.8, y: -578.1, iris: 3.1 } as const;

const SKIN = { light: '#cfcac6', mid: '#a09da6', dark: '#565468', deep: '#24222f', lip: '#7f5560', lipDark: '#46303c', brow: '#1d1a24' } as const;

/** La luz de sus ojos y de sus cables, para los halos. */
const GLOW = '125, 255, 192';

export function facePath(ctx: Ctx): void {
  smoothPath(ctx, [...FACE_SIDE, ...mirror(FACE_SIDE).slice(1, -1)], true);
}

/** El hueco del ojo, entre los parpados, con lo abierto que este (0, una raya). */
function eyePath(ctx: Ctx, side: number, open: number): void {
  const y = (p: Pt) => MOIRA_EYE.y + 0.6 + (p.y - MOIRA_EYE.y - 0.6) * Math.max(0.08, open);
  const at = (list: readonly Pt[]) => list.map((p) => ({ x: p.x * side, y: y(p) }));
  smoothPath(ctx, [...at(FEATURES.lidTop), ...at(FEATURES.lidBottom).slice(1, -1)], true, 0.95);
}

/** Un ojo: la luz verde azulada de siempre, con el parpado que la corta por arriba y el iris algo mas claro. */
function paintEye(ctx: Ctx, side: number, open: number, look: AiLook, face: MoiraFace): void {
  const { x, y, iris } = MOIRA_EYE;
  const lid = side > 0 ? FEATURES.lidTop : across(FEATURES.lidTop);
  if (open <= 0.02) {
    // Cerrado: solo la raya de las pestanas, que baja un poco.
    const closed = lid.map((p) => ({ x: p.x, y: -576.4 + (p.y + 578) * -0.35 }));
    stroke(ctx, closed, swell(1, 0.5), face === 'full' ? SKIN.brow : AI_COLORS.light, face === 'full' ? 0.9 : 0.35);
    return;
  }
  if (look.glows) {
    softSpot(ctx, x * side, y, 30, 17, GLOW, 0.36 * open);
    softSpot(ctx, x * side, y, 13, 9, GLOW, 0.4 * open);
  }
  ctx.save();
  ctx.beginPath();
  eyePath(ctx, side, open);
  ctx.fillStyle = face === 'full' ? '#1f5a4c' : AI_COLORS.light;
  ctx.fill();
  ctx.clip();
  if (face === 'full') softSpot(ctx, x * side, y + 0.6, 10, 5, GLOW, 0.7);
  // El iris, medio tapado por el parpado: mira de frente, sin prisa.
  ctx.beginPath();
  ctx.arc(x * side, y - 0.2, iris, 0, Math.PI * 2);
  ctx.fillStyle = face === 'full' ? AI_COLORS.light : '#c4ffe2';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x * side, y - 0.2, iris * 0.42, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
}

/** El hilo de la mejilla: una puntada seguida de luz, mas viva a trozos, que sigue por el cuello. */
function paintThread(ctx: Ctx, look: AiLook): void {
  for (const line of [FEATURES.thread, FEATURES.neckThread]) {
    if (look.glows) stroke(ctx, line, swell(3.6, 0.4), `rgba(${GLOW}, 0.13)`);
    stroke(ctx, line, swell(0.5, 0.35, 0.4), AI_COLORS.light, 0.5);
    const along = sampleCurve(line, 8);
    for (let i = 1; i + 3 < along.length; i += 5) stroke(ctx, along.slice(i, i + 4), swell(0.62, 0.5, 0.5), AI_COLORS.lightCore, 0.9);
  }
}

/** a) Rasgos hechos con luz: los planos de la cara apenas alumbrados y sus lineas, mas fuertes del lado de la luz. */
function paintLightFace(ctx: Ctx, look: AiLook): void {
  ctx.save();
  ctx.beginPath();
  facePath(ctx);
  ctx.clip();
  // La luz viene de la izquierda de la imagen y resbala por los planos.
  const plane = (x: number, y: number, rx: number, ry: number, alpha: number, angle = 0) => softSpot(ctx, x, y, rx, ry, '110, 226, 180', alpha, angle);
  plane(-27, -572, 15, 40, 0.3, 0.05);
  plane(-17, -565, 15, 10, 0.24, -0.5);
  plane(-12, -600, 34, 20, 0.08);
  plane(17, -567, 13, 9, 0.12, 0.5);
  plane(-1.2, -574, 4.2, 17, 0.24);
  plane(-0.6, -563.6, 5, 4, 0.26);
  plane(-5, -541, 18, 9, 0.12);
  plane(-0.6, -549.8, 8, 3.2, 0.26);
  ctx.restore();
  const line = (points: readonly Pt[], width: number, alpha: number, peak = 0.5) => {
    if (look.glows) stroke(ctx, points, swell(width * 3.4, peak), `rgba(${GLOW}, 0.15)`, alpha);
    stroke(ctx, points, swell(width, peak), AI_COLORS.light, alpha);
  };
  line(across(FEATURES.brow), 1.1, 0.66, 0.4);
  line(FEATURES.brow, 0.95, 0.46, 0.4);
  line(across(FEATURES.crease), 0.5, 0.5);
  line(FEATURES.crease, 0.45, 0.34);
  // La nariz: un solo lado, de la ceja a la aleta, y la sombra de la punta.
  line(across(FEATURES.noseSide), 0.9, 0.74, 0.72);
  line(FEATURES.noseBase, 0.6, 0.6);
  line(FEATURES.noseSide.slice(4), 0.55, 0.42);
  // La boca: cerrada y tranquila.
  line(FEATURES.mouth, 0.95, 0.9);
  line(FEATURES.lipTop, 0.5, 0.5);
  line(FEATURES.lipBottom.slice(1, -1), 0.8, 0.6);
}

/** b) La cara entera: piel palida con la luz fria de sus ojos y de sus cables, en penumbra por un lado. */
function paintFullFace(ctx: Ctx, look: AiLook): void {
  ctx.save();
  // El cuello, con la sombra de la barbilla, que se pierde en el vestido.
  ctx.beginPath();
  smoothPath(ctx, [...pts([10.5, -546], [10.8, -530], [13, -516.5], [27, -509], [0, -494]), ...across(pts([27, -509], [13, -516.5], [10.8, -530], [10.5, -546]))], true, 0.7);
  const neck = ctx.createLinearGradient(0, -541, 0, -500);
  neck.addColorStop(0, SKIN.deep);
  neck.addColorStop(0.45, SKIN.dark);
  neck.addColorStop(1, AI_COLORS.body);
  ctx.fillStyle = neck;
  ctx.fill();
  ctx.beginPath();
  facePath(ctx);
  const skin = ctx.createLinearGradient(-27, -592, 27, -560);
  skin.addColorStop(0, SKIN.light);
  skin.addColorStop(0.42, SKIN.mid);
  skin.addColorStop(1, SKIN.dark);
  ctx.fillStyle = skin;
  ctx.fill();
  ctx.clip();
  const shade = (x: number, y: number, rx: number, ry: number, alpha: number, angle = 0) => softSpot(ctx, x, y, rx, ry, '34, 32, 46', alpha, angle);
  const light = (x: number, y: number, rx: number, ry: number, alpha: number, angle = 0) => softSpot(ctx, x, y, rx, ry, '236, 236, 230', alpha, angle);
  // Las sombras: el pelo sobre la frente, las cuencas, bajo el pomulo, un lado de la nariz y la barbilla.
  shade(0, -625, 44, 24, 0.95);
  shade(31, -574, 20, 48, 0.8);
  shade(-31, -580, 9, 40, 0.5);
  for (const side of [-1, 1]) {
    shade(side * 11.6, -582.6, 14, 8, 0.5, side * -0.1);
    shade(side * 23, -553, 9, 19, side > 0 ? 0.6 : 0.5, side * 0.5);
    shade(side * 4.4, -582, 4.4, 9, 0.4);
  }
  shade(4.2, -570, 4.4, 14, 0.42);
  shade(0.6, -558, 8, 3.2, 0.5);
  shade(0, -545, 9, 2.8, 0.34);
  shade(3, -531, 28, 8, 0.7);
  // Las luces: frente, pomulo, tabique, punta de la nariz y barbilla.
  light(-9, -600, 19, 10, 0.24);
  light(-17.5, -567.5, 11, 7, 0.4, -0.4);
  light(-1, -574, 2.8, 15, 0.42);
  light(-0.8, -563.8, 3.6, 3, 0.5);
  light(-2, -540.6, 8, 4, 0.26);
  if (look.glows) {
    // La luz de los ojos cae en las mejillas, y la del pelo, en los bordes.
    for (const side of [-1, 1]) {
      softSpot(ctx, side * 13, -570, 17, 12, GLOW, 0.24);
      softSpot(ctx, side * 28, -566, 7, 40, GLOW, 0.3);
    }
  }
  ctx.restore();
  // Las aletas de la nariz.
  stroke(ctx, FEATURES.noseSide.slice(4), swell(0.7), SKIN.deep, 0.5);
  stroke(ctx, across(FEATURES.noseSide.slice(4)), swell(0.6), SKIN.dark, 0.6);
  stroke(ctx, FEATURES.noseBase, swell(0.8), SKIN.deep, 0.5);
  // Los labios.
  ctx.beginPath();
  smoothPath(ctx, [...FEATURES.lipTop, ...FEATURES.lipBottom.slice(1, -1)], true, 0.9);
  const lips = ctx.createLinearGradient(-8, -556, 8, -547);
  lips.addColorStop(0, SKIN.lip);
  lips.addColorStop(1, SKIN.lipDark);
  ctx.fillStyle = lips;
  ctx.fill();
  softSpot(ctx, -1.6, -549.8, 5, 1.7, '232, 214, 214', 0.4);
  stroke(ctx, FEATURES.mouth, swell(0.85), '#2a1a24', 0.9);
  for (const flip of [false, true]) {
    const at = (list: readonly Pt[]) => (flip ? across(list) : list);
    stroke(ctx, at(FEATURES.brow), swell(1.55, 0.35, 0.2), SKIN.brow, 0.78);
    stroke(ctx, at(FEATURES.crease), swell(0.6), SKIN.deep, 0.55);
  }
}

/** Las pestanas de arriba, por encima de la luz del ojo. */
function paintLashes(ctx: Ctx, side: number, open: number, color: string, width: number): void {
  const lid = (side > 0 ? FEATURES.lidTop : across(FEATURES.lidTop)).map((p) => ({ x: p.x, y: MOIRA_EYE.y + 0.6 + (p.y - MOIRA_EYE.y - 0.6) * Math.max(0.08, open) - 0.2 }));
  const last = lid[lid.length - 1];
  stroke(ctx, [...lid, { x: last.x + side * 1.6, y: last.y + 0.1 }], swell(width, 0.7, 0.25), color, 0.95);
}

/** c) Solo ojos y boca: la silueta de hoy y una linea para los labios. */
function paintMinimalFace(ctx: Ctx, look: AiLook): void {
  if (look.glows) stroke(ctx, FEATURES.mouth, swell(3.4), `rgba(${GLOW}, 0.14)`);
  stroke(ctx, FEATURES.mouth, swell(1, 0.5), AI_COLORS.light, 0.75);
  stroke(ctx, FEATURES.lipBottom.slice(2, -2), swell(0.6), AI_COLORS.light, 0.4);
}

const PAINT: Record<MoiraFace, (ctx: Ctx, look: AiLook) => void> = { light: paintLightFace, full: paintFullFace, minimal: paintMinimalFace };

/** Pinta la cara de frente sobre la cabeza de la figura, con sus ojos y el hilo de la mejilla. */
export function paintMoiraFace(ctx: Ctx, face: MoiraFace, eyes: MoiraEyes, look: AiLook): void {
  ctx.save();
  PAINT[face](ctx, look);
  paintThread(ctx, look);
  ([-1, 1] as const).forEach((side, i) => {
    paintEye(ctx, side, eyes[i], look, face);
    if (eyes[i] > 0.02) paintLashes(ctx, side, eyes[i], face === 'full' ? SKIN.brow : AI_COLORS.body, face === 'full' ? 1.5 : 1.1);
  });
  ctx.restore();
}

/**
 * La media cara (el "Mientras tanto..." del brote 11): la oscuridad se come la mitad izquierda de la imagen, por encima de
 * la cara ya pintada. `color` es el del fondo, opaco.
 */
export function paintHalfShade(ctx: Ctx, rgb: string): void {
  const shade = ctx.createLinearGradient(-20, 0, 11, 0);
  [1, 0.98, 0.9, 0.74, 0.5, 0.26, 0.09, 0].forEach((k, i, all) => shade.addColorStop(i / (all.length - 1), `rgba(${rgb}, ${k})`));
  ctx.fillStyle = shade;
  ctx.fillRect(-400, -760, 411, 760);
}
