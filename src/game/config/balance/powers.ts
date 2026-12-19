/**
 * Numeros de los inventos (T-021, T-059, regla 2; en el codigo, poderes): cuantos se llevan, sus niveles, recolocar,
 * granada y muro de hielo.
 */

/**
 * Poderes (T-021, O-01 a O-11 decididas el 22 nov 2026): habilidades de un uso que se lanzan desde el panel izquierdo. Se
 * compran una vez en la tienda (T-022) y traen `chargesPerMatch` cargas a cada partida (O-01, b; recolocar, mas con sus
 * niveles: `RELOCATE`). Se llevan `maxCarried` (O-02), elegidos antes de empezar el brote (T-04). En la preparacion solo
 * se recoloca (O-07). Afectan a los jefes igual que a los demas (O-06). PROVISIONAL.
 */
export const POWERS = {
  /** Cargas de cada poder en cada partida (O-01, b), en su nivel 1. */
  chargesPerMatch: 1,
  /** Cuantos se llevan a una partida (O-02). */
  maxCarried: 2,
  /**
   * Si se puede usar en la preparacion (O-07): solo recolocar; la granada y el muro, en el ataque. Los ingenios de Ada
   * (T-081), la rueda dentada y los abrojos, tambien solo en el ataque.
   */
  usableInPrep: { relocate: true, grenade: false, iceWall: false, gearWheel: false, caltrops: false },
} as const;

/**
 * Niveles de los poderes (T-022, T-01 decidida por Carmine el 22 nov 2026): cada poder comprado empieza en el nivel 1 y
 * se mejora en la tienda hasta `max`. Cada nivel suma lo suyo (`RELOCATE`, `GRENADE`, `ICE_WALL`) y los niveles con premio
 * (`LEVEL_MILESTONES`, como los de las plantas: el 5 y el 10) suman mas y dan un salto: una carga mas de recolocar, mas
 * alcance de la granada y una casilla mas de muro.
 */
export const POWER_LEVELS = {
  max: 10,
} as const;

/**
 * Recolocar con nivel (T-022): cada nivel por encima del 1 cura a la planta que se mueve `healPerLevel` de su vida entera
 * (45 % en el nivel 10), y cada nivel con premio trae `chargesPerMilestone` cargas mas por partida (2 en el 5, 3 en el 10).
 * PROVISIONAL.
 */
export const RELOCATE = {
  healPerLevel: 0.05,
  chargesPerMilestone: 1,
} as const;

/**
 * Granada (T-021, O-04): alguien la lanza desde detras de las plantas, vuela en curva `flightMs` hasta el centro de la
 * casilla elegida, cuenta `fuseMs` y explota. Es invulnerable y no ocupa la casilla: los enemigos no la atacan ni se paran.
 * Alcanza mas que la mina (`MINE.blastRadius`) y, desde 0.30.19, hace el triple de dano que la de fuego; no dana plantas ni le
 * da a Creeper en el aire. Con nivel (T-022): cada nivel suma una parte del dano de nivel 1, que sube en cada tramo de
 * niveles con premio (`damagePerLevel`: 1680 en el nivel 5 y 4560 en el 10), y los niveles con premio alargan el alcance
 * `radiusPerMilestone` casillas (2,4 en el 10).
 */
export const GRENADE = {
  /** Del lanzamiento a caer en la casilla. Solo aspecto de la curva, pero cuenta: la explosion llega despues. PROVISIONAL. */
  flightMs: 900,
  /** Desde que cae hasta que explota (O-04: "a los 2 s"). */
  fuseMs: 2000,
  /** En el nivel 1, alcanza a todos los enemigos a esta distancia o menos de su casilla, en cualquier carril: mas que la mina (1,5). PROVISIONAL. */
  blastRadius: 1.8,
  /** Dano a cada enemigo alcanzado en el nivel 1 (0.30.19, decidido por Carmine el 19 dic 2026; antes, 400 y, hasta 0.30.7, los 200 de la mina de fuego, O-04). */
  damage: 600,
  /**
   * Dano que suma cada nivel, en fraccion del de nivel 1, segun los niveles con premio alcanzados al llegar a el (0.30.7,
   * decidido por Carmine el 18 dic 2026): un 35 % hasta el 4, un 75 % del 5 al 9 y un 180 % del 10 en adelante. Antes
   * (T-01), un 15 % y un 40 % en los niveles con premio.
   */
  damagePerLevel: [0.35, 0.75, 1.8],
  /** Alcance que suman los niveles 5 y 10, en casillas. PROVISIONAL. */
  radiusPerMilestone: 0.3,
} as const;

/**
 * Muro de hielo (T-021, O-05, O-09 a O-11): tres bloques de hielo en una columna, la casilla elegida y las de arriba y abajo
 * (`span`; en el carril de arriba o el de abajo se mete dentro del tablero). Cada bloque es un muro (bloquea el paso y para
 * lo que va hacia lo de detras, como el escudo) con `hp` de vida y se derrite a los `durationMs`. Con nivel (T-022): cada
 * nivel suma a cada bloque una parte de la vida de nivel 1, que sube en cada tramo de niveles con premio (`hpPerLevel`,
 * 0.30.6: 1140 en el nivel 5 y 2180 en el 10), y los niveles con premio lo alargan `spanPerMilestone` casillas (4 desde el 5
 * y 5, la columna entera, en el 10).
 */
export const ICE_WALL = {
  /** Carriles que ocupa en el nivel 1, en una columna (O-09). */
  span: 3,
  /** Vida de cada bloque en el nivel 1 (O-05, O-10; 0.30.6, decidida por Carmine el 18 dic 2026: antes, la de una disparadora). */
  hp: 400,
  /** Lo que dura cada bloque antes de derretirse (O-05 pedia "unos 10 s"; 30 s desde el 24 nov 2026 y 45 s desde el 19 dic 2026, decidido por Carmine), igual en todos los niveles. */
  durationMs: 45_000,
  /**
   * Vida que suma cada nivel, en fraccion de la de nivel 1, segun los niveles con premio alcanzados al llegar a el (0.30.6,
   * decidida por Carmine el 18 dic 2026): un 45 % hasta el 4, un 50 % del 5 al 9 y un 60 % del 10 en adelante. Antes (T-01),
   * un 20 % y un 35 % en los niveles con premio.
   */
  hpPerLevel: [0.45, 0.5, 0.6],
  /** Casillas que suman los niveles 5 y 10 (T-01: 4 desde el 5 y 5 en el 10). */
  spanPerMilestone: 1,
} as const;
