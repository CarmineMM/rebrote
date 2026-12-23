/**
 * Comprueba las once propuestas de las tropas de la ciudad (T-091): cuantas hay de cada tropa, sus letras, su tamano junto al
 * Brick, que ninguna tome por color principal el del quemado, el frenado o el oculto, y que el bicho y su objeto de la calle
 * se puedan tenir por separado.
 */
import { describe, expect, it } from 'vitest';
import { BRICK_DESIGN, BRICK_RIGS } from '../brickArt';
import { BRICK_REFERENCE_SIZE } from './armoredArt';
import { CITY_DESIGNS, CITY_TROOPS, cityDesign } from './catalog';
import { CITY_ROLES, type CityTroopDesign } from './design';
import { cityBugKeys, cityGearKeys } from './textures';

/** El Brick del juego, en unidades de casilla (160). */
const BRICK_HEIGHT = -BRICK_RIGS[BRICK_DESIGN].hitBox.top * BRICK_REFERENCE_SIZE;
const heightOf = (design: CityTroopDesign): number => -design.hitBox.top * design.size;

/** Tono (0 a 360), saturacion y claridad (0 a 1) de un color `#rrggbb`. */
function hsl(color: string): { h: number; s: number; l: number } {
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(color.slice(i, i + 2), 16) / 255);
  const [max, min] = [Math.max(r, g, b), Math.min(r, g, b)];
  const [d, l] = [max - min, (max + min) / 2];
  if (d === 0) return { h: 0, s: 0, l };
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: h * 60, s: d / (1 - Math.abs(2 * l - 1)), l };
}

/** Los estados que ya tienen color en el juego: un bicho sano que se les parezca enganaria. */
const STATES: ReadonlyArray<readonly [string, (c: { h: number; s: number; l: number }) => boolean]> = [
  ['quemado (naranja o rojo vivo)', ({ h, s }) => (h < 34 || h > 345) && s > 0.7],
  ['frenado (azul claro)', ({ h, s, l }) => h > 185 && h < 235 && s > 0.35 && l > 0.6],
  ['oculto (morado)', ({ h, s }) => h > 250 && h < 312 && s > 0.2],
];

describe('las propuestas de las tropas de la ciudad (T-091)', () => {
  it('son tres de cada tropa y dos de la acorazada, con sus letras en orden', () => {
    expect(CITY_ROLES.map((role) => CITY_TROOPS[role].designs.map((d) => d.letter).join(''))).toEqual(['ABC', 'AB', 'ABC', 'ABC']);
    expect(CITY_DESIGNS).toHaveLength(11);
    expect(new Set(CITY_DESIGNS.map((d) => d.id)).size).toBe(11);
    for (const role of CITY_ROLES) for (const design of CITY_TROOPS[role].designs) expect(design.role).toBe(role);
    expect(cityDesign('lampMantis').name).toBe('Mantis farola');
  });

  it('las elegidas por Carmine: hormiga, tapa a la espalda, arana y mantis', () => {
    expect(CITY_ROLES.map((role) => CITY_TROOPS[role].chosen)).toEqual(['capAnt', 'lidShell', 'pumpSpider', 'lampMantis']);
    for (const role of CITY_ROLES) expect(cityDesign(CITY_TROOPS[role].chosen).role).toBe(role);
  });

  it('la acorazada mide alrededor de dos tercios del Brick', () => {
    for (const design of CITY_TROOPS.armored.designs) {
      const ratio = heightOf(design) / BRICK_HEIGHT;
      expect(ratio, design.name).toBeGreaterThanOrEqual(0.6);
      expect(ratio, design.name).toBeLessThanOrEqual(0.72);
    }
  });

  it('ninguna es mas alta que el Brick, ni la mantis: no tapan el carril de arriba', () => {
    for (const design of CITY_DESIGNS) expect(heightOf(design), design.name).toBeLessThan(BRICK_HEIGHT * 0.9);
  });

  it.each(CITY_DESIGNS.map((d) => [d.name, d] as const))('%s no lleva de color principal el de un estado', (_name, design) => {
    const color = hsl(design.palette.skin[1]);
    for (const [state, looksLike] of STATES) expect(looksLike(color), `${state}: ${design.palette.skin[1]}`).toBe(false);
  });

  it('el bicho y su objeto van en texturas distintas, para tenirlos por separado', () => {
    for (const design of CITY_DESIGNS) {
      const bug = new Set(cityBugKeys(design));
      const gear = cityGearKeys(design);
      expect(gear.length, design.name).toBe(design.role === 'armored' ? 3 : 1);
      expect(gear.some((key) => bug.has(key)), design.name).toBe(false);
    }
  });

  it('las que disparan dicen de donde y que; solo la de lejos avisa', () => {
    for (const design of CITY_DESIGNS) {
      const shoots = design.role === 'sprayer' || design.role === 'spotter';
      expect([design.muzzle !== undefined, design.shot !== undefined], design.name).toEqual([shoots, shoots]);
      expect(design.aim !== undefined, design.name).toBe(design.role === 'spotter');
    }
  });
});
