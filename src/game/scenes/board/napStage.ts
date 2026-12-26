/**
 * Lo que duerme, en la escena del tablero (T-110): `NapStage` lo lleva del estado (`napLeft`, `core/nap.ts`) a la pantalla, tambien al
 * cargar la partida: su burbuja (`NapView`) y la postura de la planta o de la ballesta. Va dentro de `RoofStage`. No decide nada.
 */
import type * as Phaser from 'phaser';
import type { Cell } from '../../core/board';
import type { MatchState } from '../../core/match';
import { napLeft, napLength } from '../../core/nap';
import type { Effects } from '../../view/effects';
import { NapView, registerNapTextures } from '../../view/napView';
import { cellKey } from './state';

/** Lo que la vista de algo sembrado sabe hacer al dormirse. */
export interface Sleepy {
  setAsleep(asleep: boolean): void;
}

export class NapStage {
  private readonly naps = new Map<string, NapView>();

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    /** La vista de lo que dispara en una casilla, si la hay. */
    private readonly sown: (cell: Cell) => Sleepy | undefined,
  ) {
    registerNapTextures(scene);
  }

  /** En cada fotograma. La postura se pide siempre: la vista puede ser otra (recolocada, fusionada). */
  sync(match: MatchState, animate = true): void {
    const total = napLength(match);
    match.plants.forEach((row, lane) =>
      row.forEach((sown, col) => {
        const cell = { lane, col };
        const key = cellKey(cell);
        const left = napLeft(sown);
        this.sown(cell)?.setAsleep(left > 0);
        const nap = this.naps.get(key);
        if (left <= 0) {
          nap?.leave();
          this.naps.delete(key);
          return;
        }
        const view = nap ?? new NapView(this.scene, this.fx, cell, animate);
        this.naps.set(key, view);
        view.sync(left, total);
      }),
    );
  }
}
