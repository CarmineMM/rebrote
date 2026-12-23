/**
 * Texturas de Code Red (T-089): las piezas del jefe (`codeRedArt.ts`) y la orilla de la marea (`tideArt.ts`). Las pinta
 * `registerTextures` (`textures.ts`) con la propuesta del juego (`CODE_RED_DESIGN`); la galeria `/proposals/jefes.html`, todas.
 */
import type * as Phaser from 'phaser';
import {
  CODE_RED_DESIGN,
  CODE_RED_MOODS,
  CODE_RED_RIGS,
  CODE_RED_SIZE,
  hasBack,
  paintBeam,
  paintCodeRedBack,
  paintCodeRedBody,
  paintCodeRedFront,
  paintCodeRedHead,
  paintSnore,
  type CodeRedDesign,
  type CodeRedMood,
} from './codeRedArt';
import { paintArt } from './textures';
import { TIDE_SIZE, paintShore } from './tideArt';

export const CODE_RED_TEX = {
  back: (design: CodeRedDesign) => `code-red-${design}-back`,
  body: (design: CodeRedDesign) => `code-red-${design}-body`,
  head: (design: CodeRedDesign, mood: CodeRedMood) => `code-red-${design}-head-${mood}`,
  front: 'code-red-front',
  beam: 'code-red-beam',
  snore: 'code-red-snore',
  shore: 'code-red-shore',
} as const;

/** Pinta a Code Red en las propuestas `designs` y la marea. Llamar despues de `registerTextures`, que fija la resolucion. */
export function registerCodeRedTextures(scene: Phaser.Scene, designs: readonly CodeRedDesign[] = [CODE_RED_DESIGN]): void {
  const { back, body, head, front, beam, snore } = CODE_RED_SIZE;
  for (const design of designs) {
    if (hasBack(design)) paintArt(scene, CODE_RED_TEX.back(design), back.width, back.height, (ctx) => paintCodeRedBack(ctx, design));
    paintArt(scene, CODE_RED_TEX.body(design), body.width, body.height, (ctx) => paintCodeRedBody(ctx, design));
    for (const mood of CODE_RED_MOODS) paintArt(scene, CODE_RED_TEX.head(design, mood), head.width, head.height, (ctx) => paintCodeRedHead(ctx, design, mood));
    if (CODE_RED_RIGS[design].beam) paintArt(scene, CODE_RED_TEX.beam, beam.width, beam.height, paintBeam);
  }
  paintArt(scene, CODE_RED_TEX.front, front.width, front.height, paintCodeRedFront);
  paintArt(scene, CODE_RED_TEX.snore, snore, snore, (ctx) => paintSnore(ctx, snore));
  const { shore } = TIDE_SIZE;
  paintArt(scene, CODE_RED_TEX.shore, shore.width, shore.height, paintShore);
}
