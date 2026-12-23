/**
 * El color de las tropas con la marea de Code Red (T-089, CE-03): al bajar se les va el granate del brote (`troopTint.ts`) y se ven
 * como en el suyo; al subir les vuelve. `ebbTextures` cambia las texturas de las piezas de una vista. Se cambia la textura y no un
 * `setTint`, que es del quemado, el frenado y el oculto (regla 17), asi que se ve igual en grafico Bajo.
 */
import type * as Phaser from 'phaser';
import type { OutbreakId } from '../core/outbreaks';
import { variantTexture } from './textures';

/** El brote de la marea: el unico cuyas tropas pierden y recuperan su color. */
const TIDE_OUTBREAK: OutbreakId = 'codeRed';

/** El destello de espuma que tapa el cambio de color de una tropa: su color y lo que dura. */
export const TIDE_FLASH = { color: 0xfdeff0, ms: 130 } as const;

/** La textura de siempre de la que sale una tenida (`variantKey`), o ella misma si no lo esta. */
export function plainKey(key: string): string {
  return key.split('@')[0];
}

/** Les quita (`low`) o les devuelve a `parts` el color del brote de la marea. */
export function ebbTextures(parts: readonly Phaser.GameObjects.Image[], low: boolean): void {
  for (const part of parts) {
    const base = plainKey(part.texture.key);
    part.setTexture(low ? base : variantTexture(part.scene, base, TIDE_OUTBREAK));
  }
}
