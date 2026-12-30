/**
 * Numeros de la partida (T-059, regla 2): tablero, nivel y premios, costes, arrancar, moneda, velocidad, vidas y semillas.
 */
import { ANTIAIR } from './antiair';
import { CROSSBOW, SLINGSHOT } from './gadgets';
import { UMBRELLA } from './umbrella';

/** Tamano del tablero en casillas. Donde y como se pinta en pantalla vive en src/game/view/layout.ts. */
export const BOARD = {
  lanes: 5,
  columns: 9,
} as const;

/**
 * Regla de los niveles (T-035, Carmine, 22 nov 2026): todo lo que tiene nivel (disparadoras, enemigos, poderes y el nivel
 * base) da premio cada `every` niveles: el 5, el 10, el 15, el 20 y los que vengan si el tope sube. Lo que da cada premio es
 * de cada cosa (`LEVELING`, `ENEMY_LEVELS`, `GRENADE`...). Nunca se escribe la lista de niveles con premio a mano.
 */
export const LEVEL_MILESTONES = {
  every: 5,
} as const;

export const LIMITS = {
  maxCannons: 3,
  /** Tope absoluto de nivel de una disparadora. Cada ronda de un brote puede poner el suyo (`levelCap` en `OUTBREAKS`, T-009). */
  maxLevel: 20,
  /** Cartas que caben en la bandeja de un brote (T-112, LC-06). Con mas, el jugador elige cuales lleva. */
  maxCards: 5,
} as const;

export const COSTS = {
  shooter: 100, // PROVISIONAL
  fire: 75, // PROVISIONAL
  ice: 75, // PROVISIONAL
  /** Escudo (T-024, E-05): sembrar un muro o infundir una disparadora de un canon. PROVISIONAL. */
  shield: 150,
  /** Ballesta (T-064, BA-02): montarla. Su numero esta con los demas de la ballesta (`CROSSBOW`). */
  crossbow: CROSSBOW.cost,
  /** El Tirachinas (T-111, TI-01): montarlo. Infundirlo cuesta lo suyo (`SLINGSHOT.infuseCost`), no el precio del elemento. */
  slingshot: SLINGSHOT.cost,
  /** La antiaerea (T-118, AE-05): sembrarla. */
  antiair: ANTIAIR.cost,
  /** El paraguas (T-119, PG-03): cubrir una pieza, o cambiarle uno gastado. */
  umbrella: UMBRELLA.cost,
} as const;

/**
 * Arrancar (T-046): quitar del tablero una disparadora o un muro y recuperar parte de lo gastado en ella (AR-02: sembrarla,
 * sus niveles, sus infusiones y, si es una fusion, lo de las dos de origen). Siempre entero, redondeado hacia abajo (AR-03),
 * este como este de vida (AR-06).
 */
export const UPROOT = {
  /** Lo que se recupera de lo gastado. */
  refund: 0.5,
} as const;

/**
 * Economia (D-01 cerrada): moneda por enemigo eliminado (`reward` de cada uno en `ENEMIES`, T-009) mas goteo pasivo, que
 * solo corre durante el ataque (T-010: en la preparacion no se gana moneda esperando). Al eliminar un enemigo, la moneda se cobra sola salvo en `dropChance` de los casos:
 * entonces queda en el suelo y solo se cobra si el jugador la recoge con un clic,
 * con un `dropBonusPercent` extra redondeado hacia arriba. Siempre en enteros.
 * El saldo con el que empieza la partida es de cada brote (`startingBalance` en `OUTBREAKS`, T-018).
 */
export const ECONOMY = {
  passiveIncome: 25, // PROVISIONAL
  /** Cada cuanto tiempo de ataque cae el goteo. En la preparacion el reloj se para y sigue donde iba. PROVISIONAL. */
  passiveIntervalMs: 10_000,
  dropChance: 0.1,
  dropBonusPercent: 15,
  /** Tiempo que la moneda soltada sigue en el suelo antes de perderse. PROVISIONAL. */
  dropLifetimeMs: 8_000,
} as const;

/**
 * Velocidad del juego (T-048): cuanto tiempo de juego pasa por cada milisegundo real. El boton del HUD (y la V) pasa de
 * una a la siguiente y despues de la ultima vuelve a la primera, que es la de siempre. Solo acelera las reglas (ronda,
 * goteo y combate, VJ-01): lo que pasa en 1 s de juego es lo mismo a cualquier velocidad.
 */
export const GAME_SPEED = {
  steps: [1, 1.5, 2],
} as const;

/** Vidas de la partida: cada enemigo que cruza el borde izquierdo resta una. PROVISIONAL mientras D-07 siga abierta. */
export const LIVES = {
  start: 3,
} as const;

