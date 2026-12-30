/**
 * Una carga que cae (T-117), en pantalla: `PayloadView` pinta la tuerca de Dropper desde donde lo suelta hasta su casilla, con su
 * sombra y un aro de cinta de obra en el suelo que se cierra mientras falta para el golpe.
 *
 * Todo sale del estado (`MatchState.payloads`): cuanto le falta y su casilla. Asi, una partida cargada con la tuerca en el aire se ve
 * igual. El golpe (`land`) y el fallo se animan con el evento. No decide nada (ADR-0008).
 */
import * as Phaser from 'phaser';
import type { Payload } from '../../core/flyers';
import { reducedMotion } from '../../reducedMotion';
import type { Effects } from '../effects';
import { DEPTH, entityDepth } from '../layout';
import { cellBox } from '../slagView';
import { TEX } from '../textures';
import type { FlyerDesign } from './design';
import { FLYER_LOOK } from './flyerView';
import { FLYER_TEX } from './textures';

export const PAYLOAD_LOOK = {
  /** Desde donde cae si no se sabe quien la solto (partida cargada), en casillas sobre el suelo. */
  height: 0.82,
  /** Donde da: en la planta, a media altura, o en el suelo si no hay nada. En casillas. */
  hitHeight: 0.42,
  /** Donde rebota en un paraguas (T-119). */
  shelterHeight: 0.98,
  /** La sombra: lo que mide respecto a la casilla al soltarla y al caer, y su fuerza. */
  shadow: { from: 0.5, to: 0.98, alphaFrom: 0.45, alphaTo: 1, flat: 0.62 },
  /** El aro: de grande a justo, respecto a la casilla. */
  ring: { from: 1.5, to: 0.86, alphaFrom: 0.35, alphaTo: 1 },
  /** Parte de la caida en que se da la vuelta. */
  turn: 0.45,
  bounce: { ms: 520, side: 0.55, up: 0.45 },
  stuck: { ms: 700 },
  colors: { hit: 0xffb35c, dust: 0xd9c4a0 },
} as const;

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export class PayloadView {
  private readonly item: Phaser.GameObjects.Image;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly ring: Phaser.GameObjects.Image;
  private readonly box: ReturnType<typeof cellBox>;
  /** De donde sale, en pantalla, y su tamano. */
  private readonly from: { readonly x: number; readonly y: number };
  private readonly size: number;
  private readonly still = reducedMotion();
  private done = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    payload: Payload,
    private readonly fallMs: number,
    private readonly design: FlyerDesign,
    from?: { readonly x: number; readonly y: number },
  ) {
    this.box = cellBox(payload.cell);
    const { x, y, width } = this.box;
    this.from = from ?? { x, y: y - width * PAYLOAD_LOOK.height };
    this.size = (width / FLYER_LOOK.unitsPerCell) * design.size;
    const { load } = design.cargo;
    this.shadow = scene.add.image(x, y, TEX.shadow).setDepth(DEPTH.highlight + 1);
    this.ring = scene.add.image(x, y, FLYER_TEX.ring).setDepth(DEPTH.highlight + 1.1);
    this.item = scene.add
      .image(this.from.x, this.from.y, FLYER_TEX.load(design.id))
      .setOrigin(load.cx / load.width, load.cy / load.height)
      .setDepth(entityDepth(y) + 45);
    this.item.setDisplaySize(load.width * this.size, load.height * this.size);
    this.sync(payload);
  }

  sync({ ms }: Payload): void {
    if (this.done) return;
    const { shadow, ring, turn } = PAYLOAD_LOOK;
    const { x, y, width, height } = this.box;
    const t = Phaser.Math.Clamp(1 - ms / this.fallMs, 0, 1);
    // Cae cada vez mas deprisa; de lado, casi nada: la solto justo encima.
    this.item
      .setPosition(lerp(this.from.x, x, Math.min(1, t * 1.6)), lerp(this.from.y, y - width * PAYLOAD_LOOK.hitHeight, t * t))
      .setAngle(this.still ? 0 : this.spinAt(Math.min(1, t / turn), t));
    const wide = width * lerp(shadow.from, shadow.to, t);
    this.shadow.setDisplaySize(wide, height * shadow.flat * (wide / width)).setAlpha(lerp(shadow.alphaFrom, shadow.alphaTo, t));
    const size = this.still ? ring.to : lerp(ring.from, ring.to, t);
    this.ring.setDisplaySize(width * size, height * size).setAlpha(lerp(ring.alphaFrom, ring.alphaTo, Math.min(1, t * 1.5)));
  }

  /** El cono se da la vuelta y cae de punta; la tuerca no deja de girar. */
  private spinAt(turned: number, t: number): number {
    const { spin } = this.design.cargo;
    return spin > 180 ? spin * t : spin * Phaser.Math.Easing.Sine.InOut(turned);
  }

  /** Llego: da en lo que haya en la casilla (`hit`), o en su paraguas (`sheltered`, T-119), y rebota, o se clava en el suelo y se cae. */
  land(hit: boolean, sheltered = false): void {
    if (this.done) return;
    this.done = true;
    const { scene, fx, item, box } = this;
    const { bounce, stuck, colors, hitHeight } = PAYLOAD_LOOK;
    const depth = entityDepth(box.y) + 46;
    scene.tweens.add({ targets: this.ring, scaleX: this.ring.scaleX * 1.25, scaleY: this.ring.scaleY * 1.25, alpha: 0, duration: 260, ease: 'Quad.Out', onComplete: () => this.ring.destroy() });
    scene.tweens.add({ targets: this.shadow, alpha: 0, duration: 300, onComplete: () => this.shadow.destroy() });
    if (hit) {
      const at = { x: box.x, y: box.y - box.width * (sheltered ? PAYLOAD_LOOK.shelterHeight : hitHeight) };
      item.setPosition(at.x, at.y);
      fx.ring(at.x, at.y, box.width * 0.85, colors.hit, depth, 260, 0.95);
      fx.glow(at.x, at.y, box.width, colors.hit, depth, 220);
      if (!sheltered) fx.leaves(at.x, at.y, 7);
      if (!sheltered) fx.groundRing(box.x, box.y, box.width, box.height, colors.hit, DEPTH.highlight + 1, 320, 0.7);
      const side = Math.random() < 0.5 ? -1 : 1;
      // Un bote hacia un lado y se va: no se queda en el tablero.
      scene.tweens.add({ targets: item, x: at.x + side * box.width * bounce.side, angle: item.angle + side * 230, duration: bounce.ms, ease: 'Sine.Out' });
      scene.tweens.add({ targets: item, y: at.y - box.width * bounce.up, duration: bounce.ms * 0.4, ease: 'Quad.Out' });
      scene.tweens.add({ targets: item, y: box.y, delay: bounce.ms * 0.4, duration: bounce.ms * 0.6, ease: 'Quad.In' });
      this.vanish(bounce.ms);
      return;
    }
    const buried = box.y - this.design.cargo.load.height * this.size * 0.3;
    scene.tweens.add({ targets: item, y: buried, duration: 60, ease: 'Quad.In' });
    fx.dirt(box.x, box.y, 12);
    fx.groundRing(box.x, box.y, box.width * 0.95, box.height * 0.95, colors.dust, DEPTH.highlight + 1, 360, 0.9);
    // Se queda clavado, tiembla y se vuelca.
    if (!this.still) scene.tweens.add({ targets: item, angle: item.angle + 9, delay: 60, duration: 60, yoyo: true, repeat: 3 });
    scene.tweens.add({ targets: item, angle: item.angle + 80, y: buried + 8, delay: stuck.ms * 0.75, duration: stuck.ms * 0.35, ease: 'Bounce.Out' });
    this.vanish(stuck.ms * 1.2);
  }

  /** La partida acabo con ella en el aire: se apaga sin caer. */
  release(): void {
    if (this.done) return;
    this.done = true;
    const parts = [this.item, this.shadow, this.ring];
    this.scene.tweens.add({ targets: parts, alpha: 0, duration: 300, onComplete: () => parts.forEach((part) => part.destroy()) });
  }

  private vanish(delay: number): void {
    const { scene, item } = this;
    scene.tweens.add({ targets: item, alpha: 0, scaleX: item.scaleX * 0.6, scaleY: item.scaleY * 0.6, delay, duration: 220, ease: 'Quad.In', onComplete: () => item.destroy() });
  }
}
