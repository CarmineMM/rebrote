/**
 * La ayuda de Patty y Boxer (0.30.3): quien pierde `FRIENDS_HELP.losses` veces seguidas el mismo brote, sin haberlo vencido
 * nunca, recibe de ellos semillas y, con el Taller de Ada abierto, engranajes. Una vez por brote y nunca en el primero.
 *
 * Solo cuenta la derrota que llega al menos a la mitad de las rondas del brote (`FRIENDS_HELP.minRoundsPercent`): perder
 * a proposito al empezar no suma, aunque tampoco corta la racha. Las derrotas que cuentan se apuntan por brote en el
 * progreso (`Progress.losses`): ganar ese brote o recibir su ayuda las borra, y jugar otro brote entre medias no las corta.
 * La ayuda va en el cobro de la partida (`SeedPayout.help`, `seeds.ts`), asi que una partida acabada que se recrea no la da
 * otra vez; pasarla al progreso lo hace `recordPayout`.
 */
import { FRIENDS_HELP } from '../config/balance';
import { outbreakIndex, roundCount, type OutbreakId } from './outbreaks';

/** Lo que regalan Patty y Boxer. */
export interface FriendsHelp {
  readonly seeds: number;
  /** 0 con el Taller de Ada cerrado. */
  readonly gears: number;
}

/** Lo que el cobro mira del jugador para la ayuda, tal como estaba al acabar la partida. */
export interface HelpContext {
  /** Derrotas seguidas que cuentan en el brote antes de esta. */
  readonly streak: number;
  /** Ya recibio la ayuda en este brote. */
  readonly helped: boolean;
  /** El Taller de Ada esta abierto: regalan tambien engranajes. */
  readonly workshopOpen: boolean;
}

/** El brote puede dar la ayuda: todos menos el primero, que aun no tiene Invernadero ni a Patty. */
export function helpsIn(outbreak: OutbreakId): boolean {
  return outbreakIndex(outbreak) > 0;
}

/** La ronda (desde 1) a la que hay que llegar en `outbreak` para que perder cuente: la de la mitad, hacia arriba. */
export function helpRound(outbreak: OutbreakId): number {
  return Math.max(1, Math.ceil((roundCount(outbreak) * FRIENDS_HELP.minRoundsPercent) / 100));
}

/**
 * ¿Cuenta para la ayuda perder `outbreak` en la ronda `roundIndex` (desde 0)? Solo en un brote que la da, sin vencer
 * (`replay`) ni ayudado ya, y habiendo llegado a `helpRound`.
 */
export function countsForHelp(outbreak: OutbreakId, roundIndex: number, replay: boolean, helped: boolean): boolean {
  return helpsIn(outbreak) && !replay && !helped && roundIndex + 1 >= helpRound(outbreak);
}

/**
 * La ayuda que llega al perder una partida de `outbreak` en la ronda `roundIndex` (`replay`: el brote ya estaba vencido al
 * empezar), o null si no toca: la derrota cuenta (`countsForHelp`) y con ella son `FRIENDS_HELP.losses` seguidas.
 */
export function friendsHelp(outbreak: OutbreakId, roundIndex: number, replay: boolean, context: HelpContext): FriendsHelp | null {
  if (!countsForHelp(outbreak, roundIndex, replay, context.helped)) return null;
  if (Math.max(0, context.streak) + 1 < FRIENDS_HELP.losses) return null;
  return { seeds: FRIENDS_HELP.seeds, gears: context.workshopOpen ? FRIENDS_HELP.gears : 0 };
}
