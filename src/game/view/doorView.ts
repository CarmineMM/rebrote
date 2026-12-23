/**
 * Una puerta en el cesped, en pantalla (T-093): su marca, levantarse del suelo, abrirse, soltar a alguien y el portazo final.
 *
 * En la preparacion, la casilla marcada con la puerta transparente encima; al empezar el ataque se levanta, y un segundo antes de la
 * primera tropa la hoja se abre y suelta su luz. Sale del estado (`DoorPose`), asi que una partida cargada a medias se ve igual;
 * `DoorStage` la mueve. Las de Nimda (T-094) tiemblan antes de que se asome (`knock`) y se cierran para siempre con dos tablas (`boardUp`).
 *
 * Va detras de quien sale: apoya hacia media casilla, y las tropas y las plantas, un poco mas adelante. La trampilla (PU-06, b) va en el
 * suelo, aplastada por la perspectiva, y solo su tapa se levanta. El brillo que late, solo con `quality.glows`: en Bajo quedan la
 * marca, la puerta y la luz pintada en el suelo.
 */
import * as Phaser from 'phaser';
import type { Cell } from '../core/board';
import { DOOR_DESIGN, DOOR_HINGE, DOOR_SIZE, type DoorDesign } from './doorArt';
import { DOOR_TEX } from './doorTextures';
import type { Effects } from './effects';
import { DEPTH, entityDepth, perspective } from './layout';
import { cellBox } from './slagView';
import { TEX, artInv } from './textures';

export const DOOR_LOOK = {
  unitsPerCell: 160,
  /** Donde apoya dentro de su carril: por detras de las plantas (0,62) y las tropas (0,64). */
  footY: 0.56,
  /** Tamano de las que van de pie: asi no llegan a los pies de lo que hay en el carril de atras. */
  standing: 0.9,
  /** La puerta transparente de la preparacion: lo que se ve, como poco y como mucho, y lo que tarda en latir. */
  ghost: { min: 0.55, max: 0.85, beatMs: 1500 },
  markMs: 360,
  /** Al sembrar delante, la marca salta a su casilla nueva. */
  slideMs: 240,
  riseMs: 420,
  swingMs: 460,
  slamMs: 150,
  sinkMs: 280,
  /** El destello al salir alguien y el temblor de la hoja, en pixeles de diseno. */
  flashMs: 420,
  shake: 5,
  /** Tiembla entera cuando Nimda va a asomarse: en pixeles de diseno y cada cuanto va y viene. */
  rattle: { by: 4, beatMs: 14 },
  /**
   * Al perderla Nimda: cuando da el portazo (el ya esta dentro), cuando cae cada tabla, lo que se ven y lo que tardan en caerse. `y`, el
   * centro de las tablas sobre el umbral, en pixeles de diseno.
   */
  boards: { slamAt: 120, at: [430, 640], punchMs: 110, holdMs: 1_300, y: 62 },
} as const;

/** Como esta una puerta: marcada (`marked`), levantada y cerrada (`raised`) o abierta de par en par (`ajar`). */
export type DoorPose = 'marked' | 'raised' | 'ajar';

interface Pulse {
  v: number;
}

const LILAC = 0xb79cf0;

