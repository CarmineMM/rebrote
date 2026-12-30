/**
 * Lo que el jugador hace en el Laboratorio de Patty, en el Taller de Ada y en el Refugio (`useLabActions`). Fabricar y
 * mejorar inventos, llevarlos o dejarlos y subir el nivel base (T-022, T-023) o el de la antiaerea (T-118); mejorar los artilugios (T-073) y fabricar y
 * mejorar los ingenios (T-081); ampliar el
 * sitio, montar puestos, mover a la gente y recoger el cesto (T-075); ver lo nuevo y enviar a alguien a otro refugio
 * (T-076); investigar en la mesa de Patty y Ada (T-083) y mejorar alli el Tirachinas (T-113). Cada accion lee y escribe el progreso del jugador en
 * el acto (dos clics seguidos nunca cobran dos veces) y se lo pasa a quien lo ensena.
 */
import { useMemo } from 'react';
import type { DeviceId, InventionId, PowerId } from '../game/core/powers';
import type { ResearchId } from '../game/core/research';
import type { SlingshotUpgradeId, WorkshopUpgradeId } from '../game/core/workshop';
import { playerProgress, type Progress, type ShopResult } from '../game/progress';
import type { RefugeActions } from './refuge/RefugePanel';

export interface LabActions extends RefugeActions {
  /** Fabricar un invento; true si se pudo (con las semillas que hay y sin tenerlo). */
  readonly buyPower: (id: InventionId) => boolean;
  /** Mejorar un invento un nivel; true si se pudo. */
  readonly upgradePower: (id: InventionId) => boolean;
  /** Vivero (T-023): un paso mas de nivel base de la disparadora; true si se pudo. */
  readonly buyBaseLevel: () => boolean;
  /** Laboratorio de Patty (T-118): sube un nivel la antiaerea; true si se pudo. */
  readonly upgradeAntiair: () => boolean;
  /** Llevar o dejar un invento o un ingenio en el siguiente brote (T-022, T-04, T-081). */
  readonly toggleCarried: (id: PowerId) => void;
  /** Taller de Ada (T-073): un paso mas de una mejora, pagado con engranajes; true si se pudo. */
  readonly buyUpgrade: (id: WorkshopUpgradeId) => boolean;
  /** Taller de Ada (T-081): fabrica el ingenio `id` con engranajes; true si se pudo. */
  readonly buildDevice: (id: DeviceId) => boolean;
  /** Taller de Ada (0.31.0): sube un nivel el ingenio `id` con engranajes; true si se pudo. */
  readonly upgradeDevice: (id: DeviceId) => boolean;
  /** Taller de Ada (T-119): sube un nivel el paraguas con engranajes; true si se pudo. */
  readonly upgradeUmbrella: () => boolean;
  /** Mesa de investigacion (T-083): investiga `id` con semillas; true si se pudo. */
  readonly doResearch: (id: ResearchId) => boolean;
  /** Mesa de investigacion (T-113): un paso mas de la horquilla o de la liana del Tirachinas; true si se pudo. */
  readonly upgradeSlingshot: (id: SlingshotUpgradeId) => boolean;
}

/** Las acciones, que dejan el progreso nuevo en `setProgress`. Lo que no se pudo no cambia nada. */
export function useLabActions(setProgress: (progress: Progress) => void): LabActions {
  return useMemo(() => {
    const apply = (result: ShopResult) => {
      setProgress(result.progress);
      return result.changed;
    };
    return {
      buyPower: (id) => apply(playerProgress.buyPower(id)),
      upgradePower: (id) => apply(playerProgress.upgradePower(id)),
      buyBaseLevel: () => apply(playerProgress.buyBaseLevel()),
      upgradeAntiair: () => apply(playerProgress.upgradeAntiair()),
      toggleCarried: (id) => void apply(playerProgress.toggleCarried(id)),
      buyUpgrade: (id) => apply(playerProgress.buyUpgrade(id)),
      buildDevice: (id) => apply(playerProgress.buildDevice(id)),
      upgradeDevice: (id) => apply(playerProgress.upgradeDevice(id)),
      upgradeUmbrella: () => apply(playerProgress.upgradeUmbrella()),
      doResearch: (id) => apply(playerProgress.doResearch(id)),
      upgradeSlingshot: (id) => apply(playerProgress.buySlingshotUpgrade(id)),
      growRoom: () => apply(playerProgress.growRoom()),
      addPost: (id) => apply(playerProgress.addPost(id)),
      moveSurvivor: (from, to) => apply(playerProgress.moveSurvivor(from, to)),
      collectBasket: () => apply(playerProgress.collectBasket()),
      collectBox: () => apply(playerProgress.collectBox()),
      seeRefuge: () => void apply(playerProgress.seeRefuge()),
      sendAway: (spot, gift, seen) => apply(playerProgress.sendAway(spot, gift, seen)),
    };
  }, [setProgress]);
}
