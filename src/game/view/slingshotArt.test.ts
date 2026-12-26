import { describe, expect, it } from 'vitest';
import { SvgCanvas } from '../../icons/svgCanvas';
import type { Ctx } from './canvasKit';
import {
  DRAWN_FRAME,
  HUSK_SIZE,
  PLAIN_SLINGSHOT,
  POD_SIZE,
  SLACK_FRAME,
  SLINGSHOT_DESIGN,
  SLINGSHOT_DESIGNS,
  SLINGSHOT_FRAMES,
  SLINGSHOT_MOUNTS,
  SLINGSHOT_SIZE,
  SWAY_LEAF,
  leafSway,
  paintHusk,
  paintPod,
  paintSlingshot,
  paintSwayLeaf,
  podHeight,
  podVariant,
  slingshotFrame,
  slingshotLook,
} from './slingshotArt';
import { FORK_STEPS, VINE_STEPS } from './slingshotUpgradeArt';
import { upgradeSteps } from '../core/workshop';

/** Pinta con el lienzo que escribe SVG (T-028) y devuelve el dibujo y lo que ocupa. */
function paint(painter: (ctx: Ctx) => void) {
  const parts: string[] = [];
  const box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  let ids = 0;
  const canvas = new SvgCanvas({
    part: (svg) => parts.push(svg),
    def: (svg) => parts.push(svg),
    id: () => `d${ids++}`,
    extend: (x, y, pad) => {
      box.x0 = Math.min(box.x0, x - pad);
      box.y0 = Math.min(box.y0, y - pad);
      box.x1 = Math.max(box.x1, x + pad);
      box.y1 = Math.max(box.y1, y + pad);
    },
  });
  painter(canvas.ctx);
  return { svg: parts.join(''), box };
}

const ELEMENTS = [null, 'fire', 'ice', 'shield'] as const;

describe('arte del Tirachinas (T-111)', () => {
  it('ninguna propuesta se sale de su textura, en ningun fotograma ni con ningun elemento', () => {
    for (const design of SLINGSHOT_DESIGNS) {
      for (const pose of SLINGSHOT_FRAMES) {
        for (const element of ELEMENTS) {
          const { box } = paint((ctx) => paintSlingshot(ctx, design, pose, element));
          const where = `${design} ${pose.draw} ${element}`;
          expect(box.x0, where).toBeGreaterThanOrEqual(0);
          expect(box.y0, where).toBeGreaterThanOrEqual(0);
          expect(box.x1, where).toBeLessThanOrEqual(SLINGSHOT_SIZE.width);
          expect(box.y1, where).toBeLessThanOrEqual(SLINGSHOT_SIZE.height);
        }
      }
    }
  });

  it('la vaina, su casco y la hoja suelta caben en las suyas', () => {
    for (const [size, painter] of [
      [POD_SIZE, (ctx: Ctx) => paintPod(ctx, 'fire')],
      [HUSK_SIZE, (ctx: Ctx) => paintHusk(ctx, 'normal')],
      [SWAY_LEAF, (ctx: Ctx) => paintSwayLeaf(ctx)],
    ] as const) {
      const { box } = paint(painter);
      expect(box.x0).toBeGreaterThanOrEqual(0);
      expect(box.y0).toBeGreaterThanOrEqual(0);
      expect(box.x1).toBeLessThanOrEqual(size.width);
      expect(box.y1).toBeLessThanOrEqual(size.height);
    }
  });

  it('cada fotograma y cada elemento se ven distintos', () => {
    for (const design of SLINGSHOT_DESIGNS) {
      expect(new Set(SLINGSHOT_FRAMES.map((pose) => paint((ctx) => paintSlingshot(ctx, design, pose)).svg)).size).toBe(SLINGSHOT_FRAMES.length);
      expect(new Set(ELEMENTS.map((element) => paint((ctx) => paintSlingshot(ctx, design, SLINGSHOT_FRAMES[DRAWN_FRAME], element)).svg)).size).toBe(ELEMENTS.length);
    }
  });

  it('con escudo lanza la vaina de siempre: el escudo es suyo', () => {
    expect(ELEMENTS.map(podVariant)).toEqual(['normal', 'fire', 'ice', 'normal']);
  });

  it('la liana se estira con la recarga; recien soltada, vacia y floja; lista, del todo', () => {
    expect(slingshotFrame(3200, 3200)).toBe(0);
    expect(slingshotFrame(0, 3200)).toBe(DRAWN_FRAME);
    const frames = Array.from({ length: 33 }, (_, i) => slingshotFrame(3200 - i * 100, 3200));
    expect(frames).toEqual([...frames].sort((a, b) => a - b));
    expect(frames).not.toContain(SLACK_FRAME);
    expect(SLINGSHOT_FRAMES[SLACK_FRAME]).toEqual({ draw: 0, pod: 1 });
  });

  it('la vaina sale de la bolsa, sube por encima de lo sembrado y cae al suelo', () => {
    for (const cells of [2, 5, 8]) {
      expect(podHeight(0, cells, 0.7)).toBeCloseTo(0.7);
      expect(podHeight(1, cells, 0.7)).toBeCloseTo(0);
      expect(podHeight(0.5, cells, 0.7)).toBeGreaterThan(1.3);
    }
  });

  it('sus hojas sueltas se mueven poco y cada una a su aire', () => {
    for (const design of SLINGSHOT_DESIGNS) {
      const { leaves } = SLINGSHOT_MOUNTS[design];
      expect(leaves.length).toBeGreaterThanOrEqual(2);
      expect(new Set(leaves.map((spot) => leafSway(spot, 1))).size).toBe(leaves.length);
      for (const spot of leaves) for (let t = 0; t < 10; t += 0.25) expect(Math.abs(leafSway(spot, t))).toBeLessThan(0.25);
    }
  });
});

