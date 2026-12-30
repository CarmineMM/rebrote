/**
 * Las reglas de Chernobyl, el Fundidor, jefe del brote 7 (T-080): su camino, su fila con la guardia, lo que funde y la escoria.
 * CH-01 y CH-03 a CH-09, cerradas por Carmine el 16 dic 2026 con la recomendacion.
 *
 * - **El camino (CH-04).** Un carril por columna (`Smelter.path`), que se decide de derecha a izquierda cuando la fila se acerca:
 *   cada `CHERNOBYL.turnEvery` columnas pasa en diagonal al carril de al lado. Quien va en la fila pasa al carril de la columna
 *   siguiente en cuanto entra en ella con la punta (`laneOf`): asi esta ya en el carril de lo que toca.
 * - **La fila (CH-05, CH-09).** Su guardia va delante de el, a su paso y por su camino, en sitios fijos (`guardX`); no anda ni
 *   muerde por su cuenta (`marchGuard`). Cuando el primero de la fila toca algo sembrado, se para la fila entera y el lo funde.
 * - **La casilla fundida (CH-07).** En la que entra el queda fundida hasta que acaba la partida (`MatchState.slag`, `isMolten`):
 *   ahi no se siembra ni se monta, y no cabe el muro de hielo. Solo la repara el invento de recolocar (0.31.4, `repairCell`).
 * - **Mas duro (T-085, Carmine).** Enfurecido escupe metal fundido unas casillas por delante (CH-11, `spitTarget`), que brilla y
 *   luego funde; al rojo vivo (CH-10) anda mas deprisa. Un paraguas (T-119) para esa gota.
 */
import { BOARD, CHERNOBYL, ENEMIES, UMBRELLA } from '../config/balance';
import type { Cell } from './board';
import { damageSown, enemyHalfLength, enemyMaxHp, enemyPower, hpFraction, newEnemy, type CombatEvent, type Enemy } from './combat';
import { coverGap } from './cover';
import type { MatchState, Sown } from './match';
import { shelterIn } from './mounts';
import type { OutbreakId } from './outbreaks';
import { troopVariant } from './variants';

/** Lo propio de Chernobyl en la pelea (T-080). Se guarda con la partida. */
export interface Smelter {
  /**
   * Su camino (CH-04): el carril de cada columna, de la 0 a la ultima; null en las que aun no se decidieron. Se decide de
   * derecha a izquierda: la de su entrada es su carril y, despues, una mas cada vez que el primero de la fila pisa otra columna.
   */
  readonly path: ReadonlyArray<number | null>;
  /** Lo que esta fundiendo (CH-09): la casilla de lo que paro a la fila, o null si anda. */
  readonly melting: Cell | null;
  /** Lo que falta para forjar un Brick de su guardia (CH-05); null si la tiene entera. */
  readonly forgeMs: number | null;
  /** Ya se enfurecio (CH-06): no vuelve atras aunque algo lo cure. */
  readonly enraged: boolean;
  /** Ya esta al rojo vivo (T-085, CH-10): anda mas deprisa. Tampoco vuelve atras. */
  readonly rushing: boolean;
  /** El metal que escupio y aun no ha fundido (T-085, CH-11), o null. */
  readonly spit: SmelterSpit | null;
  /** Lo que falta para escupir otra vez (CH-11); null hasta que se enfurece. */
  readonly spitMs: number | null;
}

/** Metal fundido escupido por Chernobyl (CH-11): la casilla en la que cayo y lo que falta para que la funda. */
export interface SmelterSpit {
  readonly cell: Cell;
  readonly ms: number;
}

/** Un Brick de la guardia de Chernobyl (CH-05): de quien es (`of`, su id) y su sitio en la fila, 1 el que va justo delante de el. */
export interface Guard {
  readonly of: number;
  readonly slot: number;
}

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

/** Holgura al comparar posiciones que salen de sumas: quien se quedo justo en su sitio sigue parado ahi. */
const NEAR = 1e-6;

/** ¿Es Chernobyl, el que funde y serpentea? */
export function smelts(kind: Enemy['kind']): boolean {
  return kind === 'chernobyl';
}

