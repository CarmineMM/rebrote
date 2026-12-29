/**
 * Los comentarios de la historia (T-043, ADR-0019): una frase de un personaje en la preparacion de una ronda, en un
 * bocadillo pequeno en una esquina, que no para el juego y se va sola. Cuentan la historia sin frenarla: las vinetas
 * paran el juego y en un brote largo cansan (HG-01). Sin React ni Phaser: aqui solo que se dice, quien, con que cara y
 * cuando. Los textos estan en `story.remarks.<brote>` de `src/i18n/`. Desde T-077, tambien la frase del regalo de los
 * recaderos del Refugio (`runnerLine`), que sale en el mismo bocadillo.
 *
 * Anadir los de otro brote es anadir datos aqui y sus textos: ningun componente cambia.
 */
import { CARDS } from '../../game/core/cards';
import type { CardId } from '../../game/core/match';
import type { OutbreakId } from '../../game/core/outbreaks';
import type { RoundPhase } from '../../game/core/rounds';
import type { RunnerGift } from '../../game/core/runners';
import type { CharacterId, Expression } from '../../game/view/characters/design';
import type { Dictionary } from '../../i18n';
import { typingDuration } from './typewriter';

export interface Remark {
  /** Clave de su texto en `story.remarks.<brote>`. */
  readonly id: string;
  /** Ronda del brote (desde 0) en cuya preparacion sale. */
  readonly round: number;
  readonly speaker: CharacterId;
  readonly expression: Expression;
  /** Habla de jugar una de estas cartas (T-112): sin ninguna en la partida no sale, y queda para cuando se lleve. */
  readonly cards?: readonly CardId[];
}

/**
 * El guion de los comentarios de cada brote (`docs/specs/04-historia.md`). El brote 2 (T-127): Boxer y Patty, entre ellos, sobre
 * lo bien que se le da al jugador; en la 5 habla Boxer de Elk Cloner. El brote 4, el giro: Boxer ve como juega el
 * jugador y propone salir; Patty duda un poco y se va convenciendo (T-043). El brote 5, el primero del viaje: Patty avisa
 * de que afuera no hay que confiarse (T-057), en la ronda 2 porque la 1 la abre la cinematica de la salida. El brote 6, Ada
 * y Patty sobre Melissa (T-065). El brote 7, el Brick (T-079): Patty lo ve llegar en la ronda 1 y Ada da la pista en la 3.
 * Y se acerca la torre (T-090): Boxer y Ada lo van notando al final del 7 y durante el 8, cuya ronda 4 es de la viñeta de
 * Boxer sobre Code Red. La de la ronda 1 del 8 es ademas una pista: el hielo no frena. El brote 9, ya en la torre (T-096):
 * Patty da la pista de las puertas en la ronda 3 y Ada y Boxer se huelen que alli no hay nadie; en la 7 habla Boxer de Nimda.
 * El brote 10, en la ciudad (T-102): Ada se rie de lo que llevan puesto las tropas, Patty da la jugada de la mina tras el
 * primer reinicio (en la preparacion no queda ninguna silueta: por eso habla de cuando la dejen) y Boxer dice "Moira" por
 * primera vez en un comentario; en la 5 habla Boxer de Sasser. El brote 11, Blaster (T-114): Boxer nota que los miran, Ada dice
 * la regla del brote (la linea de luz y el muro) y Patty cae en que la mejor planta es el cebo; en la 5, Boxer cuenta quien fue.
 */
