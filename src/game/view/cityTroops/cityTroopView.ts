/**
 * Vista de las tropas de la ciudad (T-091), para cualquiera de sus propuestas. `CityTroopView`, que cumple `EnemyView`, pinta cualquier propuesta de
 * `catalog.ts` con sus piezas y la mueve segun su ficha: anda, muerde o carga el disparo, recibe golpes, arde, se hiela, se
 * agacha a cubierto y cae con su objeto (`CityFall`). `CITY_LOOK` guarda sus medidas.
 *
 * Comparte con los demas bichos la medallita, el aura, las llamas y la escarcha. Las reacciones son valores sueltos que se
 * animan con tweens de la escena y que `sync` aplica. No decide nada (ADR-0008).
 */
import * as Phaser from 'phaser';
import { ENEMIES } from '../../config/balance';
import { hpFraction, type Enemy } from '../../core/combat';
import { aimProgress } from '../../core/snipe';
import type { Effects } from '../effects';
import type { EnemyView } from '../enemyView';
import { entityDepth, perspective } from '../layout';
import { FLAME_SIZE, FROST_SIZE, TEX, artInv, medalTexture } from '../textures';
import { WormAura } from '../wormAura';
import { auraTier } from '../wormAuraArt';
import type { CityLeg, CityMood, CityTroopDesign, CityWear, PieceSize } from './design';
import { CITY_TEX } from './textures';

export const CITY_LOOK = {
  unitsPerCell: 160,
  /** Donde apoya en su carril: como el gusano, un pelo por delante de las plantas. */
  footY: 0.64,
  growthPerLevel: 0.036,
  /** Lo que se agacha a cubierto detras de un Brick. */
  crouch: 0.14,
  /** Lo que dura la carga visible de un disparo, como el escupidor. */
  chargeMs: 650,
  /** Al cargar, el bote se agita (grados y vaivenes por carga) y la camara o la farola se inclinan hacia el blanco. */
  shake: { angle: 9, times: 5 },
  aimTilt: { lampMantis: -5, aerialHopper: 5, cameraSnail: -9 } as Partial<Record<CityTroopDesign['id'], number>>,
  flame: { head: { x: 6, y: -26, scale: 1.3 }, back: { scale: 1.2 } },
  frost: { head: { x: 22, y: -10, scale: 1.05, angle: 50 }, back: { scale: 0.95, angle: 14 } },
  chillTint: 0x9fd0ff,
  burnTint: 0x5a1e00,
  charredTint: 0x8a6458,
  frozenTint: 0xd8f3ff,
  farTint: 0x8f8aa0,
  burnWinceMs: 700,
  shiverMs: 900,
  medalScale: 0.86,
  streak: { x: 90, y: -44, scale: 1.3 },
} as const;

interface Pulse {
  v: number;
}

