/**
 * Lo que se ve alrededor de un picado de Slammer (T-123): sombra, raya, anillo del mareo, rebote y aplaston.
 *
 * Son la sombra de la casilla a la que va (`DiveMark`), la raya que deja en el aire (`DiveStreak`),
 * el anillo de lo que le queda en el suelo (`DizzyRing`), la estrella del rebote (`boing`) y la grieta del aplaston (`crack`).
 *
 * La sombra, la raya y el anillo salen del estado en cada fotograma. Nada parpadea ni destella: el aviso dura 0,7 s y se tiene que leer a la primera.
 */
import * as Phaser from 'phaser';
import type { Cell } from '../../core/board';
import { reducedMotion } from '../../reducedMotion';
import { DEPTH } from '../layout';
import { cellBox } from '../slagView';
import { SLAMMER_TEX } from './textures';

/** Medidas en casillas. */
const DIVE_FX = {
  /** La sombra: mas pequena que la de una carga (`PAYLOAD_LOOK.shadow`) y casi negra. */
  mark: { from: 0.46, to: 0.8, alphaFrom: 0.7, alphaTo: 1, flat: 0.92, copy: 0.74, outMs: 240 },
  streak: { height: 0.3, fadeMs: 240 },
  ring: { rx: 0.43, ry: 0.15, thickness: 0.05, steps: 50, color: 0xffe45c, edge: 0x2a1032 },
  boingMs: 460,
  crack: { flat: 0.56, holdMs: 900, outMs: 700 },
} as const;

/** La sombra, en el suelo, y su borde, por delante de lo sembrado: con el jardin lleno, la del suelo no se ve. */
export class DiveMark {
  private readonly images: readonly Phaser.GameObjects.Image[];
  private readonly box: ReturnType<typeof cellBox>;

  constructor(
    private readonly scene: Phaser.Scene,
    cell: Cell,
    /** La de una copia es mas pequena. */
    private readonly copy: boolean,
  ) {
    this.box = cellBox(cell);
    this.images = [
      scene.add.image(this.box.x, this.box.y, SLAMMER_TEX.shadow).setDepth(DEPTH.highlight + 1.2),
      scene.add.image(this.box.x, this.box.y, SLAMMER_TEX.edge).setDepth(DEPTH.pollen - 3),
    ];
  }

  /** `t`: lo que lleva del picado, de 0 a 1. */
  sync(t: number): void {
    const { from, to, alphaFrom, alphaTo, flat, copy } = DIVE_FX.mark;
    const grown = reducedMotion() ? 1 : Math.min(1, t * 1.6);
    const size = Phaser.Math.Linear(from, to, grown) * (this.copy ? copy : 1);
    for (const image of this.images) image.setDisplaySize(this.box.width * size, this.box.height * size * flat).setAlpha(Phaser.Math.Linear(alphaFrom, alphaTo, grown));
  }

  release(): void {
    this.scene.tweens.add({ targets: [...this.images], alpha: 0, duration: DIVE_FX.mark.outMs, onComplete: () => this.images.forEach((image) => image.destroy()) });
  }
}

export class DiveStreak {
  private readonly image: Phaser.GameObjects.Image;
  private fading = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly from: { readonly x: number; readonly y: number },
  ) {
    this.image = scene.add.image(from.x, from.y, SLAMMER_TEX.streak).setOrigin(1, 0.5).setVisible(false);
  }

  /** La punta, donde va el ahora. */
  sync(x: number, y: number, cellWidth: number): void {
    if (this.fading) return;
    const length = Phaser.Math.Distance.Between(this.from.x, this.from.y, x, y);
    this.image
      .setVisible(length > cellWidth * 0.15)
      .setPosition(x, y)
      .setDisplaySize(length, cellWidth * DIVE_FX.streak.height)
      .setRotation(Math.atan2(y - this.from.y, x - this.from.x))
      .setDepth(DEPTH.pollen - 2);
  }

  /** Llego: se queda un momento en el aire y se afina hasta irse. */
  fade(): void {
    if (this.fading) return;
    this.fading = true;
    this.scene.tweens.add({ targets: this.image, scaleY: this.image.scaleY * 0.2, alpha: 0, duration: DIVE_FX.streak.fadeMs, ease: 'Quad.In', onComplete: () => this.image.destroy() });
  }
}

/** El anillo del suelo que se vacia con lo que le queda mareado. Solo se vuelve a pintar cuando se nota. */
export class DizzyRing {
  private readonly graphics: Phaser.GameObjects.Graphics;
  private step = -1;
  private width = 0;

  constructor(scene: Phaser.Scene) {
    this.graphics = scene.add.graphics().setVisible(false);
  }

  /** `left`: lo que queda, de 1 a 0, o null si no esta mareado. */
  sync(left: number | null, foot: { readonly x: number; readonly y: number; readonly cellWidth: number }, depth: number): void {
    if (!this.graphics.active) return;
    this.graphics.setVisible(left !== null);
    if (left === null) {
      this.step = -1;
      return;
    }
    this.graphics.setPosition(foot.x, foot.y).setDepth(depth);
    const { rx, ry, thickness, steps, color, edge } = DIVE_FX.ring;
    const step = Math.ceil(left * steps);
    if (step === this.step && foot.cellWidth === this.width) return;
    [this.step, this.width] = [step, foot.cellWidth];
    const w = foot.cellWidth;
    const arc = (to: number) => {
      const points = Array.from({ length: to + 1 }, (_, i) => {
        const a = -Math.PI / 2 - (i / steps) * Math.PI * 2;
        return new Phaser.Math.Vector2(Math.cos(a) * rx * w, Math.sin(a) * ry * w);
      });
      this.graphics.strokePoints(points, false, false);
    };
    this.graphics.clear().lineStyle((thickness + 0.045) * w, edge, 0.85);
    arc(steps);
    if (step < 1) return;
    this.graphics.lineStyle(thickness * w, color, 1);
    arc(step);
  }

  destroy(): void {
    this.graphics.destroy();
  }
}

/** La estrella blanca del rebote: crece en alto, sobre el paraguas, y se va. */
export function boing(scene: Phaser.Scene, x: number, y: number, size: number, depth: number): void {
  const star = scene.add.image(x, y, SLAMMER_TEX.boing).setDepth(depth).setDisplaySize(size * 0.45, size * 0.45);
  scene.tweens.add({ targets: star, displayWidth: size, displayHeight: size, duration: DIVE_FX.boingMs * 0.45, ease: 'Back.Out' });
  scene.tweens.add({ targets: star, alpha: 0, delay: DIVE_FX.boingMs * 0.55, duration: DIVE_FX.boingMs * 0.45, onComplete: () => star.destroy() });
}

/** La grieta oscura del aplaston: se queda un momento en el suelo. */
export function crack(scene: Phaser.Scene, x: number, y: number, size: number, depth: number): void {
  const { flat, holdMs, outMs } = DIVE_FX.crack;
  const mark = scene.add.image(x, y, SLAMMER_TEX.crack).setDepth(depth).setDisplaySize(size * 0.6, size * 0.6 * flat);
  scene.tweens.add({ targets: mark, displayWidth: size, displayHeight: size * flat, duration: 120, ease: 'Quad.Out' });
  scene.tweens.add({ targets: mark, alpha: 0, delay: holdMs, duration: outMs, onComplete: () => mark.destroy() });
}
