/**
 * Los ingenios de Ada en el tablero (T-081): la rueda dentada que rueda por su carril (`GearWheelView`) y los abrojos de una
 * casilla (`CaltropsView`). Siguen al estado en `sync` y animan lo que la escena les cuenta: la rueda, al pasar por encima de
 * un enemigo y al salir del jardin; los abrojos, al caer, al pisarlos y al gastarse o fundirse. Nada decide reglas.
 */
import type * as Phaser from 'phaser';
import type { BoardPoint } from '../core/board';
import { caltropsWear, type Caltrops, type GearWheel } from '../core/devices';
import { CALTROP_SIZE, GEAR_WHEEL_SIZE, caltropTexture, wheelTexture } from './deviceArt';
import type { Effects } from './effects';
import { DEPTH, entityDepth, perspective } from './layout';
import { TEX, artInv } from './textures';

/** Aspecto de los ingenios. Medidas en anchos de casilla salvo que se diga otra cosa. */
export const DEVICE_LOOK = {
  wheel: {
    /** Lo alta que es la rueda: como una tropa (IG-09, a). */
    diameter: 0.86,
    /** Donde apoya en su carril: por delante de lo sembrado, para que se vea pasar por encima. */
    footY: 0.7,
    /** Saltito de los dientes al rodar, en pixeles de pantalla por casilla de ancho. */
    rattle: 0.025,
    /** Cada cuanto levanta tierra al rodar, en ms (en Alto; menos en Bajo). */
    dustEveryMs: 150,
    /** Al pasar por encima de alguien: el bote y lo que dura. */
    bump: 0.12,
    bumpMs: 160,
    /** Entra con un estiron y sale fundiendose. */
    inMs: 260,
    outMs: 260,
    shadowWidth: 0.7,
    shadowAlpha: 0.32,
  },
  caltrops: {
    /** Ancho de cada estrella. */
    star: 0.36,
    /**
     * Donde cae cada estrella en su casilla (casillas desde la esquina de arriba a la izquierda), con su giro en grados y si
     * va volteada. Cinco, repartidas, para que la casilla se lea entera sin taparla.
     */
    spots: [
      [0.22, 0.4, -12, false],
      [0.7, 0.36, 18, true],
      [0.46, 0.62, 4, false],
      [0.2, 0.84, 24, true],
      [0.76, 0.82, -20, false],
    ] as ReadonlyArray<readonly [number, number, number, boolean]>,
    /** Al tirarlos: desde que altura caen (en casillas), cuanto tarda cada una y el retraso entre estrellas. */
    dropHeight: 0.9,
    dropMs: 340,
    staggerMs: 45,
    /** Recien tirados se ven enteros; gastados, algo apagados. Con menos de esto de su tiempo, parpadean. */
    worn: 0.7,
    blinkBelow: 0.15,
    blinkMs: 260,
    /** Al pisarlos: el saltito de las estrellas, en casillas. */
    jiggle: 0.05,
    outMs: 300,
  },
} as const;

const L = DEVICE_LOOK;

/** Escala de la textura de la rueda en una casilla de ancho `cellWidth` (tambien para la rueda fantasma del apuntado). */
export function wheelScale(cellWidth: number): number {
  return ((cellWidth * L.wheel.diameter) / (GEAR_WHEEL_SIZE.radius * 2)) * artInv();
}

/** Escala de una estrella de los abrojos en una casilla de ancho `cellWidth`. */
export function caltropScale(cellWidth: number): number {
  return ((cellWidth * L.caltrops.star) / CALTROP_SIZE.width) * artInv();
}

/** Donde apoya la rueda que va por `x` de su carril, en el tablero. */
export function wheelFoot(lane: number, x: number): BoardPoint {
  return { x, y: lane + L.wheel.footY };
}

/**
 * La rueda dentada en pantalla (T-081). Sale de su posicion en el estado: rueda (gira lo que avanza, sin resbalar),
 * traquetea con los dientes y levanta tierra. Al pasar por encima de un enemigo bota y suelta astillas; al salir del
 * jardin se funde.
 */
