/**
 * Arte del aura de A toda marcha (T-106): lo que llevan a la vista todas las que disparan mientras dura el poder, sin Phaser;
 * la anima `throttleAura.ts`. Crece con el nivel del poder (del 1 al 5): mas piezas, mas grandes y mas vivas.
 *
 * No se parece a la de las tropas (T-030, velos de luz del color de su medallita que suben por detras): cambia la forma, el
 * sitio y el color. Tres propuestas para que Carmine elija (`/proposals/marcha.html`); el juego pinta `THROTTLE_DESIGN`:
 * - `sunflower`, girasol de luz: una corona de petalos de sol que gira detras de la planta; con el nivel, otra corona al reves
 *   y rayos largos.
 * - `petals`, remolino de petalos: petalos rosas que dan vueltas a la planta, por delante y por detras; con el nivel, mas
 *   petalos y cintas de viento a los pies.
 * - `gears`, engranajes de savia: engranajes de luz que giran en el suelo; con el nivel, otro que engrana, un aro y uno de pie
 *   detras, como una corona.
 *
 * Aqui van las medidas por nivel, donde va cada petalo y los pintores.
 */
import { circle, leafShape, type Ctx } from './canvasKit';

export type ThrottleDesign = 'sunflower' | 'petals' | 'gears';
export const THROTTLE_DESIGNS: readonly ThrottleDesign[] = ['sunflower', 'petals', 'gears'];

/** La del juego: la recomendada, mientras Carmine no elija otra. */
export const THROTTLE_DESIGN: ThrottleDesign = 'sunflower';

/** Niveles del poder: cada lista de medidas lleva una entrada por nivel. */
type PerLevel<T> = readonly [T, T, T, T, T];

/** Lo de `level` en una lista por nivel (pasado el ultimo, el ultimo). */
export const atLevel = <T>(list: PerLevel<T>, level: number): T => list[Math.min(Math.max(level, 1), list.length) - 1];

/** Tamano de cada textura, en pixeles de diseno (160 por casilla). */
export const THROTTLE_SIZE = { corona: 260, rays: 300, petal: { width: 64, height: 34 }, ribbon: 240, gear: 240, ring: 260 } as const;

