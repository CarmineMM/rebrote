/**
 * Vista del Brick (T-079): `BrickView`, que cumple `EnemyView`, pinta al bicho detras de su escudo. Anda pesado (el
 * cuerpo sube entre paso y paso y cae con cada pisada, y el escudo se mece), el escudo se abolla con la vida
 * (`brickDent`), el rebote de las semillas (chispa de metal y un "½" que sube) y el empujon con el escudo al morder. Al caer,
 * el escudo se le va de bruces con un golpe y una nube de polvo. `BRICK_LOOK` guarda sus medidas.
 *
 * Comparte con los bichos del brote 3 (`BugView`) la medallita, el aura, las llamas, la escarcha y las reacciones. Las
 * pisadas van con las que suenan (`BRICK_STEPS`, `brickSteps` en `cues.ts`): caen donde las cuenta el sonido.
 */
import * as Phaser from 'phaser';
import { BRICK_STEPS } from '../config/audio';
import { ENEMIES } from '../config/balance';
import { hpFraction, type Enemy } from '../core/combat';
import { BRICK_DESIGN, BRICK_RIGS, BRICK_SIZE, type BrickDesign, type BrickRig } from './brickArt';
import { brickDent, type BrickDent } from './brickShieldArt';
import { BRICK_TEX } from './brickTextures';
import type { Effects } from './effects';
import type { EnemyView } from './enemyView';
import { SCENERY, entityDepth, perspective } from './layout';
import { FLAME_SIZE, FROST_SIZE, TEX, artInv, medalTexture, variantTexture } from './textures';
import { TIDE_FLASH, ebbTextures } from './tideTint';
import type { TroopTint } from './troopTint';
import { WormAura } from './wormAura';
import { auraTier } from './wormAuraArt';

/** Aspecto y animacion del Brick. Medidas en pixeles de diseno, 160 por casilla, como el gusano. */
export const BRICK_LOOK = {
  unitsPerCell: 160,
  /** Donde apoya dentro de su carril: como el gusano, un pelo por delante de las plantas. */
  footY: 0.64,
  /** Lo que tarda en pasar al carril de al lado en la guardia de Chernobyl (T-080), como el. */
  laneGlideMs: 220,
  /** Tamano respecto al gusano: grande y ancho, algo mas cuanto mas nivel. */
  size: 1.12,
  growthPerLevel: 0.036,
  /** Andar pesado: lo que sube el cuerpo entre pisada y pisada, cuanto se aplasta al pisar y lo que se mece el escudo. */
  stride: { bob: 5, stomp: 0.05, shieldSway: 1.8, shieldLift: 2 },
  /** Al morder empuja con el escudo: lo que lo echa adelante y lo que lo inclina. */
  bash: { shove: 18, tilt: 7 },
  /** La semilla que rebota (T-079): el escudo se echa atras (grados y pixeles) y destella; la chispa y el "½" que sube. */
  knock: { tilt: 5, back: 5, ms: 220, flashMs: 70, sparkMs: 180, sparkScale: 1.1, half: { dx: 22, dy: 40, rise: 46, ms: 800, scale: 1.1 } },
  /** Caida: el escudo se va de bruces (grados) y el polvo. */
  fall: { shieldAngle: -84, ms: 420 },
  flames: [
    { at: 'head', x: 4, y: -34, scale: 1.4 },
    { at: 'body', x: 10, y: -46, scale: 1.3 },
  ],
  frost: [
    { at: 'head', x: 24, y: -16, scale: 1.1, angle: 50 },
    { at: 'body', x: 54, y: -30, scale: 0.95, angle: 20 },
  ],
  chillTint: 0x9fd0ff,
  burnTint: 0x5a1e00,
  charredTint: 0x8a6458,
  frozenTint: 0xd8f3ff,
  burnWinceMs: 700,
  shiverMs: 900,
  medalScale: 0.86,
  streak: { x: 110, y: -50, scale: 1.4 },
} as const;

interface Pulse {
  v: number;
}

interface Leg {
  readonly image: Phaser.GameObjects.Image;
  readonly mount: BrickRig['legs'][number];
}

/** Tinte de las patas del lado de atras: mas oscuras, para que se lea el volumen. */
const FAR_TINT = 0x8f8aa0;

