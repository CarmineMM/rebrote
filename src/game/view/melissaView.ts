/**
 * Melissa, la Mensajera (T-065), jefa del brote 6: una abeja cartera (`melissaArt.ts`) que flota batiendo las alas detras de su
 * escudo, plantado en el suelo. El escudo encaja los golpes (rebota y suelta alguna carta) y, al vaciarse, se abre en una lluvia de
 * cartas y vuelve lleno. En cada cambio de ronda vuela a su casilla nueva y se posa con un golpe de cartas, diciendo su frase; al
 * empezar el ataque levanta la corneta y la toca, con notas y ondas, y su grito sale de la corneta. Al soltar el escudo, este cae
 * y ella pelea a saltos: avisa (bate las alas mas deprisa) y vuela en parabola a la casilla de su sombra (`sleeperMark.ts`). No
 * decide nada (ADR-0008): todo sale del estado y de los eventos que le cuenta la escena.
 *
 * `MelissaView`: `appear` entra volando, `leap` vuela de la casilla de antes a la nueva, `horn` toca la corneta, `refilled` abre
 * el escudo, `woke` lo suelta, `warned`, `flew` y `flightLanded` animan la pelea. `melissaMarkLook`: su sombra.
 */
import * as Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { panAt } from '../audio/voices';
import { BOARD, MELISSA } from '../config/balance';
import type { Cell } from '../core/board';
import { isAsleep, type Enemy } from '../core/combat';
import { BossBubble, type BubbleStyle } from './bossBubble';
import type { Effects } from './effects';
import { entityDepth, perspective } from './layout';
import { MELISSA_DESIGN, MELISSA_RIG, MELISSA_SIZE, type MelissaDesign, type MelissaMood, type Point } from './melissaArt';
import type { MarkLook } from './sleeperMark';
import { MELISSA_TEX } from './sleeperTextures';
import { FLAME_SIZE, FROST_SIZE, TEX, artInv } from './textures';
import type { EnemyView } from './wormView';
import { text } from '../../i18n';

export const MELISSA_LOOK = {
  unitsPerCell: 160,
  /** Donde esta su punto del suelo dentro de su carril, como los gusanos. */
  footY: 0.64,
  /** Tamano respecto a sus medidas de diseno: con el escudo cabe en su casilla y asoma por encima. */
  size: 0.86,
  /** Flota: lo que sube y baja (casillas) y cada cuanto. */
  hover: { amount: 0.05, periodMs: 1500 },
  /** Las alas: cada cuanto baten (ms por aleteo), lo que se pliegan y sus giros de reposo (grados). Avisando, baten mas deprisa. */
  wings: { flapMs: 90, fastMs: 45, fold: 0.6, angles: [-14, 6] },
  /** Entre rondas vuela a su casilla nueva (ML-03): lo que dura y lo alto que sube. Acaba antes de la corneta (`MELISSA.send.hornAtMs`). */
  leap: { ms: 700, height: 1.4 },
  /** El bote en un paraguas (T-119): a que altura da, en casillas, y como vuelve. */
  bounce: { ms: 480, height: 1, top: 0.7 },
  /** En la ronda 1 entra volando desde arriba a la derecha (casillas). */
  drop: { ms: 760, height: 3.6, fromX: 2.4 },
  /** Lo alto que sube en cada salto de la pelea (ML-10). */
  hopHeight: 1.5,
  /** Cartas que vuelan: al recibir un golpe, al posarse, al vaciarse el escudo, al tumbarla, al caer y al mandar el correo. */
  letters: { hit: 1, land: 5, refill: 8, topple: 16, die: 18, send: 6 },
  /** La corneta: cada cuanto sale una nota y una onda mientras suena. */
  horn: { noteEveryMs: 200, waveEveryMs: 320 },
  /** Bocadillo de carta: papel crema, borde ambar y letra redonda. */
  bubble: {
    font: 'ui-rounded, "Nunito", system-ui, sans-serif',
    fontSize: 19,
    fontStyle: '800',
    bg: 0xfff8e6,
    bgAlpha: 0.97,
    edge: 0xc98a1a,
    text: '#4a3210',
    cursor: false,
    corner: 12,
  } satisfies BubbleStyle,
  /** Su grito, que sale de la corneta. */
  shout: { color: '#fff3b0', stroke: '#6a3a00', fontSize: 34 },
  /** Quemado y frenado: llama y escarcha respecto a su punto del suelo (pixeles de diseno). */
  flame: { x: 10, y: -170, scale: 1.4 },
  frost: { x: 30, y: -130, scale: 1.1, angle: 30 },
  burnTint: 0x5a1e00,
  chillTint: 0x9fd0ff,
  /** El amarillo de la corneta y del despegue. */
  gold: 0xffd23f,
  paper: 0xfff3d6,
} as const;

