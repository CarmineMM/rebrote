/**
 * La traca de Ada (T-120): el ingenio que da arriba y abajo. Un farolillo con petardos que se enciende en una casilla, sube, revienta y cae en chispas.
 *
 * Alcanza un cuadro de `FIRECRACKER.span` casillas de lado, solo dentro del jardin (en una esquina, 4). A cada enemigo le da una vez: al reventar
 * (`burstMs`), a lo que vuela y a lo que esta a mitad de un salto (TK-05); al caer las chispas (`sparksMs`), a todo lo demas, ocultos y jefes
 * tambien. A lo que vuela, ademas del dano, lo espanta (TK-02): se va por arriba sin soltar mas, sin dar monedas ni quitar vidas. Por eso sirve
 * igual en el nivel 1 contra una tropa de cualquier nivel. A Slammer lo tumba en el suelo, como un paraguas, y rompe a sus copias (T-123). No toca lo sembrado ni ocupa su casilla, y no descubre a Brain, como los demas ingenios.
 */
import { BOARD, CLONE, FIRECRACKER } from '../config/balance';
import { isOnBoard, type Cell } from './board';
import type { Enemy } from './combat';
import type { CombatEvent } from './combatEvents';
import { damageGrowth } from './devices';
import { leavesClone } from './enemyStats';
import { knockDown } from './diveFight';
import { isAloft } from './flyers';
import type { MatchState, Sown } from './match';
import { isLevelOf, powerBlocker, powerLevel, spend, type PowerBlocker } from './powers';
import { isAirborne, isSheltered } from './reach';

/** Una traca encendida. */
export interface Firecracker {
  readonly id: number;
  /** La casilla elegida: el centro de lo que alcanza. */
  readonly cell: Cell;
  /** Lo que lleva encendida: revienta en `FIRECRACKER.burstMs` y se acaba en `sparksMs`. */
  readonly ms: number;
  /** Lo que quita a cada uno que alcanza: lo del nivel con que se encendio. */
  readonly damage: number;
  /** A quien dio ya al reventar: las chispas no le dan otra vez. */
  readonly hit: readonly number[];
}

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

/** Lo que quita la traca de nivel `level` a cada uno que alcanza (entero). Crece como los demas ingenios. */
export function firecrackerDamage(level: number): number {
  return Math.round(FIRECRACKER.damage * damageGrowth(level));
}

/** Las casillas que alcanza una traca en `cell`, de arriba abajo y de izquierda a derecha: 9 y, en el borde del jardin, las que queden dentro. */
export function firecrackerCells(cell: Cell): Cell[] {
  if (!isOnBoard(cell)) return [];
  const reach = (FIRECRACKER.span - 1) / 2;
  const cells: Cell[] = [];
  for (let lane = cell.lane - reach; lane <= cell.lane + reach; lane++) {
    for (let col = cell.col - reach; col <= cell.col + reach; col++) if (isOnBoard({ lane, col })) cells.push({ lane, col });
  }
  return cells;
}

/** Por que no se puede encender la traca en una casilla: lo del poder o fuera del jardin. Vale tambien encima de algo sembrado. */
export type FirecrackerBlocker = PowerBlocker | 'off-board';

export function firecrackerBlocker(state: MatchState, cell: Cell): FirecrackerBlocker | null {
  return powerBlocker(state, 'firecracker') ?? (isOnBoard(cell) ? null : 'off-board');
}

/** Enciende la traca en `cell`, con el dano de su nivel. Gasta una carga. */
export function lightFirecracker(state: MatchState, cell: Cell): MatchState {
  const blocker = firecrackerBlocker(state, cell);
  if (blocker) throw new Error(`No se puede encender la traca: ${blocker}`);
  const firecracker: Firecracker = { id: state.nextId, cell: { lane: cell.lane, col: cell.col }, ms: 0, damage: firecrackerDamage(powerLevel(state, 'firecracker')), hit: [] };
  return spend({ ...state, firecrackers: [...state.firecrackers, firecracker], nextId: state.nextId + 1 }, 'firecracker');
}

/** ¿Esta el enemigo sobre una de las casillas que alcanza la traca, y le puede llegar? Cuenta su centro. */
function isUnder(cell: Cell, e: Enemy): boolean {
  if (e.hp <= 0 || isSheltered(e) || e.x < 0 || e.x >= BOARD.columns) return false;
  const reach = (FIRECRACKER.span - 1) / 2;
  return Math.abs(e.lane - cell.lane) <= reach && Math.abs(Math.floor(e.x) - cell.col) <= reach;
}

