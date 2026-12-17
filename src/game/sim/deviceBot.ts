/**
 * Lo que hace el bot de la simulacion con los ingenios de Ada (T-081), con `devices` en su estilo (`bot.ts`): la partida trae
 * la rueda dentada y los abrojos, y los usa como un jugador que sabe lo que hace, solo en el ataque.
 * - **La rueda** (`wheelMove`): en el carril con mas enemigos en el cesped y en el suelo, en cuanto junta `WHEEL_CROWD`; o,
 *   antes, en el del jefe si ya pisa el cesped y va por el suelo.
 * - **Los abrojos** (`caltropsMove`): delante de un Brick que pisa el cesped (o del grupo mas grande, si junta
 *   `CALTROPS_CROWD`), en la primera columna libre por delante de lo suyo, para que crucen las tres casillas enteras.
 * No son parte del juego: solo los usa `outbreaks.sim.ts` (`npm run sim`).
 */
import { BOARD } from '../config/balance';
import type { Cell } from '../core/board';
import { isBoss, isOutOfReach, onLawn, type Enemy } from '../core/combat';
import { caltropsBlocker, launchWheel, scatterCaltrops, wheelBlocker } from '../core/devices';
import type { MatchState } from '../core/match';
import type { CarriedPower } from '../core/powers';

/** Lo que trae la partida del bot que usa ingenios: los dos (IG-04 deja llevar dos). */
export const DEVICE_LOADOUT: readonly CarriedPower[] = [
  { id: 'gearWheel', level: 1 },
  { id: 'caltrops', level: 1 },
];

/** Enemigos en un carril que merecen la rueda. */
const WHEEL_CROWD = 4;
/** Enemigos en un carril que merecen los abrojos, sin Brick. */
const CALTROPS_CROWD = 5;

/** Los que cuentan: en el cesped, vivos y en el suelo. */
const grounded = (state: MatchState, lane: number): Enemy[] => state.enemies.filter((e) => e.lane === lane && e.hp > 0 && onLawn(e) && !isOutOfReach(e));

/** El carril con mas enemigos en el suelo y cuantos. */
function busiestLane(state: MatchState): { lane: number; count: number } {
  let best = { lane: 0, count: -1 };
  for (let lane = 0; lane < BOARD.lanes; lane++) {
    const count = grounded(state, lane).length;
    if (count > best.count) best = { lane, count };
  }
  return best;
}

/** Echa a rodar la rueda donde mas sirve, o null si aun no merece la pena (o no se puede). */
export function wheelMove(state: MatchState): MatchState | null {
  if (state.round.phase !== 'attack' || wheelBlocker(state, 0) === 'not-carried') return null;
  const boss = state.enemies.find((e) => isBoss(e.kind) && e.hp > 0 && onLawn(e) && !isOutOfReach(e));
  const busiest = busiestLane(state);
  const lane = boss ? boss.lane : busiest.count >= WHEEL_CROWD ? busiest.lane : null;
  if (lane === null || wheelBlocker(state, lane) !== null) return null;
  return launchWheel(state, lane);
}

/**
 * Tira los abrojos delante del enemigo mas adelantado de un carril con un Brick (o del mas concurrido): en la primera columna
 * libre a su izquierda, que va a cruzar. Null si no merece la pena o no cabe en ninguna.
 */
export function caltropsMove(state: MatchState): MatchState | null {
  if (state.round.phase !== 'attack' || caltropsBlocker(state, { lane: 0, col: 0 }) === 'not-carried') return null;
  const brick = state.enemies.find((e) => e.kind === 'brick' && e.hp > 0 && onLawn(e));
  const busiest = busiestLane(state);
  const lane = brick ? brick.lane : busiest.count >= CALTROPS_CROWD ? busiest.lane : null;
  if (lane === null) return null;
  const front = Math.min(...grounded(state, lane).map((e) => e.x), brick?.x ?? Infinity);
  for (let col = Math.min(BOARD.columns - 1, Math.floor(front) - 1); col >= 0; col--) {
    const at: Cell = { lane, col };
    if (caltropsBlocker(state, at) === null) return scatterCaltrops(state, at).state;
  }
  return null;
}
