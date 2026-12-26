/**
 * Los dos guardias de Moira en silueta (T-115): uno con una pertiga larga de apagar faroles y otro con un tridente. Son los
 * jefes de los brotes 24 y 25, y aqui solo se fijan su postura y lo que llevan en la mano: ni cara, ni tocado, ni nombre.
 * Canvas 2D sin Phaser, con los pies en (0, 0) y unas 620 unidades de alto, como `aiArt.ts`.
 */
import { type Limb, limbPath } from './aiArt';
import { type Ctx, type Pt, smoothPath } from './geometry';
import { pts, softSpot } from './moiraKit';

export interface Guard {
  /** La ropa, de una pieza: del cuello al bajo. */
  readonly coat: readonly Pt[];
  /** Cabeza: donde tiene la barbilla, lo grande que es y lo que la inclina. */
  readonly head: { readonly x: number; readonly y: number; readonly scale: number; readonly tilt: number };
  /** Cuello, piernas y brazos. */
  readonly limbs: readonly Limb[];
  /** Las botas: donde pisa cada una, lo anchas que son y hacia donde miran. */
  readonly boots: readonly { readonly x: number; readonly wide: number; readonly out: 1 | -1 }[];
  /** Costuras y pliegues que apenas se adivinan. */
  readonly folds: readonly (readonly Pt[])[];
  /** Lo que lleva, que se pinta entre el cuerpo y la mano que lo agarra. */
  readonly staff: (ctx: Ctx) => void;
  /** La mano sobre el palo: donde esta y lo grande que es. */
  readonly grip: Pt & { readonly size: number };
  /** De que lado le da la luz del ventanal: 1, por la derecha. */
  readonly lit: 1 | -1;
}

const COLORS = { top: '#130f1d', bottom: '#06050b', fold: '#2b2136', rim: [255, 176, 128], staff: '#0b0912' } as const;

/** Un palo recto, mas grueso abajo. */
function pole(ctx: Ctx, foot: Pt, top: Pt, width: number): void {
  ctx.moveTo(foot.x - width / 2, foot.y);
  ctx.lineTo(top.x - width * 0.4, top.y);
  ctx.lineTo(top.x + width * 0.4, top.y);
  ctx.lineTo(foot.x + width / 2, foot.y);
  ctx.closePath();
}

/** El tridente: el asta, el travesano curvo y tres puntas con su lengueta. */
function trident(ctx: Ctx): void {
  const x = 178;
  pole(ctx, { x, y: 4 }, { x, y: -640 }, 13);
  // La cabeza, de una pieza: sube por fuera, baja por dentro y vuelve.
  const side = (s: 1 | -1): Pt[] => [
    { x: x + s * 6, y: -640 },
    { x: x + s * 40, y: -652 },
    { x: x + s * 56, y: -690 },
    { x: x + s * 56, y: -744 },
    { x: x + s * 68, y: -740 },
    { x: x + s * 50, y: -794 },
    { x: x + s * 32, y: -740 },
    { x: x + s * 44, y: -744 },
    { x: x + s * 43, y: -694 },
    { x: x + s * 30, y: -670 },
    { x: x + s * 7, y: -664 },
    { x: x + s * 7, y: -772 },
    { x: x + s * 19, y: -768 },
  ];
  const right = side(1);
  ctx.moveTo(right[0].x, right[0].y);
  for (const p of right.slice(1)) ctx.lineTo(p.x, p.y);
  ctx.lineTo(x, -828);
  for (const p of side(-1).reverse()) ctx.lineTo(p.x, p.y);
  ctx.closePath();
}

/** La pertiga: en la punta, el gancho para abrir el farol y, de un brazo curvo, el cono que ahoga la llama. */
function snuffer(ctx: Ctx): void {
  const x = -140;
  pole(ctx, { x: -118, y: 4 }, { x, y: -744 }, 11);
  // El brazo curvo, el cono con su boca y el gancho, de una pieza.
  ctx.moveTo(x - 4.5, -744);
  ctx.quadraticCurveTo(x - 6, -802, x - 36, -802);
  ctx.quadraticCurveTo(x - 55, -802, x - 55, -778);
  ctx.lineTo(x - 32, -716);
  ctx.quadraticCurveTo(x - 60, -704, x - 88, -716);
  ctx.lineTo(x - 65, -778);
  ctx.quadraticCurveTo(x - 66, -814, x - 36, -814);
  ctx.quadraticCurveTo(x - 10, -814, x + 1, -786);
  ctx.quadraticCurveTo(x + 34, -794, x + 36, -758);
  ctx.lineTo(x + 27, -752);
  ctx.quadraticCurveTo(x + 26, -776, x + 5, -770);
  ctx.lineTo(x + 4.5, -744);
  ctx.closePath();
}

