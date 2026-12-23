/**
 * Lo que disparan las tropas de la ciudad (T-091) y como avisan. `CityShotView` es el proyectil de cada propuesta con su
 * estela y su impacto, y `CityAimView`, el aviso de la que dispara de lejos sobre su blanco (haz de farola, ondas de antena o
 * recuadro de enfoque). No deciden nada: siguen lo que les dicen en `sync`.
 */
import * as Phaser from 'phaser';
import type { Effects } from '../effects';
import { entityDepth, perspective } from '../layout';
import { TEX } from '../textures';
import type { CityAim, CityShot } from './design';
import { CITY_TEX } from './textures';

interface Spot {
  readonly x: number;
  readonly y: number;
}

/** Aspecto de cada disparo: tamano en casillas, lo que sube en su vuelo, si gira, el color de su estela y el de su anillo. */
const SHOT_LOOK: Record<CityShot, { size: number; arc: number; spin: number; trail: number | null; ring: number }> = {
  paint: { size: 0.3, arc: 0.1, spin: 0, trail: 0xff8cc8, ring: 0xff6cb8 },
  foam: { size: 0.32, arc: 0.16, spin: 60, trail: 0xffffff, ring: 0xffffff },
  fuel: { size: 0.27, arc: 0.22, spin: 0, trail: 0xe2f56a, ring: 0xd8f04a },
  light: { size: 0.5, arc: 0, spin: 0, trail: 0xfff0b0, ring: 0xffe9a0 },
  rod: { size: 0.42, arc: 0.04, spin: 0, trail: null, ring: 0xdfe7f2 },
  photo: { size: 0.36, arc: 0.12, spin: 260, trail: null, ring: 0xffffff },
};

const LOOK = { trailMs: 60 } as const;

/** Por donde vuela: apoya en el carril como quien dispara y va a esta altura del suelo, en casillas. */
export const CITY_SHOT_FLIGHT = { footY: 0.64, height: 0.34 } as const;

export class CityShotView {
  private readonly image: Phaser.GameObjects.Image;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly cellWidth: number;
  private trailClock = 0;
  private readonly footY: number;

  /** `from`: la boca en pantalla. `fromX` y `toX`: las casillas entre las que vuela. */
  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    private readonly shot: CityShot,
    lane: number,
    private readonly from: Spot,
    private readonly fromX: number,
    private readonly toX: number,
  ) {
    this.footY = lane + CITY_SHOT_FLIGHT.footY;
    this.cellWidth = perspective.cellWidthAt({ x: fromX, y: this.footY });
    const depth = entityDepth(perspective.toScreen({ x: fromX, y: this.footY }).y) + 0.5;
    this.shadow = scene.add
      .image(from.x, from.y, TEX.shadow)
      .setDisplaySize(this.cellWidth * 0.24, this.cellWidth * 0.08)
      .setAlpha(shot === 'light' ? 0 : 0.6)
      .setDepth(depth - 0.1);
    this.image = scene.add
      .image(from.x, from.y, CITY_TEX.shot(shot))
      .setDisplaySize(this.cellWidth * SHOT_LOOK[shot].size, this.cellWidth * SHOT_LOOK[shot].size)
      .setDepth(depth);
    if (shot === 'light' && fx.quality.glows) this.image.setBlendMode(Phaser.BlendModes.ADD);
    fx.glow(from.x, from.y, this.cellWidth * 0.5, SHOT_LOOK[shot].ring, depth, 180);
  }

  /** Coloca el proyectil en la casilla `x`: sale de la boca y baja a la altura de lo que va a dar. */
  sync(x: number, deltaMs: number): void {
    const look = SHOT_LOOK[this.shot];
    const t = Phaser.Math.Clamp((this.fromX - x) / Math.max(0.01, this.fromX - this.toX), 0, 1);
    const ground = perspective.toScreen({ x, y: this.footY });
    const end = perspective.toScreen({ x: this.toX, y: this.footY });
    const y = Phaser.Math.Linear(this.from.y, end.y - CITY_SHOT_FLIGHT.height * this.cellWidth, t) - Math.sin(t * Math.PI) * look.arc * this.cellWidth;
    // Pasado su blanco (lo quitaron mientras volaba), sigue recto con la casilla.
    const px = t < 1 ? Phaser.Math.Linear(this.from.x, end.x, t) : ground.x;
    const before = { x: this.image.x, y: this.image.y };
    this.image.setPosition(px, y);
    if (look.spin) this.image.setAngle(-t * look.spin);
    else if (px !== before.x) this.image.setRotation(Math.atan2(before.y - y, before.x - px));
    this.shadow.setPosition(px, ground.y);
    this.trailClock += deltaMs;
    if (look.trail !== null && this.trailClock > LOOK.trailMs && this.fx.quality.extras) {
      this.trailClock = 0;
      const puff = this.scene.add
        .image(px, y, TEX.glow)
        .setTint(look.trail)
        .setAlpha(0.7)
        .setDisplaySize(this.cellWidth * 0.24, this.cellWidth * 0.24)
        .setDepth(this.image.depth - 0.05);
      this.scene.tweens.add({ targets: puff, alpha: 0, scale: puff.scale * 1.9, duration: 300, onComplete: () => puff.destroy() });
    }
  }

  /** Da en su blanco: revienta con un anillo de su color. */
  impact(): void {
    const { x, y } = this.image;
    const look = SHOT_LOOK[this.shot];
    this.fx.ring(x, y, this.cellWidth * 0.45, look.ring, this.image.depth + 5, 220, 0.85);
    this.fx.glow(x, y, this.cellWidth * 0.7, look.ring, this.image.depth + 4, 240);
    if (this.shot === 'foam') this.fx.mist(x, y, 4);
    if (this.shot === 'rod') this.fx.scrap(x, y, 3);
    this.shadow.destroy();
    this.scene.tweens.add({ targets: this.image, scaleX: this.image.scaleX * 1.7, scaleY: this.image.scaleY * 0.5, alpha: 0, duration: 150, onComplete: () => this.image.destroy() });
  }

  /** Sale del tablero sin dar a nada: se desvanece. */
  vanish(): void {
    this.scene.tweens.add({ targets: [this.image, this.shadow], x: `-=${this.cellWidth * 0.2}`, alpha: 0, duration: 200, onComplete: () => this.destroy() });
  }

  destroy(): void {
    this.image.destroy();
    this.shadow.destroy();
  }
}

