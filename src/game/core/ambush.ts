/**
 * La derrota obligada del primer intento de un brote (T-124; SL-06 a SL-09 y DO-03 a DO-06, Carmine): el jefe llega antes de tiempo, nada de lo que
 * lleva el jugador le alcanza y Boxer manda retirarse. Solo el brote 12, Slammer. Cuando llega y cuando se corta son datos del brote
 * (`OutbreakScript.trial.ambush`); como ataca ese dia, `Dive.ambush` (`diveFight.ts`).
 *
 * La lleva la partida (`MatchState.ambush`) desde que empieza y no cambia, asi que una guardada sigue igual. El guion de las rondas es el de siempre
 * (DO-04): el jefe entra aparte (`springAmbush`, desde `stepRound`). `stepAmbush` cuenta el tiempo y lo aplastado y dice cuando se corta (`over`).
 *
 * Con el jefe en el jardin ya no se pierde de verdad: si cruza la ultima vida, es el corte. El corte no es una derrota ni se cobra: lo que pasa con el
 * lo hace `MatchEnd.retreat` (`scenes/board/matchEnd.ts`).
 */
import { spawnEnemy, type CombatStep } from './combat';
import { ambushDive } from './diveFight';
import type { MatchState } from './match';
import { outbreakScript, type AmbushScript, type OutbreakId } from './outbreaks';

export interface Ambush {
  /** Lo que lleva el jefe en el jardin, o null hasta que llega. */
  readonly sinceMs: number | null;
  /** Lo que aplasto. Lo que se pierda por las tropas no cuenta. */
  readonly crushed: number;
  /** Boxer ya mando retirarse: la partida se acabo. */
  readonly over: boolean;
}

/** La de ese brote, o null si no obliga a perder. */
const scriptOf = (outbreak: OutbreakId): AmbushScript | null => outbreakScript(outbreak).trial?.ambush ?? null;

/** Con que empieza el primer intento de `outbreak`; null si ese brote no obliga a perder. */
export function newAmbush(outbreak: OutbreakId): Ambush | null {
  return scriptOf(outbreak) && { sinceMs: null, crushed: 0, over: false };
}

/** ¿Esta ya el jefe en el jardin? */
export function isAmbushed({ ambush }: Pick<MatchState, 'ambush'>): boolean {
  return ambush !== null && ambush.sinceMs !== null;
}

/** ¿Mando ya Boxer retirarse? */
export function isCutShort({ ambush }: Pick<MatchState, 'ambush'>): boolean {
  return ambush?.over === true;
}

/**
 * Con `elapsedMs` de ataque en la ronda `index`, el jefe entra si es su hora, el ultimo de `enemies`. Sale aunque no quepa, como todos los jefes. Null
 * si no le toca o ya salio.
 */
export function springAmbush(state: MatchState, index: number, elapsedMs: number, spawnX: number): MatchState | null {
  const script = scriptOf(state.outbreak);
  const { boss } = outbreakScript(state.outbreak);
  if (!state.ambush || !script || !boss || isAmbushed(state) || index !== script.round || elapsedMs < script.atMs) return null;
  const out = spawnEnemy(state, boss, script.lane, spawnX);
  const arrived = out.enemies[out.enemies.length - 1];
  return { ...out, enemies: [...state.enemies, { ...arrived, dive: ambushDive(arrived) }], ambush: { ...state.ambush, sinceMs: 0 } };
}

/**
 * Tras un paso del combate de `dtMs`, con el jefe en el jardin: cuenta el tiempo y lo que aplasto, y corta a la hora, al llegar al tope o si cruzo la
 * ultima vida, que no se pierde. Ya cortada, o sin el, devuelve el mismo paso.
 */
export function stepAmbush(step: CombatStep, dtMs: number): CombatStep {
  const { state, events } = step;
  const { ambush } = state;
  const script = scriptOf(state.outbreak);
  if (!ambush || ambush.sinceMs === null || ambush.over || !script) return step;
  const sinceMs = ambush.sinceMs + dtMs;
  const crushed = ambush.crushed + events.filter((event) => event.type === 'dived' && event.hit === 'crushed').length;
  const over = sinceMs >= script.lastsMs || crushed >= script.maxCrushed || state.lives <= 0;
  return { ...step, state: { ...state, lives: Math.max(1, state.lives), ambush: { sinceMs, crushed, over } } };
}

/** ¿Es el primer intento de una partida guardada de `outbreak`? Una ya cortada no se guarda. */
export function isAmbush(value: unknown, outbreak: OutbreakId): value is Ambush {
  if (typeof value !== 'object' || value === null || !scriptOf(outbreak)) return false;
  const { sinceMs, crushed, over } = value as Ambush;
  return (sinceMs === null || (Number.isFinite(sinceMs) && sinceMs >= 0)) && Number.isInteger(crushed) && crushed >= 0 && over === false;
}
