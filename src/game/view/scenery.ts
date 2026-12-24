/**
 * Escenario (T-054): donde se juega un brote. Un paisaje alrededor (`landscapes/`) y un suelo del tablero (`floors/`), con
 * sus columnas (SU-03). Va en la textura del terreno (`registerLand`), que se pinta al montar el decorado (`createAmbience`).
 *
 * `SCENERY_OF_ACT` (un acto nuevo no compila sin el suyo), `sceneryOf` (el de un brote) y `coverScenery` (el de la
 * portada). El jardin (`GARDEN_SCENERY`) es el de los brotes 1 a 4, el catalogo y las galerias; afuera
 * (`OUTSIDE_SCENERY`, brotes 5 a 9), el campo abierto con la placa reconquistada; y la ciudad (`CITY_SCENERY`, desde el 10,
 * T-097), con su calle de asfalto y raices.
 */
import { actOf, reachedAct, type ActId } from '../core/acts';
import type { OutbreakId } from '../core/outbreaks';
import { FLOOR, FLOOR_GRID } from './boardFloor';
import { ASPHALT_FLOOR } from './floors/asphalt';
import type { FloorDesign, FloorGrid } from './floors/design';
import { RECLAIMED_FLOOR } from './floors/reclaimed';
import { CITY_LANDSCAPE } from './landscapes/city';
import type { LandscapeDesign } from './landscapes/design';
import { FIELD_LANDSCAPE } from './landscapes/field';
import { GARDEN_LANDSCAPE } from './landscapes/garden';

export interface Scenery {
  readonly id: string;
  readonly landscape: LandscapeDesign;
  readonly floor: FloorDesign;
  readonly grid: FloorGrid;
}

/** El jardin del refugio: el de siempre, el de la defensa (brotes 1 a 4). Tambien el del catalogo y las galerias (ES5-05). */
export const GARDEN_SCENERY: Scenery = { id: 'garden', landscape: GARDEN_LANDSCAPE, floor: FLOOR, grid: FLOOR_GRID };

/**
 * Afuera: el del viaje, desde el brote 5. La placa reconquistada de T-050 (decidido por Carmine) y el campo abierto,
 * la propuesta C de T-054 (ES5-01, cerrada con la recomendacion el 9 dic 2026). La propuesta A (la ciudad que se recupera) es
 * la del acto siguiente; la B (el cementerio de maquinas) se compara en `/proposals/escenario.html`: cambiar de paisaje es cambiar `landscape`.
 */
export const OUTSIDE_SCENERY: Scenery = { id: 'outside', landscape: FIELD_LANDSCAPE, floor: RECLAIMED_FLOOR, grid: 'hinted' };

/** La ciudad que se recupera: el del tercer acto, desde el brote 10 (T-097). El asfalto con raices, elegido por Carmine (TA-02). */
export const CITY_SCENERY: Scenery = { id: 'city', landscape: CITY_LANDSCAPE, floor: ASPHALT_FLOOR, grid: 'hinted' };

/** Escenario de cada acto de la historia (ES5-02, `ACTS`). Un acto nuevo no compila sin el suyo. */
export const SCENERY_OF_ACT: Readonly<Record<ActId, Scenery>> = {
  defense: GARDEN_SCENERY,
  journey: OUTSIDE_SCENERY,
  city: CITY_SCENERY,
};

/** Escenario de un brote: el de su acto. Rejugar el brote 1 con el 5 vencido sigue siendo el jardin del refugio. */
export const sceneryOf = (outbreak: OutbreakId): Scenery => SCENERY_OF_ACT[actOf(outbreak)];

/** Escenario de la portada para un jugador con estos jefes vencidos (ES5-03, a): el del acto al que ha llegado. */
export const coverScenery = (defeated: readonly string[]): Scenery => SCENERY_OF_ACT[reachedAct(defeated)];

/** La calle de la ciudad ya esta encendida para un jugador con estos jefes vencidos (T-102): desde que cae Sasser, para siempre. */
export const streetAwake = (defeated: readonly string[]): boolean => defeated.includes('sasser' satisfies OutbreakId);
