/**
 * Lo que se encuentra fuera al ganar un brote (T-076): supervivientes y, con los exploradores del Refugio, mas semillas.
 * Se tira al cobrar la partida (`seedPayout`, `seeds.ts`) y queda apuntado en su cobro, asi que una partida acabada que se
 * recrea no vuelve a tirar. Todo el azar entra por un `random` en [0, 1), como en las semillas.
 *
 * Decidido por Carmine el 15 y el 16 dic 2026 (`docs/specs/10-taller-y-refugio.md`, parte 3; RF-03, RF-06, RF-12 y EX-01 a
 * EX-03 de T-076), con los numeros en `REFUGE.finds` y `REFUGE.scouts`:
 * - Cada victoria en un brote del exterior (el segundo acto en adelante, desde el 5), con el Refugio abierto, tiene sus
 *   posibilidades de encontrar a uno, tambien la primera (EX-02), hasta un tope por brote que cuenta los encontrados
 *   alguna vez (RF-12): enviar a uno a otro refugio no deja volver a encontrarlo.
 * - Cada brote desde el 7 trae 2 la primera vez que se vence con el Refugio abierto (EX-03). Los brotes 1 a 4, dentro del
 *   refugio, nunca traen a nadie.
 * - Los exploradores, al ganar, quiza encuentran algo: un % de posibilidades por cada uno de un % mas de todo lo cobrado,
 *   corazones incluidos (EX-01), cada uno con su tope. Al perder no hacen nada.
 */
import { REFUGE } from '../config/balance';
import { ACTS, actOf } from './acts';
import { isOutbreakId, type OutbreakId } from './outbreaks';
import { arrive, type Refuge, type TradeId } from './refuge';

// ---------------------------------------------------------------------------
// Supervivientes

/** ¿Es un brote del exterior? Los del primer acto (la defensa del refugio) no; desde el segundo, si. */
export function isOutside(outbreak: OutbreakId): boolean {
  return actOf(outbreak) !== ACTS[0].id;
}

/** Los que trae vencer por primera vez el brote numero `number` (contado desde 1): desde el 7, 2; antes, nadie. */
export function firstWinSurvivors(number: number): number {
  return number >= REFUGE.finds.firstWinFrom ? REFUGE.finds.firstWin : 0;
}

/** Los que quedan por encontrar por azar en un brote donde ya se encontro a `found` (RF-12). */
export function findsLeft(found: number): number {
  return Math.max(0, REFUGE.finds.perOutbreak - Math.max(0, found));
}

/** ¿Queda alguien por encontrar por azar en alguno de los brotes ya vencidos (T-127)? Con el Refugio cerrado, no: aun no llega nadie. */
export function someoneLeft(defeated: readonly string[], refuge: Refuge | null): boolean {
  if (!refuge) return false;
  return defeated.some((id) => isOutbreakId(id) && isOutside(id) && findsLeft(refuge.found[id] ?? 0) > 0);
}

/** ¿Sale el azar de `chance` %? `random` en [0, 1). */
function rolls(chance: number, random: () => number): boolean {
  return chance > 0 && random() * 100 < chance;
}

/** Lo que paso con la gente de fuera en una victoria, para apuntarlo en el progreso y contarlo en la victoria. */
export interface SurvivorFinds {
  /** Quedaba alguien por encontrar y se tiro el azar. Sin el, el brote ya no esconde a nadie (o solo trae a los suyos). */
  readonly rolled: boolean;
  /** Encontrados por azar: 0 o 1. */
  readonly found: number;
  /** Los que trae vencer el brote por primera vez (desde el 7). */
  readonly rescued: number;
  /** Los que quedan por encontrar por azar en este brote despues de esta victoria. */
  readonly left: number;
  /** De los que llegan, cuantos no caben y esperan "de camino". */
  readonly waiting: number;
  /** Oficios que abre su llegada (RF-04), en orden. */
  readonly opened: readonly TradeId[];
}

