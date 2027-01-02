/**
 * El cuerpo de Slammer en pantalla (T-123): `SlammerFigure` monta las piezas de una propuesta (`SlammerDesign`) y las pone en postura.
 *
 * Bate o pliega las alas, se gira para lanzarse por donde le toca (`aimAt`), se estira al caer y se aplasta en el suelo. No sabe nada de reglas.
 */
import * as Phaser from 'phaser';
import type { PieceSize } from '../cityTroops/design';
import { artInv } from '../textures';
import type { SlammerCoat, SlammerDesign, SlammerMood, SlammerWing } from './design';
import { SLAMMER_TEX } from './textures';

const FIGURE_LOOK = {
  farTint: 0xaeb6c8,
  /** Lo que ondea lo que lleva detras: cada cuanto y cuantos grados; al caer, casi nada. */
  wave: { ms: 150, angle: 13 },
  /** Lo que se estira al lanzarse y se aplasta al posarse, de 0 a 1. */
  stretch: 0.24,
  slump: 0.16,
} as const;

export interface SlammerPose {
  /** Alas: 0, abiertas; 1, plegadas. */
  readonly fold: number;
  /** Cuanto las bate, de 0 a 1. */
  readonly beat: number;
  /** Grados. */
  readonly angle: number;
  /** Hacia donde mira: 1, a la izquierda, como en su dibujo; -1, a la derecha. Entre medias, dandose la vuelta. */
  readonly facing: number;
  readonly stretch: number;
  readonly slump: number;
}

/** Como ponerse para que lo que va por delante (`lead`) apunte hacia `angle`: cuanto girar y hacia que lado mirar, con el giro mas corto. */
export function aimAt(lead: number, angle: number): { readonly angle: number; readonly facing: 1 | -1 } {
  const wrap = (a: number) => Phaser.Math.Angle.WrapDegrees(a);
  const [straight, flipped] = [wrap(angle - lead), wrap(angle - (180 - lead))];
  return Math.abs(straight) <= Math.abs(flipped) ? { angle: straight, facing: 1 } : { angle: flipped, facing: -1 };
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export class SlammerFigure {
  readonly holder: Phaser.GameObjects.Container;
  private readonly body: Phaser.GameObjects.Image;
  private readonly head: Phaser.GameObjects.Image;
  private readonly trail: Phaser.GameObjects.Image | null;
  private readonly wings: ReadonlyArray<{ readonly image: Phaser.GameObjects.Image; readonly mount: SlammerWing }>;
  private mood: SlammerMood = 'idle';

  constructor(
    private readonly scene: Phaser.Scene,
    readonly design: SlammerDesign,
    private readonly coat: SlammerCoat,
  ) {
    const { id, body, head, wing, trail } = design;
    const place = (key: string, size: PieceSize, x: number, y: number) => scene.add.image(x, y, key).setOrigin(size.cx / size.width, size.cy / size.height).setScale(artInv());
    this.trail = coat === 'boss' ? place(SLAMMER_TEX.trail(id), trail, trail.at.x, trail.at.y) : null;
    this.body = place(SLAMMER_TEX.body(id, coat), body, body.at.x, body.at.y);
    this.head = place(SLAMMER_TEX.head(id, coat, 'idle'), head, head.at.x, head.at.y);
    this.wings = design.wings.map((mount) => ({ image: place(SLAMMER_TEX.wing(id, coat), wing, mount.x, mount.y), mount }));
    const wingsOf = (far: boolean) => this.wings.filter(({ mount }) => (mount.far ?? false) === far).map(({ image }) => image);
    const cloth = this.trail ? [this.trail] : [];
    this.holder = scene.add.container(0, 0, [...(trail.front ? [] : cloth), ...wingsOf(true), this.body, ...(trail.front ? cloth : []), this.head, ...wingsOf(false)]);
    this.tint(null);
  }

  /** `scale`: el tamano del dibujo en pantalla. */
  pose({ fold, beat, angle, facing, stretch, slump }: SlammerPose, scale: number): void {
    const { design, scene } = this;
    const { now } = scene.time;
    const inv = artInv();
    const { hz, swing, squash } = design.beat;
    for (const { image, mount } of this.wings) {
      const wave = Math.sin((now / 1000) * hz * Math.PI * 2 + (mount.far ? 0.7 : 0)) * beat * (1 - fold);
      const size = (mount.scale ?? 1) * inv;
      image.setAngle(mix(mount.open, mount.shut, fold) + wave * swing).setScale(size, size * (1 - squash * (0.5 - 0.5 * wave) * beat * (1 - fold)));
    }
    const flutter = Math.sin(now / FIGURE_LOOK.wave.ms) * mix(0.25, 1, beat);
    this.trail?.setAngle(design.trail.angle + flutter * FIGURE_LOOK.wave.angle).setScale(inv * (1 + fold * 0.18), inv * (1 - flutter * 0.1));
    const along = 1 + stretch * FIGURE_LOOK.stretch;
    const across = 1 - stretch * FIGURE_LOOK.stretch * 0.8;
    // Se estira hacia donde va: a lo largo si se lanza de cabeza o de cola, hacia abajo si cae de pie.
    const upright = Math.abs(Math.sin(Phaser.Math.DegToRad(design.lead))) > 0.7;
    const flat = slump * FIGURE_LOOK.slump;
    // Al darse la vuelta nunca se queda en una raya.
    const turn = Math.sign(facing || 1) * Math.max(0.3, Math.abs(facing));
    this.holder.setAngle(angle).setScale(turn * scale * (upright ? across : along) * (1 + flat), scale * (upright ? along : across) * (1 - flat));
  }

  setFace(mood: SlammerMood): void {
    if (mood === this.mood) return;
    this.mood = mood;
    this.head.setTexture(SLAMMER_TEX.head(this.design.id, this.coat, mood));
  }

  private parts(): Phaser.GameObjects.Image[] {
    return [this.body, this.head, ...(this.trail ? [this.trail] : []), ...this.wings.map(({ image }) => image)];
  }

  /** El destello del golpe, el quemado y el frenado. Sin color, el suyo. */
  tint(color: number | null, mode: Phaser.TintModes = Phaser.TintModes.MULTIPLY): void {
    for (const part of this.parts()) {
      if (color === null) part.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      else part.setTintMode(mode).setTint(color);
    }
    if (color === null) for (const { image, mount } of this.wings) if (mount.far) image.setTint(FIGURE_LOOK.farTint);
  }

  destroy(): void {
    this.holder.destroy();
  }
}
