/**
 * Ballesta de Ada en pantalla (T-064, `CrossbowView`): tensa la cuerda a saltos durante la recarga y retrocede al soltarla. Lo que hace
 * como cualquier artilugio (montarse, que la muerdan, desmontarse) es de `gadgetView.ts`.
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
import { crossbowStats, gadgetMaxHp, type Crossbow } from '../core/gadgets';
import { NO_UPGRADES, type Upgrades } from '../core/workshop';
import { CROSSBOW_DRAW_FRAMES, crossbowLook, type CrossbowLook } from './crossbowArt';
import type { Effects } from './effects';
import type { CarriedLook } from './fusionDragView';
import { GadgetView } from './gadgetView';
import type { ScreenPoint } from './perspective';
import { CROSSBOW_SIZE, artInv, crossbowTexture } from './textures';

/** Aspecto de la ballesta. Medidas en anchos de casilla salvo que se diga otra cosa. */
export const CROSSBOW_LOOK = {
  /** Ancho de la textura en pantalla: como el muro, ocupa su casilla entera. */
  width: 1.05,
  /** Al soltar la cuerda: cuanto retrocede y se aplasta, y lo que dura volver. */
  recoil: { back: 0.07, squash: 0.08, ms: 220 },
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

export class CrossbowView extends GadgetView {
  readonly kind = 'crossbow';
  /** Las mejoras de la partida (T-073): como se ve y cuanto tarda en tensarse. */
  private readonly look: CrossbowLook;
  private readonly intervalMs: number;
  private pose = '';

  constructor(scene: Phaser.Scene, fx: Effects, cell: Cell, crossbow: Crossbow, sprout: boolean, upgrades: Upgrades = NO_UPGRADES) {
    const look = crossbowLook(upgrades);
    const origin = { x: CROSSBOW_SIZE.footX / CROSSBOW_SIZE.width, y: CROSSBOW_SIZE.footY / CROSSBOW_SIZE.height };
    super(scene, fx, cell, (cellWidth) => ({ texture: crossbowTexture(0, false, look), origin, scale: crossbowScale(cellWidth) }), sprout);
    this.look = look;
    this.intervalMs = crossbowStats(upgrades).fireIntervalMs;
    this.sync(crossbow);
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
    this.setWear(crossbow.hp / gadgetMaxHp(crossbow));
    this.applySquash();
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
}
