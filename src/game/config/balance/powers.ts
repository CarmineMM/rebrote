/**
 * Numeros de los inventos (T-021, T-059, regla 2; en el codigo, poderes): cuantos se llevan, sus niveles, recolocar,
 * granada, muro de hielo y A toda marcha (T-106).
 */

/**
 * Poderes (T-021, O-01 a O-11 decididas el 22 nov 2026): habilidades de un uso que se lanzan desde el panel izquierdo. Se
 * compran una vez en la tienda (T-022) y traen `chargesPerMatch` cargas a cada partida (O-01, b), y mas con sus
 * niveles (`levelsPerCharge`; recolocar, `RELOCATE`). Se llevan `maxCarried` (O-02), y hasta 4 con la mochila de la mesa (T-107, `RESEARCH`), elegidos antes de empezar el brote (T-04). En la preparacion solo
 * se recoloca (O-07). Afectan a los jefes igual que a los demas (O-06). PROVISIONAL.
 */
export const POWERS = {
  /** Cargas de cada poder en cada partida (O-01, b), en su nivel 1. */
  chargesPerMatch: 1,
  /**
   * La granada y el muro de hielo traen una carga mas cada tantos niveles (0.30.12, decidida por Carmine el 18 dic 2026): 2 desde
   * el 3, 3 desde el 6 y 4 desde el 9, y asi con los niveles que vengan. Recolocar, una por nivel (`RELOCATE`).
   */
  levelsPerCharge: 3,
  /** Cuantos se llevan a una partida (O-02) sin investigar la mochila (`carryLimit`, en `research.ts`). */
  maxCarried: 2,
  /**
   * Si se puede usar en la preparacion (O-07): solo recolocar; la granada y el muro, en el ataque. Los ingenios de Ada
   * (T-081), la rueda dentada, los abrojos y la traca (T-120), y A toda marcha (T-106), tambien solo en el ataque.
   */
  usableInPrep: { relocate: true, grenade: false, iceWall: false, gearWheel: false, caltrops: false, firecracker: false, fullThrottle: false },
} as const;

/**
 * Niveles de los poderes (T-022, T-01 decidida por Carmine el 22 nov 2026): cada poder comprado empieza en el nivel 1 y
 * se mejora en la tienda hasta `max`. Cada nivel suma lo suyo (`RELOCATE`, `GRENADE`, `ICE_WALL`) y los niveles con premio
 * (`LEVEL_MILESTONES`, como los de las plantas: el 5 y el 10) suman mas y dan un salto: el impulso de recolocar, mas
 * alcance de la granada y una casilla mas de muro.
 */
export const POWER_LEVELS = {
  max: 10,
} as const;

/**
 * Recolocar (0.30.15, decidido por Carmine el 18 dic 2026): cada nivel trae `chargesPerLevel` cargas mas por partida (una por
 * nivel: 10 en el 10) y, en todos, lo que se mueve (una disparadora o un artilugio) llega curado del todo (`heal`). Antes, una
 * carga mas en el 5 y otra en el 10, y un 5 % de cura por nivel. Desde T-105 (Carmine, 24 dic 2026), en los niveles con premio
 * lo que se mueve llega ademas impulsado (`boost`): dispara un 40 % mas seguido desde el 5 y, en el 10, tambien pega un 80 % mas.
 */
export const RELOCATE = {
  chargesPerLevel: 1,
  /** Parte de su vida entera que se cura lo que se mueve. */
  heal: 1,
  /** El impulso: lo que dura, solo contando el ataque, y lo que da con cada nivel con premio (5 y 10), en fracciones de mas. */
  boost: {
    ms: 60_000,
    tiers: [
      { fireRate: 0.4, damage: 0 },
      { fireRate: 0.4, damage: 0.8 },
    ],
  },
} as const;

/**
 * Granada (T-021, O-04): alguien la lanza desde detras de las plantas, vuela en curva `flightMs` hasta el centro de la
 * casilla elegida, cuenta `fuseMs` y explota. Es invulnerable y no ocupa la casilla: los enemigos no la atacan ni se paran.
 * Alcanza mas que la mina (`MINE.blastRadius`) y, desde 0.30.19, hace el triple de dano que la de fuego; no dana plantas ni le
 * da a Creeper en el aire. Con nivel (T-022): cada nivel suma una parte del dano de nivel 1, que sube en cada tramo de
 * niveles con premio (`damagePerLevel`: 1680 en el nivel 5 y 4560 en el 10), y los niveles con premio alargan el alcance
 * (`blastRadius`: 2,5 casillas en el 5 y 3 en el 10).
 */
