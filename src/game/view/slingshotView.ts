/**
 * El Tirachinas en pantalla (T-111, `SlingshotView`): estira la liana mientras recarga y le crece la vaina en la bolsa, la suelta de golpe y,
 * con todo lo que ve demasiado cerca, la deja floja. Lo que hace como cualquier artilugio es de `gadgetView.ts`; lo que lanza, de `podView.ts`.
 *
 * Es de Ada y de Patty: tiene hojas sueltas que se mueven solas y se infunde como una disparadora, con su mismo fogonazo. No decide nada: las
 * reglas son de `core/slingshot.ts` y `core/pods.ts`.
 */
import * as Phaser from 'phaser';
import type { Cell } from '../core/board';
import type { ElementType } from '../core/plants';
import { slingshotMaxHp, type Slingshot } from '../core/slingshot';
import type { Upgrades } from '../core/workshop';
import type { Effects } from './effects';
import type { CarriedLook } from './fusionDragView';
import { GadgetView } from './gadgetView';
import { infuseBurst } from './infuseBurst';
import { DRAWN_FRAME, SLACK_FRAME, SLINGSHOT_DESIGN, SLINGSHOT_MOUNTS, SLINGSHOT_SIZE, SWAY_LEAF, leafSway, slingshotFrame, slingshotLook, type LeafSpot, type SlingshotLook } from './slingshotArt';
import { slingshotTexture, swayLeafTexture } from './slingshotTextures';
import { artInv } from './textures';

export const SLINGSHOT_LOOK = {
  /** Ancho de la textura en pantalla, en anchos de casilla: como la ballesta. */
  width: 1.05,
  /** Al soltar la liana: cuanto se va hacia delante y se estira, y lo que dura volver. */
  release: { forward: 0.06, stretch: 0.07, angle: 5, ms: 320 },
  /** Cada cuanto suelta una brasa o un copo el infundido (ms en Alto), como la disparadora. */
  auraEveryMs: 950,
} as const;

const ORIGIN = { x: SLINGSHOT_SIZE.footX / SLINGSHOT_SIZE.width, y: SLINGSHOT_SIZE.footY / SLINGSHOT_SIZE.height };

/** Escala de su textura en una casilla de ancho `cellWidth`. */
export function slingshotScale(cellWidth: number): number {
  return ((cellWidth * SLINGSHOT_LOOK.width) / SLINGSHOT_SIZE.width) * artInv();
}

/** En la mano, para montarlo desde su carta o recolocarlo: estirado y con la vaina, como espera a lanzar. */
export function carriedSlingshot(element: ElementType | null, upgrades: Upgrades): CarriedLook {
  return { texture: slingshotTexture(DRAWN_FRAME, element, slingshotLook(upgrades)), footY: ORIGIN.y, scaleFor: slingshotScale };
}

/** Lo que cambia como se ve sin ser del Tirachinas. */
export interface SlingshotNow {
  /** Lo que tarda en recargar ahora, con su impulso y A toda marcha. */
  readonly intervalMs: number;
  /** Todo lo que ve esta demasiado cerca (`isCrowded`). */
  readonly crowded: boolean;
}

export class SlingshotView extends GadgetView {
  readonly kind = 'slingshot';
  private readonly leaves: ReadonlyArray<{ readonly spot: LeafSpot; readonly image: Phaser.GameObjects.Image }>;
  private element: ElementType | null;
  /** Las mejoras de su partida (T-113): no cambian en ella. */
  private readonly look: SlingshotLook;
  private frame = -1;
  private aura?: Phaser.Time.TimerEvent;

  constructor(scene: Phaser.Scene, fx: Effects, cell: Cell, sling: Slingshot, sprout: boolean, now: SlingshotNow, upgrades: Upgrades) {
    const look = slingshotLook(upgrades);
    super(scene, fx, cell, (cellWidth) => ({ texture: slingshotTexture(0, sling.element, look), origin: ORIGIN, scale: slingshotScale(cellWidth) }), sprout);
    this.element = sling.element;
    this.look = look;
    const scale = slingshotScale(this.cellWidth);
    const unit = scale / artInv();
    // Las hojas sueltas, por detras de la horquilla: cada una gira sobre su tallo.
    this.leaves = SLINGSHOT_MOUNTS[SLINGSHOT_DESIGN].leaves.map((spot) => ({
      spot,
      image: scene.add
        .image((spot.x - SLINGSHOT_SIZE.footX) * unit, (spot.y - SLINGSHOT_SIZE.footY) * unit, swayLeafTexture(this.element))
        .setOrigin(SWAY_LEAF.x / SWAY_LEAF.width, SWAY_LEAF.y / SWAY_LEAF.height)
        .setScale((spot.length / SWAY_LEAF.length) * scale),
    }));
    this.figure.addAt(this.leaves.map(({ image }) => image), 0);
    this.startAura();
    this.sync(sling, now);
  }

