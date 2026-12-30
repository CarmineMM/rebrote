/**
 * Las reglas de ronda de los jefes que esperan en el tablero desde la ronda 1, puras (T-056: la estatua de Michelangelo; T-065:
 * Melissa tras su escudo). Donde aparecen, a donde vuelan en cada cambio de ronda (y la casilla que se marca durante la
 * preparacion), lo que aplastan y cuando despiertan. Lo propio de cada uno sale de sus numeros (`SLEEPERS`, `sleepers.ts`). Lo
 * que les pasa en el combate (no andan, recuperan la vida, las minas no los detectan) esta en `stepCombat`; su enganche con
 * las rondas, en `stepRound`.
 */
import { BOARD, UMBRELLA } from '../config/balance';
import { isOnBoard, type Cell } from './board';
import { enemyMaxHp, spawnEnemy, statueSleepHp, type Enemy } from './combat';
import type { MatchState, Sown } from './match';
import { bounceCell, shelter, type MountHit } from './mounts';
import { outbreakScript, type OutbreakId } from './outbreaks';
import { SLEEPERS, awakeStatue, isAsleep, landingLanes, occupiesCell, pickLanding, sleepsOnBoard, type SleeperKind } from './sleepers';

export { sleepsOnBoard } from './sleepers';

/** El jefe del brote si espera en el tablero desde la ronda 1, o null: Michelangelo en el 5, Melissa en el 6. */
export function sleeperOf(outbreak: OutbreakId): SleeperKind | null {
  const { boss } = outbreakScript(outbreak);
  return sleepsOnBoard(boss) ? boss : null;
}

/** ¿Tiene el brote un jefe que espera en el tablero desde la ronda 1? El 5, el de Michelangelo, y el 6, el de Melissa. */
export function hasStatue(outbreak: OutbreakId): boolean {
  return sleeperOf(outbreak) !== null;
}

/** El jefe que espera en el tablero, dormido o despierto, o null si no esta. */
export function findStatue(state: Pick<MatchState, 'enemies'>): Enemy | null {
  return state.enemies.find((enemy) => enemy.statue !== null && enemy.hp > 0) ?? null;
}

/** Casilla que ocupa: dormido, la suya; Melissa despierta, en la que esta posada. Null si no ocupa ninguna. */
export function statueCell(state: Pick<MatchState, 'enemies'>): Cell | null {
  const statue = findStatue(state);
  if (!statue || !occupiesCell(statue)) return null;
  return { lane: statue.lane, col: Math.max(0, Math.min(BOARD.columns - 1, Math.floor(statue.x))) };
}

/**
 * ¿Ocupa el jefe la casilla? Entonces ahi no se siembra, no se monta, no se recoloca y no cabe el muro de hielo (T-056: es
 * marmol; T-065: es su escudo). Michelangelo despierto anda como cualquier enemigo y no ocupa casilla.
 */
export function statueBlocks(state: Pick<MatchState, 'enemies'>, cell: Cell): boolean {
  const at = statueCell(state);
  return at !== null && at.lane === cell.lane && at.col === cell.col;
}

/**
 * ¿Avanza una columna al empezar el ataque de la ronda `index`? Michelangelo, en cada cambio de ronda (MI-06); Melissa, en las
 * rondas pares (ML-03). En la ronda 1 aparece: no avanza.
 */
export function advancesAt(kind: SleeperKind, index: number): boolean {
  return index > 0 && (index + 1) % SLEEPERS[kind].advanceEvery === 0;
}

/**
 * Columna en la que cae al empezar el ataque de la ronda `index` si aun no esta en el tablero: la de aparecer en la ronda 1
 * (MI-01, ML-02) y, si llega mas tarde (una partida que empieza en otra ronda), la que tendria tras sus vuelos. Nunca fuera
 * del jardin.
 */
export function statueColumnAt(kind: SleeperKind, index: number): number {
  let col = SLEEPERS[kind].startColumn;
  for (let i = 1; i <= index; i++) if (advancesAt(kind, i)) col--;
  return Math.max(0, col);
}

/**
 * La casilla en la que caera al empezar el ataque de la ronda `index`, que se marca durante su preparacion (MI-06). Dormido:
 * una columna hacia la salida si le toca avanzar (nunca fuera del jardin) y otro carril (`landingLanes`: Michelangelo, el de
 * arriba o el de abajo, MI-07; Melissa, cualquier otro, ML-03); Melissa, ademas, en una casilla libre si la hay (ML-04). Si aun
 * no esta: la de aparecer, en un carril al azar (MI-01, ML-02). Despierto ya no vuela entre rondas: null. Fuera de su brote,
 * null. `random` en [0, 1), como Math.random: una sola tirada.
 */
