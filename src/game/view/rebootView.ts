/**
 * El reinicio en pantalla (T-100): la sombra de Sasser con sus farolillos (`SasserShade`), la silueta de quien cae mientras cuenta
 * (`FallenView`), la senal de quien ya se levanto (`RisenMark`) y el apagon (`Blackout`). Las mueve `RebootStage` desde el estado.
 *
 * - **La cuenta** se lee en los farolillos: uno por segundo que falta. Agachado y a oscuras, Sasser no cuenta.
 * - **La silueta** va tumbada en el suelo, donde se levantara, con el simbolo de "en espera" flotando encima: ni la tapa una mina ni se
 *   pierde entre las tropas. En el ultimo segundo tiembla.
 * - **El apagon** es un solo fundido de `REBOOT_LOOK.blackout.ms`, que nunca llega a negro: el tablero se sigue viendo.
 *
 * Con "reducir movimiento" nada tiembla ni salta: solo baja la luz, y menos. En Bajo, sin brillos, se ve todo igual de claro: los bordes
 * van pintados.
 */
import * as Phaser from 'phaser';
import { REBOOT } from '../config/balance';
import type { BoardPoint } from '../core/board';
import type { Silhouette } from '../core/reboot';
import type { Effects } from './effects';
import type { EnemyView } from './enemyView';
import { DEPTH, WORLD, entityDepth, perspective } from './layout';
import { LANTERNS, REBOOT_INK, REBOOT_SIZE } from './rebootArt';
import { REBOOT_TEX } from './rebootPortrait';
import { TEX, artInv } from './textures';

export const REBOOT_LOOK = {
  unitsPerCell: 160,
  /** Donde apoya una silueta en su carril: a la altura de los pies de las tropas. */
  footY: 0.6,
  /**
   * La sombra: donde apoya, su tamano, lo que asoma agachada y contando, y lo que tarda en ir de una a otra. El vaiven, en grados. Los ocho
   * farolillos caben en 16:9, por debajo del letrero de la ronda en 568 x 320; el cuerpo, a la derecha de los agujeros. Va por detras de todas
   * las tropas (`depthY`, el fondo del primer carril), que salen por delante.
   */
  shade: { spot: { x: 10.5, y: 1.02 }, depthY: 0.2, size: 1.02, rest: 0.42, moveMs: 520, sway: 1.6, swayMs: 2_600 },
  lantern: { scale: 0.9, popMs: 260, glow: 96, glowAlpha: 0.5 },
  fallen: { landMs: 280, slideMs: 240, leaveMs: 260, alpha: 0.92 },
  /** El simbolo que flota: su tamano, lo que se levanta del suelo y lo que sube y baja, en casillas. */
  standby: { scale: 0.86, lift: 0.4, bob: 0.025, bobMs: 1_500 },
  /** El temblor del ultimo segundo: cuanto antes del final empieza, en pixeles de diseno, y cada cuanto va y viene. */
  shiver: { lastMs: 1_000, by: 3.2, beatMs: 13 },
  /** El aro a los pies y, en su borde de delante, el simbolo tachado. */
  risen: { ring: 1, flat: 0.62, badge: 0.7 },
  /** El apagon: lo que dura entero, cuando es mas oscuro y cuanto; con "reducir movimiento", menos. */
  blackout: { ms: 1_000, peakMs: REBOOT.darkMs, alpha: 0.62, calmAlpha: 0.4, tint: 0x05040c },
} as const;

interface Pulse {
  v: number;
}

const AMBER = Phaser.Display.Color.HexStringToColor(REBOOT_INK.edge).color;

/** Alto en pantalla de una casilla alrededor de `point`. */
function cellHeightAt(point: BoardPoint): number {
  return Math.abs(perspective.toScreen({ x: point.x, y: point.y + 0.5 }).y - perspective.toScreen({ x: point.x, y: point.y - 0.5 }).y);
}