  /** Sigue al del estado: la liana que se estira con la recarga (o floja, dormido o sin nadie a quien dar), las hojas y lo gastado que esta. */
  sync(sling: Slingshot, { intervalMs, crowded }: SlingshotNow): void {
    if (!this.holder.active) return;
    const frame = this.asleep ? 0 : crowded ? SLACK_FRAME : slingshotFrame(sling.reloadMs, intervalMs);
    if (frame !== this.frame) {
      // Cada tiron de la liana se nota; el ultimo, algo mas.
      if (this.frame >= 0 && frame > 0) this.pulse(this.squash, frame === DRAWN_FRAME ? 200 : 120);
      this.show(frame);
    }
    const t = this.scene.time.now / 1000;
    for (const { spot, image } of this.leaves) image.setRotation(spot.angle + leafSway(spot, t));
    this.setWear(sling.hp / slingshotMaxHp(sling));
    this.applySquash();
  }

  /** Hasta donde se toca: sin las puntas de la horquilla, que en una fila de ellos tapan la base del carril de detras. */
  override contains(x: number, y: number): boolean {
    const w = this.cellWidth;
    return this.holder.active && Math.abs(x - this.base.x) <= 0.46 * w && y >= this.base.y - 0.78 * w && y <= this.base.y + 0.06 * w;
  }

  /** Suelta la liana: se va hacia delante, vuelve cimbreandose y deja caer un par de hojas. */
  launch(): void {
    if (!this.holder.active) return;
    const { forward, stretch, angle, ms } = SLINGSHOT_LOOK.release;
    this.show(0);
    this.scene.tweens.killTweensOf(this.figure);
    this.figure.setPosition(this.cellWidth * forward, 0).setScale(1 - stretch, 1 + stretch).setAngle(angle);
    this.scene.tweens.add({ targets: this.figure, x: 0, scaleX: 1, scaleY: 1, angle: 0, duration: ms, ease: 'Elastic.Out', easeParams: [1.1, 0.4] });
    const unit = slingshotScale(this.cellWidth) / artInv();
    const out = { x: this.base.x + (SLINGSHOT_SIZE.outX - SLINGSHOT_SIZE.footX) * unit, y: this.base.y - (SLINGSHOT_SIZE.footY - SLINGSHOT_SIZE.outY) * unit };
    this.fx.ring(out.x, out.y, this.cellWidth * 0.24, 0xe8ffb0, this.holder.depth + 0.6, 170, 0.5);
    this.fx.leaves(out.x, out.y, 2);
  }

  /** Infundido con `element`: el fogonazo de la disparadora, y la liana, la vaina y las hojas cambian de color. */
  infuse(element: ElementType): void {
    this.element = element;
    this.show(Math.max(0, this.frame));
    for (const { image } of this.leaves) image.setTexture(swayLeafTexture(element));
    this.scene.tweens.killTweensOf(this.figure);
    this.figure.setPosition(0, 0).setAngle(0).setScale(1.18, 0.78);
    this.scene.tweens.add({ targets: this.figure, scaleX: 1, scaleY: 1, duration: 560, ease: 'Elastic.Out', easeParams: [1.1, 0.5] });
    this.flash(110);
    infuseBurst(this.fx, element, this.base, this.cellWidth, this.holder.depth);
    this.startAura();
  }

  protected override stop(): void {
    this.aura?.remove();
    this.aura = undefined;
    super.stop();
  }

  private show(frame: number): void {
    this.frame = frame;
    this.body.setTexture(slingshotTexture(frame, this.element, this.look));
  }

  /** El de fuego suelta brasas y el de hielo, copos, por donde cuelga la liana. */
  private startAura(): void {
    if (!this.element || this.element === 'shield' || this.aura) return;
    const fire = this.element === 'fire';
    const delay = this.fx.ambientDelay(SLINGSHOT_LOOK.auraEveryMs);
    this.aura = this.scene.time.addEvent({
      delay,
      startAt: Math.random() * delay,
      loop: true,
      callback: () => {
        const x = this.base.x + Phaser.Math.FloatBetween(-0.22, 0.28) * this.cellWidth;
        const y = this.base.y - this.cellWidth * Phaser.Math.FloatBetween(0.55, 0.85);
        if (fire) this.fx.ember(x, y);
        else this.fx.flake(x, y);
      },
    });
  }
}