export function chooseLanding(state: MatchState, index: number, random: () => number = Math.random): Cell | null {
  const kind = sleeperOf(state.outbreak);
  if (!kind) return null;
  const rules = SLEEPERS[kind];
  const statue = findStatue(state);
  if (!statue) return pickLanding(state.plants, statueColumnAt(kind, index), landingLanes(rules, null), rules.prefersFree, random);
  if (!isAsleep(statue)) return null;
  const col = Math.max(0, Math.floor(statue.x) - (advancesAt(kind, index) ? 1 : 0));
  return pickLanding(state.plants, col, landingLanes(rules, statue.lane), rules.prefersFree, random);
}

/** Lo que paso al caer en su casilla. */
export interface StatueLanding {
  readonly state: MatchState;
  /** El jefe, ya en su casilla nueva. */
  readonly statue: Enemy;
  /** La casilla en la que se queda: la suya o, si reboto, a donde fue a parar. */
  readonly to: Cell;
  /** El paraguas en el que reboto (T-119), o null. */
  readonly bounced: MountHit | null;
  /** De donde vino, o null si acaba de aparecer (ronda 1). */
  readonly from: Cell | null;
  /** Lo que aplasto (MI-08, ML-04), o null si la casilla estaba vacia. No devuelve nada. */
  readonly crushed: Sown | null;
}

/**
 * El jefe del brote cae en `target` al empezar el ataque: vuela ahi si ya estaba (MI-07, ML-03) o aparece dormido si no (MI-01,
 * ML-02), y aplasta lo que haya sembrado en la casilla, sea disparadora, ballesta, mina, muro o bloque de hielo, sin devolver
 * nada (MI-08, ML-04). Ni un muro ni un escudo lo paran. Lo que este en el aire o andando por la casilla sigue a lo suyo.
 * Conserva su vida y lo que crecio. Lo unico que lo para es un paraguas (T-119, PG-04): rebota y no avanza (`bounceCell`).
 */
export function landStatue(state: MatchState, target: Cell): StatueLanding {
  if (!isOnBoard(target)) throw new Error(`Casilla fuera del tablero: ${target.lane}, ${target.col}`);
  const kind = sleeperOf(state.outbreak);
  if (!kind) throw new Error(`El brote ${state.outbreak} no tiene un jefe que espere en el tablero`);
  const current = findStatue(state);
  const from = current ? { lane: current.lane, col: Math.floor(current.x) } : null;
  const plants = state.plants.map((lane) => [...lane]);
  const bounced = shelter(plants, target, UMBRELLA.weight[kind]);
  const to = bounced ? bounceCell(plants, from, target) : target;
  const crushed = plants[to.lane][to.col];
  plants[to.lane][to.col] = null;
  const x = to.col + 0.5;
  if (current) {
    const statue: Enemy = { ...current, lane: to.lane, x, attackMs: null };
    return { state: { ...state, plants, enemies: state.enemies.map((e) => (e.id === current.id ? statue : e)) }, statue, to, bounced, from, crushed };
  }
  const spawned = spawnEnemy({ ...state, plants }, kind, to.lane, x);
  const last = spawned.enemies[spawned.enemies.length - 1];
  const hp = statueSleepHp(kind);
  const statue: Enemy = { ...last, hp, statue: { awake: false, maxHp: hp, refills: 0, flight: null } };
  return { state: { ...spawned, enemies: [...spawned.enemies.slice(0, -1), statue] }, statue, to, bounced, from: null, crushed };
}

/**
 * Despierta (MI-05, ML-10): con la vida entera de despierto (`ENEMIES`), que ya no se recupera. Michelangelo camina recto hacia
 * la salida (MI-09); Melissa suelta el escudo y empieza a saltar (`melissaFight.ts`). Si ya estaba despierto (o no esta), no
 * cambia nada.
 */
export function wakeStatue(state: MatchState): { readonly state: MatchState; readonly statue: Enemy | null } {
  const current = findStatue(state);
  if (!current || !isAsleep(current) || !sleepsOnBoard(current.kind)) return { state, statue: null };
  const hp = enemyMaxHp(current.kind);
  const at = { lane: current.lane, col: Math.max(0, Math.floor(current.x)) };
  const statue: Enemy = { ...current, hp, attackMs: null, statue: awakeStatue(current.kind, hp, current.statue?.refills ?? 0, at) };
  return { state: { ...state, enemies: state.enemies.map((e) => (e.id === current.id ? statue : e)) }, statue };
}
