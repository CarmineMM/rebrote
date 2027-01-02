/**
 * La vaina del Tirachinas en vuelo (T-111, `PodView`): sube y cae en arco por encima de todo, con su sombra en el suelo y un cerco que se cierra
 * donde va a dar, y al reventar se abre en dos cascos y tres semillas que saltan por su carril.
 *
 * A lo que vuela (T-126) lo persigue hasta su cuerpo: el arco acaba arriba, el cerco se cierra en el aire y revienta a su altura, y las semillas caen
 * al cesped. Si revienta en el suelo y alcanza a alguien que pasa volando, una semilla sube hasta el: que se vea de donde le viene el golpe.
 *
 * Sigue a la del estado en `sync`; no decide nada: las reglas son de `core/pods.ts`.
 */
import * as Phaser from 'phaser';
import { SLINGSHOT } from '../config/balance';
import type { BoardPoint } from '../core/board';
import type { Pod } from '../core/pods';
import type { Effects } from './effects';
import { DEPTH, entityDepth, perspective } from './layout';
import type { ScreenPoint } from './perspective';
import { PLANT_LOOK } from './plantView';
import { POD_SIZE, SLINGSHOT_SIZE, podHeight, podVariant, type PodVariant } from './slingshotArt';
import { huskTexture, podTexture } from './slingshotTextures';
import { SLINGSHOT_LOOK } from './slingshotView';
import { TEX, artInv } from './textures';

/** Unidades de diseno de sus texturas por casilla: las del Tirachinas. */
const UNITS = SLINGSHOT_SIZE.width / SLINGSHOT_LOOK.width;

/** Medidas en anchos de casilla. */
const POD_LOOK = {
  /** De donde sale respecto a los pies del Tirachinas. */
  out: { x: (SLINGSHOT_SIZE.outX - SLINGSHOT_SIZE.footX) / UNITS, up: (SLINGSHOT_SIZE.footY - SLINGSHOT_SIZE.outY) / UNITS },
  /** La sombra, de recien salida a punto de caer. */
  shadow: { from: 0.24, to: 0.46, alphaFrom: 0.35, alphaTo: 0.9 },
  /** El cerco del suelo: se cierra del ancho de la zona al de la vaina. */
  mark: { to: 0.36, flat: 0.34, line: 0.03, alpha: 0.5 },
  /** Al reventar: a que altura, y lo que saltan los cascos y las semillas. */
  burst: { up: 0.24, huskMs: 460, seedMs: 340, seedHop: 0.32, fallMs: 520 },
  /** El cerco de lo que vuela, mas redondo que el del suelo. */
  air: { flat: 0.62, mark: 0.9, ring: 0.95 },
} as const;

const COLORS: Readonly<Record<PodVariant, { ring: number; seed: string }>> = {
  normal: { ring: 0xf2ec7a, seed: TEX.seed },
  fire: { ring: 0xffa04d, seed: TEX.fireSeed },
  ice: { ring: 0x8fd8ff, seed: TEX.iceSeed },
};

