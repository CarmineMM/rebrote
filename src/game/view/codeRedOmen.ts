/**
 * Code Red asomado a la derecha del jardin (T-089): `CodeRedOmen`, el `BossOmen` de su brote, desde la ronda 4. En las rondas 4 a 6
 * asoma a medias de su ola; en la 7 y la 8 esta arriba del todo, con las cejas fruncidas y la ola agitada (`setProgress`). Manda una
 * salpicadura al agujero de cada carril que acelera (`zap`), grita a su escolta (`command`) y, al empezar su pelea, la ola lo lleva
 * al agujero del suyo (`leapTo`). Mismo papel que `ChernobylOmen` y los demas.
 */
import * as Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { panAt } from '../audio/voices';
import { BOARD } from '../config/balance';
import type { BoardPoint } from '../core/board';
import { BossBubble } from './bossBubble';
import { CODE_RED_DESIGN, type CodeRedDesign } from './codeRedArt';
import { CodeRedFigure } from './codeRedFigure';
import { CODE_RED_TEX } from './codeRedTextures';
import { CODE_RED_LOOK } from './codeRedView';
import { OMEN_LEAP_MS, OMEN_SPOT } from './creeperView';
import type { Effects } from './effects';
import { DEPTH, SCENERY, entityDepth, perspective } from './layout';
import { TEX, artInv } from './textures';
import { text } from '../../i18n';

/**
 * `near`, desde cuanto de lo preparado (`bossLoadProgress`) se le ve a punto de salir: las tres primeras de sus cuatro rondas son el
 * 75 %, asi que es la ronda 7. Antes asoma de `peek.from` a `peek.to` de su altura.
 */
const OMEN = { size: 0.86, near: 0.75, peek: { from: 0.34, to: 0.62 }, callEveryMs: 2600, nearCallEveryMs: 1500 } as const;

/** Lo alto que asoma con `progress` preparado (0 a 1): a medias hasta la ronda 7 y arriba del todo desde ella. */
export function omenHeight(progress: number): number {
  if (progress >= OMEN.near) return 1;
  return OMEN.peek.from + ((OMEN.peek.to - OMEN.peek.from) * Math.max(0, progress)) / OMEN.near;
}

interface Pulse {
  v: number;
}

