/**
 * Ballesta de Ada en pantalla (T-064, `CrossbowView`): se monta de un golpe de tablas, tensa la cuerda a saltos durante la
 * recarga, retrocede al soltarla, la muerden, se desmonta, se recoloca y se rompe en astillas.
 *
 * Sigue a la ballesta del estado en `sync`: lo que falta de su recarga dice cuanto se ha tensado la cuerda (uno de los
 * fotogramas de `CROSSBOW_DRAW_FRAMES`) y, en el ultimo, el virote ya va en la canal. Al disparar (`shoot`) vuelve de golpe
 * a la cuerda suelta. No decide nada: las reglas son de `core/gadgets.ts`. Con las mejoras del Taller de la partida (T-073)
 * se ve su cuerda y su virote (`crossbowLook`), y la cuerda se tensa durante toda su recarga, sea la que sea.
 */
import * as Phaser from 'phaser';
import { CROSSBOW } from '../config/balance';
import type { Cell } from '../core/board';
import { boostedRate } from '../core/boost';
import { crossbowStats, type Crossbow } from '../core/gadgets';
import { NO_UPGRADES, type Upgrades } from '../core/workshop';
import { CROSSBOW_DRAW_FRAMES, crossbowLook, type CrossbowLook } from './crossbowArt';
import type { Effects } from './effects';
import type { CarriedLook } from './fusionDragView';
import { entityDepth, perspective } from './layout';
import type { ScreenPoint } from './perspective';
import { PLANT_LOOK } from './plantView';
import { CROSSBOW_SIZE, TEX, artInv, crossbowTexture } from './textures';

/** Aspecto de la ballesta. Medidas en anchos de casilla salvo que se diga otra cosa. */
export const CROSSBOW_LOOK = {
  /** Ancho de la textura en pantalla: como el muro, ocupa su casilla entera. */
  width: 1.05,
  /** Al soltar la cuerda: cuanto retrocede y se aplasta, y lo que dura volver. */
  recoil: { back: 0.07, squash: 0.08, ms: 220 },
  /** Color al que tiende con poca vida (multiplicado), como el muro gastado. */
  wearTint: 0xb89a7a,
  wearMax: 0.45,
} as const;

/** Escala de la textura de la ballesta en una casilla de ancho `cellWidth` (tambien para la fantasma de la carta). */
export function crossbowScale(cellWidth: number): number {
  return ((cellWidth * CROSSBOW_LOOK.width) / CROSSBOW_SIZE.width) * artInv();
}

export { crossbowLook };

/**
 * La ballesta en la mano, con las mejoras de la partida, para recolocarla con el invento (T-021, BA-08) o montarla desde
 * su carta: tensa y cargada, como espera a disparar.
 */
export function carriedCrossbow(upgrades: Upgrades = NO_UPGRADES): CarriedLook {
  const texture = crossbowTexture(CROSSBOW_DRAW_FRAMES.length - 1, true, crossbowLook(upgrades));
  return { texture, footY: CROSSBOW_SIZE.footY / CROSSBOW_SIZE.height, scaleFor: crossbowScale };
}

/**
 * Fotograma de la cuerda con `reloadMs` de recarga por delante, de las `intervalMs` que tiene (con la cuerda del Taller,
 * T-073): suelta recien disparada y tensa del todo (con el virote en la canal) en el ultimo tramo. Sin recarga, lista.
 */
export function crossbowPose(reloadMs: number, intervalMs: number = CROSSBOW.fireIntervalMs): { frame: number; loaded: boolean } {
  const last = CROSSBOW_DRAW_FRAMES.length - 1;
  const drawn = Phaser.Math.Clamp(1 - reloadMs / intervalMs, 0, 1);
  const frame = Math.min(last, Math.floor(drawn * CROSSBOW_DRAW_FRAMES.length));
  return { frame, loaded: frame === last };
}

interface Pulse {
  v: number;
}