export class PodView {
  private readonly image: Phaser.GameObjects.Image;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly mark: Phaser.GameObjects.Graphics;
  private readonly variant: PodVariant;
  private readonly footY: number;
  private readonly cellWidth: number;
  private depth: number;
  /** El suelo del carril donde caeria: cambia si sigue a una voladora que cambia de carril, y llega a el poco a poco. */
  private landY: number;
  /** Cuanto se aparta el final del arco de la casilla donde caeria: hasta el cuerpo de la que vuela. En pantalla; cero por el suelo. */
  private lift = { x: 0, y: 0 };
  /** Lo que le quedaba de vuelo la ultima vez que vio a una voladora: si la pierde, baja poco a poco hasta el cesped. */
  private liftMs = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    pod: Pod,
    body: ScreenPoint | null = null,
  ) {
    this.variant = podVariant(pod.effect?.element ?? null);
    this.footY = pod.lane + PLANT_LOOK.footY;
    this.landY = this.footY;
    this.cellWidth = perspective.cellWidthAt({ x: pod.x, y: this.footY });
    this.depth = entityDepth(perspective.toScreen({ x: pod.x, y: this.footY }).y);
    this.mark = scene.add.graphics().setDepth(this.depth - 0.45);
    this.shadow = scene.add.image(0, 0, TEX.shadow).setDepth(this.depth - 0.4);
    this.image = scene.add
      .image(0, 0, podTexture(this.variant))
      .setOrigin(POD_SIZE.cx / POD_SIZE.width, POD_SIZE.cy / POD_SIZE.height)
      .setScale((this.cellWidth / UNITS) * artInv())
      .setDepth(this.depth + 5);
    this.sync(pod, body);
  }

  /** `body`, el cuerpo de su blanco si vuela; null si va por el suelo o lo perdio. */
  sync(pod: Pod, body: ScreenPoint | null = null): void {
    this.landY += (pod.lane + PLANT_LOOK.footY - this.landY) * 0.2;
    const landing = perspective.toScreen({ x: pod.x, y: this.landY });
    this.depth = entityDepth(landing.y);
    if (body) [this.lift, this.liftMs] = [{ x: body.x - landing.x, y: body.y - landing.y }, pod.ms];
    const held = body || this.liftMs <= 0 ? 1 : Phaser.Math.Clamp(pod.ms / this.liftMs, 0, 1);
    const lift = { x: this.lift.x * held, y: this.lift.y * held };
    const t = Phaser.Math.Clamp(1 - pod.ms / SLINGSHOT.flightMs, 0, 1);
    const at = this.along(pod, t, lift);
    const next = this.along(pod, Math.min(1, t + 0.03), lift);
    this.image.setPosition(at.x, at.y).setRotation(t < 0.97 ? Math.atan2(next.y - at.y, next.x - at.x) : this.image.rotation);
    const { from, to, alphaFrom, alphaTo } = POD_LOOK.shadow;
    const width = Phaser.Math.Linear(from, to, t) * this.cellWidth;
    this.shadow.setPosition(at.x, at.ground).setDisplaySize(width, width * 0.32).setAlpha(Phaser.Math.Linear(alphaFrom, alphaTo, t));

    const { line, alpha } = POD_LOOK.mark;
    const flat = body ? POD_LOOK.air.flat : POD_LOOK.mark.flat;
    const ring = Phaser.Math.Linear(SLINGSHOT.blastRadius * 2, body ? POD_LOOK.air.mark : POD_LOOK.mark.to, t) * this.cellWidth;
    this.mark
      .clear()
      .setDepth(body ? DEPTH.pollen - 2 : this.depth - 0.45)
      .lineStyle(line * this.cellWidth, COLORS[this.variant].ring, alpha * t)
      .strokeEllipse(body?.x ?? landing.x, body?.y ?? landing.y, ring, ring * flat);
    this.image.setDepth(body ? DEPTH.pollen - 1 : this.depth + 5);
  }

  /**
   * Revienta en `at` (casillas del tablero): los cascos saltan a los lados, las semillas botan por el carril hasta el borde de la zona. `aloft`, el
   * cuerpo de su blanco si volaba: revienta ahi. `others`, los demas que volaban en la zona.
   */
  burst(at: BoardPoint, aloft: ScreenPoint | null = null, others: readonly ScreenPoint[] = []): void {
    const w = this.cellWidth;
    const ground = perspective.toScreen({ x: at.x, y: Math.floor(at.y) + PLANT_LOOK.footY });
    this.depth = entityDepth(ground.y);
    const x = aloft?.x ?? ground.x;
    const y = aloft?.y ?? ground.y - POD_LOOK.burst.up * w;
    const depth = aloft ? DEPTH.pollen - 1 : this.depth + 5;
    const { ring, seed } = COLORS[this.variant];
    this.remove();

    const zone = SLINGSHOT.blastRadius * 2 * w;
    if (aloft) this.fx.groundRing(x, y, zone, zone * POD_LOOK.air.flat, ring, depth - 0.5, 380, 0.85);
    else this.fx.groundRing(x, ground.y, zone, zone * POD_LOOK.mark.flat, ring, this.depth - 0.4, 380, 0.85);
    this.fx.ring(x, y, w * (aloft ? POD_LOOK.air.ring : 0.7), ring, depth, 220, 0.7);
    if (this.variant === 'fire') {
      this.fx.fire(x, y, 9);
      this.fx.embers(x, y, 6);
    } else if (this.variant === 'ice') {
      this.fx.frost(x, y, 8);
      this.fx.mist(x, aloft ? y : ground.y - w * 0.1, 4);
    } else {
      this.fx.leaves(x, y, 6);
      if (!aloft) this.fx.dirt(x, ground.y, 6);
    }
    for (const side of [-1, 1]) this.throwHusk(x, y, side, depth);
    for (let i = 0; i < SLINGSHOT.seeds; i++) this.throwSeed(seed, { x, y }, ground.y, (i / Math.max(1, SLINGSHOT.seeds - 1)) * 2 - 1, depth, aloft !== null);
    for (const to of others) this.sting(seed, { x, y }, to, ring);
  }

  /** Se quita sin reventar (la escena se cierra o la partida cambia). */
  remove(): void {
    this.image.destroy();
    this.shadow.destroy();
    this.mark.destroy();
  }

  /** Donde esta con `t` de vuelo: el punto del arco y el suelo de debajo. */
  private along(pod: Pod, t: number, lift: ScreenPoint): { x: number; y: number; ground: number } {
    const from = pod.from + POD_LOOK.out.x;
    const ground = perspective.toScreen({ x: from + (pod.x - from) * t, y: Phaser.Math.Linear(this.footY, this.landY, t) });
    return { x: ground.x + lift.x * t, y: ground.y + lift.y * t - podHeight(t, pod.x - pod.from, POD_LOOK.out.up) * this.cellWidth, ground: ground.y };
  }

  private throwHusk(x: number, y: number, side: number, depth: number): void {
    const w = this.cellWidth;
    const husk = this.scene.add
      .image(x, y, huskTexture(this.variant))
      .setScale((w / UNITS) * artInv() * 0.95)
      .setAngle(side * -50)
      .setDepth(depth);
    const ms = POD_LOOK.burst.huskMs;
    this.scene.tweens.add({ targets: husk, x: x + side * w * 0.42, angle: side * 160, duration: ms, ease: 'Quad.Out' });
    this.scene.tweens.chain({
      targets: husk,
      tweens: [
        { y: y - w * 0.28, duration: ms * 0.4, ease: 'Quad.Out' },
        { y: y + w * 0.2, alpha: 0, duration: ms * 0.6, ease: 'Quad.In' },
      ],
      onComplete: () => husk.destroy(),
    });
  }

  /** Una semilla que da en `to`, el cuerpo de uno que vuela por la zona, con su chispazo. */
  private sting(texture: string, from: ScreenPoint, to: ScreenPoint, tint: number): void {
    const w = this.cellWidth;
    const depth = DEPTH.pollen - 1;
    const seed = this.scene.add.image(from.x, from.y, texture).setScale((w / UNITS) * artInv() * 0.8).setDepth(depth);
    this.scene.tweens.add({
      targets: seed,
      x: to.x,
      y: to.y,
      angle: 260,
      duration: 110,
      onComplete: () => {
        seed.destroy();
        this.fx.ring(to.x, to.y, w * 0.6, tint, depth, 220, 0.8);
      },
    });
  }

  /** Una semilla de `from` a `side` (-1 a 1) del borde de la zona, de un salto; desde arriba (`high`), tarda mas en llegar al cesped. */
  private throwSeed(texture: string, from: { x: number; y: number }, groundY: number, side: number, depth: number, high: boolean): void {
    const w = this.cellWidth;
    const { seedHop } = POD_LOOK.burst;
    const seedMs = high ? POD_LOOK.burst.fallMs : POD_LOOK.burst.seedMs;
    const seed = this.scene.add.image(from.x, from.y, texture).setScale((w / UNITS) * artInv() * 0.8).setDepth(depth);
    this.scene.tweens.add({ targets: seed, x: from.x + side * SLINGSHOT.blastRadius * w, angle: side * 200, duration: seedMs, ease: 'Linear' });
    this.scene.tweens.chain({
      targets: seed,
      tweens: [
        { y: from.y - w * seedHop, duration: seedMs * 0.45, ease: 'Quad.Out' },
        { y: groundY - w * 0.06, duration: seedMs * 0.55, ease: 'Quad.In' },
        { alpha: 0, duration: 140 },
      ],
      onComplete: () => seed.destroy(),
    });
  }
}
