/**
 * Los ingenios de Ada (T-081): la rueda dentada y los abrojos, especiales de un uso que se lanzan desde el panel izquierdo
 * como los inventos de Patty (`powers.ts`), pero de madera, cuerda y metal. Desde 0.31.0 tienen niveles. Aqui, sus reglas: apuntar,
 * lanzar o tirar (cada uso gasta una carga) y lo que hacen en cada paso del combate (`rollWheels` y `wearCaltrops`, que llama
 * `stepCombat`). La escena solo apunta, pinta y anima.
 * - **La rueda dentada** (IG-01, IG-06): nace en el camino de la izquierda del carril elegido y lo recorre entero hacia la
 *   derecha. A cada enemigo que cruza en el suelo le hace su dano, una vez; no frena, no empuja y no toca lo sembrado.
 * - **Los abrojos** (IG-02, IG-07): tres casillas vacias de una columna, como el muro de hielo. Quitan vida por segundo a quien
 *   camina por encima, sin pararlo; nadie los muerde, ahi no se siembra mientras estan y se gastan con el tiempo (`caltropsDurationMs`).
 * Ninguno toca a lo que va por el aire o bajo tierra (IG-05); a los ocultos y a los jefes, si.
 */
import { BOARD, CALTROPS, DEVICES, GEAR_WHEEL } from '../config/balance';
import { isOnBoard, type Cell } from './board';
import { isAsleep, isOutOfReach, onLawn, type CombatEvent, type Enemy } from './combat';
import { compoundGrowth } from './levels';
import type { MatchState } from './match';
import { iceWallCells, powerBlocker, powerLevel, spend, tieredSum, type PowerBlocker } from './powers';
import { isDoorOpen } from './doors';
import { isMolten } from './smelter';
import { statueBlocks } from './statue';

/** La rueda dentada que rueda por su carril (T-081). */
export interface GearWheel {
  readonly id: number;
  readonly lane: number;
  /** Su centro, en casillas. Avanza hacia la derecha. */
  readonly x: number;
  /** Lo que quita a cada enemigo que cruza. */
  readonly damage: number;
  /** Los enemigos a los que ya dio: a cada uno, una vez. */
  readonly hit: readonly number[];
}

/** Los abrojos de una casilla (T-081): no ocupan lo sembrado, pero ahi no se siembra mientras estan. */
export interface Caltrops {
  readonly lane: number;
  readonly col: number;
  /** Lo que quitan por segundo a quien los pisa: lo del nivel con que se tiraron (0.31.0). */
  readonly dps: number;
  /** Lo que les queda antes de gastarse. */
  readonly ms: number;
  /** Lo que duran enteros, lo del nivel con que se tiraron (T-105). */
  readonly fullMs: number;
}

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

// ---------------------------------------------------------------------------
// Niveles (0.31.0)

/** Lo que multiplica el nivel `level` el dano de un ingenio (T-106): todos crecen igual, sobre el nivel anterior, como las plantas. */
export const damageGrowth = (level: number): number => compoundGrowth(Math.min(level, DEVICES.maxLevel), DEVICES.damagePerLevel, DEVICES.damagePerMilestone);

/** Lo que quita la rueda dentada de nivel `level` a cada enemigo que cruza (entero). */
export function wheelDamage(level: number): number {
  return Math.round(GEAR_WHEEL.damage * damageGrowth(level));
}

/** Lo que quitan por segundo los abrojos de nivel `level` a quien los pisa (entero). */
export function caltropsDps(level: number): number {
  return Math.round(CALTROPS.dps * damageGrowth(level));
}

/** Lo que duran los abrojos de nivel `level`, en segundos enteros (T-105): cada nivel suma una parte de lo de nivel 1. */
export function caltropsDurationMs(level: number): number {
  const growth = 1 + tieredSum(Math.min(level, DEVICES.maxLevel), DEVICES.durationPerLevel);
  return Math.round((CALTROPS.durationMs * growth) / 1000) * 1000;
}

// ---------------------------------------------------------------------------
// La rueda dentada (IG-06)

/** Por que no se puede echar a rodar la rueda: lo del poder o un carril que no existe. */
export type WheelBlocker = PowerBlocker | 'off-board';

export function wheelBlocker(state: MatchState, lane: number): WheelBlocker | null {
  return powerBlocker(state, 'gearWheel') ?? (isOnBoard({ lane, col: 0 }) ? null : 'off-board');
}

