/**
 * Aura de A toda marcha en pantalla (`ThrottleAura`, T-106): la lleva cada disparadora y cada ballesta mientras dura el poder.
 * Medidas, propuestas y pintores, en `throttleArt.ts`; quien la enciende y la apaga desde el estado, `ThrottleStage`.
 *
 * Todo sale de un solo tween que da vueltas sin fin (`cycleMs`): la pausa de la escena lo congela. Por nivel grafico
 * (`QualityProfile.auras`): en Bajo, solo la pieza principal y el halo, para que se sepa que esta en marcha; en Medio, todas las
 * piezas; en Alto y Ultra, ademas las motas que suben. Las piezas van con transparencia normal (la luz aditiva sobre el
 * cesped les cambiaria el color); el halo y las motas, aditivos si hay brillos.
 */
import * as Phaser from 'phaser';
import type { Effects } from './effects';
import { DEPTH } from './layout';
import { TEX, artInv } from './textures';
import { THROTTLE_DESIGN, THROTTLE_LOOK, THROTTLE_TEX, atLevel, beat, petalSpot, type ThrottleDesign } from './throttleArt';

/**
 * Lo que va por detras (coronas, rayos, engranajes, halo) se pinta por debajo de todo lo sembrado, no solo de quien lo lleva: con
 * el jardin lleno, la corona de una fila no tapa las plantas de la de detras. Entre auras, manda la que esta mas cerca.
 */
const behindAll = (y: number, over: number): number => DEPTH.entities - 1 + (y + over) / 10_000;

/** Donde va: los pies en pantalla, el ancho de casilla ahi y la profundidad de quien la lleva. */
export interface AuraSpot {
  readonly x: number;
  readonly y: number;
  readonly cellWidth: number;
  readonly depth: number;
}

/** Una pieza que gira: su imagen, su tamano entero (en pantalla) y sus vueltas por ciclo. */
interface Spinner {
  readonly image: Phaser.GameObjects.Image;
  readonly size: number;
  readonly alpha: number;
  readonly turns: number;
  /** Cuanto late su tamano y cuantas veces por ciclo. */
  readonly swell: number;
  readonly beats: number;
}

