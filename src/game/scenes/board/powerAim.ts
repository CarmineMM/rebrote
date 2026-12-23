/**
 * Lo que se ve al apuntar un poder que se lanza a una casilla (T-021; separado de `BoardScene.ts` en T-081): la granada, con
 * su alcance y la granada fantasma, y el muro de hielo, con sus casillas y sus bloques fantasma. Los ingenios de Ada se
 * apuntan en `DeviceStage` (`deviceStage.ts`). Las reglas son de core: aqui solo se dice que pasara al tocar.
 */
import type * as Phaser from 'phaser';
import { cellCenter, type Cell } from '../../core/board';
import { isDoorOpen } from '../../core/doors';
import { sownAt, type MatchState } from '../../core/match';
import { grenadeAt, grenadeBlocker, iceWallBlocker, iceWallCellsIn, powerLevel } from '../../core/powers';
import { isMolten } from '../../core/smelter';
import { text } from '../../../i18n';
import { drawArea, drawCell, type BoardLabel } from '../../view/boardMarks';
import { grenadeFoot, grenadeScale } from '../../view/grenadeView';
import { iceBlockScale } from '../../view/iceWallView';
import { entityDepth, perspective } from '../../view/layout';
import { plantPlacement } from '../../view/plantView';
import { GRENADE_SIZE, TEX } from '../../view/textures';
import { LOOK } from './look';

/** Lo que la escena presta para apuntar: el resaltado del suelo, la pieza fantasma, los bloques fantasma y el rotulo. */
export interface AimMarks {
  readonly highlight: Phaser.GameObjects.Graphics;
  readonly ghost: Phaser.GameObjects.Image;
  readonly iceGhosts: readonly Phaser.GameObjects.Image[];
  readonly label: BoardLabel;
}

const cellKey = (cell: Cell): string => `${cell.lane},${cell.col}`;

/** Granada: la casilla y su alcance en el suelo (mayor que el de la mina) y la granada fantasma. Puede caer junto a una planta. */
export function aimGrenade(marks: AimMarks, match: MatchState, cell: Cell): void {
  const blocked = grenadeBlocker(match, cell) !== null;
  drawCell(marks.highlight, cell, blocked ? LOOK.highlightBlocked : LOOK.powerColors.grenade, 0.25, 4);
  if (blocked) return;
  drawArea(marks.highlight, cellCenter(cell), grenadeAt(powerLevel(match, 'grenade')).radius, LOOK.powerColors.grenade, 0.1, 2);
  const foot = grenadeFoot(cell);
  const at = perspective.toScreen(foot);
  marks.ghost
    .setTexture(TEX.grenade.idle)
    .setOrigin(0.5, GRENADE_SIZE.footY / GRENADE_SIZE.height)
    .setScale(grenadeScale(perspective.cellWidthAt(foot)))
    .setPosition(at.x, at.y)
    .setDepth(entityDepth(at.y) + 1)
    .setVisible(true);
}

/** Muro de hielo: sus casillas en azul helado con los bloques fantasma; las ocupadas, en rojo, y "Hay algo en medio". */
export function aimIceWall(marks: AimMarks, match: MatchState, cell: Cell): void {
  const cells = iceWallCellsIn(match, cell);
  const blocker = iceWallBlocker(match, cell);
  // Lo que no deja: lo sembrado, la casilla fundida (T-080), una puerta abierta (T-093) o los abrojos de Ada (T-081).
  const taken = (c: Cell) => sownAt(match, c) !== null || isMolten(match, c) || isDoorOpen(match, c) || match.caltrops.some((p) => p.lane === c.lane && p.col === c.col);
  cells.forEach((c, i) => {
    drawCell(marks.highlight, c, taken(c) ? LOOK.highlightBlocked : LOOK.powerColors.iceWall, 0.25, 4);
    const ghost = marks.iceGhosts[i];
    if (blocker !== null || !ghost) return;
    const { screen, cellWidth } = plantPlacement(c);
    ghost.setPosition(screen.x, screen.y).setScale(iceBlockScale(cellWidth)).setDepth(entityDepth(screen.y)).setVisible(true);
  });
  const first = blocker === 'occupied' || blocker === 'molten' ? cells.find(taken) : undefined;
  if (!first) return;
  const { screen, cellWidth } = plantPlacement(first);
  const why = [{ text: isMolten(match, first) ? text().board.molten : text().board.iceBlocked, tone: 'blocked' as const }];
  marks.label.show(`ice:${cellKey(first)}`, why, screen.x, screen.y - cellWidth * 1.12, cellWidth);
}
