/**
 * El cuerpo de Nimda en pantalla (T-094): monta sus piezas (`nimdaArt.ts`) en un contenedor y las pone en postura.
 * `NimdaFigure` lleva los pies en su origen y, en cada fotograma (`pose`), asoma o se mete por la puerta, mueve las patas y las cabezas,
 * muerde y agita las llaves. La usan su vista en la pelea (`NimdaView`) y la de cuando se asoma en la ronda de antes.
 */
import * as Phaser from 'phaser';
import type { Point } from './bugArt';
import { NIMDA_RIGS, NIMDA_SIZE, type NimdaDesign, type NimdaMood, type NimdaPlace, type NimdaRig, type NimdaStance } from './nimdaArt';
import { NIMDA_TEX } from './nimdaTextures';
import { artInv } from './textures';

/** Lo que se mueve en reposo, al andar, al morder y al llamar, en pixeles de diseno y grados. */
const GAIT = {
  /** Asoma desde el centro del hueco, donde es pequeno, hasta su sitio. */
  hole: { x: 14, y: -52, scale: 0.35 },
  /** Mira a un lado y a otro: cada cuanto (ms por radian) y cuanto. */
  look: { ms: 520, rageMs: 230, x: 4, angle: 4 },
  bob: 4,
  leg: { swing: 26, lift: 7, lag: 1.15 },
  bite: { x: 24, y: 18, angle: 12 },
  keys: { ms: 210, idle: 7, call: 34 },
} as const;

