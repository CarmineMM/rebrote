/**
 * El cuerpo de Sasser en pantalla (T-101): monta sus piezas y las pone en postura en cada fotograma. `SasserFigure` las lleva (`sasserArt.ts`)
 * en un contenedor con los pies en su origen; con `pose` anda como una oruga, se yergue para contar, muerde y, aturdido, se tambalea con las
 * luces colgando y estrellas alrededor. `setLights` enciende y apaga las ocho luces. La usan su vista en la pelea (`SasserView`) y la de cuando
 * se asoma en las rondas con reinicios (`SasserOmen`).
 */
import * as Phaser from 'phaser';
import type { Point } from './bugArt';
import type { Effects } from './effects';
import { REBOOT_INK } from './rebootArt';
import { RING_RADIUS, SASSER_LIGHTS, SASSER_SIZE, type SasserDesign, type SasserMood } from './sasserArt';
import { SASSER_RIGS, headSpot, lightSpots, spineAt, type SasserRig } from './sasserRig';
import { SASSER_TEX } from './sasserTextures';
import { TEX, artInv } from './textures';

/** Lo que se mueve al andar, al respirar, al morder y aturdido, en pixeles de diseno y grados. */
const GAIT = {
  /** Cada anillo sube un poco despues que el de delante: la ola le recorre el cuerpo. */
  wave: { lift: 9, lag: 0.72, squeeze: 7 },
  breathe: { by: 2.4, ms: 640, rageMs: 300 },
  bite: { x: 26, y: 22, angle: 12 },
  sway: { angle: 7, ms: 300 },
  /** Las luces: el brillo de cada una y lo que crecen al encenderse o apagarse. Aturdido, cuelgan `droop` grados. */
  light: { glow: 104, alpha: 0.52, pop: 0.4, popMs: 260, droop: 118 },
  star: { count: 3, rx: 58, ry: 17, lift: 88, ms: 420 },
} as const;

const LIGHTS = Array.from({ length: SASSER_LIGHTS });
const AMBER = Phaser.Display.Color.HexStringToColor(REBOOT_INK.edge).color;

export interface SasserPose {
  /** Lo erguido que esta: 0 andando, 1 contando. Se pasa un poco de 1 al levantarse de golpe. */
  readonly up: number;
  /** El paso, en radianes, y cuanto anda (0 parado). */
  readonly phase: number;
  readonly walk: number;
  readonly hurt: number;
  readonly bite: number;
  /** Aturdido, de 0 a 1. */
  readonly dizzy: number;
  readonly rage: number;
}

