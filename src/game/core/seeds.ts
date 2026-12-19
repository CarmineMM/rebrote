/**
 * Semillas (T-020): la moneda que el jugador se lleva de la partida, aparte de la de la partida (`MatchState.balance`).
 * Las rondas superadas las van sumando a la partida (`MatchState.seeds`), pero no se cobran hasta que acaba: al ganar, con
 * lo del jefe y lo de los corazones que quedan; al perder, solo una parte de lo de las rondas. Lo cobrado pasa al
 * progreso permanente (`Progress.seeds`, ADR-0014), y eso lo hace la escena, no estas reglas.
 *
 * Decidido el 21 nov 2026 (C-01 a C-05), con los valores en `SEEDS` de `balance.ts`:
 * - Cada recompensa es un azar entre un porcentaje y otro de su tope, nunca un valor fijo (C-02).
 * - En un brote ya vencido el azar da mucho menos (C-03). Desde 0.30.16, del brote 5 en adelante da una parte de lo que
 *   daria la primera vez: el 75 % al repetirlo por primera vez y el 45 % despues (`replayReward.ts`).
 * - Al perder se cobra, pero poco (C-04).
 * - Al ganar, cuantos mas corazones quedan, mas se cobra: un porcentaje de lo ganado (C-05).
 *
 * Decidido el 14 dic 2026 (T-066, CM-01 a CM-03): perder la pelea final contra un jefe con regalos de consuelo
 * (`defeatGifts`: Michelangelo y, desde T-072, Melissa) regala, entero y sin azar, el siguiente de la lista que el jugador aun no recibio.
 * Desde T-068 (14 dic 2026), los demas jefes regalan `SEEDS.firstDefeatGift` la primera vez, si aun no se les vencio; el
 * brote 1 no, que aun no hay Invernadero.
 *
 * Desde T-073 el cobro lleva tambien los engranajes de la victoria (`gearPayout`, `gears.ts`): asi se pagan una sola vez,
 * con las semillas. Desde T-075, lo que el semillero del Refugio echa a su cesto (`seedbedHarvest`, `refuge.ts`), ganada o
 * perdida, que no se cobra: se recoge en el Refugio. Y desde T-076, lo que se encuentra fuera al ganar (`finds.ts`): la
 * gente que llega al Refugio y lo que suman los exploradores, que si va en lo cobrado. Todo su azar se tira aqui, una vez.
 * Desde T-077, lo que el banco del taller echa a su caja (`benchHarvest`), como el semillero. Desde 0.30.3, la ayuda de
 * Patty y Boxer tras perder varias veces seguidas el mismo brote (`friendsHelp.ts`), que va en lo cobrado.
 */
import { SEEDS } from '../config/balance';
import { isDefeated } from './combat';
import { countsForHelp, friendsHelp, type FriendsHelp } from './friendsHelp';
import { isOutside, rollScouts, rollSurvivors, type ScoutFind, type SurvivorFinds } from './finds';
import { gearPayout } from './gears';
import type { MatchState } from './match';
import { outbreakIndex, outbreakNumber, outbreakScript, type OutbreakId } from './outbreaks';
import { replayRewardPercent, type ReplayStanding } from './replayReward';
import { basketRoom, benchHarvest, boxRoom, seedbedHarvest, workers, type Refuge } from './refuge';

