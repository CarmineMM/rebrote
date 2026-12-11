/**
 * El jardin del refugio (`GARDEN_LANDSCAPE`, T-054): el paisaje de siempre, el del primer acto, con los pintores de
 * `landKit.ts`; sale igual que el terreno de antes.
 *
 * El jardin del refugio, el paisaje de siempre (el del primer acto, la defensa): colinas con arboles y la ciudad lejana,
 * el seto del fondo, el bancal y el camino de piedras a la izquierda, el suelo corrupto a la derecha, el corte de tierra y
 * el tronco del arbol. Es el terreno que pintaba `textures.ts` hasta T-054, tal cual: sale igual que antes.
 */
import { seededRandom } from '../random';
import type { LandscapeDesign } from './design';
import {
  SKYLINE_LIGHTS,
  paintCorruption,
  paintFlowerBed,
  paintFrontCut,
  paintHedge,
  paintHills,
  paintMeadow,
  paintPath,
  paintTrunk,
} from './landKit';

export const GARDEN_LANDSCAPE: LandscapeDesign = {
  id: 'garden',
  paintLand(ctx, floor, grid) {
    const rand = seededRandom(42);
    paintHills(ctx, rand);
    paintMeadow(ctx);
    paintHedge(ctx, rand);
    paintFlowerBed(ctx, rand);
    paintPath(ctx, rand);
    paintCorruption(ctx, rand);
    floor.paint(ctx, rand, grid);
    paintFrontCut(ctx, rand);
    floor.paintFront?.(ctx, rand, grid);
    paintTrunk(ctx);
  },
  life: {
    tree: true,
    flowers: true,
    lights: SKYLINE_LIGHTS.map((p) => ({ x: p.x, y: p.y, color: 0xff6b6b, glow: 0xff5a5a, radius: 2.2 })),
    tower: null,
    grass: [],
  },
};