export class DoorView {
  private readonly mark: Phaser.GameObjects.Image;
  private readonly spill: Phaser.GameObjects.Image;
  private readonly inside: Phaser.GameObjects.Image;
  private readonly leaf: Phaser.GameObjects.Image;
  private readonly frame: Phaser.GameObjects.Image;
  private readonly halo: Phaser.GameObjects.Image | null;
  /** De 0 a 1: la marca que aparece, la puerta que se levanta, la hoja que se abre, el destello y el temblor. */
  private readonly grow: Pulse = { v: 1 };
  private readonly rise: Pulse = { v: 0 };
  private readonly swing: Pulse = { v: 0 };
  private readonly flash: Pulse = { v: 0 };
  private readonly shake: Pulse = { v: 0 };
  private readonly rattle: Pulse = { v: 0 };
  /** Columnas que le faltan para llegar a su casilla, al empujarla. */
  private readonly slide: Pulse = { v: 0 };
  private cell: Cell;
  private pose: DoorPose;
  private leaving = false;
  /** Las tablas de `boardUp`. */
  private readonly planks: Phaser.GameObjects.Image[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    cell: Cell,
    pose: DoorPose,
    animate: boolean,
    private readonly design: DoorDesign = DOOR_DESIGN,
  ) {
    this.cell = cell;
    this.pose = pose;
    const { stand, flat } = DOOR_SIZE;
    const hinge = DOOR_HINGE[design];
    const piece = (texture: string) => scene.add.image(0, 0, texture).setOrigin(0.5, hinge.standing ? stand.footY / stand.height : 0.5);
    this.mark = scene.add.image(0, 0, DOOR_TEX.mark).setDepth(DEPTH.groundFx + 1);
    this.spill = scene.add.image(0, 0, DOOR_TEX.spill).setDepth(DEPTH.groundFx + 1.1);
    this.inside = piece(DOOR_TEX.inside(design));
    this.leaf = scene.add.image(0, 0, DOOR_TEX.leaf(design)).setOrigin(hinge.x, hinge.y);
    this.frame = piece(DOOR_TEX.frame(design));
    this.halo = fx.quality.glows ? scene.add.image(0, 0, TEX.glow).setTint(LILAC).setBlendMode(Phaser.BlendModes.ADD) : null;
    this.unitsHigh = hinge.standing ? stand.height : flat.height;
    this.size = hinge.standing ? DOOR_LOOK.standing : 1;
    this.rise.v = pose === 'marked' ? 0 : 1;
    this.swing.v = pose === 'ajar' ? 1 : 0;
    if (animate) {
      this.grow.v = 0;
      this.tween(this.grow, 1, DOOR_LOOK.markMs, 'Back.Out');
      const at = this.center();
      fx.dirt(at.x, at.y, 5);
    }
    this.render();
  }

  private readonly unitsHigh: number;
  private readonly size: number;

  /** En cada fotograma: donde esta y como. Lo que cambia, se anima. */
  sync(cell: Cell, pose: DoorPose): void {
    if (cell.col !== this.cell.col || cell.lane !== this.cell.lane) {
      this.slide.v += this.cell.col - cell.col;
      this.cell = cell;
      this.scene.tweens.killTweensOf(this.slide);
      this.tween(this.slide, 0, DOOR_LOOK.slideMs, 'Back.Out');
      const at = this.center();
      this.fx.dirt(at.x, at.y, 6);
    }
    if (pose !== this.pose) {
      this.pose = pose;
      if (pose !== 'marked' && this.rise.v < 1) this.raise();
      if (pose === 'ajar') this.open();
    }
    this.render();
  }

  /** Se levanta del suelo, cerrada, con un golpe de tierra. */
  private raise(): void {
    this.scene.tweens.killTweensOf(this.rise);
    this.rise.v = 0;
    this.tween(this.rise, 1, DOOR_LOOK.riseMs, 'Back.Out');
    const at = this.center();
    this.fx.clods(at.x, at.y, 6);
    this.fx.dirt(at.x, at.y, 8);
  }

  /** La hoja se abre de par en par y sale la luz. */
  private open(): void {
    this.scene.tweens.killTweensOf(this.swing);
    this.tween(this.swing, 1, DOOR_LOOK.swingMs, 'Back.Out');
    this.burst(1.5);
  }

  /** Sale alguien: un destello y la hoja tiembla. */
  used(): void {
    this.burst(1.1);
    this.scene.tweens.killTweensOf(this.shake);
    this.shake.v = 1;
    this.tween(this.shake, 0, DOOR_LOOK.flashMs, 'Quad.Out');
  }

