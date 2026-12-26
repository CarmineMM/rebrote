/**
 * Una azotea de las de Blaster, en pantalla (T-110): `RoofView`, el trozo de tejado de un carril, con sus capas (`roofArt.ts`), y donde va
 * (`roofFoot`, `ROOF_LOOK`). Blaster se pinta entre ellas: `figureDepth` y `coilDepth` dicen a que altura. No decide nada.
 */
import type * as Phaser from 'phaser';
import { BLASTER_DESIGN, type BlasterDesign } from './blasterArt';
import { BLASTER_TEX } from './blasterTextures';
import type { Effects } from './effects';
import { entityDepth, perspective } from './layout';
import { ROOF_PARTS, ROOF_SIZE, type RoofPart } from './roofArt';
import { TEX, artInv } from './textures';

export const ROOF_LOOK = {
  unitsPerCell: 160,
  /** Donde apoya: pasado el cesped, detras del agujero del carril, para que las tropas salgan por delante. */
  x: 10.05,
  footY: 0.34,
  size: 0.92,
  riseMs: 520,
} as const;

/** Cuanto se separa cada capa de la profundidad de Blaster. */
const LAYER: Record<RoofPart, number> = { back: -0.2, front: 0.2, base: 0.4 };

export interface RoofFoot {
  readonly x: number;
  readonly y: number;
  readonly cellWidth: number;
  /** De pixeles de diseno a pantalla. */
  readonly scale: number;
  /** La profundidad de Blaster en esa azotea, y la de su vuelta a la chimenea. */
  readonly figureDepth: number;
  readonly coilDepth: number;
}

/** Los pies de la azotea del carril `lane`. La galeria la pone en otro sitio (`x`, `footY`). */
export function roofFoot(lane: number, x: number = ROOF_LOOK.x, footY: number = ROOF_LOOK.footY): RoofFoot {
  const foot = { x, y: lane + footY };
  const at = perspective.toScreen(foot);
  const cellWidth = perspective.cellWidthAt(foot);
  const depth = entityDepth(at.y);
  return { x: at.x, y: at.y, cellWidth, scale: (cellWidth / ROOF_LOOK.unitsPerCell) * ROOF_LOOK.size, figureDepth: depth, coilDepth: depth + 0.3 };
}

export class RoofView {
  private readonly parts: Phaser.GameObjects.Image[];
  private readonly shadow: Phaser.GameObjects.Image;

  /** Con `animate`, sube del suelo con un rebote. */
  constructor(
    private readonly scene: Phaser.Scene,
    fx: Effects,
    foot: RoofFoot,
    animate: boolean,
    design: BlasterDesign = BLASTER_DESIGN,
    delay = 0,
  ) {
    const scale = foot.scale * artInv();
    this.shadow = scene.add
      .image(foot.x, foot.y, TEX.shadow)
      .setDisplaySize(foot.cellWidth * 1.35, foot.cellWidth * 0.3)
      .setDepth(foot.figureDepth - 0.4);
    this.parts = ROOF_PARTS[design].map((part) =>
      scene.add
        .image(foot.x, foot.y, BLASTER_TEX.roof(design, part))
        .setOrigin(ROOF_SIZE.cx / ROOF_SIZE.width, ROOF_SIZE.cy / ROOF_SIZE.height)
        .setScale(scale)
        .setDepth(foot.figureDepth + LAYER[part]),
    );
    if (!animate) return;
    for (const part of this.parts) part.setScale(scale, 0);
    this.shadow.setAlpha(0);
    scene.tweens.add({ targets: this.parts, scaleY: scale, delay, duration: ROOF_LOOK.riseMs, ease: 'Back.Out', onStart: () => fx.dirt(foot.x, foot.y, 8) });
    scene.tweens.add({ targets: this.shadow, alpha: 1, delay, duration: ROOF_LOOK.riseMs });
  }

  destroy(): void {
    this.scene.tweens.killTweensOf([...this.parts, this.shadow]);
    for (const part of [...this.parts, this.shadow]) part.destroy();
  }
}
