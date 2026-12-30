/**
 * Lo que sabe el bot de la simulacion contra Chernobyl, el Fundidor (T-080): que casillas no le sirven para sembrar (las fundidas
 * y las que va a fundir) y que hace con lo que tiene en la casilla que brilla, arrancarlo o dejar que lo funda. Bajo el metal que
 * escupe (T-085), lo arranca. Lo usa `bot.ts`;
 * en los demas brotes no hay escoria ni Chernobyl, y nada de esto cambia lo que hace el bot.
 */
import { BOARD, COSTS, SHIELD } from '../config/balance';
import type { Cell } from '../core/board';
import type { Enemy } from '../core/combat';
import { sownAt, type MatchState } from '../core/match';
import { uprootRefund, uprootSown } from '../core/sownActions';
import { isCovered } from './umbrellaBot';
import { glowEtaMs, glowingCell, isMolten } from '../core/smelter';

/**
 * Cuando a la fila le falta esto o menos para llegar a la casilla que brilla, el bot decide que hace con lo que hay ahi: hasta
 * entonces sigue disparando. Un segundo, que el bot piensa cada cuarto de segundo y la fila avanza 0,05 casillas en el.
 */
const DECIDE_ETA_MS = 1000;

const same = (a: Cell, b: Cell): boolean => a.lane === b.lane && a.col === b.col;

/** Los Chernobyl vivos del tablero. */
function smelters(state: MatchState): Enemy[] {
  return state.enemies.filter((e) => e.smelter && e.hp > 0);
}

/** Las casillas que va a fundir, por partida: el bot las mira muchas veces en cada momento. */
const doomedCache = new WeakMap<MatchState, readonly Cell[]>();

/**
 * Las casillas que va a fundir cada Chernobyl con lo que ya tiene decidido de su camino (CH-04, CH-07): las de su camino en las
 * columnas desde la que brilla hasta la que pisa el, una por columna, y la del metal que escupio (T-085, CH-11). Sembrar en
 * cualquiera de ellas es tirar la moneda.
 */
export function doomedCells(state: MatchState): readonly Cell[] {
  const cached = doomedCache.get(state);
  if (cached) return cached;
  const cells: Cell[] = [];
  for (const boss of smelters(state)) {
    const spit = boss.smelter?.spit;
    if (spit) cells.push(spit.cell);
    const glow = glowingCell(boss, state.enemies, boss.id);
    const path = boss.smelter?.path;
    if (!glow || !path) continue;
    const last = Math.min(BOARD.columns - 1, Math.floor(boss.x));
    for (let col = glow.col; col <= last; col++) {
      const lane = path[col];
      if (lane === null || lane === undefined) continue;
      cells.push({ lane, col });
    }
  }
  doomedCache.set(state, cells);
  return cells;
}

/** ¿No le sirve la casilla al bot (T-080)? La fundida (CH-07), donde no se puede, y la que va a fundir (`doomedCells`). */
export function smelterBlocks(state: MatchState, at: Cell): boolean {
  return isMolten(state, at) || doomedCells(state).some((cell) => same(cell, at));
}

/** La casilla que brilla de cada Chernobyl vivo, con lo que le falta a su fila para llegar. */
function glowing(state: MatchState): Array<{ readonly cell: Cell; readonly etaMs: number; readonly melting: boolean }> {
  return smelters(state).flatMap((boss) => {
    const cell = glowingCell(boss, state.enemies, boss.id);
    const etaMs = glowEtaMs(boss, state.enemies);
    const melting = boss.smelter?.melting ?? null;
    return cell && etaMs !== null ? [{ cell, etaMs, melting: melting !== null && same(melting, cell) }] : [];
  });
}

/**
 * Lo que hace el bot con lo que tiene en la casilla que brilla (T-080), un segundo antes de que llegue la fila (`DECIDE_ETA_MS`):
 * lo arranca o lo deja fundir, segun le convenga. Dejarlo para a la fila entera mientras lo funde, y todo lo demas le dispara;
 * arrancarlo devuelve la mitad de lo gastado (`uprootRefund`). Las dos cosas se miden en vida que tiene que fundir: la que le
 * queda a la pieza, frente a la que darian en muros lo que devuelve (`SHIELD.wallHp` por cada `COSTS.shield`). Si lo devuelto,
 * en muros, aguantaria mas, la arranca; si no, la deja. Asi:
 * - Un muro se queda: devuelve medio muro y aguanta uno entero. Compra tiempo.
 * - Una mina no se arranca ni se funde: estalla al llegar la fila.
 * - Una ballesta se arranca: tiene poca vida y devuelve la mitad de su precio.
 * - Una disparadora, segun lo gastado en ella y su vida: la recien sembrada se arranca; la fusionada, de nivel alto o con escudo,
 *   que aguanta mas que un muro, se deja.
 * Lo que ya esta fundiendo no lo toca: arrancarlo a medio fundir devolveria lo mismo (AR-06) y el bot no juega a eso.
 */
export function glowUproot(state: MatchState): MatchState | null {
  // Bajo el metal que escupio (T-085) se pierde todo sin parar a nadie: se arranca siempre, un segundo antes, si devuelve algo.
  for (const boss of smelters(state)) {
    const spit = boss.smelter?.spit;
    if (!spit || spit.ms > DECIDE_ETA_MS || !sownAt(state, spit.cell) || isCovered(state, spit.cell)) continue;
    if ((uprootRefund(state, spit.cell) ?? 0) > 0) return uprootSown(state, spit.cell);
  }
  for (const { cell, etaMs, melting } of glowing(state)) {
    if (etaMs > DECIDE_ETA_MS || melting) continue;
    const sown = sownAt(state, cell);
    const refund = uprootRefund(state, cell);
    if (!sown || refund === null) continue;
    if ((refund * SHIELD.wallHp) / COSTS.shield > sown.hp) return uprootSown(state, cell);
  }
  return null;
}

/**
 * Cuantas casillas que brillaban en `before` tenian algo y en `after` estan vacias: lo que el bot quito de ahi al pensar (lo
 * arranco o, si era la columna de fusionar, lo fusiono en otra). Para la tabla de la simulacion.
 */
export function clearedGlowing(before: MatchState, after: MatchState): number {
  return glowing(before).filter(({ cell }) => sownAt(before, cell) && !sownAt(after, cell)).length;
}
