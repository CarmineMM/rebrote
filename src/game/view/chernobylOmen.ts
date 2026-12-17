/**
 * Chernobyl preparandose a la derecha del jardin (T-080): `ChernobylOmen`, el `BossOmen` de su brote. Aviva su metal mientras
 * se prepara (`setProgress`: el calor le sube y da martillazos cada poco), lanza una gota al rojo al agujero de la tropa que
 * acelera (`zap`), grita a su escolta (`command`) y, al empezar la ronda final, baja pesado hasta el agujero de su carril
 * (`leapTo`). Mismo papel que `MorrisOmen` y los demas.
 */
import * as Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { panAt } from '../audio/voices';
import { BOARD } from '../config/balance';
import type { BoardPoint } from '../core/board';
import { BossBubble } from './bossBubble';
import { CHERNOBYL_DESIGN, type ChernobylDesign } from './chernobylArt';
import { ChernobylFigure } from './chernobylFigure';
import { CHERNOBYL_TEX } from './chernobylTextures';
import { CHERNOBYL_LOOK } from './chernobylView';
import { OMEN_LEAP_MS, OMEN_SPOT } from './creeperView';
import type { Effects } from './effects';
import { DEPTH, SCENERY, entityDepth, perspective } from './layout';
import { TEX, artInv } from './textures';
import { text } from '../../i18n';

/** Lo que hace mientras se prepara: cada cuanto da un martillazo y lo que se le sube el calor con lo preparado. */
const OMEN = { hammerEveryMs: 1700, size: 0.9 } as const;

interface Pulse {
  v: number;
}

