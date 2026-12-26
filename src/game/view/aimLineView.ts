/**
 * La linea de luz de quien apunta de lejos (T-108), en pantalla: `AimLineView` tiende una linea fina de su farola a la casilla que
 * apunta, con una mirilla en el suelo y un aro que se cierra sobre ella hasta que dispara. Es el aviso: dice a donde va y cuanto
 * le queda, sin color y sin parpadear.
 *
 * Si un escudo la tapa, la linea acaba en el y la mirilla se corre a su casilla antes del disparo: se ve que ya no llega. Al
 * disparar, la linea se enciende entera y revienta donde acaba. No decide nada: donde acaba lo dice `snipeEnd` (`core/snipe.ts`).
 * La usa Spotter; `thickness` es para quien la tenga mas gorda (Blaster, T-110).
 */
import * as Phaser from 'phaser';
import type { Cell } from '../core/board';
import { AIM_COLORS, AIM_TEX } from './aimLineArt';
import type { Effects } from './effects';
import { DEPTH, entityDepth, perspective } from './layout';
import { cellBox } from './slagView';

export const AIM_LOOK = {
  /** Grosor de la linea con su borde, en casillas: al empezar y a punto de disparar. */
  width: [0.055, 0.085],
  alpha: [0.72, 1],
  /** La mirilla, respecto a la casilla, y el aro: de donde sale y donde se cierra. */
  mark: 1.12,
  ring: [1.75, 0.76],
  /** A que altura del suelo acaba, en casillas: en lo que apunta y en el escudo que la tapa, por su cara de delante. */
  height: 0.2,
  shield: { height: 0.42, ahead: 0.22 },
  /** Lo que tarda en tenderse, en correrse a otra casilla y en apagarse. */
  growMs: 220,
  slideMs: 140,
  releaseMs: 160,
  /** El disparo: lo que engorda la linea y lo que tarda en irse. */
  shot: { width: 0.34, ms: 220 },
} as const;

interface Spot {
  readonly x: number;
  readonly y: number;
}

/** Donde acaba: la mirilla en el suelo, el final de la linea y lo que mide ahi la casilla. */
interface End {
  readonly ground: Spot;
  readonly tip: Spot;
  readonly width: number;
  readonly height: number;
}

const lerp = Phaser.Math.Linear;
const mix = (a: Spot, b: Spot, t: number): Spot => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });

function endAt(cell: Cell, blocked: boolean): End {
  const box = cellBox(cell);
  const lift = blocked ? AIM_LOOK.shield.height : AIM_LOOK.height;
  const foot = perspective.toScreen({ x: cell.col + 0.5 + (blocked ? AIM_LOOK.shield.ahead : 0), y: cell.lane + 0.62 });
  return { ground: { x: box.x, y: box.y }, tip: { x: foot.x, y: foot.y - box.width * lift }, width: box.width, height: box.height };
}

export class AimLineView {
  private readonly line: Phaser.GameObjects.Image;
  private readonly mark: Phaser.GameObjects.Image;
  private readonly ring: Phaser.GameObjects.Image;
  /** Lo que se ha tendido (0 a 1) y lo que se ha corrido de `before` a `end`. */
  private readonly grow: { v: number };
  private readonly slide = { v: 1 };
  private key = '';
  private before: End | null = null;
  private end: End | null = null;
  private done = false;

