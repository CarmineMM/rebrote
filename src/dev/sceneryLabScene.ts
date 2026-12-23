/**
 * Escena de la galeria de los escenarios (T-054, fase 1): solo con `npm run dev`, en `/proposals/escenario.html`. La de los
 * suelos (`FloorLabScene`, T-050), con el tablero del brote 5 encima: la placa reconquistada con cada paisaje alrededor, las
 * mismas plantas, minas y muro, y las tropas de Michelangelo con su tinte (Marmol blanco, T-053): Copycat, acorazado,
 * escupidor (que escupe), Minstrel (que recita), Skipper saltando y Lurker oculto. El jardin de siempre sale con su cesped
 * y las tropas sin tinte, para comparar. No la ve el jugador: sus textos van en espanol sin `src/i18n/`.
 */
import { ENEMIES } from '../game/config/balance';
import { createAmbience } from '../game/view/ambience';
import { RECLAIMED_FLOOR } from '../game/view/floors/reclaimed';
import { LANDSCAPE_DESIGNS } from '../game/view/landscapes/catalog';
import { CITY_SCENERY, GARDEN_SCENERY, type Scenery } from '../game/view/scenery';
import { FloorLabScene, type FloorLabData, type FoeSpot } from './floorLabScene';

export const SCENERY_LAB = 'scenery-lab';

export interface SceneryLabData extends FloorLabData {
  /** Paisaje que se ensena (`LANDSCAPE_DESIGNS`). */
  landscape: string;
}

const MICHELANGELO = 'michelangelo' as const;

/** Las tropas del brote 5 (B5-01), cada una en su sitio: el escupidor, a su distancia de la mina de hielo para escupirle. */
const TROOPS: readonly FoeSpot[] = [
  { kind: 'copycat', lane: 0, x: 6.2, level: 2, variant: MICHELANGELO },
  { kind: 'minstrel', lane: 0, x: 8.15, level: 1, variant: MICHELANGELO, role: 'verse' },
  { kind: 'copycatArmored', lane: 1, x: 6.6, level: 5, variant: MICHELANGELO },
  { kind: 'copycatSpitter', lane: 2, x: 3.5 + ENEMIES.copycatSpitter.range - 0.05, level: 4, variant: MICHELANGELO, role: 'spit' },
  { kind: 'skipper', lane: 3, x: 7.4, level: 5, variant: MICHELANGELO },
  { kind: 'lurker', lane: 4, x: 6.6, level: 3, variant: MICHELANGELO },
];

/** Las mismas, sin tinte, para el jardin de siempre (alli son las de Elk Cloner y Brain). */
const HOME_TROOPS: readonly FoeSpot[] = TROOPS.map(({ variant: _variant, ...spot }) => spot);

/** El escenario que se ensena: el jardin con su cesped, o un paisaje de afuera con la placa reconquistada. */
export function labScenery(landscapeId: string, grid: Scenery['grid']): Scenery {
  const landscape = LANDSCAPE_DESIGNS.find((l) => l.id === landscapeId) ?? LANDSCAPE_DESIGNS[0];
  if (landscape.id === GARDEN_SCENERY.landscape.id) return GARDEN_SCENERY;
  if (landscape.id === CITY_SCENERY.landscape.id) return { ...CITY_SCENERY, grid };
  return { id: `lab-${landscape.id}`, landscape, floor: RECLAIMED_FLOOR, grid };
}

export class SceneryLabScene extends FloorLabScene {
  constructor() {
    super(SCENERY_LAB);
  }

  private get landscapeId(): string {
    return (this.data$ as Partial<SceneryLabData>).landscape ?? LANDSCAPE_DESIGNS[0].id;
  }

  protected override createScenery(): void {
    this.ambience = createAmbience(this, this.quality, { scenery: labScenery(this.landscapeId, this.data$.grid) });
  }

  protected override foeSpots(): readonly FoeSpot[] {
    return this.landscapeId === GARDEN_SCENERY.landscape.id ? HOME_TROOPS : TROOPS;
  }
}
