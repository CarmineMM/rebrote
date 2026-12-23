/**
 * Lo que hacen los bots con las puertas en el cesped (T-093): no sembrar donde hay una abierta y, el que las empuja, alejarlas.
 *
 * Empujar (`pushDoors`) es sembrar en la preparacion una mina de fuego en la casilla marcada: la puerta se abre una columna mas lejos y
 * la mina espera a quien salga. Como en la preparacion no entra moneda, ahorra para ello al final del ataque (`savesForDoors`). Solo
 * con su primera columna ya montada: empujando desde la ronda 1 se queda sin moneda para ella y pierde antes.
 */
import { BOARD, COSTS } from '../config/balance';
import { doorCell } from '../core/doors';
import { cardPlay, plantAt, playCard, type MatchState } from '../core/match';
import { roundCount } from '../core/outbreaks';
import { roundScript } from '../core/rounds';

/** ¿Tiene ya en cada carril la primera disparadora con `cannons` canones? */
function settled(state: MatchState, cannons: number): boolean {
  return Array.from({ length: BOARD.lanes }, (_, lane) => plantAt(state, { lane, col: 0 })).every((plant) => plant !== null && plant.shooter.cannons >= cannons);
}

/** En la preparacion: una mina en la casilla marcada de cada puerta que sigue en la columna del guion. Una vez por puerta. */
export function pushDoors(state: MatchState, cannons: number): MatchState | null {
  if (state.round.phase !== 'prep' || !settled(state, cannons)) return null;
  const col = roundScript(state.outbreak, state.round.index).doors?.col;
  for (const door of state.round.doors) {
    const at = doorCell(state, door);
    if (at && at.col === col && cardPlay(state, 'fire', at).blocker === null) return playCard(state, 'fire', at);
  }
  return null;
}

/** ¿Guarda ahora la moneda para las puertas de la ronda siguiente? Con todo el guion de esta ya fuera, hasta tener para todas. */
export function savesForDoors(state: MatchState, cannons: number): 'wait' | null {
  const { index, phase, released } = state.round;
  if (phase !== 'attack' || index + 1 >= roundCount(state.outbreak) || released < roundScript(state.outbreak, index).groups.length) return null;
  if (!settled(state, cannons)) return null;
  const count = roundScript(state.outbreak, index + 1).doors?.count ?? 0;
  return state.balance < count * COSTS.fire ? 'wait' : null;
}
