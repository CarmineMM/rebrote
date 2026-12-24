/**
 * Vista de Sasser, el Reinicio (T-101): `SasserView`, que cumple `EnemyView`. Anda como una oruga; al contar se para, se yergue y enciende
 * sus ocho luces, que se apagan una por segundo; si se lo cancelan, las luces revientan y se queda bizco, con estrellas. Enfurecido frunce
 * las cejas y respira deprisa. Habla en un bocadillo ambar.
 *
 * No decide nada (ADR-0008): en que esta de su pelea y cuantas luces le quedan se lo dice `RebootStage` desde el estado (`setFight`), asi
 * que una partida cargada a media cuenta se ve igual, y lo que dice sale de los eventos de la ronda (`counted`, `rebooted`, `cancelled`).
 * `SASSER_LOOK` guarda sus medidas. La de cuando se asoma, en `sasserOmen.ts`.
 */
import * as Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { panAt } from '../audio/voices';
import { BOARD } from '../config/balance';
import { isEnraged, type Enemy } from '../core/combat';
import type { RebootFightStage } from '../core/rebootFight';
import { reducedMotion } from '../reducedMotion';
import { BossBubble, type BubbleStyle } from './bossBubble';
import type { Effects } from './effects';
import type { EnemyView } from './enemyView';
import { entityDepth, perspective } from './layout';
import { SASSER_DESIGN, SASSER_LIGHTS, type SasserDesign } from './sasserArt';
import { SasserFigure } from './sasserFigure';
import { FLAME_SIZE, FROST_SIZE, TEX, artInv } from './textures';
import { text } from '../../i18n';

export const SASSER_LOOK = {
  unitsPerCell: 160,
  /** Donde apoya dentro de su carril: como el gusano. */
  footY: 0.64,
  size: 1,
  /** Lo que anda por casilla: medias vueltas de su ondular. */
  stepsPerCell: 5,
  /** Lo que tarda en erguirse, en agacharse, en quedarse bizco y en espabilar. */
  moveMs: { rise: 520, crouch: 620, stun: 180, wake: 420 },
  /** Bocadillo de papel encendido, como sus luces: fondo claro, borde ambar y letra de noche. */
  bubble: {
    font: 'ui-rounded, "Nunito", system-ui, sans-serif',
    fontSize: 19,
    fontStyle: '800',
    bg: 0xfff6dc,
    bgAlpha: 0.97,
    edge: 0xd98a1f,
    text: '#2a1f58',
    cursor: false,
    corner: 12,
  } satisfies BubbleStyle,
  flame: { x: 40, y: -120, scale: 1.6 },
  frost: { x: 50, y: -50, scale: 1.3, angle: 24 },
  burnTint: 0x5a1e00,
  chillTint: 0x9fd0ff,
  amber: 0xffc24d,
  night: 0x5f4ea6,
} as const;

interface Pulse {
  v: number;
}

