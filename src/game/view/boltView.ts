/**
 * Virote de la ballesta en vuelo (T-064, `BoltView`): cruza su carril y deja un destello en cada enemigo que atraviesa.
 *
 * Sale de la boca de la ballesta con su sombrita, el destello de laton es mas grande en el primero y se apaga al gastarse o
 * al salir del tablero. Con la mejora del virote del Taller (T-073), con su punta.
 */
import * as Phaser from 'phaser';
import type { BoardPoint } from '../core/board';
import type { Bolt } from '../core/gadgets';
import { NO_UPGRADES, upgradeStep, type Upgrades } from '../core/workshop';
import { CROSSBOW_LOOK } from './crossbowView';
import type { Effects } from './effects';
import { entityDepth, perspective } from './layout';
import { PLANT_LOOK } from './plantView';
import { BOLT_SIZE, CROSSBOW_SIZE, PIERCE_FLASH_SIZE, TEX, artInv, boltTexture } from './textures';

const BOLT_LOOK = {
  /** Pixeles de diseno por casilla de las texturas de la ballesta y del virote. */
  unitsPerCell: CROSSBOW_SIZE.width / CROSSBOW_LOOK.width,
  /** Altura de vuelo y adelanto de la boca respecto a los pies de la ballesta, en anchos de casilla. */
  up: (CROSSBOW_SIZE.footY - CROSSBOW_SIZE.muzzleY) / (CROSSBOW_SIZE.width / CROSSBOW_LOOK.width),
  muzzleX: (CROSSBOW_SIZE.muzzleX - CROSSBOW_SIZE.footX) / (CROSSBOW_SIZE.width / CROSSBOW_LOOK.width),
  /** Destello al atravesar: ancho en anchos de casilla (el primero, el del golpe entero, mas grande) y lo que dura. */
  flash: { first: 0.55, rest: 0.38, ms: 260 },
  /** Color del anillo del primer golpe. */
  ring: 0xffd56a,
} as const;

/**
 * Virote en vuelo. La logica lo saca del centro de la casilla de la ballesta; en pantalla nace en su boca, con la punta
 * donde estaba la del virote cargado, y no se pinta por detras de ella. Uno que se vuelve a pintar al continuar la partida
 * no sabe de donde salio y se pinta donde esta.
 */
export class BoltView {
  private readonly bolt: Phaser.GameObjects.Image;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly footY: number;
  private readonly cellWidth: number;
  /** Hasta que la logica no pasa la boca, se pinta en la boca. */
  private readonly minX: number;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    bolt: Bolt,
    fresh: boolean,
    upgrades: Upgrades = NO_UPGRADES,
  ) {
    this.footY = bolt.lane + PLANT_LOOK.footY;
    this.cellWidth = perspective.cellWidthAt({ x: bolt.x, y: this.footY });
    this.minX = fresh ? bolt.x + BOLT_LOOK.muzzleX : -Infinity;
    const depth = entityDepth(perspective.toScreen({ x: bolt.x, y: this.footY }).y) + 0.5;
    this.shadow = scene.add
      .image(0, 0, TEX.shadow)
      .setDisplaySize(this.cellWidth * 0.4, this.cellWidth * 0.06)
      .setAlpha(0.6)
      .setDepth(depth - 0.1);
    this.bolt = scene.add
      .image(0, 0, boltTexture(upgradeStep(upgrades, 'bolt')))
      .setOrigin(BOLT_SIZE.tipX / BOLT_SIZE.width, BOLT_SIZE.cy / BOLT_SIZE.height)
      .setScale((this.cellWidth / BOLT_LOOK.unitsPerCell) * artInv())
      .setDepth(depth);
    this.sync(bolt);
  }

  sync(bolt: Bolt): void {
    const ground = perspective.toScreen({ x: Math.max(bolt.x, this.minX), y: this.footY });
    this.bolt.setPosition(ground.x, ground.y - BOLT_LOOK.up * this.cellWidth);
    this.shadow.setPosition(ground.x - this.cellWidth * 0.2, ground.y);
  }

  /**
   * Atraviesa a un enemigo en `at` (casillas del tablero): un destello de laton que salta y se apaga; el primero (`order` 0,
   * el del golpe entero) mas grande y con un anillo. El virote sigue volando.
   */
  pierce(at: BoardPoint, order: number): void {
    if (!this.bolt.active) return;
    const ground = perspective.toScreen({ x: at.x, y: this.footY });
    const x = ground.x;
    const y = ground.y - BOLT_LOOK.up * this.cellWidth;
    const first = order === 0;
    const size = this.cellWidth * (first ? BOLT_LOOK.flash.first : BOLT_LOOK.flash.rest);
    const scale = size / PIERCE_FLASH_SIZE.width;
    const flash = this.scene.add
      .image(x, y, TEX.pierceFlash)
      .setScale(scale * 0.4)
      .setAngle(Phaser.Math.Between(-20, 20))
      .setDepth(this.bolt.depth + 5)
      .setBlendMode(this.fx.quality.glows ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL);
    this.scene.tweens.add({
      targets: flash,
      scale: scale * 1.15,
      alpha: 0,
      angle: flash.angle + 25,
      duration: BOLT_LOOK.flash.ms,
      ease: 'Quad.Out',
      onComplete: () => flash.destroy(),
    });
    if (first) {
      this.fx.ring(x, y, this.cellWidth * 0.3, BOLT_LOOK.ring, this.bolt.depth + 5, 200, 0.6);
      this.fx.bark(x, y, 3);
    }
  }

  /** Gastado (atraveso a todos los que podia) o fuera del tablero: se apaga mientras sigue un poco. */
  vanish(): void {
    const parts = [this.bolt, this.shadow];
    this.scene.tweens.killTweensOf(parts);
    this.scene.tweens.add({
      targets: parts,
      x: `+=${this.cellWidth * 0.25}`,
      alpha: 0,
      duration: 180,
      onComplete: () => parts.forEach((part) => part.destroy()),
    });
  }
}
