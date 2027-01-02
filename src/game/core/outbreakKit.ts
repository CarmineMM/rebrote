/**
 * Lo que un brote obliga, presta o no deja llevar hasta vencer a su jefe (T-122, ADR-0036): las piezas con candado, la traca prestada y el
 * Tirachinas fuera en el de Slammer. Son datos del brote (`OutbreakScript.trial`); aqui, las reglas puras que los leen.
 *
 * Es la unica excepcion a que ninguna carta es obligatoria (EC-01). Va en tres tiempos: el primer intento (sin piezas nuevas), la revancha (las
 * piezas puestas y con candado) y, vencido el jefe, todo libre. Nada de esto toca lo que el jugador tiene elegido para los demas brotes.
 */
import { LIMITS, OUTBREAKS } from '../config/balance';
import { CARDS, chosenCards, choosesCards, matchCards, usualCards } from './cards';
import type { CardId } from './match';
import { isOutbreakOpen, outbreakScript, type OutbreakId } from './outbreaks';
import { POWER_IDS, type CarriedPower, type PowerId } from './powers';
import { sowFeature, unlockRound } from './unlocks';

/** Por donde va el jugador en un brote con prueba: el primer intento, el de la derrota obligada (T-124), o la revancha. */
export type TrialStage = 'first' | 'rematch';

/** Lo que manda el brote sobre lo que se lleva. Sin prueba, o vencido su jefe, todo vacio (`FREE_KIT`). */
export interface KitRules {
  readonly stage: TrialStage | null;
  /** Cartas puestas que no se pueden quitar. Ocupan hueco. */
  readonly locked: readonly CardId[];
  /** Cartas que no se pueden llevar, aunque el jugador las tenga. */
  readonly barred: readonly CardId[];
  /** Cartas que ensena el brote y que aun no existen: la partida no las da en su ronda. */
  readonly withheld: readonly CardId[];
  /** Inventos e ingenios prestados, sin ocupar mochila. */
  readonly lent: readonly PowerId[];
  /** Inventos e ingenios que aun no existen: la partida no los lleva (T-124). Jugando no se tienen; en desarrollo, con un atajo, si. */
  readonly absent: readonly PowerId[];
}

export const FREE_KIT: KitRules = { stage: null, locked: [], barred: [], withheld: [], lent: [], absent: [] };

/** Lo prestado va siempre en el nivel 1, con las cargas de ese nivel. */
const LENT_LEVEL = 1;

/** Lo que manda el brote para este jugador: sus jefes vencidos y las secuencias vistas, que dicen si ya paso el primer intento (DO-02). */
export function kitRules(outbreak: OutbreakId, defeated: readonly string[], story: readonly string[]): KitRules {
  const { trial } = outbreakScript(outbreak);
  if (!trial || defeated.includes(outbreak)) return FREE_KIT;
  return story.includes(trial.after)
    ? { stage: 'rematch', locked: trial.locked, barred: trial.barred, withheld: [], lent: trial.lent, absent: [] }
    : { stage: 'first', locked: [], barred: trial.barred, withheld: trial.locked, lent: [], absent: trial.lent };
}

/** Las cartas que salen marcadas al abrir el panel: las del candado y, en los huecos que quedan, las primeras de las de siempre que valen aqui. */
export function startingCards(remembered: readonly string[] | null, owned: readonly CardId[], rules: KitRules): CardId[] {
  if (rules.stage === null) return chosenCards(remembered, owned);
  const allowed = (card: CardId) => !rules.barred.includes(card) && !rules.locked.includes(card);
  const usual = chosenCards(remembered, owned).filter(allowed);
  const free = usual.length > 0 ? usual : usualCards(owned.filter(allowed));
  return lockIn(free, rules);
}

/** Las elegidas que valen en este brote: fuera las que no se pueden llevar, dentro las del candado y nunca mas de las que caben. */
export function lockIn(picked: readonly CardId[], rules: KitRules): CardId[] {
  const free = picked.filter((card) => !rules.barred.includes(card) && !rules.locked.includes(card)).slice(0, LIMITS.maxCards - rules.locked.length);
  return CARDS.filter((card) => rules.locked.includes(card) || free.includes(card));
}