export const GRENADE = {
  /** Del lanzamiento a caer en la casilla. Solo aspecto de la curva, pero cuenta: la explosion llega despues. PROVISIONAL. */
  flightMs: 900,
  /** Desde que cae hasta que explota (O-04: "a los 2 s"). */
  fuseMs: 2000,
  /**
   * Alcanza a todos los enemigos a esta distancia o menos de su casilla, en cualquier carril (la mina, 1,5), segun los niveles con
   * premio alcanzados (0.30.14, decidido por Carmine el 18 dic 2026): 1,9 hasta el 4, 2,5 del 5 al 9 y 3 del 10 en adelante.
   * Antes, 1,8, 2,1 y 2,4.
   */
  blastRadius: [1.9, 2.5, 3],
  /** Dano a cada enemigo alcanzado en el nivel 1 (0.30.19, decidido por Carmine el 19 dic 2026; antes, 400 y, hasta 0.30.7, los 200 de la mina de fuego, O-04). */
  damage: 600,
  /**
   * Dano que suma cada nivel, en fraccion del de nivel 1, segun los niveles con premio alcanzados al llegar a el (0.30.7,
   * decidido por Carmine el 18 dic 2026): un 35 % hasta el 4, un 75 % del 5 al 9 y un 180 % del 10 en adelante. Antes
   * (T-01), un 15 % y un 40 % en los niveles con premio.
   */
  damagePerLevel: [0.35, 0.75, 1.8],
} as const;

/**
 * Muro de hielo (T-021, O-05, O-09 a O-11): tres bloques de hielo en una columna, la casilla elegida y las de arriba y abajo
 * (`span`; en el carril de arriba o el de abajo se mete dentro del tablero). Cada bloque es un muro (bloquea el paso y para
 * lo que va hacia lo de detras, como el escudo) con `hp` de vida y se derrite al acabar su tiempo (`durationMs`, segun su nivel). Con nivel (T-022): cada
 * nivel suma a cada bloque una parte de la vida de nivel 1, que sube en cada tramo de niveles con premio (`hpPerLevel`,
 * 1995 en el nivel 5 y 3815 en el 10), y los niveles con premio lo alargan `spanPerMilestone` casillas (4 desde el 5
 * y 5, la columna entera, en el 10).
 */
export const ICE_WALL = {
  /** Carriles que ocupa en el nivel 1, en una columna (O-09). */
  span: 3,
  /** Vida de cada bloque en el nivel 1 (O-05, O-10; 0.30.11, decidida por Carmine el 18 dic 2026: antes, 400). */
  hp: 700,
  /**
   * Lo que dura cada bloque antes de derretirse, segun los niveles con premio alcanzados (0.30.13, decidido por Carmine el 18
   * dic 2026): 45 s hasta el 4 (0.30.19; antes, 35), 60 s del 5 al 9 y 120 s del 10 en adelante. Antes, 30 s en todos.
   */
  durationMs: [45_000, 60_000, 120_000],
  /**
   * Vida que suma cada nivel, en fraccion de la de nivel 1, segun los niveles con premio alcanzados al llegar a el (0.30.6,
   * decidida por Carmine el 18 dic 2026): un 45 % hasta el 4, un 50 % del 5 al 9 y un 60 % del 10 en adelante. Antes (T-01),
   * un 20 % y un 35 % en los niveles con premio.
   */
  hpPerLevel: [0.45, 0.5, 0.6],
  /** Casillas que suman los niveles 5 y 10 (T-01: 4 desde el 5 y 5 en el 10). */
  spanPerMilestone: 1,
} as const;

/**
 * A toda marcha (T-106, Carmine, 25 dic 2026): el poder que se investiga en la mesa de Patty y Ada (`RESEARCH`, sus precios).
 * Durante un rato, todo lo que dispara en el jardin, disparadoras y artilugios, tambien lo que se siembre mientras dura, pega
 * mas y dispara mas seguido. Cada nivel suma lo mismo que el 1 en dano y cadencia (fracciones de mas): un 70 % y un 20 % en
 * el 1, y un 350 % y un 100 % en el 5, nueve veces el dano por segundo. Su tiempo, solo contando el ataque, sube `msPerLevel`
 * por nivel: 20, 35, 50, 65 y 80 s. Se suma al impulso de recolocar, no lo multiplica. PROVISIONAL.
 */
export const FULL_THROTTLE = {
  chargesPerMatch: 1,
  maxLevel: 5,
  damagePerLevel: 0.7,
  fireRatePerLevel: 0.2,
  ms: 20_000,
  msPerLevel: 15_000,
} as const;
