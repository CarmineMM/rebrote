import { describe, expect, it } from 'vitest';
import { SvgCanvas } from '../../icons/svgCanvas';
import type { Ctx } from './canvasKit';
import {
  BOLT_SIZE,
  CROSSBOW_DESIGNS,
  CROSSBOW_DRAW_FRAMES,
  CROSSBOW_SIZE,
  type CrossbowDesign,
  PIERCE_FLASH_SIZE,
  paintBolt,
  paintCrossbow,
  paintPierceFlash,
} from './crossbowArt';

/** Pinta con el lienzo que escribe SVG (T-028): devuelve el dibujo y lo que ocupa, sin DOM. */
function paint(painter: (ctx: Ctx) => void) {
  const parts: string[] = [];
  const defs: string[] = [];
  const box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  let ids = 0;
  const canvas = new SvgCanvas({
    part: (svg) => parts.push(svg),
    def: (svg) => defs.push(svg),
    id: () => `d${ids++}`,
    extend: (x, y, pad) => {
      box.x0 = Math.min(box.x0, x - pad);
      box.y0 = Math.min(box.y0, y - pad);
      box.x1 = Math.max(box.x1, x + pad);
      box.y1 = Math.max(box.y1, y + pad);
    },
  });
  painter(canvas.ctx);
  return { svg: defs.join('') + parts.join(''), box };
}

const crossbow = (design: CrossbowDesign, draw: number, loaded: boolean) => paint((ctx) => paintCrossbow(ctx, design, { draw, loaded }));

const POSES = CROSSBOW_DESIGNS.flatMap((design) =>
  CROSSBOW_DRAW_FRAMES.flatMap((draw) => [false, true].map((loaded) => [design, draw, loaded] as const)),
);

describe('ballesta (T-064)', () => {
  it('apoya los pies abajo y en el centro, y mide 1,05 casillas como el muro', () => {
    expect(CROSSBOW_SIZE.footX).toBe(CROSSBOW_SIZE.width / 2);
    expect(CROSSBOW_SIZE.footY).toBeGreaterThan(CROSSBOW_SIZE.height * 0.9);
    expect(CROSSBOW_SIZE.footY).toBeLessThanOrEqual(CROSSBOW_SIZE.height);
    expect(CROSSBOW_SIZE.width / 160).toBeCloseTo(1.05, 2);
  });

  it('el virote sale de dentro de su textura, por delante y a media altura', () => {
    const { width, height, footX, footY, muzzleX, muzzleY } = CROSSBOW_SIZE;
    expect(muzzleX).toBeGreaterThan(footX);
    expect(muzzleX).toBeLessThanOrEqual(width);
    expect(muzzleY).toBeGreaterThan(0);
    expect(muzzleY).toBeLessThan(footY);
    expect(muzzleY).toBeLessThan(height * 0.7);
  });

  it('los fotogramas de la cuerda van de suelta a tensa', () => {
    expect(CROSSBOW_DRAW_FRAMES[0]).toBe(0);
    expect(CROSSBOW_DRAW_FRAMES[CROSSBOW_DRAW_FRAMES.length - 1]).toBe(1);
    for (let i = 1; i < CROSSBOW_DRAW_FRAMES.length; i++) expect(CROSSBOW_DRAW_FRAMES[i]).toBeGreaterThan(CROSSBOW_DRAW_FRAMES[i - 1]);
  });

  it.each(POSES)('%s con la cuerda a %d (cargada: %s) cabe en su textura', (design, draw, loaded) => {
    const { box } = crossbow(design, draw, loaded);
    expect(box.x0).toBeGreaterThanOrEqual(0);
    expect(box.y0).toBeGreaterThanOrEqual(0);
    expect(box.x1).toBeLessThanOrEqual(CROSSBOW_SIZE.width);
    expect(box.y1).toBeLessThanOrEqual(CROSSBOW_SIZE.height);
  });

  it.each(CROSSBOW_DESIGNS.map((design) => [design]))('%s: cada fotograma se ve distinto, y cargada distinto de vacia', (design) => {
    const drawn = new Set(CROSSBOW_DRAW_FRAMES.flatMap((draw) => [false, true].map((loaded) => crossbow(design, draw, loaded).svg)));
    expect(drawn.size).toBe(CROSSBOW_DRAW_FRAMES.length * 2);
  });

  it('las tres propuestas se ven distintas', () => {
    const drawn = new Set(CROSSBOW_DESIGNS.map((design) => crossbow(design, 1, true).svg));
    expect(drawn.size).toBe(CROSSBOW_DESIGNS.length);
  });

  it('cargada, la punta del virote es lo que mas asoma por delante, y llega justo a la boca', () => {
    for (const design of CROSSBOW_DESIGNS) {
      const loaded = crossbow(design, 1, true).box;
      expect(Math.abs(loaded.x1 - CROSSBOW_SIZE.muzzleX)).toBeLessThanOrEqual(1);
      expect(crossbow(design, 1, false).box.x1).toBeLessThan(loaded.x1);
    }
  });

  it('el virote en vuelo cabe en su textura y mide lo mismo que el cargado', () => {
    const { box } = paint((ctx) => paintBolt(ctx, BOLT_SIZE.width, BOLT_SIZE.height));
    expect(box.x0).toBeGreaterThanOrEqual(0);
    expect(box.y0).toBeGreaterThanOrEqual(0);
    expect(box.x1).toBeLessThanOrEqual(BOLT_SIZE.width);
    expect(box.y1).toBeLessThanOrEqual(BOLT_SIZE.height);
    expect(Math.abs(box.x1 - BOLT_SIZE.tipX)).toBeLessThanOrEqual(1);
    expect(BOLT_SIZE.cy).toBe(BOLT_SIZE.height / 2);
  });

  it('el destello cabe en su textura', () => {
    const { box } = paint((ctx) => paintPierceFlash(ctx, PIERCE_FLASH_SIZE.width, PIERCE_FLASH_SIZE.height));
    expect(box.x0).toBeGreaterThanOrEqual(0);
    expect(box.y0).toBeGreaterThanOrEqual(0);
    expect(box.x1).toBeLessThanOrEqual(PIERCE_FLASH_SIZE.width);
    expect(box.y1).toBeLessThanOrEqual(PIERCE_FLASH_SIZE.height);
  });
});
