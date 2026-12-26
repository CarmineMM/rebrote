/**
 * Las texturas del Tirachinas (T-111): sus fotogramas con cada elemento, sus hojas sueltas, la vaina y sus cascos. Las pide `GadgetStage` al
 * crear la escena si la partida lo lleva, con las mejoras de la partida (T-113), y su foto en la mesa (`researchPortrait.ts`); lo ya pintado
 * no se repite.
 */
import type * as Phaser from 'phaser';
import type { ElementType } from '../core/plants';
import { DRAWN_FRAME, HUSK_SIZE, PLAIN_SLINGSHOT, POD_SIZE, SLINGSHOT_DESIGN, SLINGSHOT_FRAMES, SLINGSHOT_SIZE, SWAY_LEAF, paintHusk, paintPod, paintSlingshot, paintSwayLeaf, type PodVariant, type SlingshotLook } from './slingshotArt';
import { paintArt } from './textures';

const ELEMENTS: readonly (ElementType | null)[] = [null, 'fire', 'ice', 'shield'];
const PODS: readonly PodVariant[] = ['normal', 'fire', 'ice'];

/** El Tirachinas en el fotograma `frame` de `SLINGSHOT_FRAMES`, con `element` infundido o sin nada, y con las mejoras `look` (T-113). */
export const slingshotTexture = (frame: number, element: ElementType | null, look: SlingshotLook = PLAIN_SLINGSHOT): string =>
  `slingshot-${SLINGSHOT_DESIGN}-${frame}-${element ?? 'plain'}-f${look.fork}v${look.vine}`;
export const swayLeafTexture = (element: ElementType | null): string => `slingshot-leaf-${element ?? 'plain'}`;
export const podTexture = (variant: PodVariant): string => `pod-${variant}`;
export const huskTexture = (variant: PodVariant): string => `pod-husk-${variant}`;

function paintFrame(scene: Phaser.Scene, frame: number, element: ElementType | null, look: SlingshotLook): void {
  paintArt(scene, slingshotTexture(frame, element, look), SLINGSHOT_SIZE.width, SLINGSHOT_SIZE.height, (ctx) => paintSlingshot(ctx, SLINGSHOT_DESIGN, SLINGSHOT_FRAMES[frame], element, look));
}

/** Solo el que sale en las fotos, estirado y sin infundir: para la mesa, que no lo lanza. */
export function registerSlingshotPhoto(scene: Phaser.Scene, look: SlingshotLook): void {
  paintFrame(scene, DRAWN_FRAME, null, look);
}

/** Todo lo de una partida, con las mejoras que lleva (no cambian en ella). */
export function registerSlingshotTextures(scene: Phaser.Scene, look: SlingshotLook = PLAIN_SLINGSHOT): void {
  for (const element of ELEMENTS) {
    SLINGSHOT_FRAMES.forEach((_, frame) => paintFrame(scene, frame, element, look));
    paintArt(scene, swayLeafTexture(element), SWAY_LEAF.width, SWAY_LEAF.height, (ctx) => paintSwayLeaf(ctx, element));
  }
  for (const variant of PODS) {
    paintArt(scene, podTexture(variant), POD_SIZE.width, POD_SIZE.height, (ctx) => paintPod(ctx, variant));
    paintArt(scene, huskTexture(variant), HUSK_SIZE.width, HUSK_SIZE.height, (ctx) => paintHusk(ctx, variant));
  }
}
