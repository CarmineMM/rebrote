import { describe, expect, it } from 'vitest';
import { OUTBREAKS } from '../config/balance';
import { ACTS } from '../core/acts';
import type { Ctx } from './canvasKit';
import { ASPHALT_FLOOR } from './floors/asphalt';
import { FLOOR_GRIDS } from './floors/design';
import { RECLAIMED_FLOOR } from './floors/reclaimed';
import { LANDSCAPE_DESIGNS, LANDSCAPE_NAMES } from './landscapes/catalog';
import { CITY_LANDSCAPE } from './landscapes/city';
import { CITY_SKYLINE } from './landscapes/cityBuildings';
import { FIELD_LANDSCAPE } from './landscapes/field';
import { GARDEN_LANDSCAPE } from './landscapes/garden';
import { LAND_TOP, SKY_HEIGHT } from './landscapes/landKit';
import { WORLD } from './layout';
import { CITY_SCENERY, GARDEN_SCENERY, OUTSIDE_SCENERY, SCENERY_OF_ACT, coverScenery, sceneryOf, streetAwake } from './scenery';

/** Un lienzo de mentira: acepta todo y no pinta nada (los tests corren sin canvas). */
function fakeCtx(): Ctx {
  const gradient = { addColorStop: () => undefined };
  return new Proxy({} as Record<string | symbol, unknown>, {
    get: (target, key) => {
      if (key in target) return target[key];
      if (key === 'createLinearGradient' || key === 'createRadialGradient') return () => gradient;
      return () => undefined;
    },
    set: (target, key, value) => {
      target[key] = value;
      return true;
    },
  }) as unknown as Ctx;
}

describe('escenario de cada brote (T-054)', () => {
  it('los brotes 1 a 4 se juegan en el jardin del refugio, con su cesped (ES5-02)', () => {
    for (const id of ['creeper', 'elkCloner', 'brain', 'morris'] as const) expect(sceneryOf(id)).toBe(GARDEN_SCENERY);
    expect(GARDEN_SCENERY.landscape).toBe(GARDEN_LANDSCAPE);
  });

  it('el brote 5 se juega afuera: la placa reconquistada y el campo abierto (ES5-01, C)', () => {
    expect(sceneryOf('michelangelo')).toBe(OUTSIDE_SCENERY);
    expect(OUTSIDE_SCENERY.floor).toBe(RECLAIMED_FLOOR);
    expect(OUTSIDE_SCENERY.landscape).toBe(FIELD_LANDSCAPE);
  });

  it('los brotes 5 a 9 siguen afuera y el 10 se juega en la ciudad: su calle de asfalto con raices (T-097, TA-02)', () => {
    for (const id of ['michelangelo', 'melissa', 'chernobyl', 'codeRed', 'nimda'] as const) expect(sceneryOf(id)).toBe(OUTSIDE_SCENERY);
    expect(sceneryOf('sasser')).toBe(CITY_SCENERY);
    expect(CITY_SCENERY.floor).toBe(ASPHALT_FLOOR);
    expect(CITY_SCENERY.landscape).toBe(CITY_LANDSCAPE);
  });

  it('cada acto tiene su escenario, y uno distinto del de los demas', () => {
    const ids = ACTS.map((act) => SCENERY_OF_ACT[act.id].id);
    expect(new Set(ids).size).toBe(ACTS.length);
  });

  it('cada brote del juego tiene escenario', () => {
    for (const outbreak of OUTBREAKS) expect(sceneryOf(outbreak.id)).toBeDefined();
  });
});

describe('escenario de la portada (ES5-03, a)', () => {
  it('el jardin hasta vencer a Morris; afuera, despues', () => {
    expect(coverScenery([])).toBe(GARDEN_SCENERY);
    expect(coverScenery(['creeper', 'elkCloner', 'brain'])).toBe(GARDEN_SCENERY);
    expect(coverScenery(['creeper', 'elkCloner', 'brain', 'morris'])).toBe(OUTSIDE_SCENERY);
  });

  it('la ciudad en cuanto se vence a Nimda, no antes (T-097)', () => {
    const before = ['creeper', 'elkCloner', 'brain', 'morris', 'michelangelo', 'melissa', 'chernobyl', 'codeRed'];
    expect(coverScenery(before)).toBe(OUTSIDE_SCENERY);
    expect(coverScenery([...before, 'nimda'])).toBe(CITY_SCENERY);
  });
});