/** Sasser asomado, a contraluz: agachado con los farolillos apagados, o erguido con uno encendido por segundo que falta. */
export class SasserShade {
  private readonly holder: Phaser.GameObjects.Container;
  private readonly lanterns: Phaser.GameObjects.Image[];
  private readonly glows: Phaser.GameObjects.Image[];
  private readonly scale: number;
  /** Lo que asoma: de `rest` a 1. */
  private readonly up: Pulse = { v: 0 };
  private readonly pops: Pulse[] = LANTERNS.map(() => ({ v: 0 }));
  private lit = 0;
  private counting = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    animate: boolean,
    private readonly still: boolean,
  ) {
    const { shade, lantern } = REBOOT_LOOK;
    const { width, height, footY } = REBOOT_SIZE.shade;
    const ground = perspective.toScreen(shade.spot);
    const cellWidth = perspective.cellWidthAt(shade.spot);
    this.scale = (cellWidth / REBOOT_LOOK.unitsPerCell) * shade.size;
    const inv = artInv();
    const at = (p: { x: number; y: number }) => ({ x: p.x - width / 2, y: p.y - footY });
    const body = scene.add.image(0, 0, REBOOT_TEX.shade).setOrigin(0.5, footY / height).setScale(inv);
    this.glows = fx.quality.glows
      ? LANTERNS.map((p) => {
          const rad = Phaser.Math.DegToRad(p.angle);
          const { x, y } = at(p);
          const up = REBOOT_SIZE.lantern.height * lantern.scale * 0.55;
          return scene.add
            .image(x + Math.sin(rad) * up, y - Math.cos(rad) * up, TEX.glow)
            .setTint(AMBER)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setDisplaySize(lantern.glow, lantern.glow)
            .setAlpha(0);
        })
      : [];
    this.lanterns = LANTERNS.map((p) =>
      scene.add
        .image(at(p).x, at(p).y, REBOOT_TEX.lantern(false))
        .setOrigin(0.5, 1)
        .setAngle(p.angle)
        .setScale(lantern.scale * inv),
    );
    // Los farolillos van detras del cuerpo: asoman por encima del lomo.
    this.holder = scene.add.container(ground.x, ground.y, [...this.lanterns, ...this.glows, body]).setDepth(entityDepth(perspective.toScreen({ x: shade.spot.x, y: shade.depthY }).y));
    this.up.v = animate ? 0 : shade.rest;
    if (animate) this.move(shade.rest);
    this.render();
  }

  /** `lights`: los segundos que faltan, o null si no cuenta. */
  sync(lights: number | null, animate: boolean): void {
    const counting = lights !== null;
    if (counting !== this.counting) {
      this.counting = counting;
      const to = counting ? 1 : REBOOT_LOOK.shade.rest;
      if (animate) this.move(to);
      else this.up.v = to;
    }
    const lit = lights ?? 0;
    // Se apagan de uno en uno, desde la cola; al empezar se encienden todos.
    if (lit !== this.lit) {
      this.lanterns.forEach((image, i) => {
        const on = i < lit;
        if (on === i < this.lit) return;
        image.setTexture(REBOOT_TEX.lantern(on));
        if (!animate) return;
        if (!this.still) this.pop(i);
        if (!on && this.fx.quality.extras) {
          const at = this.toScreen(image.x, image.y - 24);
          this.fx.smoke(at.x, at.y, 1);
        }
      });
      this.lit = lit;
    }
    this.render();
  }

  private render(): void {
    const { shade, lantern } = REBOOT_LOOK;
    const now = this.scene.time.now;
    const sway = this.still ? 0 : Math.sin((now / shade.swayMs) * Math.PI * 2);
    const { v } = this.up;
    this.holder.setAngle(sway * shade.sway * v).setScale(this.scale * (0.72 + 0.28 * v), this.scale * v);
    const inv = artInv();
    this.lanterns.forEach((image, i) => {
      const grow = 1 + this.pops[i].v * 0.35;
      image.setScale(lantern.scale * inv * grow).setAngle(LANTERNS[i].angle + sway * 3);
    });
    this.glows.forEach((glow, i) => glow.setAlpha(i < this.lit ? lantern.glowAlpha * (0.88 + 0.12 * Math.sin(now / 240 + i)) : 0));
  }

  private move(to: number): void {
    this.scene.tweens.killTweensOf(this.up);
    this.scene.tweens.add({ targets: this.up, v: to, duration: REBOOT_LOOK.shade.moveMs, ease: this.still ? 'Sine.InOut' : 'Back.Out' });
  }

  private pop(i: number): void {
    this.scene.tweens.killTweensOf(this.pops[i]);
    this.pops[i].v = 1;
    this.scene.tweens.add({ targets: this.pops[i], v: 0, duration: REBOOT_LOOK.lantern.popMs, ease: 'Quad.Out' });
  }

  private toScreen(x: number, y: number): { x: number; y: number } {
    return { x: this.holder.x + x * this.holder.scaleX, y: this.holder.y + y * this.holder.scaleY };
  }

  /** Se mete bajo tierra y no vuelve. */
  leave(animate: boolean): void {
    if (!animate) return this.holder.destroy();
    this.scene.tweens.killTweensOf(this.up);
    this.scene.tweens.add({ targets: this.holder, scaleY: 0, alpha: 0, duration: 360, ease: 'Quad.In', onComplete: () => this.holder.destroy() });
  }
}

