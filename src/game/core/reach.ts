/**
 * A quien no le llega nada: en el aire a mitad de un salto, volando, bajo tierra, entre puertas o tras una azotea.
 *
 * T-117, antes en `combat.ts`, que lo vuelve a exportar. Saltar y volar son dos reglas: quien salta esta arriba un momento y cae
 * (`isAirborne`); quien vuela esta arriba hasta que algo lo tumba (`isAloft`, en `flyers.ts`). A quien vuela le dan la antiaerea (T-118), el Tirachinas (T-126) y la traca de Ada (T-120), que
 * es la unica que tambien da a quien salta.
 */
import type { Enemy } from './combat';
import { isBehindDoor, type DoorFight } from './doorFight';
import type { Dive } from './diveFight';
import { isAloft } from './flyers';
import { isBehindRoof, type RoofFight } from './roofFight';
import { isFlying, type Statue } from './sleepers';

/**
 * En el aire, a mitad de un salto (Creeper, T-008, o el Skipper, T-038): no le dan las balas ni las minas, y las plantas no
 * le apuntan. Una tropa que vuela (Dropper, T-117) no salta: para ella, `flies`.
 */
export function isAirborne(enemy: Pick<Enemy, 'jump' | 'hop'> & { readonly statue?: Statue | null }): boolean {
  return enemy.jump?.stage === 'air' || enemy.hop?.stage === 'air' || isFlying(enemy);
}

/** Bajo tierra, a mitad de su retirada (Morris, T-051): pasa de un carril a otro. */
export function isBuried(enemy: Pick<Enemy, 'retreat'>): boolean {
  return enemy.retreat?.stage === 'burrow';
}

type Reachable = Pick<Enemy, 'kind' | 'jump' | 'hop' | 'retreat'> & { readonly statue?: Statue | null; readonly doorFight?: DoorFight | null; readonly roof?: RoofFight | null; readonly dive?: Dive | null };

/** Donde no le llega ni la traca (T-120): bajo tierra, entre puerta y puerta o tras una azotea. */
export function isSheltered(enemy: Reachable): boolean {
  return isBuried(enemy) || isBehindDoor(enemy) || isBehindRoof(enemy);
}

/**
 * Fuera de alcance: en el aire (`isAirborne`), volando (`isAloft`, T-117; Slammer, mientras no este en el suelo, T-123), bajo tierra (`isBuried`), entre puerta y puerta (T-094) o
 * tras una azotea (T-110). No le dan las balas, los virotes, la rueda ni los abrojos, no lo detectan ni le alcanzan las minas ni la
 * granada, las plantas no le apuntan (a quien vuela, si la antiaerea y el Tirachinas) y el muro de hielo no lo mueve.
 */
export function isOutOfReach(enemy: Reachable): boolean {
  return isAirborne(enemy) || isAloft(enemy) || isSheltered(enemy);
}
