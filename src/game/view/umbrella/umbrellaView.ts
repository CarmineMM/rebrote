/**
 * El paraguas de Ada puesto sobre una pieza (T-119, `UmbrellaView`): se abre al cubrir, se hunde con cada golpe, pierde un gajo por cada
 * varilla rota y, al romperse, salta en pedazos.
 *
 * Solo pinta lo que dice el estado (`sync`): cuantas varillas le quedan y donde va, que cambia si lo de debajo gana canones. El palo va detras de
 * la pieza y la copa, delante. Todo con el reloj y los tweens de la escena: la pausa lo congela.
 */
import * as Phaser from 'phaser';
import type { Cell } from '../../core/board';
import { reducedMotion } from '../../reducedMotion';
import type { Effects } from '../effects';
import { entityDepth } from '../layout';
import type { ScreenPoint } from '../perspective';
import { PLANT_LOOK, plantPlacement } from '../plantView';
import { artInv } from '../textures';
import { UMBRELLA_DESIGN, UMBRELLA_SHAPES } from './designs';
import { CANOPY_SIZE, POLE_FOOT } from './kit';
import type { UmbrellaSpot } from './spots';
import { POLE_SIZE, UMBRELLA_TEX } from './textures';

const LOOK = {
  open: { ms: 420, from: 0.25 },
  /** Lo que se hunde y se aplasta con un golpe. */
  knock: { ms: 320, drop: 9, squash: 0.18, wide: 0.07 },
  sway: { angle: 1.1, ms: 2600 },
  scrap: { ms: 620, side: 0.7, up: 0.4 },
  colors: { spark: 0xfff2c0, tin: 0xdfe7ee },
} as const;

const SHAPE = UMBRELLA_SHAPES[UMBRELLA_DESIGN];

/** Donde pinta la copa sobre los pies `foot` de lo que cubre; `unit`, los pixeles de pantalla de uno de diseno. */
export function canopyPoint(foot: ScreenPoint, unit: number, spot: UmbrellaSpot): ScreenPoint {
  return { x: foot.x + spot.x * unit, y: foot.y - (spot.up - SHAPE.sink) * unit };
}

/** Pone en `image` la copa entera sobre lo que hay en `cell`: el fantasma al apuntar con su carta. */
export function placeCanopy(image: Phaser.GameObjects.Image, cell: Cell, spot: UmbrellaSpot, left: number): void {
  const { screen, cellWidth } = plantPlacement(cell);
  const at = canopyPoint(screen, cellWidth / 160, spot);
  image
    .setTexture(UMBRELLA_TEX.canopy(left))
    .setOrigin(CANOPY_SIZE.cx / CANOPY_SIZE.width, CANOPY_SIZE.cy / CANOPY_SIZE.height)
    .setPosition(at.x, at.y)
    .setRotation(SHAPE.tilt)
    .setScale((cellWidth / 160) * SHAPE.size * artInv())
    .setDepth(entityDepth(screen.y) + 0.3);
}

