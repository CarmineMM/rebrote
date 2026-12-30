/** Comprueba el arte y el movimiento del pepinillo del diablo (T-118): sus tres propuestas, el fruto que se encoge al tirar y hacia donde se inclina. */
import { describe, expect, it } from 'vitest';
import { ANTIAIR } from '../../config/balance';
import { CUCUMBER_DESIGN, CUCUMBER_DESIGNS, CUCUMBER_PLANTS } from './designs';
import { CUCUMBER_SIZE } from './kit';
import { fruitFor, fruitShape, leanTo } from './motion';

const EVERY = ANTIAIR.fireIntervalMs;

describe('las propuestas', () => {
  it('son tres, y el juego usa una de ellas', () => {
    expect(CUCUMBER_DESIGNS).toHaveLength(3);
    expect(CUCUMBER_DESIGNS).toContain(CUCUMBER_DESIGN);
  });

  it.each(CUCUMBER_DESIGNS)('%s: sus frutos nacen dentro de la planta y miran al cielo, tambien inclinados', (design) => {
    const { fruits, maxLean } = CUCUMBER_PLANTS[design];
    expect(fruits.length).toBeGreaterThan(0);
    for (const { x, y, tilt } of fruits) {
      expect(x > 0 && x < CUCUMBER_SIZE.width && y > 0 && y < CUCUMBER_SIZE.height).toBe(true);
      expect(Math.abs(tilt) + maxLean).toBeLessThan(Math.PI / 2);
    }
  });
});

describe('el fruto', () => {
  it('lleno mira y espera; al tirar se estira, se encoge y se vuelve a llenar', () => {
    expect(fruitShape(0, EVERY)).toEqual({ wide: 1, tall: 1, face: 'ready' });
    const shot = fruitShape(EVERY, EVERY);
    expect(shot.tall).toBeGreaterThan(1);
    expect(shot.face).toBe('spent');
    const squeezed = fruitShape(EVERY - 230, EVERY);
    expect(squeezed.tall).toBeLessThan(0.75);
    const talls = [0.7, 0.5, 0.3, 0.1].map((left) => fruitShape(left * EVERY, EVERY).tall);
    expect([...talls].sort((a, b) => a - b)).toEqual(talls);
    expect(fruitShape(1, EVERY).tall).toBeCloseTo(1, 2);
  });

  it('se inclina hacia lo que vuela, a los dos lados, sin tumbarse', () => {
    expect(leanTo(0, 200, 0.4)).toBe(0);
    expect(leanTo(60, 200, 0.4)).toBeCloseTo(-leanTo(-60, 200, 0.4), 6);
    expect(leanTo(900, 50, 0.4)).toBe(0.4);
    expect(leanTo(-900, -50, 0.4)).toBe(-0.4);
  });

  it('con tres frutos, dispara el que mira a su carril; con uno, ese', () => {
    const { fruits } = CUCUMBER_PLANTS.trio;
    expect([-1, 0, 1].map((lanes) => Math.sign(fruits[fruitFor(fruits, lanes)].tilt))).toEqual([-1, 0, 1]);
    expect([-1, 0, 1].map((lanes) => fruitFor(CUCUMBER_PLANTS.upright.fruits, lanes))).toEqual([0, 0, 0]);
  });
});
