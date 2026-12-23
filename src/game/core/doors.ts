/**
 * Las puertas en el cesped, el rasgo del brote 9 (T-093): donde se marcan, donde se abren, quien sale por ellas y como se cierran.
 * PU-01 a PU-05, cerradas por Carmine el 23 dic 2026.
 *
 * - **Marcada** (PU-01, PU-03): al empezar la preparacion se eligen los carriles al azar, todos distintos; la columna y cuantas, en
 *   el guion (`RoundScript.doors`). Se ve desde el principio.
 * - **Sembrar delante la empuja** (PU-02, PU-04): marcada, su casilla no se guarda, sale del tablero de ahora (`doorCell`): la
 *   primera libre desde su columna hacia la derecha. Por eso se mueve en el acto al sembrar o arrancar, y nunca cae sobre nada.
 * - **Abierta:** al empezar el ataque se queda donde este (`openDoors`) y su casilla queda ocupada: ni se siembra, ni se monta, ni
 *   caben el muro de hielo o los abrojos (`isDoorOpen`). Las tropas de sus grupos salen por el centro de la casilla (`doorExit`).
 * - **Cerrada:** si su carril no tenia sitio o si se recoloca una planta encima (PU-05, `shutDoor`). Entonces sus tropas salen por la
 *   derecha. Al acabar la ronda se van todas: la siguiente empieza sin ninguna.
 *
 * Las de Nimda (T-094) son las mismas, pero las abre, las cierra y las acerca su pelea (`doorFight.ts`).
 *
 * Su enganche con las rondas esta en `stepRound`; quien no deja sembrar, en `cardPlay` y en los inventos.
 */
import { BOARD, DOORS } from '../config/balance';
import type { Cell } from './board';
import type { MatchState } from './match';
import type { RoundGroup } from './rounds';
import { isMolten } from './smelter';
import { statueBlocks } from './statue';

/** Las puertas de una ronda en el guion: cuantas y en que columna (desde 0: la 6 es la septima). */
export interface DoorPlan {
  readonly count: number;
  readonly col: number;
  /** Las abre el jefe al salir (Nimda, T-094): hasta entonces siguen marcadas, tambien durante el ataque. */
  readonly byBoss?: true;
}

export type DoorStage = 'marked' | 'open' | 'shut';

/** Una puerta de la ronda en curso. Se guarda con la partida. Nunca hay dos en el mismo carril. */
export interface Door {
  readonly lane: number;
  /** Marcada, la columna que pide el guion; abierta o cerrada, la suya. En las de Nimda, `BOARD.columns` es el agujero de la derecha. */
  readonly col: number;
  readonly stage: DoorStage;
}

/** Lo que paso con las puertas en un paso de la ronda. */
export type DoorEvent =
  /** Empieza la preparacion y se marcan en `cells` (sin las que no tienen sitio en su carril). */
  | { readonly type: 'doorsMarked'; readonly cells: readonly Cell[] }
  /** Empieza el ataque: se levantan en `cells`, ya ocupando su casilla. */
  | { readonly type: 'doorsRaised'; readonly cells: readonly Cell[] }
  /** Falta `DOORS.openLeadMs` para que salga la primera tropa: se abren de par en par. */
  | { readonly type: 'doorsOpened'; readonly cells: readonly Cell[] }
  /** Sale `enemyId` por la puerta de `cell`. Ya esta en `spawned`. */
  | { readonly type: 'doorUsed'; readonly cell: Cell; readonly enemyId: number }
  /** Acaba la ronda: las que seguian abiertas se cierran y dejan libre su casilla. */
  | { readonly type: 'doorsClosed'; readonly cells: readonly Cell[] };

type DoorBoard = Pick<MatchState, 'plants' | 'enemies' | 'slag' | 'caltrops'>;

/** Las puertas de una ronda, recien marcadas: `count` carriles distintos al azar, de arriba abajo. Una tirada por puerta. */
export function drawDoors(plan: DoorPlan, random: () => number = Math.random): Door[] {
  const lanes = Array.from({ length: BOARD.lanes }, (_, lane) => lane);
  const drawn = Array.from({ length: Math.min(plan.count, BOARD.lanes) }, () => lanes.splice(Math.min(lanes.length - 1, Math.floor(random() * lanes.length)), 1)[0]);
  return drawn.sort((a, b) => a - b).map((lane): Door => ({ lane, col: plan.col, stage: 'marked' }));
}

/** ¿Hay algo en la casilla que no deje abrirse una puerta? Lo sembrado o montado, el jefe que espera, escoria o abrojos. */
function isTaken(state: DoorBoard, cell: Cell): boolean {
  if (state.plants[cell.lane][cell.col] || statueBlocks(state, cell) || isMolten(state, cell)) return true;
  return state.caltrops.some((patch) => patch.lane === cell.lane && patch.col === cell.col);
}

/** La primera casilla libre del carril desde `col` hacia la derecha, o null si no hay. */
function firstFree(state: DoorBoard, lane: number, col: number): Cell | null {
  for (let c = col; c < BOARD.columns; c++) {
    const cell = { lane, col: c };
    if (!isTaken(state, cell)) return cell;
  }
  return null;
}

