/**
 * Semilla en vuelo (`BulletView`: normal, de fuego o de hielo): sale de la boca del canon por su carril con su sombrita,
 * impacta con un anillo del color del elemento y sale del tablero.
 */
import * as Phaser from 'phaser';
import type { Bullet } from '../core/combat';
import type { Effects } from './effects';
import { entityDepth, perspective } from './layout';
import { PLANT_LOOK, barrelMuzzle, type Muzzle } from './plantView';
import { SEED_SIZE, TEX, artInv, seedTexture } from './textures';

const BULLET_LOOK = {
  /** Pixeles de diseno por casilla de la textura de la semilla (como la disparadora). */
  unitsPerCell: 160,
  /** Tamano respecto al diseno: un poco mas grande para que se lea bien a distancia. */
  size: 1.2,
} as const;

/** Lo que tarda una semilla en llegar del borde del cesped a la azotea de Blaster (T-110). */
const REACH_MS = 130;

/** El rebote de la semilla en el escudo del Brick (T-079): hacia atras y arriba (en casillas), cuanto gira y cuanto dura. */
const SEED_BOUNCE = { dx: 0.42, dy: 0.3, spin: -300, ms: 380 } as const;

/** Color del anillo del impacto segun la semilla. En el escudo del Brick (T-079), de metal. */
const IMPACT_RING = { normal: 0xb9ec5c, fire: 0xffa04d, ice: 0x8fd8ff, shield: 0xe6edf6 } as const;

/** Lo que deja la semilla al impactar: el elemento de su efecto (la de escudo no lleva, dispara como una normal, T-024). */
type SeedElement = 'fire' | 'ice' | null;

/**
 * Semilla en vuelo. Vuela a la altura del canon del que salio por su carril y lleva una sombrita en el suelo.
 * La logica la saca del centro de la planta; en pantalla nace en la boca del canon. Una semilla que se vuelve
 * a pintar al continuar la partida (cambio de calidad) no sabe de que canon salio y vuela a la altura del central.
 */
export class BulletView {
  private readonly seed: Phaser.GameObjects.Image;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly footY: number;
  private readonly cellWidth: number;
  /** Hasta que la bala no pasa la boca del canon, se pinta en la boca. */
  private readonly minX: number;
  /** Altura de vuelo sobre el suelo, en anchos de casilla: la de la boca del canon. */
  private readonly up: number;
  /** Elemento de la semilla: la de fuego (T-004) revienta en brasas y la de hielo (T-005), en copos. */
  private readonly element: SeedElement;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    bullet: Bullet,
    fresh: boolean,
    muzzle: Muzzle = barrelMuzzle(1),
  ) {
    this.footY = bullet.lane + PLANT_LOOK.footY;
    this.cellWidth = perspective.cellWidthAt({ x: bullet.x, y: this.footY });
    this.minX = fresh ? bullet.x + muzzle.x : -Infinity;
    this.up = muzzle.up;
    this.element = bullet.effect?.element ?? null;
    const depth = entityDepth(perspective.toScreen({ x: bullet.x, y: this.footY }).y) + 0.5;
    const scale = (this.cellWidth / BULLET_LOOK.unitsPerCell) * BULLET_LOOK.size * artInv();

    this.shadow = scene.add
      .image(0, 0, TEX.shadow)
      .setDisplaySize(this.cellWidth * 0.16, this.cellWidth * 0.06)
      .setAlpha(0.7)
      .setDepth(depth - 0.1);
    this.seed = scene.add
      .image(0, 0, seedTexture(this.element))
      .setOrigin(SEED_SIZE.cx / SEED_SIZE.width, 0.5)
      .setScale(fresh ? scale * 0.3 : scale)
      .setDepth(depth);
    if (fresh) scene.tweens.add({ targets: this.seed, scale, duration: 120, ease: 'Back.Out' });
    this.sync(bullet);
  }

  sync(bullet: Bullet): void {
    const ground = perspective.toScreen({ x: Math.max(bullet.x, this.minX), y: this.footY });
    this.seed.setPosition(ground.x, ground.y - this.up * this.cellWidth);
    this.shadow.setPosition(ground.x, ground.y);
  }

  /**
   * Impacto: la semilla revienta en jugo verde con un anillo; la de fuego, en brasas con un anillo naranja; la de
   * hielo, en unos copos con un anillo azul claro. La que para el escudo del Brick (`shielded`, T-079) no revienta: rebota
   * hacia atras girando, con un anillo de metal; lo que deja (brasas o copos) sale igual, porque le llega entero.
   */
  impact(shielded = false, reach?: { x: number; y: number }): void {
    if (reach) {
      // Blaster (T-110): las reglas acaban en el borde del cesped, pero se le ve en su azotea; la semilla sigue hasta el.
      this.scene.tweens.killTweensOf(this.seed);
      this.scene.tweens.add({ targets: this.seed, x: reach.x, y: reach.y, duration: REACH_MS, onComplete: () => this.impact(shielded) });
      return;
    }
    const { x, y } = this.seed;
    // Pocas particulas: una fusionada dispara tres semillas a la vez y taparian al gusano.
    if (this.element === 'fire') this.fx.embers(x, y, 5);
    else if (this.element === 'ice') this.fx.frost(x, y, 3);
    else if (!shielded) this.fx.juice(x, y, 6);
    // Por encima del gusano al que le da, pero por debajo de lo que esta en el carril de delante.
    // Pequeno y translucido: con varias plantas dando al mismo gusano no debe taparle la cara.
    this.fx.ring(x, y, this.cellWidth * 0.26, IMPACT_RING[shielded ? 'shield' : (this.element ?? 'normal')], this.seed.depth + 5, 170, 0.5);
    this.scene.tweens.killTweensOf(this.seed);
    this.shadow.destroy();
    if (shielded) {
      // Las semillas van hacia la derecha: rebota hacia la izquierda y arriba, de vuelta hacia la disparadora, girando.
      const { dx, dy, spin, ms } = SEED_BOUNCE;
      // Por encima del escudo, como el anillo: si no, la plancha la tapa justo al rebotar.
      this.seed.setDepth(this.seed.depth + 5);
      this.scene.tweens.add({ targets: this.seed, x: x - this.cellWidth * dx, y: y - this.cellWidth * dy, angle: spin, duration: ms, ease: 'Quad.Out', onComplete: () => this.seed.destroy() });
      this.scene.tweens.add({ targets: this.seed, alpha: 0, delay: ms * 0.4, duration: ms * 0.6, ease: 'Quad.In' });
      return;
    }
    this.scene.tweens.add({
      targets: this.seed,
      scaleX: this.seed.scaleX * 0.5,
      scaleY: this.seed.scaleY * 1.7,
      alpha: 0,
      duration: 110,
      onComplete: () => this.seed.destroy(),
    });
  }

  /** Sale del tablero sin dar a nadie: se apaga mientras sigue un poco. */
  vanish(): void {
    this.scene.tweens.killTweensOf(this.seed);
    const parts = [this.seed, this.shadow];
    this.scene.tweens.add({
      targets: parts,
      x: `+=${this.cellWidth * 0.2}`,
      alpha: 0,
      duration: 180,
      onComplete: () => parts.forEach((part) => part.destroy()),
    });
  }
}
