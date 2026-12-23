/** Tests del halo de las cinematicas: se desvanece en su propio color, sin pasar por el gris. */
import { describe, expect, it } from 'vitest';
import { type Ctx, fadedOut, glow } from './geometry';

describe('halos de la cinematica', () => {
  it('un color se desvanece en si mismo, venga como venga', () => {
    expect(fadedOut('rgba(255, 244, 200, 0.7)')).toBe('rgba(255, 244, 200, 0)');
    expect(fadedOut('rgb(1, 2, 3)')).toBe('rgba(1, 2, 3, 0)');
    expect(fadedOut('#7dffc0')).toBe('rgba(125, 255, 192, 0)');
    expect(() => fadedOut('gold')).toThrow();
  });

  it('el borde de un halo es su color transparente, no negro (se veia un disco gris en el cielo de la salida)', () => {
    const stops: [number, string][] = [];
    const nothing = () => undefined;
    const ctx = { createRadialGradient: () => ({ addColorStop: (at: number, color: string) => stops.push([at, color]) }), save: nothing, restore: nothing, beginPath: nothing, arc: nothing, fill: nothing, globalAlpha: 1 };
    glow(ctx as unknown as Ctx, 210, 70, 520, 'rgba(255, 244, 200, 0.7)');
    expect(stops).toEqual([
      [0, 'rgba(255, 244, 200, 0.7)'],
      [1, 'rgba(255, 244, 200, 0)'],
    ]);
  });
});