export class CodeRedOmen {
  private readonly figure: CodeRedFigure;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly scale: number;
  private readonly ground: { x: number; y: number };
  private readonly cellWidth: number;
  private height: number;
  private near: boolean;
  private nextCall = 0;
  private readonly call: Pulse = { v: 0 };
  private bubble: BossBubble | null = null;
  private done = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    progress: number,
    appear: boolean,
    design: CodeRedDesign = CODE_RED_DESIGN,
  ) {
    this.height = omenHeight(progress);
    this.near = progress >= OMEN.near;
    this.ground = perspective.toScreen(OMEN_SPOT);
    this.cellWidth = perspective.cellWidthAt(OMEN_SPOT);
    this.scale = (this.cellWidth / CODE_RED_LOOK.unitsPerCell) * CODE_RED_LOOK.size * OMEN.size;
    const depth = entityDepth(this.ground.y);
    this.shadow = scene.add
      .image(this.ground.x, this.ground.y, TEX.shadow)
      .setDisplaySize(this.cellWidth * 2, this.cellWidth * 0.36)
      .setDepth(depth - 0.6);
    this.figure = new CodeRedFigure(scene, fx, design, this.ground.x, this.ground.y);
    this.figure.holder.setDepth(depth).setScale(this.scale);
    this.nextCall = scene.time.now + OMEN.callEveryMs;
    if (appear) {
      this.figure.holder.setScale(this.scale * 0.2).setAlpha(0);
      scene.tweens.add({ targets: this.figure.holder, scaleX: this.scale, scaleY: this.scale, alpha: 1, duration: 620, ease: 'Back.Out' });
      this.splash(1.8);
      scene.time.delayedCall(700, () => this.say(text().codeRed.preparing, 3600));
    }
    this.pose();
  }

  contains(x: number, y: number): boolean {
    return !this.done && this.figure.holder.active && this.figure.holder.getBounds().contains(x, y);
  }

  /** Lo que lleva preparado (0 a 1): asoma mas y, desde la ronda 7, se agita. Se llama en cada fotograma. */
  setProgress(progress: number): void {
    if (this.done) return;
    this.near = progress >= OMEN.near;
    this.height += (omenHeight(progress) - this.height) * 0.05;
    const now = this.scene.time.now;
    if (now >= this.nextCall) {
      this.nextCall = now + this.fx.ambientDelay(this.near ? OMEN.nearCallEveryMs : OMEN.callEveryMs);
      this.pulse(this.near ? 620 : 900);
      if (this.near) this.splash(1.5);
    }
    this.pose();
    this.followBubble();
  }

  /** Acelera a lo que sale por `lane`: una salpicadura vuela de su cresta al agujero. */
  zap(lane: number): void {
    if (this.done) return;
    const from = this.figure.face();
    const hole = { x: SCENERY.holeX, y: lane + 0.6 };
    const to = perspective.toScreen(hole);
    const width = perspective.cellWidthAt(hole);
    const lift = Math.max(50, Math.abs(to.y - from.y) * 0.4 + 30);
    const drop = this.scene.add
      .image(from.x, from.y, CODE_RED_TEX.snore)
      .setScale(this.scale * 0.8 * artInv())
      .setDepth(DEPTH.pollen - 2);
    const path = { t: 0 };
    this.scene.tweens.add({
      targets: path,
      t: 1,
      duration: 420,
      ease: 'Quad.In',
      onUpdate: () => {
        const u = path.t;
        drop.setPosition(from.x + (to.x - from.x) * u, from.y + (to.y - from.y) * u - Math.sin(u * Math.PI) * lift);
      },
      onComplete: () => {
        drop.destroy();
        this.fx.groundRing(to.x, to.y, width * 1.1, width * 0.36, CODE_RED_LOOK.foam, DEPTH.groundFx + 1, 340);
        this.fx.mist(to.x, to.y, 2);
      },
    });
  }

  /** Manda a su escolta: se estira y lo dice. */
  command(line: string): void {
    if (this.done) return;
    this.say(line, 2800);
    this.pulse(700);
    this.splash(1.6);
  }

  /** Empieza el combate: la ola lo lleva hasta los pies de `foot` (el agujero de su carril) y se mete en el. */
  leapTo(foot: BoardPoint, durationMs = OMEN_LEAP_MS): void {
    if (this.done) return;
    this.done = true;
    this.bubble?.close();
    const holder = this.figure.holder;
    const from = { x: holder.x, y: this.ground.y };
    const to = perspective.toScreen(foot);
    const toScale = (perspective.cellWidthAt(foot) / CODE_RED_LOOK.unitsPerCell) * CODE_RED_LOOK.size;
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
          .setPosition(from.x + (to.x - from.x) * u, y - Math.sin(u * Math.PI) * this.cellWidth * 0.5)
          .setScale(this.scale + (toScale - this.scale) * u)
          .setDepth(entityDepth(y));
        this.shadow.setPosition(holder.x, y);
        this.height += (1 - this.height) * 0.2;
        this.pose();
      },
      onComplete: () => {
        this.fx.dirt(to.x, to.y, 12);
        this.fx.mist(to.x, to.y, 6);
        holder.destroy();
        this.shadow.destroy();
      },
    });
  }

  /** Deja de verse sin combate (la partida acabo o se reinicio): se encoge y se desvanece. */
  vanish(): void {
    if (this.done) return;
    this.done = true;
    this.bubble?.close();
    const holder = this.figure.holder;
    this.splash(1.4);
    this.scene.tweens.add({ targets: holder, scaleX: 0, scaleY: 0, alpha: 0, duration: 300, ease: 'Back.In', onComplete: () => holder.destroy() });
    this.scene.tweens.add({ targets: this.shadow, alpha: 0, duration: 300, onComplete: () => this.shadow.destroy() });
  }

  private pose(): void {
    this.figure.pose({ tide: this.height, phase: 0, walk: 0, hurt: 0, bite: 0, call: this.call.v, rage: this.near ? 1 : 0 });
    this.figure.setFace(this.call.v > 0.35 && this.near ? 'bite' : this.near ? 'angry' : 'idle');
  }

  private splash(cells: number): void {
    const width = this.cellWidth * cells;
    this.fx.groundRing(this.ground.x, this.ground.y, width, width * 0.32, CODE_RED_LOOK.foam, this.shadow.depth - 0.1, 460);
    this.fx.mist(this.ground.x, this.ground.y - this.cellWidth * 0.2, 3);
  }

  private say(line: string, lifeMs: number): void {
    if (this.done) return;
    sfx.play('codeRedTalk', panAt(OMEN_SPOT.x, BOARD.columns));
    this.bubble?.close();
    this.bubble = new BossBubble(this.scene, this.fx, line, CODE_RED_LOOK.bubble, lifeMs);
    this.followBubble();
  }

  private followBubble(): void {
    if (!this.bubble?.alive) return;
    const top = this.figure.bubbleAt(this.height);
    this.bubble.follow(top.x, top.y);
  }

  private pulse(durationMs: number): void {
    this.scene.tweens.killTweensOf(this.call);
    this.call.v = 1;
    this.scene.tweens.add({ targets: this.call, v: 0, duration: durationMs, ease: 'Quad.Out' });
  }
}