/**
 * La casilla de una puerta: marcada, la primera libre desde su columna hacia la derecha (PU-02); abierta, la suya. Null si esta
 * cerrada o si en su carril ya no queda sitio.
 */
export function doorCell(state: DoorBoard, door: Door): Cell | null {
  if (door.stage === 'shut') return null;
  if (door.stage === 'open') return { lane: door.lane, col: door.col };
  return firstFree(state, door.lane, door.col);
}

/** Las casillas de las puertas de la partida, marcadas o abiertas, sin las que no tienen. */
export function doorCells(state: DoorBoard & Pick<MatchState, 'round'>): Cell[] {
  return state.round.doors.map((door) => doorCell(state, door)).filter((cell) => cell !== null);
}

/** Las puertas marcadas, al empezar el ataque: se quedan abiertas donde esten; la que no tiene sitio, cerrada. */
export function openDoors(state: DoorBoard, doors: readonly Door[]): Door[] {
  return doors.map((door) => {
    const cell = doorCell(state, door);
    return cell ? { ...door, col: cell.col, stage: 'open' } : { ...door, stage: 'shut' };
  });
}

/** ¿Hay una puerta abierta en la casilla? Entonces esta ocupada: solo cabe una planta recolocada, que la cierra (PU-05). */
export function isDoorOpen(state: Pick<MatchState, 'round'>, cell: Cell): boolean {
  return state.round.doors.some((door) => door.stage === 'open' && door.lane === cell.lane && door.col === cell.col);
}

/** Las puertas tras recolocar una planta en `cell` (PU-05): si ahi habia una abierta, cerrada lo que queda de ronda. */
export function shutDoor(doors: readonly Door[], cell: Cell): readonly Door[] {
  if (!doors.some((door) => door.stage === 'open' && door.lane === cell.lane && door.col === cell.col)) return doors;
  return doors.map((door) => (door.lane === cell.lane ? { ...door, stage: 'shut' } : door));
}

/**
 * Las puertas de Nimda (T-094), abiertas desde la columna `col`: cada una, en la primera libre hacia la derecha (PU-02) o, si su carril no
 * tiene sitio, en el agujero. Las cerradas se quedan cerradas.
 */
export function reopenDoors(state: DoorBoard, doors: readonly Door[], col: number): Door[] {
  return doors.map((door) => (door.stage === 'shut' ? door : { ...door, stage: 'open', col: firstFree(state, door.lane, col)?.col ?? BOARD.columns }));
}

/** Recolocar sobre una puerta de Nimda (regla 19), con la planta ya en `cell`: no la cierra, la empuja a la primera libre a su derecha. */
export function pushDoor(state: DoorBoard, doors: readonly Door[], cell: Cell): readonly Door[] {
  return doors.map((door) => (door.stage === 'open' && door.lane === cell.lane && door.col === cell.col ? reopenDoors(state, [door], cell.col)[0] : door));
}

/** La casilla por la que sale una tropa de la puerta del carril `lane`, o null si no esta abierta: sale por la derecha. */
export function doorExit(doors: readonly Door[], lane: number): Cell | null {
  const door = doors.find((d) => d.lane === lane && d.stage === 'open');
  return door ? { lane, col: door.col } : null;
}

/**
 * Los carriles por los que sale un grupo del guion. Los de siempre, los suyos. En uno de puertas (`via: 'door'`), `lanes` dice que
 * puertas, desde la 0; en uno de `'gap'`, cuales de los carriles que se quedaron sin puerta.
 */
export function groupLanes(group: Pick<RoundGroup, 'lanes' | 'via'>, doors: readonly Door[]): readonly number[] {
  if (!group.via) return group.lanes;
  const withDoor = doors.map((door) => door.lane);
  const from = group.via === 'door' ? withDoor : Array.from({ length: BOARD.lanes }, (_, lane) => lane).filter((lane) => !withDoor.includes(lane));
  return group.lanes.map((index) => from[index]).filter((lane) => lane !== undefined);
}

/** Cuando se abren de par en par, desde que empieza el ataque: `DOORS.openLeadMs` antes de su primera tropa. Null sin tropas suyas. */
export function doorsOpenAt(groups: readonly RoundGroup[]): number | null {
  const first = groups.find((group) => group.via === 'door');
  return first ? Math.max(0, first.atMs - DOORS.openLeadMs) : null;
}

/** ¿Es una lista de puertas de la partida guardada? Una por carril, en una casilla del tablero o en el agujero de la derecha. */
export function isDoorList(value: unknown): value is Door[] {
  if (!Array.isArray(value) || new Set(value.map((door) => door?.lane)).size !== value.length) return false;
  return value.every((door) => {
    if (typeof door !== 'object' || door === null) return false;
    const { lane, col, stage } = door as Door;
    const inside = Number.isInteger(lane) && lane >= 0 && lane < BOARD.lanes && Number.isInteger(col) && col >= 0 && (col < BOARD.columns || (col === BOARD.columns && stage !== 'marked'));
    return inside && (stage === 'marked' || stage === 'open' || stage === 'shut');
  });
}
