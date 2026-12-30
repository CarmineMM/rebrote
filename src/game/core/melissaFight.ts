/**
 * La pelea a saltos de Melissa, la Mensajera (T-065, ML-10, Carmine, 13 dic 2026). Al final de la ronda 8, tras su escolta,
 * suelta el escudo y, posada en una casilla, descansa; avisa del siguiente salto con su sombra en la casilla a la que va y vuela
 * ahi: una columna mas cerca de la salida, a otro carril al azar y a una casilla libre (si no hay, aplasta lo de la elegida,
 * ML-04). En el aire no le dan las balas ni las minas. Si salta desde la columna de la salida, se va del jardin y se pierde la
 * partida. Lo llama `stepCombat` en cada paso; sus numeros son `MELISSA.fight`.
 */
import { MELISSA, UMBRELLA } from '../config/balance';
import type { Cell } from './board';
import type { Enemy } from './combat';
import type { CombatEvent } from './combatEvents';
import type { Sown } from './match';
import { bounceCell, shelterIn } from './mounts';
import { SLEEPERS, landingLanes, pickLanding, restingFlight, type Flight, type Statue } from './sleepers';

type MutableEnemy = { -readonly [K in keyof Enemy]: Enemy[K] };

/**
 * La casilla a la que volara desde `from` (ML-10): una columna mas cerca de la salida, en otro carril al azar y, si la hay, libre.
 * Null si ya esta en la columna de la salida: el siguiente salto la saca del jardin.
 */
export function chooseHop(plants: readonly (readonly (Sown | null)[])[], from: Cell, random: () => number): Cell | null {
  const col = from.col - 1;
  if (col < 0) return null;
  return pickLanding(plants, col, landingLanes(SLEEPERS.melissa, from.lane), SLEEPERS.melissa.prefersFree, random);
}

/**
 * La casilla a la que va a saltar Melissa en su pelea (ML-10): la de su sombra, mientras avisa y mientras vuela. Null si descansa
 * o si el salto la saca del jardin. La marca la escena y la mira el bot que esquiva.
 */
export function hopTarget(state: { readonly enemies: readonly Pick<Enemy, 'statue'>[] }): Cell | null {
  for (const enemy of state.enemies) {
    const flight = enemy.statue?.flight;
    if (flight && flight.stage !== 'rest' && flight.to) return flight.to;
  }
  return null;
}

/**
 * Avanza `dtMs` la pelea de Melissa `e` (despierta, con `statue.flight`): en tierra descansa al paso de su reloj de andar
 * (`walkMs`: frenada por el hielo descansa mas); el aviso y el vuelo van a tiempo fijo, como el aviso de Creeper. Al posarse
 * aplasta lo de la casilla si la columna estaba llena (en `plants`, sin devolver nada) o, si lleva paraguas (T-119), rebota: vuelve a donde estaba y
 * no avanza. Devuelve true si se fue del jardin:
 * la partida esta perdida y ya no sigue en el tablero.
 */
export function stepFlight(
  e: MutableEnemy,
  dtMs: number,
  walkMs: number,
  plants: Array<Array<Sown | null>>,
  events: CombatEvent[],
  random: () => number,
): boolean {
  const statue = e.statue as Statue;
  const current = statue.flight as Flight;
  const ms = current.ms - (current.stage === 'rest' ? walkMs : dtMs);
  let flight: Flight = { ...current, ms };
  if (ms <= 0 && current.stage === 'rest') {
    const to = chooseHop(plants, current.from, random);
    flight = { stage: 'warn', ms: MELISSA.fight.warnMs, from: current.from, to };
    events.push({ type: 'flightWarned', enemyId: e.id, from: current.from, to, warnMs: MELISSA.fight.warnMs });
  } else if (ms <= 0 && current.stage === 'warn') {
    flight = { ...current, stage: 'air', ms: MELISSA.fight.airMs };
    // Como Creeper al despegar, ya esta en su carril y su columna nuevos; en el aire no le dan.
    if (current.to) [e.lane, e.x] = [current.to.lane, current.to.col + 0.5];
    events.push({ type: 'flew', enemyId: e.id, from: current.from, to: current.to });
  } else if (ms <= 0 && current.stage === 'air') {
    if (!current.to) return true;
    const bounced = shelterIn(plants, current.to, UMBRELLA.weight.melissa, events) ? current.to : null;
    const to = bounced ? bounceCell(plants, current.from, bounced) : current.to;
    [e.lane, e.x] = [to.lane, to.col + 0.5];
    const crushed = plants[to.lane][to.col] !== null;
    plants[to.lane][to.col] = null;
    flight = restingFlight(to);
    events.push({ type: 'flightLanded', enemyId: e.id, cell: to, crushed, ...(bounced && { bounced }) });
    if (crushed) events.push({ type: 'plantDestroyed', cell: to });
  }
  e.statue = { ...statue, flight };
  return false;
}
