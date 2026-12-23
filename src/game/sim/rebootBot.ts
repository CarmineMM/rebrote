/**
 * Lo que hace el bot con la granada (T-100), con `grenade` en su estilo (`bot.ts`): la partida trae una (`GRENADE_LOADOUT`), y la lanza en
 * la ultima ronda con reinicios, la mas dura, cuando Sasser cuenta, a la casilla donde pilla a mas. Los dos estilos solo se separan en eso:
 * - **`now`**: en cuanto pilla a un grupo mientras cuenta: lo que tumba se levanta.
 * - **`save`**: la guarda hasta que falta lo justo para que estalle con las siluetas ya de pie.
 * No es parte del juego: solo lo usa `sasser.sim.ts` (`npm run sim`).
 */
import { BOARD, GRENADE } from '../config/balance';
import type { Cell } from '../core/board';
import { isOutOfReach, onLawn } from '../core/combat';
import type { MatchState } from '../core/match';
import { grenadeAt, grenadeBlocker, powerLevel, throwGrenade, type CarriedPower } from '../core/powers';
import { outbreakScript } from '../core/outbreaks';

/** La granada que trae la partida: la de alguien que llega al brote 10 con los primeros inventos mejorados. */
export const GRENADE_LOADOUT: readonly CarriedPower[] = [{ id: 'grenade', level: 5 }];

/** A cuantos tiene que pillar para que merezca la pena. */
const CROWD = 4;
/** Lo que tarda en estallar desde que se lanza. */
const DELAY_MS = GRENADE.flightMs + GRENADE.fuseMs;

/** Lanza la granada donde mas pilla, o null si aun no merece la pena, no es su momento o no queda. */
export function grenadeMove(state: MatchState, when: 'now' | 'save'): MatchState | null {
  const { index, reboot } = state.round;
  const last = outbreakScript(state.outbreak).rounds.findLastIndex((round) => round.reboots);
  if (!reboot || index !== last || (when === 'save' && reboot.ms >= DELAY_MS) || grenadeBlocker(state, { lane: 0, col: 0 }) !== null) return null;
  const standing = state.enemies.filter((e) => e.hp > 0 && onLawn(e) && !isOutOfReach(e));
  const targets = when === 'save' ? [...standing, ...reboot.fallen] : standing;
  const { radius } = grenadeAt(powerLevel(state, 'grenade'));
  let best: { at: Cell; hits: number } | null = null;
  for (let lane = 0; lane < BOARD.lanes; lane++) {
    for (let col = 0; col < BOARD.columns; col++) {
      const hits = targets.filter((e) => Math.hypot(e.x - (col + 0.5), e.lane - lane) <= radius - 0.3).length;
      if (hits >= CROWD && (!best || hits > best.hits)) best = { at: { lane, col }, hits };
    }
  }
  return best && throwGrenade(state, best.at);
}