export class GearWheelView {
  private readonly body: Phaser.GameObjects.Image;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly lift = { v: 0 };
  private readonly dust: Phaser.Time.TimerEvent;
  private x: number;
  private gone = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    private readonly wheel: GearWheel,
    animate: boolean,
  ) {
    this.x = wheel.x;
    this.shadow = scene.add.image(0, 0, TEX.shadow).setAlpha(L.wheel.shadowAlpha);
    this.body = scene.add.image(0, 0, wheelTexture());
    this.place();
    if (animate) {
      const scale = this.body.scaleX;
      this.body.setScale(scale * 0.5, scale * 1.2);
      scene.tweens.add({ targets: this.body, scaleX: scale, scaleY: scale, duration: L.wheel.inMs, ease: 'Back.Out' });
      const at = perspective.toScreen(wheelFoot(wheel.lane, wheel.x));
      fx.leaves(at.x, at.y, 6);
    }
    this.dust = scene.time.addEvent({ delay: fx.ambientDelay(L.wheel.dustEveryMs), loop: true, callback: () => this.kickDust() });
  }

  sync(wheel: GearWheel): void {
    this.x = wheel.x;
    this.place();
  }

  /** Pasa por encima de un enemigo: bota, suelta astillas de madera y un anillo de laton donde le da. */
  hit(at: BoardPoint): void {
    if (this.gone) return;
    const screen = perspective.toScreen({ x: at.x, y: this.wheel.lane + L.wheel.footY });
    const cellWidth = perspective.cellWidthAt(at);
    this.fx.bark(screen.x, screen.y - cellWidth * 0.35, 6);
    this.fx.ring(screen.x, screen.y - cellWidth * 0.35, cellWidth * 0.7, 0xffd27a, entityDepth(screen.y) + 1);
    this.scene.tweens.killTweensOf(this.lift);
    this.lift.v = 0;
    this.scene.tweens.add({ targets: this.lift, v: 1, duration: L.wheel.bumpMs / 2, yoyo: true, ease: 'Quad.Out', onUpdate: () => this.place() });
  }

  /** Sale del jardin por la derecha: se funde rodando. */
  leave(): void {
    if (this.gone) return;
    this.gone = true;
    this.dust.remove();
    this.scene.tweens.add({
      targets: [this.body, this.shadow],
      alpha: 0,
      duration: L.wheel.outMs,
      onComplete: () => this.destroy(),
    });
  }

  /** Se quita sin animar (la escena se recrea o la partida acaba). */
  destroy(): void {
    this.gone = true;
    this.dust.remove();
    this.scene.tweens.killTweensOf(this.lift);
    this.body.destroy();
    this.shadow.destroy();
  }

  private place(): void {
    const foot = wheelFoot(this.wheel.lane, this.x);
    const at = perspective.toScreen(foot);
    const cellWidth = perspective.cellWidthAt(foot);
    const radius = (cellWidth * L.wheel.diameter) / 2;
    // Gira lo que rueda: una vuelta por cada perimetro, en casillas.
    const angle = this.x / (L.wheel.diameter / 2);
    const rattle = Math.abs(Math.sin(angle * 6)) * cellWidth * L.wheel.rattle;
    const lift = this.lift.v * cellWidth * L.wheel.bump;
    this.body
      .setPosition(at.x, at.y - radius - rattle - lift)
      .setRotation(angle)
      .setDepth(entityDepth(at.y) + 0.6);
    // Mientras entra con su estiron, la escala es la del tween.
    if (!this.scene.tweens.isTweening(this.body)) this.body.setScale(wheelScale(cellWidth));
    this.shadow
      .setPosition(at.x, at.y)
      .setDisplaySize(cellWidth * L.wheel.shadowWidth * (1 - this.lift.v * 0.2), cellWidth * L.wheel.shadowWidth * 0.3)
      .setDepth(entityDepth(at.y) - 0.5);
  }

  private kickDust(): void {
    if (this.gone || this.x < 0) return;
    const at = perspective.toScreen(wheelFoot(this.wheel.lane, this.x));
    this.fx.dirt(at.x - perspective.cellWidthAt({ x: this.x, y: this.wheel.lane }) * 0.25, at.y, 2);
  }
}

/** Una estrella de los abrojos: su imagen y donde apoya. */
interface Star {
  readonly image: Phaser.GameObjects.Image;
  readonly y: number;
  shown: boolean;
}

/**
 * Los abrojos de una casilla en pantalla (T-081): cinco estrellas de chapa tiradas por el suelo. Caen una tras otra con un
 * bote; con el tiempo se van apagando y se pierden de una en una, y en sus ultimos segundos parpadean. Al pisarlos dan un
 * saltito con un chispazo de chapa; al gastarse se hunden y, fundidos con su casilla, se deshacen en humo y brasas.
 */