/** Columna del tablero en la que esta `x`; fuera de el, la del borde mas cercano. */
function columnAt(x: number): number {
  return Math.max(0, Math.min(BOARD.columns - 1, Math.floor(x)));
}

/**
 * Chernobyl recien salido en `lane` y `x`: su camino ya decidido en su carril desde la ultima columna hasta la que pisa (si sale
 * dentro del tablero, en pruebas), sin fundir nada, con la guardia que traiga (sin ella, forja la que le falta) y en calma.
 */
export function newSmelter(lane: number, x: number): Smelter {
  const from = columnAt(x);
  const path = Array.from({ length: BOARD.columns }, (_, col) => (col >= from ? lane : null));
  return { path, melting: null, forgeMs: null, enraged: false, rushing: false, spit: null, spitMs: null };
}

/** El carril de su camino en `x`: el de la columna que pisa; si aun no se decidio, el de la ultima decidida a su derecha. */
export function pathLane(smelter: Pick<Smelter, 'path'>, x: number): number {
  for (let col = columnAt(x); col < BOARD.columns; col++) {
    const lane = smelter.path[col];
    if (lane !== null && lane !== undefined) return lane;
  }
  throw new Error('Camino sin decidir');
}

/** El carril de quien va en la fila (`kind`) con su centro en `x`: el de la columna en la que tiene la punta (CH-04). */
export function laneOf(smelter: Pick<Smelter, 'path'>, kind: Enemy['kind'], x: number): number {
  return pathLane(smelter, x - enemyHalfLength({ kind, clone: false }));
}

/** ¿Esta enfurecido (CH-06)? Con `CHERNOBYL.enragedBelow` de su vida o menos. */
export function isSmelterEnraged(enemy: Pick<Enemy, 'kind' | 'hp' | 'level' | 'clone'>): boolean {
  return smelts(enemy.kind) && hpFraction(enemy) <= CHERNOBYL.enragedBelow;
}

/** ¿Esta al rojo vivo (T-085, CH-10)? Con `CHERNOBYL.rush.below` de su vida o menos. */
export function isSmelterRushing(enemy: Pick<Enemy, 'kind' | 'hp' | 'level' | 'clone'>): boolean {
  return smelts(enemy.kind) && hpFraction(enemy) <= CHERNOBYL.rush.below;
}

/** Lo que anda respecto a su paso: su prisa (`Enemy.haste`) y, al rojo vivo, `CHERNOBYL.rush.pace` (CH-10). */
export function smelterPace(boss: Pick<Enemy, 'haste' | 'smelter'>): number {
  return boss.haste * (boss.smelter?.rushing ? CHERNOBYL.rush.pace : 1);
}

/** Lo que funde por segundo (CH-03), con la fuerza de todos. */
export function meltDps(): number {
  return CHERNOBYL.meltDps * enemyPower(1);
}

/** Lo que tarda en forjar un Brick de su guardia: menos si esta enfurecido (CH-06). */
export function forgeMs(enraged: boolean): number {
  return enraged ? CHERNOBYL.guard.forgeMs.enraged : CHERNOBYL.guard.forgeMs.calm;
}

/** Un Brick de su guardia, para medir la fila. */
const BRICK = { kind: 'brick', clone: false } as const;

/**
 * Donde va el Brick del sitio `slot` de su guardia con el en `x` (CH-05): delante, pegado a lo de detras como una tropa a
 * cubierto (`coverGap`). El sitio 1 va justo delante de el; el 2, delante del 1.
 */
export function guardX(x: number, slot: number): number {
  if (slot < 1) return x;
  return x - coverGap(BRICK, { kind: 'chernobyl', clone: false }) - (slot - 1) * coverGap(BRICK, BRICK);
}

/** ¿Esta fundida la casilla (CH-07)? */
export function isMolten(state: Pick<MatchState, 'slag'>, cell: Cell): boolean {
  return state.slag.some((c) => c.lane === cell.lane && c.col === cell.col);
}

/**
 * ¿La esta pisando ahora Chernobyl? Es la que funde en cada paso: repararla seria perder en el acto lo que se lleve ahi, asi
 * que recolocar no la admite hasta que pase a la siguiente.
 */
