/**
 * Las texturas del Tirachinas (T-111): sus fotogramas con cada elemento, sus hojas sueltas, la vaina y sus cascos. Las pide `GadgetStage` al
 * crear la escena si la partida lo lleva, y quien lo ensene fuera del tablero (la ficha, la carta); lo ya pintado no se repite.
 */
import type * as Phaser from 'phaser';
import type { ElementType } from '../core/plants';
import { HUSK_SIZE, POD_SIZE, SLINGSHOT_DESIGN, SLINGSHOT_FRAMES, SLINGSHOT_SIZE, SWAY_LEAF, paintHusk, paintPod, paintSlingshot, paintSwayLeaf, type PodVariant } from './slingshotArt';
import { paintArt } from './textures';

const ELEMENTS: readonly (ElementType | null)[] = [null, 'fire', 'ice', 'shield'];
const PODS: readonly PodVariant[] = ['normal', 'fire', 'ice'];

/** El Tirachinas en el fotograma `frame` de `SLINGSHOT_FRAMES`, con `element` infundido o sin nada. */
export const slingshotTexture = (frame: number, element: ElementType | null): string => `slingshot-${SLINGSHOT_DESIGN}-${frame}-${element ?? 'plain'}`;
export const swayLeafTexture = (element: ElementType | null): string => `slingshot-leaf-${element ?? 'plain'}`;
export const podTexture = (variant: PodVariant): string => `pod-${variant}`;
export const huskTexture = (variant: PodVariant): string => `pod-husk-${variant}`;

export function registerSlingshotTextures(scene: Phaser.Scene): void {
  for (const element of ELEMENTS) {
    SLINGSHOT_FRAMES.forEach((pose, frame) => {
      paintArt(scene, slingshotTexture(frame, element), SLINGSHOT_SIZE.width, SLINGSHOT_SIZE.height, (ctx) => paintSlingshot(ctx, SLINGSHOT_DESIGN, pose, element));
    });
    paintArt(scene, swayLeafTexture(element), SWAY_LEAF.width, SWAY_LEAF.height, (ctx) => paintSwayLeaf(ctx, element));
  }
  for (const variant of PODS) {
    paintArt(scene, podTexture(variant), POD_SIZE.width, POD_SIZE.height, (ctx) => paintPod(ctx, variant));
    paintArt(scene, huskTexture(variant), HUSK_SIZE.width, HUSK_SIZE.height, (ctx) => paintHusk(ctx, variant));
  }
}
