/**
 * Las texturas de la traca de Ada (T-120): las piezas de cada propuesta, lo que comparten (chispa de la mecha, reventon, chispa que cae y confeti) y
 * la traca entera, para apuntar. Las pide `DeviceStage` al crear la escena; lo ya pintado no se repite.
 */
import type * as Phaser from 'phaser';
import { paintArt } from '../textures';
import {
  FIRECRACKER_DESIGN,
  KNOT_SIZE,
  LANTERN_SIZE,
  LINKS,
  LINK_SIZE,
  STICK_SIZE,
  WHEEL_ART,
  WHOLE_SIZE,
  paintKnot,
  paintLantern,
  paintLink,
  paintPinwheel,
  paintStick,
  paintWhole,
  type FirecrackerDesign,
} from './designs';
import { CONFETTI_SIZE, POP_SIZE, SPARK_SIZE, paintConfetti, paintFuseSpark, paintPop, paintSpark } from './kit';

export const FIRECRACKER_TEX = {
  link: (order: number): string => `firecracker-link-${order}`,
  knot: 'firecracker-knot',
  wheel: 'firecracker-wheel',
  stick: 'firecracker-stick',
  lantern: 'firecracker-lantern',
  fuse: 'firecracker-fuse',
  pop: 'firecracker-pop',
  spark: 'firecracker-spark',
  confetti: 'firecracker-confetti',
  whole: (design: FirecrackerDesign = FIRECRACKER_DESIGN): string => `firecracker-whole-${design}`,
} as const;

export const FUSE_SIZE = { width: 40, height: 40 } as const;

export function registerFirecrackerTextures(scene: Phaser.Scene, designs: readonly FirecrackerDesign[] = [FIRECRACKER_DESIGN]): void {
  for (const design of designs) {
    paintArt(scene, FIRECRACKER_TEX.whole(design), WHOLE_SIZE.width, WHOLE_SIZE.height, (ctx) => paintWhole(ctx, design));
    if (design === 'string') {
      for (let i = 0; i < LINKS; i++) paintArt(scene, FIRECRACKER_TEX.link(i), LINK_SIZE.width, LINK_SIZE.height, (ctx) => paintLink(ctx, i));
      paintArt(scene, FIRECRACKER_TEX.knot, KNOT_SIZE.width, KNOT_SIZE.height, paintKnot);
    } else if (design === 'pinwheel') {
      paintArt(scene, FIRECRACKER_TEX.wheel, WHEEL_ART.width, WHEEL_ART.height, paintPinwheel);
      paintArt(scene, FIRECRACKER_TEX.stick, STICK_SIZE.width, STICK_SIZE.height, paintStick);
    } else {
      paintArt(scene, FIRECRACKER_TEX.lantern, LANTERN_SIZE.width, LANTERN_SIZE.height, paintLantern);
    }
  }
  paintArt(scene, FIRECRACKER_TEX.fuse, FUSE_SIZE.width, FUSE_SIZE.height, (ctx) => paintFuseSpark(ctx, { x: 20, y: 20 }, 17));
  paintArt(scene, FIRECRACKER_TEX.pop, POP_SIZE.width, POP_SIZE.height, paintPop);
  paintArt(scene, FIRECRACKER_TEX.spark, SPARK_SIZE.width, SPARK_SIZE.height, paintSpark);
  paintArt(scene, FIRECRACKER_TEX.confetti, CONFETTI_SIZE.width, CONFETTI_SIZE.height, paintConfetti);
}