export class CityTroopView implements EnemyView {
  private readonly holder: Phaser.GameObjects.Container;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly body: Phaser.GameObjects.Image;
  private readonly head: Phaser.GameObjects.Image;
  private readonly gear: Phaser.GameObjects.Image;
  private readonly tool: Phaser.GameObjects.Image | null = null;
  private readonly legs: Array<{ image: Phaser.GameObjects.Image; mount: CityLeg }>;
  private readonly lamp: Phaser.GameObjects.Image | null = null;
  private readonly medal: Phaser.GameObjects.Image | null = null;
  private readonly streak: Phaser.GameObjects.Image;
  private readonly hasted: boolean;
  private readonly flames: Phaser.GameObjects.Image[];
  private readonly frost: Phaser.GameObjects.Image[];
  private readonly aura: WormAura | null = null;
  private readonly size: number;
  private readonly offset = Math.random() * Math.PI * 2;
  private phase = 0;
  private walk = 1;
  private cellWidth: number;
  private scale: number;
  private mood: CityMood = 'idle';
  private wear: CityWear = 0;
  private charge = 0;
  private covered = 0;
  private wantsCover = false;
  private falling = false;
  private readonly rise: Pulse = { v: 1 };
  private readonly lunge: Pulse = { v: 0 };
  private readonly hurt: Pulse = { v: 0 };
  private readonly kick: Pulse = { v: 0 };
  private readonly bump: Pulse = { v: 0 };
  private readonly shiver: Pulse = { v: 0 };
  private readonly shove: Pulse = { v: 0 };
  private readonly recoil: Pulse = { v: 0 };
  private shoveDx = 0;
  private flashTimer?: Phaser.Time.TimerEvent;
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
    emergeDelayMs: number,
    readonly design: CityTroopDesign,
  ) {
    const { id } = design;
    this.size = design.size * (1 + (enemy.level - 1) * CITY_LOOK.growthPerLevel);
    const foot = { x: enemy.x, y: enemy.lane + CITY_LOOK.footY };
    const ground = perspective.toScreen(foot);
    this.cellWidth = perspective.cellWidthAt(foot);
    this.scale = (this.cellWidth / CITY_LOOK.unitsPerCell) * this.size;
    const inv = artInv();
    const place = (key: string, size: PieceSize, x: number, y: number) =>
      scene.add
        .image(x, y, key)
        .setOrigin(size.cx / size.width, size.cy / size.height)
        .setScale(inv);

    const width = design.hitBox.right - design.hitBox.left;
    this.shadow = scene.add.image(ground.x, ground.y, TEX.shadow).setDisplaySize(this.scale * width, this.cellWidth * 0.26 * this.size);
    this.body = place(CITY_TEX.body(id), design.body, design.body.at.x, design.body.at.y);
    this.head = place(CITY_TEX.head(id, 'idle'), design.head, design.head.at.x, design.head.at.y);
    this.gear = place(CITY_TEX.gear(id, 0), design.gear, 0, 0);
    if (design.tool) this.tool = place(CITY_TEX.tool(id), design.tool, 0, 0);
    this.legs = design.legs.map((mount) => {
      const image = place(CITY_TEX.leg(id), design.leg as PieceSize, mount.x, mount.y);
      if (mount.flip) image.setScale(-inv, inv);
      if (mount.far) image.setTint(CITY_LOOK.farTint);
      return { image, mount };
    });
    if (design.light) {
      this.lamp = scene.add
        .image(0, 0, TEX.glow)
        .setTint(design.light.color)
        .setBlendMode(fx.quality.glows ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL);
    }
    if (enemy.level > 1) this.medal = scene.add.image(0, 0, medalTexture(enemy.level)).setScale(CITY_LOOK.medalScale * inv);
    this.hasted = enemy.haste > 1;
    const { streak } = CITY_LOOK;
    this.streak = scene.add
      .image(streak.x, streak.y, TEX.hasteStreak)
      .setOrigin(0, 0.5)
      .setScale(streak.scale * inv)
      .setVisible(this.hasted);
    this.flames = [0, 1].map(() => scene.add.image(0, 0, TEX.flame).setOrigin(0.5, FLAME_SIZE.footY / FLAME_SIZE.height).setVisible(false));
    this.frost = [CITY_LOOK.frost.head, CITY_LOOK.frost.back].map((f) =>
      scene.add.image(0, 0, TEX.frost).setOrigin(0.5, FROST_SIZE.footY / FROST_SIZE.height).setAngle(f.angle).setVisible(false),
    );

    // De atras adelante. El objeto va donde diga su capa; la medallita y los estados, encima de todo.
    const layer = design.gear.layer;
    const legsOf = (far: boolean) => this.legs.filter((l) => l.mount.far === far).map((l) => l.image);
    this.holder = scene.add.container(ground.x, ground.y, [
      this.streak,
      ...legsOf(true),
      ...(layer === 'behind' ? [this.gear] : []),
      this.body,
      ...legsOf(false),
      ...(layer === 'middle' ? [this.gear] : []),
      this.head,
      ...(layer === 'front' ? [this.gear] : []),
      ...(this.tool ? [this.tool] : []),
      ...(this.lamp ? [this.lamp] : []),
      ...(this.medal ? [this.medal] : []),
      ...this.frost,
      ...this.flames,
    ]);
    this.syncDepth(ground.y);

    const tier = auraTier(enemy.kind, enemy.level);
    if (tier > 0 && fx.quality.auras > 0) this.aura = new WormAura(scene, fx, tier, this, emerge ? emergeDelayMs : 0);
    this.lastSync = scene.time.now;
    if (emerge) {
      this.rise.v = 0;
      this.holder.setVisible(false);
      scene.time.delayedCall(emergeDelayMs, () => {
        if (!this.holder.active || this.falling) return;
        this.holder.setVisible(true);
        this.emerge();
      });
    }
    this.sync(enemy);
  }

  private syncDepth(y: number): void {
    this.holder.setDepth(entityDepth(y));
    this.shadow.setDepth(entityDepth(y) - 0.5);
  }

  rush(on: boolean): void {
    this.streak.setVisible(this.hasted || on);
  }

  cover(on: boolean): void {
    this.wantsCover = on;
  }

  /**
   * Carga del disparo de 0 a 1, para quien no la lleva en el estado: la que dispara de lejos en la galeria. En el juego, todas la
   * sacan de `Enemy.attackMs`; Spotter (T-108), solo mientras apunta (`Enemy.aim`).
   */
  aimAt(charge: number): void {
    this.charge = charge;
  }

  sync(enemy: Enemy, stride = 0): void {
    if (this.falling) return;
    const { design } = this;
    const now = this.scene.time.now;
    const deltaMs = Math.min(100, Math.max(0, now - this.lastSync));
    const foot = { x: enemy.x + this.shoveDx * this.shove.v, y: enemy.lane + CITY_LOOK.footY };
    const ground = perspective.toScreen(foot);
    this.cellWidth = perspective.cellWidthAt(foot);
    this.scale = (this.cellWidth / CITY_LOOK.unitsPerCell) * this.size;
    this.syncDepth(ground.y);

    const stats = ENEMIES[enemy.kind];
    const still = enemy.attackMs !== null || this.charge > 0;
    this.walk += ((still ? 0 : 1) - this.walk) * 0.2;
    const { gait } = design;
    this.phase = (enemy.x - stride) * gait.perCell * Math.PI * 2 + this.offset;
    const chargeMs = stats.attack === 'bite' ? stats.firstBiteMs : CITY_LOOK.chargeMs;
    const own = stats.attack === 'snipe' ? aimProgress(enemy, stats.aimMs) : enemy.attackMs === null ? 0 : Phaser.Math.Clamp(1 - enemy.attackMs / chargeMs, 0, 1);
    const windup = Math.max(own, this.charge);
    const lean = windup * windup;
    const shoots = design.shot !== undefined;

    const { v: rise } = this.rise;
    const { v: hurt } = this.hurt;
    const { v: lunge } = this.lunge;
    const { v: recoil } = this.recoil;
    this.covered += ((this.wantsCover ? 1 : 0) - this.covered) * 0.15;
    const breath = Math.sin(now / 420 + this.offset) * 0.014;
    // El caracol y el pececillo se estiran y se encogen al andar; los demas suben y bajan con cada paso.
    const stretch = Math.sin(this.phase) * gait.squash * this.walk;
    const crouch = this.covered * CITY_LOOK.crouch;
    const grow = this.scale * (0.3 + 0.7 * rise);
    const shiver = Math.sin(this.shiver.v * Math.PI * 9) * 3 * this.shiver.v;
    const bumpUp = Math.sin(this.bump.v * Math.PI) * 18;
    this.holder
      .setPosition(ground.x + (this.kick.v * 7 + shiver) * this.scale, ground.y + ((1 - rise) * 20 - bumpUp) * this.scale)
      .setScale(grow * (1 + hurt * 0.1 + stretch - breath + crouch * 0.4), grow * (1 - hurt * 0.12 - stretch + breath - crouch));
    this.shadow
      .setPosition(ground.x, ground.y)
      .setDisplaySize(this.scale * (design.hitBox.right - design.hitBox.left) * (1 + stretch), this.cellWidth * 0.26 * this.size)
      .setAlpha(Math.min(1, rise));
    if (this.streak.visible) this.streak.setAlpha(this.walk * (0.65 + 0.35 * Math.sin(now / 60)));

    // Cuerpo, cabeza y patas. Al morder se echa adelante; al disparar, atras.
    const lift = Math.abs(Math.sin(this.phase)) * gait.bob * this.walk;
    const sway = Math.sin(this.phase) * gait.sway * this.walk;
    const back = shoots ? lean * 5 + recoil * 10 : lean * 7 - lunge * 20;
    this.body.setPosition(design.body.at.x + back * 0.5, design.body.at.y - lift).setAngle(sway + (shoots ? lean * 2 : lean * 3 - lunge * 5));
    this.head
      .setPosition(design.head.at.x + back, design.head.at.y - lift * 1.3 + lean * 2 + lunge * 5)
      .setAngle(-sway * 1.2 + (shoots ? -recoil * 6 : lean * 8 - lunge * 14) + Math.sin(now / 640 + this.offset) * 1.6);
    for (const { image, mount } of this.legs) {
      const swing = Math.sin(this.phase + mount.phase * Math.PI * 2) * gait.legSwing * this.walk;
      image.setPosition(mount.x + back * 0.3, mount.y - lift * 0.6).setAngle((mount.angle ?? 0) + swing);
    }
    this.syncGear(windup, lean, recoil, now);
    if (this.medal) this.medal.setPosition(this.head.x + design.medal.x, this.head.y + design.medal.y).setAngle(this.head.angle * 0.6);
    this.setMood(hurt > 0.3 ? 'hurt' : windup > 0.35 || lunge > 0.45 ? 'attack' : 'idle');
    this.syncWear(hpFraction(enemy));
    this.syncStates(enemy);
    this.aura?.sync(deltaMs);
    this.lastSync = now;
  }

  /** El objeto sigue a su pieza, con su propio meneo, y hace su gesto al cargar y al disparar. */
  private syncGear(windup: number, lean: number, recoil: number, now: number): void {
    const { design } = this;
    const { gear, tool, light } = design;
    const base = gear.follows === 'head' ? this.head : this.body;
    const lag = Math.sin(this.phase - 0.9) * design.gait.sway * 0.7 * this.walk;
    const shake = design.role === 'sprayer' ? Math.sin(windup * Math.PI * 2 * CITY_LOOK.shake.times) * CITY_LOOK.shake.angle * Math.sin(windup * Math.PI) : 0;
    const tilt = (CITY_LOOK.aimTilt[design.id] ?? 0) * lean;
    this.gear
      .setPosition(base.x + gear.at.x + recoil * 8, base.y + gear.at.y + Math.sin(this.phase - 0.6) * 1.2 * this.walk - this.lunge.v * 3)
      .setAngle(base.angle * 0.7 + lag + shake + tilt + recoil * 8);
    if (tool && this.tool) {
      // La mantis adelanta los brazos al apuntar; las boquillas dan el culatazo.
      this.tool.setPosition(this.body.x + tool.at.x + recoil * 12 - lean * 3, this.body.y + tool.at.y).setAngle(this.body.angle + shake * 0.5 + recoil * 9 + (design.role === 'spotter' ? 0 : lean * 4));
    }
    if (light && this.lamp) {
      const angle = Phaser.Math.DegToRad(this.gear.angle);
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      const pulse = 0.4 + 0.05 * Math.sin(now / 260) + lean * 0.45 + recoil * 0.5;
      this.lamp
        .setPosition(this.gear.x + light.x * cos - light.y * sin, this.gear.y + light.x * sin + light.y * cos)
        .setDisplaySize(light.size * (0.8 + lean * 0.5 + recoil), light.size * (0.8 + lean * 0.5 + recoil))
        .setAlpha(Math.min(1, design.aim === 'focus' ? pulse - 0.25 : pulse));
    }
  }

  /** Punto de la pantalla de donde sale su disparo o su haz. */
  muzzle(): { x: number; y: number } {
    if (this.design.aim === 'beam' && this.lamp) return this.toScreen(this.lamp.x, this.lamp.y);
    const at = this.design.muzzle ?? this.design.head.at;
    return this.toScreen(at.x, at.y);
  }

  private toScreen(x: number, y: number): { x: number; y: number } {
    return { x: this.holder.x + x * this.holder.scaleX, y: this.holder.y + y * this.holder.scaleY };
  }

  getUp(): void {
    this.rise.v = 0;
    this.scene.tweens.add({ targets: this.rise, v: 1, duration: 520, ease: 'Back.Out' });
  }

  chomp(): void {
    this.pulse(this.lunge, 320);
  }

  /** Dispara: el objeto da un culatazo. */
  spat(): void {
    this.charge = 0;
    this.pulse(this.recoil, 300);
  }

  inhale(): void {}

  sang(): void {}

  /** Le da una semilla. En la acorazada salta alguna chispa de metal, pero el golpe le llega: se encoge como las demas. */
  hit(): void {
    this.pulse(this.hurt, 260);
    this.pulse(this.kick, 200);
    this.flash();
    if (this.design.role === 'armored' && this.fx.quality.extras) this.fx.scrap(this.holder.x, this.holder.y - 80 * this.scale, 2);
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
    this.flash(CITY_LOOK.frozenTint, 160);
    this.fx.frost(this.holder.x, this.holder.y - 50 * this.scale, 6);
  }

  shoved(fromX: number, toX: number): void {
    this.shoveDx = fromX - toX;
    this.scene.tweens.killTweensOf(this.shove);
    this.shove.v = 1;
    this.scene.tweens.add({ targets: this.shove, v: 0, duration: 300, ease: 'Cubic.Out' });
    this.frosted();
  }

  /** Cae: el bicho se queda panza arriba con las patas al aire y su objeto hace lo suyo (`CityFall`). */
  die(): void {
    const charred = this.burning;
    const frozen = this.chilled && !charred;
    this.stopReactions();
    this.falling = true;
    this.holder.setVisible(true);
    this.aura?.fadeOut(300);
    this.setMood('hurt');
    const { scene, fx, holder, scale } = this;
    const [x, y] = [holder.x, holder.y - 45 * scale];
    if (charred) {
      fx.smoke(x, y, 6);
      fx.embers(x, y, 8);
    }
    if (frozen) {
      fx.shards(x, y, 10);
      fx.frost(x, y, 5);
    }
    for (const part of this.parts()) {
      part.clearTint();
      if (charred || frozen) part.setTintMode(Phaser.TintModes.MULTIPLY).setTint(charred ? CITY_LOOK.charredTint : CITY_LOOK.chillTint);
    }
    for (const image of [...this.flames, ...this.frost, this.streak, ...(this.medal ? [this.medal] : [])]) image.setVisible(false);
    if (this.lamp) scene.tweens.add({ targets: this.lamp, alpha: { from: 0.9, to: 0 }, duration: 90, repeat: 3, yoyo: false });
    this.dropGear();

    const gone = () => {
      fx.bits(x, holder.y - 20 * scale, 12);
      fx.glow(x, y, this.cellWidth, 0x39ff88, holder.depth + 0.5, 320);
      scene.tweens.add({ targets: holder, scaleX: 0, scaleY: 0, alpha: 0, duration: 260, ease: 'Back.In', onComplete: () => holder.destroy() });
    };
    if (this.design.fall === 'topple') {
      // La mantis se va de lado, tiesa como un poste.
      scene.tweens.add({ targets: holder, angle: 86, duration: 520, ease: 'Bounce.Out', onComplete: () => scene.time.delayedCall(260, gone) });
      scene.time.delayedCall(190, () => fx.dirt(x + 60 * scale, holder.y, 12));
      this.fadeShadow(1000);
      return;
    }
    if (this.design.fall === 'cover' || this.design.fall === 'hide') {
      // El caracol mete la cabeza en la concha; a la cucaracha la tapa su vaso.
      if (this.design.fall === 'hide') scene.tweens.add({ targets: this.head, scaleX: 0, scaleY: 0, x: this.body.x, y: this.body.y, duration: 240, ease: 'Back.In' });
      scene.tweens.add({ targets: holder, scaleY: holder.scaleY * 0.7, scaleX: holder.scaleX * 1.12, duration: 160, delay: 260, yoyo: true, ease: 'Quad.Out', onComplete: () => scene.time.delayedCall(220, gone) });
      this.fadeShadow(1000);
      return;
    }
    // Voltereta: salta, se da la vuelta y cae de espaldas.
    const height = -this.design.body.at.y * 1.7 * scale;
    scene.tweens.add({ targets: holder, scaleY: -holder.scaleY * 0.92, duration: 300, ease: 'Sine.InOut' });
    scene.tweens.add({ targets: holder, y: holder.y - height * 1.7, duration: 190, ease: 'Quad.Out' });
    scene.tweens.add({
      targets: holder,
      y: holder.y - height,
      delay: 190,
      duration: 260,
      ease: 'Bounce.Out',
      onComplete: () => {
        fx.dirt(x, this.shadow.y, 8);
        this.legs.forEach(({ image }, i) => scene.tweens.add({ targets: image, angle: image.angle + 26, duration: 90, yoyo: true, repeat: 2, delay: i * 18 }));
        scene.time.delayedCall(420, gone);
      },
    });
    this.fadeShadow(1000);
  }

  /** El objeto se suelta del bicho: sale a la escena con su tamano y hace su salida. */
  private dropGear(): void {
    const { fall } = this.design;
    const { scene, fx, gear, holder, scale } = this;
    if (fall === 'topple') return;
    if (fall === 'cover') {
      // El vaso cae y lo tapa.
      scene.tweens.add({ targets: gear, y: 0, angle: 0, duration: 260, ease: 'Bounce.Out' });
      scene.tweens.add({ targets: [this.head, this.body, ...this.legs.map((l) => l.image)], scaleX: 0, scaleY: 0, x: 0, y: -10, duration: 230, ease: 'Quad.In' });
      return;
    }
    const at = this.toScreen(gear.x, gear.y);
    const floor = holder.y;
    holder.remove(gear);
    gear
      .setPosition(at.x, at.y)
      .setScale(gear.scaleX * holder.scaleX, gear.scaleY * holder.scaleY)
      .setDepth(holder.depth + 0.6);
    if (this.tool && this.design.role === 'sprayer') this.tool.setVisible(false);
    const w = this.cellWidth;
    const vanish = (delay: number) => scene.tweens.add({ targets: gear, alpha: 0, scaleX: 0, scaleY: 0, delay, duration: 220, ease: 'Quad.In', onComplete: () => gear.destroy() });
    if (fall === 'rocket') {
      // Se le escapa toda la presion: sale en espiral hacia arriba echando su chorro.
      const puffs = scene.time.addEvent({ delay: 45, repeat: 14, callback: () => gear.active && fx.smoke(gear.x, gear.y, 1) });
      scene.tweens.add({ targets: gear, x: `+=${w * 0.9}`, duration: 760, ease: 'Sine.InOut' });
      scene.tweens.add({ targets: gear, angle: gear.angle + 760, duration: 760, ease: 'Quad.In' });
      scene.tweens.add({ targets: gear, y: `-=${w * 1.7}`, alpha: { value: 0, delay: 560, duration: 200 }, duration: 760, ease: 'Quad.Out', onComplete: () => (puffs.remove(), gear.destroy()) });
      return;
    }
    if (fall === 'roll') {
      // La tapa cae de canto, rueda hacia atras y se queda tumbada.
      scene.tweens.add({ targets: gear, y: floor - 26 * scale, duration: 300, ease: 'Bounce.Out' });
      scene.tweens.add({ targets: gear, x: `+=${w * 0.95}`, angle: gear.angle + 300, duration: 780, ease: 'Quad.Out' });
      scene.tweens.add({ targets: gear, scaleY: gear.scaleY * 0.35, delay: 640, duration: 200, ease: 'Bounce.Out', onComplete: () => fx.dirt(gear.x, floor, 8) });
      fx.scrap(at.x, at.y, 5);
      vanish(1100);
      return;
    }
    // Sale volando, da vueltas, bota y rueda un poco.
    const up = w * 0.6;
    scene.tweens.add({ targets: gear, x: at.x + w * 0.5, angle: gear.angle + 420, duration: 720, ease: 'Sine.Out' });
    scene.tweens.add({ targets: gear, y: at.y - up, duration: 240, ease: 'Quad.Out' });
    scene.tweens.add({ targets: gear, y: floor - 12 * scale, delay: 240, duration: 480, ease: 'Bounce.Out' });
    vanish(900);
  }

  escape(): void {
    this.stopReactions();
    this.falling = true;
    this.aura?.fadeOut(650);
    const dx = -this.cellWidth * 0.7;
    this.fx.dirt(this.holder.x, this.holder.y, 8);
    this.scene.tweens.add({
      targets: this.holder,
      x: this.holder.x + dx,
      scaleY: this.holder.scaleY * 0.15,
      alpha: 0,
      duration: 650,
      ease: 'Quad.In',
      onComplete: () => this.holder.destroy(),
    });
    this.scene.tweens.add({ targets: this.shadow, x: this.shadow.x + dx, duration: 650 });
    this.fadeShadow(650);
  }

  cheer(): void {
    this.stopReactions();
    this.falling = true;
    this.setMood('attack');
    this.scene.tweens.add({ targets: this.holder, y: this.holder.y - this.cellWidth * 0.14, duration: 260, yoyo: true, repeat: -1, ease: 'Sine.Out', delay: Math.random() * 300 });
  }

  /** Lo quita sin animar: la galeria, al volver a empezar. */
  destroy(): void {
    this.stopReactions();
    this.aura?.destroy();
    this.holder.destroy();
    this.shadow.destroy();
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
    const box = this.design.hitBox;
    return lx >= box.left && lx <= box.right && ly >= box.top && ly <= box.bottom;
  }

  /** La acorazada se abolla con la vida: a dos tercios y a uno. Al pasar a mas abollada salta chatarra. */
  private syncWear(hp: number): void {
    const { gear, id } = this.design;
    const wear = Math.min(gear.wears - 1, hp > 2 / 3 ? 0 : hp > 1 / 3 ? 1 : 2) as CityWear;
    if (wear === this.wear) return;
    this.wear = wear;
    this.gear.setTexture(CITY_TEX.gear(id, wear));
    this.fx.scrap(this.holder.x, this.holder.y - 80 * this.scale, 5);
  }

  /** Llamas y escarcha: aparecen y se van con el estado, y siguen a la cabeza y al lomo. */
  private syncStates(enemy: Enemy): void {
    this.setBurning(enemy.burn !== null);
    this.setChilled(enemy.slow !== null);
    const { back } = this.design;
    const follow = (images: Phaser.GameObjects.Image[], head: { x: number; y: number }) => {
      images[0].setPosition(this.head.x + head.x, this.head.y + head.y);
      images[1].setPosition(this.body.x + back.x, this.body.y + back.y);
    };
    if (this.burning) follow(this.flames, CITY_LOOK.flame.head);
    if (this.chilled) follow(this.frost, CITY_LOOK.frost.head);
  }

  private setBurning(burning: boolean): void {
    if (burning === this.burning) return;
    this.burning = burning;
    const { scene, fx, flames, holder, scale } = this;
    scene.tweens.killTweensOf(flames);
    this.burnTimer?.remove();
    if (burning) {
      flames.forEach((flame, i) => {
        const base = [CITY_LOOK.flame.head, CITY_LOOK.flame.back][i].scale * artInv();
        flame.setVisible(true).setAlpha(0.95).setScale(base * 0.3);
        scene.tweens.add({ targets: flame, scaleX: base, scaleY: base, duration: 180, ease: 'Back.Out' });
        scene.tweens.add({ targets: flame, scaleY: { from: base * 0.82, to: base * 1.18 }, alpha: { from: 0.8, to: 1 }, duration: 130 + i * 20, yoyo: true, repeat: -1, delay: 180 + i * 60 });
      });
      fx.fire(holder.x, holder.y - 50 * scale, 5);
      this.burnTimer = scene.time.addEvent({ delay: CITY_LOOK.burnWinceMs, loop: true, callback: () => (this.pulse(this.hurt, 200), fx.embers(holder.x, holder.y - 70 * scale, 3)) });
    } else {
      scene.tweens.add({ targets: flames, scaleX: 0, scaleY: 0, alpha: 0, duration: 220, onComplete: () => flames.forEach((flame) => flame.setVisible(false)) });
      fx.smoke(holder.x, holder.y - 60 * scale, 3);
    }
    if (!this.flashTimer) this.applyRestingTint();
  }

  private setChilled(chilled: boolean): void {
    if (chilled === this.chilled) return;
    this.chilled = chilled;
    const { scene, fx, frost, holder, scale } = this;
    scene.tweens.killTweensOf(frost);
    this.chillTimer?.remove();
    if (chilled) {
      frost.forEach((crystal, i) => {
        const base = [CITY_LOOK.frost.head, CITY_LOOK.frost.back][i].scale * artInv();
        crystal.setVisible(true).setAlpha(1).setScale(base * 0.2);
        scene.tweens.add({ targets: crystal, scaleX: base, scaleY: base, duration: 260, delay: i * 70, ease: 'Back.Out' });
      });
      fx.frost(holder.x, holder.y - 50 * scale, 4);
      this.chillTimer = scene.time.addEvent({ delay: CITY_LOOK.shiverMs, loop: true, callback: () => (this.pulse(this.shiver, 340), fx.flake(holder.x, holder.y - 80 * scale)) });
    } else {
      scene.tweens.add({ targets: frost, scaleX: 0, scaleY: 0, alpha: 0, duration: 260, onComplete: () => frost.forEach((crystal) => crystal.setVisible(false)) });
      fx.mist(holder.x, holder.y - 50 * scale, 2);
    }
    if (!this.flashTimer) this.applyRestingTint();
  }

  /** Lo que se tine y destella: el bicho y su objeto. */
  private parts(): Phaser.GameObjects.Image[] {
    return [this.body, this.head, this.gear, ...(this.tool ? [this.tool] : []), ...this.legs.map((l) => l.image)];
  }

  private applyRestingTint(): void {
    const far = new Set(this.legs.filter((l) => l.mount.far).map((l) => l.image));
    for (const part of this.parts()) {
      if (this.chilled) part.setTintMode(Phaser.TintModes.MULTIPLY).setTint(CITY_LOOK.chillTint);
      else if (this.burning) part.setTintMode(Phaser.TintModes.ADD).setTint(CITY_LOOK.burnTint);
      else if (far.has(part)) part.setTintMode(Phaser.TintModes.MULTIPLY).setTint(CITY_LOOK.farTint);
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

  private emerge(): void {
    this.rise.v = 0;
    this.scene.tweens.add({ targets: this.rise, v: 1, duration: 560, ease: 'Back.Out' });
    this.fx.dirt(this.shadow.x, this.shadow.y, 12);
    this.fx.glow(this.shadow.x, this.shadow.y, this.cellWidth * 1.2, 0x39ff88, this.holder.depth - 0.4, 420);
  }

  private stopReactions(): void {
    for (const timer of [this.flashTimer, this.burnTimer, this.chillTimer]) timer?.remove();
    this.flashTimer = undefined;
    this.scene.tweens.killTweensOf([this.rise, this.lunge, this.hurt, this.kick, this.bump, this.shiver, this.shove, this.recoil]);
  }

  private fadeShadow(durationMs: number): void {
    this.scene.tweens.add({ targets: this.shadow, alpha: 0, duration: durationMs, onComplete: () => this.shadow.destroy() });
  }

  private setMood(mood: CityMood): void {
    if (mood === this.mood) return;
    this.mood = mood;
    this.head.setTexture(CITY_TEX.head(this.design.id, mood));
  }
}
