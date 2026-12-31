/**
 * Que se senala en el tablero en cada paso de un tour de ayuda (T-013, ADR-0012). Solo elige casillas con el estado y
 * las reglas de core: no decide nada del juego ni pinta. La escena las pasa a coordenadas de la pagina (`TourBoard`).
 *
 * Sin Phaser y con test. `tourCells` elige una casilla libre para sembrar o para una mina, una disparadora, una que se
 * pueda infundir, una mina y su destino, y dos que se puedan fusionar.
 */
import { BOARD } from '../config/balance';
import type { Cell } from '../core/board';
import { antiairAt, cardPlay, crossbowAt, mineAt, plantAt, slingshotAt, sownAt, wallAt, type MatchState } from '../core/match';
import { mountOf } from '../core/mounts';
import { elementDragBlocker, elementInfusionTargets, fusionTargets } from '../core/sownActions';
import type { ElementType, MineElement } from '../core/plants';
import { iceWallCellsIn, relocateTargets } from '../core/powers';
import { caltropsCells, caltropsTaken } from '../core/devices';

export interface TourCells {
  /** Casilla libre para sembrar una disparadora: la mas a la izquierda del carril del centro (o del mas cercano). */
  sowCell: Cell | null;
  /** Casilla libre para una mina: algo adelantada, por donde llegaran los gusanos. */
  mineCell: Cell | null;
  /** Una disparadora (para tocarla, subirla de nivel o ver su ficha). */
  shooter: Cell | null;
  /** Disparadora que se puede infundir con una carta de elemento (fuego, y si no, hielo). */
  infusable: Cell | null;
  /** Mina que espera y disparadora a la que puede infundir arrastrandola (T-009). */
  mineInfusion: { mine: Cell; target: Cell } | null;
  /** Dos disparadoras que se pueden fusionar: la que se arrastra y la de destino. */
  fusion: { from: Cell; to: Cell } | null;
  /** Una mina de cada elemento (la recien sembrada, para contar como explota). */
  mines: Record<MineElement, Cell | null>;
  /**
   * Casilla libre para un muro (T-024): justo delante de una disparadora, en su carril, para que la proteja; sin
   * disparadoras, una algo adelantada como la de la mina.
   */
  wallCell: Cell | null;
  /** Un muro sembrado (T-024). */
  wall: Cell | null;
  /** Disparadora que se puede infundir con la carta de escudo (T-024). */
  shieldInfusable: Cell | null;
  /** Muro sembrado y disparadora a la que se puede llevar para infundirle escudo (T-037). */
  wallInfusion: { wall: Cell; target: Cell } | null;
  /** Casilla libre a la que llevar la disparadora de `shooter` con el poder de recolocar (T-021): la mas cercana. */
  relocateTo: Cell | null;
  /** Donde lanzar la granada (T-021): algo adelantada, por donde llegan los enemigos, en el carril del centro. */
  grenadeCell: Cell;
  /** Donde poner el muro de hielo (T-021): una casilla con sus tres casillas libres, algo adelantada. */
  iceWallCell: Cell | null;
  /** Una ballesta montada (T-064): la primera de izquierda a derecha, para senalarla con su carril. */
  crossbow: Cell | null;
  /** Casilla libre para un Tirachinas (T-111): con algo sembrado delante, en su carril, cuanto mas atras mejor; sin nada, la de atras del centro. */
  slingshotCell: Cell | null;
  /** Un Tirachinas montado, para senalarlo con su carril. */
  slingshot: Cell | null;
  /** Una antiaerea sembrada (T-118), para senalarla con los carriles que cubre. */
  antiair: Cell | null;
  /** Una pieza sin paraguas que se puede cubrir (T-119): antes una disparadora que un artilugio. */
  coverable: Cell | null;
  /** Una pieza con su paraguas puesto. */
  covered: Cell | null;
  /** Donde echar a rodar la rueda dentada (T-081): la primera casilla del carril del centro; la rueda recorre el carril entero. */
  wheelCell: Cell;
  /** Donde tirar los abrojos (T-081): como el muro de hielo, una casilla con sus tres casillas libres, algo adelantada. */
  caltropsCell: Cell | null;
  /** Donde lanzar la traca (T-120): como la granada, por delante de las plantas y en el carril del centro. Alcanza las casillas de alrededor. */
  firecrackerCell: Cell;
}

/** Columnas preferidas para lanzar la granada o poner el muro de hielo: por delante de las plantas. */
const POWER_COLUMNS = [6, 5, 7, 4, 8, 3, 2, 1, 0] as const;

/** Carriles del centro hacia fuera (2, 1, 3, 0, 4): lo senalado queda en mitad del cesped. */
export function lanesFromCenter(lanes: number = BOARD.lanes): number[] {
  const middle = (lanes - 1) / 2;
  return Array.from({ length: lanes }, (_, i) => i).sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle) || a - b);
}

/** Columnas preferidas para una mina: algo por delante de las plantas, sin llegar al borde. */
const MINE_COLUMNS = [5, 6, 4, 7, 3, 8, 2, 1, 0] as const;

/** Todas las casillas, carril a carril desde el centro y, en cada uno, en el orden de columnas dado. */
function cellsInOrder(columns: readonly number[]): Cell[] {
  return lanesFromCenter().flatMap((lane) => columns.map((col) => ({ lane, col })));
}

const LEFT_TO_RIGHT = Array.from({ length: BOARD.columns }, (_, col) => col);