interface Pulse {
  v: number;
}

const smooth = (t: number) => t * t * (3 - 2 * t);

/** Su sombra en la casilla a la que volara (ML-03 y ML-10), con su silueta encima (`sleeperMark.ts`). */
export function melissaMarkLook(design: MelissaDesign = MELISSA_DESIGN): MarkLook {
  const { figure, mark } = MELISSA_SIZE;
  return {
    mark: MELISSA_TEX.mark,
    markSize: mark,
    ghost: MELISSA_TEX.figure(design, 'calm'),
    ghostOrigin: { x: figure.footX / figure.width, y: figure.footY / figure.height },
    ghostPerCell: MELISSA_LOOK.size / MELISSA_LOOK.unitsPerCell,
    footY: MELISSA_LOOK.footY,
    // Bajada: su dibujo ya flota sobre sus pies y, a esa altura, parecia caer en el carril de arriba. Asi se apoya en la marca.
    ghostLift: -0.35,
    ghostTint: 0xffe9a0,
    ghostAlpha: 0.45,
  };
}

export class MelissaView implements EnemyView {
  private readonly holder: Phaser.GameObjects.Container;
  private readonly body: Phaser.GameObjects.Image;
  private readonly wings: Phaser.GameObjects.Image[];
  private readonly shield: Phaser.GameObjects.Image;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly flame: Phaser.GameObjects.Image;
  private readonly frost: Phaser.GameObjects.Image;
  private mood: MelissaMood = 'calm';
  private boardX: number;
  private footY: number;
  private cellWidth: number;
  private scale: number;
  private shielded = true;
  private readonly hurt: Pulse = { v: 0 };
  private readonly kick: Pulse = { v: 0 };
  private readonly bump: Pulse = { v: 0 };
  /** Mientras toca la corneta: cuando acaba (reloj de la escena) y cuando salen la nota y la onda siguientes. */
  private hornUntil = 0;
  private nextNoteAt = 0;
  private nextWaveAt = 0;
  /** El vuelo entre rondas (o la entrada en la ronda 1): de donde a donde, en casillas, y por donde va (0 a 1). */
  private trip: { from: Point; to: Point; height: number; arc: boolean; t: Pulse } | null = null;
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
    /** No hace falta: aparece con `appear` y vuela con `leap`. Se acepta por la firma de `createEnemyView`. */
    _emerge = false,
    _emergeDelayMs = 0,
    /** Otra propuesta que la del juego: la galeria `/proposals/jefes.html` compara asi las tres (ML-01). */
    private readonly design: MelissaDesign = MELISSA_DESIGN,
  ) {
    this.boardX = enemy.x;
    this.footY = enemy.lane + MELISSA_LOOK.footY;
    const ground = perspective.toScreen({ x: enemy.x, y: this.footY });
    this.cellWidth = perspective.cellWidthAt({ x: enemy.x, y: this.footY });
    this.scale = (this.cellWidth / MELISSA_LOOK.unitsPerCell) * MELISSA_LOOK.size;
    const inv = artInv();
    const { figure, wing, shield } = MELISSA_SIZE;
    this.shadow = scene.add.image(ground.x, ground.y, TEX.shadow).setDisplaySize(this.cellWidth * 1.1, this.cellWidth * 0.28);
    this.wings = MELISSA_RIG.wings.map((root, i) =>
      scene.add
        .image(root.x, root.y, MELISSA_TEX.wing)
        .setOrigin(wing.rootX / wing.width, wing.rootY / wing.height)
        .setScale(inv)
        .setAngle(MELISSA_LOOK.wings.angles[i])
        .setAlpha(i === 0 ? 0.75 : 1),
    );
    this.body = scene.add.image(0, 0, MELISSA_TEX.figure(design, 'calm')).setOrigin(figure.footX / figure.width, figure.footY / figure.height).setScale(inv);
    this.flame = scene.add.image(MELISSA_LOOK.flame.x, MELISSA_LOOK.flame.y, TEX.flame).setOrigin(0.5, FLAME_SIZE.footY / FLAME_SIZE.height).setVisible(false);
    this.frost = scene.add
      .image(MELISSA_LOOK.frost.x, MELISSA_LOOK.frost.y, TEX.frost)
      .setOrigin(0.5, FROST_SIZE.footY / FROST_SIZE.height)
      .setAngle(MELISSA_LOOK.frost.angle)
      .setScale(MELISSA_LOOK.frost.scale * inv)
      .setVisible(false);
    this.holder = scene.add.container(ground.x, ground.y, [...this.wings, this.body, this.frost, this.flame]);
    this.shield = scene.add.image(ground.x, ground.y, MELISSA_TEX.shield(design)).setOrigin(shield.footX / shield.width, shield.footY / shield.height);
    this.shielded = isAsleep(enemy);
    this.shield.setVisible(this.shielded);
    this.sync(enemy);
  }

  /**
   * Coloca y pone en postura a Melissa segun el estado, en cada fotograma: flota y bate las alas; en la pelea, el salto en el
   * aire sale del estado (`statue.flight`). Mientras vuela entre rondas, su vuelo manda sobre donde esta.
   */
  sync(enemy: Enemy): void {
    if (this.gone) return;
    const now = this.scene.time.now;
    const flight = enemy.statue?.flight ?? null;
    this.boardX = enemy.x;
    let foot: Point = { x: enemy.x, y: enemy.lane + MELISSA_LOOK.footY };
    let lift = 0;
    const trip = this.trip;
    if (trip) {
      const t = trip.arc ? smooth(trip.t.v) : trip.t.v;
      foot = { x: trip.from.x + (trip.to.x - trip.from.x) * t, y: trip.from.y + (trip.to.y - trip.from.y) * t };
      lift = trip.arc ? Math.sin(trip.t.v * Math.PI) * trip.height : (1 - trip.t.v) * trip.height;
    } else if (flight?.stage === 'air') {
      // La pelea (ML-10): ya esta en su casilla nueva; se pinta en parabola desde la de antes. Sin destino, sale del jardin.
      const t = Phaser.Math.Clamp(1 - flight.ms / MELISSA.fight.airMs, 0, 1);
      const to = flight.to ? { x: flight.to.col + 0.5, y: flight.to.lane + MELISSA_LOOK.footY } : { x: -1.2, y: flight.from.lane + MELISSA_LOOK.footY };
      const from = { x: flight.from.col + 0.5, y: flight.from.lane + MELISSA_LOOK.footY };
      const eased = smooth(t);
      foot = { x: from.x + (to.x - from.x) * eased, y: from.y + (to.y - from.y) * eased };
      lift = Math.sin(t * Math.PI) * MELISSA_LOOK.hopHeight + (flight.to ? 0 : t * MELISSA_LOOK.hopHeight);
    }
    this.footY = foot.y;
    const ground = perspective.toScreen(foot);
    this.cellWidth = perspective.cellWidthAt(foot);
    this.scale = (this.cellWidth / MELISSA_LOOK.unitsPerCell) * MELISSA_LOOK.size;
    const depth = entityDepth(ground.y);
    const { hover, wings } = MELISSA_LOOK;
    const bob = Math.sin((now / hover.periodMs) * Math.PI * 2) * hover.amount;
    const warning = flight?.stage === 'warn';
    const shake = warning ? Math.sin(now / 30) * 0.02 : 0;
    const squash = this.kick.v * 0.08;
    this.holder
      .setPosition(ground.x + shake * this.cellWidth, ground.y - (lift + bob + 0.04) * this.cellWidth)
      .setScale(this.scale * (1 + squash + this.hurt.v * 0.04), this.scale * (1 - squash - this.hurt.v * 0.04))
      .setAngle(lift > 0 ? -8 * Math.sign(foot.x - this.boardX || 1) : this.hurt.v * 5)
      .setDepth(depth + (lift > 0.05 ? 40 : 0));
    // Las alas: un aleteo rapido que pliega el ala; avisando o en el aire, mas deprisa.
    const flapMs = warning || lift > 0 ? wings.flapMs * 0.5 : wings.flapMs;
    const flap = Math.abs(Math.sin((now / flapMs) * Math.PI));
    this.wings.forEach((wing, i) => wing.setScale(artInv(), artInv() * (1 - wings.fold * flap)).setAngle(wings.angles[i] - flap * 10));
    this.shadow
      .setPosition(ground.x, ground.y)
      .setDisplaySize(this.cellWidth * 1.1 * (1 - Math.min(0.5, lift * 0.25)), this.cellWidth * 0.28)
      .setAlpha(0.8 - Math.min(0.5, lift * 0.25))
      .setDepth(depth - 0.5);
    // El escudo, plantado en el suelo de su casilla: rebota al encajar un golpe. Al volar de casilla se lo lleva por el aire.
    const at = this.shieldPoint(ground);
    this.shield
      .setPosition(at.x - this.bump.v * 6 * this.scale, at.y - lift * this.cellWidth)
      .setScale(artInv() * this.scale * (1 - this.bump.v * 0.05), artInv() * this.scale * (1 + this.bump.v * 0.05))
      .setAngle(lift > 0 ? -6 : -this.bump.v * 4)
      .setDepth(depth + (lift > 0.05 ? 40 : 0) + 0.3);

    const horning = now < this.hornUntil;
    if (horning) this.blowHorn(now);
    const awake = !isAsleep(enemy);
    this.setFace(this.hurt.v > 0.4 ? 'hurt' : horning ? 'horn' : this.bubble?.alive ? 'talk' : awake ? 'rush' : 'calm');
    this.setBurning(enemy.burn !== null);
    this.setChilled(enemy.slow !== null);
    if (this.bubble?.alive) {
      const top = this.point(MELISSA_RIG.bubble);
      this.bubble.follow(top.x, top.y);
    }
  }

  /** Llega en la ronda 1 (ML-02): entra volando desde arriba a la derecha y se posa en su casilla. */
  appear(): void {
    if (this.gone) return;
    const { drop } = MELISSA_LOOK;
    const at = { x: this.boardX, y: this.footY };
    this.fly({ x: at.x + drop.fromX, y: at.y }, at, drop.height, drop.ms, false);
  }

  /** Vuela de `from` a donde ya esta (ML-03), en una parabola, y se posa: si la casilla tenia algo, lo aplasta (ML-04). */
  leap(from: Cell): void {
    if (this.gone) return;
    this.fly({ x: from.col + 0.5, y: from.lane + MELISSA_LOOK.footY }, { x: this.boardX, y: this.footY }, MELISSA_LOOK.leap.height, MELISSA_LOOK.leap.ms, true);
  }

  /** Cae sobre el paraguas de `over` (T-119), desde `from` o del cielo, y rebota hasta donde ya esta. */
  bounce(from: Cell | null, over: Cell): void {
    if (this.gone) return;
    const top = { x: over.col + 0.5, y: over.lane + MELISSA_LOOK.footY - MELISSA_LOOK.bounce.top };
    const { drop, leap } = MELISSA_LOOK;
    const back = () => this.bounceHome(over, { x: this.boardX, y: this.footY });
    if (from) this.fly({ x: from.col + 0.5, y: from.lane + MELISSA_LOOK.footY }, top, leap.height, leap.ms, true, back);
    else this.fly({ x: top.x + drop.fromX, y: top.y }, top, drop.height, drop.ms, false, back);
  }

  private bounceHome(over: Cell, home: Point): void {
    const { height, ms, top } = MELISSA_LOOK.bounce;
    this.fly({ x: over.col + 0.5, y: over.lane + MELISSA_LOOK.footY - top }, home, height, ms, true);
  }

  private fly(
    from: Point,
    to: Point,
    height: number,
    ms: number,
    arc: boolean,
    then: () => void = () => {
      this.landed();
      this.say(text().melissa.land, 3400);
    },
  ): void {
    if (this.trip) this.scene.tweens.killTweensOf(this.trip.t);
    const t: Pulse = { v: 0 };
    this.trip = { from, to, height, arc, t };
    this.scene.tweens.add({
      targets: t,
      v: 1,
      duration: ms,
      ease: arc ? 'Linear' : 'Quad.Out',
      onComplete: () => {
        this.trip = null;
        then();
      },
    });
  }

  /** Se posa: polvo, un anillo en el suelo, cartas que saltan de la saca y el escudo que se clava. */
  private landed(): void {
    if (this.gone) return;
    const { x, y } = this.shadow;
    this.pulse(this.kick, 260);
    this.pulse(this.bump, 300);
    this.fx.dirt(x, y, 10);
    this.fx.groundRing(x, y, this.cellWidth * 1.7, this.cellWidth * 0.5, MELISSA_LOOK.paper, this.holder.depth - 0.4, 420);
    this.letters(MELISSA_LOOK.letters.land, MELISSA_RIG.satchel);
  }

  /**
   * Toca la corneta (ML-08): la levanta y sopla durante `ms` (en tiempo real: la escena lo divide por la velocidad), con notas y
   * ondas que salen de la campana; su grito (`line`) sale de la corneta en letras grandes. Al acabar salen las cartas del envio.
   */
  horn(line: string, ms: number): void {
    if (this.gone) return;
    const now = this.scene.time.now;
    this.hornUntil = now + ms;
    this.nextNoteAt = now;
    this.nextWaveAt = now;
    this.pulse(this.kick, 220);
    const bell = this.point(MELISSA_RIG.bell);
    this.fx.floatText(line, bell.x - this.cellWidth * 0.4, bell.y - this.cellWidth * 0.2, MELISSA_LOOK.shout);
    this.scene.time.delayedCall(ms, () => {
      if (this.gone) return;
      this.letters(MELISSA_LOOK.letters.send, MELISSA_RIG.satchel, true);
    });
  }

  /** Mientras suena: una nota y una onda de vez en cuando desde la campana. */
  private blowHorn(now: number): void {
    const bell = this.point(MELISSA_RIG.bell);
    const depth = this.holder.depth + 0.6;
    if (now >= this.nextWaveAt) {
      this.nextWaveAt = now + MELISSA_LOOK.horn.waveEveryMs;
      this.fx.ring(bell.x, bell.y, this.cellWidth * 0.9, MELISSA_LOOK.gold, depth, 360, 0.7);
    }
    if (now < this.nextNoteAt) return;
    this.nextNoteAt = now + MELISSA_LOOK.horn.noteEveryMs * (this.fx.quality.extras ? 1 : 2);
    const note = this.scene.add
      .image(bell.x, bell.y, MELISSA_TEX.note)
      .setScale(artInv() * this.scale * 1.6)
      .setDepth(depth)
      .setAngle(-15 + Math.random() * 30);
    this.scene.tweens.add({
      targets: note,
      x: bell.x - this.cellWidth * (0.5 + Math.random() * 0.5),
      y: bell.y - this.cellWidth * (0.3 + Math.random() * 0.6),
      alpha: { from: 1, to: 0 },
      duration: 900,
      ease: 'Sine.Out',
      onComplete: () => note.destroy(),
    });
  }

  /**
   * El escudo se vacio y vuelve lleno (ML-05): destella, se abre en una lluvia de cartas y se recompone. Si la tumbaron antes de la
   * ronda final (ML-06), mas cartas y su frase (la moneda y el rotulo del premio los pone la escena).
   */
  refilled(toppled = false): void {
    if (this.gone) return;
    const heart = this.point(MELISSA_RIG.shieldHeart, false);
    this.pulse(this.bump, 600);
    this.flashShield();
    this.fx.glow(heart.x, heart.y, this.cellWidth * (toppled ? 2.4 : 1.6), 0xffffff, this.shield.depth + 0.3, 520);
    this.fx.sparkles(heart.x, heart.y, toppled ? 18 : 8);
    this.letters(toppled ? MELISSA_LOOK.letters.topple : MELISSA_LOOK.letters.refill, MELISSA_RIG.shieldHeart, false, false);
    if (toppled) this.say(text().melissa.toppled, 3000);
  }

  /** Suelta el escudo (ML-10): cae al suelo y se desvanece entre cartas, y ella grita "¡Entrega urgente!". */
  woke(): void {
    if (this.gone || !this.shielded) return;
    this.shielded = false;
    const heart = this.point(MELISSA_RIG.shieldHeart, false);
    this.letters(MELISSA_LOOK.letters.refill, MELISSA_RIG.shieldHeart, false, false);
    this.fx.ring(heart.x, heart.y, this.cellWidth * 2.2, MELISSA_LOOK.gold, this.holder.depth + 0.4, 600);
    this.scene.tweens.add({ targets: this.shield, alpha: 0, duration: 700, delay: 200, ease: 'Quad.In', onComplete: () => this.shield.setVisible(false) });
    this.pulse(this.kick, 420);
    this.say(text().melissa.wake, 3000);
  }

  /** Vuelve a ponerse tras el escudo: solo en la galeria y el catalogo, para comparar (en el juego no lo recupera). */
  shieldUp(): void {
    if (this.gone) return;
    this.shielded = true;
    this.scene.tweens.killTweensOf(this.shield);
    this.shield.setVisible(true).setAlpha(1);
    this.pulse(this.bump, 400);
  }

  /** Avisa del salto (ML-10): un zumbido (las alas baten mas deprisa, lo pinta `sync`) y un poco de polvo. */
  warned(): void {
    if (this.gone) return;
    this.fx.dirt(this.shadow.x, this.shadow.y, 4);
  }

  /** Despega en la pelea: un soplo de polvo y alguna carta. */
  flew(): void {
    if (this.gone) return;
    this.pulse(this.kick, 200);
    this.fx.dirt(this.shadow.x, this.shadow.y, 8);
    this.letters(2, MELISSA_RIG.satchel);
  }

  /** Se posa en la pelea en `cell`: el golpe, como entre rondas; si reboto en el paraguas de `bounced` (T-119), vuelve de un bote. */
  flightLanded(cell: Cell, bounced?: Cell): void {
    if (bounced && !this.gone) this.bounceHome(bounced, { x: cell.col + 0.5, y: cell.lane + MELISSA_LOOK.footY });
    else this.landed();
  }

  chomp(): void {}

  spat(): void {}

  inhale(): void {}

  sang(): void {}

  hit(): void {
    this.pulse(this.hurt, 200);
    if (this.shielded) {
      this.pulse(this.bump, 180);
      this.flashShield(50);
      if (this.fx.quality.extras && Math.random() < 0.25) this.letters(MELISSA_LOOK.letters.hit, MELISSA_RIG.shieldHeart, false, false);
    } else {
      this.flash();
    }
  }

  blasted(): void {
    this.pulse(this.hurt, 380);
    this.pulse(this.kick, 300);
    if (this.shielded) this.pulse(this.bump, 400);
    this.flash();
    this.letters(MELISSA_LOOK.letters.hit * 3, MELISSA_RIG.heart);
  }

  frosted(): void {
    this.pulse(this.hurt, 300);
    this.flash(0xd8f3ff, 160);
    const heart = this.point(MELISSA_RIG.heart);
    this.fx.frost(heart.x, heart.y, 6);
  }

  shoved(_fromX: number, _toX: number): void {
    this.frosted();
  }

  /** Derrotada: destella, suelta todas las cartas de la saca y cae dando vueltas mientras se desvanece. */
  die(): void {
    this.stop();
    this.setFace('hurt');
    this.body.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    const heart = this.point(MELISSA_RIG.heart);
    this.letters(MELISSA_LOOK.letters.die, MELISSA_RIG.heart);
    this.fx.sparkles(heart.x, heart.y, 14);
    this.fx.ring(heart.x, heart.y, this.cellWidth * 2.6, MELISSA_LOOK.gold, this.holder.depth + 0.5, 560);
    this.fx.glow(heart.x, heart.y, this.cellWidth * 3, 0xffffff, this.holder.depth + 0.5, 640);
    this.scene.time.delayedCall(120, () => this.body.clearTint());
    this.scene.tweens.add({ targets: this.holder, y: this.shadow.y, angle: 200, scaleX: 0, scaleY: 0, alpha: 0, duration: 900, ease: 'Quad.In', onComplete: () => this.holder.destroy() });
    this.fadeOut(this.shield, 500);
    this.fadeOut(this.shadow, 900);
  }

  /** Salio del jardin (ML-10): lo dice y se va volando por la izquierda. */
  escape(): void {
    this.say(text().melissa.escape, 2600, true);
    this.stop(false);
    const dx = -this.cellWidth * 1.6;
    this.scene.tweens.add({ targets: this.holder, x: this.holder.x + dx, y: this.holder.y - this.cellWidth, alpha: 0, duration: 1100, ease: 'Quad.In', onComplete: () => this.holder.destroy() });
    this.fadeOut(this.shadow, 600);
    this.fadeOut(this.shield, 600);
  }

  /** Derrota del jugador (si sigue en pantalla): lo dice y revolotea, contenta. */
  cheer(): void {
    this.stop(false);
    this.say(text().melissa.cheer, 2600, true);
    this.scene.tweens.add({ targets: this.holder, y: this.holder.y - this.cellWidth * 0.15, duration: 300, yoyo: true, repeat: -1, ease: 'Sine.Out' });
  }

  ground(): { x: number; y: number; cellWidth: number } {
    return { x: this.shadow.x, y: this.shadow.y, cellWidth: this.cellWidth };
  }

  contains(x: number, y: number): boolean {
    const { holder } = this;
    if (this.gone || !holder.active || holder.alpha === 0 || holder.scaleX === 0) return false;
    const lx = (x - this.shadow.x) / holder.scaleX;
    const ly = (y - this.shadow.y) / holder.scaleY;
    const box = MELISSA_RIG.hitBox;
    return lx >= box.left && lx <= box.right && ly >= box.top && ly <= box.bottom;
  }

  /** Dice una frase cualquiera en su bocadillo (la galeria y el catalogo). */
  taunt(line: string): void {
    this.say(line, 2400);
  }

  /** Punto de pantalla de un punto de su dibujo (pixeles de diseno): en su cuerpo, que flota, o en el suelo (`floating` false). */
  private point(p: Point, floating = true): { x: number; y: number } {
    if (floating) return { x: this.holder.x + p.x * this.holder.scaleX, y: this.holder.y + p.y * this.holder.scaleY };
    return { x: this.shadow.x + p.x * this.scale, y: this.shadow.y + p.y * this.scale };
  }

  private shieldPoint(ground: { x: number; y: number }): { x: number; y: number } {
    return { x: ground.x + MELISSA_RIG.shield.x * this.scale, y: ground.y + MELISSA_RIG.shield.y * this.scale };
  }

  /**
   * Cartas que saltan desde `from` (pixeles de diseno) y caen dando vueltas. Con `away`, vuelan hacia la derecha, hacia los
   * agujeros por donde sale el envio masivo.
   */
  private letters(base: number, from: Point, away = false, floating = true): void {
    const at = this.point(from, floating);
    const count = Math.max(1, Math.round(this.fx.count(base)));
    const depth = this.holder.depth + 0.7;
    for (let i = 0; i < count; i++) {
      const letter = this.scene.add
        .image(at.x, at.y, MELISSA_TEX.letter)
        .setScale(artInv() * this.scale * (1.2 + Math.random() * 0.5))
        .setAngle(Math.random() * 360)
        .setDepth(depth);
      const dx = away ? this.cellWidth * (1.5 + Math.random() * 2) : (Math.random() - 0.5) * this.cellWidth * 1.6;
      const up = this.cellWidth * (0.3 + Math.random() * 0.5);
      this.scene.tweens.add({ targets: letter, x: at.x + dx, angle: letter.angle + (Math.random() < 0.5 ? -1 : 1) * 260, duration: 900, ease: 'Linear' });
      this.scene.tweens.add({
        targets: letter,
        y: at.y - up,
        duration: 320,
        ease: 'Quad.Out',
        onComplete: () =>
          this.scene.tweens.add({ targets: letter, y: this.shadow.y - (away ? this.cellWidth * 0.4 : 0), alpha: 0, duration: 580, ease: 'Quad.In', onComplete: () => letter.destroy() }),
      });
    }
  }

  private setFace(mood: MelissaMood): void {
    if (mood === this.mood) return;
    this.mood = mood;
    this.body.setTexture(MELISSA_TEX.figure(this.design, mood));
  }

  /** Dice una frase en su bocadillo de carta, con su voz (T-014). Con `force`, aunque ya no responda (al celebrar la derrota). */
  private say(line: string, lifeMs: number, force = false): void {
    if (this.gone && !force) return;
    if (this.voiced) sfx.play('melissaTalk', panAt(this.boardX, BOARD.columns));
    this.bubble?.close();
    this.bubble = new BossBubble(this.scene, this.fx, line, MELISSA_LOOK.bubble, lifeMs);
    const top = this.point(MELISSA_RIG.bubble);
    this.bubble.follow(top.x, top.y);
  }

  private setBurning(burning: boolean): void {
    if (burning === this.burning) return;
    this.burning = burning;
    this.scene.tweens.killTweensOf(this.flame);
    const base = MELISSA_LOOK.flame.scale * artInv();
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
    const base = MELISSA_LOOK.frost.scale * artInv();
    if (chilled) {
      this.frost.setVisible(true).setAlpha(1).setScale(base * 0.2);
      this.scene.tweens.add({ targets: this.frost, scaleX: base, scaleY: base, duration: 260, ease: 'Back.Out' });
    } else {
      this.scene.tweens.add({ targets: this.frost, scaleX: 0, scaleY: 0, alpha: 0, duration: 260, onComplete: () => this.frost.setVisible(false) });
    }
    if (!this.flashTimer) this.applyRestingTint();
  }

  /** Tinte de reposo: azul frio si va lenta (gana al quemado), anaranjado si arde. */
  private applyRestingTint(): void {
    if (this.chilled) this.body.setTintMode(Phaser.TintModes.MULTIPLY).setTint(MELISSA_LOOK.chillTint);
    else if (this.burning) this.body.setTintMode(Phaser.TintModes.ADD).setTint(MELISSA_LOOK.burnTint);
    else this.body.clearTint();
  }

  private flash(color = 0xffffff, durationMs = 60): void {
    this.flashTimer?.remove();
    this.body.setTint(color).setTintMode(Phaser.TintModes.FILL);
    this.flashTimer = this.scene.time.delayedCall(durationMs, () => {
      this.flashTimer = undefined;
      this.applyRestingTint();
    });
  }

  /** El escudo destella en blanco al encajar un golpe o al vaciarse. */
  private flashShield(durationMs = 120): void {
    this.shield.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.scene.time.delayedCall(durationMs, () => this.shield.clearTint());
  }

  private pulse(value: Pulse, durationMs: number): void {
    this.scene.tweens.killTweensOf(value);
    value.v = 1;
    this.scene.tweens.add({ targets: value, v: 0, duration: durationMs, ease: 'Quad.Out' });
  }

  private fadeOut(image: Phaser.GameObjects.Image, durationMs: number): void {
    this.scene.tweens.add({ targets: image, alpha: 0, duration: durationMs, onComplete: () => image.destroy() });
  }

  /** Deja de responder: cierra su bocadillo, para la corneta y, si `hide`, apaga la llama y la escarcha. */
  private stop(hide = true): void {
    this.gone = true;
    this.hornUntil = 0;
    this.flashTimer?.remove();
    if (this.trip) this.scene.tweens.killTweensOf(this.trip.t);
    this.trip = null;
    this.bubble?.close();
    if (hide) {
      this.flame.setVisible(false);
      this.frost.setVisible(false);
    }
  }
}
