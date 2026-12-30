/**
 * Lo comun a los artilugios de Ada en pantalla (T-111, `GadgetView`; antes en `crossbowView.ts`, T-064): se montan de un golpe de tablas, los
 * muerden, se duermen, se desmontan, se recolocan y se rompen en astillas.
 *
 * Cada artilugio (`CrossbowView`, `SlingshotView`) y la antiaerea (`AntiairView`, T-118: una planta que se maneja igual) pone su textura y lo suyo: como carga, como dispara y como sigue al estado (`sync`). No
 * decide nada: las reglas son de `core/`.
 */
import * as Phaser from 'phaser';
import type { Cell } from '../core/board';
import type { SideKind } from '../core/gadgets';
import type { Effects } from './effects';
import { entityDepth, perspective } from './layout';
import type { ScreenPoint } from './perspective';
import { PLANT_LOOK } from './plantView';
import { TEX } from './textures';

/** Aspecto de cualquier artilugio. Medidas en anchos de casilla salvo que se diga otra cosa. */
const GADGET_LOOK = {
  /** Color al que tiende con poca vida (multiplicado), como el muro gastado. */
  wearTint: 0xb89a7a,
  wearMax: 0.45,
} as const;

/** Con que se pinta: su textura, donde pisa (en fraccion de ella) y a que escala. */
export interface GadgetBody {
  readonly texture: string;
  readonly origin: { readonly x: number; readonly y: number };
  readonly scale: number;
}

interface Pulse {
  v: number;
}

export abstract class GadgetView {
  abstract readonly kind: SideKind;
  protected readonly holder: Phaser.GameObjects.Container;
  protected readonly figure: Phaser.GameObjects.Container;
  protected readonly body: Phaser.GameObjects.Image;
  protected readonly base: ScreenPoint;
  protected readonly cellWidth: number;
  protected readonly squash: Pulse = { v: 0 };
  protected asleep = false;
  /** Lo que destella y se gasta con el: su cuerpo y lo que cada uno le anada. */
  protected readonly tinted: Phaser.GameObjects.Image[];
  private readonly shadow: Phaser.GameObjects.Image;
  private lifted = false;
  private flashTimer?: Phaser.Time.TimerEvent;
  private restTint = 0xffffff;

  constructor(
    protected readonly scene: Phaser.Scene,
    protected readonly fx: Effects,
    cell: Cell,
    bodyOf: (cellWidth: number) => GadgetBody,
    sprout: boolean,
  ) {
    const foot = { x: cell.col + 0.5, y: cell.lane + PLANT_LOOK.footY };
    this.base = perspective.toScreen(foot);
    this.cellWidth = perspective.cellWidthAt(foot);
    const depth = entityDepth(this.base.y);
    const { texture, origin, scale } = bodyOf(this.cellWidth);

    this.shadow = scene.add
      .image(this.base.x, this.base.y, TEX.shadow)
      .setDisplaySize(this.cellWidth * 0.95, this.cellWidth * 0.3)
      .setAlpha(sprout ? 0 : 1)
      .setDepth(depth - 0.5);
    this.body = scene.add.image(0, 0, texture).setOrigin(origin.x, origin.y).setScale(scale);
    this.tinted = [this.body];
    this.figure = scene.add.container(0, 0, [this.body]);
    this.holder = scene.add.container(this.base.x, this.base.y, [this.figure]).setDepth(depth);
    if (!sprout) return;
    // Se monta de golpe: cae de canto, rebota con un golpe de tablas y suelta tierra y unas astillas.
    scene.tweens.add({ targets: this.shadow, alpha: 1, duration: 240 });
    this.figure.setScale(0.6, 1.25).setY(-this.cellWidth * 0.35).setAngle(-8);
    scene.tweens.add({
      targets: this.figure,
      y: 0,
      angle: 0,
      scaleX: 1,
      scaleY: 1,
      duration: 420,
      ease: 'Bounce.Out',
      onComplete: () => this.pulse(this.squash, 260),
    });
    scene.time.delayedCall(180, () => {
      fx.dirt(this.base.x, this.base.y, 12);
      this.chips(this.base.x, this.base.y - this.cellWidth * 0.25, 4);
      fx.groundRing(this.base.x, this.base.y, this.cellWidth * 1.05, this.cellWidth * 0.32, 0xf0c27a, depth - 0.4, 380, 0.8);
    });
  }

  /** Pies en pantalla. */
  foot(): ScreenPoint {
    return { ...this.base };
  }

  /** ¿Cae el punto de pantalla sobre el? (para tocarlo, recolocarlo y para su ficha). */
  contains(x: number, y: number): boolean {
    return this.holder.active && this.body.getBounds().contains(x, y);
  }

  /** Un mordisco, un escupitajo o un verso: se aplasta un poco, destella y suelta astillas. */
  bitten(): void {
    this.pulse(this.squash, 300);
    this.flash();
    this.chips(this.base.x + this.cellWidth * 0.3, this.base.y - this.cellWidth * 0.35, 3);
  }

  /** Mientras se lleva en la mano para recolocarlo: sigue en su casilla, medio transparente. */
  setLifted(lifted: boolean): void {
    if (lifted === this.lifted || !this.holder.active) return;
    this.lifted = lifted;
    this.scene.tweens.add({ targets: this.holder, alpha: lifted ? PLANT_LOOK.liftedAlpha : 1, duration: lifted ? 120 : 160 });
    if (!lifted) this.pulse(this.squash, 320);
  }

