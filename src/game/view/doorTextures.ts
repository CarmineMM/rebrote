/**
 * Texturas de las puertas en el cesped (T-093): las piezas de cada propuesta (`doorArt.ts`), la casilla marcada, la luz del suelo y
 * la tabla con la que se clava una de Nimda (T-094).
 * Las pinta la escena al crearse, solo en un brote con puertas (`DoorStage`); la galeria `/proposals/bichos.html`, todas.
 */
import type * as Phaser from 'phaser';
import { DOOR_DESIGN, DOOR_HINGE, DOOR_SIZE, paintDoorFrame, paintDoorInside, paintDoorLeaf, paintDoorMark, paintDoorPlank, paintDoorSpill, type DoorDesign } from './doorArt';
import { paintArt } from './textures';

export const DOOR_TEX = {
  inside: (design: DoorDesign) => `door-${design}-inside`,
  leaf: (design: DoorDesign) => `door-${design}-leaf`,
  frame: (design: DoorDesign) => `door-${design}-frame`,
  mark: 'door-mark',
  spill: 'door-spill',
  plank: 'door-plank',
} as const;

/** Llamar despues de `registerTextures`, que fija la resolucion. */
export function registerDoorTextures(scene: Phaser.Scene, designs: readonly DoorDesign[] = [DOOR_DESIGN]): void {
  const { stand, flat, plank } = DOOR_SIZE;
  for (const design of designs) {
    const { width, height } = DOOR_HINGE[design].standing ? stand : flat;
    paintArt(scene, DOOR_TEX.inside(design), width, height, (ctx) => paintDoorInside(ctx, design));
    paintArt(scene, DOOR_TEX.leaf(design), width, height, (ctx) => paintDoorLeaf(ctx, design));
    paintArt(scene, DOOR_TEX.frame(design), width, height, (ctx) => paintDoorFrame(ctx, design));
  }
  paintArt(scene, DOOR_TEX.mark, flat.width, flat.height, paintDoorMark);
  paintArt(scene, DOOR_TEX.spill, flat.width, flat.height, paintDoorSpill);
  paintArt(scene, DOOR_TEX.plank, plank.width, plank.height, paintDoorPlank);
}
