/**
 * Texturas de Nimda, el de las Mil Puertas (T-094): las piezas del jefe (`nimdaArt.ts`). Las pinta `registerTextures` (`textures.ts`)
 * con la propuesta del juego (`NIMDA_DESIGN`); la galeria `/proposals/jefes.html`, todas.
 */
import type * as Phaser from 'phaser';
import {
  NIMDA_DESIGN,
  NIMDA_MOODS,
  NIMDA_RIGS,
  NIMDA_SIZE,
  paintNimdaHead,
  paintNimdaKeys,
  paintNimdaLeg,
  paintNimdaTorso,
  type NimdaDesign,
  type NimdaMood,
  type NimdaStance,
} from './nimdaArt';
import { paintArt } from './textures';

export const NIMDA_TEX = {
  torso: (design: NimdaDesign, torso: NimdaStance['torso']) => `nimda-${design}-${torso}`,
  head: (design: NimdaDesign, mood: NimdaMood) => `nimda-${design}-head-${mood}`,
  leg: (design: NimdaDesign) => `nimda-${design}-leg`,
  keys: 'nimda-keys',
} as const;

/** Pinta a Nimda en las propuestas `designs`. Llamar despues de `registerTextures`, que fija la resolucion. */
export function registerNimdaTextures(scene: Phaser.Scene, designs: readonly NimdaDesign[] = [NIMDA_DESIGN]): void {
  const { head, leg, keys } = NIMDA_SIZE;
  for (const design of designs) {
    for (const torso of ['neck', 'body'] as const) {
      paintArt(scene, NIMDA_TEX.torso(design, torso), NIMDA_SIZE[torso].width, NIMDA_SIZE[torso].height, (ctx) => paintNimdaTorso(ctx, design, torso));
    }
    for (const mood of NIMDA_MOODS) paintArt(scene, NIMDA_TEX.head(design, mood), head.width, head.height, (ctx) => paintNimdaHead(ctx, design, mood));
    if (NIMDA_RIGS[design].afoot.legs.length > 0) paintArt(scene, NIMDA_TEX.leg(design), leg.width, leg.height, (ctx) => paintNimdaLeg(ctx, design));
    if (NIMDA_RIGS[design].afoot.keys) paintArt(scene, NIMDA_TEX.keys, keys.width, keys.height, paintNimdaKeys);
  }
}
