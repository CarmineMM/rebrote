/**
 * Las once propuestas de las tropas de la ciudad juntas (T-091), por tropa y en el orden de sus letras (`CITY_TROOPS`), con el
 * nombre que se propone para cada una (TC-06). Las ensena la galeria `/proposals/bichos.html`; el juego aun no las usa: las
 * elegidas (`chosen`) entran con T-098 y, la que dispara de lejos, con el brote 11.
 */
import { ARMORED_DESIGNS } from './armoredArt';
import { COMMON_DESIGNS } from './commonArt';
import { CITY_ROLES, type CityDesignId, type CityRole, type CityTroopDesign } from './design';
import { SPOTTER_DESIGNS } from './spotterArt';
import { SPRAYER_DESIGNS } from './sprayerArt';

export interface CityTroop {
  readonly role: CityRole;
  /** Lo que es, en espanol, para la galeria. */
  readonly title: string;
  /** El nombre que se propone, igual en los dos idiomas (TC-06). */
  readonly proposedName: string;
  /** La decision que la elige, en la task. */
  readonly decision: string;
  readonly designs: readonly CityTroopDesign[];
  /** La que eligio Carmine el 23 dic 2026: es la que entra en el juego. */
  readonly chosen: CityDesignId;
}

export const CITY_TROOPS: Readonly<Record<CityRole, CityTroop>> = {
  common: { role: 'common', title: 'La común', proposedName: 'Capper', decision: 'TC-02', designs: COMMON_DESIGNS, chosen: 'capAnt' },
  armored: { role: 'armored', title: 'La acorazada', proposedName: 'Lid', decision: 'TC-03', designs: ARMORED_DESIGNS, chosen: 'lidShell' },
  sprayer: { role: 'sprayer', title: 'La que dispara', proposedName: 'Sprayer', decision: 'TC-04', designs: SPRAYER_DESIGNS, chosen: 'pumpSpider' },
  spotter: { role: 'spotter', title: 'La que dispara de lejos', proposedName: 'Spotter', decision: 'TC-05', designs: SPOTTER_DESIGNS, chosen: 'lampMantis' },
};

export const CITY_DESIGNS: readonly CityTroopDesign[] = CITY_ROLES.flatMap((role) => CITY_TROOPS[role].designs);

export function cityDesign(id: CityDesignId): CityTroopDesign {
  const design = CITY_DESIGNS.find((d) => d.id === id);
  if (!design) throw new Error(`No hay una propuesta de la ciudad con el id ${id}`);
  return design;
}
