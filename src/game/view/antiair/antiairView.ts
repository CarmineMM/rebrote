/**
 * La antiaerea en pantalla (T-118, `AntiairView`): coloca las piezas de su diseno en cada fotograma, se vence hacia lo que vuela por sus carriles y
 * suelta sus espinas.
 *
 * Lo que hace como cualquier cosa montada (los mordiscos, dormirse, recolocarse) es de `gadgetView.ts`; lo que lanza, de `jetView.ts`; como se mueve,
 * de su diseno (`pose`). No decide nada: las reglas son de `core/antiair.ts`.
 */
import * as Phaser from 'phaser';
import { ANTIAIR } from '../../config/balance';
import { antiairMaxHp, type Antiair } from '../../core/antiair';
import type { Cell } from '../../core/board';
import type { Effects } from '../effects';
import type { CarriedLook } from '../fusionDragView';
import { GadgetView } from '../gadgetView';
import type { ScreenPoint } from '../perspective';
import { artInv } from '../textures';
import { ANTIAIR_DESIGNS, ANTIAIR_LOOK } from './catalog';
import { aimTo, shotSide, type Moment, type Part, type ShotSide } from './design';
import { ANTIAIR_SIZE, ANTIAIR_TEX } from './textures';

/** Lo ancha que es una casilla en las medidas de los disenos. */
const CELL_UNITS = 160;

const LOOK = {
  /** Lo deprisa que se vence hacia su blanco (por segundo). */
  follow: 9,
  /** Desde donde mira, sobre los pies, en pixeles de diseno. */
  headUp: 70,
} as const;

const DESIGN = ANTIAIR_DESIGNS[ANTIAIR_LOOK];
const originOf = ({ width, height, cx, cy }: Part) => ({ x: cx / width, y: cy / height });

/** Pixeles de pantalla por pixel de diseno en una casilla de ancho `cellWidth`. */
export const antiairUnit = (cellWidth: number): number => cellWidth / CELL_UNITS;

/** Escala de sus texturas en una casilla de ancho `cellWidth`. */
export function antiairScale(cellWidth: number): number {
  return antiairUnit(cellWidth) * artInv();
}

/** En la mano, para sembrarla desde su carta o recolocarla. */
export function carriedAntiair(): CarriedLook {
  return { texture: ANTIAIR_TEX.whole, footY: ANTIAIR_SIZE.footY / ANTIAIR_SIZE.height, scaleFor: antiairScale };
}

/** Lo que cambia como se ve sin ser suyo. */
export interface AntiairNow {
  /** Lo que tarda en recargar ahora, con su impulso y A toda marcha. */
  readonly intervalMs: number;
  /** A quien apunta, en pantalla. Null si no vuela nadie. */
  readonly aim: ScreenPoint | null;
}

export class AntiairView extends GadgetView {
  readonly kind = 'antiair';
  /** Una imagen por pieza puesta. La primera es `body`; si un momento pone menos, las que sobran se esconden. */
  private readonly images: Phaser.GameObjects.Image[];
  private readonly phase: number;
  private aim = 0;
  private side: ShotSide = 0;

  constructor(scene: Phaser.Scene, fx: Effects, cell: Cell, antiair: Antiair, sprout: boolean, now: AntiairNow) {
    const [first] = DESIGN.pose({ sinceMs: ANTIAIR.fireIntervalMs, everyMs: ANTIAIR.fireIntervalMs, aim: 0, side: 0, t: 0, asleep: false });
    super(scene, fx, cell, (cellWidth) => ({ texture: ANTIAIR_TEX.part(first.part), origin: originOf(DESIGN.parts[first.part]), scale: antiairScale(cellWidth) }), sprout);
    this.images = [this.body];
    // Que no se mezan todas a la vez.
    this.phase = cell.col * 0.7 + cell.lane * 1.3;
    this.sync(antiair, now);
  }

  /** Sigue a la del estado: lo que lleva recargado, hacia donde mira y lo gastada que esta. */
  sync(antiair: Antiair, { intervalMs, aim }: AntiairNow): void {
    if (!this.holder.active) return;
    const wanted = aim && !this.asleep ? this.aimAt(aim) : 0;
    this.aim = Phaser.Math.Linear(this.aim, wanted, Math.min(1, (LOOK.follow * this.scene.game.loop.delta) / 1000));
    this.place(this.moment(Math.max(0, intervalMs - antiair.reloadMs), intervalMs));
    this.setWear(antiair.hp / antiairMaxHp(antiair));
    this.applySquash();
  }

  /** Tira a `aim`, `lanes` carriles mas alla del suyo. Devuelve de donde sale, en pantalla. */
  shoot(aim: ScreenPoint, lanes: number): ScreenPoint {
    this.aim = this.aimAt(aim);
    this.side = shotSide(DESIGN, this.aim, lanes);
    const { x, y } = DESIGN.mouth(this.moment(0, ANTIAIR.fireIntervalMs));
    const mouth = { x: this.base.x + x * this.unit(), y: this.base.y + y * this.unit() };
    this.pulse(this.squash, 260);
    this.fx.leaves(mouth.x, mouth.y, 2);
    this.fx.ring(mouth.x, mouth.y, this.cellWidth * 0.32, 0xffd98a, this.holder.depth + 0.6, 190, 0.75);
    return mouth;
  }

  /** Hasta donde se toca: el cepo y sus hojas, sin las esquinas ni las puntas de las espinas. */
  override contains(x: number, y: number): boolean {
    const w = this.cellWidth;
    return this.holder.active && Math.abs(x - this.base.x) <= 0.44 * w && y >= this.base.y - 0.9 * w && y <= this.base.y + 0.06 * w;
  }

  /** Es una planta: suelta hojas y jugo, no astillas. */
  protected override chips(x: number, y: number, count: number): void {
    this.fx.leaves(x, y, count);
    if (count > 3) this.fx.juice(x, y, count);
  }

  private moment(sinceMs: number, everyMs: number): Moment {
    return { sinceMs, everyMs, aim: this.aim, side: this.side, t: this.scene.time.now / 1000 + this.phase, asleep: this.asleep };
  }

  private place(now: Moment): void {
    const placed = DESIGN.pose(now);
    const unit = this.unit();
    const scale = antiairScale(this.cellWidth);
    placed.forEach(({ part, x, y, angle = 0, sx = 1, sy = 1, alpha = 1 }, i) => {
      const image = this.imageAt(i);
      const key = ANTIAIR_TEX.part(part);
      if (image.texture.key !== key) {
        const origin = originOf(DESIGN.parts[part]);
        image.setTexture(key).setOrigin(origin.x, origin.y);
      }
      image.setPosition(x * unit, y * unit).setRotation(angle).setScale(sx * scale, sy * scale).setAlpha(alpha).setVisible(true);
    });
    for (let i = placed.length; i < this.images.length; i++) this.images[i].setVisible(false);
  }

  private imageAt(i: number): Phaser.GameObjects.Image {
    const known = this.images[i];
    if (known) return known;
    // Sin textura suya todavia: `place` le pone la de su pieza y su eje.
    const image = this.scene.add.image(0, 0, ANTIAIR_TEX.whole);
    this.images.push(image);
    this.tinted.push(image);
    this.figure.add(image);
    return image;
  }

  private aimAt({ x, y }: ScreenPoint): number {
    return aimTo(x - this.base.x, this.base.y - LOOK.headUp * this.unit() - y);
  }

  private unit(): number {
    return antiairUnit(this.cellWidth);
  }
}
