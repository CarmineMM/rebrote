/**
 * Las tres propuestas del pepinillo del diablo (T-118): donde nace cada fruto y lo que se pinta detras (`back`) y delante (`front`).
 *
 * Sin Phaser. Las usan la galeria (`/proposals/antiaerea.html`), los tests y las texturas del juego. La del juego, en `CUCUMBER_DESIGN`.
 */
import { paintFlower, paintStem, paintTendril, paintVineLeaf, type Ctx } from './kit';

export type CucumberDesign = 'upright' | 'trio' | 'stalk';
export const CUCUMBER_DESIGNS: readonly CucumberDesign[] = ['upright', 'trio', 'stalk'];

/** La que usa el juego. PROVISIONAL: la elige Carmine en la galeria. */
export const CUCUMBER_DESIGN: CucumberDesign = 'upright';

/** Donde se agarra un fruto, en pixeles de la planta, su tamano y lo inclinado que descansa (radianes, a la derecha positivo). */
export interface FruitSpot {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly tilt: number;
}

export interface CucumberPlant {
  readonly fruits: readonly FruitSpot[];
  /** Lo mas que se inclina para apuntar. */
  readonly maxLean: number;
  readonly back: (ctx: Ctx) => void;
  readonly front: (ctx: Ctx) => void;
}

const GROUND = 171;

export const CUCUMBER_PLANTS: Record<CucumberDesign, CucumberPlant> = {
  // a) Un solo pepinillo gordo, de pie entre sus hojas.
  upright: {
    fruits: [{ x: 88, y: 164, size: 1.06, tilt: 0 }],
    maxLean: 0.42,
    back: (ctx) => {
      paintTendril(ctx, 116, 146, 1, 1.05);
      paintVineLeaf(ctx, 70, 154, 56, Math.PI + 0.66);
      paintVineLeaf(ctx, 106, 154, 52, -0.56);
    },
    front: (ctx) => {
      paintVineLeaf(ctx, 82, GROUND - 20, 56, Math.PI + 0.02);
      paintVineLeaf(ctx, 94, GROUND - 20, 56, -0.02);
      paintVineLeaf(ctx, 71, GROUND - 10, 34, 0);
      paintFlower(ctx, 48, 146, 6.5);
    },
  },
  // b) Un ramo de tres, uno por carril que cubre: dispara el que mira al suyo.
  trio: {
    fruits: [
      { x: 58, y: 134, size: 0.66, tilt: -0.46 },
      { x: 118, y: 134, size: 0.66, tilt: 0.46 },
      { x: 88, y: 124, size: 0.76, tilt: 0 },
    ],
    maxLean: 0.24,
    back: (ctx) => {
      paintVineLeaf(ctx, 66, 154, 60, Math.PI + 0.3);
      paintVineLeaf(ctx, 110, 154, 60, -0.3);
      paintStem(ctx, { from: { x: 82, y: 168 }, via: { x: 78, y: 144 }, to: { x: 58, y: 132 } }, 13, 10);
      paintStem(ctx, { from: { x: 94, y: 168 }, via: { x: 98, y: 144 }, to: { x: 118, y: 132 } }, 13, 10);
      paintStem(ctx, { from: { x: 88, y: 170 }, via: { x: 88, y: 146 }, to: { x: 88, y: 120 } }, 15, 12);
    },
    front: (ctx) => {
      paintVineLeaf(ctx, 86, GROUND - 15, 48, Math.PI + 0.02);
      paintVineLeaf(ctx, 90, GROUND - 15, 48, -0.02);
      paintFlower(ctx, 88, 160, 7.5);
    },
  },
  // c) Un pepinillo en lo alto de su tallo curvo, como el cuello de un cisne.
  stalk: {
    fruits: [{ x: 98, y: 106, size: 0.84, tilt: 0.26 }],
    maxLean: 0.4,
    back: (ctx) => {
      paintVineLeaf(ctx, 66, 156, 62, Math.PI + 0.34);
      paintVineLeaf(ctx, 82, 158, 60, -0.22);
      paintTendril(ctx, 60, 128, -1, 1);
      paintStem(ctx, { from: { x: 82, y: 170 }, via: { x: 40, y: 134 }, to: { x: 68, y: 112 } }, 18, 14);
      paintStem(ctx, { from: { x: 66, y: 113 }, via: { x: 82, y: 98 }, to: { x: 100, y: 104 } }, 14, 12);
    },
    front: (ctx) => {
      paintVineLeaf(ctx, 82, GROUND - 15, 48, Math.PI + 0.02);
      paintVineLeaf(ctx, 82, GROUND - 17, 52, -0.02);
      paintFlower(ctx, 120, 152, 7);
    },
  },
};