/** Lo que se cobro al acabar una partida, y de donde sale, para ensenarlo en la victoria y en la derrota. */
export interface SeedPayout {
  readonly won: boolean;
  /** El brote ya estaba vencido al empezar la partida (C-03). */
  readonly replay: boolean;
  /** La parte, en %, de lo que daria la primera vez (0.30.16): desde el brote 5 al repetirlo. Null si no toca. */
  readonly replayPercent: number | null;
  /** Rondas superadas que dieron semillas (la del jefe no cuenta: da `bossSeeds`). */
  readonly rounds: number;
  /** Lo que dieron esas rondas, entero: al perder solo se cobra `keptPercent` de ello. */
  readonly roundSeeds: number;
  /** Lo que dio el jefe; 0 si se perdio. */
  readonly bossSeeds: number;
  /** Puntos del premio especial del jefe (T-052) que se sumaron al % de cada recompensa; 0 si no lo tiene o se perdio. */
  readonly bonusPercent: number;
  /** Lo que dio ese premio, entre las rondas y el jefe; 0 si no lo tiene o se perdio. */
  readonly bonusSeeds: number;
  /** Corazones que quedaban al ganar; 0 si se perdio. */
  readonly hearts: number;
  /** Lo que sumaron esos corazones (C-05). */
  readonly heartSeeds: number;
  /** Porcentaje de lo de las rondas que se cobra: 100 al ganar, `SEEDS.defeatPercent` al perder (C-04). */
  readonly keptPercent: number;
  /** Regalo de consuelo (T-066, T-068) por perder la pelea final; 0 si se gano, se perdio antes o no toca. Va entero en `total`. */
  readonly giftSeeds: number;
  /**
   * La ayuda de Patty y Boxer (0.30.3) por perder varias veces seguidas el brote, o null si no toca: sus semillas van en
   * `total` y sus engranajes en `gears`.
   */
  readonly help: FriendsHelp | null;
  /**
   * Esta derrota cuenta para la ayuda (`countsForHelp`): llego a la mitad de las rondas de un brote sin vencer que aun no la
   * dio, con ayudas por dar. Si no da la ayuda, suma una a las seguidas. Falso al ganar.
   */
  readonly countsForHelp: boolean;
  /** Lo que se cobra: lo que pasa al progreso permanente. */
  readonly total: number;
  /**
   * Engranajes de la victoria (T-073, EN-02) o de la ayuda de Patty y Boxer: pasan al progreso con las semillas. 0 sin
   * ninguna de las dos o con el Taller cerrado.
   */
  readonly gears: number;
  /**
   * Lo que el semillero del Refugio echo a su cesto (T-075), ganada o perdida: no va en `total`, se recoge en el Refugio. 0
   * sin nadie en el semillero al empezar o sin rondas superadas.
   */
  readonly seedbed: number;
  /** El cesto se lleno (o ya lo estaba) y no cupo todo lo producido, o justo cupo. */
  readonly seedbedFull: boolean;
  /**
   * Lo que el banco del taller echo a su caja (T-077), ganada o perdida: engranajes que no van en `gears`, se recogen en el
   * Refugio. 0 sin nadie en el banco al empezar o con menos de 3 rondas superadas.
   */
  readonly bench: number;
  /** La caja se lleno (o ya lo estaba) y no cupo todo lo producido, o justo cupo. */
  readonly benchFull: boolean;
  /**
   * La gente que llega al Refugio con esta victoria (T-076): la encontrada por azar fuera y la que trae vencer el brote por
   * primera vez. Null al perder, con el Refugio cerrado o en un brote de dentro (1 a 4).
   */
  readonly survivors: SurvivorFinds | null;
  /** Lo que encontraron los exploradores (T-076), que va en `total`. Null al perder o sin nadie en el oficio. */
  readonly scouts: ScoutFind | null;
}

/** Lo que el cobro mira del progreso del jugador, tal como estaba al acabar la partida. */
export interface SettleContext {
  /** Regalos de consuelo de su brote ya recibidos (T-066): dice cual toca. */
  readonly giftsGiven?: number;
  /** El Taller de Ada ya estaba abierto (T-073), o lo abre esta victoria: da engranajes. */
  readonly workshopOpen?: boolean;
  /** Derrotas seguidas en el brote antes de esta partida (0.30.3, `Progress.losses`). */
  readonly lossStreak?: number;
  /** Ya recibio la ayuda de Patty y Boxer en este brote. */
  readonly helped?: boolean;
  /** Ayudas de Patty y Boxer que ya recibio en total (`FRIENDS_HELP.maxTimes` como mucho). */
  readonly helpsGiven?: number;
  /**
   * El Refugio (T-075, T-076), o null si aun no se abrio: lo que cabe en el cesto y en la caja (T-077), la gente que cabe
   * y cuantos se encontraron ya en cada brote.
   */
  readonly refuge?: Refuge | null;
}

