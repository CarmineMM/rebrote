/**
 * Vista de Code Red, la Marea Roja (T-089): `CodeRedView`, que cumple `EnemyView`. Sale del suelo en su ola y anda con ella; al bajar
 * la marea se tumba y ronca, y al subir la ola lo levanta (`turn`, CE-03). Tiembla un segundo antes de cada cambio (`warned`), grita
 * al sacar una oleada (`called`) y, enfurecido (CE-06), frunce las cejas y se agita. Habla en un bocadillo de espuma.
 *
 * No decide nada (ADR-0008): la marea se la dice `TideStage`, que la saca del estado y de los eventos de la ronda. `CODE_RED_LOOK`
 * guarda sus medidas. La de cuando se asoma, en `codeRedOmen.ts`; la orilla del cesped, en `tideView.ts`.
 */
import * as Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { panAt } from '../audio/voices';
import { BOARD } from '../config/balance';
import { isEnraged, type Enemy } from '../core/combat';
import type { TideStage } from '../core/tide';
import { BossBubble, type BubbleStyle } from './bossBubble';
import { CODE_RED_DESIGN, type CodeRedDesign } from './codeRedArt';
import { CodeRedFigure } from './codeRedFigure';
import type { Effects } from './effects';
import type { EnemyView } from './enemyView';
import { entityDepth, perspective } from './layout';
import { FLAME_SIZE, FROST_SIZE, TEX, artInv } from './textures';
import { text } from '../../i18n';

export const CODE_RED_LOOK = {
  unitsPerCell: 160,
  /** Donde apoya dentro de su carril: como el gusano. */
  footY: 0.64,
  size: 1,
  /** Lo que anda por casilla: medias vueltas de su ondular. */
  stepsPerCell: 3,
  /** Lo que tarda la ola en levantarlo y en dejarlo tumbado. */
  turnMs: { high: 720, low: 900 },
  /** Enfurecido: salpica espuma cada tanto (con `ambientDelay`). */
  rageSprayMs: 420,
  /** Bocadillo de espuma: fondo claro, borde granate y letra oscura. */
  bubble: {
    font: 'ui-rounded, "Nunito", system-ui, sans-serif',
    fontSize: 19,
    fontStyle: '800',
    bg: 0xfdeff0,
    bgAlpha: 0.97,
    edge: 0x7c2245,
    text: '#4a0f2a',
    cursor: false,
    corner: 12,
  } satisfies BubbleStyle,
  /** "¡Todos a la vez!" no lo dice en cada pleamar si acaba de hablar (ms de juego). */
  quietMs: 5_000,
  flame: { x: 10, y: -150, scale: 1.6 },
  frost: { x: 40, y: -60, scale: 1.3, angle: 30 },
  burnTint: 0x5a1e00,
  chillTint: 0x9fd0ff,
  /** Los tonos de su espuma y de su agua, para anillos y brillos. */
  foam: 0xfdd9e2,
  water: 0xa84470,
} as const;

interface Pulse {
  v: number;
}

