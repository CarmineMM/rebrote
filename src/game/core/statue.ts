import { BOARD, MICHELANGELO } from '../config/balance';
import { isOnBoard, type Cell } from './board';
import { enemyMaxHp, isAsleep, spawnEnemy, statueSleepHp, type BossKind, type Enemy, type EnemyKind } from './combat';
import type { MatchState, Sown } from './match';
import { outbreakScript, type OutbreakId } from './outbreaks';

/**
 * La estatua de Michelangelo, el Paciente (T-056; MI-01 a MI-14, decididas por Carmine el 10 dic 2026): el jefe del brote 5 esta
 * en el tablero desde la ronda 1, dormido. Aqui viven sus reglas de ronda, puras: donde aparece, a donde salta en cada cambio
 * de ronda (y la casilla que se marca durante la preparacion), lo que aplasta y cuando despierta. Lo que le pasa en el combate
 * (no anda, recupera la vida, las minas no lo detectan) esta en `stepCombat`; su enganche con las rondas, en `stepRound`.
 */

/** Los jefes que duermen en el tablero desde la ronda 1 de su brote, como estatua. */
const STATUE_KINDS: readonly EnemyKind[] = ['michelangelo'];

/** ¿Es un jefe que duerme en el tablero desde la ronda 1 (T-056)? Michelangelo. */
export function sleepsOnBoard(kind: EnemyKind | null): kind is BossKind {
  return kind !== null && STATUE_KINDS.includes(kind);
}

/** ¿Tiene el brote un jefe que duerme en el tablero desde la ronda 1? El 5, el de Michelangelo. */
export function hasStatue(outbreak: OutbreakId): boolean {
  return sleepsOnBoard(outbreakScript(outbreak).boss);
}

/** La estatua de la partida, dormida o despierta, o null si no esta en el tablero. */
export function findStatue(state: Pick<MatchState, 'enemies'>): Enemy | null {
  return state.enemies.find((enemy) => enemy.statue !== null && enemy.hp > 0) ?? null;
}

/** Casilla en la que esta la estatua dormida, o null si no hay ninguna dormida. */
export function statueCell(state: Pick<MatchState, 'enemies'>): Cell | null {
  const statue = findStatue(state);
  if (!statue || !isAsleep(statue)) return null;
  return { lane: statue.lane, col: Math.max(0, Math.min(BOARD.columns - 1, Math.floor(statue.x))) };
}

/**
 * ¿Ocupa la estatua dormida la casilla? Entonces ahi no se siembra, no se recoloca y no cabe el muro de hielo (T-056): es
 * mármol. Despierta anda como cualquier enemigo y no ocupa casilla.
 */
export function statueBlocks(state: Pick<MatchState, 'enemies'>, cell: Cell): boolean {
  const at = statueCell(state);
  return at !== null && at.lane === cell.lane && at.col === cell.col;
}

/**
 * Columna en la que cae la estatua al empezar el ataque de la ronda `index` si aun no esta en el tablero: la de aparecer en la
 * ronda 1 (MI-01) y, si llega mas tarde (una partida que empieza en otra ronda), la que tendria tras sus saltos. Nunca fuera
 * del jardin.
 */
export function statueColumnAt(index: number): number {
  return Math.max(0, MICHELANGELO.startColumn - index);
}

/**
 * Carriles a los que puede saltar desde `lane` (MI-07): el de arriba y el de abajo; en el carril de arriba o el de abajo del
 * todo, solo el que tiene al lado.
 */
export function jumpLanes(lane: number): number[] {
  return [lane - 1, lane + 1].filter((next) => next >= 0 && next < BOARD.lanes);
}

/**
 * La casilla en la que caera la estatua al empezar el ataque de la ronda `index`, que se marca durante su preparacion (MI-06).
 * Dormida: una columna hacia la salida (nunca fuera del jardin) y el carril de arriba o el de abajo, al azar (MI-07). Si aun
 * no esta: la de aparecer, en un carril al azar (MI-01). Despierta ya no salta: null. `random` en [0, 1), como Math.random.
 */
export function chooseLanding(state: MatchState, index: number, random: () => number = Math.random): Cell | null {
  const statue = findStatue(state);
  const pick = <T>(list: readonly T[]): T => list[Math.min(list.length - 1, Math.floor(random() * list.length))];
  if (!statue) return { lane: pick(Array.from({ length: BOARD.lanes }, (_, lane) => lane)), col: statueColumnAt(index) };
  if (!isAsleep(statue)) return null;
  const col = Math.max(0, Math.floor(statue.x) - 1);
  return { lane: pick(jumpLanes(statue.lane)), col };
}

/** Lo que paso al caer la estatua en su casilla. */
export interface StatueLanding {
  readonly state: MatchState;
  /** La estatua, ya en su casilla nueva. */
  readonly statue: Enemy;
  /** De donde salto, o null si acaba de aparecer (ronda 1). */
  readonly from: Cell | null;
  /** Lo que aplasto (MI-08), o null si la casilla estaba vacia. No devuelve nada. */
  readonly crushed: Sown | null;
}

/**
 * La estatua cae en `cell` al empezar el ataque: salta ahi si ya estaba (MI-07) o aparece dormida si no (MI-01), y aplasta lo
 * que haya sembrado en la casilla, sea disparadora, mina, muro o bloque de hielo, sin devolver nada (MI-08). Ni un muro ni un
 * escudo la paran. Lo que este en el aire o andando por la casilla sigue a lo suyo. Conserva su vida y lo que crecio.
 */
export function landStatue(state: MatchState, cell: Cell): StatueLanding {
  if (!isOnBoard(cell)) throw new Error(`Casilla fuera del tablero: ${cell.lane}, ${cell.col}`);
  const crushed = state.plants[cell.lane][cell.col];
  const plants = crushed ? state.plants.map((lane, l) => (l === cell.lane ? lane.map((sown, c) => (c === cell.col ? null : sown)) : lane)) : state.plants;
  const x = cell.col + 0.5;
  const current = findStatue(state);
  if (current) {
    const statue: Enemy = { ...current, lane: cell.lane, x, attackMs: null };
    const from = { lane: current.lane, col: Math.floor(current.x) };
    return { state: { ...state, plants, enemies: state.enemies.map((e) => (e.id === current.id ? statue : e)) }, statue, from, crushed };
  }
  const spawned = spawnEnemy({ ...state, plants }, 'michelangelo', cell.lane, x);
  const last = spawned.enemies[spawned.enemies.length - 1];
  const hp = statueSleepHp();
  const statue: Enemy = { ...last, hp, statue: { awake: false, maxHp: hp, refills: 0 } };
  return { state: { ...spawned, enemies: [...spawned.enemies.slice(0, -1), statue] }, statue, from: null, crushed };
}

/**
 * La estatua despierta (MI-05): con la vida entera de despierto (`ENEMIES.michelangelo`), que ya no se recupera, y desde ahi
 * camina recto hacia la salida (MI-09). Si ya estaba despierta (o no hay estatua), no cambia nada.
 */
export function wakeStatue(state: MatchState): { readonly state: MatchState; readonly statue: Enemy | null } {
  const current = findStatue(state);
  if (!current || !isAsleep(current)) return { state, statue: null };
  const hp = enemyMaxHp(current.kind);
  const statue: Enemy = { ...current, hp, attackMs: null, statue: { awake: true, maxHp: hp, refills: current.statue?.refills ?? 0 } };
  return { state: { ...state, enemies: state.enemies.map((e) => (e.id === current.id ? statue : e)) }, statue };
}
