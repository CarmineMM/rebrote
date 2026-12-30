/**
 * Las texturas del pepinillo del diablo (T-118): lo de detras y lo de delante de la planta, su fruto con cada cara, la planta entera (la carta en
 * la mano, el fantasma y la ficha) y la semilla del chorro. Las pide `GadgetStage` al crear la escena si la partida la lleva, y su foto en
 * el Laboratorio (`researchPortrait.ts`); lo ya pintado no se repite.
 */
import type * as Phaser from 'phaser';
import { paintArt } from '../textures';
import { CUCUMBER_DESIGN, CUCUMBER_PLANTS } from './designs';
import { CUCUMBER_SIZE, FRUIT_FACES, FRUIT_SIZE, SEED_SIZE, paintFruit, paintJetSeed, type Ctx, type FruitFace } from './kit';

export const CUCUMBER_TEX = {
  back: `cucumber-${CUCUMBER_DESIGN}-back`,
  front: `cucumber-${CUCUMBER_DESIGN}-front`,
  whole: `cucumber-${CUCUMBER_DESIGN}-whole`,
  seed: 'cucumber-seed',
  fruit: (face: FruitFace): string => `cucumber-fruit-${face}`,
} as const;

/** La planta entera, llena y en reposo. */
export function paintWholeCucumber(ctx: Ctx): void {
  const plant = CUCUMBER_PLANTS[CUCUMBER_DESIGN];
  plant.back(ctx);
  for (const spot of plant.fruits) {
    ctx.save();
    ctx.translate(spot.x, spot.y);
    ctx.rotate(spot.tilt);
    ctx.scale(spot.size, spot.size);
    ctx.translate(-FRUIT_SIZE.rootX, -FRUIT_SIZE.rootY);
    paintFruit(ctx, 'ready');
    ctx.restore();
  }
  plant.front(ctx);
}

/** Solo la planta entera: para las fotos. */
export function registerCucumberPhoto(scene: Phaser.Scene): void {
  paintArt(scene, CUCUMBER_TEX.whole, CUCUMBER_SIZE.width, CUCUMBER_SIZE.height, paintWholeCucumber);
}

export function registerCucumberTextures(scene: Phaser.Scene): void {
  const { width, height } = CUCUMBER_SIZE;
  const plant = CUCUMBER_PLANTS[CUCUMBER_DESIGN];
  registerCucumberPhoto(scene);
  paintArt(scene, CUCUMBER_TEX.back, width, height, plant.back);
  paintArt(scene, CUCUMBER_TEX.front, width, height, plant.front);
  for (const face of FRUIT_FACES) paintArt(scene, CUCUMBER_TEX.fruit(face), FRUIT_SIZE.width, FRUIT_SIZE.height, (ctx) => paintFruit(ctx, face));
  paintArt(scene, CUCUMBER_TEX.seed, SEED_SIZE.width, SEED_SIZE.height, paintJetSeed);
}