/**
 * Semillas (T-020, C-01 a C-05, decididas el 21 nov 2026): la moneda que el jugador se lleva de la partida y gasta fuera
 * de ella (la tienda, T-022, y el nivel base, T-023). Va en el progreso permanente, nunca en el saldo de la partida.
 * - Cada ronda superada (menos la ultima, la del jefe) suma a lo que lleva la partida un azar entre el `firstPercent` de
 *   su tope (`round`): nunca dan lo mismo (C-02). Vencer al jefe da lo mismo con su tope (`boss`).
 * - En un brote ya vencido, el azar es el de `replayPercent` (C-03); desde el brote 5, el de siempre por `REPLAY_REWARD`.
 * - Se cobra al acabar la partida. Al ganar, cada corazon que queda suma `heartPercent` de lo ganado (C-05); al perder
 *   solo se cobra `defeatPercent` de lo de las rondas (C-04): perder da poco.
 * - Los topes son los del brote 1 y suben `growthPercent` (de los del brote 1) en cada brote siguiente: los brotes de
 *   mas adelante cuestan mas y dan algo mas.
 * Esta pensado para una tienda con articulos de unas 1000 o 2000 semillas y el mas caro de unas 10 000: la primera
 * victoria del brote 1 sin perder vidas da unas 1000, y para comprarlo todo hay que repetir algun brote. Siempre en
 * enteros, redondeando hacia abajo. PROVISIONAL hasta que existan los precios de la tienda.
 */
export const SEEDS = {
  /** Tope de cada ronda superada en el brote 1. PROVISIONAL. */
  round: 50,
  /** Tope del jefe del brote 1. PROVISIONAL. */
  boss: 500,
  /** Cuanto suben los topes en cada brote siguiente, en % de los del brote 1: el brote 2, al 105 %; el 3, al 110 %. PROVISIONAL. */
  growthPercent: 5,
  /** Lo que da cada recompensa en un brote sin vencer, en % de su tope, al azar (C-02). */
  firstPercent: { min: 75, max: 100 },
  /** Lo mismo en un brote ya vencido (C-03), del 1 al 4: repetir sirve, pero no vacia la tienda en una tarde. Desde el 5, `REPLAY_REWARD`. */
  replayPercent: { min: 15, max: 25 },
  /** Al perder se cobra este % de lo que dieron las rondas superadas (C-04). PROVISIONAL. */
  defeatPercent: 25,
  /**
   * Regalo de consuelo de cada jefe (T-068, 14 dic 2026): la primera derrota en su pelea final, si aun no se le vencio, regala
   * estas semillas, enteras y sin azar. Un brote con sus propios `defeatGifts` (`OUTBREAKS`) usa los suyos.
   */
  firstDefeatGift: 300,
  /** Al ganar, cada corazon que queda suma este % de lo ganado en las rondas y el jefe (C-05). PROVISIONAL. */
  heartPercent: 10,
  /** Saldo maximo: el marcador nunca pasa de 6 cifras. */
  maxBalance: 999_999,
} as const;

/**
 * Lo que da repetir un brote ya vencido desde el numero `from` (0.30.24, decidido por Carmine el 19 dic 2026), en % de lo que
 * daria la primera vez, en semillas y en engranajes: `first` hasta que se vuelve a ganar y `after` de ahi en adelante. Los
 * brotes 1 a 4 siguen con `SEEDS.replayPercent` y `GEARS.replayPercent`. No toca los supervivientes que se encuentran.
 */
export const REPLAY_REWARD = {
  from: 5,
  first: 75,
  after: 45,
} as const;

/**
 * La ayuda de Patty y Boxer (0.30.3, decidida por Carmine el 18 dic 2026): perder `losses` veces seguidas el mismo brote,
 * sin haberlo vencido nunca, hace que Patty y Boxer, preocupados, regalen `seeds` semillas y, con el Taller de Ada abierto,
 * `gears` engranajes. Para que perder a proposito no sirva, solo cuenta la derrota que llega al menos a `minRoundsPercent`
 * de las rondas del brote (la ronda en que se pierde cuenta como jugada). Una vez por brote y nunca en el brote 1 (aun no
 * hay Invernadero ni se conoce a Patty), y como mucho en `maxTimes` brotes distintos en todo el juego (18 dic 2026: que no se
 * abuse de ella brote tras brote). Los engranajes valen lo mismo que las semillas con la cuenta del regalo de
 * despedida del Refugio (`REFUGE.farewell`: 150 semillas por 8 engranajes), que el test comprueba.
 */
export const FRIENDS_HELP = {
  losses: 4,
  minRoundsPercent: 50,
  maxTimes: 4,
  seeds: 1500,
  gears: 80,
} as const;

/** Los cinco carriles, para los grupos que salen por todos a la vez. */
export const ALL_LANES = [0, 1, 2, 3, 4] as const;
