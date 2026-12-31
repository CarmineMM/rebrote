/**
 * Lo que dice una casilla especial, fundida o con una puerta abierta, al apuntarla (T-080, T-093).
 *
 * `showBlocked`, por que ahi no se siembra; `relocateTexts`, lo que hace recolocar encima: reparar la una y cerrar o empujar la otra (regla 19).
 */
import type { Cell } from '../../core/board';
import { holdsDoors } from '../../core/doorFight';
import { isDoorOpen } from '../../core/doors';
import type { CardId, MatchState, PlayBlocker } from '../../core/match';
import { isMolten } from '../../core/smelter';
import { text } from '../../../i18n';
import type { BoardLabel, LabelLine } from '../../view/boardMarks';
import { perspective } from '../../view/layout';
import { antiairNote } from './dropTexts';
import { cellKey } from './state';

/** Con la carta `card` sobre `cell`: el rotulo de por que no cabe si la casilla esta fundida, tiene una puerta o una antiaerea, que no se infunde (T-118), o con el paraguas, si no hay que cubrir o ya lo lleva entero (T-119); si no, ninguno. */
export function showBlocked(label: BoardLabel, match: MatchState, blocker: PlayBlocker | null, cell: Cell, card: CardId): void {
  const says = blocker === 'molten' || blocker === 'door' || blocker === 'covered' || blocker === 'no-piece';
  const line: LabelLine | null = says ? { text: text().board[blocker], tone: 'blocked' } : antiairNote(match, cell, card);
  if (!line) {
    label.hide();
    return;
  }
  const foot = { x: cell.col + 0.5, y: cell.lane + 0.6 };
  const at = perspective.toScreen(foot);
  const cellWidth = perspective.cellWidthAt(foot);
  label.show(`${line.text}:${cellKey(cell)}`, [line], at.x, at.y - cellWidth * (line.text === text().board.antiairNoInfuse || blocker === 'covered' ? 1.05 : 0.7), cellWidth);
}

/** Lo que se dice al recolocar en `to`: con la disparadora encima y al soltarla. `he`, si es el Tirachinas (T-111) o el atrapamoscas (T-118). Repara la casilla fundida (0.31.4) y cierra la puerta (PU-05); las de Nimda, en su pelea, las empuja (T-094). */
export function relocateTexts(match: MatchState, to: Cell, he = false): { here: string; done: string } {
  const { board } = text();
  if (isMolten(match, to)) return { here: board.repairHere, done: board.repaired };
  if (isDoorOpen(match, to) && holdsDoors(match)) return { here: board.pushDoorHere, done: board.doorPushed };
  if (isDoorOpen(match, to)) return { here: board.shutDoorHere, done: board.doorShut };
  return { here: board.relocateHere, done: board.relocated(he) };
}
