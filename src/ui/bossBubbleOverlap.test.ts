/** Test de cuando el bocadillo de un jefe pasa por detras de su barra de vida. */
import { describe, expect, it } from 'vitest';
import { bubbleBehind } from './bossBubbleOverlap';

const bar = { left: 230, top: 60, right: 552, bottom: 98 };

describe('el bocadillo y la barra del jefe', () => {
  it('se tapan si se pisan', () => {
    expect(bubbleBehind({ left: 300, top: 80, right: 480, bottom: 110 }, bar)).toBe(true);
  });

  it('sin bocadillo, al lado, debajo o rozandose, no', () => {
    expect(bubbleBehind(null, bar)).toBe(false);
    expect(bubbleBehind({ left: 20, top: 70, right: 200, bottom: 110 }, bar)).toBe(false);
    expect(bubbleBehind({ left: 300, top: 120, right: 480, bottom: 150 }, bar)).toBe(false);
    expect(bubbleBehind({ left: 300, top: 97, right: 480, bottom: 130 }, bar)).toBe(false);
  });
});