/** Medidas en anchos de casilla (`w`) y ritmo. Todo da un numero entero de vueltas en `cycleMs`: el ciclo no salta. */
export const THROTTLE_LOOK = {
  cycleMs: 12_000,
  /** Lo que tarda en encenderse y en apagarse, y desde cuando parpadea antes de acabarse. */
  enterMs: 460,
  leaveMs: 420,
  warnMs: 4000,
  /** El halo del suelo, comun a las tres. */
  halo: { width: [1.0, 1.1, 1.25, 1.4, 1.6] as PerLevel<number>, flat: 0.34, alpha: [0.4, 0.48, 0.56, 0.64, 0.74] as PerLevel<number>, beats: 10 },
  /** Motas que suben: cada cuanto (ms en Alto). */
  moteEveryMs: [900, 700, 500, 360, 240] as PerLevel<number>,
  tint: { sunflower: 0xffc93d, petals: 0xff8ed0, gears: 0xffe06a } as Readonly<Record<ThrottleDesign, number>>,
  sunflower: {
    /** Altura del centro sobre los pies. */
    up: 0.44,
    front: { size: [1.12, 1.24, 1.34, 1.42, 1.5] as PerLevel<number>, alpha: [0.62, 0.74, 0.82, 0.9, 0.96] as PerLevel<number>, turns: 1 },
    /** Segunda corona, al reves y mas grande: desde el nivel 3. */
    back: { size: [0, 0, 1.56, 1.66, 1.78] as PerLevel<number>, alpha: 0.5, turns: -1 },
    /** Rayos: desde el nivel 4. */
    rays: { size: [0, 0, 0, 2.1, 2.6] as PerLevel<number>, alpha: 0.75, turns: 1 },
    beats: 14,
  },
  petals: {
    count: [3, 5, 7, 9, 12] as PerLevel<number>,
    rx: [0.5, 0.54, 0.58, 0.63, 0.7] as PerLevel<number>,
    /**
     * Lo tumbada que esta la vuelta y a que altura va cada anillo (los petalos se reparten entre ellos). Por delante pasan bajos,
     * a los pies, y por detras altos, sobre la cabeza: asi no tapan la cara.
     */
    flat: 0.46,
    rings: [[0.36], [0.36], [0.26, 0.46], [0.24, 0.48], [0.18, 0.42, 0.62]] as PerLevel<readonly number[]>,
    size: [0.3, 0.32, 0.33, 0.35, 0.38] as PerLevel<number>,
    turns: 5,
    ribbons: { size: [0, 1.15, 1.3, 1.45, 1.65] as PerLevel<number>, second: [0, 0, 0, 1.1, 1.25] as PerLevel<number>, alpha: 0.75, turns: 6 },
  },
  gears: {
    flat: 0.38,
    main: { size: [1.05, 1.15, 1.25, 1.35, 1.45] as PerLevel<number>, alpha: [0.75, 0.82, 0.88, 0.94, 1] as PerLevel<number>, turns: 2 },
    /** El pequeno que engrana a su lado, al doble de velocidad y al reves: desde el nivel 2. */
    small: { size: [0, 0.5, 0.55, 0.6, 0.64] as PerLevel<number>, turns: -4 },
    /** El aro de fuera: desde el nivel 3. */
    ring: { size: [0, 0, 1.65, 1.8, 1.95] as PerLevel<number>, alpha: 0.8, turns: -1 },
    /** El de pie, detras, como una corona: desde el nivel 4. */
    crown: { size: [0, 0, 0, 1.3, 1.62] as PerLevel<number>, alpha: 0.8, up: 0.46, turns: 1 },
    beats: 12,
  },
} as const;

/** Donde va el petalo `index` del nivel `level` en el momento `t` (0 a 1) del ciclo, respecto a los pies y en anchos de casilla. */
export function petalSpot(level: number, index: number, t: number): { x: number; y: number; front: boolean; angle: number; scale: number } {
  const look = THROTTLE_LOOK.petals;
  const rings = atLevel(look.rings, level);
  const ring = index % rings.length;
  const inRing = Math.ceil((atLevel(look.count, level) - ring) / rings.length);
  // Los anillos van a contramano, para que no parezca un tiovivo.
  const way = ring % 2 === 0 ? 1 : -1;
  const a = ((Math.floor(index / rings.length) / inRing + t * look.turns * way) * 2 + ring * 0.37) * Math.PI;
  const rx = atLevel(look.rx, level) * (1 - ring * 0.08);
  const depth = Math.sin(a);
  return {
    x: Math.cos(a) * rx,
    y: depth * rx * look.flat - rings[ring],
    front: depth > 0,
    angle: Math.atan2(Math.cos(a) * look.flat * way, -Math.sin(a) * way),
    scale: 0.85 + 0.25 * depth,
  };
}

/** Un latido entre 0 y 1, `beats` veces por ciclo. */
export const beat = (t: number, beats: number): number => 0.5 + 0.5 * Math.sin(t * beats * Math.PI * 2);

const rgba = (r: number, g: number, b: number, a: number): string => `rgba(${r}, ${g}, ${b}, ${a})`;