export function isUnderSmelter(state: Pick<MatchState, 'enemies'>, cell: Cell): boolean {
  return state.enemies.some((e) => e.smelter && e.hp > 0 && e.x < BOARD.columns && columnAt(e.x) === cell.col && pathLane(e.smelter, e.x) === cell.lane);
}

/** Las casillas fundidas sin `cell`: la repara el invento de recolocar (0.31.4) y vuelve a ser una casilla como las demas. */
export function repairCell(slag: readonly Cell[], cell: Cell): readonly Cell[] {
  return isMolten({ slag }, cell) ? slag.filter((c) => c.lane !== cell.lane || c.col !== cell.col) : slag;
}

/** Los Bricks vivos de la guardia de `bossId`, en `enemies`. */
export function guardOf(enemies: readonly Enemy[], bossId: number): Enemy[] {
  return enemies.filter((e) => e.guard?.of === bossId && e.hp > 0);
}

/** Quien va en la fila con el en `x`: el y su guardia viva, cada uno con su centro y su alcance (lo que tiene delante). */
function members(x: number, slots: readonly number[]): Array<{ readonly x: number; readonly reach: number }> {
  return [{ x, reach: ENEMIES.chernobyl.reach }, ...slots.map((slot) => ({ x: guardX(x, slot), reach: ENEMIES.brick.reach }))];
}

/** El primero de la fila (el que va mas a la izquierda) con el en `x` y la guardia de `slots`. */
function frontX(x: number, slots: readonly number[]): number {
  return Math.min(x, ...slots.map((slot) => guardX(x, slot)));
}

/**
 * Decide su camino (CH-04) hasta la columna `to`, de derecha a izquierda: cada `CHERNOBYL.turnEvery` columnas en un carril (en
 * cada una, enfurecido), la siguiente es la del carril de al lado, arriba o abajo al azar; en el borde, hacia dentro. Devuelve
 * el camino nuevo; el de antes no cambia.
 */
export function decidePath(path: ReadonlyArray<number | null>, to: number, enraged: boolean, random: () => number): Array<number | null> {
  const next = [...path];
  const every = enraged ? CHERNOBYL.turnEvery.enraged : CHERNOBYL.turnEvery.calm;
  for (let col = BOARD.columns - 2; col >= Math.max(0, to); col--) {
    if (next[col] !== null) continue;
    const lane = next[col + 1] as number;
    let run = 0;
    while (col + 1 + run < BOARD.columns && next[col + 1 + run] === lane) run++;
    if (run < every) {
      next[col] = lane;
      continue;
    }
    const sides = [lane - 1, lane + 1].filter((l) => l >= 0 && l < BOARD.lanes);
    next[col] = sides[Math.min(sides.length - 1, Math.floor(random() * sides.length))];
  }
  return next;
}

/**
 * La casilla siguiente de su camino (CH-04), la que brilla al rojo: la columna de delante de la que pisa el primero de la fila.
 * Null si el primero ya pisa la columna de la salida o su camino aun no llega ahi.
 */
export function glowingCell(boss: Pick<Enemy, 'x' | 'smelter'>, enemies: readonly Enemy[], bossId: number): Cell | null {
  const smelter = boss.smelter;
  if (!smelter) return null;
  const front = frontX(boss.x, guardOf(enemies, bossId).map((g) => (g.guard as Guard).slot));
  const col = Math.min(BOARD.columns, Math.floor(front)) - 1;
  const lane = col >= 0 ? smelter.path[col] : null;
  return lane === null || lane === undefined ? null : { lane, col };
}

/**
 * Lo que falta para que la fila llegue a la casilla que brilla (CH-04), a su paso y sin contar paradas: la vista la hace
 * brillar mas fuerte los ultimos `CHERNOBYL.glowStrongMs`. Null si no brilla ninguna.
 */
