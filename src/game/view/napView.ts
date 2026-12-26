/**
 * Lo que duerme Blaster, en pantalla (T-110): `NapView`, la burbuja que flota sobre lo dormido, con un anillo que se vacia con lo que le
 * queda. Sin destellos ni parpadeos y, con "reducir movimiento", quieta. El ojo cerrado y la cabeza caida son de `PlantView`, y la cuerda
 * floja, de `CrossbowView` (`setAsleep`). No decide nada: lo dormido sale del estado (`core/nap.ts`).
 */
import * as Phaser from 'phaser';
import { BLASTER } from '../config/balance';
import type { Cell } from '../core/board';
import { reducedMotion } from '../reducedMotion';
import type { Effects } from './effects';
import { entityDepth } from './layout';
import { NAP_COLORS, NAP_SIZE, NAP_TEX, paintNapBubble, paintNapLid } from './napArt';
import { plantPlacement } from './plantView';
import type { ShooterVariant } from './shooters/design';
import { artInv, paintArt } from './textures';

/** Medidas en anchos de casilla. */
const NAP_LOOK = {
  /** Donde flota, respecto a los pies: junto a su canon, que es lo que no dispara. Mas arriba, tapa la cara de la planta del carril de encima y parece suya. */
  x: 0.4,
  up: 0.68,
  size: 0.36,
  ring: { radius: 0.155, thickness: 0.045, steps: 50, color: 0xfff3c4 },
  float: { ms: 640, y: 0.025 },
  inMs: 360,
  outMs: 220,
} as const;

const VARIANTS: readonly ShooterVariant[] = ['normal', 'fire', 'ice', 'shield'];

/** Las pinta la escena solo en los brotes en los que algo puede dormirse. */
export function registerNapTextures(scene: Phaser.Scene): void {
  const { lid, bubble } = NAP_SIZE;
  for (const variant of VARIANTS) paintArt(scene, NAP_TEX.lid(variant), lid.width, lid.height, (ctx) => paintNapLid(ctx, variant));
  paintArt(scene, NAP_TEX.bubble, bubble.width, bubble.height, paintNapBubble);
}

export class NapView {
  private readonly holder: Phaser.GameObjects.Container;
  private readonly ring: Phaser.GameObjects.Graphics;
  private readonly cellWidth: number;
  private readonly y: number;
  private readonly still = reducedMotion();
  private step = -1;
  private gone = false;

  /** Con `animate`, la burbuja se hincha al dormirse; sin el (al cargar la partida), sale ya puesta. */
  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    cell: Cell,
    animate: boolean,
  ) {
    const { screen, cellWidth } = plantPlacement(cell);
    this.cellWidth = cellWidth;
    this.y = screen.y - cellWidth * NAP_LOOK.up;
    const { bubble } = NAP_SIZE;
    const image = scene.add
      .image(0, 0, NAP_TEX.bubble)
      .setOrigin(bubble.cx / bubble.width, bubble.cy / bubble.height)
      .setScale(((cellWidth * NAP_LOOK.size) / (bubble.r * 2)) * artInv() * 0.72);
    this.ring = scene.add.graphics();
    this.holder = scene.add.container(screen.x + cellWidth * NAP_LOOK.x, this.y, [image, this.ring]).setDepth(entityDepth(screen.y) + 0.8);
    if (animate) {
      this.holder.setScale(0);
      scene.tweens.add({ targets: this.holder, scale: 1, delay: 140, duration: NAP_LOOK.inMs, ease: 'Back.Out' });
    }
  }

  /** En cada fotograma: flota y el anillo baja a lo que le queda (ms). Solo se vuelve a pintar cuando se nota. */
  sync(leftMs: number): void {
    if (this.gone) return;
    const { ring, float } = NAP_LOOK;
    if (!this.still) this.holder.setY(this.y + Math.sin(this.scene.time.now / float.ms) * float.y * this.cellWidth);
    const step = Math.ceil((leftMs / BLASTER.napMs) * ring.steps);
    if (step === this.step) return;
    this.step = step;
    const w = this.cellWidth;
    const arc = (from: number, to: number) => {
      const points = Array.from({ length: Math.max(2, to - from + 1) }, (_, i) => {
        const angle = -Math.PI / 2 - ((from + i) / ring.steps) * Math.PI * 2;
        return new Phaser.Math.Vector2(Math.cos(angle) * ring.radius * w, Math.sin(angle) * ring.radius * w);
      });
      this.ring.strokePoints(points, false, false);
    };
    this.ring.clear().lineStyle((ring.thickness + 0.035) * w, Phaser.Display.Color.HexStringToColor(NAP_COLORS.edge).color, 1);
    arc(0, ring.steps);
    if (step <= 0) return;
    this.ring.lineStyle(ring.thickness * w, ring.color, 1);
    arc(0, step);
  }

  /** Se desperto, o ya no esta: la burbuja se rompe. */
  leave(): void {
    if (this.gone) return;
    this.gone = true;
    this.scene.tweens.killTweensOf(this.holder);
    this.fx.sparkles(this.holder.x, this.holder.y, 5);
    this.scene.tweens.add({ targets: this.holder, scale: 1.35, alpha: 0, duration: NAP_LOOK.outMs, ease: 'Quad.Out', onComplete: () => this.holder.destroy() });
  }
}
