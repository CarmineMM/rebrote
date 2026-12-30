/**
 * Vista de las tropas que vuelan (T-117): Dropper y las otras dos propuestas. `FlyerView`, que cumple `EnemyView`, la pinta en alto
 * sobre su carril con su sombra en el suelo, bate las alas, mece lo que cuelga y suelta una carga cada vez.
 *
 * Se distingue de la que salta en que nunca baja: entra por arriba, siempre a la misma altura, y se va por arriba (`escape`). Las
 * cargas que le quedan salen del estado (`Enemy.load`); la que cae la pinta `PayloadView`. Con "reducir movimiento" no aletea ni
 * se balancea. El hielo y el fuego no le llegan, asi que no tiene ni escarcha ni llamas. No decide nada (ADR-0008).
 */
import * as Phaser from 'phaser';
import type { Enemy } from '../../core/combat';
import { reducedMotion } from '../../reducedMotion';
import type { CityMood, PieceSize } from '../cityTroops/design';
import type { Effects } from '../effects';
import type { EnemyView } from '../enemyView';
import { DEPTH, entityDepth, perspective } from '../layout';
import { TEX, artInv, medalTexture } from '../textures';
import { WormAura } from '../wormAura';
import { auraTier } from '../wormAuraArt';
import type { FlyerDesign, FlyerWing } from './design';
import { FLYER_TEX } from './textures';

export const FLYER_LOOK = {
  unitsPerCell: 160,
  /** Por donde va su sombra en el carril, como los pies de las demas. */
  footY: 0.6,
  /** Lo alto que va el centro del cuerpo sobre el suelo, en casillas: la carga pasa por encima de las plantas. */
  altitude: 1.42,
  growthPerLevel: 0.036,
  medalScale: 0.86,
  farTint: 0xa9b4c4,
  /** Lo que tarda en subir y bajar una vez y en mecerse la carga, en ms, y lo que se inclina hacia delante, en grados. */
  bobMs: 1150,
  swayMs: 1500,
  tilt: -5,
  /** Entra desde arriba a la derecha: casillas de mas y de alto. */
  enter: { cells: 0.9, rise: 2.2, ms: 850 },
  /** Se va hacia arriba: casillas que avanza y que sube. */
  leave: { cells: 1.7, rise: 4.6, ms: 1050, tilt: 20 },
  /** Al soltar una carga pesa menos: el tiron hacia arriba, en unidades del dibujo. */
  jolt: { up: 15, ms: 420 },
  shadow: { width: 0.72, height: 0.19, alpha: 0.9 },
  streak: { x: 74, y: 4, scale: 1.2 },
} as const;

interface Pulse {
  v: number;
}