/** Una silueta en el suelo, en espera. */
export class FallenView {
  private readonly shape: Phaser.GameObjects.Image;
  private readonly badge: Phaser.GameObjects.Image;
  private readonly offset: number;
  private readonly land: Pulse = { v: 1 };
  /** Casillas que le faltan para llegar a su sitio, si le siembran encima. */
  private readonly slide: Pulse = { v: 0 };
  private x: number;
  private gone = false;

  constructor(
    private readonly scene: Phaser.Scene,
    fx: Effects,
    readonly silhouette: Silhouette,
    x: number,
    animate: boolean,
    private readonly still: boolean,
  ) {
    const { fallen } = REBOOT_SIZE;
    this.x = x;
    this.offset = silhouette.id * 1.7;
    this.shape = scene.add
      .image(0, 0, REBOOT_TEX.fallen(silhouette.kind))
      .setOrigin(fallen.cx / fallen.width, fallen.cy / fallen.height)
      .setDepth(DEPTH.groundFx + 2);
    this.badge = scene.add.image(0, 0, REBOOT_TEX.standby(false));
    if (animate) {
      this.land.v = 0;
      scene.tweens.add({ targets: this.land, v: 1, duration: REBOOT_LOOK.fallen.landMs, ease: still ? 'Quad.Out' : 'Back.Out' });
      const at = this.at();
      fx.dirt(at.x, at.y, 3);
    }
    this.render(null);
  }

  /** `x`: donde se levantara con el tablero de ahora. `ms`: lo que falta. */
  sync(x: number, ms: number): void {
    if (x !== this.x) {
      this.slide.v += this.x - x;
      this.x = x;
      this.scene.tweens.killTweensOf(this.slide);
      this.scene.tweens.add({ targets: this.slide, v: 0, duration: REBOOT_LOOK.fallen.slideMs, ease: 'Quad.Out' });
    }
    this.render(ms);
  }

  private at(): { x: number; y: number; cellWidth: number; point: BoardPoint } {
    const point = { x: this.x + this.slide.v, y: this.silhouette.lane + REBOOT_LOOK.footY };
    return { ...perspective.toScreen(point), cellWidth: perspective.cellWidthAt(point), point };
  }

  private render(ms: number | null): void {
    const { shiver, standby, fallen } = REBOOT_LOOK;
    const { x, y, cellWidth } = this.at();
    const now = this.scene.time.now;
    const unit = (cellWidth / REBOOT_LOOK.unitsPerCell) * artInv();
    const { v: land } = this.land;
    const last = ms !== null && ms <= shiver.lastMs;
    const shake = last && !this.still ? Math.sin(now / shiver.beatMs + this.offset) * shiver.by : 0;
    this.shape.setPosition(x + shake, y).setScale(unit * (0.7 + 0.3 * land)).setAlpha(fallen.alpha * Math.min(1, land));
    const bob = this.still ? 0 : Math.sin((now / standby.bobMs) * Math.PI * 2 + this.offset) * standby.bob;
    this.badge
      .setPosition(x + shake * 0.6, y - (standby.lift + bob) * cellWidth)
      .setScale(unit * standby.scale * land * (last ? 1.2 : 1))
      .setAlpha(Math.min(1, land))
      .setDepth(entityDepth(y) + 0.8);
  }

