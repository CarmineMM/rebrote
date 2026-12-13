/**
 * Michelangelo, el Paciente (T-056), jefe del brote 5: una estatua de marmol con forma de bicho (`michelangeloArt.ts`) que
 * duerme en el tablero desde la ronda 1. Dormida respira despacio y suelta alguna "z"; al recibir balas salta polvo de marmol;
 * al vaciarse destella y vuelve llena (MI-03). En cada cambio de ronda salta a su casilla nueva en una parabola y cae con un
 * golpe que aplasta lo que haya, diciendo su frase (MI-08). Al despertar se le encienden las grietas y los ojos, y camina
 * meciendose hacia la salida, mordiendo al paso. Al caer se desmorona en esquirlas. Tambien `StatueMark`, la casilla agrietada
 * a la que va a saltar (MI-06). No decide nada (ADR-0008): todo sale del estado y de los eventos que le cuenta la escena.
 *
 * `MichelangeloView`: dormida respira y suelta "z"; `appear` cae del cielo, `leap` salta en parabola de la casilla de
 * antes a la nueva, `refilled` destella al vaciarse y `woke` le enciende las grietas; despierta se mece al andar y
 * muerde al paso. `StatueMark` sigue a `RoundState.landing`: la casilla a la que saltara, con un borde ambar que late y
 * una silueta transparente de la estatua encima.
 */
import * as Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { panAt } from '../audio/voices';
import { BOARD, ENEMIES } from '../config/balance';
import type { Cell } from '../core/board';
import { isAsleep, type Enemy } from '../core/combat';
import { BossBubble, type BubbleStyle } from './bossBubble';
import type { Effects } from './effects';
import { DEPTH, entityDepth, perspective } from './layout';
import { STATUE_DESIGN, STATUE_RIGS, STATUE_SIZE, type Point, type StatueDesign, type StatueMood, type StatueRig } from './michelangeloArt';
import { FLAME_SIZE, FROST_SIZE, STATUE_TEX, TEX, artInv } from './textures';
import type { EnemyView } from './wormView';
import { text } from '../../i18n';

export const STATUE_LOOK = {
  unitsPerCell: 160,
  /** Donde apoya dentro de su carril, como los gusanos. */
  footY: 0.64,
  /** Tamano respecto a sus medidas de diseno: cabe en su casilla de ancho y asoma algo por encima. */
  size: 0.95,
  /** Dormida: lo que se hincha al respirar, cada cuanto respira y cada cuanto suelta una "z" (con extras). */
  breath: { amount: 0.014, periodMs: 2600, zEveryMs: 2300 },
  /** El salto de una casilla a otra (MI-07): lo que dura y lo alto que sube (casillas). En tiempo real. */
  leap: { ms: 640, height: 1.3 },
  /** Al aparecer en la ronda 1 (MI-01): cae del cielo. */
  drop: { ms: 720, height: 5 },
  /** Despierta: cuanto se mece al andar (grados) y cuantas veces por casilla. */
  waddle: { degrees: 4, perCell: 2.2 },
  /** El brillo de las grietas despierta: entre estos dos, latiendo. */
  crackGlow: { min: 0.55, max: 1, periodMs: 900 },
  /** Esquirlas al recibir un golpe, al caer en su casilla, al despertar y al desmoronarse. */
  chips: { hit: 2, land: 8, wake: 12, die: 22 },
  /** Bocadillo de placa de piedra: fondo de marmol, borde gris y letra de inscripcion. */
  bubble: {
    font: 'Georgia, "Times New Roman", serif',
    fontSize: 19,
    fontStyle: 'bold italic',
    bg: 0xf3f0e8,
    bgAlpha: 0.97,
    edge: 0x8f8c88,
    text: '#3a3640',
    cursor: false,
    corner: 6,
  } satisfies BubbleStyle,
  /** Quemado y frenado: llama y escarcha respecto al centro del cuerpo (pixeles de diseno). */
  flame: { x: 10, y: -150, scale: 1.5 },
  frost: { x: 30, y: -110, scale: 1.2, angle: 30 },
  burnTint: 0x5a1e00,
  chillTint: 0x9fd0ff,
  /** El color del despertar: el de las grietas. */
  wakeColor: 0xd8ff7a,
  /** Tumbada antes de la ronda final (T-061): mas brillos, esquirlas y un destello mas grande (casillas). */
  topple: { sparkles: 22, chips: 10, glow: 2.6 },
} as const;

