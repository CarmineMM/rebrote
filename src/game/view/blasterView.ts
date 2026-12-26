/**
 * Vista de Blaster, el Francotirador (T-110): `BlasterView`, que cumple `EnemyView`. Se asoma por la azotea de su carril, apunta hacia su
 * blanco, dispara y se esconde. Si le cambian de azotea, primero se esconde y sale por la otra.
 *
 * No decide nada (ADR-0008): si esta escondido, apuntando o a la vista sale del estado (`Enemy.roof`, `postOf`), asi que una partida cargada
 * a medias se ve igual; el disparo y lo que dice, de los eventos (`fired`, `enraged`). `show` lo pone donde sea sin ser un enemigo: cuando
 * pasea por las azoteas y en los disparos de las rondas 6 y 7. Las azoteas las pinta `RoofView`, y la linea de luz, `AimLineView`.
 */
import * as Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { panAt } from '../audio/voices';
import { BOARD } from '../config/balance';
import type { Cell } from '../core/board';
import type { Enemy } from '../core/combat';
import { isRoofEnraged } from '../core/roofFight';
import { BLASTER_DESIGN, type BlasterDesign } from './blasterArt';
import { BlasterFigure } from './blasterFigure';
import { BossBubble, type BubbleStyle } from './bossBubble';
import type { Effects } from './effects';
import type { EnemyView } from './enemyView';
import { perspective } from './layout';
import { roofFoot, type RoofFoot } from './roofView';
import { FLAME_SIZE, FROST_SIZE, TEX, artInv } from './textures';
import { text } from '../../i18n';

export const BLASTER_LOOK = {
  outMs: 340,
  inMs: 220,
  /** Lo que tarda en llevarse el trasto al ojo y en bajarlo. */
  liftMs: 260,
  kickMs: 420,
  /** A que altura del suelo apunta, en casillas, como la linea de luz, y hasta donde gira (grados). */
  aimHeight: 0.2,
  turn: [-46, 40],
  /** Bocadillo de vecino en voz baja: papel crema con borde de cobre. */
  bubble: {
    font: 'ui-rounded, "Nunito", system-ui, sans-serif',
    fontSize: 19,
    fontStyle: 'italic 800',
    bg: 0xfff6e2,
    bgAlpha: 0.98,
    edge: 0x8f431a,
    text: '#1c2150',
    cursor: false,
    corner: 12,
  } satisfies BubbleStyle,
  /** No vuelve a hablar por su cuenta si acaba de hacerlo (ms de juego). */
  quietMs: 7_000,
  flame: { x: 6, y: -150, scale: 1.3 },
  frost: { x: 20, y: -120, scale: 1.1, angle: 20 },
  burnTint: 0x5a1e00,
  chillTint: 0x9fd0ff,
  glint: 0xfff0b0,
} as const;

/** Donde esta y que hace: lo que la vista necesita saber de el. */
export interface BlasterPost {
  readonly lane: number;
  readonly out: boolean;
  /** Hacia donde apunta, o null si no apunta. */
  readonly aim: Cell | null;
  readonly rage: boolean;
}

/** Lo que hace segun su pelea. */
export function postOf(enemy: Pick<Enemy, 'kind' | 'hp' | 'level' | 'clone' | 'lane' | 'roof'>): BlasterPost {
  const { roof } = enemy;
  return { lane: enemy.lane, out: roof?.stage !== 'hidden', aim: roof?.stage === 'aiming' ? (roof.targets[0] ?? null) : null, rage: isRoofEnraged(enemy) };
}

interface Pulse {
  v: number;
}

