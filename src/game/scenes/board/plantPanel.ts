/**
 * Panel de lo seleccionado en el tablero (`plantPanelOf`; T-064, antes en `BoardScene.ts`): la disparadora con su nivel y lo
 * que cuesta subirla, el muro que se puede arrancar (T-046) o la ballesta de Ada, que no sube y se desmonta. Con mejoras
 * del Taller (T-073), la ballesta dice sus pasos. Lo pinta React (`LevelPanel`); aqui se arma con las reglas de core y los
 * puntos de la pagina donde se apoya.
 */
import type { Cell } from '../../core/board';
import { crossbowAt, levelUpOffer, plantAt, uprootRefund, wallAt, type MatchState } from '../../core/match';
import { isUnlocked } from '../../core/rounds';
import { hasUpgrades, upgradeStep, upgradeSteps } from '../../core/workshop';
import type { PagePoint, PlantPanel } from '../../EventBus';
import { medalTier, showsMedal } from '../../view/levelMedal';
import type { ScreenPoint } from '../../view/perspective';
import { plantPlacement } from '../../view/plantView';
import { cellKey } from './state';
import { LOOK } from './look';

/**
 * Panel de lo sembrado en `cell`, con sus pies en pantalla en `foot`, o null si no lleva: una disparadora con algo que
 * hacer (subir o arrancar), un muro que se puede arrancar o una ballesta, que siempre lo abre (dice "Sin nivel (de
 * momento)" y, si ya se puede arrancar, trae "Desmontar", BA-04).
 */
export function plantPanelOf(match: MatchState, cell: Cell, foot: ScreenPoint, toPage: (x: number, y: number) => PagePoint): PlantPanel | null {
  const plant = plantAt(match, cell);
  const crossbow = crossbowAt(match, cell) !== null;
  const uproot = uprootRefund(match, cell);
  const offer = plant && isUnlocked(match, 'levelUp') ? levelUpOffer(match, cell) : null;
  const open = plant ? offer !== null || uproot !== null : crossbow || (wallAt(match, cell) !== null && uproot !== null);
  if (!open) return null;
  const { cellWidth } = plantPlacement(cell);
  const level = plant?.shooter.level ?? 1;
  return {
    id: cellKey(cell),
    subject: plant ? 'shooter' : crossbow ? 'crossbow' : 'wall',
    level,
    medalTier: plant && showsMedal(level) ? medalTier(level) : null,
    levelUp: offer && {
      cap: offer.cap,
      capRaisedAt: offer.capRaisedAt === null ? null : offer.capRaisedAt + 1,
      cost: offer.cost,
      multiplier: offer.multiplier,
      affordable: offer.blocker === null,
    },
    uproot,
    steps:
      crossbow && hasUpgrades(match.upgrades)
        ? { cord: upgradeStep(match.upgrades, 'cord'), cordMax: upgradeSteps('cord'), bolt: upgradeStep(match.upgrades, 'bolt'), boltMax: upgradeSteps('bolt') }
        : null,
    above: toPage(foot.x, foot.y - cellWidth * LOOK.panelAbove),
    below: toPage(foot.x, foot.y + cellWidth * LOOK.panelBelow),
    right: toPage(foot.x + cellWidth * LOOK.panelSide.x, foot.y - cellWidth * LOOK.panelSide.y),
    left: toPage(foot.x - cellWidth * LOOK.panelSide.x, foot.y - cellWidth * LOOK.panelSide.y),
  };
}