  /** Se levanta (o se desvanece): su tropa ya esta de pie. */
  leave(animate: boolean): void {
    if (this.gone) return;
    this.gone = true;
    const parts = [this.shape, this.badge];
    this.scene.tweens.killTweensOf([this.land, this.slide]);
    if (!animate) return parts.forEach((part) => part.destroy());
    this.scene.tweens.add({ targets: parts, alpha: 0, duration: REBOOT_LOOK.fallen.leaveMs, ease: 'Quad.In', onComplete: () => parts.forEach((part) => part.destroy()) });
  }

  contains(x: number, y: number): boolean {
    const at = this.at();
    const half = { x: at.cellWidth * 0.46, y: cellHeightAt(at.point) * 0.36 };
    const onShape = Math.abs(x - at.x) <= half.x && Math.abs(y - (at.y - half.y * 0.4)) <= half.y;
    return onShape || Phaser.Math.Distance.Between(x, y, this.badge.x, this.badge.y) <= at.cellWidth * 0.2;
  }

  footScreenY(): number {
    return this.at().y;
  }
}

/** Quien ya se levanto una vez: un aro a sus pies con el simbolo tachado, hasta que caiga. */
export class RisenMark {
  private readonly ring: Phaser.GameObjects.Image;
  private readonly badge: Phaser.GameObjects.Image;
  private readonly show: Pulse = { v: 1 };

  constructor(
    private readonly scene: Phaser.Scene,
    animate: boolean,
    still: boolean,
  ) {
    this.ring = scene.add.image(0, 0, REBOOT_TEX.ring).setDepth(DEPTH.groundFx + 1.5).setVisible(false);
    this.badge = scene.add.image(0, 0, REBOOT_TEX.standby(true)).setVisible(false);
    if (!animate) return;
    this.show.v = 0;
    scene.tweens.add({ targets: this.show, v: 1, delay: 320, duration: 300, ease: still ? 'Quad.Out' : 'Back.Out' });
  }

  sync(view: EnemyView, lane: number): void {
    const { risen, unitsPerCell } = REBOOT_LOOK;
    const { x, y, cellWidth } = view.ground();
    const { v } = this.show;
    const size = cellWidth * risen.ring * v;
    const height = (size * risen.flat * cellHeightAt({ x: 5, y: lane + 0.5 })) / cellWidth;
    this.ring
      .setVisible(true)
      .setPosition(x, y)
      .setDisplaySize(size, height)
      .setAlpha(0.9);
    this.badge
      .setVisible(true)
      .setPosition(x, y + height * 0.41)
      .setScale((cellWidth / unitsPerCell) * artInv() * risen.badge * v)
      .setDepth(entityDepth(y) + 0.8);
  }

  leave(): void {
    const parts = [this.ring, this.badge];
    this.scene.tweens.add({ targets: parts, alpha: 0, duration: 200, onComplete: () => parts.forEach((part) => part.destroy()) });
  }
}

/** Se va la luz y vuelve: un solo fundido por reinicio, encima del tablero y por debajo de los rotulos. */
export class Blackout {
  private running = false;

  constructor(private readonly scene: Phaser.Scene) {}

  run(calm: boolean): void {
    if (this.running) return;
    this.running = true;
    const { ms, peakMs, alpha, calmAlpha, tint } = REBOOT_LOOK.blackout;
    const veil = this.scene.add
      .rectangle(WORLD.left, WORLD.top, WORLD.width, WORLD.height, tint)
      .setOrigin(0)
      .setAlpha(0)
      .setDepth(DEPTH.floatText - 1);
    const dark = calm ? calmAlpha : alpha;
    this.scene.tweens.add({ targets: veil, alpha: dark, duration: peakMs, ease: 'Sine.InOut' });
    this.scene.tweens.add({
      targets: veil,
      alpha: 0,
      delay: peakMs,
      duration: ms - peakMs,
      ease: 'Sine.InOut',
      onComplete: () => {
        veil.destroy();
        this.running = false;
      },
    });
  }
}