/** La victoria que mira `rollSurvivors`: de que brote es, si ya estaba vencido y cuantos se encontraron ya en el. */
export interface FindsChance {
  /** El brote es del exterior (`isOutside`). */
  readonly outside: boolean;
  /** Su numero, contado desde 1. */
  readonly number: number;
  /** Ya estaba vencido al empezar la partida: no trae a los de la primera vez. */
  readonly replay: boolean;
  /** Encontrados ya por azar en el, alguna vez (`Refuge.found`). */
  readonly found: number;
}

/**
 * Quien llega al Refugio tras una victoria. Fuera, con alguien por encontrar, se tira el azar (`REFUGE.finds.chance`); la
 * primera vez, los del brote (`firstWinSurvivors`). Dice tambien cuantos esperan de camino y que oficios se abren, como
 * quedaria `refuge` con ellos. Null si no hay nada que contar: el Refugio cerrado o un brote de dentro.
 */
export function rollSurvivors(chance: FindsChance, refuge: Refuge | null, random: () => number = Math.random): SurvivorFinds | null {
  if (!refuge) return null;
  const rescued = chance.replay ? 0 : firstWinSurvivors(chance.number);
  if (!chance.outside && rescued === 0) return null;
  const before = chance.outside ? findsLeft(chance.found) : 0;
  const rolled = before > 0;
  const found = rolled && rolls(REFUGE.finds.chance, random) ? 1 : 0;
  const after = arrive(refuge, found + rescued);
  return {
    rolled,
    found,
    rescued,
    left: before - found,
    waiting: after.waiting - refuge.waiting,
    opened: after.opened.filter((id) => !refuge.opened.includes(id)),
  };
}

/** Lo que llega con `finds` a la victoria del brote `outbreak`: entran (o esperan) y se apunta el encontrado en su brote. */
export function welcomeFinds(refuge: Refuge, outbreak: string, finds: SurvivorFinds): Refuge {
  const arrived = arrive(refuge, finds.found + finds.rescued);
  if (finds.found <= 0) return arrived;
  const found = Math.min(REFUGE.finds.perOutbreak, (refuge.found[outbreak] ?? 0) + finds.found);
  return { ...arrived, found: { ...arrived.found, [outbreak]: found } };
}

// ---------------------------------------------------------------------------
// Exploradores

/** Posibilidades (en %) de que `scouts` exploradores encuentren algo: 15 por cada uno, hasta 60. */
export function scoutChance(scouts: number): number {
  return Math.min(REFUGE.scouts.maxChance, Math.max(0, scouts) * REFUGE.scouts.chancePer);
}

/** Lo que suman (en % de lo cobrado) si encuentran algo: 5 por cada uno, hasta 25. */
export function scoutBonus(scouts: number): number {
  return Math.min(REFUGE.scouts.maxBonus, Math.max(0, scouts) * REFUGE.scouts.bonusPer);
}

/** Lo que paso con los exploradores en una victoria. */
export interface ScoutFind {
  /** Cuantos habia en el oficio al empezar la partida. */
  readonly scouts: number;
  /** Sus posibilidades, en %. */
  readonly chance: number;
  /** Lo que suman si encuentran algo, en % de lo cobrado. */
  readonly percent: number;
  /** Si encontraron algo. */
  readonly found: boolean;
  /** Las semillas que encontraron: `percent` de `earned`, hacia abajo; 0 si no encontraron nada. */
  readonly seeds: number;
}

/**
 * Los exploradores al ganar (RF-06, EX-01): con `scouts` en el oficio al empezar la partida y `earned` semillas cobradas en
 * la victoria (corazones incluidos), tiran sus posibilidades y, si sale, suman su %. Null sin nadie en el oficio: no hay
 * nada que contar. Al perder no se llama.
 */
export function rollScouts(scouts: number, earned: number, random: () => number = Math.random): ScoutFind | null {
  if (scouts <= 0) return null;
  const chance = scoutChance(scouts);
  const percent = scoutBonus(scouts);
  const found = rolls(chance, random);
  return { scouts, chance, percent, found, seeds: found ? Math.floor((Math.max(0, earned) * percent) / 100) : 0 };
}
