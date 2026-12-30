/**
 * La antiaerea en pantalla (T-118, `AntiairView`): mira al cielo, se inclina hacia lo que vuela por sus carriles y, al tirar, el fruto se estira,
 * suelta el chorro y se queda encogido hasta que se vuelve a llenar.
 *
 * Lo que hace como cualquier cosa montada (los mordiscos, dormirse, recolocarse) es de `gadgetView.ts`; el chorro, de `jetView.ts`; el
 * movimiento, de `motion.ts`. No decide nada: las reglas son de `core/antiair.ts`.
 */
import * as Phaser from 'phaser';
import { antiairMaxHp, type Antiair } from '../../core/antiair';
import type { Cell } from '../../core/board';
import type { Effects } from '../effects';
import type { CarriedLook } from '../fusionDragView';
import { GadgetView } from '../gadgetView';
import type { ScreenPoint } from '../perspective';
import { artInv } from '../textures';
import { CUCUMBER_DESIGN, CUCUMBER_PLANTS, type FruitSpot } from './designs';
import { CUCUMBER_SIZE, FRUIT_SIZE } from './kit';
import { fruitFor, fruitShape, leanTo } from './motion';
import { CUCUMBER_TEX } from './textures';

export const CUCUMBER_LOOK = {
  /** Ancho de la textura en pantalla, en anchos de casilla. */
  width: 1.1,
  /** Lo deprisa que se inclina hacia su blanco (por segundo). */
  follow: 9,
  /** Lo que se mece el fruto en reposo (radianes) y lo que tarda (s). */
  sway: 0.035,
  swayS: 2.6,
  /** Dormida: lo que se vence cada fruto. */
  asleepLean: 0.5,
} as const;

const ORIGIN = { x: CUCUMBER_SIZE.footX / CUCUMBER_SIZE.width, y: CUCUMBER_SIZE.footY / CUCUMBER_SIZE.height };
const PLANT = CUCUMBER_PLANTS[CUCUMBER_DESIGN];

/** Escala de su textura en una casilla de ancho `cellWidth`. */
export function cucumberScale(cellWidth: number): number {
  return ((cellWidth * CUCUMBER_LOOK.width) / CUCUMBER_SIZE.width) * artInv();
}

/** En la mano, para sembrarla desde su carta o recolocarla. */
export function carriedCucumber(): CarriedLook {
  return { texture: CUCUMBER_TEX.whole, footY: ORIGIN.y, scaleFor: cucumberScale };
}

/** Lo que cambia como se ve sin ser suyo. */
export interface AntiairNow {
  /** Lo que tarda en recargar ahora, con su impulso y A toda marcha. */
  readonly intervalMs: number;
  /** A quien apunta, en pantalla. Null si no vuela nadie. */
  readonly aim: ScreenPoint | null;
}

interface Fruit {
  readonly spot: FruitSpot;
  readonly image: Phaser.GameObjects.Image;
  readonly phase: number;
}

export class AntiairView extends GadgetView {
  readonly kind = 'antiair';
  private readonly fruits: readonly Fruit[];
  /** El que dispara: con uno solo, siempre el. */
  private active = 0;
  private lean = 0;

  constructor(scene: Phaser.Scene, fx: Effects, cell: Cell, antiair: Antiair, sprout: boolean, now: AntiairNow) {
    super(scene, fx, cell, (cellWidth) => ({ texture: CUCUMBER_TEX.back, origin: ORIGIN, scale: cucumberScale(cellWidth) }), sprout);
    const scale = cucumberScale(this.cellWidth);
    this.fruits = PLANT.fruits.map((spot, i) => {
      const at = this.place(spot.x, spot.y);
      const image = scene.add.image(at.x, at.y, CUCUMBER_TEX.fruit('ready')).setOrigin(FRUIT_SIZE.rootX / FRUIT_SIZE.width, FRUIT_SIZE.rootY / FRUIT_SIZE.height);
      return { spot, image, phase: cell.col * 0.7 + cell.lane * 1.3 + i * 2 };
    });
    const front = scene.add.image(0, 0, CUCUMBER_TEX.front).setOrigin(ORIGIN.x, ORIGIN.y).setScale(scale);
    this.figure.add([...this.fruits.map(({ image }) => image), front]);
    this.tinted.push(...this.fruits.map(({ image }) => image), front);
    this.sync(antiair, now);
  }

