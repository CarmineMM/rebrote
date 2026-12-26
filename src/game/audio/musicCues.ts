/**
 * Que musica suena en cada momento (T-015), sin Web Audio: asi se prueba con Vitest. React le cuenta donde esta el
 * jugador y le pasa al motor (`music.ts`) lo que devuelve.
 *
 * `musicFor` devuelve la del menu, la de ronda o la del jefe del tramo (`musicStage`), y cuanto baja el volumen en pausa
 * o al acabar.
 */
import { MUSIC, MUSIC_STAGES, type MusicStage, type MusicTrackId } from '../config/music';
import { OUTBREAKS } from '../config/balance';
import { actOf, type ActId } from '../core/acts';
import type { OutbreakId } from '../core/outbreaks';

/** Lo que hace falta saber de la ronda en curso. */
export interface MusicRound {
  readonly outbreak: OutbreakId;
  /** Ronda en curso, desde 1. */
  readonly number: number;
  /** Ronda del combate contra el jefe, desde 1, o null si el brote no tiene. */
  readonly bossRound: number | null;
}

export interface MusicSituation {
  /** Portada y menus, o el tablero. */
  readonly screen: 'title' | 'board';
  /** Ronda en curso en el tablero; null mientras la escena aun no la ha contado (al cargar la partida). */
  readonly round: MusicRound | null;
  /** El juego espera: menu de pausa, aviso de lo desbloqueado, ficha o una viñeta (U-03: la musica baja). */
  readonly halted: boolean;
  /** Partida acabada, ganada o perdida: la musica baja para dejar oir su efecto (T-014). */
  readonly over: boolean;
  /**
   * Una secuencia de la historia con musica propia (`STORY_MUSIC`, T-049): la que se ve o, en la victoria, la ultima que se
   * vio. Manda sobre todo lo demas y suena a volumen normal, salvo tapada (la pausa o el aviso de girar). Con la pista a null,
   * la secuencia va en silencio (T-115). Sin decir, ninguna.
   */
  readonly story?: { readonly track: MusicTrackId | null; readonly covered: boolean } | null;
  /** La musica de una secuencia que puede salir pronto (la cinematica al vencer al jefe): se prepara. Sin decir, ninguna. */
  readonly storyAhead?: MusicTrackId | null;
  /**
   * Acto al que ha llegado el jugador (`reachedAct`, T-055): en la portada se prepara su musica de ronda, la del brote que
   * seguramente juegue. Sin decir, el primero.
   */
  readonly act?: ActId;
}

export interface MusicCue {
  /** La pista que debe sonar, o null si ninguna. */
  readonly track: MusicTrackId | null;
  /** La que probablemente toca despues: se descarga y se prepara por adelantado. */
  readonly next: MusicTrackId | null;
  /** Fraccion del volumen de musica: 1 normal; menos en pausa o con la partida acabada. */
  readonly level: number;
}

/**
 * Musica del acto de un brote (`actOf`, T-054): los cuatro primeros defienden el refugio y comparten pistas; desde el
 * quinto, el viaje tiene su musica de ronda (T-055). Va por el brote que se juega: rejugar uno del refugio suena como antes.
 */
export function musicStage(outbreak: OutbreakId): MusicStage {
  return MUSIC_STAGES[actOf(outbreak)];
}

const isBossRound = (round: MusicRound) => round.bossRound !== null && round.number >= round.bossRound;

/**
 * La musica de un momento. `current` es la que suena ahora: mientras el tablero carga y aun no hay ronda, sigue la que
 * habia (la del menu no se corta para volver enseguida).
 * - Portada, Invernadero, ruta y tienda: la del menu. La siguiente, la de ronda del acto al que ha llegado el jugador (puede
 *   empezar en cualquier momento).
 * - Tablero: la de ronda del acto de su brote y, desde la ronda del jefe (tambien su preparacion), la del jefe. La del jefe
 *   se prepara una ronda antes.
 * - Pausa, aviso, ficha o viñeta: baja a `MUSIC.haltedLevel`. Partida acabada: a `MUSIC.overLevel`.
 * - Una secuencia de la historia con musica propia (T-049): la suya, a volumen normal (baja solo tapada), y en la victoria
 *   sigue hasta salir del tablero. La de la que puede salir al vencer al jefe se prepara en su ronda, y en la portada en vez
 *   de la de ronda. Una que va en silencio (T-115) calla la que sonaba, que vuelve al acabar.
 */
export function musicFor(situation: MusicSituation, current: MusicTrackId | null = null): MusicCue {
  const { story, storyAhead = null } = situation;
  // En silencio, la que sonaba sigue preparada: vuelve en cuanto acaba.
  if (story && story.track === null) return { track: null, next: musicFor({ ...situation, story: null }, current).track, level: 1 };
  if (story) return { track: story.track, next: null, level: story.covered ? MUSIC.haltedLevel : 1 };
  const level = Math.min(situation.halted ? MUSIC.haltedLevel : 1, situation.over ? MUSIC.overLevel : 1);
  if (situation.screen === 'title') {
    const act = situation.act ?? actOf(OUTBREAKS[0].id);
    return { track: 'menu', next: storyAhead ?? MUSIC_STAGES[act].round, level };
  }
  const { round } = situation;
  if (!round) return { track: current, next: null, level };
  const stage = musicStage(round.outbreak);
  if (isBossRound(round)) return { track: stage.boss, next: storyAhead, level };
  const bossSoon = round.bossRound !== null && round.number >= round.bossRound - MUSIC.prepareBossRounds;
  return { track: stage.round, next: bossSoon ? stage.boss : null, level };
}
