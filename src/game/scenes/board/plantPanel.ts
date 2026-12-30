/**
 * Panel de lo seleccionado en el tablero (`plantPanelOf`; T-064, antes en `BoardScene.ts`). La disparadora sale con su nivel y lo que cuesta
 * subirla; el muro se puede arrancar (T-046); un artilugio (T-064, T-111) no sube y se desmonta, y dice el nivel de sus dos mejoras (T-073); la
 * antiaerea (T-118) tampoco sube, dice el suyo y se arranca. Dormida por Blaster (T-110), lo que le queda. Lo pinta React (`LevelPanel`); aqui
 * Cubierta con el paraguas (T-119), cuanto aguanta aun. Aqui
 * se arma con las reglas de core y los puntos de la pagina donde se apoya.
 */
import { antiairLevel } from '../../core/antiair';
import type { Cell } from '../../core/board';
import { isGadget, type GadgetKind } from '../../core/gadgets';
import { antiairAt, plantAt, sownAt, wallAt, type MatchState } from '../../core/match';
import { mountStatus } from '../../core/mounts';
import { levelUpOffer, uprootRefund } from '../../core/sownActions';
import { napLeft } from '../../core/nap';
import { isUnlocked } from '../../core/unlocks';
import { upgradeLevel, upgradeStep, type UpgradeId } from '../../core/workshop';
import type { PagePoint, PlantPanel } from '../../EventBus';
import { medalTier, showsMedal } from '../../view/levelMedal';
import type { ScreenPoint } from '../../view/perspective';
import { plantPlacement } from '../../view/plantView';
import { cellKey } from './state';
import { LOOK } from './look';

/** Las dos mejoras de cada artilugio, en el orden en que se dicen. */
const GADGET_UPGRADES: Readonly<Record<GadgetKind, readonly [UpgradeId, UpgradeId]>> = { crossbow: ['cord', 'bolt'], slingshot: ['fork', 'vine'] };

/**
 * Panel de lo sembrado en `cell`, con sus pies en pantalla en `foot`, o null si no lleva: una disparadora con algo que
 * hacer (subir o arrancar), un muro que se puede arrancar, o un artilugio o la antiaerea, que siempre lo abren (dicen su nivel
 * o el de sus mejoras y, si ya se puede arrancar, trae "Desmontar", BA-04).
 */
export function plantPanelOf(match: MatchState, cell: Cell, foot: ScreenPoint, toPage: (x: number, y: number) => PagePoint): PlantPanel | null {
  const plant = plantAt(match, cell);
  const sown = sownAt(match, cell);
  const gadget = isGadget(sown) ? sown.kind : null;
  const levelOf = (id: UpgradeId) => upgradeLevel(upgradeStep(match.upgrades, id));
  const antiair = antiairAt(match, cell) !== null;
  const uproot = uprootRefund(match, cell);
  const offer = plant && isUnlocked(match, 'levelUp') ? levelUpOffer(match, cell) : null;
  const open = plant ? offer !== null || uproot !== null : gadget !== null || antiair || (wallAt(match, cell) !== null && uproot !== null);
  if (!open) return null;
  const { cellWidth } = plantPlacement(cell);
  const level = antiair ? antiairLevel(match.upgrades) : (plant?.shooter.level ?? 1);
  const napMs = napLeft(sown);
  return {
    id: cellKey(cell),
    subject: plant ? 'shooter' : antiair ? 'antiair' : (gadget ?? 'wall'),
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
    upgradeLevels: gadget && [levelOf(GADGET_UPGRADES[gadget][0]), levelOf(GADGET_UPGRADES[gadget][1])],
    mount: mountStatus(match, sown),
    napSeconds: napMs > 0 ? Math.ceil(napMs / 1000) : null,
    above: toPage(foot.x, foot.y - cellWidth * LOOK.panelAbove),
    below: toPage(foot.x, foot.y + cellWidth * LOOK.panelBelow),
    right: toPage(foot.x + cellWidth * LOOK.panelSide.x, foot.y - cellWidth * LOOK.panelSide.y),
    left: toPage(foot.x - cellWidth * LOOK.panelSide.x, foot.y - cellWidth * LOOK.panelSide.y),
  };
}
