/**
 * Tine durante la carga las texturas de las tropas que recluta un brote (`pretintOutbreak`, T-041 y T-060). Son las
 * mismas texturas que pinta `variantTexture` la primera vez que sale cada tropa, pero antes de que empiece el ataque, para
 * que no haya un tiron en mitad de la partida. Todas las que salen con variante en ese brote, no solo las de su guion: las
 * copias de un Copycat y lo que suelta un jefe tambien la llevan (`troopVariant`).
 */
import type * as Phaser from 'phaser';
import { ENEMIES } from '../config/balance';
import type { EnemyKind } from '../core/combat';
import type { OutbreakId } from '../core/outbreaks';
import { troopVariant } from '../core/variants';
import { brickPieceKeys } from './brickTextures';
import { bugPieceKeys, isBugKind } from './bugView';
import { variantTexture } from './textures';
import { KIND_LOOK, variantLook, type WormKind } from './wormView';

/** Tine ya todas las piezas de las tropas que salen con variante de color en `outbreak`. Lo ya tenido no se repite. */
export function pretintOutbreak(scene: Phaser.Scene, outbreak: OutbreakId): void {
  for (const kind of Object.keys(ENEMIES) as EnemyKind[]) {
    const variant = troopVariant(kind, outbreak);
    if (!variant) continue;
    if (isBugKind(kind)) {
      for (const key of bugPieceKeys(kind)) variantTexture(scene, key, variant);
    } else if (kind === 'brick') {
      for (const key of brickPieceKeys()) variantTexture(scene, key, variant);
    } else if (kind in KIND_LOOK) {
      variantLook(scene, KIND_LOOK[kind as WormKind], variant);
    }
  }
}