export class FlyerView implements EnemyView {
  private readonly holder: Phaser.GameObjects.Container;
  private readonly cargo: Phaser.GameObjects.Container;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly body: Phaser.GameObjects.Image;
  private readonly head: Phaser.GameObjects.Image;
  private readonly grip: Phaser.GameObjects.Image;
  private readonly rig: Phaser.GameObjects.Image;
  private readonly loads: Phaser.GameObjects.Image[];
  private readonly wings: Array<{ image: Phaser.GameObjects.Image; mount: FlyerWing }>;
  private readonly medal: Phaser.GameObjects.Image | null = null;
  private readonly streak: Phaser.GameObjects.Image;
  private readonly hasted: boolean;
  private readonly aura: WormAura | null = null;
  private readonly still = reducedMotion();
  private readonly size: number;
  private readonly offset = Math.random() * Math.PI * 2;
  private readonly entering: Pulse = { v: 0 };
  private readonly jolt: Pulse = { v: 0 };
  private readonly hurt: Pulse = { v: 0 };
  private flashTimer?: Phaser.Time.TimerEvent;
  private mood: CityMood = 'idle';
  private load: number;
  private cellWidth: number;
  private scale: number;
  private gone = false;
  private lastSync: number;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    enemy: Enemy,
    emerge: boolean,
    emergeDelayMs: number,
    readonly design: FlyerDesign,
  ) {
    const { id, cargo } = design;
    this.size = design.size * (1 + (enemy.level - 1) * FLYER_LOOK.growthPerLevel);
    const foot = { x: enemy.x, y: enemy.lane + FLYER_LOOK.footY };
    const ground = perspective.toScreen(foot);
    this.cellWidth = perspective.cellWidthAt(foot);
    this.scale = (this.cellWidth / FLYER_LOOK.unitsPerCell) * this.size;
    this.load = enemy.load ?? cargo.spots.length;
    this.lastSync = scene.time.now;
    const inv = artInv();
    const place = (key: string, size: PieceSize, x: number, y: number) =>
      scene.add
        .image(x, y, key)
        .setOrigin(size.cx / size.width, size.cy / size.height)
        .setScale(inv);

    this.shadow = scene.add.image(ground.x, ground.y, TEX.shadow).setDepth(DEPTH.groundFx + 1);
    this.body = place(FLYER_TEX.body(id), design.body, design.body.at.x, design.body.at.y);
    this.head = place(FLYER_TEX.head(id, 'idle'), design.head, design.head.at.x, design.head.at.y);
    this.grip = place(FLYER_TEX.grip(id), design.grip, design.grip.at.x, design.grip.at.y);
    this.wings = design.wings.map((mount) => {
      const image = place(FLYER_TEX.wing(id), design.wing, mount.x, mount.y);
      if (mount.far) image.setTint(FLYER_LOOK.farTint);
      return { image, mount };
    });
    this.rig = place(FLYER_TEX.rig(id), cargo.rig, cargo.rig.at.x, cargo.rig.at.y);
    this.loads = cargo.spots.map((spot) => place(FLYER_TEX.load(id), cargo.load, spot.x, spot.y).setAngle(spot.angle ?? 0));
    // La primera que cae es la ultima de la lista: va detras de las demas.
    const hung = [...this.loads].reverse();
    this.cargo = scene.add.container(cargo.at.x, cargo.at.y, cargo.rig.front ? [...hung, this.rig] : [this.rig, ...hung]);
    if (enemy.level > 1) this.medal = scene.add.image(0, 0, medalTexture(enemy.level)).setScale(FLYER_LOOK.medalScale * inv);
    this.hasted = enemy.haste > 1;
    const { streak } = FLYER_LOOK;
    this.streak = scene.add
      .image(streak.x, streak.y, TEX.hasteStreak)
      .setOrigin(0, 0.5)
      .setScale(streak.scale * inv)
      .setVisible(this.hasted);
    const wingsOf = (far: boolean) => this.wings.filter((wing) => (wing.mount.far ?? false) === far).map((wing) => wing.image);
    this.holder = scene.add.container(ground.x, ground.y, [
      this.streak,
      ...wingsOf(true),
      this.cargo,
      this.body,
      this.grip,
      this.head,
      ...wingsOf(false),
      ...(this.medal ? [this.medal] : []),
    ]);

    const tier = auraTier(enemy.kind, enemy.level);
    // El aura la rodea en el aire, no en el suelo.
    const around = {
      ground: () => ({ x: this.holder.x, y: this.holder.y + 78 * this.scale, cellWidth: this.cellWidth }),
      depth: () => this.holder.depth,
    };
    if (tier > 0 && fx.quality.auras > 0) this.aura = new WormAura(scene, fx, tier, around, emerge ? emergeDelayMs : 0);
    if (emerge) {
      this.entering.v = 1;
      scene.tweens.add({ targets: this.entering, v: 0, delay: emergeDelayMs, duration: FLYER_LOOK.enter.ms, ease: 'Sine.Out' });
    }
    this.sync(enemy);
  }

  rush(on: boolean): void {
    this.streak.setVisible(this.hasted || on);
  }

  sync(enemy: Enemy, stride = 0): void {
    if (this.gone) return;
    const now = this.scene.time.now;
    const deltaMs = Math.min(100, Math.max(0, now - this.lastSync));
    this.lastSync = now;
    const { enter, altitude, jolt } = FLYER_LOOK;
    const { v: entering } = this.entering;
    const foot = { x: enemy.x + entering * enter.cells, y: enemy.lane + FLYER_LOOK.footY };
    const ground = perspective.toScreen(foot);
    this.cellWidth = perspective.cellWidthAt(foot);
    this.scale = (this.cellWidth / FLYER_LOOK.unitsPerCell) * this.size;
    this.setLoad(enemy.load ?? this.load);

    const { v: hurt } = this.hurt;
    const bob = this.still ? 0 : Math.sin((now / FLYER_LOOK.bobMs) * Math.PI * 2 + this.offset + stride) * this.design.bob;
    const up = (altitude + entering * enter.rise) * this.cellWidth + (bob + this.jolt.v * jolt.up) * this.scale;
    this.holder
      .setPosition(ground.x + hurt * 9 * this.scale, ground.y - up)
      .setScale(this.scale * (1 + hurt * 0.08), this.scale * (1 - hurt * 0.1))
      .setAngle(this.still ? 0 : FLYER_LOOK.tilt + this.jolt.v * 9)
      .setDepth(entityDepth(ground.y) + 60);
    this.placeShadow(ground.x, ground.y, 1 - entering * 0.7);
    this.flap(now);
    if (this.streak.visible) this.streak.setAlpha(0.65 + 0.35 * Math.sin(now / 60));
    this.setMood(hurt > 0.3 ? 'hurt' : this.jolt.v > 0.25 ? 'attack' : 'idle');
    this.aura?.sync(deltaMs);
  }

  /** Alas, carga que se mece y medallita: lo que se mueve tambien mientras se va. */
  private flap(now: number): void {
    const { design, still } = this;
    const { hz, squash } = design.flap;
    const inv = artInv();
    for (const { image, mount } of this.wings) {
      const beat = still ? 0 : Math.sin((now / 1000) * hz * Math.PI * 2 + mount.phase * Math.PI * 2 + this.offset);
      const scale = (mount.scale ?? 1) * inv;
      image.setAngle(mount.angle + beat * mount.swing).setScale(scale, scale * (1 - squash * (0.5 - 0.5 * beat)));
    }
    const sway = still ? 0 : Math.sin((now / FLYER_LOOK.swayMs) * Math.PI * 2 + this.offset) * design.cargo.swing;
    // Cuelga: lo que se inclina el cuerpo, la carga lo deshace; al soltar una, da un bandazo.
    this.cargo.setAngle(sway - this.holder.angle * 0.8 + (still ? 0 : Math.sin(this.jolt.v * Math.PI * 3) * 10 * this.jolt.v));
    this.head.setAngle(still ? 0 : -this.holder.angle * 0.5 + Math.sin(now / 520 + this.offset) * 2);
    this.medal?.setPosition(this.head.x + design.medal.x, this.head.y + design.medal.y).setAngle(this.head.angle * 0.6);
  }

  private placeShadow(x: number, y: number, strength: number): void {
    const { shadow } = FLYER_LOOK;
    this.shadow
      .setPosition(x, y)
      .setDisplaySize(this.cellWidth * shadow.width * this.size * (0.7 + 0.3 * strength), this.cellWidth * shadow.height * this.size * (0.7 + 0.3 * strength))
      .setAlpha(shadow.alpha * strength);
  }

  private setLoad(load: number): void {
    this.load = load;
    this.loads.forEach((image, i) => image.setVisible(i < load));
  }

  private setMood(mood: CityMood): void {
    if (mood === this.mood) return;
    this.mood = mood;
    this.head.setTexture(FLYER_TEX.head(this.design.id, mood));
  }

  /** Donde encaja el chorro de la antiaerea (T-118): en el cuerpo, no en su sombra. */
  reach(): { x: number; y: number } {
    return { x: this.holder.x, y: this.holder.y };
  }

  /** Donde esta, en pantalla, la carga que va a caer ahora. */
  muzzle(): { x: number; y: number } {
    const spot = this.design.cargo.spots[Math.max(0, this.load - 1)];
    const angle = Phaser.Math.DegToRad(this.cargo.angle);
    const { at } = this.design.cargo;
    const x = at.x + spot.x * Math.cos(angle) - spot.y * Math.sin(angle);
    const y = at.y + spot.x * Math.sin(angle) + spot.y * Math.cos(angle);
    const tilt = Phaser.Math.DegToRad(this.holder.angle);
    return {
      x: this.holder.x + (x * Math.cos(tilt) - y * Math.sin(tilt)) * this.holder.scaleX,
      y: this.holder.y + (x * Math.sin(tilt) + y * Math.cos(tilt)) * this.holder.scaleY,
    };
  }

  /** Suelta una carga: pesa menos y da un tiron hacia arriba. La carga que cae es de `PayloadView`. */
  spat(): void {
    this.setLoad(Math.max(0, this.load - 1));
    this.pulse(this.jolt, FLYER_LOOK.jolt.ms);
  }

  chomp(): void {}

  inhale(): void {}

  sang(): void {}

  hit(): void {
    this.pulse(this.hurt, 260);
    this.flash();
  }

  blasted(): void {
    this.hit();
  }

  /** El hielo no llega tan arriba. */
  frosted(): void {}

  shoved(): void {}

  /** Derribada: deja de volar, cae dando vueltas y se le desparrama lo que llevaba. */
  die(): void {
    this.stop();
    this.setMood('hurt');
    this.medal?.setVisible(false);
    this.streak.setVisible(false);
    const { scene, fx, holder, shadow, cellWidth, scale } = this;
    const floor = shadow.y - 26 * scale;
    this.loads.slice(0, this.load).forEach((image, i) => this.scatter(image, i));
    this.rig.setVisible(false);
    for (const { image } of this.wings) scene.tweens.add({ targets: image, scaleY: image.scaleY * 0.55, duration: 200 });
    fx.bits(holder.x, holder.y, 6);
    scene.tweens.add({ targets: holder, angle: holder.angle - 200, duration: 520, ease: 'Sine.In' });
    scene.tweens.add({
      targets: holder,
      y: floor,
      duration: 560,
      ease: 'Quad.In',
      onComplete: () => {
        fx.dirt(holder.x, shadow.y, 12);
        fx.groundRing(holder.x, shadow.y, cellWidth * 0.9, cellWidth * 0.3, 0xffffff, DEPTH.groundFx + 1, 300, 0.6);
        scene.tweens.add({ targets: holder, scaleY: holder.scaleY * 0.7, duration: 90, yoyo: true, ease: 'Quad.Out' });
        scene.time.delayedCall(360, () => {
          fx.bits(holder.x, floor, 12);
          fx.glow(holder.x, floor, cellWidth, 0x39ff88, holder.depth + 0.5, 320);
          scene.tweens.add({ targets: holder, scaleX: 0, scaleY: 0, alpha: 0, duration: 260, ease: 'Back.In', onComplete: () => holder.destroy() });
          scene.tweens.add({ targets: shadow, alpha: 0, duration: 260, onComplete: () => shadow.destroy() });
        });
      },
    });
  }

  /** Una carga que se suelta al caer ella: sale a la escena con su tamano, da un bote y se va. No da a nada. */
  private scatter(image: Phaser.GameObjects.Image, order: number): void {
    const { scene, holder, cargo, cellWidth } = this;
    const at = { x: holder.x + (cargo.x + image.x) * holder.scaleX, y: holder.y + (cargo.y + image.y) * holder.scaleY };
    cargo.remove(image);
    image.setPosition(at.x, at.y).setScale(image.scaleX * holder.scaleX, image.scaleY * holder.scaleY).setDepth(holder.depth + 0.5);
    const side = order % 2 ? 1 : -1;
    scene.tweens.add({ targets: image, x: at.x + side * cellWidth * (0.3 + order * 0.12), angle: side * 260, duration: 700, ease: 'Sine.Out' });
    scene.tweens.add({ targets: image, y: this.shadow.y - 8, duration: 620, ease: 'Bounce.Out' });
    scene.tweens.add({ targets: image, alpha: 0, delay: 760, duration: 260, onComplete: () => image.destroy() });
  }

  /** Se va por arriba: ya no le queda nada que soltar, o llego al final. */
  escape(): void {
    this.stop();
    const { scene, holder, shadow, cellWidth } = this;
    const { cells, rise, ms, tilt } = FLYER_LOOK.leave;
    scene.tweens.add({ targets: this.jolt, v: 0, duration: 300 });
    scene.tweens.add({ targets: holder, x: holder.x - cells * cellWidth, duration: ms, ease: 'Sine.In', onUpdate: () => this.flap(scene.time.now) });
    if (!this.still) scene.tweens.add({ targets: holder, angle: tilt, duration: ms * 0.5, ease: 'Sine.Out' });
    scene.tweens.add({ targets: holder, y: holder.y - rise * cellWidth, duration: ms, ease: 'Quad.In' });
    scene.tweens.add({ targets: holder, alpha: 0, delay: ms * 0.75, duration: ms * 0.25, onComplete: () => holder.destroy() });
    scene.tweens.add({ targets: shadow, x: shadow.x - cells * cellWidth, scaleX: shadow.scaleX * 0.4, scaleY: shadow.scaleY * 0.4, alpha: 0, duration: ms * 0.8, ease: 'Sine.In', onComplete: () => shadow.destroy() });
  }

  /** La partida se perdio: da saltitos en el aire. */
  cheer(): void {
    this.stop();
    this.setMood('attack');
    const { scene, holder } = this;
    scene.tweens.add({ targets: holder, y: holder.y - this.cellWidth * 0.2, duration: 340, yoyo: true, repeat: -1, ease: 'Sine.InOut', delay: Math.random() * 300, onUpdate: () => this.flap(scene.time.now) });
  }

  /** La quita sin animar: la galeria, al volver a empezar. */
  destroy(): void {
    this.stop();
    this.aura?.destroy();
    this.holder.destroy();
    this.shadow.destroy();
  }

  ground(): { x: number; y: number; cellWidth: number } {
    return { x: this.shadow.x, y: this.shadow.y, cellWidth: this.cellWidth };
  }

  /** Se toca a ella, en el aire: su sombra esta entre las plantas. */
  contains(x: number, y: number): boolean {
    const { holder } = this;
    if (!holder.active || holder.scaleX === 0 || holder.scaleY === 0) return false;
    const [lx, ly] = [(x - holder.x) / holder.scaleX, (y - holder.y) / holder.scaleY];
    const box = this.design.hitBox;
    return lx >= box.left && lx <= box.right && ly >= box.top && ly <= box.bottom;
  }

  private stop(): void {
    this.gone = true;
    this.flashTimer?.remove();
    this.restoreTint();
    this.aura?.fadeOut(400);
    this.scene.tweens.killTweensOf([this.entering, this.jolt, this.hurt]);
  }

  private pulse(value: Pulse, durationMs: number): void {
    this.scene.tweens.killTweensOf(value);
    value.v = 1;
    this.scene.tweens.add({ targets: value, v: 0, duration: durationMs, ease: 'Quad.Out' });
  }

  private parts(): Phaser.GameObjects.Image[] {
    return [this.body, this.head, this.grip, this.rig, ...this.loads, ...this.wings.map((wing) => wing.image)];
  }

  private flash(): void {
    this.flashTimer?.remove();
    for (const part of this.parts()) part.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.flashTimer = this.scene.time.delayedCall(70, () => this.restoreTint());
  }

  private restoreTint(): void {
    for (const part of this.parts()) part.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    for (const { image, mount } of this.wings) if (mount.far) image.setTint(FLYER_LOOK.farTint);
  }
}
