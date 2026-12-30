import { describe, expect, it } from 'vitest';
import { SvgCanvas } from '../../icons/svgCanvas';
import type { Ctx } from './canvasKit';
import {
  BOLT_SIZE,
  CROSSBOW_DESIGN,
  CROSSBOW_DESIGNS,
  CROSSBOW_DRAW_FRAMES,
  CROSSBOW_MAX_DESIGN,
  CROSSBOW_SIZE,
  type CrossbowDesign,
  type CrossbowLook,
  crossbowDesign,
  crossbowLook,
  PIERCE_FLASH_SIZE,
  PLAIN_LOOK,
  paintBolt,
  paintCrossbow,
  paintPierceFlash,
} from './crossbowArt';
import { BOLT_TIPS, CORD_STYLES, CROSSBOW_COLORS, GOLD, IVORY } from './crossbowKit';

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

/** Los pasos de cada mejora (0 a 5) y todas las combinaciones de cuerda y virote. */
const STEPS = [0, 1, 2, 3, 4, 5] as const;
const LOOKS: CrossbowLook[] = STEPS.flatMap((cord) => STEPS.map((bolt) => ({ cord, bolt })));

describe('ballesta con las mejoras del Taller de Ada (T-073, EN-07)', () => {
  const look = (l: CrossbowLook, draw = 1, loaded = true) => paint((ctx) => paintCrossbow(ctx, crossbowDesign(l), { draw, loaded }, l));

  it('hay un estilo de cuerda y una punta por paso, del 0 al 5', () => {
    expect(CORD_STYLES).toHaveLength(STEPS.length);
    expect(BOLT_TIPS).toHaveLength(STEPS.length);
  });

  it('las mejoras del jugador dicen como se ve; sin ninguna, la de siempre', () => {
    expect(crossbowLook({})).toEqual(PLAIN_LOOK);
    expect(crossbowLook({ cord: 2, bolt: 5 })).toEqual({ cord: 2, bolt: 5 });
    expect(look(PLAIN_LOOK).svg).toBe(crossbow(CROSSBOW_DESIGN, 1, true).svg);
  });

  it.each(LOOKS.map((l) => [l.cord, l.bolt, l] as const))('cuerda %d y virote %d: cada pose cabe en su textura', (_cord, _bolt, l) => {
    for (const draw of CROSSBOW_DRAW_FRAMES) {
      for (const loaded of [false, true]) {
        const { box } = look(l, draw, loaded);
        expect(box.x0).toBeGreaterThanOrEqual(0);
        expect(box.y0).toBeGreaterThanOrEqual(0);
        expect(box.x1).toBeLessThanOrEqual(CROSSBOW_SIZE.width);
        expect(box.y1).toBeLessThanOrEqual(CROSSBOW_SIZE.height);
      }
    }
  });

  it('cada paso se ve distinto del anterior: la cuerda y la punta crecen con lo mejorado', () => {
    expect(new Set(STEPS.map((cord) => look({ cord, bolt: 0 }).svg)).size).toBe(STEPS.length);
    expect(new Set(STEPS.map((bolt) => look({ cord: 0, bolt }).svg)).size).toBe(STEPS.length);
    expect(new Set(STEPS.map((step) => paint((ctx) => paintBolt(ctx, BOLT_SIZE.width, BOLT_SIZE.height, step)).svg)).size).toBe(STEPS.length);
  });

  it('al maximo (0.37.8, Carmine), el virote entero es dorado y la cuerda, roja: ni madera ni coral', () => {
    const bolts = STEPS.map((step) => paint((ctx) => paintBolt(ctx, BOLT_SIZE.width, BOLT_SIZE.height, step)).svg);
    const wood = CROSSBOW_COLORS.paleWood.fill[1];
    STEPS.forEach((step) => {
      expect(bolts[step].includes(wood), `madera ${step}`).toBe(step < 5);
      expect(bolts[step].includes(IVORY.fill[1]), `plumas de marfil ${step}`).toBe(step === 5);
      expect(BOLT_TIPS[step].gilded).toBe(step === 5);
    });
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(CORD_STYLES[5].color.slice(i, i + 2), 16));
    expect(r).toBeGreaterThan(200);
    expect(Math.max(g, b)).toBeLessThan(80);
  });

  it('cargada, con cualquier punta, llega justo a la boca', () => {
    for (const cord of [0, 5]) for (const bolt of STEPS) expect(Math.abs(look({ cord, bolt }).box.x1 - CROSSBOW_SIZE.muzzleX)).toBeLessThanOrEqual(1);
  });

  it('solo con la cuerda y el virote al maximo pasa a la caja de herramientas (0.45.1, Carmine)', () => {
    expect(CROSSBOW_MAX_DESIGN).toBe('toolbox');
    for (const l of LOOKS) expect(crossbowDesign(l), `cuerda ${l.cord}, virote ${l.bolt}`).toBe(l.cord === 5 && l.bolt === 5 ? 'toolbox' : 'tripod');
  });

  it('en la caja, la cuerda sigue roja y los virotes, el cargado y los de repuesto, de oro', () => {
    const { svg } = look({ cord: 5, bolt: 5 }, 0, false);
    expect(svg).toContain(CORD_STYLES[5].color);
    // Sin el cargado: lo que se ve de oro y de marfil son los del cargador.
    expect(svg).toContain(GOLD.fill[1]);
    expect(svg).toContain(IVORY.fill[1]);
    expect(crossbow('toolbox', 0, false).svg).not.toContain(IVORY.fill[1]);
  });

  it.each(STEPS.map((step) => [step]))('el virote en vuelo del paso %d cabe en su textura con la punta en su sitio', (step) => {
    const { box } = paint((ctx) => paintBolt(ctx, BOLT_SIZE.width, BOLT_SIZE.height, step));
    expect(box.x0).toBeGreaterThanOrEqual(0);
    expect(box.y0).toBeGreaterThanOrEqual(0);
    expect(box.x1).toBeLessThanOrEqual(BOLT_SIZE.width);
    expect(box.y1).toBeLessThanOrEqual(BOLT_SIZE.height);
    expect(Math.abs(box.x1 - BOLT_SIZE.tipX)).toBeLessThanOrEqual(1);
  });
});