/** Echa a rodar la rueda por el carril `lane`: nace en el camino de la izquierda, con el dano de su nivel. Gasta una carga. */
export function launchWheel(state: MatchState, lane: number): MatchState {
  const blocker = wheelBlocker(state, lane);
  if (blocker) throw new Error(`No se puede echar a rodar la rueda: ${blocker}`);
  const wheel: GearWheel = { id: state.nextId, lane, x: GEAR_WHEEL.startX, damage: wheelDamage(powerLevel(state, 'gearWheel')), hit: [] };
  return spend({ ...state, wheels: [...state.wheels, wheel], nextId: state.nextId + 1 }, 'gearWheel');
}

/**
 * La rueda cruza al enemigo `e` en este paso: su borde de delante pasa por encima de su centro (el centro estaba delante al
 * empezar el paso, en `fromX`, y ahora no). Asi la copia que deja un Copycat al caer, que nace donde el estaba, no se lleva
 * otro golpe: ya nace detras. Solo en el cesped, en el suelo y una vez por enemigo.
 */
function crosses(wheel: GearWheel, e: Enemy, fromX: number | undefined, to: number): boolean {
  if (e.lane !== wheel.lane || e.hp <= 0 || fromX === undefined || wheel.hit.includes(e.id)) return false;
  if (isOutOfReach(e) || !onLawn(e)) return false;
  return fromX > wheel.x + GEAR_WHEEL.radius && e.x <= to + GEAR_WHEEL.radius;
}

/**
 * Las ruedas avanzan `dtMs` y dan a quien cruzan (`crosses`); `before`, los enemigos al empezar el paso, para saber quien
 * estaba delante. La que sale del jardin por la derecha se acaba. Los que caen, por `fall`, como con cualquier golpe.
 */
export function rollWheels(
  wheels: readonly GearWheel[],
  before: readonly Enemy[],
  enemies: Array<Mutable<Enemy>>,
  dtMs: number,
  events: CombatEvent[],
  fall: (e: Mutable<Enemy>) => void,
): GearWheel[] {
  const fromX = new Map(before.map((e) => [e.id, e.x]));
  const rolling: GearWheel[] = [];
  for (const wheel of wheels) {
    const to = wheel.x + (GEAR_WHEEL.speed * dtMs) / 1000;
    const hit = enemies.filter((e) => crosses(wheel, e, fromX.get(e.id), to));
    for (const e of hit) {
      e.hp -= wheel.damage;
      events.push({ type: 'wheelHit', wheelId: wheel.id, enemyId: e.id, damage: wheel.damage, at: { x: e.x, y: e.lane + 0.5 } });
      if (e.hp <= 0) fall(e);
    }
    if (to >= GEAR_WHEEL.endX) events.push({ type: 'wheelGone', wheelId: wheel.id });
    else rolling.push({ ...wheel, x: to, hit: hit.length > 0 ? [...wheel.hit, ...hit.map((e) => e.id)] : wheel.hit });
  }
  return rolling;
}

// ---------------------------------------------------------------------------
// Los abrojos (IG-07)

/** Los abrojos de la casilla, o null si no hay. */
export function caltropsAt(state: Pick<MatchState, 'caltrops'>, cell: Cell): Caltrops | null {
  return state.caltrops.find((c) => c.lane === cell.lane && c.col === cell.col) ?? null;
}

/** Casillas de los abrojos que se tiran apuntando a `cell`: la suya y las de arriba y abajo, como el muro de hielo. */
export function caltropsCells(cell: Cell): Cell[] {
  return iceWallCells(cell, CALTROPS.span);
}

/**
 * Por que no se pueden tirar los abrojos apuntando a una casilla: lo del poder, fuera del tablero, una casilla fundida o
 * alguna ocupada (lo sembrado, el jefe que espera en el tablero, una puerta abierta u otros abrojos). Los enemigos no estorban:
 * caen a sus pies.
 */
export type CaltropsBlocker = PowerBlocker | 'off-board' | 'occupied' | 'molten';

/** ¿Hay algo en la casilla que no deje tirar abrojos? Lo sembrado, el jefe que espera, una puerta abierta (T-093) u otros abrojos. */
export function caltropsTaken(state: MatchState, cell: Cell): boolean {
  return state.plants[cell.lane][cell.col] !== null || statueBlocks(state, cell) || isDoorOpen(state, cell) || caltropsAt(state, cell) !== null;
}

export function caltropsBlocker(state: MatchState, cell: Cell): CaltropsBlocker | null {
  const power = powerBlocker(state, 'caltrops');
  if (power) return power;
  const cells = caltropsCells(cell);
  if (cells.length === 0) return 'off-board';
  if (cells.some((c) => isMolten(state, c))) return 'molten';
  return cells.some((c) => caltropsTaken(state, c)) ? 'occupied' : null;
}

export interface CaltropsScattered {
  readonly state: MatchState;
  /** Casillas de los abrojos, de arriba abajo. */
  readonly cells: readonly Cell[];
}