/** Corona de petalos de sol, vista de frente. El centro va suave: lo tapa la planta. */
export function paintCorona(ctx: Ctx): void {
  const c = THROTTLE_SIZE.corona / 2;
  const glow = ctx.createRadialGradient(c, c, 10, c, c, c * 0.8);
  glow.addColorStop(0, rgba(255, 246, 190, 0.9));
  glow.addColorStop(0.6, rgba(255, 214, 90, 0.55));
  glow.addColorStop(1, rgba(255, 190, 40, 0));
  circle(ctx, c, c, c * 0.8, glow);
  const petals = 14;
  for (const layer of [1, 0]) {
    for (let i = 0; i < petals; i++) {
      const a = ((i + layer * 0.5) / petals) * Math.PI * 2;
      const from = 46;
      const length = layer ? 78 : 66;
      const x = c + Math.cos(a) * from;
      const y = c + Math.sin(a) * from;
      const g = ctx.createLinearGradient(x, y, x + Math.cos(a) * length, y + Math.sin(a) * length);
      g.addColorStop(0, layer ? rgba(255, 190, 50, 0.85) : rgba(255, 244, 160, 0.95));
      g.addColorStop(1, layer ? rgba(255, 138, 30, 0.9) : rgba(255, 201, 52, 0.95));
      leafShape(ctx, x, y, length, 21, a);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = rgba(196, 92, 0, 0.55);
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
}

/** Rayos de sol largos y finos, que se apagan hacia fuera. */
export function paintSunRays(ctx: Ctx): void {
  const c = THROTTLE_SIZE.rays / 2;
  const rays = 20;
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2;
    const reach = c * (i % 2 ? 0.8 : 0.98);
    const half = i % 2 ? 0.05 : 0.075;
    const g = ctx.createRadialGradient(c, c, c * 0.35, c, c, reach);
    g.addColorStop(0, rgba(255, 244, 170, 0.95));
    g.addColorStop(1, rgba(255, 196, 40, 0));
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a - half) * c * 0.35, c + Math.sin(a - half) * c * 0.35);
    ctx.lineTo(c + Math.cos(a) * reach, c + Math.sin(a) * reach);
    ctx.lineTo(c + Math.cos(a + half) * c * 0.35, c + Math.sin(a + half) * c * 0.35);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
  }
}

/** Un petalo que vuela hacia la derecha, con su estela de viento detras. */
export function paintWindPetal(ctx: Ctx): void {
  const { width, height } = THROTTLE_SIZE.petal;
  const y = height / 2;
  for (const [dy, from, alpha] of [
    [-6, 8, 0.5],
    [0, 0, 0.75],
    [6, 12, 0.5],
  ] as const) {
    const g = ctx.createLinearGradient(from, 0, width - 26, 0);
    g.addColorStop(0, rgba(255, 255, 255, 0));
    g.addColorStop(1, rgba(255, 232, 246, alpha));
    ctx.strokeStyle = g;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(from, y + dy);
    ctx.lineTo(width - 26, y + dy * 0.6);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(width - 34, y);
  ctx.bezierCurveTo(width - 28, y - 17, width - 8, y - 15, width - 3, y - 4);
  ctx.quadraticCurveTo(width - 8, y, width - 3, y + 4);
  ctx.bezierCurveTo(width - 8, y + 15, width - 28, y + 17, width - 34, y);
  ctx.closePath();
  const g = ctx.createLinearGradient(width - 34, 0, width - 2, 0);
  g.addColorStop(0, '#ff6fc0');
  g.addColorStop(0.55, '#ffa9dc');
  g.addColorStop(1, '#fff0fa');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#b52f82';
  ctx.lineWidth = 2;
  ctx.stroke();
}

/** Cinta de viento vista desde arriba (la vista la tumba): dos aros abiertos que se afinan hasta apagarse. */
export function paintWindRibbon(ctx: Ctx): void {
  const c = THROTTLE_SIZE.ribbon / 2;
  const steps = 60;
  ctx.lineCap = 'round';
  for (const [start, radius] of [
    [0, 104],
    [Math.PI, 92],
  ] as const) {
    for (let i = 0; i < steps; i++) {
      const p = i / steps;
      const a = start + p * Math.PI * 0.95;
      ctx.beginPath();
      ctx.arc(c, c, radius, a, a + (Math.PI * 0.95) / steps + 0.01);
      ctx.strokeStyle = rgba(255, Math.round(170 + 70 * p), Math.round(222 + 20 * p), 0.9 * p);
      ctx.lineWidth = 2 + 11 * p;
      ctx.stroke();
    }
  }
}

/** Engranaje de luz: laton claro con el borde encendido y el centro de savia. */
export function paintLightGear(ctx: Ctx): void {
  const c = THROTTLE_SIZE.gear / 2;
  const teeth = 12;
  const outer = c - 6;
  const root = outer * 0.8;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const step = (Math.PI * 2) / teeth;
    for (const [f, r] of [
      [-0.29, root],
      [-0.2, outer],
      [0.2, outer],
      [0.29, root],
    ] as const) {
      ctx.lineTo(c + Math.cos(a + step * f) * r, c + Math.sin(a + step * f) * r);
    }
  }
  ctx.closePath();
  ctx.moveTo(c + outer * 0.52, c);
  ctx.arc(c, c, outer * 0.52, 0, Math.PI * 2, true);
  const g = ctx.createRadialGradient(c, c, outer * 0.45, c, c, outer);
  g.addColorStop(0, rgba(226, 255, 130, 0.95));
  g.addColorStop(0.45, rgba(255, 236, 140, 0.92));
  g.addColorStop(1, rgba(255, 184, 40, 0.96));
  ctx.fillStyle = g;
  ctx.fill('evenodd');
  ctx.lineJoin = 'round';
  ctx.strokeStyle = rgba(122, 66, 0, 0.8);
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.strokeStyle = rgba(255, 255, 214, 0.95);
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a) * outer * 0.16, c + Math.sin(a) * outer * 0.16);
    ctx.lineTo(c + Math.cos(a) * outer * 0.54, c + Math.sin(a) * outer * 0.54);
    ctx.strokeStyle = rgba(255, 206, 84, 0.92);
    ctx.lineWidth = 13;
    ctx.stroke();
  }
}

