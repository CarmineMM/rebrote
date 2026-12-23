/**
 * La marea de Code Red en el cesped (T-089): `TideShore`. En la pleamar hay una orilla granate con espuma en la ultima columna, que
 * empuja con cada oleada (`surge`); en la bajamar no hay agua. Al cambiar, un frente de espuma barre el cesped entero: entra por la
 * derecha al subir y se retira por ella al bajar, y a su paso las tropas ganan o pierden su color (`stageAt`).
 *
 * Es solo aspecto: la marea sale del estado (`RoundState.tide`). Un trozo de orilla por carril (`tideArt.ts`), pegado al suelo.
 */
import type * as Phaser from 'phaser';
import { BOARD } from '../config/balance';
import type { Tide, TideStage } from '../core/tide';
import { CODE_RED_TEX } from './codeRedTextures';
import type { Effects } from './effects';
import { DEPTH, perspective } from './layout';
import { TIDE_SIZE } from './tideArt';

/** Medidas en casillas y ms. */
const SHORE = {
  /** Donde esta la orilla en la pleamar y donde se esconde en la bajamar. */
  high: BOARD.columns - 0.35,
  hidden: BOARD.columns + 2.6,
  /** Lo que se mece y cada cuanto. */
  sway: 0.09,
  swayMs: 700,
  /** Lo que empuja cada oleada de tropas y lo que tarda en volver. */
  surge: 1.5,
  surgeMs: 900,
  /** El frente que barre el cesped al cambiar. */
  sweep: { from: BOARD.columns + 1.2, to: -0.6, ms: { high: 850, low: 1_000 } },
  alpha: 0.95,
} as const;

interface Value {
  v: number;
}

export class TideShore {
  private readonly shore: Phaser.GameObjects.Image[];
  private readonly front: Phaser.GameObjects.Image[];
  private stage: TideStage | null = null;
  private readonly shoreX: Value = { v: SHORE.hidden };
  private readonly push: Value = { v: 0 };
  /** Por donde va el frente al cambiar la marea, o null si no hay cambio en marcha. */
  private sweepX: Value | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
  ) {
    const strip = () => Array.from({ length: BOARD.lanes }, () => this.piece());
    this.shore = strip();
    this.front = strip();
  }

  /** Sigue a la marea en cada fotograma. Sin `animate` (al cargar), se pone de golpe. */
  sync(tide: Tide | null, animate: boolean): void {
    const stage = tide?.stage ?? null;
    if (stage !== this.stage) {
      const first = this.stage === null;
      this.stage = stage;
      const to = stage === 'high' ? SHORE.high : SHORE.hidden;
      this.scene.tweens.killTweensOf(this.shoreX);
      if (animate) this.scene.tweens.add({ targets: this.shoreX, v: to, duration: 900, delay: stage === 'high' && !first ? 500 : 0, ease: 'Sine.InOut' });
      else this.shoreX.v = to;
      // Al salir el jefe la marea ya sube: solo llega la orilla. Los demas cambios barren el cesped.
      if (animate && stage && !first) this.sweep(stage);
    }
    const now = this.scene.time.now;
    const wet = this.shoreX.v < SHORE.hidden - 0.05;
    this.shore.forEach((image, lane) => {
      image.setVisible(wet);
      if (wet) this.put(image, lane, this.shoreX.v - this.push.v * SHORE.surge + Math.sin(now / SHORE.swayMs + lane * 0.9) * SHORE.sway, SHORE.alpha);
    });
    const { sweepX } = this;
    this.front.forEach((image, lane) => {
      image.setVisible(sweepX !== null);
      if (!sweepX) return;
      // Entra y sale fundido por los dos lados del cesped.
      const alpha = Math.min(1, Math.max(0, (sweepX.v - SHORE.sweep.to) / 1.2));
      this.put(image, lane, sweepX.v + Math.sin(now / 160 + lane * 1.3) * 0.12, alpha);
    });
  }

  /** Como esta la marea en la columna `x`, contando el frente que pasa: a su paso cambian de color las tropas. */
  stageAt(x: number): TideStage | null {
    if (!this.stage || !this.sweepX) return this.stage;
    // El agua esta siempre a la derecha del frente: al subir, lo que ya cubrio; al bajar, lo que aun no se ha retirado.
    return x >= this.sweepX.v ? 'high' : 'low';
  }

  /** Una oleada de tropas: la orilla empuja hacia dentro y vuelve. */
  surge(): void {
    if (this.stage !== 'high') return;
    this.scene.tweens.killTweensOf(this.push);
    this.push.v = 0;
    this.scene.tweens.add({ targets: this.push, v: 1, duration: SHORE.surgeMs * 0.35, ease: 'Quad.Out', yoyo: true, hold: 60 });
    this.spray(SHORE.high);
  }

  /** Va a cambiar: la orilla salpica. */
  warn(): void {
    this.spray(this.stage === 'high' ? SHORE.high : BOARD.columns + 0.4);
  }

  private sweep(stage: TideStage): void {
    const { from, to, ms } = SHORE.sweep;
    if (this.sweepX) this.scene.tweens.killTweensOf(this.sweepX);
    const value: Value = { v: stage === 'high' ? from : to };
    this.sweepX = value;
    this.scene.tweens.add({
      targets: value,
      v: stage === 'high' ? to : from,
      duration: ms[stage],
      ease: stage === 'high' ? 'Sine.Out' : 'Sine.In',
      onComplete: () => {
        if (this.sweepX === value) this.sweepX = null;
      },
    });
  }

  private spray(x: number): void {
    for (let lane = 0; lane < BOARD.lanes; lane++) {
      const at = perspective.toScreen({ x, y: lane + 0.5 });
      this.fx.mist(at.x, at.y, 1);
    }
  }

  private piece(): Phaser.GameObjects.Image {
    const { width, edge } = TIDE_SIZE.shore;
    return this.scene.add
      .image(0, 0, CODE_RED_TEX.shore)
      .setOrigin(edge / width, 0)
      .setDepth(DEPTH.groundFx + 0.5)
      .setVisible(false);
  }

  /** Un trozo de orilla en el carril `lane`, con el borde en la columna `x`. */
  private put(image: Phaser.GameObjects.Image, lane: number, x: number, alpha: number): void {
    const top = perspective.toScreen({ x, y: lane });
    const bottom = perspective.toScreen({ x, y: lane + 1 });
    const cell = perspective.cellWidthAt({ x, y: lane + 0.5 });
    image
      .setPosition((top.x + bottom.x) / 2, top.y)
      .setDisplaySize(cell * (TIDE_SIZE.shore.width / 160), bottom.y - top.y + 1)
      .setAlpha(alpha);
  }
}