describe('paisajes (T-054)', () => {
  it('cada paisaje tiene su clave, su nombre y su idea para la galeria', () => {
    const ids = LANDSCAPE_DESIGNS.map((landscape) => landscape.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(LANDSCAPE_NAMES[id]?.name).toBeTruthy();
      expect(LANDSCAPE_NAMES[id]?.idea).toBeTruthy();
    }
    for (const scenery of Object.values(SCENERY_OF_ACT)) expect(ids).toContain(scenery.landscape.id);
  });

  it('se pintan con cualquier suelo y columnas sin fallar', () => {
    for (const landscape of LANDSCAPE_DESIGNS) {
      for (const grid of FLOOR_GRIDS) expect(() => landscape.paintLand(fakeCtx(), RECLAIMED_FLOOR, grid)).not.toThrow();
    }
  });

  it('lo que se mueve queda dentro del mundo pintado', () => {
    for (const { id, life } of LANDSCAPE_DESIGNS) {
      for (const p of [...life.lights, ...life.grass]) {
        expect(p.x, id).toBeGreaterThanOrEqual(WORLD.left);
        expect(p.x, id).toBeLessThanOrEqual(WORLD.right);
        expect(p.y, id).toBeGreaterThanOrEqual(WORLD.top);
        expect(p.y, id).toBeLessThanOrEqual(WORLD.bottom);
      }
    }
  });

  it('la torre de la IA, a lo lejos: su pie queda bajo el cielo, escondido tras el horizonte', () => {
    for (const { id, life } of LANDSCAPE_DESIGNS) {
      if (!life.tower) continue;
      expect(life.tower.y, id).toBeLessThan(SKY_HEIGHT);
      expect(life.tower.y, id).toBeGreaterThan(SKY_HEIGHT - 40);
    }
  });

  it('la luz de un paisaje (T-097): cada una con su clave y con el sol en el cielo; la del jardin y el campo es la de siempre', () => {
    const skies = LANDSCAPE_DESIGNS.flatMap(({ sky }) => (sky ? [sky] : []));
    expect(new Set(skies.map((sky) => sky.id)).size).toBe(skies.length);
    for (const { sun } of skies) {
      expect(sun.y).toBeGreaterThan(WORLD.top);
      expect(sun.y).toBeLessThan(SKY_HEIGHT);
    }
    expect(CITY_LANDSCAPE.sky).toBeDefined();
    expect(GARDEN_LANDSCAPE.sky).toBeUndefined();
    expect(FIELD_LANDSCAPE.sky).toBeUndefined();
  });

  it('los edificios de la ciudad caben en la textura del terreno: ni salen cortados ni tapan el cielo de las voladoras (T-097)', () => {
    for (const tower of CITY_SKYLINE) expect(tower.top - 3).toBeGreaterThanOrEqual(LAND_TOP);
  });

  it('las ventanas con luz (T-102) solo estan en la ciudad: unas pocas con cortina, alguna que se mueve, y una calle entera', () => {
    for (const { id, life } of LANDSCAPE_DESIGNS) expect(!!life.homes, id).toBe(id === CITY_LANDSCAPE.id);
    const { lived, street } = CITY_LANDSCAPE.life.homes!;
    expect(lived.length).toBeGreaterThanOrEqual(4);
    expect(lived.length).toBeLessThanOrEqual(6);
    expect(lived.filter((window) => window.stirs).length).toBeGreaterThan(0);
    expect(street.length).toBeGreaterThanOrEqual(6);
    for (const windows of street) expect(windows.length).toBeGreaterThan(1);
  });

  it('cada ventana con luz cae dentro de un edificio cercano, sin fallos de pantalla, y por encima de la acera', () => {
    const { lived, street } = CITY_LANDSCAPE.life.homes!;
    const near = CITY_SKYLINE.filter((b) => !b.far && !b.glitch);
    for (const w of [...lived, ...street.flat()]) {
      expect(w.x).toBeGreaterThan(0);
      expect(w.y + w.height).toBeLessThan(360);
      expect(near.some((b) => w.x >= b.x && w.x + w.width <= b.x + b.width && w.y >= b.top)).toBe(true);
    }
  });

  it('la calle se enciende al vencer a Sasser, no antes, y se queda encendida', () => {
    expect(streetAwake([])).toBe(false);
    expect(streetAwake(['creeper', 'nimda'])).toBe(false);
    expect(streetAwake(['creeper', 'nimda', 'sasser'])).toBe(true);
  });

  it('el arbol del refugio solo esta en el jardin', () => {
    for (const { id, life } of LANDSCAPE_DESIGNS) expect(life.tree, id).toBe(id === GARDEN_LANDSCAPE.id);
  });
});