/** Semillas de una partida: lo que llevan sus rondas superadas y, cuando acaba, lo que se cobro. */
export interface MatchSeeds extends ReplayStanding {
  /** El brote ya estaba vencido al empezar (C-03): todo da menos. No cambia aunque se venza en otra pestana. */
  readonly replay: boolean;
  /** Y ya se habia vuelto a ganar (0.30.16): desde el brote 5, da menos que la primera vez que se repite. */
  readonly replayed: boolean;
  /** Rondas superadas que ya sumaron. */
  readonly rounds: number;
  /** Lo que sumaron, aun sin cobrar. */
  readonly earned: number;
  /**
   * Lo que se cobro al acabar, o null mientras sigue. Con el puesto, la partida ya pago: una partida acabada que se recrea
   * (al cambiar la calidad o el idioma) no paga otra vez.
   */
  readonly payout: SeedPayout | null;
}

/** Topes de un brote: lo maximo que puede dar cada ronda superada y su jefe. */
export interface SeedCaps {
  readonly round: number;
  readonly boss: number;
}

export interface RoundCredit {
  readonly state: MatchState;
  /** Lo que dio la ronda (0 si la partida ya estaba cobrada). */
  readonly seeds: number;
  /** Lo que dio ademas el premio de estreno (T-047): solo la ronda 1 de un brote con `openingBonus`; si no, 0. */
  readonly bonus: number;
}

/** Semillas de una partida que empieza: nada sumado ni cobrado. */
export function newMatchSeeds(replay = false, replayed = false): MatchSeeds {
  return { replay, replayed: replay && replayed, rounds: 0, earned: 0, payout: null };
}

/** Topes del brote: los del brote 1 (`SEEDS.round` y `SEEDS.boss`) mas `SEEDS.growthPercent` por cada brote anterior. */
export function seedCaps(outbreak: OutbreakId): SeedCaps {
  const percent = 100 + SEEDS.growthPercent * outbreakIndex(outbreak);
  return { round: Math.floor((SEEDS.round * percent) / 100), boss: Math.floor((SEEDS.boss * percent) / 100) };
}

/** Entre que porcentajes de su tope cae cada recompensa: menos en un brote ya vencido (C-03). */
export function seedPercentRange(replay: boolean): { readonly min: number; readonly max: number } {
  return replay ? SEEDS.replayPercent : SEEDS.firstPercent;
}

/** Porcentaje entero al azar entre los de `seedPercentRange`, los dos incluidos. `random` en [0, 1), como Math.random. */
export function rollSeedPercent(replay: boolean, random: () => number = Math.random): number {
  const { min, max } = seedPercentRange(replay);
  return Math.min(max, min + Math.floor(random() * (max - min + 1)));
}

/** Una recompensa de tope `cap`: su porcentaje al azar, redondeado hacia abajo. */
export function rollSeeds(cap: number, replay: boolean, random: () => number = Math.random): number {
  return Math.floor((cap * rollSeedPercent(replay, random)) / 100);
}

/**
 * Lo que da en la partida de `seeds` una recompensa de `outbreak` con tope `cap`: la de `rollSeeds` o, al repetir un brote
 * desde el 5, la de la primera vez por su parte (`replayRewardPercent`), hacia abajo.
 */
export function rollReward(outbreak: OutbreakId, cap: number, seeds: ReplayStanding, random: () => number = Math.random): number {
  const percent = replayRewardPercent(outbreak, seeds);
  if (percent === null) return rollSeeds(cap, seeds.replay, random);
  return Math.floor((cap * rollSeedPercent(false, random) * percent) / 10_000);
}

/** Lo que suman los corazones que quedan al ganar, en % de lo ganado (C-05). */
export function heartBonusPercent(hearts: number): number {
  return Math.max(0, hearts) * SEEDS.heartPercent;
}

/**
 * Tope del premio de estreno del brote (T-047, R9-05): `openingBonus` % del tope de una ronda, o 0 si el brote no lo tiene.
 */
export function openingBonusCap(outbreak: OutbreakId): number {
  return Math.floor((seedCaps(outbreak).round * (outbreakScript(outbreak).openingBonus ?? 0)) / 100);
}

/** Puntos del premio especial del jefe del brote (T-052): los de la primera vez o los de repetir; 0 si no lo tiene. */
export function victoryBonusPercent(outbreak: OutbreakId, replay: boolean): number {
  const bonus = outbreakScript(outbreak).victoryBonus;
  if (!bonus) return 0;
  return replay ? bonus.replay : bonus.first;
}

