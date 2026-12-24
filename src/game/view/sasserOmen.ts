/**
 * Sasser asomado a la derecha del jardin (T-101): `SasserOmen`, el `BossOmen` de su brote. Se le ve en las rondas con reinicios (de la 5 a la
 * 7) y en la suya hasta que entra. Entre cuenta y cuenta descansa con las luces apagadas; al contar se yergue y las enciende (`setFight`, que
 * le llega de `RebootStage`, como a su vista en la pelea). Con todo preparado (`setProgress`) frunce las cejas. Al empezar su pelea salta al
 * agujero de su carril (`leapTo`). Hasta T-101 era una sombra sin cara (T-100).
 */
import * as Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { panAt } from '../audio/voices';
import { BOARD } from '../config/balance';
import type { BoardPoint } from '../core/board';
import type { RebootFightStage } from '../core/rebootFight';
import { reducedMotion } from '../reducedMotion';
import { BossBubble } from './bossBubble';
import { OMEN_LEAP_MS } from './creeperView';
import type { Effects } from './effects';
import { DEPTH, SCENERY, entityDepth, perspective } from './layout';
import { SASSER_DESIGN, type SasserDesign } from './sasserArt';
import { SasserFigure } from './sasserFigure';
import { SASSER_TEX } from './sasserTextures';
import { SASSER_LOOK } from './sasserView';
import { TEX, artInv } from './textures';
import { text } from '../../i18n';

/**
 * Donde se asoma: las ocho luces caben en 16:9, por debajo del letrero de la ronda en 568 x 320, y el cuerpo, a la derecha de los agujeros.
 * Va por detras de todas las tropas (`depthY`, el fondo del primer carril), que salen por delante. `near`: desde cuanto de lo preparado
 * se le ve a punto de salir (la ronda 7).
 */
export const SASSER_OMEN = { spot: { x: 10.55, y: 1.02 }, depthY: 0.2, size: 0.84, near: 0.66 } as const;

interface Pulse {
  v: number;
}