function firstCell(columns: readonly number[], test: (cell: Cell) => boolean): Cell | null {
  return cellsInOrder(columns).find(test) ?? null;
}

/** Lo que conviene senalar ahora mismo para cada paso. */
export function tourCells(state: MatchState): TourCells {
  const free = (cell: Cell) => sownAt(state, cell) === null;
  const shooter = (cell: Cell) => plantAt(state, cell) !== null;
  const infusableWith = (element: ElementType) => (cell: Cell) => {
    const play = cardPlay(state, element, cell);
    return play.action === 'infuse' && play.blocker === null;
  };

  const coverable = (cell: Cell) => {
    const play = cardPlay(state, 'umbrella', cell);
    return play.action === 'cover' && play.blocker === null && mountOf(sownAt(state, cell)) === null;
  };

  /** Lo sembrado solo (`isElement`) que ya se puede llevar a una disparadora, con la mas cercana a la que infundir. */
  const infusionFrom = (isElement: (cell: Cell) => boolean): { from: Cell; target: Cell } | null => {
    for (const from of cellsInOrder(LEFT_TO_RIGHT)) {
      if (!isElement(from) || elementDragBlocker(state, from) !== null) continue;
      const target = nearest(from, elementInfusionTargets(state, from));
      if (target) return { from, target };
    }
    return null;
  };
  const fromMine = infusionFrom((cell) => mineAt(state, cell) !== null);
  const mineInfusion: TourCells['mineInfusion'] = fromMine && { mine: fromMine.from, target: fromMine.target };
  const fromWall = infusionFrom((cell) => wallAt(state, cell) !== null);
  const wallInfusion: TourCells['wallInfusion'] = fromWall && { wall: fromWall.from, target: fromWall.target };

  let fusion: TourCells['fusion'] = null;
  for (const from of cellsInOrder(LEFT_TO_RIGHT)) {
    if (!shooter(from)) continue;
    const to = nearest(from, fusionTargets(state, from));
    if (to) {
      fusion = { from, to };
      break;
    }
  }

  const mineOf = (element: MineElement) => firstCell(LEFT_TO_RIGHT, (cell) => mineAt(state, cell)?.element === element);
  const mineCell = firstCell(MINE_COLUMNS, free);

  const firstShooter = firstCell(LEFT_TO_RIGHT, shooter);

  // Delante de una disparadora: la primera casilla libre a su derecha, en su carril, antes de que haya otra cosa sembrada.
  let wallCell: Cell | null = null;
  for (const at of cellsInOrder(LEFT_TO_RIGHT)) {
    if (!shooter(at)) continue;
    const ahead = { lane: at.lane, col: at.col + 1 };
    if (ahead.col < BOARD.columns && free(ahead)) {
      wallCell = ahead;
      break;
    }
  }

  const sheltered = (cell: Cell) => free(cell) && LEFT_TO_RIGHT.some((col) => col > cell.col && !free({ lane: cell.lane, col }));

  return {
    sowCell: firstCell(LEFT_TO_RIGHT, free),
    mineCell,
    shooter: firstShooter,
    infusable: firstCell(LEFT_TO_RIGHT, infusableWith('fire')) ?? firstCell(LEFT_TO_RIGHT, infusableWith('ice')),
    mineInfusion,
    fusion,
    mines: { fire: mineOf('fire'), ice: mineOf('ice') },
    wallCell: wallCell ?? mineCell,
    wall: firstCell(LEFT_TO_RIGHT, (cell) => wallAt(state, cell) !== null),
    shieldInfusable: firstCell(LEFT_TO_RIGHT, infusableWith('shield')),
    wallInfusion,
    relocateTo: firstShooter ? nearest(firstShooter, relocateTargets(state, firstShooter)) : null,
    grenadeCell: firstCell(POWER_COLUMNS, () => true) as Cell,
    iceWallCell: firstCell(POWER_COLUMNS, (cell) => iceWallCellsIn(state, cell).every(free)),
    crossbow: firstCell(LEFT_TO_RIGHT, (cell) => crossbowAt(state, cell) !== null),
    slingshotCell: firstCell(LEFT_TO_RIGHT, sheltered) ?? firstCell(LEFT_TO_RIGHT, free),
    slingshot: firstCell(LEFT_TO_RIGHT, (cell) => slingshotAt(state, cell) !== null),
    antiair: firstCell(LEFT_TO_RIGHT, (cell) => antiairAt(state, cell) !== null),
    coverable: firstCell(LEFT_TO_RIGHT, (cell) => shooter(cell) && coverable(cell)) ?? firstCell(LEFT_TO_RIGHT, coverable),
    covered: firstCell(LEFT_TO_RIGHT, (cell) => mountOf(sownAt(state, cell)) !== null),
    wheelCell: { lane: lanesFromCenter()[0], col: 0 },
    caltropsCell: firstCell(POWER_COLUMNS, (cell) => caltropsCells(cell).every((c) => !caltropsTaken(state, c))),
    firecrackerCell: { lane: lanesFromCenter()[0], col: POWER_COLUMNS[0] },
  };
}

/** La casilla mas cercana a `from` (en casillas), o null si no hay ninguna. */
function nearest(from: Cell, cells: readonly Cell[]): Cell | null {
  let best: Cell | null = null;
  let bestDistance = Infinity;
  for (const cell of cells) {
    const distance = Math.hypot(cell.lane - from.lane, cell.col - from.col);
    if (distance < bestDistance) {
      best = cell;
      bestDistance = distance;
    }
  }
  return best;
}
