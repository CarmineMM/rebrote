/**
 * El cuerpo de Code Red en pantalla (T-089): monta sus piezas (`codeRedArt.ts`) en un contenedor y las pone en postura.
 * `CodeRedFigure` lleva los pies en su origen y, en cada fotograma (`pose`), sube o se tumba con la marea, ondula al andar, muerde y,
 * dormido, ronca con su burbuja. La usan su vista en la pelea (`CodeRedView`) y la de cuando se asoma (`CodeRedOmen`).
 */
import * as Phaser from 'phaser';
import type { Point } from './bugArt';
import { CODE_RED_RIGS, CODE_RED_SIZE, hasBack, type CodeRedDesign, type CodeRedMood, type CodeRedRig, type TidePose } from './codeRedArt';
import { CODE_RED_TEX } from './codeRedTextures';
import type { Effects } from './effects';
import { artInv } from './textures';

/** Lo que se mueve en reposo, al andar, al morder y al dormir, en pixeles de diseno y grados. */
const GAIT = {
  /** La ola se mece: cuanto se estira, cuanto se inclina y cada cuanto (ms por radian); enfurecido, mas deprisa. */
  swell: { stretch: 0.035, lean: 1.6, ms: 620, rageMs: 260 },
  /** La espuma de delante va y viene. */
  lap: { x: 9, ms: 740 },
  bob: 5,
  /** Al morder: hacia delante y abajo. */
  bite: { x: 26, y: 20, angle: 12 },
  /** El ronquido: cada cuanto respira y la escala de la burbuja. */
  snore: { ms: 520, from: 0.25, to: 1 },
  beam: { ms: 780, alpha: 0.8 },
} as const;