/**
 * Lo que da el premio especial del jefe al ganar (T-052, PM-01): sus puntos sobre el tope de cada ronda superada que pago
 * (`rounds`) y sobre el del jefe, sin azar y redondeado hacia abajo en cada una. El premio de estreno no lo lleva.
 */
export function victoryBonusSeeds(outbreak: OutbreakId, replay: boolean, rounds: number): number {
  const percent = victoryBonusPercent(outbreak, replay);
  if (percent <= 0) return 0;
  const caps = seedCaps(outbreak);
  return Math.max(0, rounds) * Math.floor((caps.round * percent) / 100) + Math.floor((caps.boss * percent) / 100);
}

/**
 * Suma a la partida lo que da la ronda recien superada, la ronda en curso de `state` (la llama `stepRound` al superar una
 * que no es la ultima). Si es la ronda 1 de un brote con premio de estreno (T-047), suma tambien el premio, con su propio
 * azar: cuenta como lo de las rondas. Una partida ya cobrada no suma nada. No modifica el estado recibido.
 */
export function creditRound(state: MatchState, random: () => number = Math.random): RoundCredit {
  if (state.seeds.payout) return { state, seeds: 0, bonus: 0 };
  const seeds = rollReward(state.outbreak, seedCaps(state.outbreak).round, state.seeds, random);
  const bonusCap = state.round.index === 0 ? openingBonusCap(state.outbreak) : 0;
  const bonus = bonusCap > 0 ? rollReward(state.outbreak, bonusCap, state.seeds, random) : 0;
  const next: MatchSeeds = { ...state.seeds, rounds: state.seeds.rounds + 1, earned: state.seeds.earned + seeds + bonus };
  return { state: { ...state, seeds: next }, seeds, bonus };
}

/**
 * ¿Es la pelea final (T-066, CM-01)? La ronda en curso ya saco al grupo del jefe del brote: Michelangelo ya desperto.
 * Sigue siendolo aunque el jefe haya cruzado el jardin.
 */
export function inFinalFight(state: Pick<MatchState, 'outbreak' | 'round'>): boolean {
  const { round } = state;
  if (round.phase !== 'attack') return false;
  const { boss, rounds } = outbreakScript(state.outbreak);
  const bossGroup = rounds[round.index]?.groups.findIndex((group) => group.kind === boss) ?? -1;
  return bossGroup >= 0 && round.released > bossGroup;
}

/**
 * Regalo de consuelo al perder la pelea final del brote cuando ya se recibieron `given` de los suyos. Con regalos propios
 * (T-066), el siguiente de `defeatGifts`, o 0 si ya se dieron todos; con el brote ya vencido (`replay`), solo el primero
 * (T-072): los demas son para quien aun no ha vencido al jefe. Sin ellos (T-068), `SEEDS.firstDefeatGift` la primera vez
 * y solo si el brote no esta ya vencido; despues, 0.
 */
export function defeatGift(outbreak: OutbreakId, given: number, replay: boolean): number {
  const own = outbreakScript(outbreak).defeatGifts;
  const gifts = own ? (replay ? own.slice(0, 1) : own) : replay ? [] : [SEEDS.firstDefeatGift];
  return gifts[Math.max(0, given)] ?? 0;
}

/**
 * Lo que se cobra al acabar la partida, con lo que dice `context` del jugador. Ganada: las rondas, el jefe, el premio
 * especial del jefe si lo tiene (T-052) y lo de los corazones, que suben todo lo anterior; lo que encuentran los
 * exploradores sobre todo ello (T-076, EX-01); los engranajes del brote si el Taller ya estaba abierto o esta victoria lo
 * abre (T-073); y la gente que llega al Refugio (T-076). Perdida: solo `SEEDS.defeatPercent` de las rondas (C-04), si se
 * perdio la pelea final, el regalo de consuelo que toca tras los ya recibidos (T-066), y la ayuda de Patty y Boxer si con
 * esta son bastantes derrotas seguidas (0.30.3). Siempre en enteros, hacia abajo.
 * Ganada o perdida, lo que el semillero echa a su cesto (T-075) y el banco del taller a su caja (T-077) con el reparto de la
 * partida, lo que quepa en ellos.
 *
 * El azar se tira en este orden y solo si hace falta: el jefe, la gente de fuera y los exploradores. Sin Refugio, como antes
 * de T-075.
 */
