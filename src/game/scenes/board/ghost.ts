/**
 * Lo fantasma que se ve bajo la carta elegida (`showGhost`; T-118, antes en `BoardScene.ts`): la disparadora, la mina, el muro, el artilugio o la
 * antiaerea, medio transparente, donde quedara al sembrarlo. Solo coloca la imagen; si cabe o no lo dicen las reglas.
 */
import type * as Phaser from 'phaser';
import type { Cell } from '../../core/board';
import { isSideKind } from '../../core/gadgets';
import { cardElement, type CardId } from '../../core/match';
import type { Upgrades } from '../../core/workshop';
import { entityDepth } from '../../view/layout';
import { mineScale } from '../../view/mineView';
import { plantPlacement } from '../../view/plantView';
import { MINE_SIZE, SHOOTER_SIZE, WALL_SIZE, mineTexture, shooterTexture, wallTexture } from '../../view/textures';
import { wallScale } from '../../view/wallView';
import { carriedGadget, gadgetFootX } from './gadgetStage';

/** Pone `ghost` en `cell` con el aspecto de lo que siembra `card`, con las mejoras de la partida. */
export function showGhost(ghost: Phaser.GameObjects.Image, cell: Cell, card: CardId, upgrades: Upgrades): void {
  const { screen, scale, cellWidth } = plantPlacement(cell);
  const element = cardElement(card);
  if (isSideKind(card)) {
    const look = carriedGadget(card, upgrades);
    ghost.setTexture(look.texture).setOrigin(gadgetFootX(card), look.footY).setScale(look.scaleFor(cellWidth));
  } else if (element === 'shield') {
    ghost.setTexture(wallTexture(0)).setOrigin(WALL_SIZE.footX / WALL_SIZE.width, WALL_SIZE.footY / WALL_SIZE.height).setScale(wallScale(cellWidth));
  } else if (element) {
    ghost.setTexture(mineTexture(element, false)).setOrigin(0.5, MINE_SIZE.footY / MINE_SIZE.height).setScale(mineScale(cellWidth));
  } else {
    ghost.setTexture(shooterTexture(1)).setOrigin(0.5, SHOOTER_SIZE.footY / SHOOTER_SIZE.height).setScale(scale);
  }
  ghost.setPosition(screen.x, screen.y).setDepth(entityDepth(screen.y)).setVisible(true);
}
