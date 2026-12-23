/**
 * Vista de Nimda, el de las Mil Puertas (T-094): `NimdaView`, que cumple `EnemyView`. Se asoma de medio cuerpo por la puerta en la que
 * esta, se mete al irse a otra y, sin puertas, sale entero y anda (NI-07). Medio segundo antes de asomarse se le ven los ojos en el hueco.
 *
 * No decide nada (ADR-0008): si esta asomado, entre puertas o a pie sale del estado (`Enemy.doorFight`), asi que una partida cargada a
 * medias se ve igual; lo que dice, de los eventos de su pelea (`slipped`, `slammed`, `afoot`). `NIMDA_LOOK` guarda sus medidas. Las
 * puertas las pinta `DoorStage`.
 */
import * as Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { panAt } from '../audio/voices';
import { BOARD, NIMDA } from '../config/balance';
import type { Enemy } from '../core/combat';
import { isAfoot, isBehindDoor } from '../core/doorFight';
import { BossBubble, type BubbleStyle } from './bossBubble';
import type { Effects } from './effects';
import type { EnemyView } from './enemyView';
import { entityDepth, perspective } from './layout';
import { NIMDA_DESIGN, type NimdaDesign } from './nimdaArt';
import { NimdaFigure } from './nimdaFigure';
import { FLAME_SIZE, FROST_SIZE, TEX, artInv } from './textures';
import { text } from '../../i18n';

export const NIMDA_LOOK = {
  unitsPerCell: 160,
  /** Donde apoya dentro de su carril: un poco por delante de sus puertas (0,56), para salir por delante del marco. */
  footY: { peek: 0.58, afoot: 0.64 },
  size: 1,
  /** Lo que anda por casilla: medias vueltas de sus patas. */
  stepsPerCell: 4,
  outMs: 320,
  inMs: 200,
  /** Al quedarse sin puertas, da un salto fuera. */
  leapMs: 520,
  /** Los ojos en el hueco: donde, cuanto se separan y su radio. */
  eyes: { x: -4, y: -62, gap: 15, r: 6.5 },
  /** Bocadillo de tarjeta de visita: crema, borde de laton y letra de portero. */
  bubble: {
    font: 'Georgia, "Times New Roman", serif',
    fontSize: 19,
    fontStyle: 'bold',
    bg: 0xfff8e6,
    bgAlpha: 0.98,
    edge: 0x8a5f1c,
    text: '#2a1c46',
    cursor: false,
    corner: 5,
  } satisfies BubbleStyle,
  /** "Por aqui no... ¡por aqui!" no lo dice en cada cambio si acaba de hablar (ms de juego). */
  quietMs: 6_000,
  flame: { x: -20, y: -110, scale: 1.4 },
  frost: { x: 0, y: -40, scale: 1.1, angle: 20 },
  burnTint: 0x5a1e00,
  chillTint: 0x9fd0ff,
  lilac: 0xb79cf0,
  brass: 0xe0b04a,
} as const;

interface Pulse {
  v: number;
}

