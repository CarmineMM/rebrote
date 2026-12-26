import { describe, expect, it } from 'vitest';
import { SvgCanvas } from '../../../icons/svgCanvas';
import { FRAME, PHOTOS, PHOTOS_SIZE, paintRooftopPhotos } from './rooftopPhotos';

/** Pinta las fotos con el lienzo que escribe SVG (T-028), sin DOM. */
function paint(): string {
  const parts: string[] = [];
  let ids = 0;
  const canvas = new SvgCanvas({ part: (svg) => parts.push(svg), def: () => {}, id: () => `d${ids++}`, extend: () => {} });
  paintRooftopPhotos(canvas.ctx);
  return parts.join('');
}

describe('las fotos de la azotea (T-114)', () => {
  it('son cuatro: los tres y la planta', () => {
    expect(PHOTOS.map((photo) => photo.of)).toEqual(['boxer', 'patty', 'ada', 'plant']);
  });

  it('cada foto, girada y con su sombra, cabe en la imagen', () => {
    for (const { of, x, y, turn } of PHOTOS) {
      const [cos, sin] = [Math.abs(Math.cos(turn)), Math.abs(Math.sin(turn))];
      const halfWidth = (FRAME.width / 2 + 2) * cos + (FRAME.height / 2 + 4) * sin;
      const halfHeight = (FRAME.width / 2 + 2) * sin + (FRAME.height / 2 + 4) * cos;
      expect(x - halfWidth, of).toBeGreaterThanOrEqual(0);
      expect(y - halfHeight, of).toBeGreaterThanOrEqual(0);
      expect(x + halfWidth, of).toBeLessThanOrEqual(PHOTOS_SIZE.width);
      expect(y + halfHeight, of).toBeLessThanOrEqual(PHOTOS_SIZE.height);
    }
  });

  it('salen siempre igual, y la mirilla roja, solo en una: la de la planta, que se pinta la ultima', () => {
    const svg = paint();
    expect(paint()).toBe(svg);
    // Dos pasadas de un circulo y cuatro rayas.
    expect(svg.match(/stroke="#d3312b"/g)).toHaveLength(10);
    expect(svg.slice(svg.indexOf('#d3312b')).match(/<path/g)?.length).toBeLessThan(12);
  });
});