export const REMARKS: Readonly<Partial<Record<OutbreakId, readonly Remark[]>>> = {
  elkCloner: [
    { id: 'notLuck', round: 0, speaker: 'boxer', expression: 'happy' },
    { id: 'goodAim', round: 1, speaker: 'patty', expression: 'happy' },
    { id: 'talent', round: 2, speaker: 'boxer', expression: 'happy' },
    { id: 'greenThumb', round: 3, speaker: 'patty', expression: 'happy' },
    { id: 'years', round: 5, speaker: 'boxer', expression: 'normal' },
    { id: 'goodHands', round: 6, speaker: 'patty', expression: 'happy' },
  ],
  morris: [
    { id: 'untouched', round: 1, speaker: 'boxer', expression: 'happy' },
    { id: 'tooGood', round: 2, speaker: 'boxer', expression: 'happy' },
    { id: 'noIdeas', round: 3, speaker: 'patty', expression: 'doubtful' },
    { id: 'maybe', round: 5, speaker: 'patty', expression: 'normal' },
    { id: 'promise', round: 7, speaker: 'patty', expression: 'happy' },
    { id: 'lastOne', round: 8, speaker: 'boxer', expression: 'normal' },
  ],
  michelangelo: [{ id: 'noWalls', round: 1, speaker: 'patty', expression: 'hurried' }],
  // El brote 6 (T-065, ML-14): Ada presume de virotes en la ronda 2 y Patty se rie de Melissa en la 3.
  melissa: [
    { id: 'bolts', round: 1, speaker: 'ada', expression: 'happy', cards: ['crossbow'] },
    { id: 'bossy', round: 2, speaker: 'patty', expression: 'happy' },
  ],
  chernobyl: [
    { id: 'door', round: 0, speaker: 'patty', expression: 'doubtful' },
    { id: 'plate', round: 2, speaker: 'ada', expression: 'happy', cards: ['crossbow'] },
    { id: 'thumb', round: 3, speaker: 'boxer', expression: 'normal' },
    { id: 'cables', round: 5, speaker: 'ada', expression: 'doubtful' },
  ],
  codeRed: [
    { id: 'noShiver', round: 0, speaker: 'ada', expression: 'doubtful', cards: ['fire'] },
    { id: 'hum', round: 1, speaker: 'boxer', expression: 'normal' },
    { id: 'sheKnows', round: 4, speaker: 'ada', expression: 'normal' },
    { id: 'knock', round: 6, speaker: 'boxer', expression: 'happy' },
  ],
  nimda: [
    { id: 'makeRoom', round: 2, speaker: 'patty', expression: 'happy' },
    { id: 'noVisitors', round: 4, speaker: 'ada', expression: 'doubtful' },
    { id: 'tooQuiet', round: 5, speaker: 'boxer', expression: 'normal' },
  ],
  sasser: [
    { id: 'wearing', round: 1, speaker: 'ada', expression: 'happy' },
    { id: 'mine', round: 5, speaker: 'patty', expression: 'happy', cards: ['fire', 'ice'] },
    { id: 'count', round: 6, speaker: 'boxer', expression: 'normal' },
  ],
  blaster: [
    { id: 'rooftops', round: 0, speaker: 'boxer', expression: 'normal' },
    { id: 'lightLine', round: 1, speaker: 'ada', expression: 'doubtful', cards: ['shield'] },
    { id: 'brave', round: 3, speaker: 'patty', expression: 'doubtful' },
    { id: 'bait', round: 6, speaker: 'patty', expression: 'happy' },
  ],
};

/** Como se apunta en lo visto del jugador (`Progress.story`, junto a las viñetas): `remark:<brote>:<frase>`. */
export const remarkKey = (outbreak: OutbreakId, remark: Remark): string => `remark:${outbreak}:${remark.id}`;

/** La ronda en curso de la partida: el brote, la ronda (desde 0) y su fase. */
export interface RemarkMoment {
  readonly outbreak: OutbreakId;
  readonly round: number;
  readonly phase: RoundPhase;
}

/**
 * El comentario que toca en este momento, o null: el de la ronda, solo en su preparacion y solo si no se vio (HG-02). Una
 * partida cargada en otra ronda no saca los de las rondas ya pasadas: cada uno solo sale en la suya. El que habla de una carta
 * que no esta en la bandeja (`cards`), tampoco (T-112).
 */
export function remarkAt(moment: RemarkMoment, seen: readonly string[], cards: readonly CardId[] = CARDS): Remark | null {
  if (moment.phase !== 'prep') return null;
  const remark = REMARKS[moment.outbreak]?.find((candidate) => candidate.round === moment.round) ?? null;
  if (remark?.cards && !remark.cards.some((card) => cards.includes(card))) return null;
  return remark && !seen.includes(remarkKey(moment.outbreak, remark)) ? remark : null;
}