/** Media cabeza vista de frente, de la coronilla a la barbilla: la sien, la oreja y la mandibula. */
const HALF_HEAD = pts([0, -92], [19, -88], [31, -70], [33, -50], [38, -51], [37, -36], [31, -31], [27, -15], [13, -2], [0, 1]);

function headPath(ctx: Ctx, { x, y, scale, tilt }: Guard['head']): void {
  const turn = (px: number, py: number): Pt => ({ x: x + (px * Math.cos(tilt) - py * Math.sin(tilt)) * scale, y: y + (px * Math.sin(tilt) + py * Math.cos(tilt)) * scale });
  smoothPath(ctx, [...HALF_HEAD.map((p) => turn(p.x, p.y)), ...HALF_HEAD.slice(1, -1).reverse().map((p) => turn(-p.x, p.y))], true, 0.8);
}

/** Una bota vista de frente, con la puntera hacia fuera y la suela plana en el suelo. */
function bootPath(ctx: Ctx, x: number, wide: number, out: 1 | -1): void {
  const at = (px: number, py: number): [number, number] => [x + px * wide * out, py];
  ctx.moveTo(...at(-0.46, -74));
  ctx.lineTo(...at(0.46, -74));
  ctx.quadraticCurveTo(...at(0.46, -36), ...at(0.82, -16));
  ctx.quadraticCurveTo(...at(0.98, -4), ...at(0.9, 6));
  ctx.lineTo(...at(-0.52, 6));
  ctx.quadraticCurveTo(...at(-0.6, -30), ...at(-0.46, -74));
  ctx.closePath();
}

/** El puño alrededor del palo: el dorso y, de lado, los cuatro dedos. */
function fistPath(ctx: Ctx, { x, y, size }: Guard['grip']): void {
  ctx.moveTo(x - 15 * size, y - 12 * size);
  for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(x - 23 * size, y + (i * 11 - 7) * size, x - 15 * size, y + (i * 11 - 1) * size);
  ctx.quadraticCurveTo(x, y + 40 * size, x + 14 * size, y + 31 * size);
  ctx.quadraticCurveTo(x + 23 * size, y + 8 * size, x + 13 * size, y - 14 * size);
  ctx.quadraticCurveTo(x, y - 20 * size, x - 15 * size, y - 12 * size);
  ctx.closePath();
}

/** El de la pertiga: delgado, los pies juntos, la cabeza algo caida hacia ella y el otro brazo a la espalda. */
export const SNUFFER_GUARD: Guard = {
  coat: pts([3, -536], [22, -526], [52, -508], [63, -478], [55, -420], [44, -356], [54, -280], [68, -200], [78, -138], [34, -128], [2, -138], [-32, -128], [-76, -138], [-68, -200], [-54, -280], [-44, -356], [-55, -420], [-63, -478], [-50, -508], [-20, -526]),
  head: { x: -7, y: -546, scale: 0.92, tilt: -0.13 },
  limbs: [
    { line: pts([-3, -560], [0, -538], [2, -514]), widths: [27, 28, 46] },
    { line: pts([23, -190], [23, -110], [24, -44]), widths: [38, 31, 26] },
    { line: pts([-23, -190], [-23, -110], [-24, -44]), widths: [38, 31, 26] },
    // El que agarra la pertiga, a la altura del pecho.
    { line: pts([-50, -490], [-82, -432], [-104, -398], [-128, -436]), widths: [34, 29, 26, 18] },
    // El otro se dobla y se esconde detras de la cintura.
    { line: pts([52, -490], [80, -424], [74, -366], [40, -338]), widths: [34, 29, 25, 20] },
  ],
  boots: [
    { x: 25, wide: 32, out: 1 },
    { x: -25, wide: 32, out: -1 },
  ],
  folds: [
    pts([-20, -522], [-2, -470], [2, -400], [2, -300], [2, -140]),
    pts([24, -522], [8, -476], [2, -430]),
    pts([-44, -356], [0, -350], [44, -356]),
    pts([36, -340], [46, -240], [54, -142]),
    pts([-36, -340], [-46, -240], [-54, -142]),
  ],
  staff: snuffer,
  grip: { x: -130, y: -446, size: 0.86 },
  lit: 1,
};