export class SasserView implements EnemyView {
  private readonly figure: SasserFigure;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly flame: Phaser.GameObjects.Image;
  private readonly frost: Phaser.GameObjects.Image;
  private readonly footY: number;
  private readonly still = reducedMotion();
  private boardX: number;
  private cellWidth: number;
  private scale: number;
  private walk = 1;
  private lastSync = 0;
  private lastX: number;
  private stage: RebootFightStage = 'walk';
  private burning = false;
  private chilled = false;
  private gone = false;
  /** Si ya se le vio enfurecido: se enciende una sola vez, y no al cargar una partida. */
  private angry: boolean;
  private bubble: BossBubble | null = null;
  private flashTimer?: Phaser.Time.TimerEvent;
  /** Lo erguido que esta (1 contando) y lo mareado, en pantalla: van detras del estado, con su rebote. */
  private readonly up: Pulse = { v: 0 };
  private readonly dizzy: Pulse = { v: 0 };
  private readonly rise: Pulse = { v: 1 };
  private readonly hurt: Pulse = { v: 0 };
  private readonly bite: Pulse = { v: 0 };
  /** Con voz (T-014): la galeria y el catalogo lo callan para no repetirla en cada propuesta. */
  voiced = true;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    enemy: Enemy,
    emerge: boolean,
    emergeDelayMs = 0,
    /** Otra propuesta que la del juego: la galeria `/proposals/jefes.html` pinta asi las que compara (SS-10). */
    design: SasserDesign = SASSER_DESIGN,
  ) {
    this.footY = enemy.lane + SASSER_LOOK.footY;
    this.boardX = enemy.x;
    this.lastX = enemy.x;
    this.angry = isEnraged(enemy);
    const foot = { x: enemy.x, y: this.footY };
    const ground = perspective.toScreen(foot);
    this.cellWidth = perspective.cellWidthAt(foot);
    this.scale = (this.cellWidth / SASSER_LOOK.unitsPerCell) * SASSER_LOOK.size;
    const inv = artInv();
    this.shadow = scene.add.image(ground.x, ground.y, TEX.shadow);
    this.figure = new SasserFigure(scene, fx, design, ground.x, ground.y, this.still);
    const { flame, frost } = SASSER_LOOK;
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
    if (emerge) {
      this.rise.v = 0;
      this.figure.holder.setVisible(false);
      scene.time.delayedCall(emergeDelayMs, () => {
        if (!this.figure.holder.active || this.gone) return;
        this.figure.holder.setVisible(true);
        scene.tweens.add({ targets: this.rise, v: 1, duration: 700, ease: 'Back.Out' });
        fx.dirt(this.shadow.x, this.shadow.y, 12);
      });
      scene.time.delayedCall(emergeDelayMs + 700, () => !this.gone && this.say(text().sasser.entrance, 2800));
    }
    this.sync(enemy);
  }

  /**
   * Coloca y pone en postura a Sasser segun el estado, en cada fotograma. `stride`, para pintarlo andando sin moverse de su sitio (la
   * galeria): suma lo que "anda". En el tablero, 0.
   */
  sync(enemy: Enemy, stride = 0): void {
    const now = this.scene.time.now;
    const dt = Math.min(100, Math.max(0, now - this.lastSync));
    this.lastSync = now;
    this.boardX = enemy.x;
    const foot = { x: enemy.x, y: this.footY };
    const ground = perspective.toScreen(foot);
    this.cellWidth = perspective.cellWidthAt(foot);
    this.scale = (this.cellWidth / SASSER_LOOK.unitsPerCell) * SASSER_LOOK.size;
    const depth = entityDepth(ground.y);
    const x = enemy.x - stride;
    const moving = this.stage === 'walk' && enemy.attackMs === null && x !== this.lastX;
    if (dt > 0) {
      this.walk += ((moving ? 1 : 0) - this.walk) * (1 - Math.exp(-dt / 160));
      this.lastX = x;
    }
    const enraged = isEnraged(enemy);
    if (enraged && !this.angry) this.raged();
    this.angry = enraged;
    const rise = this.rise.v;
    const grow = this.scale * (0.35 + 0.65 * rise);
    this.figure.holder.setPosition(ground.x, ground.y + (1 - rise) * 40 * this.scale).setScale(grow).setDepth(depth);
    this.shadow
      .setPosition(ground.x + 34 * this.scale, ground.y)
      .setDisplaySize(this.cellWidth * 2, this.cellWidth * 0.36)
      .setAlpha(Math.min(1, rise))
      .setDepth(depth - 0.5);
    this.figure.pose({
      up: this.up.v,
      phase: x * SASSER_LOOK.stepsPerCell * Math.PI,
      walk: this.walk,
      hurt: this.hurt.v,
      bite: this.bite.v,
      dizzy: this.dizzy.v,
      rage: enraged ? 1 : 0,
    });
    if (!this.gone) {
      const busy = this.stage === 'stun' ? 'dizzy' : this.stage === 'count' ? 'count' : this.bite.v > 0.2 ? 'bite' : enraged ? 'angry' : 'idle';
      // Contando y aturdido no cambia de cara con cada semilla: se le ve el destello.
      this.figure.setFace(this.stage === 'walk' && this.hurt.v > 0.35 ? 'hurt' : busy);
    }
    this.setBurning(enemy.burn !== null);
    this.setChilled(enemy.slow !== null);
    this.followBubble();
  }

  /** En que esta de su pelea y cuantas luces le quedan, segun el estado. Sin `animate` (al cargar una partida), ya en su postura. */
  setFight(stage: RebootFightStage, lights: number, animate: boolean): void {
    if (this.gone) return;
    this.figure.setLights(lights, animate && stage === 'count');
    if (stage === this.stage) return;
    this.stage = stage;
    const { rise, crouch, stun, wake } = SASSER_LOOK.moveMs;
    const [up, dizzy] = [stage === 'count' ? 1 : 0, stage === 'stun' ? 1 : 0];
    this.move(this.up, up, animate ? (up ? rise : stage === 'stun' ? stun : crouch) : 0, up && !this.still ? 'Back.Out' : 'Sine.InOut');
    this.move(this.dizzy, dizzy, animate ? (dizzy ? stun : wake) : 0, 'Quad.Out');
  }

  /** Se enfurece, desde ahora cuenta mas seguido: un anillo de noche y otro de luz. */
  private raged(): void {
    if (this.gone) return;
    const at = this.figure.face();
    const depth = this.figure.holder.depth + 0.5;
    this.fx.ring(at.x, at.y, this.cellWidth * 2.6, SASSER_LOOK.night, depth, 560);
    this.fx.ring(at.x, at.y, this.cellWidth * 1.8, SASSER_LOOK.amber, depth, 420);
    this.fx.embers(at.x, at.y, 6);
  }

  /** Empieza a contar: se planta, lo dice y el suelo se enciende a sus pies. */
  counted(): void {
    if (this.gone) return;
    this.say(text().sasser.count, 2600);
    const { x, y } = this.shadow;
    this.fx.groundRing(x, y, this.cellWidth * 2.6, this.cellWidth * 0.84, SASSER_LOOK.amber, this.shadow.depth - 0.1, 620);
    if (this.fx.quality.extras) this.fx.dirt(x, y, 6);
  }

  /** Nadie lo cancelo: vuelve la luz y sigue como si nada. */
  rebooted(): void {
    this.say(text().sasser.reboot, 2400);
  }

  /** Le cancelan la cuenta con `lights` luces encendidas: revientan todas, lo dice y se queda bizco. */
  cancelled(lights: number): void {
    if (this.gone) return;
    const depth = this.figure.holder.depth + 0.5;
    for (let i = 0; i < Math.max(1, lights); i++) {
      const at = this.figure.lightAt(i);
      this.fx.embers(at.x, at.y, 4);
      if (this.fx.quality.extras) this.fx.shards(at.x, at.y, 2);
    }
    const face = this.figure.face();
    this.fx.ring(face.x, face.y, this.cellWidth * 2.8, SASSER_LOOK.amber, depth, 520);
    this.fx.glow(face.x, face.y, this.cellWidth * 2.6, SASSER_LOOK.amber, depth, 420);
    this.pulse(this.hurt, 420);
    this.flash(0xfff0c0, 110);
    this.say(text().sasser.cancelled, 3000);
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

  /** Derrotado: "Buenas... noches...". Se le apagan las luces de una en una, se echa a dormir y se desvanece. */
  die(): void {
    this.say(text().sasser.die, 3000, true);
    this.stop();
    this.figure.setLights(SASSER_LIGHTS, false);
    this.figure.setFace('dizzy');
    this.move(this.dizzy, 0.25, 200, 'Quad.Out');
    this.move(this.up, 0, 900, 'Bounce.Out');
    const holder = this.figure.holder;
    let left = SASSER_LIGHTS;
    this.scene.time.addEvent({ delay: 120, repeat: SASSER_LIGHTS - 1, callback: () => holder.active && this.figure.setLights(--left, true) });
    const pose = this.scene.time.addEvent({
      delay: 16,
      loop: true,
      callback: () => holder.active && this.figure.pose({ up: this.up.v, phase: 0, walk: 0, hurt: 0.3, bite: 0, dizzy: this.dizzy.v, rage: 0 }),
    });
    this.scene.tweens.add({
      targets: holder,
      scaleY: holder.scaleY * 0.2,
      alpha: 0,
      delay: 1200,
      duration: 800,
      ease: 'Quad.In',
      onComplete: () => {
        pose.remove();
        this.figure.dispose();
      },
    });
    this.fadeOut(this.shadow, 1900);
  }

  /** Salio del jardin por la izquierda: lo dice y se va. */
  escape(): void {
    this.say(text().sasser.escape, 2600, true);
    this.stop();
    const holder = this.figure.holder;
    this.scene.tweens.add({ targets: holder, x: holder.x - this.cellWidth * 1.4, alpha: 0, duration: 1400, ease: 'Quad.In', onComplete: () => this.figure.dispose() });
    this.fadeOut(this.shadow, 900);
  }

  /** Derrota del jugador (si sigue en pantalla): lo dice, se yergue y enciende todas sus luces. */
  cheer(): void {
    this.say(text().sasser.cheer, 2600, true);
    this.stop();
    this.figure.setFace('count');
    this.figure.setLights(SASSER_LIGHTS, true);
    this.move(this.dizzy, 0, 120, 'Quad.Out');
    this.scene.tweens.killTweensOf(this.up);
    this.scene.tweens.add({ targets: this.up, v: { from: 0.7, to: 1.05 }, duration: 360, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

  ground(): { x: number; y: number; cellWidth: number } {
    return { x: this.figure.holder.x, y: this.shadow.y, cellWidth: this.cellWidth };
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
    if (this.voiced) sfx.play('sasserTalk', panAt(this.boardX, BOARD.columns));
    this.bubble?.close();
    this.bubble = new BossBubble(this.scene, this.fx, line, SASSER_LOOK.bubble, lifeMs);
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
    if (this.chilled) this.figure.tint(SASSER_LOOK.chillTint);
    else if (this.burning) this.figure.tint(SASSER_LOOK.burnTint, Phaser.TintModes.ADD);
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

  private move(value: Pulse, to: number, durationMs: number, ease: string): void {
    this.scene.tweens.killTweensOf(value);
    if (durationMs === 0) value.v = to;
    else this.scene.tweens.add({ targets: value, v: to, duration: durationMs, ease });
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