/** Tira los abrojos apuntando a `cell`: uno por casilla, con el dano de su nivel y su tiempo entero. Gasta una carga. */
export function scatterCaltrops(state: MatchState, cell: Cell): CaltropsScattered {
  const blocker = caltropsBlocker(state, cell);
  if (blocker) throw new Error(`No se pueden tirar los abrojos: ${blocker}`);
  const cells = caltropsCells(cell);
  const level = powerLevel(state, 'caltrops');
  const dps = caltropsDps(level);
  const fullMs = caltropsDurationMs(level);
  const added = cells.map((c): Caltrops => ({ lane: c.lane, col: c.col, dps, ms: fullMs, fullMs }));
  return { state: spend({ ...state, caltrops: [...state.caltrops, ...added] }, 'caltrops'), cells };
}

/** ¿Pisa el enemigo los abrojos de `patch`? Su centro cae en la casilla, va por el suelo y no es la estatua dormida. */
export function treads(patch: Pick<Caltrops, 'lane' | 'col'>, e: Enemy): boolean {
  if (e.lane !== patch.lane || e.hp <= 0 || isOutOfReach(e) || isAsleep(e)) return false;
  return e.x >= patch.col && e.x < patch.col + 1;
}

/**
 * Los abrojos pierden `dtMs` de su tiempo y quitan su `dps` a quien los pisa (`treads`). Los de una casilla que se acaba
 * de fundir (Chernobyl, `slag`) se funden con ella; los que acaban su tiempo, se gastan. Quien empieza a pisarlos en este paso
 * (su centro no estaba en la casilla al empezar, en `before`) lo cuenta su evento, para que suene. Los que caen, por `fall`.
 */
export function wearCaltrops(
  caltrops: readonly Caltrops[],
  before: readonly Enemy[],
  enemies: Array<Mutable<Enemy>>,
  slag: readonly Cell[],
  dtMs: number,
  events: CombatEvent[],
  fall: (e: Mutable<Enemy>) => void,
): Caltrops[] {
  const was = new Map(before.map((e) => [e.id, e]));
  const left: Caltrops[] = [];
  for (const patch of caltrops) {
    const cell = { lane: patch.lane, col: patch.col };
    if (isMolten({ slag }, cell)) {
      events.push({ type: 'caltropsGone', cell, molten: true });
      continue;
    }
    for (const e of enemies) {
      if (!treads(patch, e)) continue;
      const prior = was.get(e.id);
      if (!prior || !treads(patch, prior)) events.push({ type: 'caltropsStepped', enemyId: e.id, cell });
      e.hp -= (patch.dps * Math.min(dtMs, patch.ms)) / 1000;
      if (e.hp <= 0) fall(e);
    }
    const ms = patch.ms - dtMs;
    if (ms > 0) left.push({ ...patch, ms });
    else events.push({ type: 'caltropsGone', cell, molten: false });
  }
  return left;
}

/** Lo que les queda a los abrojos, de 1 (recien tirados) a 0 (gastados): la vista los va desgastando con ello. */
export function caltropsWear(patch: Pick<Caltrops, 'ms' | 'fullMs'>): number {
  return Math.max(0, Math.min(1, patch.ms / patch.fullMs));
}

/** ¿Es una lista de abrojos de la partida guardada? Cada uno en una casilla del tablero, sin repetir, con su tiempo. */
export function isCaltropsList(value: unknown): value is Caltrops[] {
  if (!Array.isArray(value)) return false;
  const seen = new Set<string>();
  return value.every((c) => {
    if (typeof c !== 'object' || c === null || !isOnBoard(c as Cell)) return false;
    const key = `${(c as Cell).lane},${(c as Cell).col}`;
    if (seen.has(key)) return false;
    seen.add(key);
    const { dps, ms, fullMs } = c as Caltrops;
    return typeof dps === 'number' && dps > 0 && typeof ms === 'number' && ms > 0 && typeof fullMs === 'number' && ms <= fullMs;
  });
}

/** ¿Es una lista de ruedas de la partida guardada? Cada una en un carril, en su recorrido, con su dano y a quien dio. */
export function isWheelList(value: unknown): value is GearWheel[] {
  if (!Array.isArray(value)) return false;
  return value.every((w) => {
    if (typeof w !== 'object' || w === null) return false;
    const { id, lane, x, damage, hit } = w as GearWheel;
    return (
      Number.isInteger(id) &&
      Number.isInteger(lane) &&
      lane >= 0 &&
      lane < BOARD.lanes &&
      typeof x === 'number' &&
      x >= GEAR_WHEEL.startX &&
      x < GEAR_WHEEL.endX &&
      typeof damage === 'number' &&
      damage > 0 &&
      Array.isArray(hit) &&
      hit.every((h) => Number.isInteger(h))
    );
  });
}
