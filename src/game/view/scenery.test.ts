import { describe, expect, it } from 'vitest';
import { OUTBREAKS } from '../config/balance';
import { ACTS } from '../core/acts';
import type { Ctx } from './canvasKit';
import { FLOOR_GRIDS } from './floors/design';
import { RECLAIMED_FLOOR } from './floors/reclaimed';
import { LANDSCAPE_DESIGNS, LANDSCAPE_NAMES } from './landscapes/catalog';
import { FIELD_LANDSCAPE } from './landscapes/field';
import { GARDEN_LANDSCAPE } from './landscapes/garden';
import { SKY_HEIGHT } from './landscapes/landKit';
import { WORLD } from './layout';
import { GARDEN_SCENERY, OUTSIDE_SCENERY, SCENERY_OF_ACT, coverScenery, sceneryOf } from './scenery';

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

  it('el arbol del refugio solo esta en el jardin', () => {
    for (const { id, life } of LANDSCAPE_DESIGNS) expect(life.tree, id).toBe(id === GARDEN_LANDSCAPE.id);
  });
});