export function glowEtaMs(boss: Enemy, enemies: readonly Enemy[]): number | null {
  const cell = glowingCell(boss, enemies, boss.id);
  if (!cell || !boss.smelter) return null;
  const slots = guardOf(enemies, boss.id).map((g) => (g.guard as Guard).slot);
  const front = frontX(boss.x, slots);
  const reach = front === boss.x ? ENEMIES.chernobyl.reach : ENEMIES.brick.reach;
  const gap = Math.max(0, front - (cell.col + 0.5 + reach));
  return (gap / (ENEMIES.chernobyl.speed * smelterPace(boss))) * 1000;
}

/**
 * Lo primero sembrado que tiene delante en su camino quien va en la fila con su centro en `x` y alcance `reach`: su casilla y
 * hasta donde puede llegar su centro antes de tocarlo. Null si no hay nada en lo decidido del camino.
 */
function ahead(path: ReadonlyArray<number | null>, plants: ReadonlyArray<ReadonlyArray<Sown | null>>, x: number, reach: number): { readonly cell: Cell; readonly stop: number } | null {
  for (let col = BOARD.columns - 1; col >= 0; col--) {
    const lane = path[col];
    if (lane === null || lane === undefined || col + 0.5 >= x) continue;
    if (plants[lane][col]) return { cell: { lane, col }, stop: col + 0.5 + reach };
  }
  return null;
}

/**
 * Donde escupe (T-085, CH-11), con el primero de la fila en `front`: una casilla de su camino a `CHERNOBYL.spit.ahead` columnas
 * por delante de la que pisa, sin fundir. Si en alguna hay algo sembrado, una de esas. Null si no queda ninguna en el tablero.
 */
export function spitTarget(smelter: Pick<Smelter, 'path'>, front: number, plants: ReadonlyArray<ReadonlyArray<Sown | null>>, slag: readonly Cell[], random: () => number): Cell | null {
  const col = Math.min(BOARD.columns, Math.floor(front));
  const cells = CHERNOBYL.spit.ahead
    .map((d) => col - d)
    .filter((c) => c >= 0)
    .map((c): Cell => ({ lane: pathLane(smelter, c + 0.5), col: c }))
    .filter((cell) => !isMolten({ slag }, cell));
  const sown = cells.filter((cell) => plants[cell.lane][cell.col] !== null);
  const pool = sown.length > 0 ? sown : cells;
  return pool.length > 0 ? pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))] : null;
}

/** Deja `cell` fundida (CH-07), si no lo estaba: lo que hubiera ahi se pierde. Lo cuenta con un `cellMolten` o un `spitLanded`. */
function meltCell(cell: Cell, enemyId: number, type: 'cellMolten' | 'spitLanded', step: Pick<SmelterStep, 'plants' | 'slag' | 'events'>): void {
  if (isMolten({ slag: step.slag }, cell)) return;
  const lost = step.plants[cell.lane][cell.col] !== null;
  step.plants[cell.lane][cell.col] = null;
  step.slag.push(cell);
  step.events.push({ type, enemyId, cell, lost });
  if (lost) step.events.push({ type: 'plantDestroyed', cell });
}

/** Lo que necesita un paso de Chernobyl, ademas de el. */
export interface SmelterStep {
  /** Los enemigos al empezar el paso: de ahi sale su guardia viva. */
  readonly before: readonly Enemy[];
  readonly plants: Array<Array<Sown | null>>;
  /** Las casillas fundidas; las nuevas se anaden aqui. */
  readonly slag: Cell[];
  readonly dtMs: number;
  /** Su reloj de andar y de fundir, frenado si el hielo lo frena. */
  readonly walkMs: number;
  readonly meltMs: number;
  /** Lo que avanza respecto a su paso (`Enemy.haste`). */
  readonly pace: number;
  readonly outbreak: OutbreakId;
  readonly events: CombatEvent[];
  readonly newId: () => number;
  readonly random: () => number;
  /** Los Bricks que forja en este paso: entran en juego despues de mover a los demas. */
  readonly forged: Enemy[];
}