export interface CodeRedPose {
  /** La marea, de 0 (baja, tumbado) a 1 (alta, de pie). Se pasa un poco de 1 al subir de golpe. */
  readonly tide: number;
  /** El paso, en radianes, y cuanto anda (0 parado). */
  readonly phase: number;
  readonly walk: number;
  readonly hurt: number;
  /** El mordisco, de 0 a 1. */
  readonly bite: number;
  /** Lo que grita al sacar una oleada, de 0 a 1: se estira hacia arriba. */
  readonly call: number;
  /** Lo agitado que esta: enfurecido, 1. */
  readonly rage: number;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export class CodeRedFigure {
  readonly holder: Phaser.GameObjects.Container;
  readonly rig: CodeRedRig;
  private readonly back: Phaser.GameObjects.Image | null = null;
  private readonly body: Phaser.GameObjects.Image;
  private readonly head: Phaser.GameObjects.Image;
  private readonly front: Phaser.GameObjects.Image;
  private readonly snore: Phaser.GameObjects.Image;
  private readonly beam: Phaser.GameObjects.Image | null = null;
  private mood: CodeRedMood = 'idle';

  constructor(
    private readonly scene: Phaser.Scene,
    fx: Effects,
    readonly design: CodeRedDesign,
    x: number,
    y: number,
  ) {
    this.rig = CODE_RED_RIGS[design];
    const inv = artInv();
    const { back, body, head, front, beam } = CODE_RED_SIZE;
    const piece = (key: string, size: { width: number; height: number; cx: number; cy: number }) =>
      scene.add.image(0, 0, key).setOrigin(size.cx / size.width, size.cy / size.height).setScale(inv);
    if (hasBack(design)) this.back = piece(CODE_RED_TEX.back(design), back);
    this.body = piece(CODE_RED_TEX.body(design), body);
    this.head = piece(CODE_RED_TEX.head(design, 'idle'), head);
    this.front = piece(CODE_RED_TEX.front, front);
    this.snore = scene.add.image(0, 0, CODE_RED_TEX.snore).setScale(inv).setVisible(false);
    if (this.rig.beam) this.beam = piece(CODE_RED_TEX.beam, beam).setBlendMode(fx.quality.glows ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL);
    const middle = this.rig.headBehind ? [this.head, this.body] : [this.body, this.head];
    this.holder = scene.add.container(x, y, [...(this.back ? [this.back] : []), ...(this.beam ? [this.beam] : []), ...middle, this.front, this.snore]);
  }

  /** Postura del fotograma. */
  pose(p: CodeRedPose): void {
    const { rig } = this;
    const now = this.scene.time.now;
    const swellMs = mix(GAIT.swell.ms, GAIT.swell.rageMs, p.rage);
    const swell = Math.sin(now / swellMs) * Phaser.Math.Clamp(p.tide, 0, 1);
    const step = Math.sin(p.phase) * p.walk;
    const lift = Math.abs(step) * GAIT.bob;
    if (this.back && rig.back) {
      this.place(this.back, rig.back, p.tide, { angle: swell * GAIT.swell.lean, stretch: swell * GAIT.swell.stretch + p.call * 0.08 });
    }
    this.place(this.body, rig.body, p.tide, { x: step * 3, y: -lift, stretch: swell * 0.02 + p.call * 0.06 - p.hurt * 0.04 });
    this.place(this.head, rig.head, p.tide, {
      x: step * 5 - p.bite * GAIT.bite.x + p.hurt * 8,
      y: -lift * 1.3 + p.bite * GAIT.bite.y - p.call * 14 + swell * 3,
      angle: step * 3 - p.bite * GAIT.bite.angle + p.hurt * 8 + p.call * 7,
    });
    this.place(this.front, rig.front, p.tide, { x: Math.sin(now / GAIT.lap.ms) * GAIT.lap.x, stretch: -swell * GAIT.swell.stretch * 2 + p.call * 0.2 });
    // Dormido, la burbuja del ronquido se hincha y se deshincha.
    const asleep = this.mood === 'sleep';
    this.snore.setVisible(asleep);
    if (asleep) {
      const { ms, from, to } = GAIT.snore;
      const size = mix(from, to, 0.5 + 0.5 * Math.sin(now / ms)) * artInv();
      this.snore.setPosition(rig.snore.x, rig.snore.y).setScale(size);
    }
    if (this.beam && rig.beam) {
      const turn = Math.cos(now / GAIT.beam.ms);
      this.beam
        .setPosition(this.head.x + rig.beam.x, this.head.y + rig.beam.y)
        .setScale(turn * artInv(), artInv())
        .setAlpha(GAIT.beam.alpha * Phaser.Math.Clamp(p.tide * 2 - 1, 0, 1));
    }
  }

  setFace(mood: CodeRedMood): void {
    if (mood === this.mood) return;
    this.mood = mood;
    this.head.setTexture(CODE_RED_TEX.head(this.design, mood));
  }

  /** Punto de pantalla de un punto de su dibujo (pixeles de diseno, respecto a los pies). */
  point(p: Point): { x: number; y: number } {
    return { x: this.holder.x + p.x * this.holder.scaleX, y: this.holder.y + p.y * this.holder.scaleY };
  }

  /** Centro de su cabeza en pantalla, donde esta ahora: de ahi salen sus efectos. */
  face(): { x: number; y: number } {
    return this.point(this.head);
  }

  /** Donde va el pico de su bocadillo: encima de la cresta y, con la marea baja, encima de la cabeza tumbada. */
  bubbleAt(tide: number): { x: number; y: number } {
    const { bubble, head } = this.rig;
    const t = Phaser.Math.Clamp(tide, 0, 1);
    return this.point({ x: mix(head.low.x, bubble.x, t), y: mix(head.low.y - 100, bubble.y, t) });
  }

  /** Las piezas que se tinen: el destello del golpe, el quemado y el frenado. */
  parts(): Phaser.GameObjects.Image[] {
    return [...(this.back ? [this.back] : []), this.body, this.head, this.front];
  }

  tint(color: number | null, mode: Phaser.TintModes = Phaser.TintModes.MULTIPLY): void {
    for (const part of this.parts()) {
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

  /** Coloca una pieza entre su postura de marea baja y la de alta, mas lo que se mueve ahora. */
  private place(
    image: Phaser.GameObjects.Image,
    pose: { readonly high: TidePose; readonly low: TidePose },
    tide: number,
    extra: { readonly x?: number; readonly y?: number; readonly angle?: number; readonly stretch?: number } = {},
  ): void {
    const { high, low } = pose;
    const stretch = extra.stretch ?? 0;
    const inv = artInv();
    image
      .setPosition(mix(low.x, high.x, tide) + (extra.x ?? 0), mix(low.y, high.y, tide) + (extra.y ?? 0))
      .setAngle(mix(low.angle, high.angle, tide) + (extra.angle ?? 0))
      .setScale(mix(low.scaleX, high.scaleX, tide) * (1 - stretch * 0.4) * inv, mix(low.scaleY, high.scaleY, tide) * (1 + stretch) * inv);
  }
}