export class UmbrellaView {
  private readonly canopy: Phaser.GameObjects.Image;
  private readonly pole: Phaser.GameObjects.Image;
  private readonly foot: ScreenPoint;
  private readonly cellWidth: number;
  private readonly unit: number;
  private readonly grow = { v: 1 };
  private readonly knock = { v: 0 };
  private readonly at: { x: number; up: number };
  private readonly still = reducedMotion();
  private readonly phase: number;
  private flash?: Phaser.Time.TimerEvent;
  private goal: UmbrellaSpot;
  private lifted = false;
  private gone = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    cell: Cell,
    spot: UmbrellaSpot,
    private left: number,
    opening: boolean,
  ) {
    const { screen, cellWidth } = plantPlacement(cell);
    this.foot = screen;
    this.cellWidth = cellWidth;
    this.unit = cellWidth / 160;
    this.goal = spot;
    this.at = { ...spot };
    this.phase = (cell.lane * 0.37 + cell.col * 0.21) * Math.PI * 2;
    this.pole = scene.add.image(screen.x + POLE_FOOT.x * this.unit, screen.y + POLE_FOOT.y * this.unit, UMBRELLA_TEX.pole).setDepth(entityDepth(screen.y) - 0.2);
    this.pole.setOrigin(POLE_SIZE.cx / POLE_SIZE.width, POLE_SIZE.footY / POLE_SIZE.height);
    this.canopy = scene.add.image(0, 0, UMBRELLA_TEX.canopy(left));
    placeCanopy(this.canopy, cell, spot, left);
    if (opening) this.open();
    this.place();
  }

  /** Se abre de golpe: sube por su palo, se estira y suelta un brillo. Tambien al cambiar uno gastado por uno nuevo. */
  open(): void {
    if (this.gone) return;
    this.scene.tweens.killTweensOf(this.grow);
    this.grow.v = 0;
    this.scene.tweens.add({ targets: this.grow, v: 1, duration: LOOK.open.ms, ease: 'Back.Out', easeParams: [2.2] });
    this.scene.time.delayedCall(LOOK.open.ms * 0.45, () => {
      if (this.gone) return;
      const { x, y } = this.canopy;
      this.fx.ring(x, y - this.cellWidth * 0.1, this.cellWidth * 1.15, LOOK.colors.tin, this.canopy.depth + 0.1, 300, 0.8);
      this.fx.sparkles(x, y - this.cellWidth * 0.2, 5);
    });
    this.fx.dirt(this.pole.x, this.pole.y, 5);
  }

  /** En cada fotograma: las varillas que le quedan, donde va y si lo de debajo esta en la mano. */
  sync(left: number, spot: UmbrellaSpot, lifted: boolean): void {
    if (this.gone) return;
    if (left > this.left) {
      this.left = left;
      this.canopy.setTexture(UMBRELLA_TEX.canopy(left));
      this.open();
    } else if (left < this.left) this.loseTo(left);
    if (spot.x !== this.goal.x || spot.up !== this.goal.up) {
      this.goal = spot;
      this.scene.tweens.add({ targets: this.at, x: spot.x, up: spot.up, duration: 300, ease: 'Back.Out' });
    }
    if (lifted !== this.lifted) {
      this.lifted = lifted;
      this.scene.tweens.add({ targets: [this.canopy, this.pole], alpha: lifted ? PLANT_LOOK.liftedAlpha : 1, duration: 140 });
    }
    this.place();
  }

  /** Paro algo: destella, se hunde y salta chispa de chapa. */
  hit(): void {
    if (this.gone) return;
    this.scene.tweens.killTweensOf(this.knock);
    this.knock.v = 1;
    this.scene.tweens.add({ targets: this.knock, v: 0, duration: LOOK.knock.ms, ease: 'Bounce.Out' });
    const { x, y } = this.top();
    this.fx.ring(x, y, this.cellWidth * 0.8, LOOK.colors.spark, this.canopy.depth + 0.1, 240, 0.9);
    this.fx.scrap(x, y, 5);
    this.flash?.remove();
    this.canopy.setTintMode(Phaser.TintModes.FILL).setTint(0xffffff);
    this.flash = this.scene.time.delayedCall(60, () => this.canopy.clearTint().setTintMode(Phaser.TintModes.MULTIPLY));
  }

  /** Se rompio: saltan los gajos que quedaban y cae el palo. */
  shatter(): void {
    if (this.gone) return;
    const { x, y } = this.top();
    for (let i = 0; i < Math.max(2, this.left); i++) this.dropScrap(i);
    this.fx.scrap(x, y, 16);
    this.fx.ring(x, y, this.cellWidth * 1.3, LOOK.colors.spark, this.canopy.depth + 0.1, 320, 1);
    this.leave({ angle: 24, y: this.canopy.y + this.cellWidth * 0.2, alpha: 0, duration: 260, ease: 'Quad.In' }, 70);
  }

  /** Se va con lo de debajo: arrancado, recolocado o destruido. */
  vanish(): void {
    this.leave({ y: this.canopy.y - this.cellWidth * 0.35, alpha: 0, duration: 300, ease: 'Quad.In' }, -14);
  }

  private loseTo(left: number): void {
    for (let i = left; i < this.left; i++) this.dropScrap(i);
    this.left = left;
    if (left > 0) this.canopy.setTexture(UMBRELLA_TEX.canopy(left));
  }

  /** Un gajo que sale dando vueltas hacia un lado y cae al suelo. */
  private dropScrap(i: number): void {
    const side = i % 2 === 0 ? 1 : -1;
    const from = { x: this.canopy.x + side * this.cellWidth * 0.3, y: this.canopy.y };
    const { ms, side: far, up } = LOOK.scrap;
    const scrap = this.scene.add.image(from.x, from.y, UMBRELLA_TEX.scrap).setScale(this.unit * SHAPE.size * artInv()).setDepth(this.canopy.depth + 0.2);
    this.scene.tweens.add({ targets: scrap, x: from.x + side * this.cellWidth * far * (0.7 + (i % 3) * 0.2), angle: side * (this.still ? 30 : 260), duration: ms, ease: 'Sine.Out' });
    this.scene.tweens.chain({
      targets: scrap,
      tweens: [
        { y: from.y - this.cellWidth * up, duration: ms * 0.35, ease: 'Quad.Out' },
        { y: this.foot.y, duration: ms * 0.65, ease: 'Quad.In' },
        { alpha: 0, delay: 160, duration: 260 },
      ],
      onComplete: () => scrap.destroy(),
    });
  }

  private leave(canopy: { y: number; angle?: number; alpha: number; duration: number; ease: string }, poleAngle: number): void {
    if (this.gone) return;
    this.gone = true;
    this.flash?.remove();
    this.canopy.clearTint();
    this.scene.tweens.killTweensOf([this.grow, this.knock, this.at, this.canopy, this.pole]);
    this.scene.tweens.add({ targets: this.canopy, ...canopy, onComplete: () => this.canopy.destroy() });
    this.scene.tweens.add({ targets: this.pole, angle: poleAngle, alpha: 0, duration: canopy.duration + 80, ease: 'Quad.In', onComplete: () => this.pole.destroy() });
  }

  private top(): ScreenPoint {
    return { x: this.canopy.x, y: this.canopy.y - 34 * this.unit };
  }

  /** Copa y palo, segun se abre, se hunde y se mece. El palo llega siempre hasta la copa. */
  private place(): void {
    const { knock, sway, open } = LOOK;
    const grown = open.from + (1 - open.from) * this.grow.v;
    const at = canopyPoint(this.foot, this.unit, { x: POLE_FOOT.x + (this.at.x - POLE_FOOT.x) * grown, up: this.at.up * grown });
    const y = at.y + this.knock.v * knock.drop * this.unit;
    const size = this.unit * SHAPE.size * artInv();
    const swing = this.still ? 0 : Math.sin((this.scene.time.now / sway.ms) * Math.PI * 2 + this.phase) * sway.angle;
    this.canopy
      .setPosition(at.x, y)
      .setScale(size * Math.max(0.1, this.grow.v) * (1 + this.knock.v * knock.wide), size * (0.4 + 0.6 * grown) * (1 - this.knock.v * knock.squash))
      .setAngle(Phaser.Math.RadToDeg(SHAPE.tilt) + swing);
    const [dx, dy] = [at.x - this.pole.x, y - 34 * this.unit - this.pole.y];
    this.pole.setRotation(Math.atan2(dx, -dy)).setScale(this.unit * artInv(), (Math.hypot(dx, dy) / (POLE_SIZE.footY - POLE_SIZE.topY)) * artInv());
  }
}

