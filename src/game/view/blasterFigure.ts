/**
 * El cuerpo de Blaster en pantalla (T-110): monta sus piezas (`blasterArt.ts`) en un contenedor y las pone en postura. `BlasterFigure` lleva
 * los pies de su azotea en el origen y, en cada fotograma (`pose`), sale o se esconde, respira, levanta el trasto y lo gira hacia su
 * blanco, da el retroceso y ondea la bufanda. La vuelta que da a la chimenea va aparte (`coil`): se pinta entre dos capas de la azotea.
 */
import * as Phaser from 'phaser';
import type { Point } from './bugArt';
import { BLASTER_RIGS, BLASTER_SIZE, hasBlasterBody, type BlasterDesign, type BlasterMood, type BlasterRig } from './blasterArt';
import { BLASTER_TEX } from './blasterTextures';
import { artInv } from './textures';

/** Lo que se mueve en reposo, al disparar y al hablar, en pixeles de diseno, grados y ms por radian. */
const GAIT = {
  /** Mira a un lado y a otro; apuntando, casi quieto. */
  look: { ms: 760, x: 5, angle: 5, still: 0.18 },
  breath: { ms: 420, y: 1.6 },
  /** El trasto, plegado cuando esta escondido, y lo que recula al disparar. */
  fold: 0.2,
  kick: { x: 20, angle: 9, head: 7 },
  scarf: { ms: 190, angle: 10, base: 6 },
  coil: { dy: 48, ms: 520, y: 1.2 },
} as const;

