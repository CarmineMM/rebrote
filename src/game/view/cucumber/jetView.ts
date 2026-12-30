/**
 * El chorro de semillas de la antiaerea (T-118, `JetView`): una ristra que sale de su boca en arco, sigue a su blanco y revienta en jugo al dar.
 *
 * Sigue al del estado en `sync`; no decide nada: las reglas son de `core/antiair.ts`.
 */
import * as Phaser from 'phaser';
import { ANTIAIR } from '../../config/balance';
import type { Jet } from '../../core/antiair';
import type { Effects } from '../effects';
import { DEPTH } from '../layout';
import type { ScreenPoint } from '../perspective';
import { cucumberScale } from './antiairView';
import { SEED_SIZE } from './kit';
import { CUCUMBER_TEX } from './textures';

const JET_LOOK = {
  /** Semillas del chorro, lo que va cada una detras de la anterior (fraccion del vuelo) y lo que encoge. */
  seeds: 6,
  gap: 0.07,
  shrink: 0.08,
  size: 1.15,
  /** Lo que se levanta el arco, en anchos de casilla. */
  arc: 0.24,
  /** Al dar: el anillo, en anchos de casilla. */
  splash: 0.85,
} as const;

export class JetView {
  private readonly seeds: readonly Phaser.GameObjects.Image[];
  private to: ScreenPoint;

  /** Sale de `from`, en pantalla, hacia `to`. */
  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    jet: Jet,
    private readonly from: ScreenPoint,
    to: ScreenPoint,
    private readonly cellWidth: number,
  ) {
    this.to = to;
    this.seeds = Array.from({ length: JET_LOOK.seeds }, (_, i) =>
      scene.add
        .image(from.x, from.y, CUCUMBER_TEX.seed)
        .setOrigin(SEED_SIZE.cx / SEED_SIZE.width, SEED_SIZE.cy / SEED_SIZE.height)
        .setScale(cucumberScale(cellWidth) * (JET_LOOK.size - i * JET_LOOK.shrink))
        .setDepth(DEPTH.pollen - 1)
        .setVisible(false),
    );
    this.sync(jet, to);
  }

  /** `to`, donde esta ahora su blanco; null si ya no se ve: sigue hacia donde estaba. */
  sync(jet: Jet, to: ScreenPoint | null): void {
    if (to) this.to = to;
    const head = 1 - jet.ms / ANTIAIR.flightMs;
    this.seeds.forEach((seed, i) => {
      const t = head - i * JET_LOOK.gap;
      seed.setVisible(t > 0);
      if (t <= 0) return;
      const at = this.along(t);
      const next = this.along(t + 0.02);
      seed.setPosition(at.x, at.y).setRotation(Math.atan2(next.y - at.y, next.x - at.x));
    });
  }

  /** Da a su blanco: un estallido de jugo y semillas que rebotan. */
  hit(): void {
    const { x, y } = this.to;
    this.fx.juice(x, y, 12);
    this.fx.ring(x, y, this.cellWidth * JET_LOOK.splash, 0xe8ffb0, DEPTH.pollen - 0.5, 240, 0.85);
    this.seeds.forEach((seed, i) => {
      const side = i % 2 ? 1 : -1;
      seed.setVisible(true).setPosition(x, y);
      this.scene.tweens.add({ targets: seed, x: x + side * this.cellWidth * (0.2 + i * 0.07), angle: side * 300, duration: 360, ease: 'Quad.Out' });
      this.scene.tweens.add({ targets: seed, y: y + this.cellWidth * (0.25 + (i % 3) * 0.12), alpha: 0, duration: 360, ease: 'Quad.In', onComplete: () => seed.destroy() });
    });
  }

  /** Su blanco ya no esta: el chorro pierde fuerza y cae. */
  lost(): void {
    for (const seed of this.seeds) {
      this.scene.tweens.add({ targets: seed, y: seed.y + this.cellWidth * 0.4, alpha: 0, duration: 260, ease: 'Quad.In', onComplete: () => seed.destroy() });
    }
  }

  private along(t: number): ScreenPoint {
    const { from, to } = this;
    return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t - Math.sin(Math.min(1, t) * Math.PI) * JET_LOOK.arc * this.cellWidth };
  }
}
