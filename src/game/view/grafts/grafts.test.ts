/**
 * Tests de los injertos (T-071): las tres propuestas de disparadora, mina y muro para las piezas de Patty. Sin cara, con
 * algo verde y vivo a la vista, sin la paleta de la ballesta de Ada, dentro de su textura y distintas en cada estado. Las
 * medidas, los cañones y la medallita de las disparadoras los mira `shooters/designs.test.ts`, como en las demas formas.
 */
import { describe, expect, it } from 'vitest';
import { SvgCanvas } from '../../../icons/svgCanvas';
import type { Ctx } from '../canvasKit';
import { CROSSBOW_COLORS } from '../crossbowKit';
import { MINE_SIZE } from '../plantArt';
import { SHOOTER } from '../shooterShape';
import { BULB_SHOOTER } from '../shooters/bulb';
import { GRAFT_SHOOTERS, SHOOTER_DESIGNS } from '../shooters/catalog';
import { SHOOTER_CANNONS, SHOOTER_VARIANTS } from '../shooters/design';
import { LEAF } from '../shooters/kit';
import { WALL_SIZE, WALL_WEARS } from '../wallArt';
import { GRAFT_IDS } from './graftIds';
import { paintGraftMine } from './graftMines';
import { paintGraftWall } from './graftWalls';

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
  return { svg: (defs.join('') + parts.join('')).toLowerCase(), box };
}

/**
 * Madera, cuerda y laton de la ballesta (IJ-03 y riesgo "confundirse con lo de Ada"): ninguno sale en un injerto. Cuentan
 * el tono y la sombra de cada uno y su contorno; el brillo mas claro no, porque el del laton es el de la luz del fuego de
 * las plantas de siempre (`SHOOTER_COLORS.fire`).
 */
const ADA_COLORS = (['wood', 'stock', 'darkWood', 'paleWood', 'brass', 'rope'] as const).flatMap((tone) => [
  CROSSBOW_COLORS[tone].fill[1],
  CROSSBOW_COLORS[tone].fill[2],
  CROSSBOW_COLORS[tone].line,
]);

/** El verde de las hojas: algo vivo a la vista en cada pieza. */
const GREEN = [LEAF.light, LEAF.dark, LEAF.outline];

function expectPattyPiece(svg: string): void {
  expect(GREEN.some((color) => svg.includes(color.toLowerCase()))).toBe(true);
  for (const color of ADA_COLORS) expect(svg).not.toContain(color.toLowerCase());
}

function expectInside(box: { x0: number; y0: number; x1: number; y1: number }, size: { width: number; height: number }): void {
  expect(box.x0).toBeGreaterThanOrEqual(0);
  expect(box.y0).toBeGreaterThanOrEqual(0);
  expect(box.x1).toBeLessThanOrEqual(size.width);
  expect(box.y1).toBeLessThanOrEqual(size.height);
}

const SHOOTER_DRAWINGS = GRAFT_SHOOTERS.flatMap((design) =>
  SHOOTER_VARIANTS.flatMap((variant) => SHOOTER_CANNONS.map((cannons) => [design.id, variant, cannons, design] as const)),
);

const MINES = GRAFT_IDS.flatMap((id) => (['fire', 'ice'] as const).flatMap((element) => [false, true].map((armed) => [id, element, armed] as const)));

const WALLS = GRAFT_IDS.flatMap((id) => WALL_WEARS.map((wear) => [id, wear] as const));

describe('injertos (T-071)', () => {
  it('son tres formas del catalogo, sin cara, y el juego sigue con "Brote"', () => {
    expect(GRAFT_SHOOTERS.map((design) => design.id)).toEqual([...GRAFT_IDS]);
    for (const design of GRAFT_SHOOTERS) {
      expect(SHOOTER_DESIGNS).toContain(design);
      expect(design.eye).toBeUndefined();
    }
    expect(SHOOTER).toBe(BULB_SHOOTER);
  });

  it('pintan 36 disparadoras distintas: 1, 2 y 3 cañones en normal, fuego, hielo y escudo', () => {
    const drawn = new Set(SHOOTER_DRAWINGS.map(([, variant, cannons, design]) => paint((ctx) => design.paint(ctx, cannons, variant)).svg));
    expect(SHOOTER_DRAWINGS).toHaveLength(36);
    expect(drawn.size).toBe(36);
  });

  it.each(SHOOTER_DRAWINGS)('disparadora %s, %s con %d cañones: verde y vivo, sin la paleta de Ada', (_id, variant, cannons, design) => {
    expectPattyPiece(paint((ctx) => design.paint(ctx, cannons, variant)).svg);
  });

  it.each(MINES)('mina %s de %s (en cuenta atras: %s): cabe en MINE_SIZE, verde y sin la paleta de Ada', (id, element, armed) => {
    const { svg, box } = paint((ctx) => paintGraftMine(ctx, id, armed, element));
    expectInside(box, MINE_SIZE);
    expectPattyPiece(svg);
  });

  it.each(GRAFT_IDS.map((id) => [id]))('mina %s: dormida y en cuenta atras se ven distintas, y fuego distinto de hielo', (id) => {
    const drawn = new Set(MINES.filter(([mine]) => mine === id).map(([, element, armed]) => paint((ctx) => paintGraftMine(ctx, id, armed, element)).svg));
    expect(drawn.size).toBe(4);
  });

  it.each(WALLS)('muro %s con desgaste %d: cabe en WALL_SIZE, verde y sin la paleta de Ada', (id, wear) => {
    const { svg, box } = paint((ctx) => paintGraftWall(ctx, id, wear));
    expectInside(box, WALL_SIZE);
    expectPattyPiece(svg);
  });

  it.each(GRAFT_IDS.map((id) => [id]))('muro %s: cada desgaste se ve distinto', (id) => {
    const drawn = new Set(WALL_WEARS.map((wear) => paint((ctx) => paintGraftWall(ctx, id, wear)).svg));
    expect(drawn.size).toBe(WALL_WEARS.length);
  });

  it('las tres propuestas se ven distintas entre si (disparadora, mina y muro)', () => {
    expect(new Set(GRAFT_SHOOTERS.map((d) => paint((ctx) => d.paint(ctx, 2, 'normal')).svg)).size).toBe(3);
    expect(new Set(GRAFT_IDS.map((id) => paint((ctx) => paintGraftMine(ctx, id, false, 'fire')).svg)).size).toBe(3);
    expect(new Set(GRAFT_IDS.map((id) => paint((ctx) => paintGraftWall(ctx, id, 0)).svg)).size).toBe(3);
  });
});