interface Pulse {
  v: number;
}

const smooth = (t: number) => t * t * (3 - 2 * t);

/** La estatua en un contenedor: la figura con su cara y, encima, el brillo de las grietas (aditivo). */
class StatueFigure {
  readonly holder: Phaser.GameObjects.Container;
  readonly body: Phaser.GameObjects.Image;
  readonly cracks: Phaser.GameObjects.Image;
  readonly rig: StatueRig;
  private mood: StatueMood = 'sleep';

  constructor(
    scene: Phaser.Scene,
    readonly design: StatueDesign,
    x: number,
    y: number,
    extras: Phaser.GameObjects.GameObject[] = [],
  ) {
    const inv = artInv();
    const { figure } = STATUE_SIZE;
    this.rig = STATUE_RIGS[design];
    const origin = { x: figure.footX / figure.width, y: figure.footY / figure.height };
    this.body = scene.add.image(0, 0, STATUE_TEX.figure(design, 'sleep')).setOrigin(origin.x, origin.y).setScale(inv);
    this.cracks = scene.add.image(0, 0, STATUE_TEX.cracks(design)).setOrigin(origin.x, origin.y).setScale(inv).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
    this.holder = scene.add.container(x, y, [this.body, this.cracks, ...extras]);
  }

  setFace(mood: StatueMood): void {
    if (mood === this.mood) return;
    this.mood = mood;
    this.body.setTexture(STATUE_TEX.figure(this.design, mood));
  }

  /** Punto de pantalla de un punto de la figura (pixeles de diseno respecto a los pies). */
  point(p: Point): { x: number; y: number } {
    return { x: this.holder.x + p.x * this.holder.scaleX, y: this.holder.y + p.y * this.holder.scaleY };
  }
}