export class ThrottleAura {
  private readonly halo: Phaser.GameObjects.Image;
  private readonly spinners: Spinner[] = [];
  private readonly petals: Phaser.GameObjects.Image[] = [];
  /** Lo que esta tumbado en el suelo: contenedores aplastados, con su pieza girando dentro. */
  private readonly floors: Phaser.GameObjects.Container[] = [];
  private readonly shown = { v: 0 };
  private readonly motes?: Phaser.Time.TimerEvent;
  private readonly clock: Phaser.Tweens.Tween;
  private readonly full: boolean;
  private dim = 1;
  private gone = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    private readonly level: number,
    private readonly at: AuraSpot,
    delayMs = 0,
    private readonly design: ThrottleDesign = THROTTLE_DESIGN,
  ) {
    const { auras, glows } = fx.quality;
    this.full = auras > 0;
    const { x, y } = at;
    this.halo = scene.add
      .image(x, y, TEX.glow)
      .setTint(THROTTLE_LOOK.tint[design])
      .setBlendMode(glows ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL)
      .setDepth(behindAll(y, 0));
    if (design === 'sunflower') this.addSunflower();
    else if (design === 'petals') this.addPetals();
    else this.addGears();
    if (auras >= 2) this.motes = scene.time.addEvent({ delay: fx.ambientDelay(atLevel(THROTTLE_LOOK.moteEveryMs, level)), loop: true, startAt: Math.random() * 200, callback: () => this.riseMote() });
    // Cada una empieza en otro punto de la vuelta: las vecinas no van a compas.
    const phase = Math.random();
    const cycle = { t: 0 };
    this.clock = scene.tweens.add({ targets: cycle, t: 1, duration: THROTTLE_LOOK.cycleMs, repeat: -1, onUpdate: () => this.place((cycle.t + phase) % 1) });
    this.place(phase);
    scene.tweens.add({ targets: this.shown, v: 1, delay: delayMs, duration: THROTTLE_LOOK.enterMs, ease: 'Back.Out' });
  }

  /** Lo que le queda, en ms: al final parpadea cada vez mas deprisa. */
  sync(msLeft: number): void {
    const { warnMs } = THROTTLE_LOOK;
    const p = msLeft / warnMs;
    this.dim = p >= 1 ? 1 : 0.4 + 0.6 * Math.abs(Math.cos((1 - p) * (4 + 5 * (1 - p)) * Math.PI));
  }

  /** Se acaba, o quien la lleva ya no esta: se encoge y se apaga. */
  leave(): void {
    if (this.gone) return;
    this.gone = true;
    this.motes?.remove();
    this.scene.tweens.killTweensOf(this.shown);
    this.scene.tweens.add({ targets: this.shown, v: 0, duration: THROTTLE_LOOK.leaveMs, ease: 'Sine.In', onComplete: () => this.destroy() });
  }

  private destroy(): void {
    this.clock.remove();
    this.halo.destroy();
    for (const petal of this.petals) petal.destroy();
    for (const floor of this.floors) floor.destroy();
    for (const { image } of this.spinners) image.destroy();
  }

  private addSunflower(): void {
    const { sunflower: look } = THROTTLE_LOOK;
    const { x, y, cellWidth: w } = this.at;
    const add = (key: string, size: number, alpha: number, turns: number, over: number) => {
      if (size <= 0) return;
      const image = this.scene.add.image(x, y - look.up * w, key).setDepth(behindAll(y, over));
      this.spinners.push({ image, size: size * w, alpha, turns, swell: 0.05, beats: look.beats });
    };
    if (this.full) {
      add(THROTTLE_TEX.rays, atLevel(look.rays.size, this.level), look.rays.alpha, look.rays.turns, 1);
      add(THROTTLE_TEX.corona, atLevel(look.back.size, this.level), look.back.alpha, look.back.turns, 2);
    }
    add(THROTTLE_TEX.corona, atLevel(look.front.size, this.level), atLevel(look.front.alpha, this.level), look.front.turns, 3);
  }

  private addPetals(): void {
    const { petals: look } = THROTTLE_LOOK;
    const count = atLevel(look.count, this.level);
    for (let i = 0; i < (this.full ? count : Math.ceil(count / 2)); i++) this.petals.push(this.scene.add.image(0, 0, THROTTLE_TEX.petal));
    if (!this.full) return;
    const { size, second, alpha, turns } = look.ribbons;
    this.addFloor(THROTTLE_TEX.ribbon, atLevel(size, this.level), alpha, turns, look.flat, 1);
    this.addFloor(THROTTLE_TEX.ribbon, atLevel(second, this.level), alpha, -turns, look.flat, 2);
  }

  private addGears(): void {
    const { gears: look } = THROTTLE_LOOK;
    const { level } = this;
    const { x, y, cellWidth: w } = this.at;
    const main = atLevel(look.main.size, level);
    this.addFloor(THROTTLE_TEX.gear, main, atLevel(look.main.alpha, level), look.main.turns, look.flat, 3);
    if (!this.full) return;
    this.addFloor(THROTTLE_TEX.ring, atLevel(look.ring.size, level), look.ring.alpha, look.ring.turns, look.flat, 2);
    const small = atLevel(look.small.size, level);
    // Engrana por delante a la derecha: su centro, a la suma de los dos radios.
    const reach = (main + small) * 0.46;
    this.addFloor(THROTTLE_TEX.gear, small, 0.95, look.small.turns, look.flat, 4, { x: Math.cos(0.75) * reach * w, y: Math.sin(0.75) * reach * look.flat * w });
    const crown = atLevel(look.crown.size, level);
    if (crown <= 0) return;
    const image = this.scene.add.image(x, y - look.crown.up * w, THROTTLE_TEX.gear).setDepth(behindAll(y, 1));
    this.spinners.push({ image, size: crown * w, alpha: look.crown.alpha, turns: look.crown.turns, swell: 0.04, beats: look.beats });
  }

  /** Una pieza tumbada en el suelo, girando dentro de su contenedor aplastado. Sin tamano, nada. */
  private addFloor(key: string, size: number, alpha: number, turns: number, flat: number, over: number, off = { x: 0, y: 0 }): void {
    if (size <= 0) return;
    const { x, y, cellWidth: w } = this.at;
    const image = this.scene.add.image(0, 0, key);
    const floor = this.scene.add.container(x + off.x, y + off.y, [image]).setScale(1, flat).setDepth(behindAll(y, over));
    this.floors.push(floor);
    this.spinners.push({ image, size: size * w, alpha, turns, swell: 0.03, beats: 12 });
  }

  /** Coloca todo en el momento `t` (0 a 1) del ciclo. */
  private place(t: number): void {
    const { x, y, cellWidth: w, depth } = this.at;
    const k = this.shown.v;
    const seen = Math.min(1, k) * this.dim;
    const { halo } = THROTTLE_LOOK;
    const glow = atLevel(halo.width, this.level) * w * Math.max(0.01, k);
    this.halo.setDisplaySize(glow, glow * halo.flat).setAlpha(atLevel(halo.alpha, this.level) * (0.7 + 0.3 * beat(t, halo.beats)) * seen);
    for (const { image, size, alpha, turns, swell, beats } of this.spinners) {
      const grown = size * Math.max(0.01, k) * (1 + swell * beat(t, beats));
      image.setDisplaySize(grown, grown).setAlpha(alpha * seen).setRotation(t * turns * Math.PI * 2);
    }
    this.petals.forEach((petal, i) => {
      const spot = petalSpot(this.level, i, t);
      const size = atLevel(THROTTLE_LOOK.petals.size, this.level) * w * spot.scale;
      petal
        .setPosition(x + spot.x * w * k, y + spot.y * w)
        .setDisplaySize(size, size * 0.53)
        .setRotation(spot.angle)
        .setAlpha((spot.front ? 1 : 0.8) * seen)
        .setDepth(spot.front ? depth + 0.05 : depth - 0.42);
    });
  }

  /** Una mota de su color que sube desde los pies (solo en Alto y Ultra). */
  private riseMote(): void {
    if (this.shown.v < 0.5) return;
    const { x, y, cellWidth: w, depth } = this.at;
    const from = { x: x + (Math.random() - 0.5) * w * 0.9, y: y - Math.random() * w * 0.1 };
    const front = Math.random() < 0.4;
    const mote = this.scene.add
      .image(from.x, from.y, TEX.dot)
      .setTint(THROTTLE_LOOK.tint[this.design])
      .setScale((w / 160) * (0.4 + Math.random() * 0.3) * artInv())
      .setAlpha(0)
      .setDepth(depth + (front ? 0.06 : -0.4));
    if (this.fx.quality.glows) mote.setBlendMode(Phaser.BlendModes.ADD);
    const rise = w * (0.7 + this.level * 0.12 + Math.random() * 0.3);
    this.scene.tweens.add({ targets: mote, y: from.y - rise, duration: 900 + Math.random() * 400, ease: 'Sine.Out', onComplete: () => mote.destroy() });
    this.scene.tweens.add({ targets: mote, alpha: 0.95, duration: 220, yoyo: true, hold: 320, ease: 'Sine.InOut' });
  }
}
