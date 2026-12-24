/**
 * Los edificios de la ciudad (T-097), sin Phaser: donde esta cada uno y como se reparten sus ventanas. Los pinta `city.ts` y
 * `cityWindows.ts` enciende algunas ventanas encima.
 */
import { WORLD } from '../layout';
import { between, seededRandom } from '../random';

export interface Building {
  readonly x: number;
  readonly width: number;
  readonly top: number;
  readonly base: number;
  readonly far: boolean;
  readonly glitch: boolean;
}

/** Los edificios, de atras adelante: una fila lejana y palida y otra cerca y oscura. */
export const CITY_SKYLINE: readonly Building[] = (() => {
  const rand = seededRandom(1205);
  const list: Building[] = [];
  for (const far of [true, false]) {
    let x = WORLD.left - 20;
    while (x < WORLD.right) {
      const width = far ? between(rand, 26, 56) : between(rand, 40, 84);
      // Ninguno pasa de `LAND_TOP` (la textura del terreno empieza ahi: saldria cortado) ni tapa el cielo.
      const height = far ? between(rand, 34, 108) : between(rand, 44, 104) * (rand() > 0.8 ? 1.28 : 1);
      const base = far ? 372 : 392;
      list.push({ x, width, top: base - height, base, far, glitch: x > 1180 && rand() > 0.4 });
      x += width + (far ? between(rand, 2, 18) : between(rand, 16, 70));
    }
  }
  return list;
})();

/**
 * Reparto de las ventanas: margenes de la fachada (izquierda, arriba, derecha y abajo) y, en cada fila de edificios, lo que
 * hay de una planta a la siguiente (`step`; de una columna a otra, 2 menos) y lo que mide cada una.
 */
export const WINDOW_GRID = {
  left: 5,
  top: 8,
  right: 7,
  bottom: 14,
  far: { step: 9, width: 4, height: 5 },
  near: { step: 13, width: 6, height: 8 },
} as const;