export interface NimdaPose {
  /** Cuanto ha salido por la puerta, de 0 (dentro) a 1. Se pasa un poco de 1 al asomarse de golpe. A pie, 1. */
  readonly out: number;
  /** El paso, en radianes, y cuanto anda (0 parado). */
  readonly phase: number;
  readonly walk: number;
  readonly hurt: number;
  /** El mordisco, de 0 a 1. */
  readonly bite: number;
  /** Lo que habla o agita las llaves, de 0 a 1. */
  readonly call: number;
  /** Lo agitado que esta: a pie, 1. */
  readonly rage: number;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export class NimdaFigure {
  readonly holder: Phaser.GameObjects.Container;
  readonly rig: NimdaRig;
  private readonly peekParts: Phaser.GameObjects.Image[];
  private readonly afootParts: Phaser.GameObjects.Image[];
  private readonly torsos: Record<NimdaStance['torso'], Phaser.GameObjects.Image>;
  private readonly heads: Record<'peek' | 'afoot', Phaser.GameObjects.Image[]>;
  private readonly legs: Phaser.GameObjects.Image[];
  private readonly keys: Phaser.GameObjects.Image | null;
  private mood: NimdaMood = 'idle';
  private afoot = false;

  constructor(
    private readonly scene: Phaser.Scene,
    readonly design: NimdaDesign,
    x: number,
    y: number,
  ) {
    this.rig = NIMDA_RIGS[design];
    const inv = artInv();
    const piece = (key: string, size: { width: number; height: number; cx: number; cy: number }) =>
      scene.add.image(0, 0, key).setOrigin(size.cx / size.width, size.cy / size.height).setScale(inv);
    const { peek, afoot } = this.rig;
    const headsOf = (stance: NimdaStance) => stance.heads.map(() => piece(NIMDA_TEX.head(design, 'idle'), NIMDA_SIZE.head));
    this.torsos = { neck: piece(NIMDA_TEX.torso(design, 'neck'), NIMDA_SIZE.neck), body: piece(NIMDA_TEX.torso(design, 'body'), NIMDA_SIZE.body) };
    this.heads = { peek: headsOf(peek), afoot: headsOf(afoot) };
    this.legs = afoot.legs.map((leg) => {
      const image = piece(NIMDA_TEX.leg(design), NIMDA_SIZE.leg).setScale(leg.scale * inv);
      // Las de atras, mas oscuras: con alfa se verian las de delante a traves.
      return leg.back ? image.setTint(0x9a90b4) : image;
    });
    this.keys = afoot.keys ? piece(NIMDA_TEX.keys, NIMDA_SIZE.keys) : null;
    const back = this.legs.filter((_, i) => afoot.legs[i].back);
    const front = this.legs.filter((_, i) => !afoot.legs[i].back);
    // Los cuellos van en el cuerpo: las cabezas de atras se pintan antes, para que la que habla quede por delante de todo.
    this.peekParts = [...this.heads.peek.slice(0, -1), this.torsos.neck, ...this.heads.peek.slice(-1)];
    this.afootParts = [...back, this.torsos.body, ...front, ...this.heads.afoot];
    this.holder = scene.add.container(x, y, [...this.peekParts, ...this.afootParts, ...(this.keys ? [this.keys] : [])]);
    this.stand(false);
  }

  /** Asomado a una puerta (`false`) o a pie. */
  stand(afoot: boolean): void {
    this.afoot = afoot;
    for (const part of this.peekParts) part.setVisible(!afoot);
    for (const part of this.afootParts) part.setVisible(afoot);
    const keys = this.stance().keys;
    this.keys?.setVisible(keys !== null);
  }

  /** Postura del fotograma. */
  pose(p: NimdaPose): void {
    const stance = this.stance();
    const now = this.scene.time.now;
    const { hole, look, bite } = GAIT;
    const lookMs = mix(look.ms, look.rageMs, p.rage);
    const step = Math.sin(p.phase) * p.walk;
    const lift = Math.abs(step) * GAIT.bob;
    const out = this.afoot ? 1 : p.out;
    /** De dentro del hueco a su sitio. Quien es la puerta no sale de ella: se le despierta la cara. */
    const place = (image: Phaser.GameObjects.Image, to: Omit<NimdaPlace, 'scale'>, scale: number) => {
      const from = this.rig.isDoor ? to : hole;
      const grown = this.rig.isDoor ? 1 : mix(hole.scale, 1, out);
      image
        .setPosition(mix(from.x, to.x, out), mix(from.y, to.y, out))
        .setAngle(to.angle)
        .setScale(scale * grown * artInv())
        .setAlpha(Phaser.Math.Clamp(out * 3, 0, 1));
    };
    place(this.torsos[stance.torso], { x: step * 2, y: -lift + p.hurt * 2, angle: 0 }, 1);
    const heads = this.heads[this.afoot ? 'afoot' : 'peek'];
    stance.heads.forEach((head, i) => {
      // Cada cabeza mira a lo suyo; solo la de delante muerde.
      const sway = Math.sin(now / lookMs + i * 1.9);
      const front = i === stance.heads.length - 1 ? 1 : 0.25;
      place(
        heads[i],
        {
          x: head.x + sway * look.x + step * 4 - p.bite * bite.x * front + p.hurt * 8,
          y: head.y - lift * 1.4 + p.bite * bite.y * front - p.call * 8 * front + Math.cos(now / lookMs + i) * 2,
          angle: head.angle + sway * look.angle + step * 3 - p.bite * bite.angle * front + p.hurt * 8,
        },
        head.scale,
      );
    });
    stance.legs.forEach((leg, i) => {
      // Las patas van en oleada, de atras adelante.
      const phase = p.phase * 2 + i * GAIT.leg.lag;
      const up = Math.max(0, Math.cos(phase)) * GAIT.leg.lift * p.walk;
      this.legs[i].setPosition(leg.x + step * 2, leg.y - up).setAngle(Math.sin(phase) * GAIT.leg.swing * p.walk);
    });
    if (this.keys && stance.keys) {
      const { ms, idle, call } = GAIT.keys;
      place(this.keys, { ...stance.keys, angle: Math.sin(now / ms) * (idle + (call - idle) * Math.max(p.call, p.walk * 0.4)) }, 1);
    }
  }

  setFace(mood: NimdaMood): void {
    if (mood === this.mood) return;
    this.mood = mood;
    for (const heads of [this.heads.peek, this.heads.afoot]) {
      heads.forEach((head, i) => {
        // Las demas cabezas no hablan: si la de delante muerde o habla, la miran enfadadas.
        const shown = mood === 'bite' && i < heads.length - 1 ? 'angry' : mood;
        head.setTexture(NIMDA_TEX.head(this.design, shown));
      });
    }
  }

  /** Punto de pantalla de un punto de su dibujo (pixeles de diseno, respecto a los pies). */
  point(p: Point): { x: number; y: number } {
    return { x: this.holder.x + p.x * this.holder.scaleX, y: this.holder.y + p.y * this.holder.scaleY };
  }

  /** Centro de la cabeza que habla, en pantalla: de ahi salen sus efectos. */
  face(): { x: number; y: number } {
    const heads = this.heads[this.afoot ? 'afoot' : 'peek'];
    return this.point(heads[heads.length - 1]);
  }

  /** Donde va el pico de su bocadillo. */
  bubbleAt(): { x: number; y: number } {
    return this.point(this.stance().bubble);
  }

  /** Las piezas que se tinen: el destello del golpe, el quemado y el frenado. */
  tint(color: number | null, mode: Phaser.TintModes = Phaser.TintModes.MULTIPLY): void {
    const back = this.rig.afoot.legs;
    for (const part of [...this.peekParts, ...this.afootParts, ...(this.keys ? [this.keys] : [])]) {
      const leg = this.legs.indexOf(part);
      if (color !== null) part.setTintMode(mode).setTint(color);
      else if (leg >= 0 && back[leg].back) part.setTintMode(Phaser.TintModes.MULTIPLY).setTint(0x9a90b4);
      else part.clearTint();
    }
  }

  /** Caja holgada de su dibujo para el doble clic de la ficha (T-010), en pantalla. */
  contains(x: number, y: number): boolean {
    const { holder } = this;
    if (!holder.active || !holder.visible || holder.scaleX === 0) return false;
    const lx = (x - holder.x) / holder.scaleX;
    const ly = (y - holder.y) / holder.scaleY;
    const box = this.stance().hitBox;
    return lx >= box.left && lx <= box.right && ly >= box.top && ly <= box.bottom;
  }

  private stance(): NimdaStance {
    return this.afoot ? this.rig.afoot : this.rig.peek;
  }
}
