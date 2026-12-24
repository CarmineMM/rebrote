/**
 * Texturas de Sasser (T-101): las piezas del jefe (`sasserArt.ts`). Las pinta `registerTextures` (por `bossTextures.ts`) con la
 * propuesta del juego (`SASSER_DESIGN`); la galeria `/proposals/jefes.html`, las tres.
 */
import type * as Phaser from 'phaser';
import {
  SASSER_DESIGN,
  SASSER_MOODS,
  SASSER_SIZE,
  paintDizzyStar,
  paintPlug,
  paintSasserHead,
  paintSasserLight,
  paintSasserRing,
  paintStreetlight,
  type SasserDesign,
  type SasserMood,
} from './sasserArt';
import { SASSER_RIGS } from './sasserRig';
import { paintArt } from './textures';

export const SASSER_TEX = {
  ring: (design: SasserDesign) => `sasser-${design}-ring`,
  head: (design: SasserDesign, mood: SasserMood) => `sasser-${design}-head-${mood}`,
  light: (design: SasserDesign, lit: boolean) => `sasser-${design}-light-${lit ? 'on' : 'off'}`,
  pack: 'sasser-streetlight-pack',
  plug: 'sasser-cable-plug',
  star: 'sasser-star',
} as const;

/** Pinta a Sasser en las propuestas `designs`. Llamar despues de `registerTextures`, que fija la resolucion. */
export function registerSasserTextures(scene: Phaser.Scene, designs: readonly SasserDesign[] = [SASSER_DESIGN]): void {
  const { ring, head, light, pack, plug, star } = SASSER_SIZE;
  for (const design of designs) {
    paintArt(scene, SASSER_TEX.ring(design), ring.width, ring.height, (ctx) => paintSasserRing(ctx, design));
    for (const mood of SASSER_MOODS) paintArt(scene, SASSER_TEX.head(design, mood), head.width, head.height, (ctx) => paintSasserHead(ctx, design, mood));
    for (const lit of [true, false]) paintArt(scene, SASSER_TEX.light(design, lit), light.width, light.height, (ctx) => paintSasserLight(ctx, design, lit));
    if (SASSER_RIGS[design].pack) paintArt(scene, SASSER_TEX.pack, pack.width, pack.height, paintStreetlight);
    if (SASSER_RIGS[design].plug) paintArt(scene, SASSER_TEX.plug, plug.width, plug.height, paintPlug);
  }
  paintArt(scene, SASSER_TEX.star, star, star, (ctx) => paintDizzyStar(ctx, star));
}
