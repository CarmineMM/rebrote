/**
 * Los carriles que cubre la antiaerea en el tablero (T-118, `markCover`), al llevar su carta o tenerla elegida.
 */
import type * as Phaser from 'phaser';
import { BOARD } from '../../config/balance';
import { antiairLanes } from '../../core/antiair';
import type { Cell } from '../../core/board';
import type { CardId, Sown } from '../../core/match';
import { drawLanes } from '../../view/boardMarks';

/** El amarillo de su flor: no se confunde con el verde de "aqui cabe" ni con el rojo. */
const COVER = { color: 0xffe14a, fill: 0.13, line: 3 } as const;

/** Marca los carriles que cubre (o cubrira) la que esta en `cell`: tres, o dos en los de fuera. Con `piece`, solo si es ella. */
export function markCover(graphics: Phaser.GameObjects.Graphics, cell: Cell, piece: CardId | Sown['kind'] | null | undefined): void {
  if (piece !== 'antiair') return;
  const lanes = antiairLanes(cell.lane);
  drawLanes(graphics, lanes[0], lanes[lanes.length - 1] + 1, BOARD.columns, COVER.color, COVER.fill, COVER.line);
}