/**
 * Un paso de Chernobyl (T-080): se enfurece si toca (CH-06), decide su camino hasta la casilla siguiente de la fila (CH-04),
 * anda con su guardia hasta que el primero toca algo sembrado y, parados, lo funde (CH-09); la casilla en la que entra queda
 * fundida, y lo que hubiera ahi se pierde sin devolver nada (CH-07). Si le falta guardia, la forja (CH-05). Devuelve true si
 * salio del jardin por la izquierda: se pierde la partida. Su guardia la coloca `marchGuard`, al acabar de mover a todos.
 */
export function stepSmelter(e: Mutable<Enemy>, step: SmelterStep): boolean {
  let smelter = e.smelter as Smelter;
  const { plants, events } = step;
  const enraged = smelter.enraged || isSmelterEnraged(e);
  if (enraged && !smelter.enraged) events.push({ type: 'smelterEnraged', enemyId: e.id });
  const rushing = smelter.rushing || isSmelterRushing(e);
  if (rushing && !smelter.rushing) events.push({ type: 'smelterRushing', enemyId: e.id });
  const pace = step.pace * (rushing ? CHERNOBYL.rush.pace : 1);
  const slots = guardOf(step.before, e.id).map((g) => (g.guard as Guard).slot);
  const path = decidePath(smelter.path, Math.floor(Math.min(BOARD.columns, frontX(e.x, slots))) - 1, enraged, step.random);
  e.attackMs = null;

  // Anda con su guardia hasta que alguien de la fila toca lo que tiene delante.
  const stops = members(e.x, slots).flatMap((member) => {
    const found = ahead(path, plants, member.x, member.reach);
    // Hasta donde puede llegar el con este de la fila tocando lo suyo.
    return found ? [{ cell: found.cell, limit: found.stop + (e.x - member.x) }] : [];
  });
  const x = Math.min(e.x, Math.max(e.x - (ENEMIES.chernobyl.speed * pace * step.walkMs) / 1000, ...stops.map((s) => s.limit)));
  // Lo que toca alguien de la fila; lo mas cercano a el primero: lo que tiene justo delante antes que lo de su guardia.
  const touched = stops.filter((s) => s.limit >= x - NEAR).sort((a, b) => b.cell.col - a.cell.col);
  const melting = touched.length > 0 ? touched[0].cell : null;
  if (melting) {
    const sown = plants[melting.lane][melting.col] as Sown;
    const same = smelter.melting?.lane === melting.lane && smelter.melting.col === melting.col;
    if (!same) events.push({ type: 'meltStarted', enemyId: e.id, cell: melting });
    // Una mina no se funde: estalla al llegar la fila, como con cualquiera (MINE.detectRadius es mayor que su alcance).
    if (sown.kind !== 'mine') damageSown(plants, melting, (meltDps() * step.meltMs) / 1000, events);
  }
  e.x = x;
  if (e.x < 0) return true;
  smelter = { ...smelter, path, melting, enraged, rushing };
  e.lane = laneOf(smelter, e.kind, e.x);

  // La casilla de su camino en la columna que pisa con el centro queda fundida (CH-07): lo que hubiera ahi se pierde. No la del
  // carril que lleva, que cambia con la punta: al pasar al carril de al lado fundiria una que nunca brillo.
  if (e.x < BOARD.columns) meltCell({ lane: pathLane(smelter, e.x), col: columnAt(e.x) }, e.id, 'cellMolten', step);

  // Enfurecido, escupe metal fundido unas casillas por delante (T-085, CH-11): cae, brilla y funde. Uno cada vez.
  let spit = smelter.spit;
  let spitMs = smelter.spitMs;
  if (spit) {
    spit = { ...spit, ms: spit.ms - step.meltMs };
    if (spit.ms <= 0) {
      // El paraguas (T-119, PG-01) para la gota y salva la casilla. La que pisa el, no: eso no cae de arriba.
      if (shelterIn(plants, spit.cell, UMBRELLA.weight.chernobylSpit, events)) events.push({ type: 'spitLanded', enemyId: e.id, cell: spit.cell, lost: false, sheltered: true });
      else meltCell(spit.cell, e.id, 'spitLanded', step);
      spit = null;
    }
  }
  if (enraged) {
    spitMs = (spitMs ?? CHERNOBYL.spit.firstMs) - step.meltMs;
    if (spitMs <= 0 && !spit) {
      const cell = spitTarget(smelter, frontX(e.x, slots), plants, step.slag, step.random);
      if (cell) {
        spit = { cell, ms: CHERNOBYL.spit.warnMs };
        events.push({ type: 'spitThrown', enemyId: e.id, cell });
      }
      spitMs = CHERNOBYL.spit.everyMs;
    }
    spitMs = Math.max(0, spitMs);
  }
  smelter = { ...smelter, spit, spitMs };

  // Forja la guardia que le falta (CH-05), de una en una, en el sitio libre mas cercano a el.
  const missing = Array.from({ length: CHERNOBYL.guard.size }, (_, i) => i + 1).filter((slot) => !slots.includes(slot));
  let forge = missing.length > 0 ? (smelter.forgeMs ?? forgeMs(enraged)) - step.dtMs : null;
  if (forge !== null && forge <= 0 && guardX(e.x, missing[0]) >= 0) {
    const slot = missing[0];
    const level = CHERNOBYL.guard.level;
    const gx = guardX(e.x, slot);
    const brick: Enemy = { ...newEnemy(step.newId(), 'brick', laneOf(smelter, 'brick', gx), gx, enemyMaxHp('brick', level), 1, level, troopVariant('brick', step.outbreak)), guard: { of: e.id, slot } };
    step.forged.push(brick);
    events.push({ type: 'guardForged', enemyId: e.id, guard: brick });
    forge = missing.length > 1 ? forgeMs(enraged) : null;
  }
  e.smelter = { ...smelter, forgeMs: forge === null ? null : Math.max(0, forge) };
  return false;
}