/** El del tridente: ancho, plantado con las piernas abiertas, la barbilla alta y el otro puño cerrado. */
export const TRIDENT_GUARD: Guard = {
  coat: pts([0, -536], [38, -528], [86, -510], [108, -474], [100, -414], [84, -350], [82, -290], [92, -226], [46, -214], [0, -222], [-46, -214], [-92, -226], [-82, -290], [-84, -350], [-100, -414], [-108, -474], [-86, -510], [-38, -528]),
  head: { x: 3, y: -550, scale: 0.98, tilt: 0.05 },
  limbs: [
    { line: pts([1, -566], [0, -540], [0, -510]), widths: [44, 50, 78] },
    { line: pts([44, -270], [62, -160], [78, -50]), widths: [78, 62, 48] },
    { line: pts([-44, -270], [-62, -160], [-78, -50]), widths: [78, 62, 48] },
    { line: pts([90, -484], [132, -414], [152, -366], [176, -424]), widths: [54, 44, 38, 26] },
    { line: pts([-90, -484], [-128, -404], [-134, -330], [-122, -272]), widths: [54, 46, 38, 34] },
  ],
  boots: [
    { x: 80, wide: 50, out: 1 },
    { x: -80, wide: 50, out: -1 },
  ],
  folds: [
    pts([0, -526], [2, -440], [0, -340], [0, -228]),
    pts([-84, -322], [0, -314], [84, -322]),
    pts([-84, -300], [0, -292], [84, -300]),
    pts([-62, -494], [-46, -430], [-54, -360]),
    pts([62, -494], [46, -430], [54, -360]),
    pts([54, -130], [66, -122], [84, -128]),
    pts([-54, -130], [-66, -122], [-84, -128]),
  ],
  staff: trident,
  grip: { x: 178, y: -434, size: 1.08 },
  lit: -1,
};

type Part = (ctx: Ctx) => void;

/** Un guardia a contraluz: primero todos los bordes de luz y luego los rellenos, para que no se vean las juntas. */
export function paintGuard(ctx: Ctx, guard: Guard, glows: boolean): void {
  // Por el lado del ventanal el borde brilla; por el otro, apenas.
  const rim = ctx.createLinearGradient(-190 * guard.lit, 0, 190 * guard.lit, 0);
  const [r, g, b] = COLORS.rim;
  for (const [stop, alpha] of [
    [0, 0.34],
    [0.45, 0.5],
    [1, 1],
  ] as const) rim.addColorStop(stop, `rgba(${r}, ${g}, ${b}, ${alpha})`);
  const cloth = ctx.createLinearGradient(0, -640, 0, 0);
  cloth.addColorStop(0, COLORS.top);
  cloth.addColorStop(1, COLORS.bottom);
  const layer = (parts: readonly Part[], fill: string | CanvasGradient, width: number) => {
    ctx.save();
    if (glows) {
      ctx.shadowColor = 'rgba(255, 140, 90, 0.55)';
      ctx.shadowBlur = 9;
    }
    ctx.lineJoin = 'round';
    ctx.lineWidth = width;
    ctx.strokeStyle = rim;
    for (const part of parts) {
      ctx.beginPath();
      part(ctx);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = fill;
    for (const part of parts) {
      ctx.beginPath();
      part(ctx);
      ctx.fill();
    }
  };
  softSpot(ctx, 0, 8, guard.boots[0].x + 120, 17, '3, 2, 7', 0.8);
  layer([...guard.limbs.map((limb): Part => (c) => limbPath(c, limb)), (c) => smoothPath(c, guard.coat, true, 0.85), (c) => headPath(c, guard.head), ...guard.boots.map(({ x, wide, out }): Part => (c) => bootPath(c, x, wide, out))], cloth, 4);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineWidth = 2;
  ctx.strokeStyle = COLORS.fold;
  for (const fold of guard.folds) {
    ctx.beginPath();
    smoothPath(ctx, fold);
    ctx.stroke();
  }
  ctx.restore();
  layer([guard.staff], COLORS.staff, 3);
  layer([(c) => fistPath(c, guard.grip)], cloth, 2.6);
}
