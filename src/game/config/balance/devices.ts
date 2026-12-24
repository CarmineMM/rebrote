/**
 * Numeros de los ingenios de Ada (T-081, regla 2): la rueda dentada y los abrojos, especiales de un uso que se fabrican con
 * engranajes en el Taller y se lanzan desde el panel izquierdo, como los inventos de Patty. Desde 0.31.0 tienen
 * niveles (`DEVICES`). Todo PROVISIONAL (IG-06 e IG-07): se ajusta con `npm run sim`.
 */

/**
 * La rueda dentada (T-081, IG-01 e IG-06): Ada la echa a rodar por el carril que elige el jugador, en el ataque. Sale por la
 * izquierda y recorre el carril entero; a cada enemigo que cruza en el suelo le hace `damage`, una vez. No frena, no empuja
 * y pasa por encima de lo sembrado sin hacerle nada. Pega algo mas que la granada de nivel 1 (600) y a todo un carril.
 */
export const GEAR_WHEEL = {
  /** Lo que cuesta fabricarla en el Taller, en engranajes, una vez y para siempre. */
  price: 40,
  /** Dano a cada enemigo que cruza, en el nivel 1 (T-105, decidido por Carmine el 24 dic 2026; antes, 375 y, hasta 0.30.19, 150, IG-06). */
  damage: 675,
  /** Velocidad, en casillas por segundo: cruza el jardin de 9 columnas en algo mas de 2 s. */
  speed: 4,
  /** Donde nace su centro, en casillas: fuera del jardin, en el camino de la izquierda. */
  startX: -0.6,
  /** Donde se acaba: su centro, ya fuera del jardin por la derecha. */
  endX: 9.6,
  /** Radio de la rueda, en casillas: su borde de delante es el que pasa por encima de cada enemigo. */
  radius: 0.4,
} as const;

/**
 * Los abrojos (T-081, IG-02 e IG-07): estrellas de chapa que se tiran, en el ataque, en tres casillas vacias de una columna,
 * como el muro de hielo. No paran ni frenan: a cada enemigo que camina por encima le quitan `dps` por segundo. Los enemigos
 * no los muerden; mientras estan, en esas casillas no se siembra ni se monta. En el nivel 1, una tropa normal se lleva unos 160 al cruzar
 * una casilla y un Brick, que va despacio, unos 500.
 */
export const CALTROPS = {
  /** Lo que cuesta fabricarlos en el Taller, en engranajes, una vez y para siempre. */
  price: 30,
  /** Casillas que ocupan, en una columna: la elegida y las de arriba y abajo. */
  span: 3,
  /** Dano por segundo a cada enemigo que camina por encima, en el nivel 1. */
  dps: 40,
  /** Lo que duran en el nivel 1 (T-105, decidido por Carmine el 24 dic 2026; antes, 45 s en todos los niveles). */
  durationMs: 65_000,
} as const;

/**
 * Los ingenios (T-081): cuantas cargas trae cada uno a una partida y, desde 0.31.0 (Carmine, 19 dic 2026), sus niveles, los
 * mismos en los dos. Se fabrican en el 1 y se mejoran con engranajes en el Taller hasta `maxLevel`. Cada nivel suma una parte
 * de lo de nivel 1 (`growthPerLevel`), como la granada: la rueda, 675, 979, 1283, 1586 y 2228 de dano; los abrojos, 40, 58, 76,
 * 94 y 132 por segundo y, desde T-105, tambien lo que duran: 65, 94, 124, 153 y 215 s. Las cargas y el alcance no cambian con el nivel.
 */
export const DEVICES = {
  chargesPerMatch: 1,
  maxLevel: 5,
  /** Dano (y duracion de los abrojos) que suma cada nivel, en fraccion de lo de nivel 1, segun los premios alcanzados: un 45 % hasta el 4 y un 95 % en el 5. */
  growthPerLevel: [0.45, 0.95],
  /** Lo que cuesta subir al nivel 2, 3, 4 y 5, en engranajes: lo que los pasos 2 a 5 de la ballesta (280 cada ingenio). PROVISIONAL. */
  levelPrices: [30, 50, 80, 120],
} as const;