/**
 * Coloca la guardia de cada Chernobyl en su sitio de la fila (CH-05), por su camino y en el carril de la columna que pisa. No
 * anda ni muerde por su cuenta: va a su paso, y se para cuando el se para. El Brick cuyo jefe ya no esta (en pruebas) sigue
 * como uno cualquiera. Quita de `enemies` a los que salen del jardin por la izquierda y devuelve cuantos salieron: cada uno
 * resta una vida, como cualquier tropa.
 */
export function marchGuard(enemies: Array<Mutable<Enemy>>, events: CombatEvent[]): number {
  let escaped = 0;
  for (let i = enemies.length - 1; i >= 0; i--) {
    const g = enemies[i];
    if (!g.guard || g.hp <= 0) continue;
    const of = g.guard.of;
    const boss = enemies.find((e) => e.id === of && e.hp > 0 && e.smelter);
    if (!boss?.smelter) {
      g.guard = null;
      continue;
    }
    g.x = guardX(boss.x, g.guard.slot);
    g.attackMs = null;
    if (g.x < 0) {
      escaped++;
      events.push({ type: 'enemyEscaped', enemyId: g.id, lane: g.lane, kind: g.kind });
      enemies.splice(i, 1);
      continue;
    }
    g.lane = laneOf(boss.smelter, g.kind, g.x);
  }
  return escaped;
}

/**
 * Saca a Chernobyl con su guardia (CH-05) para que el primero de la fila salga en `x` de `lane`, como cualquier tropa por su
 * agujero: el va detras, a su sitio. Quedan los ultimos de `enemies`, el el primero de ellos.
 */
export function spawnSmelter(state: MatchState, lane: number, x: number): MatchState {
  const slots = Array.from({ length: CHERNOBYL.guard.size }, (_, i) => i + 1);
  const bossX = x + (x - frontX(x, slots));
  const boss = newEnemy(state.nextId, 'chernobyl', lane, bossX, enemyMaxHp('chernobyl'), 1, 1, troopVariant('chernobyl', state.outbreak));
  const level = CHERNOBYL.guard.level;
  const guard = slots.map((slot, i): Enemy => ({
    ...newEnemy(state.nextId + 1 + i, 'brick', lane, guardX(bossX, slot), enemyMaxHp('brick', level), 1, level, troopVariant('brick', state.outbreak)),
    guard: { of: state.nextId, slot },
  }));
  return { ...state, enemies: [...state.enemies, boss, ...guard], nextId: state.nextId + 1 + guard.length };
}