export class NimdaView implements EnemyView {
  private readonly figure: NimdaFigure;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly eyes: Phaser.GameObjects.Container;
  private readonly flame: Phaser.GameObjects.Image;
  private readonly frost: Phaser.GameObjects.Image;
  /** Donde se le ve: al irse, sigue en su puerta de antes hasta meterse, aunque en el estado ya este en la otra. */
  private shown: { x: number; lane: number };
  private cellWidth = 0;
  private walk = 0;
  private lastSync = 0;
  private lastX: number;
  private lastLine = -Infinity;
  private onFoot: boolean;
  private hidden: boolean;
  private burning = false;
  private chilled = false;
  private gone = false;
  private bubble: BossBubble | null = null;
  private flashTimer?: Phaser.Time.TimerEvent;
  /** Lo que ha salido por la puerta: 0 dentro, 1 asomado. A pie, 1. */
  private readonly out: Pulse = { v: 0 };
  /** El salto con el que sale a pie: de 1 a 0. */
  private readonly leap: Pulse = { v: 0 };
  private readonly hurt: Pulse = { v: 0 };
  private readonly bite: Pulse = { v: 0 };
  private readonly call: Pulse = { v: 0 };
  /** Con voz (T-014): la galeria y el catalogo lo callan para no repetirla en cada propuesta. */
  voiced = true;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    enemy: Enemy,
    emerge: boolean,
    emergeDelayMs = 0,
    /** Otra propuesta que la del juego: la galeria `/proposals/jefes.html` pinta asi las que compara (NI-10). */
    design: NimdaDesign = NIMDA_DESIGN,
  ) {
    this.shown = { x: enemy.x, lane: enemy.lane };
    this.lastX = enemy.x;
    this.onFoot = isAfoot(enemy);
    this.hidden = isBehindDoor(enemy);
    const inv = artInv();
    this.shadow = scene.add.image(0, 0, TEX.shadow);
    this.figure = new NimdaFigure(scene, design, 0, 0);
    this.figure.stand(this.onFoot);
    this.out.v = this.hidden ? 0 : 1;
    const { eyes, flame, frost } = NIMDA_LOOK;
    const dots = [-1, 1].flatMap((side) => [
      scene.add.circle(side * eyes.gap, 0, eyes.r + 3, 0x120b20),
      scene.add.circle(side * eyes.gap, 0, eyes.r, 0xffffff),
      scene.add.circle(side * eyes.gap - 2, 1, eyes.r * 0.5, 0x1d1030),
    ]);
    this.eyes = scene.add.container(0, 0, dots).setVisible(false);
    this.flame = scene.add
      .image(flame.x, flame.y, TEX.flame)
      .setOrigin(0.5, FLAME_SIZE.footY / FLAME_SIZE.height)
      .setScale(flame.scale * inv)
      .setVisible(false);
    this.frost = scene.add
      .image(frost.x, frost.y, TEX.frost)
      .setOrigin(0.5, FROST_SIZE.footY / FROST_SIZE.height)
      .setScale(frost.scale * inv)
      .setAngle(frost.angle)
      .setVisible(false);
    this.figure.holder.add([this.frost, this.flame]);
    this.lastSync = scene.time.now;
    // Entra tras sus puertas, aun sin verse: la voz sale del hueco.
    if (emerge) scene.time.delayedCall(emergeDelayMs + 500, () => !this.gone && this.say(text().nimda.entrance, 2400));
    this.sync(enemy);
  }

  /**
   * Lo coloca y lo pone en postura segun el estado, en cada fotograma. `stride`, para pintarlo andando sin moverse de su sitio (la
   * galeria): suma lo que "anda". En el tablero, 0.
   */
  sync(enemy: Enemy, stride = 0): void {
    const now = this.scene.time.now;
    const dt = Math.min(100, Math.max(0, now - this.lastSync));
    this.lastSync = now;
    if (!this.gone) this.follow(enemy);
    const footY = this.shown.lane + (this.onFoot ? NIMDA_LOOK.footY.afoot : NIMDA_LOOK.footY.peek);
    const foot = { x: this.shown.x, y: footY };
    const ground = perspective.toScreen(foot);
    this.cellWidth = perspective.cellWidthAt(foot);
    const scale = (this.cellWidth / NIMDA_LOOK.unitsPerCell) * NIMDA_LOOK.size;
    const depth = entityDepth(ground.y) + 0.5;
    const x = enemy.x - stride;
    const moving = this.onFoot && enemy.attackMs === null && x !== this.lastX;
    if (dt > 0) {
      this.walk += ((moving ? 1 : 0) - this.walk) * (1 - Math.exp(-dt / 160));
      this.lastX = x;
    }
    const jump = Math.sin(this.leap.v * Math.PI);
    this.figure.holder
      .setPosition(ground.x, ground.y - jump * 60 * scale)
      .setScale(scale * (1 + this.hurt.v * 0.04), scale * (1 - this.hurt.v * 0.04 + jump * 0.08))
      .setDepth(depth)
      .setVisible(this.out.v > 0.02);
    const wide = this.onFoot ? 2.1 : 0.9;
    this.shadow
      .setPosition(ground.x + (this.onFoot ? this.cellWidth * 0.16 : 0), ground.y)
      .setDisplaySize(this.cellWidth * wide * (1 - jump * 0.3), this.cellWidth * 0.34)
      .setAlpha(Math.min(1, this.out.v) * 0.9)
      .setDepth(depth - 0.4);
    this.figure.pose({
      out: this.out.v,
      phase: x * NIMDA_LOOK.stepsPerCell * Math.PI,
      walk: this.walk,
      hurt: this.hurt.v,
      bite: this.bite.v,
      call: this.call.v,
      rage: this.onFoot ? 1 : 0,
    });
    if (!this.gone) this.figure.setFace(this.hurt.v > 0.35 ? 'hurt' : this.bite.v > 0.2 || this.call.v > 0.2 ? 'bite' : this.onFoot ? 'angry' : 'idle');
    this.lookOut(enemy, scale, depth);
    this.setBurning(enemy.burn !== null);
    this.setChilled(enemy.slow !== null);
    this.followBubble();
  }

  /** Pasa a la etapa del estado: se mete, espera dentro, se asoma por la nueva o sale a pie. */
  private follow(enemy: Enemy): void {
    const hidden = isBehindDoor(enemy);
    const onFoot = isAfoot(enemy);
    if (onFoot && !this.onFoot) {
      this.onFoot = true;
      this.figure.stand(true);
      this.move(this.out, 1, 160, 'Quad.Out');
      this.leap.v = 1;
      this.move(this.leap, 0, NIMDA_LOOK.leapMs, 'Linear');
    }
    if (!onFoot && this.onFoot) {
      // Solo en la galeria y el catalogo: vuelve a sus puertas.
      this.onFoot = false;
      this.figure.stand(false);
    }
    if (hidden !== this.hidden) {
      this.hidden = hidden;
      if (hidden) this.move(this.out, 0, NIMDA_LOOK.inMs, 'Back.In');
      else {
        this.shown = { x: enemy.x, lane: enemy.lane };
        this.move(this.out, 1, NIMDA_LOOK.outMs, 'Back.Out');
      }
    }
    // Asomado, si le empujan la puerta va con ella; entre puertas, cambia cuando ya no se le ve.
    if (!hidden || this.out.v <= 0.02) this.shown = { x: enemy.x, lane: enemy.lane };
  }

  /** Los ojos en el hueco, justo antes de asomarse: parpadean una vez. */
  private lookOut(enemy: Enemy, scale: number, depth: number): void {
    const fight = enemy.doorFight;
    const near = !this.gone && fight?.stage === 'away' && fight.ms <= NIMDA.warnMs && this.out.v <= 0.02;
    this.eyes.setVisible(near);
    if (!near || !fight) return;
    const { x, y } = NIMDA_LOOK.eyes;
    const t = 1 - fight.ms / NIMDA.warnMs;
    const blink = t > 0.45 && t < 0.6 ? 0.12 : 1;
    this.eyes
      .setPosition(this.shadow.x + x * scale, this.shadow.y + y * scale)
      .setScale(scale * Math.min(1, t * 5), scale * Math.min(1, t * 5) * blink)
      .setDepth(depth);
  }

  /** Aguanto en su puerta y se va a otra: lo dice, si no acaba de hablar. */
  slipped(): void {
    if (this.gone || this.scene.time.now - this.lastLine < NIMDA_LOOK.quietMs) return;
    this.say(text().nimda.slip, 2000);
  }

  /** Le cierran la puerta en las narices para siempre. `last`: era la ultima (lo que dice entonces lo lleva `cameOut`). */
  slammed(last = false): void {
    if (this.gone) return;
    this.pulse(this.hurt, 420);
    const at = this.figure.face();
    this.fx.ring(at.x, at.y, this.cellWidth * 1.6, NIMDA_LOOK.brass, this.figure.holder.depth + 1, 380);
    if (!last) this.say(text().nimda.slam, 2000);
  }

  /** Sin puertas: sale a pie y lo dice. */
  cameOut(): void {
    if (this.gone) return;
    this.pulse(this.call, 900);
    this.fx.groundRing(this.shadow.x, this.shadow.y, this.cellWidth * 2.4, this.cellWidth * 0.8, NIMDA_LOOK.lilac, this.shadow.depth - 0.1, 520);
    this.fx.dirt(this.shadow.x, this.shadow.y, 10);
    this.say(text().nimda.afoot, 2600);
  }

  chomp(): void {
    if (!this.gone) this.pulse(this.bite, 320);
  }

  spat(): void {}

  inhale(): void {}

  sang(): void {}

  hit(): void {
    this.pulse(this.hurt, 200);
    this.flash();
  }

  blasted(): void {
    this.pulse(this.hurt, 380);
    this.flash();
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

  /** Derrotado: "Cierren... al salir...". Da una vuelta sobre si mismo, se encoge y solo quedan unas llaves que brillan. */
  die(): void {
    this.say(text().nimda.die, 3000, true);
    this.stop();
    this.figure.setFace('hurt');
    const { holder } = this.figure;
    this.scene.tweens.add({ targets: holder, angle: -12, duration: 700, yoyo: true, ease: 'Sine.InOut' });
    this.scene.tweens.add({
      targets: holder,
      scaleX: 0,
      scaleY: holder.scaleY * 0.3,
      delay: 1200,
      duration: 460,
      ease: 'Back.In',
      onStart: () => this.fx.glow(holder.x, holder.y - this.cellWidth * 0.4, this.cellWidth * 2, NIMDA_LOOK.lilac, holder.depth + 1, 620),
      onComplete: () => {
        this.fx.sparkles(holder.x, holder.y - this.cellWidth * 0.2, 12);
        holder.destroy();
      },
    });
    this.fadeOut(this.shadow, 1500);
  }

  /** Salio del jardin por la izquierda: lo dice y se va andando. */
  escape(): void {
    this.say(text().nimda.escape, 2600, true);
    this.stop();
    const { holder } = this.figure;
    this.scene.tweens.add({ targets: holder, x: holder.x - this.cellWidth * 1.4, alpha: 0, duration: 1400, ease: 'Quad.In', onComplete: () => holder.destroy() });
    this.fadeOut(this.shadow, 900);
  }

  /** Derrota del jugador (si sigue en pantalla): los invita a pasar. */
  cheer(): void {
    this.say(text().nimda.cheer, 2600, true);
    this.stop();
    this.figure.setFace('bite');
    if (this.out.v < 1) this.move(this.out, 1, NIMDA_LOOK.outMs, 'Back.Out');
    this.scene.tweens.add({ targets: this.call, v: { from: 0, to: 1 }, duration: 320, yoyo: true, repeat: -1 });
  }

  /** ¿Esta dentro del todo, sin que se le vea nada? */
  isInside(): boolean {
    return this.hidden && this.out.v <= 0.02;
  }

  /** Se quita sin decir nada, ya dentro: asi acaba el que solo se asomo un momento, en la ronda 7 (`DoorStage`). */
  vanish(): void {
    this.stop();
    this.bubble?.close();
    this.scene.tweens.killTweensOf([this.out, this.call, this.hurt]);
    this.figure.holder.destroy();
    this.shadow.destroy();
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

  private say(line: string, lifeMs: number, force = false): void {
    if (this.gone && !force) return;
    this.lastLine = this.scene.time.now;
    if (this.voiced) sfx.play('nimdaTalk', panAt(this.shown.x, BOARD.columns));
    this.pulse(this.call, 500);
    this.bubble?.close();
    this.bubble = new BossBubble(this.scene, this.fx, line, NIMDA_LOOK.bubble, lifeMs);
    this.followBubble();
  }

  private followBubble(): void {
    if (!this.bubble?.alive) return;
    const top = this.figure.bubbleAt();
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
    if (this.chilled) this.figure.tint(NIMDA_LOOK.chillTint);
    else if (this.burning) this.figure.tint(NIMDA_LOOK.burnTint, Phaser.TintModes.ADD);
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

  private move(value: Pulse, v: number, duration: number, ease: string): void {
    this.scene.tweens.killTweensOf(value);
    this.scene.tweens.add({ targets: value, v, duration, ease });
  }

  private pulse(value: Pulse, durationMs: number): void {
    value.v = 1;
    this.move(value, 0, durationMs, 'Quad.Out');
  }

  private fadeOut(image: Phaser.GameObjects.Image, durationMs: number): void {
    this.scene.tweens.add({ targets: image, alpha: 0, duration: durationMs, onComplete: () => image.destroy() });
  }

  /** Deja de responder: quita los ojos, el destello, la llama y la escarcha. */
  private stop(): void {
    this.gone = true;
    this.eyes.destroy();
    this.flashTimer?.remove();
    this.flashTimer = undefined;
    this.figure.tint(null);
    this.flame.setVisible(false);
    this.frost.setVisible(false);
  }
}