/**
 * Las tracas encendidas avanzan `dtMs`: revientan arriba y caen en chispas, y la que acaba se quita. Los que caen, por `fall`; de los copiones que
 * tumba cada golpe, solo los primeros dejan copia, como en cualquier explosion. La que vuela y sigue viva se va: sale de `enemies` (`flewOff`). A
 * Slammer lo tumba y a sus copias las rompe (T-123, `knockDown`).
 */
export function burnFirecrackers(
  firecrackers: readonly Firecracker[],
  plants: ReadonlyArray<ReadonlyArray<Sown | null>>,
  enemies: Array<Mutable<Enemy>>,
  dtMs: number,
  events: CombatEvent[],
  fall: (e: Mutable<Enemy>, mayClone?: boolean) => void,
): Firecracker[] {
  const burning: Firecracker[] = [];
  for (const firecracker of firecrackers) {
    const { id: firecrackerId, cell, damage } = firecracker;
    const ms = firecracker.ms + dtMs;
    let { hit } = firecracker;
    if (firecracker.ms < FIRECRACKER.burstMs && ms >= FIRECRACKER.burstMs) {
      const above = enemies.filter((e) => isUnder(cell, e) && (isAloft(e) || isAirborne(e)));
      hit = above.map((e) => e.id);
      events.push({ type: 'firecrackerBurst', firecrackerId, cell, enemyIds: hit });
      strike(above, damage, fall);
      for (const e of above) {
        if (e.hp <= 0 || !isAloft(e)) continue;
        if (!e.dive) scareOff(e, enemies, events);
        else knockDown(e, plants, events);
        if (e.hp <= 0) fall(e, false);
      }
    }
    if (ms < FIRECRACKER.sparksMs) {
      burning.push({ ...firecracker, ms, hit });
      continue;
    }
    // Quien salta mientras caen las chispas tampoco se libra; quien vuela ya esta por encima de ellas.
    const below = enemies.filter((e) => isUnder(cell, e) && !isAloft(e) && !hit.includes(e.id));
    events.push({ type: 'firecrackerSparks', firecrackerId, cell, enemyIds: below.map((e) => e.id) });
    strike(below, damage, fall);
  }
  return burning;
}

/** Quita `damage` a cada uno y tumba a los que se quedan sin vida. */
function strike(targets: ReadonlyArray<Mutable<Enemy>>, damage: number, fall: (e: Mutable<Enemy>, mayClone?: boolean) => void): void {
  let clones = 0;
  for (const e of targets) {
    e.hp -= damage;
    if (e.hp > 0) continue;
    const mayClone = leavesClone(e) && clones < CLONE.maxPerBlast;
    if (mayClone) clones++;
    fall(e, mayClone);
  }
}

/** La que vuela se espanta (TK-02): se va por arriba con lo que le quedaba por soltar. Lo que ya solto, cae. */
function scareOff(e: Mutable<Enemy>, enemies: Array<Mutable<Enemy>>, events: CombatEvent[]): void {
  enemies.splice(enemies.indexOf(e), 1);
  events.push({ type: 'flewOff', enemyId: e.id, kind: e.kind, at: { x: e.x, y: e.lane + 0.5 }, scared: true });
}

/** Solo en desarrollo: el nivel de `?traca=N` en la direccion, del 1 al maximo, o null si no viene o no existe. */
export function firecrackerFromParam(param: string | null): number | null {
  const level = param === null || param.trim() === '' ? NaN : Number(param);
  return isLevelOf('firecracker', level) ? level : null;
}

/** ¿Es una lista de tracas de la partida guardada? Cada una en una casilla del jardin, sin acabar, con su dano y a quien dio. */
export function isFirecrackerList(value: unknown): value is Firecracker[] {
  if (!Array.isArray(value)) return false;
  return value.every((f) => {
    if (typeof f !== 'object' || f === null) return false;
    const { id, cell, ms, damage, hit } = f as Firecracker;
    return (
      Number.isInteger(id) &&
      typeof cell === 'object' &&
      cell !== null &&
      isOnBoard(cell) &&
      typeof ms === 'number' &&
      ms >= 0 &&
      ms < FIRECRACKER.sparksMs &&
      typeof damage === 'number' &&
      damage > 0 &&
      Array.isArray(hit) &&
      hit.every((h) => Number.isInteger(h))
    );
  });
}