  /** Nimda se va a asomar por ella (T-094): tiembla entera durante `ms`, cada vez mas. */
  knock(ms: number): void {
    this.scene.tweens.killTweensOf(this.rattle);
    this.rattle.v = 0.4;
    this.scene.tweens.add({ targets: this.rattle, v: 1, duration: ms, ease: 'Quad.In', onComplete: () => (this.rattle.v = 0) });
  }

  /**
   * Nimda la pierde para siempre (T-094): portazo, dos tablas cruzadas a martillazos y, tras un respiro, se hunde con ellas y se destruye
   * sola. La casilla queda libre desde el portazo.
   */
  boardUp(): void {
    if (this.leaving) return;
    this.leaving = true;
    for (const pulse of [this.grow, this.rise, this.swing, this.rattle]) this.scene.tweens.killTweensOf(pulse);
    this.rattle.v = 0;
    this.rise.v = 1;
    const { slamAt, at, holdMs } = DOOR_LOOK.boards;
    this.scene.tweens.add({ targets: this.swing, v: 0, delay: slamAt, duration: DOOR_LOOK.slamMs, ease: 'Quad.In', onUpdate: () => this.render(), onComplete: () => this.thud(1.6) });
    at.forEach((delay, i) => this.scene.time.delayedCall(delay, () => this.nail(i === 1)));
    this.scene.time.delayedCall(at[1] + holdMs, () => this.fall());
  }

  /** El golpe del portazo: tierra, un anillo en el suelo y un temblor. */
  private thud(size: number): void {
    const at = this.center();
    const width = this.cellWidth();
    this.fx.dirt(at.x, at.y, 8);
    this.fx.groundRing(at.x, at.y, width * size, width * size * 0.46, LILAC, DEPTH.highlight + 1);
    this.shudder();
  }

  private shudder(): void {
    this.scene.tweens.killTweensOf(this.shake);
    this.shake.v = 1;
    this.scene.tweens.add({ targets: this.shake, v: 0, duration: DOOR_LOOK.sinkMs, onUpdate: () => this.render(), onComplete: () => this.render() });
  }

  /** Clava una tabla: cae grande sobre la puerta y se queda. */
  private nail(flip: boolean): void {
    const { punchMs, y } = DOOR_LOOK.boards;
    const foot = this.foot();
    const unit = (this.cellWidth() / DOOR_LOOK.unitsPerCell) * this.size;
    const art = unit * artInv();
    const plank = this.scene.add
      .image(foot.x, foot.y - y * unit, DOOR_TEX.plank)
      .setFlipX(flip)
      .setScale(art * 1.7)
      .setAlpha(0)
      .setDepth(this.depth() + 0.35 + this.planks.length * 0.05);
    this.planks.push(plank);
    this.scene.tweens.add({
      targets: plank,
      scale: art,
      alpha: 1,
      duration: punchMs,
      ease: 'Quad.In',
      onComplete: () => {
        this.fx.sparkles(plank.x, plank.y, 4);
        this.shudder();
      },
    });
  }

  /** Las tablas se sueltan solas, una hacia cada lado, y la puerta se hunde. */
  private fall(): void {
    const unit = this.cellWidth() / DOOR_LOOK.unitsPerCell;
    this.planks.forEach((plank, i) => {
      const side = i === 0 ? -1 : 1;
      this.scene.tweens.add({ targets: plank, x: plank.x + side * 26 * unit, y: plank.y + 52 * unit, angle: side * 50, alpha: 0, duration: 380, ease: 'Quad.In' });
    });
    this.scene.tweens.add({ targets: this.rise, v: 0, delay: 180, duration: DOOR_LOOK.sinkMs, ease: 'Back.In', onUpdate: () => this.render(), onComplete: () => this.destroy() });
  }

  private burst(size: number): void {
    const at = this.center();
    const width = this.cellWidth();
    this.scene.tweens.killTweensOf(this.flash);
    this.flash.v = 1;
    this.tween(this.flash, 0, DOOR_LOOK.flashMs, 'Quad.Out');
    this.fx.glow(at.x, at.y - width * 0.3, width * size, LILAC, this.depth() + 1, DOOR_LOOK.flashMs);
    this.fx.sparkles(at.x, at.y - width * 0.35, 5);
  }

