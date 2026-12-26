/**
 * Texturas de Blaster, el Francotirador (T-110): sus piezas (`blasterArt.ts`) y su trozo de azotea (`roofArt.ts`). Las pinta
 * `registerTextures` (`textures.ts`) con la propuesta del juego (`BLASTER_DESIGN`); la galeria `/proposals/jefes.html`, todas.
 */
import type * as Phaser from 'phaser';
import {
  BLASTER_DESIGN,
  BLASTER_MOODS,
  BLASTER_RIGS,
  BLASTER_SIZE,
  hasBlasterBody,
  paintBlasterBody,
  paintBlasterCoil,
  paintBlasterGun,
  paintBlasterHead,
  paintBlasterScarf,
  type BlasterDesign,
  type BlasterMood,
} from './blasterArt';
import { ROOF_PARTS, ROOF_SIZE, paintRoof, type RoofPart } from './roofArt';
import { paintArt } from './textures';

export const BLASTER_TEX = {
  body: (design: BlasterDesign) => `blaster-${design}-body`,
  head: (design: BlasterDesign, mood: BlasterMood) => `blaster-${design}-head-${mood}`,
  gun: (design: BlasterDesign) => `blaster-${design}-gun`,
  roof: (design: BlasterDesign, part: RoofPart) => `blaster-${design}-roof-${part}`,
  coil: 'blaster-coil',
  scarf: 'blaster-scarf',
} as const;

/** Pinta a Blaster y su azotea en las propuestas `designs`. Llamar despues de `registerTextures`, que fija la resolucion. */
export function registerBlasterTextures(scene: Phaser.Scene, designs: readonly BlasterDesign[] = [BLASTER_DESIGN]): void {
  const { body, head, gun, coil, scarf } = BLASTER_SIZE;
  for (const design of designs) {
    const rig = BLASTER_RIGS[design];
    if (hasBlasterBody(design)) paintArt(scene, BLASTER_TEX.body(design), body.width, body.height, (ctx) => paintBlasterBody(ctx, design));
    for (const mood of BLASTER_MOODS) paintArt(scene, BLASTER_TEX.head(design, mood), head.width, head.height, (ctx) => paintBlasterHead(ctx, design, mood));
    paintArt(scene, BLASTER_TEX.gun(design), gun.width, gun.height, (ctx) => paintBlasterGun(ctx, design));
    for (const part of ROOF_PARTS[design]) paintArt(scene, BLASTER_TEX.roof(design, part), ROOF_SIZE.width, ROOF_SIZE.height, (ctx) => paintRoof(ctx, design, part));
    if (rig.coil) paintArt(scene, BLASTER_TEX.coil, coil.width, coil.height, paintBlasterCoil);
    if (rig.scarf) paintArt(scene, BLASTER_TEX.scarf, scarf.width, scarf.height, paintBlasterScarf);
  }
}
