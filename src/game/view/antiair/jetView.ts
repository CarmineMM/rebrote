/**
 * Lo que lanza la antiaerea (T-118, `JetView`): una rafaga de espinas que sale del cepo, se abre un poco, sigue a su blanco y rebota al dar.
 *
 * Sigue al tiro del estado (`Jet`) en `sync`; no decide nada: las reglas son de `core/antiair.ts`. Cuantas son y como vuelan lo dice su diseno (`volley`).
 */
import * as Phaser from 'phaser';
import { ANTIAIR } from '../../config/balance';
import type { Jet } from '../../core/antiair';
import type { Effects } from '../effects';
import { DEPTH } from '../layout';
import type { ScreenPoint } from '../perspective';
import { antiairScale, antiairUnit } from './antiairView';
import { ANTIAIR_DESIGNS, ANTIAIR_LOOK } from './catalog';
import { volleyPoint, volleyTurn } from './design';
import { ANTIAIR_TEX } from './textures';

/** Al dar: el anillo, en anchos de casilla. */
const SPLASH = 0.8;
const VOLLEY = ANTIAIR_DESIGNS[ANTIAIR_LOOK].volley;

export class JetView {
  private readonly shots: readonly Phaser.GameObjects.Image[];
  private to: ScreenPoint;

  /** Sale de `from`, en pantalla, hacia `to`. */
  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    jet: Jet,
    private readonly from: ScreenPoint,
    to: ScreenPoint,
    private readonly cellWidth: number,
  ) {
    this.to = to;
    const { width, height, cx, cy } = VOLLEY.part;
    this.shots = Array.from({ length: VOLLEY.count }, (_, i) =>
      scene.add
        .image(from.x, from.y, ANTIAIR_TEX.shot)
        .setOrigin(cx / width, cy / height)
        .setScale(antiairScale(cellWidth) * (1 - i * VOLLEY.shrink))
        .setDepth(DEPTH.pollen - 1)
        .setVisible(false),
    );
    this.sync(jet, to);
  }

  /** `to`, donde esta ahora su blanco; null si ya no se ve: sigue hacia donde estaba. */
  sync(jet: Jet, to: ScreenPoint | null): void {
    if (to) this.to = to;
    const flown = 1 - jet.ms / ANTIAIR.flightMs;
    this.shots.forEach((shot, i) => {
      const at = volleyPoint(VOLLEY, i, flown, this.from, this.to, antiairUnit(this.cellWidth));
      shot.setVisible(at !== null);
      if (at) shot.setPosition(at.x, at.y).setRotation(volleyTurn(VOLLEY, i, at.heading, this.scene.time.now / 1000));
    });
  }

  /** Da a su blanco: un anillo, unas hojas y las espinas que rebotan girando. */
  hit(): void {
    const { x, y } = this.to;
    this.fx.leaves(x, y, 4);
    this.fx.ring(x, y, this.cellWidth * SPLASH, 0xffd98a, DEPTH.pollen - 0.5, 240, 0.9);
    this.shots.forEach((shot, i) => {
      const side = i - (this.shots.length - 1) / 2;
      shot.setVisible(true).setPosition(x, y);
      this.scene.tweens.add({ targets: shot, x: x + side * this.cellWidth * 0.34, angle: shot.angle + (side || 1) * 320, duration: 380, ease: 'Quad.Out' });
      this.scene.tweens.add({ targets: shot, y: y + this.cellWidth * (0.42 - Math.abs(side) * 0.1), alpha: 0, duration: 380, ease: 'Back.In', onComplete: () => shot.destroy() });
    });
  }

  /** Su blanco ya no esta: las espinas pierden fuerza y caen. */
  lost(): void {
    for (const shot of this.shots) {
      this.scene.tweens.add({ targets: shot, y: shot.y + this.cellWidth * 0.4, angle: shot.angle + 90, alpha: 0, duration: 280, ease: 'Quad.In', onComplete: () => shot.destroy() });
    }
  }
}
