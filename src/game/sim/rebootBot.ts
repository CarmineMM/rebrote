/**
 * Lo que hace el bot con la granada (T-100), con `grenade` en su estilo (`bot.ts`): la partida trae una (`GRENADE_LOADOUT`), y la lanza
 * cuando Sasser cuenta, a la casilla donde pilla a mas. En la ultima ronda con reinicios, la mas dura:
 * - **`now`**: en cuanto pilla a un grupo mientras cuenta: lo que tumba se levanta.
 * - **`save`**: la guarda hasta que falta lo justo para que estalle con las siluetas ya de pie.
 * Y en su pelea (T-101), **`cancel`**: la guarda para una cuenta que solo se cancela con ella (`cancelMove`).
 * No es parte del juego: solo lo usa `sasser.sim.ts` (`npm run sim`).
 */
import { BOARD, GRENADE } from '../config/balance';
import type { Cell } from '../core/board';
import { isOutOfReach, onLawn } from '../core/combat';
import type { MatchState } from '../core/match';
import { grenadeAt, grenadeBlocker, powerLevel, throwGrenade, type CarriedPower } from '../core/powers';
import { outbreakScript } from '../core/outbreaks';
import { cancelCost, fightsByRebooting } from '../core/rebootFight';

/** La granada que trae la partida: la de alguien que llega al brote 10 con los primeros inventos mejorados. */
export const GRENADE_LOADOUT: readonly CarriedPower[] = [{ id: 'grenade', level: 5 }];

/** A cuantos tiene que pillar para que merezca la pena. */
const CROWD = 4;
/** Lo que tarda en estallar desde que se lanza. */
const DELAY_MS = GRENADE.flightMs + GRENADE.fuseMs;

/** Lanza la granada donde mas pilla, o null si aun no merece la pena, no es su momento o no queda. */
export function grenadeMove(state: MatchState, when: 'now' | 'save' | 'cancel'): MatchState | null {
  if (when === 'cancel') return cancelMove(state);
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

/**
 * La granada, para cancelarle la cuenta a Sasser (T-101): se la lanza encima si con lo que le va a quitar llega a lo que falta. Como la suelta
 * en cuanto le sale la cuenta, es lo que haria quien la guarda para eso; si el resto lo tienen que poner las semillas, espera a que lo pongan.
 */
function cancelMove(state: MatchState): MatchState | null {
  const { reboot, rebootFight } = state.round;
  const boss = state.enemies.find((e) => fightsByRebooting(e.kind));
  if (!boss || !reboot || rebootFight?.stage !== 'count' || reboot.ms <= DELAY_MS) return null;
  const missing = cancelCost(rebootFight.cancels) - (rebootFight.hpAtCount - boss.hp);
  if (grenadeAt(powerLevel(state, 'grenade')).damage < missing) return null;
  const cell = { lane: boss.lane, col: Math.min(BOARD.columns - 1, Math.max(0, Math.floor(boss.x))) };
  return grenadeBlocker(state, cell) === null ? throwGrenade(state, cell) : null;
}
