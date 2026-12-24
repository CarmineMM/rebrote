/**
 * Como se monta Sasser (T-101), sin Phaser: por donde va su cuerpo al andar y al contar (`spineAt`), y donde van su cabeza, sus ocho luces y
 * lo que lleva detras en cada propuesta (`SASSER_RIGS`). Las piezas las pinta `sasserArt.ts` y las mueve `sasserFigure.ts`.
 *
 * El cuerpo es una curva con dos posturas: `crawl`, pegado al suelo, y `rear`, erguido, la de la cuenta. Entre una y otra va `up`, de 0 a 1.
 * De la cola (0) al cuello (1), con los pies en 0, 0, en pixeles de diseno y mirando a la izquierda.
 */
import type { Point } from './bugArt';
import { LAMP, type SasserDesign } from './sasserArt';

/** Una luz: donde nace, hacia donde apunta (grados, 0 hacia arriba). */
export interface LightSpot extends Point {
  readonly angle: number;
}

export interface SasserRig {
  readonly crawl: readonly Point[];
  readonly rear: readonly Point[];
  /** Cuantos anillos y el radio del de la cola y del cuello. */
  readonly rings: number;
  readonly radius: { readonly tail: number; readonly neck: number };
  /** La cabeza, respecto al final del cuerpo, andando y contando. */
  readonly head: { readonly crawl: Point; readonly rear: Point };
  /** Las luces: a lo largo del lomo (de `to`, junto a la cabeza, a `from`, en la cola) o en la farola. `out`: lo que se separan del centro del anillo. */
  readonly lights: { readonly on: 'spine'; readonly from: number; readonly to: number; readonly out: number; readonly behind: boolean } | { readonly on: 'pack' };
  readonly lightScale: number;
  /** La farola: en que punto del cuerpo va, y lo que se inclina al andar y al contar. */
  readonly pack: { readonly at: number; readonly lean: { readonly crawl: number; readonly rear: number } } | null;
  readonly plug: boolean;
  /** Donde va el pico del bocadillo, respecto a la cabeza. */
  readonly bubble: Point;
  /** Caja holgada para el doble clic de la ficha (T-010). */
  readonly hitBox: { readonly left: number; readonly right: number; readonly top: number; readonly bottom: number };
}

const at = (x: number, y: number): Point => ({ x, y });

export const SASSER_RIGS: Record<SasserDesign, SasserRig> = {
  lanterns: {
    crawl: [at(142, -26), at(118, -66), at(68, -100), at(8, -100), at(-38, -78)],
    rear: [at(106, -26), at(112, -110), at(70, -190), at(0, -208), at(-52, -160)],
    rings: 9,
    radius: { tail: 28, neck: 45 },
    head: { crawl: at(-38, 8), rear: at(-32, 34) },
    lights: { on: 'spine', from: 0.1, to: 0.8, out: 0.86, behind: true },
    lightScale: 0.92,
    pack: null,
    plug: false,
    bubble: at(-6, -112),
    hitBox: { left: -170, right: 180, top: -290, bottom: 14 },
  },
  streetlight: {
    crawl: [at(146, -20), at(102, -30), at(54, -36), at(4, -42), at(-38, -66)],
    rear: [at(134, -20), at(96, -32), at(54, -40), at(8, -66), at(-22, -118)],
    rings: 7,
    radius: { tail: 22, neck: 40 },
    head: { crawl: at(-34, -28), rear: at(-24, -36) },
    lights: { on: 'pack' },
    lightScale: 0.8,
    pack: { at: 0.42, lean: { crawl: 16, rear: 4 } },
    plug: false,
    bubble: at(-6, -104),
    hitBox: { left: -150, right: 170, top: -300, bottom: 14 },
  },
  cable: {
    crawl: [at(146, -22), at(112, -58), at(68, -26), at(22, -56), at(-30, -62)],
    rear: [at(136, -22), at(78, -28), at(66, -92), at(40, -160), at(-18, -184)],
    rings: 11,
    radius: { tail: 22, neck: 26 },
    head: { crawl: at(-48, -36), rear: at(-44, -18) },
    lights: { on: 'spine', from: 0.06, to: 0.93, out: 0, behind: false },
    lightScale: 0.78,
    pack: null,
    plug: true,
    bubble: at(-6, -92),
    hitBox: { left: -160, right: 230, top: -290, bottom: 14 },
  },
};

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Curva que pasa por todos los puntos (Catmull-Rom), en `t` de 0 a 1. */
function through(points: readonly Point[], t: number): Point {
  const last = points.length - 1;
  const k = Math.min(1, Math.max(0, t)) * last;
  const i = Math.min(last - 1, Math.floor(k));
  const u = k - i;
  const p = (n: number) => points[Math.min(last, Math.max(0, n))];
  const axis = (key: 'x' | 'y') => {
    const [a, b, c, d] = [p(i - 1)[key], p(i)[key], p(i + 1)[key], p(i + 2)[key]];
    return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
  };
  return { x: axis('x'), y: axis('y') };
}

/** Punto del cuerpo en `t` (0 la cola, 1 el cuello) con el cuerpo erguido `up`, su radio y hacia donde mira el lomo (grados, 0 hacia arriba). */
export function spineAt(rig: SasserRig, t: number, up: number): Point & { readonly r: number; readonly angle: number } {
  const point = (u: number): Point => {
    const [low, high] = [through(rig.crawl, u), through(rig.rear, u)];
    return { x: mix(low.x, high.x, up), y: mix(low.y, high.y, up) };
  };
  const [a, b] = [point(Math.max(0, t - 0.03)), point(Math.min(1, t + 0.03))];
  // El cuerpo va de derecha a izquierda: el lomo queda a la derecha de su marcha.
  const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 180;
  return { ...point(t), r: mix(rig.radius.tail, rig.radius.neck, Math.sqrt(Math.min(1, Math.max(0, t)))), angle: ((angle + 180) % 360) - 180 };
}

/** Las ocho luces, de la cabeza a la cola (la ultima es la primera que se apaga). Las de la farola, respecto a su pie. */
export function lightSpots(rig: SasserRig, up: number, count: number): LightSpot[] {
  const { lights } = rig;
  return Array.from({ length: count }, (_, i) => {
    if (lights.on === 'pack') {
      // En circulo, como un reloj: la primera que se apaga es la de arriba.
      const angle = -((i + 1) * 360) / count;
      const rad = (angle * Math.PI) / 180;
      return { x: LAMP.x + Math.sin(rad) * (LAMP.r - 12), y: LAMP.y - Math.cos(rad) * (LAMP.r - 12), angle };
    }
    const { x, y, r, angle } = spineAt(rig, mix(lights.to, lights.from, i / (count - 1)), up);
    if (lights.out === 0) return { x, y, angle: 0 };
    const rad = (angle * Math.PI) / 180;
    return { x: x + Math.sin(rad) * r * lights.out, y: y - Math.cos(rad) * r * lights.out, angle };
  });
}

/** Donde va el centro de la cabeza con el cuerpo erguido `up`. */
export function headSpot(rig: SasserRig, up: number): Point {
  const neck = spineAt(rig, 1, up);
  return { x: neck.x + mix(rig.head.crawl.x, rig.head.rear.x, up), y: neck.y + mix(rig.head.crawl.y, rig.head.rear.y, up) };
}