interface Pulse {
  v: number;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export class SasserFigure {
  readonly holder: Phaser.GameObjects.Container;
  readonly rig: SasserRig;
  private readonly rings: Phaser.GameObjects.Image[];
  private readonly head: Phaser.GameObjects.Image;
  private readonly lights: Phaser.GameObjects.Image[];
  private readonly glows: Phaser.GameObjects.Image[];
  private readonly stars: Phaser.GameObjects.Image[];
  private readonly pack: Phaser.GameObjects.Image | null = null;
  private readonly plug: Phaser.GameObjects.Image | null = null;
  private readonly pops: Pulse[] = LIGHTS.map(() => ({ v: 0 }));
  private mood: SasserMood = 'idle';
  private lit = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    readonly design: SasserDesign,
    x: number,
    y: number,
    /** Con "reducir movimiento", ni respira, ni se tambalea, ni le saltan las luces. */
    private readonly still: boolean,
  ) {
    this.rig = SASSER_RIGS[design];
    const inv = artInv();
    const { ring, head, light, pack, plug } = SASSER_SIZE;
    const piece = (key: string, size: { width: number; height: number; cx: number; cy: number }) =>
      scene.add.image(0, 0, key).setOrigin(size.cx / size.width, size.cy / size.height).setScale(inv);
    this.rings = Array.from({ length: this.rig.rings }, () => piece(SASSER_TEX.ring(design), ring));
    this.head = piece(SASSER_TEX.head(design, 'idle'), head);
    this.lights = LIGHTS.map(() => piece(SASSER_TEX.light(design, false), light));
    this.glows = fx.quality.glows ? LIGHTS.map(() => scene.add.image(0, 0, TEX.glow).setTint(AMBER).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0)) : [];
    this.stars = Array.from({ length: GAIT.star.count }, () => scene.add.image(0, 0, SASSER_TEX.star).setScale(inv).setVisible(false));
    if (this.rig.pack) this.pack = piece(SASSER_TEX.pack, pack);
    if (this.rig.plug) this.plug = piece(SASSER_TEX.plug, plug);
    const { lights } = this.rig;
    const behind = lights.on === 'spine' && lights.behind;
    this.holder = scene.add.container(x, y, [
      ...(this.plug ? [this.plug] : []),
      ...(behind ? this.lights : []),
      ...(this.pack ? [this.pack, ...this.lights] : []),
      ...this.rings,
      ...(behind || this.pack ? [] : this.lights),
      ...this.glows,
      this.head,
      ...this.stars,
    ]);
  }

  /** Postura del fotograma. */
  pose(p: SasserPose): void {
    const { rig } = this;
    const now = this.scene.time.now;
    const inv = artInv();
    const breath = this.still ? 0 : Math.sin(now / mix(GAIT.breathe.ms, GAIT.breathe.rageMs, p.rage)) * GAIT.breathe.by;
    const sway = this.still ? 0 : Math.sin(now / GAIT.sway.ms) * p.dizzy;
    /** Lo que se aparta de su sitio el punto `t` del cuerpo: la ola del paso, el aliento y el tambaleo, que crece hacia el cuello. */
    const drift = (t: number): Point => {
      const step = Math.sin(p.phase - (1 - t) * this.rig.rings * GAIT.wave.lag) * p.walk;
      return { x: step * GAIT.wave.squeeze * t + sway * 16 * t + p.hurt * 7 * t, y: -Math.max(0, step) * GAIT.wave.lift - breath * t };
    };
    this.rings.forEach((image, i) => {
      const t = i / (this.rings.length - 1);
      const { x, y, r, angle } = spineAt(rig, t, p.up);
      const by = drift(t);
      image
        .setPosition(x + by.x, y + by.y)
        // El cable gira con su curva: cada tramo sigue al anterior. Los anillos redondos, no.
        .setAngle(this.plug ? angle : 0)
        .setScale((r / RING_RADIUS) * inv * (1 + p.hurt * 0.04), (r / RING_RADIUS) * inv * (1 - p.hurt * 0.04));
    });
    const neck = drift(1);
    const spot = headSpot(rig, p.up);
    this.head
      .setPosition(spot.x + neck.x - p.bite * GAIT.bite.x + p.hurt * 5, spot.y + neck.y * 1.2 + p.bite * GAIT.bite.y)
      .setAngle(sway * GAIT.sway.angle - p.bite * GAIT.bite.angle + p.hurt * 7 + (p.up - 0.5) * 4)
      .setScale(inv);
    if (this.plug) {
      const tail = spineAt(rig, 0, p.up);
      this.plug.setPosition(tail.x + 12, tail.y).setAngle(6);
    }
    let base = { x: 0, y: 0, angle: 0 };
    if (this.pack && rig.pack) {
      const seat = spineAt(rig, rig.pack.at, p.up);
      const by = drift(rig.pack.at);
      base = { x: seat.x + by.x, y: seat.y - seat.r * 0.72 + by.y, angle: mix(rig.pack.lean.crawl, rig.pack.lean.rear, p.up) + sway * 5 + Math.sin(p.phase) * p.walk * 2 };
      this.pack.setPosition(base.x, base.y).setAngle(base.angle);
    }
    this.poseLights(p, base, drift);
    this.poseStars(p.dizzy);
  }

  private poseLights(p: SasserPose, base: { x: number; y: number; angle: number }, drift: (t: number) => Point): void {
    const { rig } = this;
    const now = this.scene.time.now;
    const inv = artInv();
    const { light } = GAIT;
    const rad = Phaser.Math.DegToRad(base.angle);
    lightSpots(rig, p.up, this.lights.length).forEach((spot, i) => {
      const by = this.pack ? { x: 0, y: 0 } : drift(1 - i / this.lights.length);
      const x = base.x + spot.x * Math.cos(rad) - spot.y * Math.sin(rad) + by.x;
      const y = base.y + spot.x * Math.sin(rad) + spot.y * Math.cos(rad) + by.y;
      // Reventadas, cada una cuelga hacia su lado.
      const hang = rig.lights.on === 'spine' && rig.lights.out === 0 ? 0 : (spot.angle >= 0 ? 1 : -1) * light.droop * p.dizzy * (0.75 + (i % 3) * 0.12);
      const angle = base.angle + spot.angle + hang + (this.still ? 0 : Math.sin(now / 460 + i * 0.9) * 3);
      const size = rig.lightScale * (1 + this.pops[i].v * light.pop);
      this.lights[i].setPosition(x, y).setAngle(angle).setScale(size * inv);
      const glow = this.glows[i];
      if (!glow) return;
      const out = Phaser.Math.DegToRad(angle);
      const reach = SASSER_SIZE.light.cy * 0.55 * size;
      const on = i < this.lit;
      glow
        .setPosition(x + Math.sin(out) * reach, y - Math.cos(out) * reach)
        .setDisplaySize(light.glow * size, light.glow * size)
        .setAlpha(on ? light.alpha * (0.9 + 0.1 * Math.sin(now / 240 + i)) : 0);
    });
  }

  private poseStars(dizzy: number): void {
    const { star } = GAIT;
    const shown = dizzy > 0.05;
    this.stars.forEach((image, i) => {
      image.setVisible(shown);
      if (!shown) return;
      const a = (this.still ? 0 : this.scene.time.now / star.ms) + (i * Math.PI * 2) / star.count;
      image
        .setPosition(this.head.x + Math.cos(a) * star.rx, this.head.y - star.lift + Math.sin(a) * star.ry)
        .setScale(artInv() * dizzy * (0.85 + 0.15 * Math.sin(a)))
        .setAlpha(dizzy);
    });
  }

  /** Cuantas luces lucen. Se encienden todas a la vez y se apagan de la cola a la cabeza, con su humo. */
  setLights(count: number, animate: boolean): void {
    if (count === this.lit) return;
    const before = this.lit;
    this.lit = count;
    this.lights.forEach((image, i) => {
      const on = i < count;
      if (on === i < before) return;
      image.setTexture(SASSER_TEX.light(this.design, on));
      if (!animate) return;
      if (!this.still) this.pop(i);
      if (!on && this.fx.quality.extras) {
        const at = this.lightAt(i);
        this.fx.smoke(at.x, at.y, 1);
      }
    });
  }

  get lightsOn(): number {
    return this.lit;
  }

  /** Centro de la luz `i` en pantalla: de ahi salen sus chispas. */
  lightAt(i: number): { x: number; y: number } {
    const image = this.lights[i];
    const out = Phaser.Math.DegToRad(image.angle);
    const reach = SASSER_SIZE.light.cy * 0.55 * this.rig.lightScale;
    return this.point({ x: image.x + Math.sin(out) * reach, y: image.y - Math.cos(out) * reach });
  }

  setFace(mood: SasserMood): void {
    if (mood === this.mood) return;
    this.mood = mood;
    this.head.setTexture(SASSER_TEX.head(this.design, mood));
  }

  /** Punto de pantalla de un punto de su dibujo (pixeles de diseno, respecto a los pies). */
  point(p: Point): { x: number; y: number } {
    return { x: this.holder.x + p.x * this.holder.scaleX, y: this.holder.y + p.y * this.holder.scaleY };
  }

  /** Centro de su cabeza en pantalla. */
  face(): { x: number; y: number } {
    return this.point(this.head);
  }

  /** Donde va el pico de su bocadillo: encima de la cabeza y, erguido, tambien de sus luces, que son la cuenta y no se tapan. */
  bubbleAt(): { x: number; y: number } {
    const { bubble, lightScale } = this.rig;
    const lightTop = Math.min(...this.lights.map((light) => light.y)) - SASSER_SIZE.light.height * lightScale;
    return this.point({ x: this.head.x + bubble.x, y: Math.min(this.head.y + bubble.y, lightTop) });
  }

  tint(color: number | null, mode: Phaser.TintModes = Phaser.TintModes.MULTIPLY): void {
    for (const part of [...this.rings, this.head, ...(this.pack ? [this.pack] : []), ...(this.plug ? [this.plug] : [])]) {
      if (color === null) part.clearTint();
      else part.setTintMode(mode).setTint(color);
    }
  }

  /** Caja holgada de su dibujo para el doble clic de la ficha (T-010), en pantalla. */
  contains(x: number, y: number): boolean {
    const { holder } = this;
    if (!holder.active || holder.alpha === 0 || holder.scaleX === 0) return false;
    const lx = (x - holder.x) / holder.scaleX;
    const ly = (y - holder.y) / holder.scaleY;
    const box = this.rig.hitBox;
    return lx >= box.left && lx <= box.right && ly >= box.top && ly <= box.bottom;
  }

  private pop(i: number): void {
    this.scene.tweens.killTweensOf(this.pops[i]);
    this.pops[i].v = 1;
    this.scene.tweens.add({ targets: this.pops[i], v: 0, duration: GAIT.light.popMs, ease: 'Quad.Out' });
  }

  /** Al destruirlo con su contenedor, ningun tween se queda con sus luces. */
  dispose(): void {
    this.scene.tweens.killTweensOf(this.pops);
    this.holder.destroy();
  }
}