export function seedPayout(state: MatchState, random: () => number = Math.random, context: SettleContext = {}): SeedPayout {
  const { replay, replayed, rounds, earned } = state.seeds;
  const replayPercent = replayRewardPercent(state.outbreak, state.seeds);
  const refuge = context.refuge ?? null;
  const harvest = seedbedHarvest(state.jobs, rounds, basketRoom(refuge));
  const bench = benchHarvest(state.jobs, rounds, boxRoom(refuge));
  const seedbed = { seedbed: harvest.stored, seedbedFull: harvest.full, bench: bench.stored, benchFull: bench.full };
  if (state.round.phase !== 'won') {
    const keptPercent = SEEDS.defeatPercent;
    const giftSeeds = inFinalFight(state) ? defeatGift(state.outbreak, context.giftsGiven ?? 0, replay) : 0;
    const workshopOpen = context.workshopOpen ?? false;
    const past = { helped: context.helped ?? false, given: context.helpsGiven ?? 0 };
    const help = friendsHelp(state.outbreak, state.round.index, replay, { ...past, streak: context.lossStreak ?? 0, workshopOpen });
    const total = Math.floor((earned * keptPercent) / 100) + giftSeeds + (help?.seeds ?? 0);
    return {
      won: false,
      replay,
      replayPercent,
      rounds,
      roundSeeds: earned,
      bossSeeds: 0,
      bonusPercent: 0,
      bonusSeeds: 0,
      hearts: 0,
      heartSeeds: 0,
      keptPercent,
      giftSeeds,
      help,
      countsForHelp: countsForHelp(state.outbreak, state.round.index, replay, past),
      total,
      gears: help?.gears ?? 0,
      ...seedbed,
      survivors: null,
      scouts: null,
    };
  }
  const bossSeeds = rollReward(state.outbreak, seedCaps(state.outbreak).boss, state.seeds, random);
  const bonusPercent = victoryBonusPercent(state.outbreak, replay);
  const bonusSeeds = victoryBonusSeeds(state.outbreak, replay, rounds);
  const hearts = Math.max(0, state.lives);
  const subtotal = earned + bossSeeds + bonusSeeds;
  const heartSeeds = Math.floor((subtotal * heartBonusPercent(hearts)) / 100);
  const gears = gearPayout(state.outbreak, true, replay, context.workshopOpen ?? false, replayed);
  const chance = { outside: isOutside(state.outbreak), number: outbreakNumber(state.outbreak), replay, found: refuge?.found[state.outbreak] ?? 0 };
  const survivors = rollSurvivors(chance, refuge, random);
  const scouts = rollScouts(workers(state.jobs, 'scouts'), subtotal + heartSeeds, random);
  const total = subtotal + heartSeeds + (scouts?.seeds ?? 0);
  return { won: true, replay, replayPercent, rounds, roundSeeds: earned, bossSeeds, bonusPercent, bonusSeeds, hearts, heartSeeds, keptPercent: 100, giftSeeds: 0, help: null, countsForHelp: false, total, gears, ...seedbed, survivors, scouts };
}

/**
 * Cierra las semillas de una partida acabada (ganada o sin vidas): apunta en ella lo que se cobra (`seedPayout`), con lo que
 * dice `context` del jugador. Si aun no acabo o ya estaba cobrada, devuelve el mismo estado: una partida recreada no suma
 * otra vez ni vuelve a tirar el azar. No modifica el estado recibido.
 */
export function settleSeeds(state: MatchState, random: () => number = Math.random, context: SettleContext = {}): MatchState {
  if (state.seeds.payout || !(state.round.phase === 'won' || isDefeated(state))) return state;
  return { ...state, seeds: { ...state.seeds, payout: seedPayout(state, random, context) } };
}

/** Suma `amount` a un saldo de semillas sin pasar de `SEEDS.maxBalance`. */
export function addSeeds(balance: number, amount: number): number {
  return Math.min(SEEDS.maxBalance, Math.max(0, balance) + Math.max(0, amount));
}