export class ChernobylOmen {
  private readonly figure: ChernobylFigure;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly aura: Phaser.GameObjects.Image | null = null;
  private readonly scale: number;
  private readonly ground: { x: number; y: number };
  private readonly cellWidth: number;
  private progress = 0;
  private readonly hammer: Pulse = { v: 0 };
  private timer?: Phaser.Time.TimerEvent;
  private bubble: BossBubble | null = null;
  private done = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    progress: number,
    appear: boolean,
    design: ChernobylDesign = CHERNOBYL_DESIGN,
  ) {
    this.progress = progress;
    this.ground = perspective.toScreen(OMEN_SPOT);
    this.cellWidth = perspective.cellWidthAt(OMEN_SPOT);
    this.scale = (this.cellWidth / CHERNOBYL_LOOK.unitsPerCell) * CHERNOBYL_LOOK.size * OMEN.size;
    const depth = entityDepth(this.ground.y);
    this.shadow = scene.add
      .image(this.ground.x, this.ground.y, TEX.shadow)
      .setDisplaySize(this.cellWidth * 1.9, this.cellWidth * 0.36)
      .setDepth(depth - 0.6);
    if (fx.quality.glows) {
      this.aura = scene.add
        .image(this.ground.x, this.ground.y - this.cellWidth * 0.6, CHERNOBYL_TEX.heat)
        .setDisplaySize(this.cellWidth * 3, this.cellWidth * 2.4)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0.15)
        .setDepth(depth - 0.4);
    }
    this.figure = new ChernobylFigure(scene, fx, design, this.ground.x, this.ground.y);
    this.figure.holder.setDepth(depth).setScale(this.scale);
    this.timer = scene.time.addEvent({ delay: fx.ambientDelay(OMEN.hammerEveryMs), loop: true, callback: () => this.strike() });
    if (appear) {
      this.figure.holder.setScale(this.scale * 0.2).setAlpha(0);
      scene.tweens.add({ targets: this.figure.holder, scaleX: this.scale, scaleY: this.scale, alpha: 1, duration: 560, ease: 'Back.Out' });
      fx.dirt(this.ground.x, this.ground.y, 14);
      fx.embers(this.ground.x, this.ground.y - this.cellWidth * 0.5, 12);
      fx.glow(this.ground.x, this.ground.y - this.cellWidth * 0.6, this.cellWidth * 2.2, CHERNOBYL_LOOK.glow, depth + 1, 600);
      scene.time.delayedCall(640, () => this.say(text().chernobyl.preparing, 3800));
    }
  }

  contains(x: number, y: number): boolean {
    return !this.done && this.figure.holder.active && this.figure.holder.getBounds().contains(x, y);
  }

  /** Lo que lleva preparado (0 a 1): se le sube el calor. Mientras, respira en su sitio. */
  setProgress(progress: number): void {
    if (this.done) return;
    this.progress += (progress - this.progress) * 0.06;
    const now = this.scene.time.now;
    this.figure.pose(now / 900, 0, 0.3 * this.hammer.v, 0, Phaser.Math.Clamp(this.progress, 0, 1));
    this.figure.setFace(this.hammer.v > 0.4 ? 'melt' : 'idle');
    this.figure.holder.setY(this.ground.y - Math.sin(this.hammer.v * Math.PI) * this.cellWidth * 0.08);
    this.aura?.setAlpha(0.12 + 0.3 * Phaser.Math.Clamp(this.progress, 0, 1) + 0.05 * Math.sin(now / 300));
    if (this.bubble?.alive) {
      const top = this.figure.point(this.figure.rig.bubble);
      this.bubble.follow(top.x, top.y);
    }
  }

  /** Acelera a una tropa que sale: una gota al rojo vuela de su metal al agujero de su carril. */
  zap(lane: number): void {
    if (this.done) return;
    this.pulse(this.hammer, 360);
    const from = this.figure.point(this.figure.rig.pour);
    const hole = { x: SCENERY.holeX, y: lane + 0.6 };
    const to = perspective.toScreen(hole);
    const width = perspective.cellWidthAt(hole);
    const lift = Math.max(60, Math.abs(to.y - from.y) * 0.5 + 40);
    const drop = this.scene.add
      .image(from.x, from.y, CHERNOBYL_TEX.drop)
      .setScale(this.scale * 2 * artInv())
      .setDepth(DEPTH.pollen - 2);
    const path = { t: 0 };
    this.scene.tweens.add({
      targets: path,
      t: 1,
      duration: 460,
      ease: 'Quad.In',
      onUpdate: () => {
        const u = path.t;
        drop.setPosition(from.x + (to.x - from.x) * u, from.y + (to.y - from.y) * u - Math.sin(u * Math.PI) * lift);
      },
      onComplete: () => {
        drop.destroy();
        this.fx.glow(to.x, to.y, width * 1.1, CHERNOBYL_LOOK.glow, DEPTH.highlight + 1, 360);
        this.fx.embers(to.x, to.y, 4);
      },
    });
  }

  /** Manda a su escolta: un martillazo y lo dice. */
  command(line: string): void {
    if (this.done) return;
    this.say(line, 2800);
    this.strike();
  }

  /** Empieza el combate: baja pesado hasta los pies de `foot` (el agujero de su carril) y desaparece al llegar. */
  leapTo(foot: BoardPoint, durationMs = OMEN_LEAP_MS): void {
    if (this.done) return;
    this.done = true;
    this.stopIdle();
    this.bubble?.close();
    const holder = this.figure.holder;
    const from = { x: holder.x, y: this.ground.y };
    const to = perspective.toScreen(foot);
    const toScale = (perspective.cellWidthAt(foot) / CHERNOBYL_LOOK.unitsPerCell) * CHERNOBYL_LOOK.size;
    const path = { t: 0 };
    this.fx.dirt(from.x, from.y, 12);
    this.scene.tweens.add({
      targets: path,
      t: 1,
      duration: durationMs,
      ease: 'Sine.InOut',
      onUpdate: () => {
        const u = path.t;
        const k = this.scale + (toScale - this.scale) * u;
        holder
          .setPosition(from.x + (to.x - from.x) * u, from.y + (to.y - from.y) * u - Math.sin(u * Math.PI) * this.cellWidth * 0.6)
          .setScale(k)
          .setDepth(entityDepth(from.y + (to.y - from.y) * u));
        this.shadow.setPosition(from.x + (to.x - from.x) * u, from.y + (to.y - from.y) * u);
      },
      onComplete: () => {
        this.fx.dirt(to.x, to.y, 16);
        this.fx.embers(to.x, to.y, 8);
        holder.destroy();
        this.shadow.destroy();
      },
    });
    this.fadeAura();
  }

  /** Deja de verse sin combate (la partida acabo o se reinicio): se encoge y se desvanece. */
  vanish(): void {
    if (this.done) return;
    this.done = true;
    this.stopIdle();
    this.bubble?.close();
    const holder = this.figure.holder;
    this.fx.smoke(holder.x, holder.y - this.cellWidth * 0.6, 4);
    this.scene.tweens.add({ targets: holder, scaleX: 0, scaleY: 0, alpha: 0, duration: 300, ease: 'Back.In', onComplete: () => holder.destroy() });
    this.scene.tweens.add({ targets: this.shadow, alpha: 0, duration: 300, onComplete: () => this.shadow.destroy() });
    this.fadeAura();
  }

  /** Un martillazo: se encoge un poco y le saltan chispas del metal. */
  private strike(): void {
    if (this.done || !this.figure.holder.active) return;
    this.pulse(this.hammer, 420);
    const at = this.figure.point(this.figure.rig.pour);
    this.fx.embers(at.x, at.y, 4);
  }

  private say(line: string, lifeMs: number): void {
    if (this.done) return;
    sfx.play('chernobylTalk', panAt(OMEN_SPOT.x, BOARD.columns));
    this.bubble?.close();
    this.bubble = new BossBubble(this.scene, this.fx, line, CHERNOBYL_LOOK.bubble, lifeMs);
    const top = this.figure.point(this.figure.rig.bubble);
    this.bubble.follow(top.x, top.y);
  }

  private pulse(value: Pulse, durationMs: number): void {
    this.scene.tweens.killTweensOf(value);
    value.v = 1;
    this.scene.tweens.add({ targets: value, v: 0, duration: durationMs, ease: 'Quad.Out' });
  }

  private stopIdle(): void {
    this.timer?.remove();
    this.timer = undefined;
  }

  private fadeAura(): void {
    const aura = this.aura;
    if (!aura) return;
    this.scene.tweens.add({ targets: aura, alpha: 0, duration: 300, onComplete: () => aura.destroy() });
  }
}