/** Aro de fuera: tramos de luz separados, como la escala de un manometro. */
export function paintGearRing(ctx: Ctx): void {
  const c = THROTTLE_SIZE.ring / 2;
  const marks = 24;
  for (let i = 0; i < marks; i++) {
    const a = (i / marks) * Math.PI * 2;
    const long = i % 3 === 0;
    ctx.beginPath();
    ctx.arc(c, c, c - 12, a, a + 0.15);
    ctx.strokeStyle = long ? rgba(255, 224, 110, 0.95) : rgba(206, 255, 110, 0.75);
    ctx.lineWidth = long ? 16 : 7;
    ctx.stroke();
  }
}

/** Claves de sus texturas. */
export const THROTTLE_TEX = {
  corona: 'fx-throttle-corona',
  rays: 'fx-throttle-rays',
  petal: 'fx-throttle-petal',
  ribbon: 'fx-throttle-ribbon',
  gear: 'fx-throttle-gear',
  ring: 'fx-throttle-ring',
} as const;

type Paint = (key: string, width: number, height: number, painter: (ctx: Ctx) => void) => void;

/** Registra las texturas de las propuestas pedidas (el juego, solo la suya). */
export function registerThrottleTextures(paint: Paint, designs: readonly ThrottleDesign[] = [THROTTLE_DESIGN]): void {
  const { corona, rays, petal, ribbon, gear, ring } = THROTTLE_SIZE;
  if (designs.includes('sunflower')) {
    paint(THROTTLE_TEX.corona, corona, corona, paintCorona);
    paint(THROTTLE_TEX.rays, rays, rays, paintSunRays);
  }
  if (designs.includes('petals')) {
    paint(THROTTLE_TEX.petal, petal.width, petal.height, paintWindPetal);
    paint(THROTTLE_TEX.ribbon, ribbon, ribbon, paintWindRibbon);
  }
  if (designs.includes('gears')) {
    paint(THROTTLE_TEX.gear, gear, gear, paintLightGear);
    paint(THROTTLE_TEX.ring, ring, ring, paintGearRing);
  }
}