const AIM_LOOK = {
  /** Mas alto que cualquier tropa y que la luz de la noche: es un aviso. */
  depth: 1195,
  beam: { width: 0.7, alpha: 0.8 },
  waves: { every: 260, size: 0.95 },
  focus: { from: 2, to: 1.12 },
} as const;

/** El aviso de la que dispara de lejos: crece con la carga (0 a 1) y se apaga al disparar o al soltarlo. */
export class CityAimView {
  private readonly mark: Phaser.GameObjects.Image;
  private readonly pool: Phaser.GameObjects.Image | null = null;
  private waveClock = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    private readonly aim: CityAim,
  ) {
    const blend = fx.quality.glows ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL;
    if (aim === 'beam') {
      this.mark = scene.add.image(0, 0, CITY_TEX.beam).setOrigin(0, 0.5).setBlendMode(blend);
      this.pool = scene.add.image(0, 0, TEX.glow).setTint(0xffe9a0).setBlendMode(blend).setDepth(AIM_LOOK.depth);
    } else {
      this.mark = scene.add.image(0, 0, aim === 'focus' ? CITY_TEX.focus : TEX.glow);
      if (aim === 'waves') this.mark.setTint(0xfff3b0).setBlendMode(blend);
    }
    this.mark.setDepth(AIM_LOOK.depth).setAlpha(0);
    this.pool?.setAlpha(0);
  }

  /** `from`: la farola, la antena o la camara; `to`: el centro del blanco; `cellWidth`, el ancho de casilla ahi. */
  sync(charge: number, from: Spot, to: Spot, cellWidth: number, deltaMs: number): void {
    const shown = Phaser.Math.Clamp(charge * 3, 0, 1);
    if (this.aim === 'beam') {
      const { beam } = AIM_LOOK;
      const length = Math.hypot(to.x - from.x, to.y - from.y) * Phaser.Math.Easing.Cubic.Out(Phaser.Math.Clamp(charge * 2.2, 0, 1));
      const flicker = 1 + Math.sin(this.scene.time.now / 40) * 0.05 * charge;
      this.mark
        .setPosition(from.x, from.y)
        .setRotation(Math.atan2(to.y - from.y, to.x - from.x))
        .setDisplaySize(length * 1.04, cellWidth * beam.width)
        .setAlpha(shown * (0.35 + 0.65 * charge) * beam.alpha * flicker);
      this.pool?.setPosition(to.x, to.y).setDisplaySize(cellWidth * (1.5 - 0.3 * charge), cellWidth * (1.3 - 0.3 * charge)).setAlpha(Math.max(0, charge * 1.6 - 0.6) * 0.9);
      return;
    }
    if (this.aim === 'focus') {
      const { focus } = AIM_LOOK;
      const size = cellWidth * Phaser.Math.Linear(focus.from, focus.to, Phaser.Math.Easing.Back.Out(Phaser.Math.Clamp(charge * 1.5, 0, 1)));
      const locked = charge > 0.75;
      this.mark.setPosition(to.x, to.y).setDisplaySize(size, size).setAlpha(locked && Math.floor(this.scene.time.now / 90) % 2 ? 0.45 : shown);
      return;
    }
    // Ondas: anillos que salen de la antena y otros que se cierran sobre el blanco.
    this.mark.setPosition(to.x, to.y).setDisplaySize(cellWidth * 0.9, cellWidth * 0.9).setAlpha(shown * (0.3 + 0.3 * Math.sin(this.scene.time.now / 90)));
    this.waveClock += deltaMs;
    if (charge > 0 && this.waveClock > AIM_LOOK.waves.every) {
      this.waveClock = 0;
      this.fx.ring(from.x, from.y, cellWidth * AIM_LOOK.waves.size, 0xfff3b0, AIM_LOOK.depth, 420, 0.95);
      this.fx.ring(to.x, to.y, cellWidth * (1.5 - charge * 0.6), 0xfff3b0, AIM_LOOK.depth, 420, 0.95);
    }
  }

  /** Dispara o lo deja: se apaga. */
  release(): void {
    const parts = this.pool ? [this.mark, this.pool] : [this.mark];
    this.scene.tweens.add({ targets: parts, alpha: 0, duration: 160 });
  }

  destroy(): void {
    this.mark.destroy();
    this.pool?.destroy();
  }
}
