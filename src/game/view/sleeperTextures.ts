/**
 * Texturas de los jefes que esperan en el tablero (T-056 y T-065): Michelangelo, la estatua (`michelangeloArt.ts`), y Melissa, la
 * Mensajera (`melissaArt.ts`). `registerTextures` (`textures.ts`) pinta la propuesta que usa el juego de cada uno; la galeria
 * `/proposals/jefes.html`, todas. Separadas de `textures.ts` en T-065 para que no pase de 800 lineas.
 */
import type * as Phaser from 'phaser';
import {
  STATUE_DESIGN,
  STATUE_MOODS,
  STATUE_SIZE,
  paintStatue,
  paintStatueChip,
  paintStatueCracks,
  paintStatueMark,
  type StatueDesign,
  type StatueMood,
} from './michelangeloArt';
import {
  MELISSA_DESIGN,
  MELISSA_MOODS,
  MELISSA_SIZE,
  paintMelissa,
  paintMelissaLetter,
  paintMelissaMark,
  paintMelissaNote,
  paintMelissaWing,
  type MelissaDesign,
  type MelissaMood,
} from './melissaArt';
import { paintMelissaShield } from './melissaShieldArt';
import { paintArt } from './textures';

/**
 * Texturas de Michelangelo, la estatua (T-056, `michelangeloArt.ts`) en la propuesta `design`: la figura con cada cara, el
 * brillo de sus grietas, la esquirla de marmol y la marca de la casilla a la que saltara.
 */
export const STATUE_TEX = {
  figure: (design: StatueDesign, mood: StatueMood) => `statue-${design}-${mood}`,
  cracks: (design: StatueDesign) => `statue-${design}-cracks`,
  chip: 'statue-chip',
  mark: 'statue-mark',
} as const;

/**
 * Pinta a Michelangelo (T-056) en las propuestas `designs`: `registerTextures` pinta la del juego (`STATUE_DESIGN`); la galeria
 * `/proposals/jefes.html`, todas. Llamar despues de `registerTextures`.
 */
export function registerStatueTextures(scene: Phaser.Scene, designs: readonly StatueDesign[] = [STATUE_DESIGN]): void {
  const { figure, chip, mark } = STATUE_SIZE;
  for (const design of designs) {
    for (const mood of STATUE_MOODS) paintArt(scene, STATUE_TEX.figure(design, mood), figure.width, figure.height, (ctx) => paintStatue(ctx, design, mood));
    paintArt(scene, STATUE_TEX.cracks(design), figure.width, figure.height, (ctx) => paintStatueCracks(ctx, design));
  }
  paintArt(scene, STATUE_TEX.chip, chip.width, chip.height, paintStatueChip);
  paintArt(scene, STATUE_TEX.mark, mark.width, mark.height, paintStatueMark);
}

/**
 * Texturas de Melissa (T-065, `melissaArt.ts`) en la propuesta `design`: la abeja con cada cara y su escudo; y, comunes, el
 * ala, la carta y la nota que vuelan y su sombra en la casilla a la que volara.
 */
export const MELISSA_TEX = {
  figure: (design: MelissaDesign, mood: MelissaMood) => `melissa-${design}-${mood}`,
  shield: (design: MelissaDesign) => `melissa-${design}-shield`,
  wing: 'melissa-wing',
  letter: 'melissa-letter',
  note: 'melissa-note',
  mark: 'melissa-mark',
} as const;

/** Pinta a Melissa (T-065) en las propuestas `designs`: el juego, la suya (`MELISSA_DESIGN`); la galeria, todas. */
export function registerMelissaTextures(scene: Phaser.Scene, designs: readonly MelissaDesign[] = [MELISSA_DESIGN]): void {
  const { figure, shield, wing, letter, note, mark } = MELISSA_SIZE;
  for (const design of designs) {
    for (const mood of MELISSA_MOODS) paintArt(scene, MELISSA_TEX.figure(design, mood), figure.width, figure.height, (ctx) => paintMelissa(ctx, design, mood));
    paintArt(scene, MELISSA_TEX.shield(design), shield.width, shield.height, (ctx) => paintMelissaShield(ctx, design));
  }
  paintArt(scene, MELISSA_TEX.wing, wing.width, wing.height, paintMelissaWing);
  paintArt(scene, MELISSA_TEX.letter, letter.width, letter.height, paintMelissaLetter);
  paintArt(scene, MELISSA_TEX.note, note.width, note.height, paintMelissaNote);
  paintArt(scene, MELISSA_TEX.mark, mark.width, mark.height, paintMelissaMark);
}
