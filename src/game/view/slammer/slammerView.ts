/**
 * La vista de Slammer, el Relampago, y de sus copias en el tablero (T-123): `SlammerView`, que cumple `EnemyView`. Da vueltas en alto, pliega las alas
 * y cae de punta con su raya detras (`DiveStreak`), rebota en un paraguas dando una vuelta entera y se queda mareado en el suelo, con sus estrellas y
 * un anillo que se vacia con lo que le queda para levantarse (`DizzyRing`).
 *
 * Donde esta sale del estado (`divePoint`), tambien al cargar la partida; el golpe se anima con su evento (`struck`). Rebotar y aplastar se distinguen
 * tambien en gris: la estrella blanca va en alto y el, patas arriba; la grieta oscura va en el suelo y el, de pie. Con "reducir movimiento" no aletea,
 * ni da la vuelta, ni se tambalea. La copia es mas pequena, palida, sin lo que ondea y no habla. No decide nada (ADR-0008).
 */
import * as Phaser from 'phaser';
import { sfx } from '../../audio/sfx';
import { panAt } from '../../audio/voices';
import { BOARD, SLAMMER } from '../../config/balance';
import type { Enemy } from '../../core/combat';
import { diveProgress, divePoint, isDiveEnraged, type Dive, type DiveHit, type DivePoint, type DiveStage } from '../../core/diveFight';
import { reducedMotion } from '../../reducedMotion';
import { text } from '../../../i18n';
import { BossBubble, type BubbleStyle } from '../bossBubble';
import type { Effects } from '../effects';
import type { EnemyView } from '../enemyView';
import { FLYER_LOOK } from '../flyers/flyerView';
import { DEPTH, entityDepth, perspective } from '../layout';
import { FLAME_SIZE, FROST_SIZE, TEX, artInv } from '../textures';
import { SLAMMER_DESIGN } from './catalog';
import type { SlammerDesign } from './design';
import { DiveStreak, DizzyRing, boing, crack } from './diveFx';
import { SlammerFigure, aimAt } from './slammerFigure';
import { SLAMMER_TEX } from './textures';

export const SLAMMER_LOOK = {
  unitsPerCell: 160,
  /** Por donde va en el carril: un pelo por delante de lo sembrado, para verse entero en el suelo. */
  footY: 0.62,
  /** Lo alto que da vueltas, en casillas: como lo que vuela. */
  altitude: FLYER_LOOK.altitude,
  copyScale: 0.74,
  bobMs: 900,
  /** Grados que se inclina hacia delante al volar. */
  lean: 7,
  /** Lo que tarda en ponerse en cada postura (ms). */
  ease: { aim: 45, fly: 90 },
  /** Mareado: lo que se tambalea, en grados y en unidades del dibujo, y cada cuanto. */
  sway: { angle: 8, x: 5, ms: 210 },
  stars: { count: 3, rx: 34, ry: 11, scale: 0.72, turnMs: 1_300 },
  shadow: { width: 0.5, height: 0.15, air: 0.55, ground: 0.95 },
  /** Cuanto cuenta para abrir su ficha, en casillas alrededor: es diminuto y no para quieto. */
  touch: 0.42,
  /** Bocadillo amarillo y negro, con la letra inclinada de quien va con prisa. */
  bubble: {
    font: 'ui-rounded, "Nunito", system-ui, sans-serif',
    fontSize: 20,
    fontStyle: 'italic 900',
    bg: 0xfff3b0,
    bgAlpha: 0.98,
    edge: 0x3a1a44,
    text: '#2a1032',
    cursor: false,
    corner: 9,
  } satisfies BubbleStyle,
  /** No vuelve a hablar por su cuenta si acaba de hacerlo (ms de juego). */
  quietMs: 6_000,
  flame: { x: 10, y: 6, scale: 0.9 },
  frost: { x: 6, y: 30, scale: 0.9 },
  burnTint: 0x5a1e00,
  chillTint: 0x9fd0ff,
  rage: 0xffd23f,
} as const;

interface Pulse {
  v: number;
}

const clamp01 = (t: number): number => Phaser.Math.Clamp(t, 0, 1);

