/**
 * A toda marcha en la escena del tablero (T-106): apuntarla, usarla y llevar sus auras. `ThrottleStage` enciende desde el
 * estado (`MatchState.throttle`) un aura en cada disparadora y cada ballesta, tambien al recrear la escena y en lo que se siembra
 * mientras dura; al usarlo, una onda recorre el jardin de izquierda a derecha con "¡A toda marcha!" en grande; en los ultimos
 * segundos parpadean, y al acabarse se apagan. Lo que le queda se lee en su boton del panel.
 *
 * No decide nada: las reglas son de `core/throttle.ts`. El aura, `view/throttleAura.ts`.
 */
import type * as Phaser from 'phaser';
import { BOARD } from '../../config/balance';
import type { Cell } from '../../core/board';
import { isFiringPiece } from '../../core/gadgets';
import type { MatchState } from '../../core/match';
import { powerLevel } from '../../core/powers';
import { goFullThrottle, throttleBlocker } from '../../core/throttle';
import { text } from '../../../i18n';
import { drawCell, type BoardLabel } from '../../view/boardMarks';
import type { Effects } from '../../view/effects';
import { entityDepth, perspective } from '../../view/layout';
import { plantPlacement } from '../../view/plantView';
import { ThrottleAura } from '../../view/throttleAura';
import { LOOK } from './look';
import { cellKey } from './state';

/** Ritmo de la onda que lo enciende: lo que tarda en pasar de una columna a la siguiente, y de un carril a otro. */
const WAVE = { perColMs: 80, perLaneMs: 30, text: { color: '#fff6c8', stroke: '#8a4200', fontSize: 72 } } as const;

export class ThrottleStage {
  private readonly auras = new Map<string, ThrottleAura>();

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    match: MatchState,
  ) {
    this.sync(match);
  }

  /** En cada fotograma: lleva aura todo lo que dispara mientras dura, y solo eso. `waving`: se acaba de usar, y se encienden en onda. */
  sync(match: MatchState, waving = false): void {
    const { throttle } = match;
    if (!throttle && this.auras.size === 0) return;
    const lit = new Set<string>();
    if (throttle) {
      match.plants.forEach((row, lane) =>
        row.forEach((sown, col) => {
          if (!isFiringPiece(sown)) return;
          const key = cellKey({ lane, col });
          lit.add(key);
          let aura = this.auras.get(key);
          if (!aura) {
            aura = this.light({ lane, col }, powerLevel(match, 'fullThrottle'), waving ? col * WAVE.perColMs + lane * WAVE.perLaneMs : 0);
            this.auras.set(key, aura);
          }
          aura.sync(throttle.ms);
        }),
      );
    }
    for (const [key, aura] of this.auras) {
      if (lit.has(key)) continue;
      aura.leave();
      this.auras.delete(key);
    }
  }

  /** Lo pone en marcha si se puede y devuelve la partida nueva; null si no (no gasta nada). */
  use(match: MatchState): MatchState | null {
    if (throttleBlocker(match) !== null) return null;
    const next = goFullThrottle(match);
    this.sync(next, true);
    const { x, y } = perspective.toScreen({ x: BOARD.columns / 2, y: BOARD.lanes / 2 });
    this.fx.floatText(text().board.fullThrottle, x, y, WAVE.text);
    return next;
  }

  /** Lo que pasara al tocar `cell`: se marca todo lo que dispara; si no hay nada, la casilla en rojo y el porque. */
  aim(match: MatchState, cell: Cell, highlight: Phaser.GameObjects.Graphics, label: BoardLabel): void {
    if (throttleBlocker(match) === 'no-plant') {
      drawCell(highlight, cell, LOOK.highlightBlocked, 0.25, 4);
      const { screen, cellWidth } = plantPlacement(cell);
      label.show(`throttle:${cellKey(cell)}`, [{ text: text().board.nothingShoots, tone: 'blocked' }], screen.x, screen.y - cellWidth * 1.12, cellWidth);
      return;
    }
    match.plants.forEach((row, lane) => row.forEach((sown, col) => isFiringPiece(sown) && drawCell(highlight, { lane, col }, LOOK.powerColors.fullThrottle, 0.3, 4)));
  }

  private light(cell: Cell, level: number, delayMs: number): ThrottleAura {
    const { screen, cellWidth } = plantPlacement(cell);
    const depth = entityDepth(screen.y);
    if (delayMs > 0 || cell.col === 0) {
      this.scene.time.delayedCall(delayMs, () => this.fx.glow(screen.x, screen.y - cellWidth * 0.45, cellWidth * 1.3, LOOK.powerColors.fullThrottle, depth + 0.7, 420));
    }
    return new ThrottleAura(this.scene, this.fx, level, { ...screen, cellWidth, depth }, delayMs);
  }
}
