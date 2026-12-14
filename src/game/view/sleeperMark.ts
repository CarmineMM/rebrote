/**
 * La casilla marcada de un jefe que espera en el tablero (T-056 y T-065): a la que saltara Michelangelo (MI-06, el suelo agrietado)
 * o a la que volara Melissa (ML-03 y ML-10, su sombra). Sale al marcarse y late hasta que se posa; encima, una silueta
 * transparente del jefe que sube y baja: asi se lee de un vistazo tambien a 568 x 320. Va en el suelo, por debajo de las plantas y
 * los enemigos. Lo propio de cada uno, en su `MarkLook`.
 */
import * as Phaser from 'phaser';
import type { Cell } from '../core/board';
import type { Effects } from './effects';
import { DEPTH, entityDepth, perspective } from './layout';
import { artInv } from './textures';

/** Como se ve la marca de un jefe. */
export interface MarkLook {
  /** Textura del suelo marcado y su medida de diseno. */
  readonly mark: string;
  readonly markSize: { readonly width: number; readonly height: number };
  /** La silueta que flota encima: textura, su origen (los pies, de 0 a 1) y su escala por casilla de ancho. */
  readonly ghost: string;
  readonly ghostOrigin: { readonly x: number; readonly y: number };
  readonly ghostPerCell: number;
  /** Donde apoya dentro de su carril (como `footY` de su vista) y lo alto que flota la silueta (casillas). */
  readonly footY: number;
  readonly ghostLift: number;
  /** El color de la silueta y lo que se ve como mucho (0 a 1). */
  readonly ghostTint: number;
  readonly ghostAlpha: number;
}

interface Pulse {
  v: number;
}

export class SleeperMark {
  private readonly ground: Phaser.GameObjects.Image;
  private readonly ghost: Phaser.GameObjects.Image;
  private readonly beat: Pulse = { v: 0 };
  private cell: Cell | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    private readonly look: MarkLook,
  ) {
    this.ground = scene.add.image(0, 0, look.mark).setDepth(DEPTH.groundFx + 1).setVisible(false);
    this.ghost = scene.add
      .image(0, 0, look.ghost)
      .setOrigin(look.ghostOrigin.x, look.ghostOrigin.y)
      .setTintMode(Phaser.TintModes.FILL)
      .setTint(look.ghostTint)
      .setVisible(false);
    scene.tweens.add({ targets: this.beat, v: 1, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

  /** Lo que marca ahora (la casilla, o null si no hay). Con `animate`, aparece con un golpe de tierra. */
  sync(cell: Cell | null, animate = true): void {
    const same = cell && this.cell && cell.lane === this.cell.lane && cell.col === this.cell.col;
    if (!same) {
      if (this.cell) this.hide();
      if (cell) this.show(cell, animate);
    }
    if (!this.cell) return;
    const { look } = this;
    const foot = { x: this.cell.col + 0.5, y: this.cell.lane + look.footY };
    const at = perspective.toScreen(foot);
    const width = perspective.cellWidthAt(foot);
    const grow = this.ground.getData('grow') ?? 1;
    const ground = perspective.toScreen({ x: this.cell.col + 0.5, y: this.cell.lane + 0.55 });
    this.ground
      .setPosition(ground.x, ground.y)
      .setDisplaySize(width * 0.98 * grow, ((width * 0.98 * look.markSize.height) / look.markSize.width) * 0.72 * grow)
      .setAlpha(0.85 + 0.15 * this.beat.v);
    this.ghost
      .setPosition(at.x, at.y - width * (look.ghostLift + 0.08 * this.beat.v))
      .setScale(width * look.ghostPerCell * artInv() * grow)
      .setAlpha((look.ghostAlpha * 0.62 + look.ghostAlpha * 0.38 * this.beat.v) * grow)
      .setDepth(entityDepth(at.y) + 30);
  }

  private show(cell: Cell, animate: boolean): void {
    this.cell = cell;
    this.ground.setVisible(true).setData('grow', animate ? 0 : 1);
    this.ghost.setVisible(true);
    if (!animate) return;
    const grow = { v: 0 };
    this.scene.tweens.add({ targets: grow, v: 1, duration: 420, ease: 'Back.Out', onUpdate: () => this.ground.setData('grow', grow.v) });
    const at = perspective.toScreen({ x: cell.col + 0.5, y: cell.lane + 0.55 });
    this.fx.dirt(at.x, at.y, 6);
  }

  private hide(): void {
    this.cell = null;
    this.ground.setVisible(false);
    this.ghost.setVisible(false);
  }

  destroy(): void {
    this.scene.tweens.killTweensOf(this.beat);
    this.ground.destroy();
    this.ghost.destroy();
  }
}