  /** Se va: la marca se encoge; la puerta, ademas, da un portazo y se hunde. Despues se destruye sola. */
  leave(animate = true): void {
    if (this.leaving) return;
    this.leaving = true;
    if (!animate) {
      this.destroy();
      return;
    }
    for (const pulse of [this.grow, this.rise, this.swing, this.slide]) this.scene.tweens.killTweensOf(pulse);
    const onUpdate = () => this.render();
    const standing = this.pose !== 'marked';
    if (!standing) {
      this.scene.tweens.add({ targets: this.grow, v: 0, duration: DOOR_LOOK.sinkMs, ease: 'Back.In', onUpdate, onComplete: () => this.destroy() });
      return;
    }
    this.scene.tweens.add({ targets: this.swing, v: 0, duration: DOOR_LOOK.slamMs, ease: 'Quad.In', onUpdate, onComplete: () => this.slammed() });
  }

  private slammed(): void {
    this.thud(1.3);
    this.scene.tweens.add({ targets: this.rise, v: 0, delay: 160, duration: DOOR_LOOK.sinkMs, ease: 'Back.In', onUpdate: () => this.render(), onComplete: () => this.destroy() });
  }

  /** ¿Cae el punto de pantalla sobre la puerta o su casilla marcada? Para abrir su ficha. */
  contains(x: number, y: number): boolean {
    const box = cellBox(this.cell);
    if (Math.abs(x - box.x) > box.width / 2) return false;
    const top = this.pose === 'marked' || !DOOR_HINGE[this.design].standing ? box.y - box.height / 2 : this.foot().y - (DOOR_SIZE.stand.footY / DOOR_LOOK.unitsPerCell) * this.size * box.width;
    return y >= top && y <= box.y + box.height / 2;
  }

  /** ¿Es aun la marca de la preparacion? */
  isMarked(): boolean {
    return this.pose === 'marked';
  }

  /** Su casilla. */
  at(): Cell {
    return this.cell;
  }

  /** Lo alto de la puerta, en pantalla: de ahi sale lo que dice quien esta detras. */
  top(): { x: number; y: number } {
    const foot = this.foot();
    return { x: foot.x, y: foot.y - (DOOR_SIZE.stand.footY / DOOR_LOOK.unitsPerCell) * this.size * this.cellWidth() };
  }

  /** Lo que pisa, en pantalla: para saber que tapa a que al tocar. */
  footScreenY(): number {
    return this.foot().y;
  }

  private foot(): { x: number; y: number } {
    return perspective.toScreen({ x: this.cell.col + 0.5 + this.slide.v, y: this.cell.lane + DOOR_LOOK.footY });
  }

  private center(): { x: number; y: number } {
    const box = cellBox(this.cell);
    return { x: box.x, y: box.y };
  }

  private cellWidth(): number {
    return perspective.cellWidthAt({ x: this.cell.col + 0.5, y: this.cell.lane + DOOR_LOOK.footY });
  }

  private depth(): number {
    return entityDepth(this.foot().y);
  }