export class MichelangeloView implements EnemyView {
  private readonly figure: StatueFigure;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly flame: Phaser.GameObjects.Image;
  private readonly frost: Phaser.GameObjects.Image;
  private boardX: number;
  private footY: number;
  private cellWidth: number;
  private scale: number;
  private asleep = true;
  /** El brillo de las grietas, de 0 (dormida) a 1 (despierta): sube al despertar. */
  private readonly awake: Pulse = { v: 0 };
  private readonly hurt: Pulse = { v: 0 };
  private readonly kick: Pulse = { v: 0 };
  private readonly lunge: Pulse = { v: 0 };
  private readonly stir: Pulse = { v: 0 };
  private readonly shine: Pulse = { v: 0 };
  /** El salto de casilla (o la caida del cielo): de donde a donde, en casillas, y por donde va (0 a 1). */
  private flight: { from: Point; to: Point; height: number; t: Pulse } | null = null;
  private lastZAt = 0;
  private burning = false;
  private chilled = false;
  private flashTimer?: Phaser.Time.TimerEvent;
  private bubble: BossBubble | null = null;
  private gone = false;
  /** Si sus frases suenan (en la galeria, no). */
  voiced = true;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    enemy: Enemy,
    /** No hace falta: aparece con `appear` (MI-01) y salta con `leap`. Se acepta por la firma de `createEnemyView`. */
    _emerge = false,
    _emergeDelayMs = 0,
    /** Otra propuesta que la del juego: la galeria `/proposals/jefes.html` compara asi las tres (MI-14). */
    design: StatueDesign = STATUE_DESIGN,
  ) {
    this.boardX = enemy.x;
    this.footY = enemy.lane + STATUE_LOOK.footY;
    const ground = perspective.toScreen({ x: enemy.x, y: this.footY });
    this.cellWidth = perspective.cellWidthAt({ x: enemy.x, y: this.footY });
    this.scale = (this.cellWidth / STATUE_LOOK.unitsPerCell) * STATUE_LOOK.size;
    const depth = entityDepth(ground.y);
    const inv = artInv();
    this.shadow = scene.add
      .image(ground.x, ground.y, TEX.shadow)
      .setDisplaySize(this.cellWidth * 1.25, this.cellWidth * 0.3)
      .setDepth(depth - 0.5);
    this.flame = scene.add
      .image(STATUE_LOOK.flame.x, STATUE_LOOK.flame.y, TEX.flame)
      .setOrigin(0.5, FLAME_SIZE.footY / FLAME_SIZE.height)
      .setVisible(false);
    this.frost = scene.add
      .image(STATUE_LOOK.frost.x, STATUE_LOOK.frost.y, TEX.frost)
      .setOrigin(0.5, FROST_SIZE.footY / FROST_SIZE.height)
      .setAngle(STATUE_LOOK.frost.angle)
      .setScale(STATUE_LOOK.frost.scale * inv)
      .setVisible(false);
    this.figure = new StatueFigure(scene, design, ground.x, ground.y, [this.frost, this.flame]);
    this.figure.holder.setDepth(depth);
    if (!isAsleep(enemy)) {
      this.asleep = false;
      this.awake.v = 1;
    }
    this.sync(enemy);
  }

  /**
   * Coloca y pone en postura la estatua segun el estado, en cada fotograma. Dormida respira; despierta se mece al andar segun
   * lo que avanza (`stride` suma lo que anda sin moverse, en la galeria). Mientras salta, la parabola manda sobre donde esta.
   */
  sync(enemy: Enemy, stride = 0): void {
    const now = this.scene.time.now;
    const asleep = isAsleep(enemy);
    // Despierta sin pasar por `woke` (una partida cargada): las grietas ya brillan.
    if (this.asleep && !asleep && this.awake.v === 0 && !this.scene.tweens.isTweening(this.awake)) this.awake.v = 1;
    this.asleep = asleep;
    this.boardX = enemy.x;
    let foot: Point = { x: enemy.x, y: enemy.lane + STATUE_LOOK.footY };
    let lift = 0;
    const flight = this.flight;
    if (flight) {
      const t = smooth(flight.t.v);
      foot = { x: flight.from.x + (flight.to.x - flight.from.x) * t, y: flight.from.y + (flight.to.y - flight.from.y) * t };
      // La parabola sube y baja; la caida del cielo solo baja.
      lift = flight.from.x === flight.to.x && flight.from.y === flight.to.y ? (1 - flight.t.v) * flight.height : Math.sin(flight.t.v * Math.PI) * flight.height;
    }
    this.footY = foot.y;
    const ground = perspective.toScreen(foot);
    this.cellWidth = perspective.cellWidthAt(foot);
    this.scale = (this.cellWidth / STATUE_LOOK.unitsPerCell) * STATUE_LOOK.size;
    const depth = entityDepth(ground.y);
    const holder = this.figure.holder;
    holder.setDepth(depth + (lift > 0 ? 40 : 0));
    this.shadow.setDepth(depth - 0.5);

    const { breath, waddle } = STATUE_LOOK;
    const breathe = asleep ? Math.sin((now / breath.periodMs) * Math.PI * 2) * breath.amount : 0;
    const step = asleep ? 0 : Math.sin((enemy.x - stride) * waddle.perCell * Math.PI * 2);
    const hurt = this.hurt.v;
    const squash = this.kick.v * 0.06;
    holder
      .setPosition(ground.x + this.kick.v * 6 * this.scale - this.lunge.v * 12 * this.scale, ground.y - lift * this.cellWidth)
      .setScale(this.scale * (1 + hurt * 0.04 + squash), this.scale * (1 + breathe - hurt * 0.04 - squash))
      .setAngle(step * waddle.degrees - this.lunge.v * 6);
    this.shadow
      .setPosition(ground.x, ground.y)
      .setDisplaySize(this.cellWidth * 1.25 * (1 - Math.min(0.5, lift * 0.25)), this.cellWidth * 0.3)
      .setAlpha(1 - Math.min(0.6, lift * 0.3));

    // Las grietas: dormida no brillan; despierta laten, mas tras un golpe.
    const { crackGlow } = STATUE_LOOK;
    const beat = 0.5 + 0.5 * Math.sin((now / crackGlow.periodMs) * Math.PI * 2);
    const glow = this.awake.v * (crackGlow.min + (crackGlow.max - crackGlow.min) * beat);
    this.figure.cracks.setAlpha(Math.min(1, glow + this.shine.v * 0.6));

    const biting = !asleep && enemy.attackMs !== null;
    const windup = biting ? Phaser.Math.Clamp(1 - (enemy.attackMs ?? 0) / ENEMIES.michelangelo.firstBiteMs, 0, 1) : 0;
    const mood: StatueMood = hurt > 0.4 && !asleep ? 'hurt' : asleep ? (this.stir.v > 0.05 || this.bubble?.alive ? 'stir' : 'sleep') : this.lunge.v > 0.3 || windup > 0.5 ? 'bite' : 'awake';
    this.figure.setFace(mood);

    this.setBurning(enemy.burn !== null);
    this.setChilled(enemy.slow !== null);
    if (asleep && !flight && this.fx.quality.extras && now - this.lastZAt >= breath.zEveryMs) {
      this.lastZAt = now;
      this.snore();
    }
    if (this.bubble?.alive) {
      const top = this.figure.point(this.figure.rig.bubble);
      this.bubble.follow(top.x, top.y);
    }
  }

  /** Aparece en la ronda 1 (MI-01): cae del cielo en su casilla con un golpe, y dice su frase. */
  appear(): void {
    if (this.gone) return;
    const at = { x: this.boardX, y: this.footY };
    this.fly(at, at, STATUE_LOOK.drop.height, STATUE_LOOK.drop.ms, 'Quad.In');
  }

  /** Salta de `from` a donde ya esta (MI-07), en una parabola, y cae con un golpe que aplasta lo que haya. */
  leap(from: Cell): void {
    if (this.gone) return;
    this.fly({ x: from.col + 0.5, y: from.lane + STATUE_LOOK.footY }, { x: this.boardX, y: this.footY }, STATUE_LOOK.leap.height, STATUE_LOOK.leap.ms, 'Sine.InOut');
  }

  private fly(from: Point, to: Point, height: number, ms: number, ease: string): void {
    if (this.flight) this.scene.tweens.killTweensOf(this.flight.t);
    const t: Pulse = { v: 0 };
    this.flight = { from, to, height, t };
    this.pulse(this.stir, ms + 1600);
    this.scene.tweens.add({
      targets: t,
      v: 1,
      duration: ms,
      ease,
      onComplete: () => {
        this.flight = null;
        this.landed();
      },
    });
  }

  /** El golpe al caer: polvo, esquirlas, un anillo en el suelo, se aplasta un poco y dice su frase. */
  private landed(): void {
    if (this.gone) return;
    const { x, y } = this.shadow;
    this.pulse(this.kick, 260);
    this.fx.dirt(x, y, 12);
    this.fx.clods(x, y, 6);
    this.chips(STATUE_LOOK.chips.land, { x: 0, y: -40 });
    this.fx.groundRing(x, y, this.cellWidth * 1.9, this.cellWidth * 0.55, 0xe7e4dc, this.figure.holder.depth - 0.4, 420);
    this.say(text().michelangelo.crush, 2600);
  }

  /**
   * Se vacio dormida y vuelve llena (MI-03): destella como marmol pulido, con brillos. Si la tumbaron antes de la ronda final
   * (T-061), lo celebra: mas brillo y esquirlas (la moneda y el rotulo del premio los pone la escena).
   */
  refilled(toppled = false): void {
    if (this.gone) return;
    const heart = this.figure.point(this.figure.rig.heart);
    const look = STATUE_LOOK.topple;
    this.pulse(this.shine, 700);
    this.pulse(this.stir, 900);
    this.fx.glow(heart.x, heart.y, this.cellWidth * (toppled ? look.glow : 1.7), 0xffffff, this.figure.holder.depth + 0.3, 520);
    this.fx.sparkles(heart.x, heart.y, toppled ? look.sparkles : 10);
    this.fx.ring(heart.x, heart.y, this.cellWidth * 1.3, 0xf3f0e8, this.figure.holder.depth + 0.3, 360);
    if (toppled) this.chips(look.chips, { x: 0, y: -60 });
  }

  /** Despierta (MI-05): se le encienden las grietas y los ojos, salta polvo de marmol y lo dice. */
  woke(): void {
    if (this.gone) return;
    this.asleep = false;
    this.scene.tweens.killTweensOf(this.awake);
    this.awake.v = 0;
    this.scene.tweens.add({ targets: this.awake, v: 1, duration: 900, ease: 'Quad.In' });
    const heart = this.figure.point(this.figure.rig.heart);
    this.pulse(this.kick, 500);
    this.chips(STATUE_LOOK.chips.wake, this.figure.rig.heart);
    this.fx.ring(heart.x, heart.y, this.cellWidth * 2.4, STATUE_LOOK.wakeColor, this.figure.holder.depth + 0.4, 600);
    this.fx.glow(heart.x, heart.y, this.cellWidth * 2.6, STATUE_LOOK.wakeColor, this.figure.holder.depth + 0.3, 900);
    this.say(text().michelangelo.wake, 3000);
  }

  /** Vuelve a dormirse: solo en la galeria y el catalogo, para comparar (en el juego, despierta no vuelve a dormir). */
  sleep(): void {
    if (this.gone) return;
    this.asleep = true;
    this.scene.tweens.killTweensOf(this.awake);
    this.scene.tweens.add({ targets: this.awake, v: 0, duration: 500, ease: 'Quad.Out' });
  }

  /** Dormida: una "z" que sube y se desvanece (con extras). */
  private snore(): void {
    const top = this.figure.point(this.figure.rig.bubble);
    const z = this.scene.add
      .text(top.x + 10 * this.scale, top.y + 20 * this.scale, 'z', { fontFamily: 'Georgia, serif', fontSize: `${Math.round(22 * this.scale * 2)}px`, fontStyle: 'bold italic', color: '#f3f0e8', stroke: '#5e5b63', strokeThickness: 3 })
      .setOrigin(0.5)
      .setDepth(this.figure.holder.depth + 1)
      .setAlpha(0);
    this.scene.tweens.add({
      targets: z,
      x: z.x + 18 * this.scale * 2,
      y: z.y - 46 * this.scale * 2,
      alpha: { from: 0.95, to: 0 },
      scale: { from: 0.6, to: 1.2 },
      duration: 1800,
      ease: 'Sine.Out',
      onComplete: () => z.destroy(),
    });
  }

  /** Esquirlas de marmol que saltan desde `from` (pixeles de diseno) y caen. */
  private chips(base: number, from: Point): void {
    const at = this.figure.point(from);
    const count = Math.max(1, Math.round(this.fx.count(base)));
    const depth = this.figure.holder.depth + 0.5;
    for (let i = 0; i < count; i++) {
      const chip = this.scene.add
        .image(at.x, at.y, STATUE_TEX.chip)
        .setScale(artInv() * this.scale * (1.4 + Math.random()))
        .setAngle(Math.random() * 360)
        .setDepth(depth);
      const dx = (Math.random() - 0.5) * this.cellWidth * 1.4;
      const up = this.cellWidth * (0.25 + Math.random() * 0.4);
      this.scene.tweens.add({ targets: chip, x: at.x + dx, duration: 620, ease: 'Linear' });
      this.scene.tweens.add({
        targets: chip,
        y: at.y - up,
        duration: 260,
        ease: 'Quad.Out',
        onComplete: () => this.scene.tweens.add({ targets: chip, y: this.shadow.y, alpha: 0, angle: chip.angle + 180, duration: 360, ease: 'Quad.In', onComplete: () => chip.destroy() }),
      });
    }
  }

  chomp(): void {
    this.pulse(this.lunge, 320);
    const mouth = this.figure.point(this.figure.rig.mouth);
    this.fx.scrap(mouth.x, mouth.y, 2);
  }

  spat(): void {}

  inhale(): void {}

  sang(): void {}

  hit(): void {
    this.pulse(this.hurt, 220);
    this.flash();
    // Polvo de marmol: dormida se nota que no le hace nada.
    if (this.fx.quality.extras || Math.random() < 0.4) this.chips(STATUE_LOOK.chips.hit, { x: -40, y: -120 });
  }

  blasted(): void {
    this.pulse(this.hurt, 380);
    this.pulse(this.kick, 300);
    this.flash();
    this.chips(STATUE_LOOK.chips.hit * 2, this.figure.rig.heart);
  }

  frosted(): void {
    this.pulse(this.hurt, 300);
    this.flash(0xd8f3ff, 160);
    const heart = this.figure.point(this.figure.rig.heart);
    this.fx.frost(heart.x, heart.y, 6);
  }

  shoved(_fromX: number, _toX: number): void {
    this.frosted();
  }

  /** Derrotada: destella en blanco y se desmorona en esquirlas y polvo. */
  die(): void {
    this.stop();
    const holder = this.figure.holder;
    this.figure.body.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.figure.setFace('hurt');
    const heart = this.figure.point(this.figure.rig.heart);
    const depth = holder.depth + 0.5;
    this.chips(STATUE_LOOK.chips.die, this.figure.rig.heart);
    this.fx.dirt(this.shadow.x, this.shadow.y, 18);
    this.fx.sparkles(heart.x, heart.y, 14);
    this.fx.ring(heart.x, heart.y, this.cellWidth * 2.6, STATUE_LOOK.wakeColor, depth, 560);
    this.fx.glow(heart.x, heart.y, this.cellWidth * 3, 0xffffff, depth, 640);
    this.scene.tweens.add({
      targets: holder,
      scaleX: holder.scaleX * 1.1,
      scaleY: holder.scaleY * 1.06,
      duration: 120,
      ease: 'Quad.Out',
      onComplete: () => {
        this.figure.body.clearTint();
        this.scene.tweens.add({ targets: holder, scaleY: 0, alpha: 0, duration: 520, ease: 'Quad.In', onComplete: () => holder.destroy() });
      },
    });
    this.fadeShadow(640);
  }

  /** Cruzo el borde izquierdo: lo dice y se va meciendose fuera del jardin. */
  escape(): void {
    this.say(text().michelangelo.escape, 2600);
    this.stop(false);
    const holder = this.figure.holder;
    const dx = -this.cellWidth * 1.4;
    this.scene.tweens.add({ targets: holder, x: holder.x + dx, alpha: 0, duration: 1100, ease: 'Quad.In', onComplete: () => holder.destroy() });
    this.scene.tweens.add({ targets: this.shadow, x: this.shadow.x + dx, duration: 1100 });
    this.fadeShadow(1100);
  }

  /** Derrota del jugador (si sigue en pantalla): lo dice y bota, contento. */
  cheer(): void {
    this.stop(false);
    this.say(text().michelangelo.cheer, 2600);
    this.figure.setFace(this.asleep ? 'stir' : 'awake');
    this.scene.tweens.add({ targets: this.figure.holder, y: this.figure.holder.y - this.cellWidth * 0.12, duration: 320, yoyo: true, repeat: -1, ease: 'Sine.Out' });
  }

  ground(): { x: number; y: number; cellWidth: number } {
    return { x: this.shadow.x, y: this.shadow.y, cellWidth: this.cellWidth };
  }

  contains(x: number, y: number): boolean {
    const { holder } = this.figure;
    if (this.gone || !holder.active || !holder.visible || holder.alpha === 0 || holder.scaleX === 0 || holder.scaleY === 0) return false;
    const lx = (x - holder.x) / holder.scaleX;
    const ly = (y - holder.y) / holder.scaleY;
    const box = this.figure.rig.hitBox;
    return lx >= box.left && lx <= box.right && ly >= box.top && ly <= box.bottom;
  }

  /** Dice una frase cualquiera en su bocadillo (la galeria y el catalogo). */
  taunt(line: string): void {
    this.say(line, 2400);
  }

  /** Dice una frase en su bocadillo de placa de piedra, con su voz (T-014). */
  private say(line: string, lifeMs: number): void {
    if (this.gone) return;
    if (this.voiced) sfx.play('michelangeloTalk', panAt(this.boardX, BOARD.columns));
    this.bubble?.close();
    this.bubble = new BossBubble(this.scene, this.fx, line, STATUE_LOOK.bubble, lifeMs);
    const top = this.figure.point(this.figure.rig.bubble);
    this.bubble.follow(top.x, top.y);
  }

  private setBurning(burning: boolean): void {
    if (burning === this.burning) return;
    this.burning = burning;
    this.scene.tweens.killTweensOf(this.flame);
    const base = STATUE_LOOK.flame.scale * artInv();
    if (burning) {
      this.flame.setVisible(true).setAlpha(0.95).setScale(base * 0.3);
      this.scene.tweens.add({ targets: this.flame, scaleX: base, scaleY: base, duration: 180, ease: 'Back.Out' });
      this.scene.tweens.add({ targets: this.flame, scaleY: { from: base * 0.82, to: base * 1.18 }, duration: 140, yoyo: true, repeat: -1, delay: 180 });
    } else {
      this.scene.tweens.add({ targets: this.flame, scaleX: 0, scaleY: 0, alpha: 0, duration: 220, onComplete: () => this.flame.setVisible(false) });
    }
    if (!this.flashTimer) this.applyRestingTint();
  }

  private setChilled(chilled: boolean): void {
    if (chilled === this.chilled) return;
    this.chilled = chilled;
    this.scene.tweens.killTweensOf(this.frost);
    const base = STATUE_LOOK.frost.scale * artInv();
    if (chilled) {
      this.frost.setVisible(true).setAlpha(1).setScale(base * 0.2);
      this.scene.tweens.add({ targets: this.frost, scaleX: base, scaleY: base, duration: 260, ease: 'Back.Out' });
    } else {
      this.scene.tweens.add({ targets: this.frost, scaleX: 0, scaleY: 0, alpha: 0, duration: 260, onComplete: () => this.frost.setVisible(false) });
    }
    if (!this.flashTimer) this.applyRestingTint();
  }

  /** Tinte de reposo: azul frio si va lento (gana al quemado), anaranjado si arde. */
  private applyRestingTint(): void {
    const body = this.figure.body;
    if (this.chilled) body.setTintMode(Phaser.TintModes.MULTIPLY).setTint(STATUE_LOOK.chillTint);
    else if (this.burning) body.setTintMode(Phaser.TintModes.ADD).setTint(STATUE_LOOK.burnTint);
    else body.clearTint();
  }

  private flash(color = 0xffffff, durationMs = 60): void {
    this.flashTimer?.remove();
    this.figure.body.setTint(color).setTintMode(Phaser.TintModes.FILL);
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

  private fadeShadow(durationMs: number): void {
    this.scene.tweens.add({ targets: this.shadow, alpha: 0, duration: durationMs, onComplete: () => this.shadow.destroy() });
  }

  /** Deja de responder: cierra su bocadillo y, si `hide`, apaga la llama y la escarcha. */
  private stop(hide = true): void {
    this.gone = true;
    this.flashTimer?.remove();
    if (this.flight) this.scene.tweens.killTweensOf(this.flight.t);
    this.flight = null;
    this.bubble?.close();
    if (hide) {
      this.flame.setVisible(false);
      this.frost.setVisible(false);
    }
  }
}

