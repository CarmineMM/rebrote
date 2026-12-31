/**
 * Como se describe un diseno de la antiaerea (T-118): sus piezas pintadas y donde va cada una en cada momento (`AntiairDesign`), sin Phaser.
 *
 * Todo en pixeles de diseno, 160 por casilla, desde los pies: `x` a la derecha y `y` hacia abajo, asi que lo de arriba es negativo. Cada pieza va en
 * su textura y no se vuelve a pintar: lo que se mueve lo dice `pose`. Lo usan el juego (`antiairView.ts`), la galeria
 * (`/proposals/antiaerea.html`) y los tests.
 */
import type { Ctx } from '../canvasKit';

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** Una pieza: lo que mide su textura, donde esta en ella su eje (`cx`, `cy`) y como se pinta, con el eje en el (0, 0). */
export interface Part {
  readonly width: number;
  readonly height: number;
  readonly cx: number;
  readonly cy: number;
  readonly paint: (ctx: Ctx) => void;
}

/** Una pieza puesta: donde va su eje, girada y estirada. */
export interface Placed {
  readonly part: string;
  readonly x: number;
  readonly y: number;
  readonly angle?: number;
  readonly sx?: number;
  readonly sy?: number;
  readonly alpha?: number;
}

/** Hacia que lado tira. Segun el diseno (`sideBy`), el carril contado desde el suyo (el de arriba, el suyo o el de abajo) o donde se ve a su blanco (izquierda, encima o derecha). */
export type ShotSide = -1 | 0 | 1;

export interface Moment {
  /** Lo que hace que tiro y lo que tarda en recargar (ms). Lista, `sinceMs` llega a `everyMs`. */
  readonly sinceMs: number;
  readonly everyMs: number;
  /** Hacia donde esta su blanco, desde la vertical (radianes, a la derecha positivo). */
  readonly aim: number;
  readonly side: ShotSide;
  /** Reloj, para lo que se mece (s). */
  readonly t: number;
  readonly asleep: boolean;
}

/** Lo que lanza: cuantas piezas salen, lo que va cada una detras de la anterior (fraccion del vuelo) y como vuelan. */
export interface Volley {
  readonly part: Part;
  readonly count: number;
  readonly gap: number;
  /** Lo que se abren entre ellas a mitad de vuelo, y lo que se levanta el arco. */
  readonly spread: number;
  readonly arc: number;
  /** Vueltas por segundo; con 0, apunta hacia donde va. */
  readonly spin: number;
  /** Lo que encoge cada una respecto a la de delante. */
  readonly shrink: number;
}

export interface AntiairDesign {
  readonly parts: Readonly<Record<string, Part>>;
  /** De que depende el lado por el que tira: del carril de su blanco o de donde se le ve. */
  readonly sideBy: 'lane' | 'sight';
  /** Sus piezas en ese momento, de atras adelante. La primera esta siempre y no se mueve. */
  readonly pose: (now: Moment) => readonly Placed[];
  /** De donde sale el tiro en ese momento. */
  readonly mouth: (now: Moment) => Point;
  readonly volley: Volley;
}

export const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value));
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
export const ease = (t: number): number => {
  const k = clamp(t, 0, 1);
  return k * k * (3 - 2 * k);
};

/** El golpe del tiro, de 1 a 0 en `ms`, y lo cargada que esta, de 0 a 1. */
export function shotBeat({ sinceMs, everyMs }: Moment, ms: number): { readonly kick: number; readonly load: number } {
  return { kick: 1 - ease(sinceMs / ms), load: clamp((sinceMs - ms) / Math.max(1, everyMs - ms), 0, 1) };
}

/** Gira `p` alrededor de `pivot`. */
export function turn(p: Point, pivot: Point, angle: number): Point {
  const [dx, dy] = [p.x - pivot.x, p.y - pivot.y];
  return { x: pivot.x + dx * Math.cos(angle) - dy * Math.sin(angle), y: pivot.y + dx * Math.sin(angle) + dy * Math.cos(angle) };
}

/** Hacia donde esta algo a `dx` a la derecha y `up` por encima (radianes desde la vertical). */
export const aimTo = (dx: number, up: number): number => Math.atan2(dx, up);

/** Por que lado tira a algo que se ve hacia `aim`, `lanes` carriles mas alla del suyo. */
export function shotSide({ sideBy }: Pick<AntiairDesign, 'sideBy'>, aim: number, lanes: number): ShotSide {
  if (sideBy === 'lane') return Math.sign(lanes) as ShotSide;
  return Math.abs(aim) < 0.35 ? 0 : aim > 0 ? 1 : -1;
}

/** Donde va la pieza `i` de la rafaga con `flown` (0 a 1) de vuelo, de `from` a `to` en pantalla, y hacia donde mira. Null si aun no ha salido o ya llego. `scale`, pixeles de pantalla por pixel de diseno. */
export function volleyPoint({ count, gap, spread, arc }: Volley, i: number, flown: number, from: Point, to: Point, scale: number): (Point & { readonly heading: number }) | null {
  const u = flown * (1 + gap * (count - 1)) - i * gap;
  if (u <= 0 || u >= 1) return null;
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const length = Math.hypot(dx, dy) || 1;
  const off = (i - (count - 1) / 2) * spread * scale;
  const at = (v: number): Point => {
    const open = Math.sin(v * Math.PI);
    return { x: from.x + dx * v - (dy / length) * off * open, y: from.y + dy * v + (dx / length) * off * open - open * arc * scale };
  };
  const [here, next] = [at(u), at(Math.min(1, u + 0.02))];
  return { ...here, heading: Math.atan2(next.y - here.y, next.x - here.x) };
}

/** Lo que gira la pieza `i` que va hacia `heading`: da vueltas (`spin`) o apunta. Las mas altas que anchas estan pintadas hacia arriba; las demas, a la derecha. */
export function volleyTurn({ spin, part }: Volley, i: number, heading: number, t: number): number {
  return spin ? t * spin * Math.PI * 2 + i : heading + (part.height > part.width ? Math.PI / 2 : 0);
}