export class CrossbowView {
  private readonly holder: Phaser.GameObjects.Container;
  private readonly figure: Phaser.GameObjects.Container;
  private readonly body: Phaser.GameObjects.Image;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly base: ScreenPoint;
  private readonly cellWidth: number;
  private readonly squash: Pulse = { v: 0 };
  /** Las mejoras de la partida (T-073): como se ve y cuanto tarda en tensarse. */
  private readonly look: CrossbowLook;
  private readonly intervalMs: number;
  private pose = '';
  private lifted = false;
  private asleep = false;
  private flashTimer?: Phaser.Time.TimerEvent;
  private restTint = 0xffffff;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    cell: Cell,
    crossbow: Crossbow,
    sprout: boolean,
    upgrades: Upgrades = NO_UPGRADES,
  ) {
    this.look = crossbowLook(upgrades);
    this.intervalMs = crossbowStats(upgrades).fireIntervalMs;
    const foot = { x: cell.col + 0.5, y: cell.lane + PLANT_LOOK.footY };
    this.base = perspective.toScreen(foot);
    this.cellWidth = perspective.cellWidthAt(foot);
    const depth = entityDepth(this.base.y);

    this.shadow = scene.add
      .image(this.base.x, this.base.y, TEX.shadow)
      .setDisplaySize(this.cellWidth * 0.95, this.cellWidth * 0.3)
      .setAlpha(sprout ? 0 : 1)
      .setDepth(depth - 0.5);
    this.body = scene.add
      .image(0, 0, crossbowTexture(0, false, this.look))
      .setOrigin(CROSSBOW_SIZE.footX / CROSSBOW_SIZE.width, CROSSBOW_SIZE.footY / CROSSBOW_SIZE.height)
      .setScale(crossbowScale(this.cellWidth));
    this.figure = scene.add.container(0, 0, [this.body]);
    this.holder = scene.add.container(this.base.x, this.base.y, [this.figure]).setDepth(depth);
    this.sync(crossbow);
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
      fx.bark(this.base.x, this.base.y - this.cellWidth * 0.25, 4);
      fx.groundRing(this.base.x, this.base.y, this.cellWidth * 1.05, this.cellWidth * 0.32, 0xf0c27a, depth - 0.4, 380, 0.8);
    });
  }

  /** Pies de la ballesta en pantalla. */
  foot(): ScreenPoint {
    return { ...this.base };
  }

  /** ¿Cae el punto de pantalla sobre la ballesta? (para tocarla, recolocarla y para su ficha). */
  contains(x: number, y: number): boolean {
    return this.holder.active && this.body.getBounds().contains(x, y);
  }

  /** Sigue a la ballesta del estado: la cuerda que se tensa con la recarga y el tinte de lo gastada que esta. */
  sync(crossbow: Crossbow | null): void {
    if (!crossbow || !this.holder.active) return;
    // Dormida (T-110): la cuerda, floja.
    const { frame, loaded } = this.asleep ? { frame: 0, loaded: false } : crossbowPose(crossbow.reloadMs, this.intervalMs / boostedRate(crossbow));
    const pose = `${frame}:${loaded}`;
    if (pose !== this.pose) {
      // Cada salto de la cuerda (la manivela que da otra vuelta) se nota con un tiron pequeno; al cargar, algo mas.
      if (this.pose !== '' && frame > 0) this.pulse(this.squash, loaded ? 200 : 120);
      this.pose = pose;
      this.body.setTexture(crossbowTexture(frame, loaded, this.look));
    }
    this.setTintFor(crossbow);
    const squash = this.squash.v;
    this.holder.setScale(1 + squash * 0.05, 1 - squash * 0.06);
  }

  /** Suelta la cuerda: retrocede y se aplasta un instante, con un fogonazo de polvo y un anillo en la boca. */
  shoot(): void {
    if (!this.holder.active) return;
    const { back, squash, ms } = CROSSBOW_LOOK.recoil;
    this.pose = '0:false';
    this.body.setTexture(crossbowTexture(0, false, this.look));
    this.scene.tweens.killTweensOf(this.figure);
    this.figure.setPosition(-this.cellWidth * back, 0).setScale(1 + squash, 1 - squash);
    this.scene.tweens.add({ targets: this.figure, x: 0, scaleX: 1, scaleY: 1, duration: ms, ease: 'Back.Out' });
    const muzzle = this.muzzle();
    this.fx.ring(muzzle.x, muzzle.y, this.cellWidth * 0.22, 0xfff1c8, this.holder.depth + 0.6, 160, 0.55);
  }

  /** Boca de la ballesta en pantalla: la punta del virote cargado, de donde sale el que vuela. */
  muzzle(): ScreenPoint {
    const scale = crossbowScale(this.cellWidth) / artInv();
    return {
      x: this.base.x + (CROSSBOW_SIZE.muzzleX - CROSSBOW_SIZE.footX) * scale,
      y: this.base.y - (CROSSBOW_SIZE.footY - CROSSBOW_SIZE.muzzleY) * scale,
    };
  }

  /** Un mordisco, un escupitajo o un verso: se aplasta un poco, destella y suelta astillas. */
  bitten(): void {
    this.pulse(this.squash, 300);
    this.flash();
    this.fx.bark(this.base.x + this.cellWidth * 0.3, this.base.y - this.cellWidth * 0.35, 3);
  }

  /** Mientras se lleva en la mano para recolocarla: sigue en su casilla, medio transparente. */
  setLifted(lifted: boolean): void {
    if (lifted === this.lifted || !this.holder.active) return;
    this.lifted = lifted;
    this.scene.tweens.add({ targets: this.holder, alpha: lifted ? PLANT_LOOK.liftedAlpha : 1, duration: lifted ? 120 : 160 });
    if (!lifted) this.pulse(this.squash, 320);
  }

  /** Dormida por Blaster (T-110): se vence hacia delante con la cuerda floja; al despertar, se endereza. */
  setAsleep(asleep: boolean): void {
    if (this.asleep === asleep || !this.holder.active) return;
    this.asleep = asleep;
    const pose = asleep ? { angle: 7, scaleY: 0.92, duration: 480, ease: 'Bounce.Out' } : { angle: 0, scaleY: 1, duration: 360, ease: 'Back.Out' };
    this.scene.tweens.add({ targets: this.figure, ...pose });
  }

  /** Seleccionada: un saltito corto, como el muro. */
  beckon(): void {
    if (!this.holder.active) return;
    this.scene.tweens.add({ targets: this.figure, y: -this.cellWidth * 0.06, duration: 120, ease: 'Quad.Out', yoyo: true });
  }

  /**
   * Desmontada (T-064): se pliega como una caja de herramientas al cerrarse (se encoge hacia abajo con un crujido de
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
            this.fx.bark(x, y - w * 0.3, 6);
            this.fx.dirt(x, y, 8);
          },
        },
        { y: y - w * 0.6, scaleX: 0.7, scaleY: 0.8, angle: -10, alpha: 0, duration: 300, ease: 'Quad.In' },
      ],
      onComplete: () => this.holder.destroy(),
    });
    this.fadeShadow(360);
  }

  /** Recolocada: deja su casilla (la de la mano ya va a la nueva) con un poco de tierra. */
  uproot(): void {
    this.stop();
    this.fx.dirt(this.base.x, this.base.y, 10);
    this.scene.tweens.add({ targets: this.holder, scaleY: 0, alpha: 0, duration: 200, ease: 'Back.In', onComplete: () => this.holder.destroy() });
    this.fadeShadow(200);
  }

  /** Rota a mordiscos o aplastada: salta en astillas y tablas y se hunde. */
  die(): void {
    this.stop();
    const w = this.cellWidth;
    this.fx.bark(this.base.x, this.base.y - w * 0.4, 16);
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

  /** Tira a gastada con la vida, multiplicado: el dibujo se sigue leyendo. Un destello en curso manda. */
  private setTintFor(crossbow: Crossbow): void {
    const lost = 1 - Phaser.Math.Clamp(crossbow.hp / CROSSBOW.hp, 0, 1);
    const k = lost * CROSSBOW_LOOK.wearMax;
    const mix = (shift: number) => {
      const from = (0xffffff >> shift) & 0xff;
      const to = (CROSSBOW_LOOK.wearTint >> shift) & 0xff;
      return Math.round(from + (to - from) * k) << shift;
    };
    this.restTint = mix(16) | mix(8) | mix(0);
    if (!this.flashTimer) this.body.setTintMode(Phaser.TintModes.MULTIPLY).setTint(this.restTint);
  }

  private flash(): void {
    this.flashTimer?.remove();
    this.body.setTintMode(Phaser.TintModes.FILL).setTint(0xffffff);
    this.flashTimer = this.scene.time.delayedCall(70, () => {
      this.flashTimer = undefined;
      this.body.setTintMode(Phaser.TintModes.MULTIPLY).setTint(this.restTint);
    });
  }

  private pulse(value: Pulse, durationMs: number): void {
    this.scene.tweens.killTweensOf(value);
    value.v = 1;
    this.scene.tweens.add({ targets: value, v: 0, duration: durationMs, ease: 'Quad.Out' });
  }

  private stop(): void {
    this.flashTimer?.remove();
    this.flashTimer = undefined;
    this.scene.tweens.killTweensOf([this.holder, this.figure, this.body, this.squash]);
  }

  private fadeShadow(durationMs: number): void {
    this.scene.tweens.add({ targets: this.shadow, alpha: 0, duration: durationMs, onComplete: () => this.shadow.destroy() });
  }
}
