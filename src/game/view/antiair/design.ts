/**
 * Como se describe un diseno de la antiaerea (T-118): sus piezas pintadas y donde va cada una en cada momento (`AntiairDesign`), sin Phaser.
 *
 * Todo en pixeles de diseno, 160 por casilla, desde los pies: `x` a la derecha y `y` hacia abajo, asi que lo de arriba es negativo. Cada pieza va en
 * su textura y no se vuelve a pintar: lo que se mueve lo dice `pose`. Lo usan la galeria (`/proposals/antiaerea.html`) y los tests; el del pepinillo
 * que hoy lleva el juego sigue aparte, en `cucumber/`.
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

/** El carril al que tira, contado desde el suyo: el de arriba, el suyo o el de abajo. */
export type LaneSide = -1 | 0 | 1;

export interface Moment {
  /** Lo que hace que tiro y lo que tarda en recargar (ms). Lista, `sinceMs` llega a `everyMs`. */
  readonly sinceMs: number;
  readonly everyMs: number;
  /** Hacia donde esta su blanco, desde la vertical (radianes, a la derecha positivo). */
  readonly aim: number;
  readonly side: LaneSide;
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
  /** Sus piezas en ese momento, de atras adelante. */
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