export class SasserOmen {
  private readonly figure: SasserFigure;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly still = reducedMotion();
  private readonly scale: number;
  private readonly ground: { x: number; y: number };
  private readonly cellWidth: number;
  private readonly up: Pulse = { v: 0 };
  private stage: RebootFightStage = 'walk';
  private near: boolean;
  private bubble: BossBubble | null = null;
  private done = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    progress: number,
    appear: boolean,
    design: SasserDesign = SASSER_DESIGN,
  ) {
    const { spot, depthY, size, near } = SASSER_OMEN;
    this.near = progress >= near;
    this.ground = perspective.toScreen(spot);
    this.cellWidth = perspective.cellWidthAt(spot);
    this.scale = (this.cellWidth / SASSER_LOOK.unitsPerCell) * SASSER_LOOK.size * size;
    const depth = entityDepth(perspective.toScreen({ x: spot.x, y: depthY }).y);
    this.shadow = scene.add
      .image(this.ground.x + 34 * this.scale, this.ground.y, TEX.shadow)
      .setDisplaySize(this.cellWidth * 1.8, this.cellWidth * 0.32)
      .setDepth(depth - 0.6);
    this.figure = new SasserFigure(scene, fx, design, this.ground.x, this.ground.y, this.still);
    this.figure.holder.setDepth(depth).setScale(this.scale);
    if (appear) {
      this.figure.holder.setScale(this.scale * 0.2).setAlpha(0);
      scene.tweens.add({ targets: this.figure.holder, scaleX: this.scale, scaleY: this.scale, alpha: 1, duration: 620, ease: 'Back.Out' });
      fx.dirt(this.ground.x, this.ground.y, 8);
      scene.time.delayedCall(700, () => this.say(text().sasser.preparing, 3400));
    }
    this.pose();
  }

  contains(x: number, y: number): boolean {
    return !this.done && this.figure.contains(x, y);
  }

  /** Lo que lleva preparado (0 a 1). Se llama en cada fotograma: tambien lo pone en postura. */
  setProgress(progress: number): void {
    if (this.done) return;
    this.near = progress >= SASSER_OMEN.near;
    this.pose();
    this.followBubble();
  }

  /** Si cuenta y cuantas luces le quedan, segun el estado. Sin `animate` (al cargar una partida), ya en su postura. */
  setFight(stage: RebootFightStage, lights: number, animate: boolean): void {
    if (this.done) return;
    this.figure.setLights(lights, animate);
    if (stage === this.stage) return;
    this.stage = stage;
    const up = stage === 'count' ? 1 : 0;
    const { rise, crouch } = SASSER_LOOK.moveMs;
    this.scene.tweens.killTweensOf(this.up);
    if (!animate) this.up.v = up;
    else this.scene.tweens.add({ targets: this.up, v: up, duration: up ? rise : crouch, ease: up && !this.still ? 'Back.Out' : 'Sine.InOut' });
  }

  /** Acelera a lo que sale por `lane`: una chispa vuela de su cabeza al agujero. */
  zap(lane: number): void {
    if (this.done) return;
    const from = this.figure.face();
    const hole = { x: SCENERY.holeX, y: lane + 0.6 };
    const to = perspective.toScreen(hole);
    const width = perspective.cellWidthAt(hole);
    const lift = Math.max(50, Math.abs(to.y - from.y) * 0.4 + 30);
    const spark = this.scene.add.image(from.x, from.y, SASSER_TEX.star).setScale(this.scale * artInv()).setDepth(DEPTH.pollen - 2);
    const path = { t: 0 };
    this.scene.tweens.add({
      targets: path,
      t: 1,
      duration: 420,
      ease: 'Quad.In',
      onUpdate: () => {
        const u = path.t;
        spark.setPosition(from.x + (to.x - from.x) * u, from.y + (to.y - from.y) * u - Math.sin(u * Math.PI) * lift);
      },
      onComplete: () => {
        spark.destroy();
        this.fx.groundRing(to.x, to.y, width * 1.1, width * 0.36, SASSER_LOOK.amber, DEPTH.groundFx + 1, 340);
      },
    });
  }

  /** Manda a su escolta: lo dice. */
  command(line: string): void {
    this.say(line, 2800);
  }

  /** Empieza el combate: salta hasta los pies de `foot` (el agujero de su carril) y se mete en el. */
  leapTo(foot: BoardPoint, durationMs = OMEN_LEAP_MS): void {
    if (this.done) return;
    this.done = true;
    this.bubble?.close();
    const holder = this.figure.holder;
    const from = { x: holder.x, y: this.ground.y };
    const to = perspective.toScreen(foot);
    const toScale = (perspective.cellWidthAt(foot) / SASSER_LOOK.unitsPerCell) * SASSER_LOOK.size;
    const path = { t: 0 };
    this.scene.tweens.add({
      targets: path,
      t: 1,
      duration: durationMs,
      ease: 'Sine.InOut',
      onUpdate: () => {
        const u = path.t;
        const y = from.y + (to.y - from.y) * u;
        holder
          .setPosition(from.x + (to.x - from.x) * u, y - Math.sin(u * Math.PI) * this.cellWidth * 0.8)
          .setScale(this.scale + (toScale - this.scale) * u)
          .setDepth(entityDepth(y));
        this.shadow.setPosition(holder.x, y);
      },
      onComplete: () => {
        this.fx.dirt(to.x, to.y, 12);
        this.figure.dispose();
        this.shadow.destroy();
      },
    });
  }

  /** Deja de verse sin combate (la partida acabo o se reinicio): se encoge y se desvanece. */
  vanish(): void {
    if (this.done) return;
    this.done = true;
    this.bubble?.close();
    this.scene.tweens.add({ targets: this.figure.holder, scaleX: 0, scaleY: 0, alpha: 0, duration: 300, ease: 'Back.In', onComplete: () => this.figure.dispose() });
    this.scene.tweens.add({ targets: this.shadow, alpha: 0, duration: 300, onComplete: () => this.shadow.destroy() });
  }

  private pose(): void {
    this.figure.pose({ up: this.up.v, phase: 0, walk: 0, hurt: 0, bite: 0, dizzy: 0, rage: this.near ? 1 : 0 });
    this.figure.setFace(this.stage === 'count' ? 'count' : this.near ? 'angry' : 'idle');
  }

  private say(line: string, lifeMs: number): void {
    if (this.done) return;
    sfx.play('sasserTalk', panAt(SASSER_OMEN.spot.x, BOARD.columns));
    this.bubble?.close();
    this.bubble = new BossBubble(this.scene, this.fx, line, SASSER_LOOK.bubble, lifeMs);
    this.followBubble();
  }

  private followBubble(): void {
    if (!this.bubble?.alive) return;
    const top = this.figure.bubbleAt();
    this.bubble.follow(top.x, top.y);
  }
}