/** Desfase de las pisadas de cada Brick: el mismo que usa el sonido (`brickSteps`), para que pise cuando suena. */
const stepOffset = (id: number): number => (id * 0.618) % 1;

/**
 * Un Brick en pantalla (T-079). Sigue al enemigo del estado en `sync` (anda, muerde, el escudo se abolla con la vida) y anima
 * lo que la escena le cuenta. No decide nada (ADR-0008).
 */
export class BrickView implements EnemyView {
  private readonly holder: Phaser.GameObjects.Container;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly body: Phaser.GameObjects.Image;
  private readonly head: Phaser.GameObjects.Image;
  private readonly shield: Phaser.GameObjects.Image;
  private readonly spark: Phaser.GameObjects.Image;
  private readonly half: Phaser.GameObjects.Image;
  private readonly legs: Leg[];
  private readonly medal: Phaser.GameObjects.Image | null = null;
  private readonly streak: Phaser.GameObjects.Image;
  private readonly hasted: boolean;
  private readonly flames: Phaser.GameObjects.Image[];
  private readonly frost: Phaser.GameObjects.Image[];
  private aura: WormAura | null = null;
  /**
   * En la guardia de Chernobyl (T-080), el que sale por detras del agujero va bajo tierra hasta llegar a el (`SCENERY.holeX`):
   * entonces sale, como cualquier tropa. Con su nivel, para ponerle el aura al salir.
   */
  private tunnel: { tier: number } | null = null;
  private readonly rig: BrickRig;
  private readonly design: BrickDesign;
  /** La textura de una pieza con el color del brote que lo recluto (T-041, T-087); en el suyo, la de siempre. */
  private readonly tex: (key: string) => string;
  /** Sin ese color, con la marea de Code Red baja (T-089). */
  private ebbed = false;
  private readonly size: number;
  private readonly offset: number;
  private phase = 0;
  private walk = 1;
  private footY: number;
  private cellWidth: number;
  private scale: number;
  private headKey: string;
  private dent: BrickDent | null = null;
  /** Ultima pisada que se pinto: con cada una nueva, un poco de polvo. */
  private footfall: number | null = null;
  private readonly rise: Pulse = { v: 1 };
  private readonly lunge: Pulse = { v: 0 };
  private readonly hurt: Pulse = { v: 0 };
  private readonly kick: Pulse = { v: 0 };
  private readonly bump: Pulse = { v: 0 };
  private readonly shiver: Pulse = { v: 0 };
  private readonly shove: Pulse = { v: 0 };
  private readonly knock: Pulse = { v: 0 };
  private shoveDx = 0;
  private flashTimer?: Phaser.Time.TimerEvent;
  private shieldFlashTimer?: Phaser.Time.TimerEvent;
  private burnTimer?: Phaser.Time.TimerEvent;
  private chillTimer?: Phaser.Time.TimerEvent;
  private burning = false;
  private chilled = false;
  private lastSync = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    enemy: Enemy,
    emerge: boolean,
    emergeDelayMs = 0,
    /** Otra propuesta que la del juego: la galeria `/proposals/bichos.html` pinta asi las que compara (BK-02). */
    design: BrickDesign = BRICK_DESIGN,
    /** Otro tinte que el del brote de su variante: la galeria `/proposals/variantes.html` pinta asi las propuestas. */
    tint: TroopTint | null = null,
  ) {
    this.design = design;
    this.tex = (key) => (this.ebbed ? key : variantTexture(scene, key, enemy.variant, tint));
    this.rig = BRICK_RIGS[design];
    this.offset = stepOffset(enemy.id);
    this.size = BRICK_LOOK.size * (1 + (enemy.level - 1) * BRICK_LOOK.growthPerLevel);
    this.footY = enemy.lane + BRICK_LOOK.footY;
    const ground = perspective.toScreen({ x: enemy.x, y: this.footY });
    this.cellWidth = perspective.cellWidthAt({ x: enemy.x, y: this.footY });
    this.scale = (this.cellWidth / BRICK_LOOK.unitsPerCell) * this.size;
    const depth = entityDepth(ground.y);
    const inv = artInv();
    const { body, head, leg, shield } = BRICK_SIZE;
    const origin = (image: Phaser.GameObjects.Image, size: { width: number; height: number }, x: number, y: number) =>
      image.setOrigin(x / size.width, y / size.height).setScale(inv);

    this.headKey = this.tex(BRICK_TEX.head(design, 'idle'));
    this.shadow = scene.add
      .image(ground.x, ground.y, TEX.shadow)
      .setDisplaySize(this.cellWidth * 1.25 * this.size, this.cellWidth * 0.3 * this.size)
      .setDepth(depth - 0.5);
    this.body = origin(scene.add.image(this.rig.body.x, this.rig.body.y, this.tex(BRICK_TEX.body(design))), body, body.cx, body.cy);
    this.legs = this.rig.legs.map((mount) => ({ mount, image: origin(scene.add.image(mount.x, mount.y, this.tex(BRICK_TEX.leg(design))), leg, leg.hipX, leg.hipY) }));
    this.head = origin(scene.add.image(this.rig.head.x, this.rig.head.y, this.headKey), head, head.cx, head.cy);
    this.shield = origin(scene.add.image(this.rig.shield.x, this.rig.shield.y, this.tex(BRICK_TEX.shield(design, 0))), shield, shield.cx, shield.cy);
    this.spark = scene.add.image(0, 0, BRICK_TEX.spark).setScale(inv).setVisible(false);
    this.half = scene.add.image(0, 0, BRICK_TEX.half).setScale(inv).setVisible(false);
    if (enemy.level > 1) this.medal = scene.add.image(0, 0, medalTexture(enemy.level)).setScale(BRICK_LOOK.medalScale * inv);
    this.streak = scene.add
      .image(BRICK_LOOK.streak.x, BRICK_LOOK.streak.y, TEX.hasteStreak)
      .setOrigin(0, 0.5)
      .setScale(BRICK_LOOK.streak.scale * inv)
      .setVisible(enemy.haste > 1);
    this.hasted = enemy.haste > 1;
    this.flames = BRICK_LOOK.flames.map(() =>
      scene.add
        .image(0, 0, TEX.flame)
        .setOrigin(0.5, FLAME_SIZE.footY / FLAME_SIZE.height)
        .setVisible(false),
    );
    this.frost = BRICK_LOOK.frost.map((f) =>
      scene.add
        .image(0, 0, TEX.frost)
        .setOrigin(0.5, FROST_SIZE.footY / FROST_SIZE.height)
        .setAngle(f.angle)
        .setVisible(false),
    );
    for (const l of this.legs) if (l.mount.far) l.image.setTint(FAR_TINT);

    // De atras adelante: rayas, patas del otro lado, cuerpo, patas de este lado, cabeza, medallita, escudo, escarcha,
    // llamas, y la chispa y el "½" del rebote encima de todo.
    this.holder = scene.add
      .container(ground.x, ground.y, [
        this.streak,
        ...this.legs.filter((l) => l.mount.far).map((l) => l.image),
        this.body,
        ...this.legs.filter((l) => !l.mount.far).map((l) => l.image),
        this.head,
        ...(this.medal ? [this.medal] : []),
        this.shield,
        ...this.frost,
        ...this.flames,
        this.spark,
        this.half,
      ])
      .setDepth(depth);
    const tier = auraTier(enemy.kind, enemy.level);
    this.lastSync = scene.time.now;

    if (emerge && enemy.x > SCENERY.holeX + 0.01) {
      this.tunnel = { tier };
      this.rise.v = 0;
      this.holder.setVisible(false);
      this.sync(enemy);
      return;
    }
    if (tier > 0 && fx.quality.auras > 0) this.aura = new WormAura(scene, fx, tier, this, emerge ? emergeDelayMs : 0);
    if (emerge && emergeDelayMs > 0) {
      this.rise.v = 0;
      this.holder.setVisible(false);
      scene.time.delayedCall(emergeDelayMs, () => {
        if (!this.holder.active) return;
        this.holder.setVisible(true);
        this.emerge({ x: this.shadow.x, y: this.shadow.y });
      });
    } else if (emerge) {
      this.emerge(ground);
    }
    this.sync(enemy);
  }

  /** La sobrecarga (T-042) encendida o apagada: con ella, las rayas del acelerado aunque su ronda no lo acelere. */
  rush(on: boolean): void {
    this.streak.setVisible((this.hasted && !this.ebbed) || on);
  }

  /** La marea de Code Red (T-089): al bajar pierde el color de su brote y las rayas de su ronda; al subir los recupera. */
  ebb(low: boolean, animate: boolean): void {
    this.ebbed = low;
    ebbTextures(this.parts(), low);
    if (animate) this.flash(TIDE_FLASH.color, TIDE_FLASH.ms);
  }

  /**
   * Coloca y pone en postura al Brick segun el estado, en cada fotograma. `stride`, para pintarlo en una cinta sin moverse
   * de su sitio (la galeria y la portada): suma lo que "anda". En el tablero, 0.
   */
  sync(enemy: Enemy, stride = 0): void {
    const now = this.scene.time.now;
    if (this.tunnel && enemy.x <= SCENERY.holeX) this.surface();
    // En la guardia de Chernobyl (T-080) cambia de carril con el: se desliza en diagonal hasta el nuevo.
    const lane = enemy.lane + BRICK_LOOK.footY;
    this.footY += (lane - this.footY) * (1 - Math.exp(-Math.min(100, Math.max(0, now - this.lastSync)) / BRICK_LOOK.laneGlideMs));
    const foot = { x: enemy.x + this.shoveDx * this.shove.v, y: this.footY };
    const ground = perspective.toScreen(foot);
    this.cellWidth = perspective.cellWidthAt(foot);
    this.scale = (this.cellWidth / BRICK_LOOK.unitsPerCell) * this.size;
    this.holder.setDepth(entityDepth(ground.y));
    this.shadow.setDepth(entityDepth(ground.y) - 0.5);

    const stats = ENEMIES[enemy.kind];
    const attacking = enemy.attackMs !== null;
    this.walk += ((attacking ? 0 : 1) - this.walk) * 0.2;
    // Cada pisada cae en un entero de `steps` (los cuenta igual el sonido, `brickSteps`): entre dos, el cuerpo sube y baja.
    const steps = (enemy.x - stride) * BRICK_STEPS.perCell + this.offset;
    if (!attacking) this.phase = steps * Math.PI;
    const footfall = Math.floor(steps);
    if (!attacking && !this.tunnel && this.footfall !== null && footfall !== this.footfall && this.fx.quality.extras) this.fx.dirt(ground.x - 30 * this.scale, ground.y, 2);
    this.footfall = footfall;
    const chargeMs = stats.attack === 'bite' ? stats.firstBiteMs : 600;
    const windup = attacking ? Phaser.Math.Clamp(1 - (enemy.attackMs ?? 0) / chargeMs, 0, 1) : 0;
    const lean = windup * windup;

    const { stride: gait, bash, knock: knockLook } = BRICK_LOOK;
    const rise = this.rise.v;
    const hurt = this.hurt.v;
    const lunge = this.lunge.v;
    const knock = this.knock.v;
    const lift = Math.abs(Math.sin(this.phase)) * this.walk;
    const stomp = Math.pow(1 - lift, 6) * gait.stomp * this.walk;
    const grow = this.scale * (0.3 + 0.7 * rise);
    const bumpUp = Math.sin(this.bump.v * Math.PI) * 18 * this.scale;
    const shiver = Math.sin(this.shiver.v * Math.PI * 9) * 3 * this.shiver.v;
    this.holder
      .setPosition(ground.x + (this.kick.v * 6 + shiver) * this.scale, ground.y + (1 - rise) * 20 * this.scale - bumpUp)
      .setScale(grow * (1 + hurt * 0.06 + stomp * 0.5), grow * (1 - hurt * 0.06 - stomp));
    this.shadow
      .setPosition(ground.x, ground.y)
      .setDisplaySize(this.cellWidth * 1.25 * this.size, this.cellWidth * 0.3 * this.size)
      .setAlpha(Math.min(1, rise));
    if (this.streak.visible) this.streak.setAlpha(this.walk * (0.65 + 0.35 * Math.sin(now / 60)));

    const rig = this.rig;
    const sway = Math.sin(this.phase) * this.walk;
    const bodyY = rig.body.y - lift * gait.bob;
    this.body.setPosition(rig.body.x + lean * 4, bodyY).setAngle(sway * 1.2);
    for (const l of this.legs) {
      const swing = Math.sin(this.phase + l.mount.phase * Math.PI * 2) * rig.legSwing * this.walk;
      l.image.setPosition(l.mount.x, l.mount.y - lift * gait.bob * 0.6).setAngle(swing);
    }
    this.head
      .setPosition(rig.head.x + lean * 6 - lunge * 12, rig.head.y - lift * gait.bob * 1.2 - lean * 3 + lunge * 6 + knock * 3)
      .setAngle(sway * 3 + lean * 6 - lunge * 8 + knock * 4);
    // El escudo va delante: se mece al andar, se echa atras al prepararse, empuja al morder y retrocede con cada rebote.
    this.shield
      .setPosition(rig.shield.x + lean * 6 - lunge * bash.shove + knock * knockLook.back, rig.shield.y - lift * gait.shieldLift)
      .setAngle(sway * gait.shieldSway + lean * 3 - lunge * bash.tilt + knock * knockLook.tilt);
    this.setHead(hurt > 0.3 ? 'hurt' : windup > 0.35 && lunge < 0.45 ? 'attack' : 'idle');
    if (this.medal) this.medal.setPosition(this.head.x + rig.medal.x, this.head.y + rig.medal.y).setAngle(this.head.angle * 0.6);
    this.syncDent(hpFraction(enemy));

    this.setBurning(enemy.burn !== null);
    if (this.burning) {
      BRICK_LOOK.flames.forEach((f, i) => {
        const base = f.at === 'head' ? this.head : this.body;
        this.flames[i].setPosition(base.x + f.x, base.y + f.y);
      });
    }
    this.setChilled(enemy.slow !== null);
    if (this.chilled) {
      BRICK_LOOK.frost.forEach((f, i) => {
        const base = f.at === 'head' ? this.head : this.body;
        this.frost[i].setPosition(base.x + f.x, base.y + f.y);
      });
    }
    this.aura?.sync(Math.min(100, Math.max(0, now - this.lastSync)));
    this.lastSync = now;
  }

  /** Muerde empujando con el escudo. */
  getUp(): void {
    this.rise.v = 0;
    this.scene.tweens.add({ targets: this.rise, v: 1, duration: 560, ease: 'Back.Out' });
  }

  chomp(): void {
    this.pulse(this.lunge, 320);
  }

  /** No escupe ni recita. */
  spat(): void {}

  inhale(): void {}

  sang(): void {}

  /**
   * Le da una semilla. En el escudo (`shielded`, siempre que le da de frente): el escudo se echa atras y destella, salta una
   * chispa de metal y sube un "½": el golpe le llega a la mitad. Sin escudo, el golpe de siempre.
   */
  hit(shielded = false): void {
    if (!shielded) {
      this.pulse(this.hurt, 260);
      this.pulse(this.kick, 200);
      this.flash();
      return;
    }
    const { knock } = BRICK_LOOK;
    this.pulse(this.knock, knock.ms);
    this.pulse(this.kick, 120);
    this.flashShield();
    const at = { x: this.rig.shield.x + this.rig.strike.x, y: this.rig.shield.y + this.rig.strike.y };
    const inv = artInv();
    this.scene.tweens.killTweensOf([this.spark, this.half]);
    this.spark.setPosition(at.x, at.y).setVisible(true).setAlpha(1).setAngle(Math.random() * 90).setScale(inv * 0.3);
    this.scene.tweens.add({ targets: this.spark, scaleX: inv * knock.sparkScale, scaleY: inv * knock.sparkScale, alpha: 0, duration: knock.sparkMs, ease: 'Quad.Out' });
    // Arriba a la derecha del golpe: la semilla rebota hacia la izquierda y no lo tapa.
    this.half
      .setPosition(at.x + knock.half.dx, at.y - knock.half.dy)
      .setVisible(true)
      .setAlpha(1)
      .setScale(inv * knock.half.scale);
    // Sube deprisa y se queda entero hasta la mitad: solo entonces se apaga, para que se lea.
    this.scene.tweens.add({ targets: this.half, y: at.y - knock.half.dy - knock.half.rise, duration: knock.half.ms, ease: 'Cubic.Out' });
    this.scene.tweens.add({ targets: this.half, alpha: 0, delay: knock.half.ms / 2, duration: knock.half.ms / 2, ease: 'Quad.In' });
    if (this.fx.quality.extras) this.fx.scrap(this.holder.x + at.x * this.holder.scaleX, this.holder.y + at.y * this.holder.scaleY, 2);
  }

  blasted(): void {
    this.pulse(this.hurt, 420);
    this.pulse(this.kick, 320);
    this.pulse(this.bump, 380);
    this.flash();
  }

  frosted(): void {
    this.pulse(this.hurt, 320);
    this.pulse(this.shiver, 520);
    this.flash(BRICK_LOOK.frozenTint, 160);
    this.fx.frost(this.holder.x, this.holder.y - 60 * this.scale, 6);
  }

  shoved(fromX: number, toX: number): void {
    this.shoveDx = fromX - toX;
    this.scene.tweens.killTweensOf(this.shove);
    this.shove.v = 1;
    this.scene.tweens.add({ targets: this.shove, v: 0, duration: 300, ease: 'Cubic.Out' });
    this.frosted();
  }

  /** Cae: el escudo se le va de bruces con un golpe y polvo, y el bicho se encoge y se apaga detras. */
  die(): void {
    const charred = this.burning;
    const frozen = this.chilled && !charred;
    this.stopReactions();
    this.aura?.fadeOut(300);
    this.setHead('hurt');
    const parts = this.parts();
    const x = this.holder.x;
    const y = this.holder.y - 50 * this.scale;
    const depth = this.holder.depth + 0.5;
    if (charred) {
      this.fx.smoke(x, y, 6);
      this.fx.embers(x, y, 8);
    }
    if (frozen) {
      this.fx.shards(x, y, 10);
      this.fx.frost(x, y, 5);
    }
    parts.forEach((part) => {
      if (charred) part.setTintMode(Phaser.TintModes.MULTIPLY).setTint(BRICK_LOOK.charredTint);
      else if (frozen) part.setTintMode(Phaser.TintModes.MULTIPLY).setTint(BRICK_LOOK.chillTint);
    });
    const { fall } = BRICK_LOOK;
    this.spark.setVisible(false);
    this.half.setVisible(false);
    this.scene.tweens.add({
      targets: this.shield,
      angle: fall.shieldAngle,
      x: this.shield.x - 30,
      duration: fall.ms,
      ease: 'Quad.In',
      onComplete: () => {
        if (!this.holder.active) return;
        const ground = this.ground();
        this.fx.dirt(ground.x - this.cellWidth * 0.5, ground.y, 14);
        this.fx.scrap(ground.x - this.cellWidth * 0.4, ground.y - 10 * this.scale, 6);
        this.fx.bits(x, y, 14);
        this.fx.ring(ground.x - this.cellWidth * 0.3, ground.y, this.cellWidth * 1.3, frozen ? 0xbfeaff : 0xdfe7f2, depth, 320);
        this.fx.glow(x, y, this.cellWidth * 1.2, 0x39ff88, depth, 320);
        this.scene.tweens.add({
          targets: this.holder,
          scaleX: 0,
          scaleY: 0,
          alpha: 0,
          duration: 300,
          delay: 80,
          ease: 'Back.In',
          onComplete: () => this.holder.destroy(),
        });
      },
    });
    this.scene.tweens.add({ targets: [this.head, this.body], y: '+=8', duration: fall.ms, ease: 'Quad.In' });
    this.fadeShadow(fall.ms + 380);
  }

  escape(): void {
    this.stopReactions();
    this.aura?.fadeOut(650);
    const dx = -this.cellWidth * 0.7;
    this.fx.dirt(this.holder.x, this.holder.y, 8);
    this.scene.tweens.add({
      targets: this.holder,
      x: this.holder.x + dx,
      y: this.holder.y + this.cellWidth * 0.08,
      scaleY: this.holder.scaleY * 0.15,
      alpha: 0,
      duration: 650,
      ease: 'Quad.In',
      onComplete: () => {
        this.fx.dirt(this.holder.x, this.holder.y, 10);
        this.holder.destroy();
      },
    });
    this.scene.tweens.add({ targets: this.shadow, x: this.shadow.x + dx, duration: 650 });
    this.fadeShadow(650);
  }

  /** Celebra golpeando el escudo contra el suelo. */
  cheer(): void {
    this.stopReactions();
    this.setHead('attack');
    this.scene.tweens.add({
      targets: this.holder,
      y: this.holder.y - this.cellWidth * 0.08,
      duration: 320,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.Out',
      delay: Math.random() * 300,
    });
  }

  ground(): { x: number; y: number; cellWidth: number } {
    return { x: this.shadow.x, y: this.shadow.y, cellWidth: this.cellWidth };
  }

  depth(): number {
    return this.holder.depth;
  }

  contains(x: number, y: number): boolean {
    const { holder } = this;
    if (!holder.active || !holder.visible || holder.scaleX === 0 || holder.scaleY === 0) return false;
    const lx = (x - holder.x) / holder.scaleX;
    const ly = (y - holder.y) / holder.scaleY;
    const box = this.rig.hitBox;
    return lx >= box.left && lx <= box.right && ly >= box.top && ly <= box.bottom;
  }

  /** El escudo se abolla con la vida (`brickDent`): al pasar a mas abollado salta chatarra. La primera vez, sin animar. */
  private syncDent(hpRatio: number): void {
    const dent = brickDent(hpRatio);
    if (dent === this.dent) return;
    const first = this.dent === null;
    this.dent = dent;
    this.shield.setTexture(this.tex(BRICK_TEX.shield(this.design, dent)));
    if (first) return;
    const at = { x: this.holder.x + this.shield.x * this.holder.scaleX, y: this.holder.y + (this.shield.y - 70) * this.holder.scaleY };
    this.fx.scrap(at.x, at.y, 6);
    this.pulse(this.kick, 260);
  }

  private setBurning(burning: boolean): void {
    if (burning === this.burning) return;
    this.burning = burning;
    this.scene.tweens.killTweensOf(this.flames);
    if (burning) {
      this.flames.forEach((flame, i) => {
        const base = BRICK_LOOK.flames[i].scale * artInv();
        flame.setVisible(true).setAlpha(0.95).setScale(base * 0.3);
        this.scene.tweens.add({ targets: flame, scaleX: base, scaleY: base, duration: 180, ease: 'Back.Out' });
        this.scene.tweens.add({
          targets: flame,
          scaleY: { from: base * 0.82, to: base * 1.18 },
          alpha: { from: 0.8, to: 1 },
          duration: Phaser.Math.Between(110, 160),
          yoyo: true,
          repeat: -1,
          delay: 180 + i * 60,
        });
      });
      this.fx.fire(this.holder.x, this.holder.y - 60 * this.scale, 5);
      this.burnTimer = this.scene.time.addEvent({
        delay: BRICK_LOOK.burnWinceMs,
        loop: true,
        callback: () => {
          this.pulse(this.hurt, 200);
          this.fx.embers(this.holder.x, this.holder.y - 80 * this.scale, 3);
        },
      });
    } else {
      this.burnTimer?.remove();
      this.burnTimer = undefined;
      this.scene.tweens.add({
        targets: this.flames,
        scaleX: 0,
        scaleY: 0,
        alpha: 0,
        duration: 220,
        onComplete: () => this.flames.forEach((flame) => flame.setVisible(false)),
      });
      this.fx.smoke(this.holder.x, this.holder.y - 70 * this.scale, 3);
    }
    if (!this.flashTimer) this.applyRestingTint();
  }

  private setChilled(chilled: boolean): void {
    if (chilled === this.chilled) return;
    this.chilled = chilled;
    this.scene.tweens.killTweensOf(this.frost);
    if (chilled) {
      this.frost.forEach((crystal, i) => {
        const base = BRICK_LOOK.frost[i].scale * artInv();
        crystal.setVisible(true).setAlpha(1).setScale(base * 0.2);
        this.scene.tweens.add({ targets: crystal, scaleX: base, scaleY: base, duration: 260, delay: i * 70, ease: 'Back.Out' });
        this.scene.tweens.add({
          targets: crystal,
          alpha: { from: 1, to: 0.78 },
          duration: Phaser.Math.Between(600, 800),
          yoyo: true,
          repeat: -1,
          delay: 330 + i * 120,
          ease: 'Sine.InOut',
        });
      });
      this.fx.frost(this.holder.x, this.holder.y - 60 * this.scale, 4);
      this.chillTimer = this.scene.time.addEvent({
        delay: BRICK_LOOK.shiverMs,
        loop: true,
        callback: () => {
          this.pulse(this.shiver, 340);
          this.fx.flake(this.holder.x, this.holder.y - 95 * this.scale);
        },
      });
    } else {
      this.chillTimer?.remove();
      this.chillTimer = undefined;
      this.scene.tweens.add({
        targets: this.frost,
        scaleX: 0,
        scaleY: 0,
        alpha: 0,
        duration: 260,
        onComplete: () => this.frost.forEach((crystal) => crystal.setVisible(false)),
      });
      this.fx.mist(this.holder.x, this.holder.y - 60 * this.scale, 2);
    }
    if (!this.flashTimer) this.applyRestingTint();
  }

  /** Lo que se tine y destella: cuerpo, cabeza, patas y escudo (no la chispa ni los efectos). */
  private parts(): Phaser.GameObjects.Image[] {
    return [this.body, this.head, this.shield, ...this.legs.map((l) => l.image)];
  }

  private isFar(part: Phaser.GameObjects.Image): boolean {
    return this.legs.some((l) => l.mount.far && l.image === part);
  }

  /** Tinte de reposo: azul frio si va lento, anaranjado si arde. */
  private applyRestingTint(): void {
    for (const part of this.parts()) {
      if (this.chilled) part.setTintMode(Phaser.TintModes.MULTIPLY).setTint(BRICK_LOOK.chillTint);
      else if (this.burning) part.setTintMode(Phaser.TintModes.ADD).setTint(BRICK_LOOK.burnTint);
      else if (this.isFar(part)) part.setTintMode(Phaser.TintModes.MULTIPLY).setTint(FAR_TINT);
      else part.clearTint();
    }
  }

  private pulse(value: Pulse, durationMs: number): void {
    this.scene.tweens.killTweensOf(value);
    value.v = 1;
    this.scene.tweens.add({ targets: value, v: 0, duration: durationMs, ease: 'Quad.Out' });
  }

  private flash(color = 0xffffff, durationMs = 70): void {
    this.flashTimer?.remove();
    this.parts().forEach((part) => part.setTint(color).setTintMode(Phaser.TintModes.FILL));
    this.flashTimer = this.scene.time.delayedCall(durationMs, () => {
      this.flashTimer = undefined;
      this.applyRestingTint();
    });
  }

  /** Destello del escudo solo, cuando rebota una semilla: el bicho de detras no se inmuta. */
  private flashShield(): void {
    if (this.flashTimer) return;
    this.shieldFlashTimer?.remove();
    this.shield.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.shield.setAlpha(0.9);
    this.shieldFlashTimer = this.scene.time.delayedCall(BRICK_LOOK.knock.flashMs, () => {
      this.shieldFlashTimer = undefined;
      this.shield.setAlpha(1);
      if (!this.flashTimer) this.applyRestingTint();
    });
  }

  /** Llega al agujero desde bajo tierra (la guardia de Chernobyl, T-080): sale como cualquier tropa, con su aura. */
  private surface(): void {
    const tier = this.tunnel?.tier ?? 0;
    this.tunnel = null;
    if (!this.holder.active) return;
    this.holder.setVisible(true);
    if (tier > 0 && this.fx.quality.auras > 0) this.aura = new WormAura(this.scene, this.fx, tier, this);
    this.emerge({ x: this.shadow.x, y: this.shadow.y });
  }

  private emerge(ground: { x: number; y: number }): void {
    this.rise.v = 0;
    this.scene.tweens.add({ targets: this.rise, v: 1, duration: 620, ease: 'Back.Out' });
    this.fx.dirt(ground.x, ground.y, 12);
    this.fx.bits(ground.x, ground.y - this.cellWidth * 0.1, 8);
    this.fx.glow(ground.x, ground.y, this.cellWidth * 1.2, 0x39ff88, this.holder.depth - 0.4, 420);
  }

  private stopReactions(): void {
    this.flashTimer?.remove();
    this.flashTimer = undefined;
    this.shieldFlashTimer?.remove();
    this.shieldFlashTimer = undefined;
    this.burnTimer?.remove();
    this.burnTimer = undefined;
    this.chillTimer?.remove();
    this.chillTimer = undefined;
    this.scene.tweens.killTweensOf([this.rise, this.lunge, this.hurt, this.kick, this.bump, this.shiver, this.knock]);
  }

  private fadeShadow(durationMs: number): void {
    this.scene.tweens.add({ targets: this.shadow, alpha: 0, duration: durationMs, onComplete: () => this.shadow.destroy() });
  }

  private setHead(mood: 'idle' | 'attack' | 'hurt'): void {
    const key = this.tex(BRICK_TEX.head(this.design, mood));
    if (key === this.headKey) return;
    this.headKey = key;
    this.head.setTexture(key);
  }
}