export class SlammerView implements EnemyView {
  private readonly figure: SlammerFigure;
  private readonly shadow: Phaser.GameObjects.Image;
  /** Lo que va con el sin girar: la llama, la escarcha y las estrellas. */
  private readonly over: Phaser.GameObjects.Container;
  private readonly flame: Phaser.GameObjects.Image;
  private readonly frost: Phaser.GameObjects.Image;
  private readonly stars: Phaser.GameObjects.Image[];
  private readonly ring: DizzyRing;
  private streak: DiveStreak | null = null;
  private bubble: BossBubble | null = null;
  private readonly still = reducedMotion();
  private readonly copy: boolean;
  private readonly offset = Math.random() * Math.PI * 2;
  private readonly hurt: Pulse = { v: 0 };
  private readonly call: Pulse = { v: 0 };
  private readonly land: Pulse = { v: 0 };
  private flashTimer?: Phaser.Time.TimerEvent;
  private dive: Dive;
  private stage: DiveStage;
  /** A que altura da al caer, en casillas: la del paraguas de su blanco, o el suelo. */
  private floor = 0;
  /** Lo alto que va, en casillas, y desde donde salio rebotado. */
  private lift = 0;
  private dropFrom = 0;
  /** Hacia donde apunta al lanzarse y con que angulo toco el suelo. */
  private aim: { readonly angle: number; readonly facing: 1 | -1 } = { angle: 0, facing: 1 };
  private angle = 0;
  private spinFrom = 0;
  private facing = 1;
  private fold = 0;
  private stretch = 0;
  private foot = { x: 0, y: 0, cellWidth: 1 };
  private scale = 1;
  private rage: boolean;
  private burning = false;
  private chilled = false;
  private gone = false;
  private lastLine = -Infinity;
  private lastSync: number;
  /** Con voz: la galeria lo calla para no repetirla en cada propuesta. */
  voiced = true;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    enemy: Enemy,
    emerge: boolean,
    readonly design: SlammerDesign = SLAMMER_DESIGN,
    /** Donde esta segun su turno: la galeria lo deja dando vueltas en su sitio. */
    private readonly pointOf: (dive: Dive) => DivePoint = divePoint,
  ) {
    this.copy = enemy.kind === 'slammerCopy';
    this.dive = enemy.dive as Dive;
    this.stage = this.dive.stage;
    this.rage = isDiveEnraged(enemy);
    this.lastSync = scene.time.now;
    this.shadow = scene.add.image(0, 0, TEX.shadow).setDepth(DEPTH.groundFx + 1);
    this.figure = new SlammerFigure(scene, design, this.copy ? 'copy' : 'boss');
    const { flame, frost, stars } = SLAMMER_LOOK;
    this.flame = scene.add.image(flame.x, flame.y, TEX.flame).setOrigin(0.5, FLAME_SIZE.footY / FLAME_SIZE.height).setScale(flame.scale * artInv()).setVisible(false);
    this.frost = scene.add.image(frost.x, frost.y, TEX.frost).setOrigin(0.5, FROST_SIZE.footY / FROST_SIZE.height).setScale(frost.scale * artInv()).setVisible(false);
    this.stars = Array.from({ length: stars.count }, () => scene.add.image(0, 0, SLAMMER_TEX.star).setVisible(false));
    this.over = scene.add.container(0, 0, [this.frost, this.flame, ...this.stars]);
    this.ring = new DizzyRing(scene);
    if (this.stage === 'diving') this.startDive(1);
    this.sync(enemy);
    if (emerge) {
      this.land.v = 1;
      scene.tweens.add({ targets: this.land, v: 0, duration: 420, ease: 'Quad.Out' });
      fx.dirt(this.foot.x, this.foot.y, this.copy ? 5 : 12);
      if (!this.copy) scene.time.delayedCall(700, () => !this.gone && this.say(text().slammer.entrance, 2600));
    }
  }

  /** Lo que para su picado: a que altura, en casillas, esta el paraguas de la casilla a la que va, o 0. Lo dice `DiveStage`. */
  setFloor(cells: number): void {
    if (this.stage === 'diving') this.floor = cells;
  }

  sync(enemy: Enemy): void {
    if (this.gone || !enemy.dive) return;
    const { now } = this.scene.time;
    const deltaMs = Phaser.Math.Clamp(now - this.lastSync, 0, 100);
    this.lastSync = now;
    this.dive = enemy.dive;
    if (this.dive.stage !== this.stage) this.enter(this.dive.stage);
    this.place(this.pointOf(this.dive), deltaMs);
    this.setBurning(enemy.burn !== null);
    this.setChilled(enemy.slow !== null);
    const rage = isDiveEnraged(enemy);
    if (rage && !this.rage) this.enraged();
    this.rage = rage;
  }

  private enter(stage: DiveStage): void {
    const from = this.stage;
    this.stage = stage;
    // Al acabar la caida, y no solo en el suelo: una copia vuelve arriba en cuanto golpea.
    this.streak?.fade();
    this.streak = null;
    if (stage === 'diving') this.startDive(0);
    if (stage !== 'down') return;
    this.dropFrom = from === 'diving' ? this.floor : this.lift;
    this.spinFrom = this.angle;
  }

  /** Elige el giro con el que cae de punta hacia su blanco. `t`: 1 si ya iba cayendo al cargar la partida. */
  private startDive(t: number): void {
    const { target, from } = this.dive;
    if (!target) return;
    const start = this.screen(from, SLAMMER_LOOK.altitude);
    const end = this.screen({ x: target.col + 0.5, lane: target.lane }, this.floor);
    this.aim = aimAt(this.design.lead, Phaser.Math.RadToDeg(Math.atan2(end.y - start.y, end.x - start.x)));
    if (t === 1) [this.angle, this.facing, this.fold] = [this.aim.angle, this.aim.facing, 1];
    this.streak = new DiveStreak(this.scene, start);
  }

  /** Donde cae en pantalla un punto del jardin a `lift` casillas del suelo. */
  private screen(at: { readonly x: number; readonly lane: number }, lift: number): { x: number; y: number; cellWidth: number; scale: number } {
    const foot = { x: at.x, y: at.lane + SLAMMER_LOOK.footY };
    const ground = perspective.toScreen(foot);
    const cellWidth = perspective.cellWidthAt(foot);
    const scale = (cellWidth / SLAMMER_LOOK.unitsPerCell) * this.design.size * (this.copy ? SLAMMER_LOOK.copyScale : 1);
    // Posado apoya la barriga; en el aire cuenta el centro del cuerpo.
    return { x: ground.x, y: ground.y - lift * cellWidth - this.design.belly * scale * clamp01(1 - lift / SLAMMER_LOOK.altitude), cellWidth, scale };
  }

  private place(point: DivePoint, deltaMs: number): void {
    const { altitude } = SLAMMER_LOOK;
    const { dive, stage, still } = this;
    const { now } = this.scene.time;
    const bounce = clamp01((dive.stageMs - dive.ms) / SLAMMER.bounceMs);
    const dazed = stage === 'down' && dive.dazed;
    if (stage === 'circling') this.lift = point.height * altitude;
    else if (stage === 'diving') this.lift = Phaser.Math.Linear(this.floor, altitude, point.height);
    else this.lift = dazed ? this.dropFrom * (1 - bounce * bounce) + point.height * altitude : 0;

    const at = this.screen(point, this.lift);
    const before = this.figure.holder.x;
    const ground = perspective.toScreen({ x: point.x, y: point.lane + SLAMMER_LOOK.footY });
    this.foot = { x: ground.x, y: ground.y, cellWidth: at.cellWidth };
    this.scale = at.scale;
    const resting = dazed && bounce >= 1;
    this.turn(at.x - before, bounce, dazed, resting, deltaMs);

    const bob = still || stage !== 'circling' ? 0 : Math.sin((now / SLAMMER_LOOK.bobMs) * Math.PI * 2 + this.offset) * this.design.bob * at.scale * point.height;
    const sway = resting && !still ? Math.sin(now / SLAMMER_LOOK.sway.ms + this.offset) : 0;
    const { holder } = this.figure;
    const depth = entityDepth(ground.y) + (this.lift > 0.02 ? 60 : 0);
    holder.setPosition(at.x + (sway * SLAMMER_LOOK.sway.x + this.hurt.v * 8) * at.scale, at.y + bob).setDepth(depth);
    this.figure.pose(
      {
        fold: this.fold,
        beat: stage === 'circling' && !still ? 1 : 0,
        angle: this.angle + sway * SLAMMER_LOOK.sway.angle,
        facing: this.facing,
        stretch: this.stretch,
        slump: Math.max(this.land.v, this.hurt.v * 0.6, resting ? 0.55 : 0),
      },
      at.scale,
    );
    this.figure.setFace(this.faceNow(dazed));
    this.over.setPosition(holder.x, holder.y).setScale(at.scale).setDepth(depth + 0.3);
    this.spinStars(dazed && bounce > 0.6);
    this.ring.sync(resting ? dive.ms / dive.stageMs : null, this.foot, depth - 0.5);
    this.streak?.sync(holder.x, holder.y, at.cellWidth);
    this.placeShadow(ground.x, ground.y, clamp01(this.lift / altitude));
    this.followBubble();
  }

  private faceNow(dazed: boolean) {
    if (dazed) return 'dizzy';
    if (this.stage === 'diving') return 'dive';
    if (this.call.v > 0.15) return 'talk';
    return this.rage ? 'rage' : 'idle';
  }

  /** Hacia donde mira, cuanto gira y como lleva las alas: se acerca poco a poco a lo que toca. */
  private turn(moved: number, bounce: number, dazed: boolean, resting: boolean, deltaMs: number): void {
    const { ease, lean } = SLAMMER_LOOK;
    const near = (ms: number) => (deltaMs > 0 ? 1 - Math.exp(-deltaMs / ms) : 0);
    const go = (from: number, to: number, t: number) => from + (to - from) * t;
    if (this.stage === 'diving') {
      const t = near(ease.aim);
      this.angle = go(this.angle, this.aim.angle, t);
      this.facing = go(this.facing, this.aim.facing, t);
      this.fold = go(this.fold, 1, t);
      this.stretch = go(this.stretch, diveProgress(this.dive) > 0.25 ? 1 : 0, t);
      return;
    }
    const t = near(ease.fly);
    this.stretch = go(this.stretch, 0, near(ease.aim));
    if (this.stage === 'down') {
      this.facing = go(this.facing, Math.sign(this.facing) || 1, t);
      this.fold = go(this.fold, dazed ? 0.62 : 0.85, t);
      // Rebotado, da una vuelta entera y cae de barriga; si aplasto, se queda de pie.
      if (dazed) this.angle = resting || this.still ? 0 : go(this.spinFrom, this.facing > 0 ? 360 : -360, bounce);
      else this.angle = go(this.angle, 0, near(ease.aim));
      return;
    }
    const facing = Math.abs(moved) < 0.15 ? Math.sign(this.facing) || 1 : moved < 0 ? 1 : -1;
    this.facing = go(this.facing, facing, t);
    this.angle = go(Phaser.Math.Angle.WrapDegrees(this.angle), this.still ? 0 : -facing * lean, t);
    this.fold = go(this.fold, 0, t);
  }

  /** Las estrellas le dan vueltas a la cabeza: las de detras, mas pequenas y palidas. */
  private spinStars(on: boolean): void {
    const { rx, ry, scale, turnMs } = SLAMMER_LOOK.stars;
    const side = Math.sign(this.facing) || 1;
    this.stars.forEach((star, i) => {
      star.setVisible(on);
      if (!on) return;
      const a = ((this.still ? 0.15 : this.scene.time.now / turnMs) + i / this.stars.length) * Math.PI * 2;
      const front = 0.5 + 0.5 * Math.sin(a);
      star
        .setPosition(this.design.stars.x * side + Math.cos(a) * rx, this.design.stars.y + Math.sin(a) * ry)
        .setScale(scale * artInv() * (0.7 + 0.45 * front))
        .setAlpha(0.65 + 0.35 * front)
        .setAngle(this.still ? 0 : a * 40);
    });
  }

  private placeShadow(x: number, y: number, up: number): void {
    const { width, height, air, ground } = SLAMMER_LOOK.shadow;
    const size = this.foot.cellWidth * (this.copy ? SLAMMER_LOOK.copyScale : 1) * (1 - up * 0.25);
    this.shadow.setPosition(x, y).setDisplaySize(size * width, size * height).setAlpha(Phaser.Math.Linear(ground, air, up));
  }

  /** Llego a su casilla: en que acabo el picado. */
  struck(hit: DiveHit): void {
    if (this.gone) return;
    const { x, y, cellWidth } = this.foot;
    const { dive, fx, scene } = this;
    const cell = dive.target;
    const ground = cell ? perspective.toScreen({ x: cell.col + 0.5, y: cell.lane + 0.5 }) : { x, y };
    const size = cellWidth * (this.copy ? SLAMMER_LOOK.copyScale : 1);
    this.pulse(this.land, 320);
    if (hit === 'bounced' || hit === 'broken') {
      const top = ground.y - this.floor * cellWidth;
      boing(scene, ground.x, top, size * 1.15, entityDepth(ground.y) + 62);
      fx.bits(ground.x, top, 4);
      if (hit === 'bounced') this.remark(text().slammer.bounce);
      return;
    }
    fx.dirt(ground.x, ground.y, hit === 'crushed' ? 16 : 8);
    if (hit !== 'hurt') crack(scene, ground.x, ground.y, size * (hit === 'crushed' ? 1.05 : 0.7), DEPTH.highlight + 1);
    if (hit === 'missed') return;
    fx.leaves(ground.x, ground.y - cellWidth * 0.3, hit === 'crushed' ? 14 : 5);
    fx.groundRing(ground.x, ground.y, size * 1.5, size * 0.7, 0xffffff, DEPTH.highlight + 1, 300, 0.7);
    if (hit === 'crushed') this.remark(text().slammer.crush);
  }

  /** La traca lo tumba en pleno vuelo. */
  knocked(): void {
    if (this.gone) return;
    boing(this.scene, this.figure.holder.x, this.figure.holder.y, this.foot.cellWidth, entityDepth(this.foot.y) + 62);
    this.remark(text().slammer.bounce);
  }

  /** Se levanta y vuelve arriba. */
  rose(): void {
    if (this.gone) return;
    this.fx.dirt(this.foot.x, this.foot.y, this.copy ? 3 : 7);
  }

  private enraged(): void {
    const { x, y } = this.figure.holder;
    this.fx.ring(x, y, this.foot.cellWidth * 1.3, SLAMMER_LOOK.rage, this.figure.holder.depth + 1, 420);
    this.say(text().slammer.rage, 2400);
  }

  /** Dice algo, salvo que acabe de hablar. */
  remark(line: string): void {
    if (this.scene.time.now - this.lastLine >= SLAMMER_LOOK.quietMs) this.say(line, 1900);
  }

  /** Dice una frase cualquiera en su bocadillo. */
  taunt(line: string): void {
    this.say(line, 2400);
  }

  private say(line: string, lifeMs: number, force = false): void {
    if (this.copy || (this.gone && !force)) return;
    this.lastLine = this.scene.time.now;
    if (this.voiced) sfx.play('slammerTalk', panAt(this.dive.ground?.x ?? this.dive.from.x, BOARD.columns));
    this.pulse(this.call, 620);
    this.bubble?.close();
    this.bubble = new BossBubble(this.scene, this.fx, line, SLAMMER_LOOK.bubble, lifeMs);
    this.followBubble();
  }

  private followBubble(): void {
    if (!this.bubble?.alive || !this.figure.holder.active) return;
    const { x, y } = this.figure.holder;
    this.bubble.follow(x + this.design.stars.x * 0.5 * this.scale, y + (this.design.stars.y - 4) * this.scale);
  }

  chomp(): void {}

  spat(): void {}

  inhale(): void {}

  sang(): void {}

  hit(): void {
    this.pulse(this.hurt, 220);
    this.flash();
  }

  blasted(): void {
    this.pulse(this.hurt, 380);
    this.flash();
  }

  frosted(): void {
    this.pulse(this.hurt, 300);
    this.flash(0xd8f3ff, 160);
    this.fx.frost(this.figure.holder.x, this.figure.holder.y, 5);
  }

  /** El muro de hielo no lo empuja: o esta arriba o esta donde cayo. */
  shoved(): void {}

  /** Derrotado: "Que... rapido...". Cae donde este, se le aflojan las alas y se deshace. La copia revienta en el aire. */
  die(): void {
    this.streak?.fade();
    this.ring.destroy();
    const { scene, fx, figure, shadow } = this;
    const { holder } = figure;
    if (this.copy) {
      this.stop();
      fx.bits(holder.x, holder.y, 9);
      fx.ring(holder.x, holder.y, this.foot.cellWidth * 0.8, 0xd8cdf5, holder.depth + 0.5, 260);
      this.fadeOut(160);
      return;
    }
    this.say(text().slammer.die, 2600);
    this.stop();
    figure.setFace('dizzy');
    const down = this.foot.y - this.design.belly * 0.8 * this.scale;
    const fallMs = this.lift > 0.1 ? 520 : 1;
    if (fallMs > 1 && !this.still) scene.tweens.add({ targets: holder, angle: holder.angle + 360, duration: fallMs, ease: 'Sine.In' });
    scene.tweens.add({
      targets: holder,
      y: down,
      duration: fallMs,
      ease: 'Quad.In',
      onUpdate: () => this.followBubble(),
      onComplete: () => {
        fx.dirt(holder.x, this.foot.y, 14);
        crack(scene, holder.x, this.foot.y, this.foot.cellWidth * 0.8, DEPTH.highlight + 1);
        scene.tweens.add({ targets: holder, scaleY: holder.scaleY * 0.72, duration: 110, yoyo: true, ease: 'Quad.Out' });
        scene.time.delayedCall(1_900, () => {
          fx.bits(holder.x, holder.y, 14);
          fx.sparkles(holder.x, holder.y, 12);
          this.fadeOut(300);
        });
      },
    });
    shadow.setAlpha(SLAMMER_LOOK.shadow.ground);
  }

  private fadeOut(duration: number): void {
    const { scene, shadow } = this;
    const { holder } = this.figure;
    scene.tweens.add({ targets: holder, scaleX: 0, scaleY: 0, duration, ease: 'Back.In', onComplete: () => this.destroy() });
    scene.tweens.add({ targets: shadow, alpha: 0, duration });
  }

  /** No cruza nunca; si la partida lo pidiera, se va por arriba. */
  escape(): void {
    this.say(text().slammer.escape, 2000);
    this.stop();
    const { scene, foot } = this;
    const { holder } = this.figure;
    scene.tweens.add({ targets: [holder, this.shadow], x: holder.x - foot.cellWidth * 5, duration: 620, ease: 'Quad.In' });
    scene.tweens.add({ targets: holder, y: holder.y - foot.cellWidth * 3, duration: 620, ease: 'Quad.In' });
    scene.tweens.add({ targets: [holder, this.shadow], alpha: 0, delay: 460, duration: 160, onComplete: () => this.destroy() });
  }

  /** La partida se perdio: da botes de alegria donde este. */
  cheer(): void {
    this.say(text().slammer.cheer, 2600);
    this.stop();
    this.ring.destroy();
    this.figure.setFace('talk');
    const { holder } = this.figure;
    this.scene.tweens.add({ targets: holder, y: holder.y - this.foot.cellWidth * 0.22, duration: 190, yoyo: true, repeat: -1, ease: 'Quad.Out', delay: this.copy ? Math.random() * 200 : 0 });
  }

  /** Donde le dan las espinas y las semillas: en el cuerpo, no en su sombra. */
  reach(): { x: number; y: number } {
    return { x: this.figure.holder.x, y: this.figure.holder.y };
  }

  ground(): { x: number; y: number; cellWidth: number } {
    return this.foot;
  }

  contains(x: number, y: number): boolean {
    const { holder } = this.figure;
    return !this.gone && Phaser.Math.Distance.Between(x, y, holder.x, holder.y) <= SLAMMER_LOOK.touch * this.foot.cellWidth;
  }

  private setBurning(burning: boolean): void {
    if (burning === this.burning) return;
    this.burning = burning;
    this.flame.setVisible(burning);
    if (!this.flashTimer) this.applyRestingTint();
  }

  private setChilled(chilled: boolean): void {
    if (chilled === this.chilled) return;
    this.chilled = chilled;
    this.frost.setVisible(chilled);
    if (!this.flashTimer) this.applyRestingTint();
  }

  /** Tinte de reposo: azul frio si va lento (gana al quemado), oscuro si arde. */
  private applyRestingTint(): void {
    if (this.gone) return;
    if (this.chilled) this.figure.tint(SLAMMER_LOOK.chillTint);
    else if (this.burning) this.figure.tint(SLAMMER_LOOK.burnTint, Phaser.TintModes.ADD);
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
    value.v = 1;
    this.scene.tweens.killTweensOf(value);
    this.scene.tweens.add({ targets: value, v: 0, duration: durationMs, ease: 'Quad.Out' });
  }

  /** Deja de responder: quita el destello, la llama, la escarcha y las estrellas. */
  private stop(): void {
    this.gone = true;
    this.flashTimer?.remove();
    this.flashTimer = undefined;
    this.figure.tint(null);
    this.over.setVisible(false);
  }

  /** Lo quita sin animar: la galeria, al volver a empezar. */
  destroy(): void {
    this.gone = true;
    this.flashTimer?.remove();
    this.streak?.fade();
    this.ring.destroy();
    this.figure.destroy();
    this.over.destroy();
    this.shadow.destroy();
  }
}