  /** Con `animate`, la linea se tiende desde la farola; sin el (al cargar la partida), sale ya puesta. */
  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    animate: boolean,
    private readonly thickness = 1,
  ) {
    // Por encima de tropas, plantas y matas, y por debajo de las monedas y los textos.
    this.line = scene.add.image(0, 0, AIM_TEX.line).setOrigin(0, 0.5).setDepth(DEPTH.droppedCoins - 2).setVisible(false);
    this.mark = scene.add.image(0, 0, AIM_TEX.mark).setDepth(DEPTH.highlight + 1).setVisible(false);
    this.ring = scene.add.image(0, 0, AIM_TEX.ring).setDepth(DEPTH.highlight + 1.1).setVisible(false);
    this.grow = { v: animate ? 0 : 1 };
    if (animate) scene.tweens.add({ targets: this.grow, v: 1, duration: AIM_LOOK.growMs, ease: 'Cubic.Out' });
  }

  /** En cada fotograma: cuanto lleva apuntado (0 a 1), de donde sale y la casilla donde acabaria ahora; `blocked`, en un escudo. */
  sync(charge: number, from: Spot, cell: Cell, blocked: boolean): void {
    if (this.done) return;
    const key = `${cell.lane}:${cell.col}:${blocked}`;
    if (key !== this.key) {
      this.before = this.end;
      this.end = endAt(cell, blocked);
      this.key = key;
      this.scene.tweens.killTweensOf(this.slide);
      this.slide.v = this.before ? 0 : 1;
      if (this.before) this.scene.tweens.add({ targets: this.slide, v: 1, duration: AIM_LOOK.slideMs, ease: 'Cubic.Out' });
    }
    const end = this.end as End;
    const was = this.before ?? end;
    const t = this.slide.v;
    const { v: grown } = this.grow;
    const ground = mix(was.ground, end.ground, t);
    const thick = lerp(AIM_LOOK.width[0], AIM_LOOK.width[1], charge) * this.thickness * end.width;
    this.stretch(from, mix(from, mix(was.tip, end.tip, t), grown), thick, lerp(AIM_LOOK.alpha[0], AIM_LOOK.alpha[1], charge));
    const ring = lerp(AIM_LOOK.ring[0], AIM_LOOK.ring[1], charge);
    this.lay(this.mark, ground, end, AIM_LOOK.mark * (0.6 + 0.4 * grown), grown);
    this.lay(this.ring, ground, end, ring, grown * (0.55 + 0.45 * charge));
  }

  /** Dispara a `cell`: la linea se enciende y revienta ahi; si no habia nada (`hit`), levanta tierra. */
  fire(from: Spot, cell: Cell, hit: boolean, blocked: boolean): void {
    if (this.done) return;
    this.finish();
    const { scene, fx, line, mark } = this;
    const { tip, ground, width, height } = endAt(cell, blocked);
    this.stretch(from, tip, AIM_LOOK.shot.width * this.thickness * width, 1);
    scene.tweens.add({ targets: line, displayHeight: 1, alpha: 0, duration: AIM_LOOK.shot.ms, ease: 'Cubic.Out', onComplete: () => line.destroy() });
    this.ring.destroy();
    this.lay(mark, ground, { ground, tip, width, height }, AIM_LOOK.mark, 1);
    scene.tweens.add({ targets: mark, scaleX: mark.scaleX * 1.35, scaleY: mark.scaleY * 1.35, alpha: 0, duration: AIM_LOOK.shot.ms, ease: 'Quad.Out', onComplete: () => mark.destroy() });
    const depth = entityDepth(ground.y) + 40;
    fx.glow(from.x, from.y, width * 0.7, AIM_COLORS.glow, depth, 200);
    if (!hit) {
      fx.dirt(ground.x, ground.y, 10);
      fx.groundRing(ground.x, ground.y, width * 0.95, height * 0.95, AIM_COLORS.glow, DEPTH.highlight + 1, 360, 0.9);
      return;
    }
    fx.glow(tip.x, tip.y, width * 1.1, AIM_COLORS.glow, depth, 280);
    fx.ring(tip.x, tip.y, width * (blocked ? 0.6 : 0.8), AIM_COLORS.glow, depth + 1, 260, 0.95);
    fx.sparkles(tip.x, tip.y, blocked ? 8 : 5);
  }

  /** Cayo mientras apuntaba, o la partida acabo: se apaga sin disparar. */
  release(): void {
    if (this.done) return;
    this.finish();
    const parts = [this.line, this.mark, this.ring];
    this.scene.tweens.add({ targets: parts, alpha: 0, duration: AIM_LOOK.releaseMs, onComplete: () => parts.forEach((part) => part.destroy()) });
  }

  private finish(): void {
    this.done = true;
    this.scene.tweens.killTweensOf([this.grow, this.slide]);
  }

  private stretch(from: Spot, to: Spot, thick: number, alpha: number): void {
    const [dx, dy] = [to.x - from.x, to.y - from.y];
    this.line
      .setVisible(true)
      .setPosition(from.x, from.y)
      .setRotation(Math.atan2(dy, dx))
      .setDisplaySize(Math.max(1, Math.hypot(dx, dy)), Math.max(1, thick))
      .setAlpha(alpha);
  }

  /** En el suelo de la casilla, aplastada como ella; `size`, respecto a lo que mide. */
  private lay(image: Phaser.GameObjects.Image, at: Spot, end: End, size: number, alpha: number): void {
    image.setVisible(true).setPosition(at.x, at.y).setDisplaySize(Math.max(1, end.width * size), Math.max(1, end.height * size)).setAlpha(alpha);
  }
}