describe('sus mejoras se notan en la pieza (T-113)', () => {
  const STEPS = [0, 1, 2, 3, 4, 5];
  const drawn = (fork: number, vine: number, pose = SLINGSHOT_FRAMES[DRAWN_FRAME], element: (typeof ELEMENTS)[number] = null) => paint((ctx) => paintSlingshot(ctx, SLINGSHOT_DESIGN, pose, element, { fork, vine }));

  it('hay un estilo por paso de cada mejora, del 0 al ultimo', () => {
    expect(FORK_STEPS).toHaveLength(upgradeSteps('fork') + 1);
    expect(VINE_STEPS).toHaveLength(upgradeSteps('vine') + 1);
  });

  it('las compradas dicen como se ve; recien hecho, el de siempre', () => {
    expect(slingshotLook({})).toEqual(PLAIN_SLINGSHOT);
    expect(slingshotLook({ cord: 5, fork: 2, vine: 4 })).toEqual({ fork: 2, vine: 4 });
    expect(drawn(0, 0).svg).toBe(paint((ctx) => paintSlingshot(ctx, SLINGSHOT_DESIGN, SLINGSHOT_FRAMES[DRAWN_FRAME])).svg);
  });

  it('cada paso se ve distinto del anterior, y la liana gana vueltas y hojas', () => {
    expect(new Set(STEPS.map((step) => drawn(step, 0).svg)).size).toBe(STEPS.length);
    expect(new Set(STEPS.map((step) => drawn(0, step).svg)).size).toBe(STEPS.length);
    expect(VINE_STEPS.map(({ leaves }) => leaves)).toEqual([0, 1, 2, 3, 4, 5]);
    VINE_STEPS.slice(1).forEach((step, i) => expect(step.near + step.far + step.trunk).toBeGreaterThanOrEqual(VINE_STEPS[i].near + VINE_STEPS[i].far + VINE_STEPS[i].trunk));
  });

  it('con cualquier mejora, fotograma y elemento cabe en su textura', () => {
    for (const fork of STEPS) {
      for (const vine of STEPS) {
        for (const pose of SLINGSHOT_FRAMES) {
          for (const element of ELEMENTS) {
            const { box } = drawn(fork, vine, pose, element);
            const where = `horquilla ${fork}, liana ${vine}, ${pose.draw}, ${element}`;
            expect(Math.min(box.x0, box.y0), where).toBeGreaterThanOrEqual(0);
            expect(box.x1, where).toBeLessThanOrEqual(SLINGSHOT_SIZE.width);
            expect(box.y1, where).toBeLessThanOrEqual(SLINGSHOT_SIZE.height);
          }
        }
      }
    }
  });
});
