/** Comprueba las tres propuestas de Dropper (T-117): sus letras, cual usa el juego, que lleven dibujadas las cargas de sus reglas y sus colores. */
import { describe, expect, it } from 'vitest';
import { fullLoad } from '../../core/flyers';
import { DROPPER_DESIGN, FLYER_DESIGNS, FLYER_KIND_DESIGN, flyerDesign, isFlyerKind } from './catalog';

/** Tono (0 a 360) y saturacion (0 a 1) de un color `#rrggbb`. */
function hue(color: string): { h: number; s: number } {
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(color.slice(i, i + 2), 16) / 255);
  const [max, min] = [Math.max(r, g, b), Math.min(r, g, b)];
  const d = max - min;
  if (d === 0) return { h: 0, s: 0 };
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: h * 60, s: d / (1 - Math.abs(max + min - 1)) };
}

describe('las propuestas de Dropper (T-117)', () => {
  it('son tres, con sus letras en orden, y el juego usa la C: el abejorro', () => {
    expect(FLYER_DESIGNS.map((d) => d.letter).join('')).toBe('ABC');
    expect(flyerDesign(DROPPER_DESIGN)).toMatchObject({ letter: 'C', id: 'bumblebee' });
    expect(FLYER_KIND_DESIGN.dropper.id).toBe(DROPPER_DESIGN);
    expect([isFlyerKind('dropper'), isFlyerKind('worm'), isFlyerKind('melissa')]).toEqual([true, false, false]);
  });

  it.each(FLYER_DESIGNS.map((d) => [d.name, d] as const))('%s lleva dibujadas tantas cargas como suelta', (_name, design) => {
    expect(design.cargo.spots).toHaveLength(fullLoad('dropper') as number);
  });

  it.each(FLYER_DESIGNS.map((d) => [d.name, d] as const))('%s no lleva de color principal el de un estado', (_name, design) => {
    const { h, s } = hue(design.palette.skin[1]);
    expect(s > 0.7 && (h < 34 || h > 345), 'quemado').toBe(false);
    expect(s > 0.35 && h > 185 && h < 235, 'frenado').toBe(false);
    expect(s > 0.2 && h > 250 && h < 312, 'oculto').toBe(false);
  });
});