export class CodeRedView implements EnemyView {
  private readonly figure: CodeRedFigure;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly flame: Phaser.GameObjects.Image;
  private readonly frost: Phaser.GameObjects.Image;
  private readonly footY: number;
  private boardX: number;
  private cellWidth: number;
  private scale: number;
  private walk = 1;
  private lastSync = 0;
  private lastX: number;
  private lastLine = -Infinity;
  private nextSpray = 0;
  private low = false;
  private burning = false;
  private chilled = false;
  private gone = false;
  private bubble: BossBubble | null = null;
  private flashTimer?: Phaser.Time.TimerEvent;
  /** La marea en pantalla: 1 alta, 0 baja. Va detras del estado, con su rebote. */
  private readonly tide: Pulse = { v: 1 };
  private readonly rise: Pulse = { v: 1 };
  private readonly hurt: Pulse = { v: 0 };
  private readonly bite: Pulse = { v: 0 };
  private readonly call: Pulse = { v: 0 };
  /** Tiembla antes de que cambie la marea. */
  private readonly shiver: Pulse = { v: 0 };
  /** Con voz (T-014): la galeria y el catalogo lo callan para no repetirla en cada propuesta. */
  voiced = true;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    enemy: Enemy,
    emerge: boolean,
    emergeDelayMs = 0,
    /** Otra propuesta que la del juego: la galeria `/proposals/jefes.html` pinta asi las que compara (CE-07). */
    design: CodeRedDesign = CODE_RED_DESIGN,
  ) {
    this.footY = enemy.lane + CODE_RED_LOOK.footY;
    this.boardX = enemy.x;
    this.lastX = enemy.x;
    const foot = { x: enemy.x, y: this.footY };
    const ground = perspective.toScreen(foot);
    this.cellWidth = perspective.cellWidthAt(foot);
    this.scale = (this.cellWidth / CODE_RED_LOOK.unitsPerCell) * CODE_RED_LOOK.size;
    const inv = artInv();
    this.shadow = scene.add.image(ground.x, ground.y, TEX.shadow);
    this.figure = new CodeRedFigure(scene, fx, design, ground.x, ground.y);
    this.flame = scene.add
      .image(CODE_RED_LOOK.flame.x, CODE_RED_LOOK.flame.y, TEX.flame)
      .setOrigin(0.5, FLAME_SIZE.footY / FLAME_SIZE.height)
      .setScale(CODE_RED_LOOK.flame.scale * inv)
      .setVisible(false);
    this.frost = scene.add
      .image(CODE_RED_LOOK.frost.x, CODE_RED_LOOK.frost.y, TEX.frost)
      .setOrigin(0.5, FROST_SIZE.footY / FROST_SIZE.height)
      .setScale(CODE_RED_LOOK.frost.scale * inv)
      .setAngle(CODE_RED_LOOK.frost.angle)
      .setVisible(false);
    this.figure.holder.add([this.frost, this.flame]);
    this.lastSync = scene.time.now;
    if (emerge) {
      this.rise.v = 0;
      this.figure.holder.setVisible(false);
      scene.time.delayedCall(emergeDelayMs, () => {
        if (!this.figure.holder.active || this.gone) return;
        this.figure.holder.setVisible(true);
        scene.tweens.add({ targets: this.rise, v: 1, duration: 700, ease: 'Back.Out' });
        fx.dirt(this.shadow.x, this.shadow.y, 10);
        this.splash(1.6);
      });
      scene.time.delayedCall(emergeDelayMs + 700, () => !this.gone && this.say(text().codeRed.entrance, 2600));
    }
    this.sync(enemy);
  }

  /**
   * Coloca y pone en postura a Code Red segun el estado, en cada fotograma. `stride`, para pintarlo andando sin moverse de su sitio
   * (la galeria): suma lo que "anda". En el tablero, 0.
   */
  sync(enemy: Enemy, stride = 0): void {
    const now = this.scene.time.now;
    const dt = Math.min(100, Math.max(0, now - this.lastSync));
    this.lastSync = now;
    this.boardX = enemy.x;
    const foot = { x: enemy.x, y: this.footY };
    const ground = perspective.toScreen(foot);
    this.cellWidth = perspective.cellWidthAt(foot);
    this.scale = (this.cellWidth / CODE_RED_LOOK.unitsPerCell) * CODE_RED_LOOK.size;
    const depth = entityDepth(ground.y);
    const x = enemy.x - stride;
    const moving = !this.low && enemy.attackMs === null && x !== this.lastX;
    if (dt > 0) {
      this.walk += ((moving ? 1 : 0) - this.walk) * (1 - Math.exp(-dt / 180));
      this.lastX = x;
    }
    const enraged = isEnraged(enemy);
    const rise = this.rise.v;
    const shiver = Math.sin(now / 24) * 3 * this.shiver.v;
    const grow = this.scale * (0.35 + 0.65 * rise);
    this.figure.holder
      .setPosition(ground.x + shiver * this.scale, ground.y + (1 - rise) * 40 * this.scale)
      .setScale(grow * (1 + this.hurt.v * 0.03), grow * (1 - this.hurt.v * 0.03))
      .setDepth(depth);
    this.shadow
      .setPosition(ground.x, ground.y)
      .setDisplaySize(this.cellWidth * 2.3, this.cellWidth * 0.4)
      .setAlpha(Math.min(1, rise))
      .setDepth(depth - 0.5);
    this.figure.pose({
      tide: this.tide.v,
      phase: x * CODE_RED_LOOK.stepsPerCell * Math.PI,
      walk: this.walk,
      hurt: this.hurt.v,
      bite: this.bite.v,
      call: this.call.v,
      rage: enraged ? 1 : 0,
    });
    if (!this.gone) {
      this.figure.setFace(this.hurt.v > 0.35 ? 'hurt' : this.low ? 'sleep' : this.bite.v > 0.2 || this.call.v > 0.2 ? 'bite' : enraged ? 'angry' : 'idle');
      if (enraged && !this.low && now >= this.nextSpray) {
        this.nextSpray = now + this.fx.ambientDelay(CODE_RED_LOOK.rageSprayMs);
        const at = this.figure.bubbleAt(1);
        this.fx.mist(at.x + (Math.random() - 0.3) * this.cellWidth, at.y + this.cellWidth * 0.3, 1);
      }
    }
    this.setBurning(enemy.burn !== null);
    this.setChilled(enemy.slow !== null);
    this.followBubble();
  }

  /** Como esta la marea, sin animarlo: al cargar una partida o al sacarlo en la galeria. */
  setTide(low: boolean): void {
    if (low === this.low) return;
    this.low = low;
    this.scene.tweens.killTweensOf(this.tide);
    this.tide.v = low ? 0 : 1;
  }

  /** Falta un segundo para que cambie: tiembla y salpica. */
  warned(): void {
    if (this.gone) return;
    this.scene.tweens.killTweensOf(this.shiver);
    this.shiver.v = 0;
    this.scene.tweens.add({ targets: this.shiver, v: 1, duration: 850, ease: 'Quad.In', onComplete: () => (this.shiver.v = 0) });
    this.fx.mist(this.shadow.x, this.shadow.y - this.cellWidth * 0.2, 3);
  }

  /** Cambio la marea: la ola lo levanta y grita, o se deshace, se tumba y se queda dormido. */
  turn(stage: TideStage): void {
    const low = stage === 'low';
    this.low = low;
    if (this.gone) return;
    this.scene.tweens.killTweensOf(this.tide);
    this.scene.tweens.add({ targets: this.tide, v: low ? 0 : 1, duration: CODE_RED_LOOK.turnMs[stage], ease: low ? 'Bounce.Out' : 'Back.Out' });
    this.splash(low ? 1.3 : 2);
    if (low) this.say(text().codeRed.sleep, 2400);
    else {
      this.pulse(this.call, 700);
      if (this.scene.time.now - this.lastLine >= CODE_RED_LOOK.quietMs) this.say(text().codeRed.highTide, 2200);
    }
  }

  /** Saca una oleada: se estira, grita y la espuma salta. */
  called(): void {
    if (this.gone) return;
    this.pulse(this.call, 520);
    this.splash(1.2);
  }

  /** Se enfurecio (CE-06): lo dice, con un anillo granate y espuma por todas partes. */
  enraged(): void {
    if (this.gone) return;
    this.pulse(this.call, 760);
    const at = this.figure.face();
    const depth = this.figure.holder.depth + 0.5;
    this.fx.ring(at.x, at.y, this.cellWidth * 2.6, CODE_RED_LOOK.water, depth, 560);
    this.fx.ring(at.x, at.y, this.cellWidth * 1.8, CODE_RED_LOOK.foam, depth, 420);
    this.fx.glow(at.x, at.y, this.cellWidth * 2.6, CODE_RED_LOOK.water, depth, 620);
    this.splash(2.2);
    this.say(text().codeRed.rage, 2600);
  }

  chomp(): void {
    if (this.gone) return;
    this.pulse(this.bite, 320);
  }

  spat(): void {}

  inhale(): void {}

  sang(): void {}

  hit(): void {
    // Dormido no abre los ojos con cada semilla: solo se le ve el destello.
    if (!this.low) this.pulse(this.hurt, 200);
    this.flash();
  }

  blasted(): void {
    this.pulse(this.hurt, 380);
    this.flash();
    this.splash(1);
  }

  frosted(): void {
    this.pulse(this.hurt, 300);
    this.flash(0xd8f3ff, 160);
    const at = this.figure.face();
    this.fx.frost(at.x, at.y, 6);
  }

  shoved(_fromX: number, _toX: number): void {
    this.frosted();
  }

  /** Derrotado: "Se retira... la marea...". La ola se deshace, el se hunde en ella y queda un charco que se seca. */
  die(): void {
    this.say(text().codeRed.die, 3000, true);
    this.stop();
    this.figure.setFace('hurt');
    this.scene.tweens.add({ targets: this.tide, v: 0, duration: 800, ease: 'Sine.In' });
    const holder = this.figure.holder;
    const pose = this.scene.time.addEvent({ delay: 16, loop: true, callback: () => holder.active && this.figure.pose({ tide: this.tide.v, phase: 0, walk: 0, hurt: 0.4, bite: 0, call: 0, rage: 0 }) });
    const puffs = this.scene.time.addEvent({ delay: 240, repeat: 5, callback: () => this.splash(1.2) });
    this.scene.tweens.add({
      targets: holder,
      scaleY: holder.scaleY * 0.12,
      scaleX: holder.scaleX * 1.15,
      alpha: 0,
      delay: 900,
      duration: 900,
      ease: 'Quad.In',
      onComplete: () => {
        pose.remove();
        puffs.remove();
        holder.destroy();
      },
    });
    this.fadeOut(this.shadow, 1700);
  }

  /** Salio del jardin por la izquierda: lo dice y la ola se lo lleva. */
  escape(): void {
    this.say(text().codeRed.escape, 2600, true);
    this.stop();
    const holder = this.figure.holder;
    this.scene.tweens.add({ targets: holder, x: holder.x - this.cellWidth * 1.4, alpha: 0, duration: 1400, ease: 'Quad.In', onComplete: () => holder.destroy() });
    this.fadeOut(this.shadow, 900);
  }

  /** Derrota del jugador (si sigue en pantalla): lo dice y salta en su ola. */
  cheer(): void {
    this.say(text().codeRed.cheer, 2600, true);
    this.stop();
    this.setTide(false);
    this.figure.setFace('bite');
    this.scene.tweens.add({ targets: this.call, v: { from: 0, to: 1 }, duration: 340, yoyo: true, repeat: -1 });
  }

  ground(): { x: number; y: number; cellWidth: number } {
    return { x: this.shadow.x, y: this.shadow.y, cellWidth: this.cellWidth };
  }

  contains(x: number, y: number): boolean {
    return !this.gone && this.figure.contains(x, y);
  }

  /** Dice una frase cualquiera en su bocadillo (la galeria y el catalogo). */
  taunt(line: string): void {
    this.say(line, 2400);
  }

  /** Salpica a su alrededor: espuma que salta y un anillo en el suelo de `cells` casillas de ancho. */
  private splash(cells: number): void {
    const { x, y } = this.shadow;
    const width = this.cellWidth * cells;
    this.fx.groundRing(x, y, width, width * 0.32, CODE_RED_LOOK.foam, this.shadow.depth - 0.1, 460);
    this.fx.mist(x - this.cellWidth * 0.5, y - this.cellWidth * 0.15, 3);
    this.fx.mist(x + this.cellWidth * 0.5, y - this.cellWidth * 0.15, 3);
  }

  private say(line: string, lifeMs: number, force = false): void {
    if (this.gone && !force) return;
    this.lastLine = this.scene.time.now;
    if (this.voiced) sfx.play('codeRedTalk', panAt(this.boardX, BOARD.columns));
    this.bubble?.close();
    this.bubble = new BossBubble(this.scene, this.fx, line, CODE_RED_LOOK.bubble, lifeMs);
    this.followBubble();
  }

  private followBubble(): void {
    if (!this.bubble?.alive) return;
    const top = this.figure.bubbleAt(this.tide.v);
    this.bubble.follow(top.x, top.y);
  }

  private setBurning(burning: boolean): void {
    if (burning === this.burning) return;
    this.burning = burning;
    this.flame.setVisible(burning && !this.gone);
    if (!this.flashTimer) this.applyRestingTint();
  }

  private setChilled(chilled: boolean): void {
    if (chilled === this.chilled) return;
    this.chilled = chilled;
    this.frost.setVisible(chilled && !this.gone);
    if (!this.flashTimer) this.applyRestingTint();
  }

  /** Tinte de reposo: azul frio si va lento (gana al quemado), oscuro si arde. */
  private applyRestingTint(): void {
    if (this.gone) return;
    if (this.chilled) this.figure.tint(CODE_RED_LOOK.chillTint);
    else if (this.burning) this.figure.tint(CODE_RED_LOOK.burnTint, Phaser.TintModes.ADD);
    else this.figure.tint(null);
  }

  private flash(color = 0xffffff, durationMs = 60): void {
    if (this.gone) return;
    this.flashTimer?.remove();
    this.figure.tint(color, Phaser.TintModes.FILL);
    this.flashTimer = this.scene.time.delayedCall(durationMs, () => {
      this.flashTimer = undefined;
      this.applyRestingTint();
    });
  }

  private pulse(value: Pulse, durationMs: number): void {
    this.scene.tweens.killTweensOf(value);
    value.v = 1;
    this.scene.tweens.add({ targets: value, v: 0, duration: durationMs, ease: 'Quad.Out' });
  }

  private fadeOut(image: Phaser.GameObjects.Image, durationMs: number): void {
    this.scene.tweens.add({ targets: image, alpha: 0, duration: durationMs, onComplete: () => image.destroy() });
  }

  /** Deja de responder: quita el destello, la llama y la escarcha. */
  private stop(): void {
    this.gone = true;
    this.flashTimer?.remove();
    this.flashTimer = undefined;
    this.figure.tint(null);
    this.flame.setVisible(false);
    this.frost.setVisible(false);
  }
}
