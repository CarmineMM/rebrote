/**
 * Numeros de los ingenios de Ada (T-081, regla 2): la rueda dentada, los abrojos y la traca (T-120), especiales de un uso que se lanzan desde el
 * panel izquierdo.
 *
 * Los dos primeros se fabrican con engranajes en el Taller; la traca se gana. Desde 0.31.0 tienen niveles (`DEVICES`). Todo PROVISIONAL (IG-06, IG-07
 * y TK-03): se ajusta con `npm run sim`.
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
 * La traca (T-120, TK-01 a TK-05, Carmine, 28 y 31 dic 2026): un farolillo con petardos que se enciende en una casilla, sube, revienta y cae en
 * chispas. Da una vez a todo lo que haya en su cuadro de `span` x `span`: arriba al reventar y abajo al caer las chispas. A lo que vuela,
 * ademas, lo espanta: se va sin soltar mas. No tiene precio: no se fabrica, se gana al vencer a Slammer (TK-04).
 */
export const FIRECRACKER = {
  /** Dano a cada uno que alcanza, en el nivel 1 (TK-03): la mitad que la granada. PROVISIONAL. */
  damage: 300,
  /** Lado del cuadro de casillas que alcanza, con la elegida en el centro. En el borde del jardin, las que queden dentro. */
  span: 3,
  /** Desde que se enciende hasta que revienta arriba: da a lo que vuela y a lo que salta. */
  burstMs: 800,
  /** Desde que se enciende hasta que las chispas llegan abajo: da a lo que quede, y se acaba. */
  sparksMs: 1200,
} as const;

/**
 * Los ingenios (T-081): cuantas cargas trae cada uno a una partida y, desde 0.31.0 (Carmine, 19 dic 2026), sus niveles, los
 * mismos en todos. Se fabrican en el 1 y se mejoran con engranajes en el Taller hasta `maxLevel`. Desde T-106 (Carmine, 25 dic
 * 2026) el dano crece sobre el del nivel anterior, como el de las plantas y el virote: la rueda, 675, 1215, 2187, 3937 y 11.022;
 * los abrojos, 40, 72, 130, 233 y 653 por segundo, y la traca (T-120), 300, 540, 972, 1750 y 4899 (antes, un 45 % y un 95 % de lo de nivel 1: 2228 y 132 en el 5). Lo que duran
 * los abrojos (T-105) si suma siempre una parte de lo de nivel 1: 65, 94, 124, 153 y 215 s. Las cargas y el alcance no cambian.
 */
export const DEVICES = {
  chargesPerMatch: 1,
  maxLevel: 5,
  /** Lo que crece el dano en cada nivel, sobre el del anterior, y en el nivel con premio (el 5). */
  damagePerLevel: 0.8,
  damagePerMilestone: 1.8,
  /** Lo que suma a la duracion de los abrojos cada nivel, en fraccion de la de nivel 1, segun los premios alcanzados. */
  durationPerLevel: [0.45, 0.95],
  /** Lo que cuesta subir al nivel 2, 3, 4 y 5, en engranajes: lo que los pasos 2 a 5 de la ballesta (280 cada ingenio). PROVISIONAL. */
  levelPrices: [30, 50, 80, 120],
} as const;
