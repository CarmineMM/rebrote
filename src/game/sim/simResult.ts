/** Lo que se anota de cada partida simulada (`SimResult`; T-118, antes en `bot.ts`): como acabo, cuanto duro y lo que hizo cada jefe. */
import type { Cell } from '../core/board';
import type { MatchState } from '../core/match';

/** Lo que paso en una partida simulada. */
export interface SimResult {
  readonly outcome: 'won' | 'lost' | 'retreated' | 'timeout';
  /** Ronda en la que acabo, desde 1. */
  readonly round: number;
  readonly lives: number;
  /** Tiempo de juego, con las preparaciones enteras. */
  readonly timeMs: number;
  /** Lo que duro el ataque de la ronda del jefe, si se llego a ella. */
  readonly bossFightMs: number | null;
  /** Lo que duro el ataque de cada ronda jugada, en orden. */
  readonly attackMs: readonly number[];
  /** Brote 5 (T-056): lo que aplasto la estatua al saltar (MI-08); brote 6 (T-065), Melissa al posarse, tambien en su pelea. */
  readonly crushed: number;
  /** Brote 5 (T-061): las rondas que acabo tumbando la estatua, y lo que pago en total. */
  readonly toppled: number;
  readonly toppleCoins: number;
  /** Si se perdio porque el jefe cruzo el jardin (y no por quedarse sin vidas). */
  readonly bossEscaped: boolean;
  /** Brote 7 (T-080): si algun Brick de la guardia de Chernobyl salio del jardin, con su fila. */
  readonly guardEscaped: boolean;
  /** La vida que le quedaba al jefe (despierto) la ultima vez que estuvo en el tablero, de 0 a 1; null si no llego a pelear. */
  readonly bossHpLeft: number | null;
  /**
   * La partida al empezar el ataque de la ronda del jefe, si se llego a ella: desde ahi la vuelve a jugar `replayBossFight` con
   * otros dados.
   */
  readonly bossState: MatchState | null;
  /**
   * Lo que estuvo el jefe en el tablero despierto (T-080): desde que salio (o desperto) hasta que cayo o acabo la partida; null si
   * no llego a salir.
   */
  readonly bossOnBoardMs: number | null;
  /** Brote 7 (T-080): las casillas fundidas por Chernobyl al acabar la partida. */
  readonly slag: readonly Cell[];
  /**
   * Brote 7 (T-080): lo que el bot quito de la casilla que brilla antes de que llegara la fila, y las veces que la fila se paro
   * ante algo sembrado (lo que dejo que fundiera, y las minas, que estallan).
   */
  readonly glowCleared: number;
  readonly melted: number;
  /** Brote 7 (T-080): lo sembrado que se perdio al fundirse su casilla sin que la fila se parase a fundirlo antes. */
  readonly lostInSlag: number;
  /** Brote 8 (T-087): de cada ronda jugada, los ms de ataque con la sobrecarga encendida y lo mas llena que estuvo la barra. */
  readonly overloadMs: readonly number[];
  readonly fullest: readonly number[];
  /** Los tiros que lanzaron sus antiaereas (T-118): sin nada que vuele, ninguno. */
  readonly jets: number;
  /** Los golpes que pararon sus paraguas (T-119), contando los que los rompieron. */
  readonly sheltered: number;
}