  /** Dormido por Blaster (T-110): se vence hacia delante; al despertar, se endereza. */
  setAsleep(asleep: boolean): void {
    if (this.asleep === asleep || !this.holder.active) return;
    this.asleep = asleep;
    const pose = asleep ? { angle: 7, scaleY: 0.92, duration: 480, ease: 'Bounce.Out' } : { angle: 0, scaleY: 1, duration: 360, ease: 'Back.Out' };
    this.scene.tweens.add({ targets: this.figure, ...pose });
  }

  /** Seleccionado: un saltito corto, como el muro. */
  beckon(): void {
    if (!this.holder.active) return;
    this.scene.tweens.add({ targets: this.figure, y: -this.cellWidth * 0.06, duration: 120, ease: 'Quad.Out', yoyo: true });
  }

  /**
   * Desmontado (T-064): se pliega como una caja de herramientas al cerrarse (se encoge hacia abajo con un crujido de
   * tablas) y se va hacia arriba desvaneciendose, como lo arrancado.
   */
  pullOut(): void {
    this.stop();
    const w = this.cellWidth;
    const { x, y } = this.base;
    this.scene.tweens.chain({
      targets: this.holder,
      tweens: [
        {
          scaleX: 1.15,
          scaleY: 0.55,
          duration: 160,
          ease: 'Quad.Out',
          onStart: () => {
            this.chips(x, y - w * 0.3, 6);
            this.fx.dirt(x, y, 8);
          },
        },
        { y: y - w * 0.6, scaleX: 0.7, scaleY: 0.8, angle: -10, alpha: 0, duration: 300, ease: 'Quad.In' },
      ],
      onComplete: () => this.holder.destroy(),
    });
    this.fadeShadow(360);
  }

  /** Recolocado: deja su casilla (la de la mano ya va a la nueva) con un poco de tierra. */
  uproot(): void {
    this.stop();
    this.fx.dirt(this.base.x, this.base.y, 10);
    this.scene.tweens.add({ targets: this.holder, scaleY: 0, alpha: 0, duration: 200, ease: 'Back.In', onComplete: () => this.holder.destroy() });
    this.fadeShadow(200);
  }

  /** Roto a mordiscos o aplastado: salta en astillas y tablas y se hunde. */
  die(): void {
    this.stop();
    const w = this.cellWidth;
    this.chips(this.base.x, this.base.y - w * 0.4, 16);
    this.fx.dirt(this.base.x, this.base.y, 12);
    this.scene.cameras.main.shake(110, 0.002);
    this.scene.tweens.add({
      targets: this.holder,
      scaleX: 1.3,
      scaleY: 0,
      angle: 12,
      alpha: 0,
      duration: 320,
      ease: 'Back.In',
      onComplete: () => this.holder.destroy(),
    });
    this.fadeShadow(320);
  }

  /** Lo que salta de el al golpearlo: astillas. */
  protected chips(x: number, y: number, count: number): void {
    this.fx.bark(x, y, count);
  }

  /** Tira a gastado con la vida que le queda (`ratio`, de 0 a 1), multiplicado: el dibujo se sigue leyendo. Un destello en curso manda. */
  protected setWear(ratio: number): void {
    const lost = 1 - Phaser.Math.Clamp(ratio, 0, 1);
    const k = lost * GADGET_LOOK.wearMax;
    const mix = (shift: number) => {
      const from = (0xffffff >> shift) & 0xff;
      const to = (GADGET_LOOK.wearTint >> shift) & 0xff;
      return Math.round(from + (to - from) * k) << shift;
    };
    this.restTint = mix(16) | mix(8) | mix(0);
    if (!this.flashTimer) this.tint(this.restTint, Phaser.TintModes.MULTIPLY);
  }

  /** El aplastamiento de `squash`, sobre la figura. Se llama en cada `sync`. */
  protected applySquash(): void {
    const squash = this.squash.v;
    this.holder.setScale(1 + squash * 0.05, 1 - squash * 0.06);
  }

  protected flash(ms = 70): void {
    this.flashTimer?.remove();
    this.tint(0xffffff, Phaser.TintModes.FILL);
    this.flashTimer = this.scene.time.delayedCall(ms, () => {
      this.flashTimer = undefined;
      this.tint(this.restTint, Phaser.TintModes.MULTIPLY);
    });
  }

  private tint(color: number, mode: Phaser.TintModes): void {
    for (const image of this.tinted) image.setTintMode(mode).setTint(color);
  }

  protected pulse(value: Pulse, durationMs: number): void {
    this.scene.tweens.killTweensOf(value);
    value.v = 1;
    this.scene.tweens.add({ targets: value, v: 0, duration: durationMs, ease: 'Quad.Out' });
  }

  protected stop(): void {
    this.flashTimer?.remove();
    this.flashTimer = undefined;
    this.scene.tweens.killTweensOf([this.holder, this.figure, this.body, this.squash]);
  }

  private fadeShadow(durationMs: number): void {
    this.scene.tweens.add({ targets: this.shadow, alpha: 0, duration: durationMs, onComplete: () => this.shadow.destroy() });
  }
}