  /** Sigue a la del estado: lo lleno que esta el fruto que tiro, hacia donde mira y lo gastada que esta. */
  sync(antiair: Antiair, { intervalMs, aim }: AntiairNow): void {
    if (!this.holder.active) return;
    const { now, delta } = { now: this.scene.time.now / 1000, delta: this.scene.game.loop.delta / 1000 };
    const { spot: aiming } = this.fruits[this.active];
    const root = this.rootOf(aiming);
    const wanted = this.asleep ? CUCUMBER_LOOK.asleepLean : aim ? leanTo(aim.x - root.x, root.y - aim.y, PLANT.maxLean + Math.abs(aiming.tilt)) - aiming.tilt : 0;
    this.lean = Phaser.Math.Linear(this.lean, Phaser.Math.Clamp(wanted, -PLANT.maxLean, this.asleep ? wanted : PLANT.maxLean), Math.min(1, CUCUMBER_LOOK.follow * delta));
    this.fruits.forEach(({ spot, image, phase }, i) => {
      const shape = fruitShape(i === this.active ? antiair.reloadMs : 0, intervalMs);
      const sway = this.asleep ? 0 : Math.sin((now * Math.PI * 2) / CUCUMBER_LOOK.swayS + phase);
      const scale = cucumberScale(this.cellWidth) * spot.size;
      image
        .setTexture(CUCUMBER_TEX.fruit(this.asleep ? 'asleep' : shape.face))
        .setRotation(spot.tilt + (i === this.active || this.asleep ? this.lean : 0) + sway * CUCUMBER_LOOK.sway)
        .setScale(shape.wide * scale * (1 - sway * 0.012), shape.tall * scale * (1 + sway * 0.018));
    });
    this.setWear(antiair.hp / antiairMaxHp(antiair));
    this.applySquash();
  }

  /** Suelta el chorro hacia `aim`, `lanes` carriles mas alla del suyo. Devuelve su boca, en pantalla: de ahi sale. */
  shoot(aim: ScreenPoint, lanes: number): ScreenPoint {
    this.active = fruitFor(PLANT.fruits, lanes);
    const { spot } = this.fruits[this.active];
    const root = this.rootOf(spot);
    this.lean = Phaser.Math.Clamp(leanTo(aim.x - root.x, root.y - aim.y, PLANT.maxLean + Math.abs(spot.tilt)) - spot.tilt, -PLANT.maxLean, PLANT.maxLean);
    const angle = spot.tilt + this.lean;
    const reach = (FRUIT_SIZE.rootY - FRUIT_SIZE.mouthY) * spot.size * this.unit();
    const mouth = { x: root.x + Math.sin(angle) * reach, y: root.y - Math.cos(angle) * reach };
    this.pulse(this.squash, 260);
    this.fx.juice(mouth.x, mouth.y, 7);
    this.fx.ring(mouth.x, mouth.y, this.cellWidth * 0.3, 0xe8ffb0, this.holder.depth + 0.6, 190, 0.7);
    return mouth;
  }

  /** Hasta donde se toca: el fruto y sus hojas, sin las esquinas. */
  override contains(x: number, y: number): boolean {
    const w = this.cellWidth;
    return this.holder.active && Math.abs(x - this.base.x) <= 0.44 * w && y >= this.base.y - 0.95 * w && y <= this.base.y + 0.06 * w;
  }

  /** Es una planta: suelta hojas y jugo, no astillas. */
  protected override chips(x: number, y: number, count: number): void {
    this.fx.leaves(x, y, count);
    if (count > 3) this.fx.juice(x, y, count);
  }

  private unit(): number {
    return cucumberScale(this.cellWidth) / artInv();
  }

  /** Un punto de su dibujo, desde los pies. */
  private place(x: number, y: number): ScreenPoint {
    return { x: (x - CUCUMBER_SIZE.footX) * this.unit(), y: (y - CUCUMBER_SIZE.footY) * this.unit() };
  }

  private rootOf(spot: FruitSpot): ScreenPoint {
    const at = this.place(spot.x, spot.y);
    return { x: this.base.x + at.x, y: this.base.y + at.y };
  }
}