export class BlasterView implements EnemyView {
  private readonly figure: BlasterFigure;
  private readonly flame: Phaser.GameObjects.Image;
  private readonly frost: Phaser.GameObjects.Image;
  private lane: number;
  private foot: RoofFoot;
  private isOut: boolean;
  private isAiming = false;
  private angle = 0;
  private rage = false;
  private burning = false;
  private chilled = false;
  private gone = false;
  private lastLine = -Infinity;
  private bubble: BossBubble | null = null;
  private flashTimer?: Phaser.Time.TimerEvent;
  /** Lo que ha salido y lo levantado que lleva el trasto, de 0 a 1. */
  private readonly out: Pulse;
  private readonly aim: Pulse;
  private readonly kick: Pulse = { v: 0 };
  private readonly call: Pulse = { v: 0 };
  private readonly hurt: Pulse = { v: 0 };
  /** Con voz (T-014): la galeria y el catalogo lo callan para no repetirla en cada propuesta. */
  voiced = true;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    post: BlasterPost,
    design: BlasterDesign = BLASTER_DESIGN,
    /** Los pies de la azotea de cada carril: la galeria las pone en otro sitio. */
    private readonly footOf: (lane: number) => RoofFoot = roofFoot,
  ) {
    this.lane = post.lane;
    this.foot = footOf(post.lane);
    this.isOut = post.out;
    this.out = { v: post.out ? 1 : 0 };
    this.aim = { v: post.aim ? 1 : 0 };
    this.isAiming = post.aim !== null;
    this.rage = post.rage;
    this.figure = new BlasterFigure(scene, design);
    const { flame, frost } = BLASTER_LOOK;
    this.flame = scene.add
      .image(flame.x, flame.y, TEX.flame)
      .setOrigin(0.5, FLAME_SIZE.footY / FLAME_SIZE.height)
      .setScale(flame.scale * artInv())
      .setVisible(false);
    this.frost = scene.add
      .image(frost.x, frost.y, TEX.frost)
      .setOrigin(0.5, FROST_SIZE.footY / FROST_SIZE.height)
      .setScale(frost.scale * artInv())
      .setAngle(frost.angle)
      .setVisible(false);
    this.figure.holder.add([this.frost, this.flame]);
    this.show(post);
  }

  sync(enemy: Enemy): void {
    this.show(postOf(enemy));
    this.setBurning(enemy.burn !== null);
    this.setChilled(enemy.slow !== null);
  }

  /** Lo coloca y lo pone en postura, en cada fotograma. */
  show(post: BlasterPost): void {
    if (!this.gone) this.follow(post);
    const { figure, foot } = this;
    figure.holder
      .setPosition(foot.x, foot.y)
      .setScale(foot.scale * (1 + this.hurt.v * 0.03), foot.scale * (1 - this.hurt.v * 0.03))
      .setDepth(foot.figureDepth)
      .setVisible(this.out.v > 0.02 || !figure.rig.hide.fades);
    figure.coil?.setDepth(foot.coilDepth);
    if (post.aim) this.turnTo(post.aim);
    figure.pose({ out: this.out.v, aim: this.aim.v, angle: this.angle, kick: this.kick.v, call: this.call.v, hurt: this.hurt.v, rage: post.rage ? 1 : 0 });
    if (!this.gone) figure.setFace(this.hurt.v > 0.35 ? 'hurt' : this.call.v > 0.15 ? 'talk' : post.rage ? 'rage' : this.isAiming ? 'aim' : 'idle');
    this.followBubble();
  }

  /** Sale, se esconde o cambia de azotea: escondido del todo, pasa a la que toca. */
  private follow(post: BlasterPost): void {
    const wantsOut = post.out && post.lane === this.lane;
    if (wantsOut !== this.isOut) {
      this.isOut = wantsOut;
      this.move(this.out, wantsOut ? 1 : 0, wantsOut ? BLASTER_LOOK.outMs : BLASTER_LOOK.inMs, wantsOut ? 'Back.Out' : 'Back.In');
    }
    if (!this.isOut && this.out.v <= 0.02 && post.lane !== this.lane) {
      this.lane = post.lane;
      this.foot = this.footOf(post.lane);
    }
    const aiming = post.aim !== null && this.isOut;
    if (aiming !== this.isAiming) {
      this.isAiming = aiming;
      this.move(this.aim, aiming ? 1 : 0, BLASTER_LOOK.liftMs, aiming ? 'Back.Out' : 'Quad.Out');
    }
    // Enfurecerse se nota antes de su primer disparo doble.
    if (post.rage && !this.rage) this.enraged();
    this.rage = post.rage;
  }

  /** Gira el trasto hacia la casilla `cell`, poco a poco si cambia. */
  private turnTo(cell: Cell): void {
    const at = { x: cell.col + 0.5, y: cell.lane + 0.62 };
    const target = perspective.toScreen(at);
    const from = this.figure.pivot();
    const down = target.y - perspective.cellWidthAt(at) * BLASTER_LOOK.aimHeight - from.y;
    const [low, high] = BLASTER_LOOK.turn;
    const angle = Phaser.Math.Clamp(-Phaser.Math.RadToDeg(Math.atan2(down, from.x - target.x)), low, high);
    this.angle = this.aim.v < 0.2 ? angle : Phaser.Math.Linear(this.angle, angle, 0.25);
  }

  /** Va a asomarse por la azotea del carril `lane`: brilla el catalejo. */
  glinted(lane: number): void {
    if (this.gone) return;
    const foot = this.footOf(lane);
    const { glint } = this.figure.rig;
    const [x, y] = [foot.x + glint.x * foot.scale, foot.y + glint.y * foot.scale];
    this.fx.glow(x, y, foot.cellWidth * 0.9, BLASTER_LOOK.glint, foot.coilDepth + 0.2, 460);
    this.fx.sparkles(x, y, 4);
  }

  /** Dispara: retroceso y una nubecilla en la punta. */
  fired(): void {
    if (this.gone) return;
    this.pulse(this.kick, BLASTER_LOOK.kickMs);
    const at = this.figure.muzzle();
    this.fx.smoke(at.x, at.y, 3);
  }

  private enraged(): void {
    if (this.gone) return;
    const at = this.figure.face();
    this.fx.ring(at.x, at.y, this.foot.cellWidth * 1.8, BLASTER_LOOK.glint, this.foot.coilDepth + 1, 420);
    this.say(text().blaster.rage, 2600);
  }

  /** Dice algo, salvo que acabe de hablar. */
  remark(line: string): void {
    if (this.gone || !this.isOut || this.scene.time.now - this.lastLine < BLASTER_LOOK.quietMs) return;
    this.say(line, 2400);
  }

  chomp(): void {}

  spat(): void {
    this.fired();
  }

  muzzle(): { x: number; y: number } {
    return this.figure.muzzle();
  }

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

  /** Derrotado: "Demasiado... cerca...". Se tambalea, se le cae el trasto y resbala detras de la azotea. */
  die(): void {
    this.say(text().blaster.die, 3000, true);
    this.stop();
    this.figure.setFace('hurt');
    const { holder } = this.figure;
    this.scene.tweens.killTweensOf([this.out, this.aim]);
    this.isAiming = false;
    this.move(this.aim, 0, 260, 'Bounce.Out');
    this.scene.tweens.add({ targets: holder, angle: { from: -5, to: 5 }, duration: 260, yoyo: true, repeat: 2, ease: 'Sine.InOut', onComplete: () => holder.setAngle(0) });
    this.scene.tweens.add({
      targets: this.out,
      v: 0,
      delay: 1700,
      duration: 460,
      ease: 'Back.In',
      onUpdate: () => this.settle(),
      onComplete: () => {
        this.fx.smoke(this.foot.x, this.foot.y - this.foot.cellWidth * 0.7, 6);
        this.fx.sparkles(this.foot.x, this.foot.y - this.foot.cellWidth * 0.8, 12);
        this.figure.destroy();
      },
    });
  }

  /** No cruza nunca; si la partida lo pidiera, se esconde. */
  escape(): void {
    this.vanish();
  }

  /** Derrota del jugador: se asoma a mirar. */
  cheer(): void {
    this.say(text().blaster.cheer, 2600, true);
    this.stop();
    this.figure.setFace('talk');
    if (this.out.v < 1) this.scene.tweens.add({ targets: this.out, v: 1, duration: BLASTER_LOOK.outMs, ease: 'Back.Out', onUpdate: () => this.settle() });
    this.scene.tweens.add({ targets: this.call, v: { from: 0, to: 1 }, duration: 320, yoyo: true, repeat: -1, onUpdate: () => this.settle() });
  }

  /** Se quita sin decir nada: se esconde y ya no vuelve. */
  vanish(): void {
    if (this.gone) return;
    this.stop();
    this.bubble?.close();
    this.scene.tweens.killTweensOf([this.out, this.aim, this.kick, this.call, this.hurt]);
    this.scene.tweens.add({ targets: this.out, v: 0, duration: BLASTER_LOOK.inMs, ease: 'Back.In', onUpdate: () => this.settle(), onComplete: () => this.figure.destroy() });
  }

  /** ¿Ha terminado de asomarse? */
  isUp(): boolean {
    return this.isOut && this.out.v >= 0.95;
  }

  /** Las semillas llegan hasta su cabeza, en la azotea: para las reglas esta en la ultima casilla. */
  reach(): { x: number; y: number } {
    return this.figure.face();
  }

  ground(): { x: number; y: number; cellWidth: number } {
    return { x: this.foot.x, y: this.foot.y, cellWidth: this.foot.cellWidth };
  }

  contains(x: number, y: number): boolean {
    return !this.gone && this.out.v > 0.5 && this.figure.contains(x, y);
  }

  /** Dice una frase cualquiera en su bocadillo (la galeria y el catalogo). */
  taunt(line: string): void {
    this.say(line, 2400);
  }

  private say(line: string, lifeMs: number, force = false): void {
    if (this.gone && !force) return;
    this.lastLine = this.scene.time.now;
    if (this.voiced) sfx.play('blasterTalk', panAt(BOARD.columns, BOARD.columns));
    this.pulse(this.call, 500);
    this.bubble?.close();
    this.bubble = new BossBubble(this.scene, this.fx, line, BLASTER_LOOK.bubble, lifeMs);
    this.followBubble();
  }

  private followBubble(): void {
    if (!this.bubble?.alive) return;
    const top = this.figure.point(this.figure.rig.bubble);
    this.bubble.follow(top.x, top.y);
  }

  /** Vuelve a ponerlo en postura cuando la escena ya no lo sincroniza (al caer o al acabar la partida). */
  private settle(): void {
    if (!this.figure.holder.active) return;
    this.figure.holder.setVisible(this.out.v > 0.02 || !this.figure.rig.hide.fades);
    this.figure.pose({ out: this.out.v, aim: this.aim.v, angle: this.angle, kick: 0, call: this.call.v, hurt: this.hurt.v, rage: 0 });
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
    if (this.chilled) this.figure.tint(BLASTER_LOOK.chillTint);
    else if (this.burning) this.figure.tint(BLASTER_LOOK.burnTint, Phaser.TintModes.ADD);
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