/**
 * La casilla a la que va a saltar la estatua (T-056, MI-06): se agrieta al empezar la preparacion y late hasta que empieza el
 * ataque. Encima, una silueta transparente de la estatua que sube y baja: asi se lee de un vistazo tambien a 568 x 320. Va en
 * el suelo, por debajo de las plantas y los enemigos.
 */
export class StatueMark {
  private readonly cracks: Phaser.GameObjects.Image;
  private readonly ghost: Phaser.GameObjects.Image;
  private readonly beat: Pulse = { v: 0 };
  private cell: Cell | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    design: StatueDesign = STATUE_DESIGN,
  ) {
    const { figure } = STATUE_SIZE;
    this.cracks = scene.add.image(0, 0, STATUE_TEX.mark).setDepth(DEPTH.groundFx + 1).setVisible(false);
    this.ghost = scene.add
      .image(0, 0, STATUE_TEX.figure(design, 'sleep'))
      .setOrigin(figure.footX / figure.width, figure.footY / figure.height)
      .setTintMode(Phaser.TintModes.FILL)
      .setTint(0xffe2a0)
      .setVisible(false);
    scene.tweens.add({ targets: this.beat, v: 1, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

  /** Lo que marca ahora: la casilla de la preparacion (`RoundState.landing`), o null si no hay. Con `animate`, se agrieta. */
  sync(cell: Cell | null, animate = true): void {
    const same = cell && this.cell && cell.lane === this.cell.lane && cell.col === this.cell.col;
    if (!same) {
      if (this.cell) this.hide();
      if (cell) this.show(cell, animate);
    }
    if (!this.cell) return;
    const foot = { x: this.cell.col + 0.5, y: this.cell.lane + STATUE_LOOK.footY };
    const at = perspective.toScreen(foot);
    const width = perspective.cellWidthAt(foot);
    const { mark } = STATUE_SIZE;
    const grow = this.cracks.getData('grow') ?? 1;
    const ground = perspective.toScreen({ x: this.cell.col + 0.5, y: this.cell.lane + 0.55 });
    this.cracks
      .setPosition(ground.x, ground.y)
      .setDisplaySize(width * 0.98 * grow, ((width * 0.98 * mark.height) / mark.width) * 0.72 * grow)
      .setAlpha(0.85 + 0.15 * this.beat.v);
    const scale = (width / STATUE_LOOK.unitsPerCell) * STATUE_LOOK.size * artInv();
    this.ghost
      .setPosition(at.x, at.y - width * (0.12 + 0.08 * this.beat.v))
      .setScale(scale * grow)
      .setAlpha((0.3 + 0.18 * this.beat.v) * grow)
      .setDepth(entityDepth(at.y) + 30);
  }

  private show(cell: Cell, animate: boolean): void {
    this.cell = cell;
    this.cracks.setVisible(true).setData('grow', animate ? 0 : 1);
    this.ghost.setVisible(true);
    if (!animate) return;
    const grow = { v: 0 };
    this.scene.tweens.add({ targets: grow, v: 1, duration: 420, ease: 'Back.Out', onUpdate: () => this.cracks.setData('grow', grow.v) });
    const at = perspective.toScreen({ x: cell.col + 0.5, y: cell.lane + 0.55 });
    this.fx.dirt(at.x, at.y, 6);
  }

  private hide(): void {
    this.cell = null;
    this.cracks.setVisible(false);
    this.ghost.setVisible(false);
  }

  destroy(): void {
    this.scene.tweens.killTweensOf(this.beat);
    this.cracks.destroy();
    this.ghost.destroy();
  }
}