export interface BlasterPose {
  /** Cuanto ha salido, de 0 (escondido) a 1. Se pasa un poco de 1 al asomarse de golpe. */
  readonly out: number;
  /** Cuanto ha levantado el trasto, de 0 (descansando) a 1 (en el ojo). */
  readonly aim: number;
  /** Hacia donde lo gira al apuntar, en grados: negativo, hacia abajo. */
  readonly angle: number;
  /** El retroceso, lo que habla y el golpe, de 0 a 1. */
  readonly kick: number;
  readonly call: number;
  readonly hurt: number;
  /** Lo agitado que esta: enfurecido, 1. */
  readonly rage: number;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export class BlasterFigure {
  readonly holder: Phaser.GameObjects.Container;
  readonly rig: BlasterRig;
  readonly coil: Phaser.GameObjects.Image | null;
  private readonly head: Phaser.GameObjects.Image;
  private readonly gun: Phaser.GameObjects.Image;
  private readonly body: Phaser.GameObjects.Image | null;
  private readonly scarf: Phaser.GameObjects.Image | null;
  private readonly parts: Phaser.GameObjects.Image[];
  private mood: BlasterMood = 'idle';
  /** Lo encogido que esta al esconderse: vale para las piezas y para lo que se mida sobre ellas. */
  private inner = { x: 0, y: 0, scale: 1 };

  constructor(
    private readonly scene: Phaser.Scene,
    readonly design: BlasterDesign,
  ) {
    this.rig = BLASTER_RIGS[design];
    const piece = (key: string, size: { width: number; height: number; cx: number; cy: number }) =>
      scene.add.image(0, 0, key).setOrigin(size.cx / size.width, size.cy / size.height).setScale(artInv());
    this.scarf = this.rig.scarf ? piece(BLASTER_TEX.scarf, BLASTER_SIZE.scarf) : null;
    this.body = hasBlasterBody(design) ? piece(BLASTER_TEX.body(design), BLASTER_SIZE.body) : null;
    this.head = piece(BLASTER_TEX.head(design, 'idle'), BLASTER_SIZE.head);
    this.gun = piece(BLASTER_TEX.gun(design), BLASTER_SIZE.gun);
    this.coil = this.rig.coil ? piece(BLASTER_TEX.coil, BLASTER_SIZE.coil) : null;
    const face = this.rig.gun.behindHead ? [this.gun, this.head] : [this.head, this.gun];
    this.parts = [this.scarf, this.body, ...face].filter((part) => part !== null);
    this.holder = scene.add.container(0, 0, this.parts);
  }

  pose(p: BlasterPose): void {
    const { rig } = this;
    const now = this.scene.time.now;
    const inv = artInv();
    const { look, breath, kick, scarf, coil, fold } = GAIT;
    const small = mix(rig.hide.scale, 1, p.out);
    this.inner = { x: 0, y: mix(rig.hide.dy, 0, p.out), scale: small };
    const alpha = rig.hide.fades ? Phaser.Math.Clamp(p.out * 4, 0, 1) : 1;
    const put = (image: Phaser.GameObjects.Image, x: number, y: number, angle: number, sx = 1, sy = 1) =>
      image
        .setPosition(this.inner.x + x * small, this.inner.y + y * small)
        .setAngle(angle)
        .setScale(small * sx * inv, small * sy * inv)
        .setAlpha(alpha);
    const still = mix(1, look.still, p.aim);
    const sway = Math.sin(now / mix(look.ms, look.ms * 0.45, p.rage)) * still;
    const air = Math.sin(now / breath.ms) * breath.y;
    if (this.body) put(this.body, sway * 1.5, air * 0.6, sway * 0.8);
    put(this.head, rig.head.x + sway * look.x + p.kick * kick.head + p.hurt * 8, rig.head.y + air - p.call * 7 + p.hurt * 3, sway * look.angle + p.hurt * 8 + p.kick * 5);
    const { gun } = rig;
    const lift = Phaser.Math.Clamp(p.aim, 0, 1);
    put(
      this.gun,
      mix(gun.rest.x, gun.x, lift) + p.kick * kick.x + sway * 2 + p.hurt * 6,
      mix(gun.rest.y, gun.y, lift) + air,
      mix(gun.rest.angle + sway * 2, p.angle, lift) + p.kick * kick.angle,
      mix(fold, 1, Phaser.Math.Clamp(p.out, 0, 1.05)),
    );
    if (this.scarf && rig.scarf) {
      const wave = Math.sin(now / scarf.ms);
      put(this.scarf, rig.scarf.x + sway * 2, rig.scarf.y + air, scarf.base + wave * scarf.angle, 1 + wave * 0.05, 1 - wave * 0.12);
    }
    if (this.coil && rig.coil) {
      const { x, y, scaleX, scaleY } = this.holder;
      this.coil
        .setPosition(x + rig.coil.x * scaleX, y + (rig.coil.y + mix(coil.dy, 0, p.out) + Math.sin(now / coil.ms) * coil.y) * scaleY)
        .setScale(scaleX * inv, scaleY * inv)
        .setAlpha(Phaser.Math.Clamp(p.out * 3, 0, 1) * this.holder.alpha)
        .setVisible(this.holder.visible);
    }
  }

  setFace(mood: BlasterMood): void {
    if (mood === this.mood) return;
    this.mood = mood;
    this.head.setTexture(BLASTER_TEX.head(this.design, mood));
  }

  /** Punto de pantalla de un punto de su dibujo, respecto a los pies de la azotea y sin esconderse. */
  point(p: Point): { x: number; y: number } {
    return { x: this.holder.x + p.x * this.holder.scaleX, y: this.holder.y + p.y * this.holder.scaleY };
  }

  /** El eje del trasto cuando apunta: desde ahi se mide hacia donde girarlo. */
  pivot(): { x: number; y: number } {
    return this.point(this.rig.gun);
  }

  /** La punta del trasto, este como este: de ahi sale la linea de luz. */
  muzzle(): { x: number; y: number } {
    const { muzzle } = this.rig.gun;
    const inv = artInv();
    const turn = Phaser.Math.DegToRad(this.gun.angle);
    const [mx, my] = [(muzzle.x * this.gun.scaleX) / inv, (muzzle.y * this.gun.scaleY) / inv];
    return this.point({ x: this.gun.x + mx * Math.cos(turn) - my * Math.sin(turn), y: this.gun.y + mx * Math.sin(turn) + my * Math.cos(turn) });
  }

  /** Centro de la cabeza, en pantalla: de ahi salen sus efectos. */
  face(): { x: number; y: number } {
    return this.point({ x: this.head.x, y: this.head.y });
  }

  /** Las piezas que se tinen: el destello del golpe, el quemado y el frenado. */
  tint(color: number | null, mode: Phaser.TintModes = Phaser.TintModes.MULTIPLY): void {
    for (const part of this.coil ? [...this.parts, this.coil] : this.parts) {
      if (color === null) part.clearTint();
      else part.setTintMode(mode).setTint(color);
    }
  }

  /** Caja holgada de su dibujo para el doble clic de la ficha (T-010), en pantalla. */
  contains(x: number, y: number): boolean {
    const { holder } = this;
    if (!holder.active || !holder.visible || holder.scaleX === 0) return false;
    const [lx, ly] = [(x - holder.x) / holder.scaleX, (y - holder.y) / holder.scaleY];
    const box = this.rig.hitBox;
    return lx >= box.left && lx <= box.right && ly >= box.top && ly <= box.bottom;
  }

  destroy(): void {
    this.holder.destroy();
    this.coil?.destroy();
  }
}