export class CaltropsView {
  private readonly stars: Star[] = [];
  private readonly cellWidth: number;
  private readonly center: { x: number; y: number };
  private wear = 1;
  private gone = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    readonly patch: Pick<Caltrops, 'lane' | 'col'>,
    animate: boolean,
    delayMs = 0,
  ) {
    const middle = { x: patch.col + 0.5, y: patch.lane + 0.6 };
    this.cellWidth = perspective.cellWidthAt(middle);
    this.center = perspective.toScreen(middle);
    L.caltrops.spots.forEach(([dx, dy, turn, flip], i) => {
      const foot = { x: patch.col + dx, y: patch.lane + dy };
      const at = perspective.toScreen(foot);
      const image = scene.add
        .image(at.x, at.y, caltropTexture())
        .setOrigin(0.5, CALTROP_SIZE.footY / CALTROP_SIZE.height)
        .setScale(caltropScale(perspective.cellWidthAt(foot)))
        .setAngle(turn)
        .setFlipX(flip)
        .setDepth(DEPTH.groundFx + 1 + at.y / 1000);
      this.stars.push({ image, y: at.y, shown: true });
      if (!animate) return;
      const drop = this.cellWidth * L.caltrops.dropHeight;
      image.setY(at.y - drop).setAlpha(0);
      scene.tweens.add({
        targets: image,
        y: at.y,
        alpha: 1,
        delay: delayMs + i * L.caltrops.staggerMs,
        duration: L.caltrops.dropMs,
        ease: 'Bounce.Out',
        onComplete: i === 0 ? () => this.landed() : undefined,
      });
    });
  }

  /** Lo que les queda (`caltropsWear`): se apagan y se pierden de una en una; al final, parpadean. */
  sync(patch: Caltrops): void {
    if (this.gone) return;
    this.wear = caltropsWear(patch);
    const keep = Math.max(1, Math.ceil(this.wear * this.stars.length));
    const blink = this.wear < L.caltrops.blinkBelow ? 0.55 + 0.45 * Math.abs(Math.cos((this.scene.time.now / L.caltrops.blinkMs) * Math.PI)) : 1;
    const alpha = (L.caltrops.worn + (1 - L.caltrops.worn) * this.wear) * blink;
    this.stars.forEach((star, i) => {
      if (star.shown && i >= keep) {
        star.shown = false;
        this.scene.tweens.add({ targets: star.image, alpha: 0, scale: star.image.scale * 0.6, duration: L.caltrops.outMs });
        return;
      }
      if (star.shown && !this.scene.tweens.isTweening(star.image)) star.image.setAlpha(alpha);
    });
  }

  /** Alguien empieza a pisarlos: las estrellas dan un saltito y saltan chispas de chapa. */
  stepped(): void {
    if (this.gone) return;
    const jump = this.cellWidth * L.caltrops.jiggle;
    for (const star of this.stars) {
      if (!star.shown || this.scene.tweens.isTweening(star.image)) continue;
      this.scene.tweens.add({ targets: star.image, y: star.y - jump, duration: 70, yoyo: true, ease: 'Quad.Out' });
    }
    this.fx.scrap(this.center.x, this.center.y, 3);
  }

  /** Se gastan (se hunden y se apagan) o se funden con su casilla (humo y brasas). */
  leave(molten: boolean): void {
    if (this.gone) return;
    this.gone = true;
    if (molten) {
      this.fx.smoke(this.center.x, this.center.y, 4);
      this.fx.embers(this.center.x, this.center.y, 5);
    }
    for (const star of this.stars) {
      this.scene.tweens.killTweensOf(star.image);
      this.scene.tweens.add({ targets: star.image, alpha: 0, y: star.y + this.cellWidth * 0.04, duration: L.caltrops.outMs, onComplete: () => star.image.destroy() });
    }
  }

  destroy(): void {
    this.gone = true;
    for (const star of this.stars) {
      this.scene.tweens.killTweensOf(star.image);
      star.image.destroy();
    }
  }

  /** Caen al suelo: un anillo en la tierra y unos destellos de chapa. */
  private landed(): void {
    this.fx.groundRing(this.center.x, this.center.y, this.cellWidth * 0.9, this.cellWidth * 0.32, 0xdfe6ee, DEPTH.groundFx + 2);
    this.fx.sparkles(this.center.x, this.center.y - this.cellWidth * 0.05, 3);
  }
}