/** ¿Se eligen cartas antes de este brote? Con mas de las que caben (EC-02) o si el brote trae alguna con candado: aunque quepan todas las suyas, no caben con ellas. */
export function picksCards(owned: readonly CardId[], rules: KitRules): boolean {
  return choosesCards(owned) || rules.locked.length > 0;
}

/** Las cartas del panel: las del candado primero y detras las del jugador, en el orden de la bandeja. */
export function panelCards(owned: readonly CardId[], rules: KitRules): CardId[] {
  return [...rules.locked, ...owned.filter((card) => !rules.locked.includes(card))];
}

/** Por que el panel no deja tocar una carta: lleva candado o no se puede llevar. Que no quepa, aparte (`cardsFull`). */
export function cardHold(card: CardId, rules: KitRules): 'locked' | 'barred' | null {
  return rules.locked.includes(card) ? 'locked' : rules.barred.includes(card) ? 'barred' : null;
}

/** Las cartas de la partida nueva (`matchCards`), con lo que manda el brote: aqui no entra nada que no se pueda llevar, venga de donde venga. */
export function trialMatchCards(picked: readonly CardId[], owned: readonly CardId[], rules: KitRules): CardId[] {
  return matchCards(lockIn(picked, rules), owned).filter((card) => !rules.barred.includes(card) && !rules.withheld.includes(card));
}

/** Los inventos e ingenios de la partida: los elegidos, sin los que aun no existen, y los prestados, en el orden del panel y sin repetir. */
export function withLent(carried: readonly CarriedPower[], lent: readonly PowerId[], absent: readonly PowerId[] = []): CarriedPower[] {
  const own = carried.filter((power) => !absent.includes(power.id));
  const all = [...own, ...lent.filter((id) => !own.some((power) => power.id === id)).map((id) => ({ id, level: LENT_LEVEL }))];
  return POWER_IDS.flatMap((id) => all.filter((power) => power.id === id));
}

/** En que ronda del brote (desde 1) llega una carta con candado, o null si esta desde la primera. */
export function lockedFrom(outbreak: OutbreakId, card: CardId): number | null {
  const round = unlockRound(outbreak, sowFeature(card));
  return round === null || round === 0 ? null : round + 1;
}

/** El brote al que el jugador ya puede ir y que no le deja llevar `card`, con su momento, o null: lo dice la hoja de esa carta (PZ-05). */
export function barredIn(card: CardId, defeated: readonly string[], story: readonly string[]): { readonly outbreak: OutbreakId; readonly stage: TrialStage } | null {
  for (const { id } of OUTBREAKS) {
    const { stage, barred } = kitRules(id, defeated, story);
    if (stage !== null && barred.includes(card) && isOutbreakOpen(id, defeated)) return { outbreak: id, stage };
  }
  return null;
}

/** Las cartas del jugador que un brote no dejaba llevar y que volvieron al vencer a su jefe. */
export function returnedCards(defeated: readonly string[], owned: readonly CardId[]): CardId[] {
  const back = OUTBREAKS.flatMap(({ id, trial }) => (trial && defeated.includes(id) ? trial.barred : []));
  return owned.filter((card) => back.includes(card));
}

/** ¿Puede ser de este brote una partida guardada con estas cartas? Con el jefe sin vencer al empezarla (`replay`), ninguna de las que no deja llevar. */
export function isFairKit(outbreak: OutbreakId, replay: boolean, cards: readonly CardId[]): boolean {
  const { trial } = outbreakScript(outbreak);
  return replay || !trial || !trial.barred.some((card) => cards.includes(card));
}

/** Solo en desarrollo: el momento que pide `?intento=primero` o `?intento=revancha`, o null. */
export function trialStageFromParam(param: string | null): TrialStage | null {
  return param === 'primero' ? 'first' : param === 'revancha' ? 'rematch' : null;
}
