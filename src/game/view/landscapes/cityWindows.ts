/**
 * Las ventanas con luz de la ciudad (T-102, LL-02), sin Phaser: donde estan y de que color. Van encima de la textura del
 * terreno (`life.homes` del paisaje, las pinta y anima `homes.ts`), sobre los edificios de `CITY_SKYLINE`, en los huecos de sus
 * ventanas.
 *
 * - **Las habitadas** (`LIVED`): unas pocas, amarillas y con la cortina echada. Se ven desde la ronda 1 y en la portada: es
 *   lo que senala Patty al llegar. No se ve a nadie.
 * - **La calle** (`STREET`): los edificios seguidos que se encienden al caer Sasser, y asi se quedan.
 */
import { WINDOW_GRID, type Building } from './cityBuildings';
import type { LandscapeHomes, LandscapeWindow } from './design';
import { between, pick, seededRandom } from '../random';

/** Amarillos de las ventanas de la calle: calidos, sin nada del verde de ella. */
const YELLOWS = [0xffcf4f, 0xffdb7a, 0xffc23d] as const;

/** Por debajo, lo tapan los arboles de la calle y la acera. */
const LOWEST = 352;

/** Edificios cercanos que forman la calle, contando de izquierda a derecha los que se ven en el diseno (x >= 0). */
const STREET = { from: 2, to: 8 } as const;

/** Parte de las ventanas de la calle que se encienden: alguna sigue apagada, que no todas las casas tienen gente. */
const LIT_SHARE = 0.72;

/** Las habitadas: edificio (como en `STREET`), columna y fila de su ventana, y si su cortina se mueve. */
const LIVED = [
  { building: 1, column: 2, row: 4, stirs: false },
  { building: 3, column: 3, row: 2, stirs: true },
  { building: 5, column: 1, row: 1, stirs: false },
  { building: 6, column: 4, row: 1, stirs: true },
  { building: 8, column: 1, row: 0, stirs: false },
] as const;

/** Lo que crece una ventana habitada sobre el hueco del edificio, por cada lado: que se vea la cortina. */
const LIVED_GROWS = 2;

/** Hueco de una ventana de un edificio cercano. */
function slot(building: Building, column: number, row: number): Pick<LandscapeWindow, 'x' | 'y' | 'width' | 'height'> {
  const { step, width, height } = WINDOW_GRID.near;
  return { x: building.x + WINDOW_GRID.left + column * (step - 2), y: building.top + WINDOW_GRID.top + row * step, width, height };
}

/** Columnas y filas de ventanas que caben a la vista en un edificio cercano. */
function visibleSlots(building: Building): { columns: number; rows: number } {
  const { step, height } = WINDOW_GRID.near;
  return {
    columns: Math.ceil((building.width - WINDOW_GRID.left - WINDOW_GRID.right) / (step - 2)),
    rows: Math.floor((LOWEST - height - building.top - WINDOW_GRID.top) / step) + 1,
  };
}

/** Las ventanas con luz de estos edificios. */
export function cityHomes(skyline: readonly Building[]): LandscapeHomes {
  const near = skyline.filter((b) => !b.far && !b.glitch && b.x >= 0);
  const rand = seededRandom(1020);
  const lived = LIVED.map(({ building, column, row, stirs }) => {
    const at = slot(near[building], column, row);
    return { x: at.x - LIVED_GROWS, y: at.y - LIVED_GROWS, width: at.width + 2 * LIVED_GROWS, height: at.height + 2 * LIVED_GROWS, color: 0xfff0a8, stirs };
  });
  const street = near.slice(STREET.from, STREET.to + 1).map((building) => {
    const { columns, rows } = visibleSlots(building);
    const windows: LandscapeWindow[] = [];
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        if (between(rand, 0, 1) < LIT_SHARE) windows.push({ ...slot(building, column, row), color: pick(rand, YELLOWS) });
      }
    }
    return windows;
  });
  return { lived, street };
}