  private render(): void {
    const box = cellBox(this.cell);
    const foot = this.foot();
    const width = this.cellWidth();
    const unit = (width / DOOR_LOOK.unitsPerCell) * this.size;
    const flatten = box.height / box.width;
    const { swing, rise, grow } = this;
    const marked = this.pose === 'marked' && !(this.leaving && this.rise.v > 0);
    const beat = 0.5 + 0.5 * Math.sin((this.scene.time.now / DOOR_LOOK.ghost.beatMs) * Math.PI * 2);

    // La casilla marcada: entera en la preparacion y, al levantarse la puerta, se apaga.
    const shown = Math.max(0, grow.v);
    this.mark
      .setPosition(foot.x, box.y)
      .setDisplaySize(Math.max(1, box.width * 0.98 * shown), Math.max(1, box.height * 0.98 * shown))
      .setAlpha((marked ? 0.86 + 0.14 * beat : 0.4 * (1 - rise.v)) * Math.min(1, shown));

    const solid = marked ? DOOR_LOOK.ghost.min + (DOOR_LOOK.ghost.max - DOOR_LOOK.ghost.min) * beat : 1;
    const height = marked ? shown : Math.max(0, rise.v);
    const alpha = solid * Math.min(1, height * 1.4);
    const now = this.scene.time.now;
    const jitter = Math.sin(now / 18) * DOOR_LOOK.shake * this.shake.v * unit;
    // Antes de asomarse Nimda (T-094) tiembla entera, marco incluido.
    const rattle = Math.sin(now / DOOR_LOOK.rattle.beatMs) * DOOR_LOOK.rattle.by * this.rattle.v * unit;
    const hinge = DOOR_HINGE[this.design];
    const art = unit * artInv();
    const depth = this.depth();
    if (hinge.standing) {
      this.inside.setPosition(foot.x + rattle, foot.y).setScale(art, art * height).setDepth(depth);
      this.frame.setPosition(foot.x + rattle, foot.y).setScale(art, art * height).setDepth(depth + 0.2);
      const at = foot.x + (hinge.x - 0.5) * DOOR_SIZE.stand.width * unit + jitter + rattle;
      const wide = 1 + (hinge.open - 1) * swing.v;
      // Cerrada, dentro del marco; abierta, por delante, al otro lado de la bisagra.
      this.leaf.setPosition(at, foot.y).setScale(art * wide, art * height).setDepth(depth + (swing.v > 0.5 ? 0.3 : 0.1));
    } else {
      // En el suelo, por debajo de plantas y tropas; la tapa, al levantarse, de pie en el borde de atras.
      const grown = 0.6 + 0.4 * height;
      // En la preparacion, por debajo de la marca: es la marca la que tiene que leerse.
      const floor = DEPTH.groundFx + (marked ? 0.7 : 1.2);
      this.inside.setPosition(foot.x, box.y).setScale(art * grown, art * flatten * grown).setDepth(floor);
      this.frame.setPosition(foot.x, box.y).setScale(art * grown, art * flatten * grown).setDepth(floor + 0.2);
      const tall = flatten + (hinge.open - flatten) * swing.v;
      const back = box.y + (hinge.y - 0.5) * this.unitsHigh * unit * flatten * grown;
      this.leaf
        .setPosition(foot.x + jitter, back)
        .setScale(art * grown, art * tall * grown)
        .setDepth(swing.v > 0.4 ? entityDepth(back) : floor + 0.1);
    }
    this.inside.setAlpha(marked ? 0 : alpha);
    this.leaf.setAlpha(alpha);
    this.frame.setAlpha(alpha);

    // La luz: crece con la hoja y late despacio; al salir alguien, un golpe.
    const light = Math.max(0, Math.min(1, swing.v)) * Math.min(1, height);
    this.spill
      .setPosition(foot.x, foot.y + box.height * 0.3)
      .setDisplaySize(Math.max(1, box.width * 1.25), Math.max(1, box.height * 1.1))
      .setAlpha(light * (0.6 + 0.12 * beat + 0.28 * this.flash.v));
    this.halo
      ?.setPosition(foot.x, foot.y - width * (hinge.standing ? 0.38 : 0.2))
      .setDisplaySize(width * 1.5, width * 1.5)
      .setDepth(depth + 0.4)
      .setAlpha(light * (0.12 + 0.08 * beat + 0.4 * this.flash.v));
  }

  private tween(target: Pulse, v: number, duration: number, ease: string): void {
    this.scene.tweens.add({ targets: target, v, duration, ease });
  }

  destroy(): void {
    this.scene.tweens.killTweensOf([this.grow, this.rise, this.swing, this.flash, this.shake, this.rattle, this.slide]);
    for (const image of [this.mark, this.spill, this.inside, this.leaf, this.frame, this.halo, ...this.planks]) image?.destroy();
  }
}
