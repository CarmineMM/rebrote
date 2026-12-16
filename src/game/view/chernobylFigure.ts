/**
 * El cuerpo de Chernobyl en pantalla (T-080): monta sus piezas (`chernobylArt.ts`) en un contenedor y las pone en postura.
 * `ChernobylFigure` lleva los pies en su origen y, en cada fotograma (`pose`), el andar pesado, inclinarse al fundir, el calor
 * que le late en la barriga y el crisol. La usan su vista en la pelea (`ChernobylView`) y la de cuando se prepara (`ChernobylOmen`).
 */
import * as Phaser from 'phaser';
import type { Point } from './bugArt';
import { CHERNOBYL_SIZE, CHERNOBYL_RIGS, hasLegs, type ChernobylDesign, type ChernobylMood, type ChernobylRig } from './chernobylArt';
import { CHERNOBYL_TEX } from './chernobylTextures';
import type { Effects } from './effects';
import { SLAG_SIZE } from './slagArt';
import { artInv } from './textures';

interface Leg {
  readonly image: Phaser.GameObjects.Image;
  readonly mount: ChernobylRig['legs'][number];
}

/** Tinte de las patas del lado de atras: mas oscuras, para que se lea el volumen. */
const FAR_TINT = 0x8f8a96;

/** Lo que se mueve al andar y al fundir, en pixeles de diseno y grados. */
const GAIT = { bob: 5, lean: 7, headLean: 10, ooze: 0.05, heat: { base: 0.26, beat: 0.12, hot: 0.28, melt: 0.16 } } as const;

export class ChernobylFigure {
  readonly holder: Phaser.GameObjects.Container;
  readonly rig: ChernobylRig;
  private readonly body: Phaser.GameObjects.Image;
  private readonly head: Phaser.GameObjects.Image;
  private readonly legs: Leg[];
  private readonly heats: Phaser.GameObjects.Image[];
  private mood: ChernobylMood = 'idle';

  constructor(
    private readonly scene: Phaser.Scene,
    fx: Effects,
    readonly design: ChernobylDesign,
    x: number,
    y: number,
  ) {
    this.rig = CHERNOBYL_RIGS[design];
    const inv = artInv();
    const { body, head, leg } = CHERNOBYL_SIZE;
    const origin = (image: Phaser.GameObjects.Image, size: { width: number; height: number }, ox: number, oy: number) =>
      image.setOrigin(ox / size.width, oy / size.height).setScale(inv);
    this.body = origin(scene.add.image(this.rig.body.x, this.rig.body.y, CHERNOBYL_TEX.body(design)), body, body.cx, body.cy);
    this.head = origin(scene.add.image(this.rig.head.x, this.rig.head.y, CHERNOBYL_TEX.head(design, 'idle')), head, head.cx, head.cy);
    this.legs = hasLegs(design)
      ? this.rig.legs.map((mount) => ({ mount, image: origin(scene.add.image(mount.x, mount.y, CHERNOBYL_TEX.leg(design)), leg, leg.hipX, leg.hipY) }))
      : [];
    for (const l of this.legs) if (l.mount.far) l.image.setTint(FAR_TINT);
    // El calor que le late encima: solo con los brillos del nivel grafico (ADR-0006).
    this.heats = fx.quality.glows
      ? this.rig.heat.map((spot) =>
          scene.add
            .image(spot.x, spot.y, CHERNOBYL_TEX.heat)
            .setScale(((spot.r * 2) / SLAG_SIZE.heat) * inv)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setAlpha(GAIT.heat.base),
        )
      : [];
    // De atras adelante: patas del otro lado, cuerpo, patas de este lado, cabeza y el calor encima.
    this.holder = scene.add.container(x, y, [
      ...this.legs.filter((l) => l.mount.far).map((l) => l.image),
      this.body,
      ...this.legs.filter((l) => !l.mount.far).map((l) => l.image),
      this.head,
      ...this.heats,
    ]);
  }

  /**
   * Postura del fotograma. `phase`, el paso (en radianes: una pisada cada media vuelta); `walk`, cuanto anda (0 parado);
   * `lean`, cuanto se inclina hacia lo que funde (en negativo, se echa atras); `hurt`, el golpe; `hot`, lo enfurecido que esta (0
   * a 1; 2, al rojo vivo, T-085: el calor le late mas fuerte y mas deprisa).
   */
  pose(phase: number, walk: number, lean: number, hurt: number, hot: number): void {
    const rig = this.rig;
    const now = this.scene.time.now;
    const inv = artInv();
    const lift = Math.abs(Math.sin(phase)) * walk * (1 - rig.ooze);
    const sway = Math.sin(phase) * walk;
    const ooze = Math.sin(phase * 2) * walk * rig.ooze * GAIT.ooze;
    this.body
      .setPosition(rig.body.x - lean * 4, rig.body.y - lift * GAIT.bob)
      .setAngle(sway * 1.2 * (1 - rig.ooze) - lean * 1.5)
      .setScale(inv * (1 + ooze + hurt * 0.03), inv * (1 - ooze - hurt * 0.03));
    for (const l of this.legs) {
      const swing = Math.sin(phase + l.mount.phase * Math.PI * 2) * rig.legSwing * walk;
      l.image.setPosition(l.mount.x, l.mount.y - lift * GAIT.bob * 0.5).setAngle(swing);
    }
    this.head
      .setPosition(rig.head.x - lean * GAIT.headLean + ooze * 60, rig.head.y - lift * GAIT.bob * 1.2 + lean * 3 + hurt * 4)
      .setAngle(sway * 2.5 - lean * GAIT.lean + hurt * 7);
    const { base, beat, hot: boost, melt } = GAIT.heat;
    this.heats.forEach((heat, i) => {
      const spot = rig.heat[i];
      const pulse = Math.sin(now / (hot > 1 ? 85 : hot > 0 ? 140 : 260) + i * 1.7);
      heat
        .setPosition(spot.x - (i === 0 ? lean * 4 : 0), spot.y - lift * GAIT.bob)
        .setAlpha(Phaser.Math.Clamp(base + beat * pulse + boost * hot + melt * lean, 0, 1));
    });
  }

  setFace(mood: ChernobylMood): void {
    if (mood === this.mood) return;
    this.mood = mood;
    this.head.setTexture(CHERNOBYL_TEX.head(this.design, mood));
  }

  /** Punto de pantalla de un punto de su dibujo (pixeles de diseno, respecto a los pies). */
  point(p: Point): { x: number; y: number } {
    return { x: this.holder.x + p.x * this.holder.scaleX, y: this.holder.y + p.y * this.holder.scaleY };
  }

  /** Las piezas que se tinen (el destello del golpe, el quemado y el frenado): no el calor. */
  parts(): Phaser.GameObjects.Image[] {
    return [this.body, this.head, ...this.legs.map((l) => l.image)];
  }

  /** Tine las piezas (o les quita el tinte, con null); las patas de atras vuelven a su tono oscuro. */
  tint(color: number | null, mode: Phaser.TintModes = Phaser.TintModes.MULTIPLY): void {
    for (const part of this.parts()) {
      if (color === null) part.clearTint();
      else part.setTintMode(mode).setTint(color);
    }
    if (color === null) for (const l of this.legs) if (l.mount.far) l.image.setTint(FAR_TINT);
  }

  /** Apaga el calor (al caer): se enfria. */
  coolDown(durationMs: number): void {
    if (this.heats.length) this.scene.tweens.add({ targets: this.heats, alpha: 0, duration: durationMs });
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
}
