/**
 * Como se mueve el pepinillo del diablo (T-118): se estira al soltar el chorro, se queda encogido y se vuelve a llenar mientras recarga
 * (`fruitShape`), se inclina hacia lo que vuela (`leanTo`) y elige con que fruto dispara (`fruitFor`). Puro, sin Phaser: lo usan la vista y la galeria.
 */
import type { FruitFace } from './kit';
import type { FruitSpot } from './designs';

/** Cuanto ocupa el fruto respecto a lleno (ancho y alto) y su cara. */
export interface FruitShape {
  readonly wide: number;
  readonly tall: number;
  readonly face: FruitFace;
}

const FULL: FruitShape = { wide: 1, tall: 1, face: 'ready' };
/** Los primeros momentos tras el tiro (ms): el estiron y el encogimiento. */
const SHOT = { stretchMs: 90, shrinkMs: 230 } as const;
const STRETCHED = { wide: 0.72, tall: 1.2 } as const;
const SQUEEZED = { wide: 0.8, tall: 0.66 } as const;

const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const ease = (t: number): number => t * t * (3 - 2 * t);

/** Con `reloadMs` por recargar de `intervalMs`: 0 es lleno y listo. */
export function fruitShape(reloadMs: number, intervalMs: number): FruitShape {
  if (reloadMs <= 0) return FULL;
  const since = Math.max(0, intervalMs - reloadMs);
  if (since < SHOT.stretchMs) return { ...STRETCHED, face: 'spent' };
  if (since < SHOT.shrinkMs) {
    const t = ease((since - SHOT.stretchMs) / (SHOT.shrinkMs - SHOT.stretchMs));
    return { wide: mix(STRETCHED.wide, SQUEEZED.wide, t), tall: mix(STRETCHED.tall, SQUEEZED.tall, t), face: 'spent' };
  }
  const t = Math.min(1, (since - SHOT.shrinkMs) / Math.max(1, intervalMs - SHOT.shrinkMs));
  return { wide: mix(SQUEEZED.wide, 1, ease(t)), tall: mix(SQUEEZED.tall, 1, ease(t)), face: t < 0.4 ? 'spent' : 'ready' };
}

/** Lo que se inclina el fruto para apuntar a algo que esta a `dx` de el y `up` por encima, sin pasar de `max` (radianes). */
export function leanTo(dx: number, up: number, max: number): number {
  const angle = Math.atan2(dx, Math.max(1, up));
  return Math.max(-max, Math.min(max, angle));
}

/** Con que fruto dispara a `lanes` carriles del suyo (-1, el de arriba): el que mira hacia alli; con uno solo, ese. */
export function fruitFor(fruits: readonly FruitSpot[], lanes: number): number {
  let best = 0;
  fruits.forEach((fruit, i) => {
    if (Math.abs(Math.sign(fruit.tilt) - Math.sign(lanes)) < Math.abs(Math.sign(fruits[best].tilt) - Math.sign(lanes))) best = i;
  });
  return best;
}