/** Texto del comentario en el idioma de `t`, con el nombre del jugador si la frase lo usa (o null: trato neutro). */
export function remarkText(t: Dictionary, outbreak: OutbreakId, remark: Remark, name: string | null): string {
  const lines = (t.story.remarks as Readonly<Partial<Record<OutbreakId, Readonly<Record<string, string | ((name: string | null) => string)>>>>>)[outbreak];
  const line = lines?.[remark.id];
  return typeof line === 'function' ? line(name) : (line ?? '');
}

/**
 * La frase del regalo de los recaderos del Refugio (T-077, RC-02): la de su ronda entre las de quien lo trae, asi no
 * cambia al recargar. Con el nombre del jugador, si la usa.
 */
export function runnerLine(t: Dictionary, gift: RunnerGift, name: string | null): string {
  const lines = t.story.runners[gift.speaker];
  const line = lines[gift.round % lines.length];
  return typeof line === 'function' ? line(name) : line;
}

/** El ritmo de un bocadillo del tablero: el de los comentarios (`REMARK`) o el de los animos (`PRAISE_PACE`, T-127). */
export interface RemarkPace {
  /** Lo que espera a salir, ya sin nada encima. */
  readonly delayMs: number;
  /** Lo que esta en pantalla, de que empieza a hablar a que se va, si la frase es corta. */
  readonly onScreenMs: number;
  /** Lo que sigue en pantalla, como poco, cuando ya salio la frase entera. */
  readonly minHoldMs: number;
}

/**
 * Ritmo del comentario (HG-03). Espera un poco a que entre la ronda y su aviso, dice la frase letra a letra y se queda
 * en pantalla lo justo para leerla: en total, unos 5 s. Un toque lo cierra antes. Todo se cuenta solo mientras se ve: la
 * pausa, una ficha o el aviso de girar lo congelan.
 */
export const REMARK: RemarkPace = {
  delayMs: 1200,
  onScreenMs: 5000,
  // Una frase larga se queda un poco mas de 5 s.
  minHoldMs: 2500,
};

/** Lo que tarda en irse un bocadillo del tablero. */
export const REMARK_LEAVE_MS = 260;

/** Lo que se queda el bocadillo en pantalla con la frase ya entera: hasta unos 5 s en total, y nunca menos de `minHoldMs`. */
export function remarkHoldMs(line: string, pace: RemarkPace = REMARK): number {
  return Math.max(pace.minHoldMs, pace.onScreenMs - typingDuration(line));
}

/** Lo que pasa con un comentario en pantalla segun el momento: sigue, espera tapado o se corta. */
export type RemarkFate = 'show' | 'wait' | 'cut';

/**
 * Que hace un comentario que toca o esta en pantalla. Se corta en cuanto empieza el ataque (el jugador adelanto la
 * preparacion o se acabo la cuenta, HG-04: no debe tapar el combate) o se acaba la partida. Espera tapado (sin verse y con
 * su reloj quieto) mientras hay algo encima: una viñeta, un tour, el aviso de lo desbloqueado, una ficha, la pausa o el
 * aviso de girar; asi nunca coincide en pantalla con ellos. La ayuda apagada no lo quita: es historia, no ayuda (HG-07).
 */
export function remarkFate(state: { readonly phase: RoundPhase | null; readonly over: boolean; readonly covered: boolean }): RemarkFate {
  if (state.over || state.phase !== 'prep') return 'cut';
  return state.covered ? 'wait' : 'show';
}

/**
 * Que hace lo que se dice en pleno ataque, la ayuda de Boxer contra Brain (`core/boxerHelp.ts`) y los animos (`praise.ts`): solo lo
 * corta que se acabe la partida. Como los comentarios, espera tapado mientras hay algo encima.
 */
export function attackFate(state: { readonly over: boolean; readonly covered: boolean }): RemarkFate {
  if (state.over) return 'cut';
  return state.covered ? 'wait' : 'show';
}
