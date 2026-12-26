/**
 * Lo que dice una casilla especial, fundida o con una puerta abierta, al apuntarla (T-080, T-093).
 *
 * `showBlocked`, por que ahi no se siembra; `relocateTexts`, lo que hace recolocar encima: reparar la una y cerrar o empujar la otra (regla 19).
 */
import type { Cell } from '../../core/board';
import { holdsDoors } from '../../core/doorFight';
import { isDoorOpen } from '../../core/doors';
import type { MatchState, PlayBlocker } from '../../core/match';
import { isMolten } from '../../core/smelter';
import { text } from '../../../i18n';
import type { BoardLabel } from '../../view/boardMarks';
import { perspective } from '../../view/layout';
import { cellKey } from './state';

/** Con una carta sobre `cell`: el rotulo de por que no cabe si la casilla esta fundida o tiene una puerta; si no, ninguno. */
export function showBlocked(label: BoardLabel, blocker: PlayBlocker | null, cell: Cell): void {
  if (blocker !== 'molten' && blocker !== 'door') {
    label.hide();
    return;
  }
  const foot = { x: cell.col + 0.5, y: cell.lane + 0.6 };
  const at = perspective.toScreen(foot);
  const cellWidth = perspective.cellWidthAt(foot);
  label.show(`${blocker}:${cellKey(cell)}`, [{ text: text().board[blocker], tone: 'blocked' }], at.x, at.y - cellWidth * 0.7, cellWidth);
}

/** Lo que se dice al recolocar en `to`: con la disparadora encima y al soltarla. `he`, si es el Tirachinas (T-111). Repara la casilla fundida (0.31.4) y cierra la puerta (PU-05); las de Nimda, en su pelea, las empuja (T-094). */
export function relocateTexts(match: MatchState, to: Cell, he = false): { here: string; done: string } {
  const { board } = text();
  if (isMolten(match, to)) return { here: board.repairHere, done: board.repaired };
  if (isDoorOpen(match, to) && holdsDoors(match)) return { here: board.pushDoorHere, done: board.doorPushed };
  if (isDoorOpen(match, to)) return { here: board.shutDoorHere, done: board.doorShut };
  return { here: board.relocateHere, done: board.relocated(he) };
}
