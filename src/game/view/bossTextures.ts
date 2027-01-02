/**
 * Registra las texturas de los ultimos jefes (T-089): Melissa, Chernobyl, Code Red, Nimda, Sasser, Blaster y Slammer, cada uno con la propuesta del juego. Lo llama
 * `registerTextures` (`textures.ts`); separado para que aquel no pase de 800 lineas.
 */
import type * as Phaser from 'phaser';
import { registerBlasterTextures } from './blasterTextures';
import { registerChernobylTextures } from './chernobylTextures';
import { registerCodeRedTextures } from './codeRedTextures';
import { registerNimdaTextures } from './nimdaTextures';
import { registerSasserTextures } from './sasserTextures';
import { registerSlammerTextures } from './slammer/textures';
import { registerMelissaTextures } from './sleeperTextures';

export function registerBossTextures(scene: Phaser.Scene): void {
  registerMelissaTextures(scene);
  registerChernobylTextures(scene);
  registerCodeRedTextures(scene);
  registerNimdaTextures(scene);
  registerSasserTextures(scene);
  registerBlasterTextures(scene);
  registerSlammerTextures(scene);
}
