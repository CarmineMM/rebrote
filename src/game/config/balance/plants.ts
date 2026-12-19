/**
 * Numeros de las plantas (T-059, regla 2): disparadora, escudo, fusionar, subir de nivel, minas, fuego y hielo.
 */

/** Disparadora de un canon y nivel 1. Fusionar y subir de nivel parten de estos valores (ver plants.ts). */
export const SHOOTER = {
  hp: 300, // PROVISIONAL
  damage: 20, // PROVISIONAL
  fireIntervalMs: 1400, // PROVISIONAL
  /** Velocidad de la bala, en casillas por segundo. PROVISIONAL. */
  bulletSpeed: 6,
} as const;

/**
 * Escudo (T-024; E-01 a E-06 decididas el 21 nov 2026). Sembrado solo es un muro: no dispara ni explota, aguanta mucho y
 * los enemigos lo muerden hasta romperlo. Infundido, la disparadora dispara igual que una normal y tiene `hpMultiplier`
 * veces su vida (E-05) y dispara un poco mas despacio (`fireIntervalMultiplier`, T-069). Los dos paran lo que va por su carril hacia lo de detras (E-02): ningun disparo enemigo ni salto
 * pasa por encima, y el disparo que paran les quita vida (E-01). El precio, en `COSTS.shield`. PROVISIONAL.
 */
export const SHIELD = {
  /** Vida del muro: cuatro veces la de una disparadora (E-05). PROVISIONAL. */
  wallHp: 1200,
  /** La disparadora con escudo tiene el doble de su vida normal, con sus canones (E-05). PROVISIONAL. */
  hpMultiplier: 2,
  /**
   * Y dispara mas despacio (T-069, Carmine, 16 dic 2026): un 10 % mas de tiempo entre disparos que una normal con sus mismos
   * canones y nivel. El dano de cada disparo no cambia.
   */
  fireIntervalMultiplier: 1.1,
} as const;

/**
 * Planta fusionada (D-02, cerrada el 19 nov 2026; se ajusta jugando). Ver docs/specs/01-mecanicas.md.
 * Cada canon dispara una bala y el dano total del disparo se reparte entre ellas: con 2 canones cada bala
 * lleva 2,2 / 2 = 1,1 veces el dano base, con 3 canones, 3,5 / 3.
 */
export const FUSION = {
  /** Dano total de cada disparo respecto a una disparadora de un canon. */
  damageByCannons: { 1: 1, 2: 2.2, 3: 3.5 },
  /** Vida maxima respecto a una disparadora de un canon: la suma de las partes. */
  hpByCannons: { 1: 1, 2: 2, 3: 3 },
} as const;

/**
 * Subir de nivel una disparadora (T-003). Los niveles duran la partida (D-03, cerrada el 19 nov 2026).
 * Dano (tambien la quemadura) y vida crecen en compuesto (T-035, Carmine, 22 nov 2026): cada nivel multiplica el dano del
 * anterior por 1 + `damagePerLevel`, y cada nivel con premio (`LEVEL_MILESTONES`: 5, 10, 15...) por 1 + lo suyo de
 * `damagePerMilestone` y la vida por 1 + `hpPerMilestone`. Nivel 5: x3,77 de dano y 375 de vida; nivel 10: x23,81 y 469. La cadencia suma sobre la
 * de nivel 1, como antes. Lo que frena una de hielo no cambia con el nivel (depende de sus canones, ver `ICE`).
 * Costo (D-05, cerrada el 19 nov 2026): creciente. De nivel 1 a 2 cuesta `baseCost` y cada nivel siguiente
 * `costStep` mas (75, 100, 125...), por canon, como infundir: una de 3 canones paga el triple.
 */
export const LEVELING = {
  /** Lo que crece el dano en cada nivel, sobre el del anterior (compuesto; 0.30.21, Carmine, 19 dic 2026: antes, 15 % y, hasta 0.30.8, 12,5 %). PROVISIONAL. */
  damagePerLevel: 0.28,
  /**
   * Lo mismo en cada nivel con premio, en vez de `damagePerLevel`, uno por premio (0.30.21, Carmine, 19 dic 2026): un 80 % en
   * el 5 y un 135 % en el 10 y los que vengan. Antes, un 45 % y un 75 %. PROVISIONAL.
   */
  damagePerMilestone: [0.8, 1.35],
  /** Lo que crece la vida en cada nivel con premio, sobre la que tenia (compuesto); en los demas no cambia. PROVISIONAL. */
  hpPerMilestone: 0.25,
  /** Cadencia que suma cada nivel sobre la de nivel 1. PROVISIONAL. */
  fireRatePerLevel: 0.03,
  /**
   * Premio de cadencia (21 nov 2026): un nivel con premio suma `fireRateMilestone` veces lo de un nivel normal, y uno que
   * es dos premios a la vez (el 10, el 20...: multiplo de dos veces `LEVEL_MILESTONES.every`), `fireRateDoubleMilestone`
   * veces. Lo ganado se queda. Son los niveles en los que la medallita cambia de color. PROVISIONAL.
   */
  fireRateMilestone: 1.5,
  fireRateDoubleMilestone: 2,
  /** Subir de nivel 1 a 2 una disparadora de un canon. PROVISIONAL. */
  baseCost: 75,
  /** Cuanto mas cuesta cada nivel que el anterior, por canon. PROVISIONAL. */
  costStep: 25,
} as const;

/**
 * Elemento sembrado solo en una casilla vacia: una mina (T-004). Lo comun a fuego y hielo; lo que hace
 * al explotar va en cada elemento. Distancias en casillas, medidas entre el centro de la mina y el del enemigo.
 */
export const MINE = {
  /** Vida propia: los gusanos la muerden y el escupidor (T-007) le escupe. PROVISIONAL. */
  hp: 100,
  /** Desde que detecta a un enemigo hasta que explota. */
  countdownMs: 2000,
  /** Un enemigo a esta distancia o menos empieza el conteo. PROVISIONAL. */
  detectRadius: 1.1,
  /** Al explotar alcanza a todos los enemigos a esta distancia o menos (tambien en los carriles de al lado). PROVISIONAL. */
  blastRadius: 1.5,
} as const;

/**
 * Fuego (T-004). Solo, la mina dana en area. Infundido, cada semilla quema al enemigo que toca, un tercio de lo suyo
 * (`burnStacks`, T-084) hasta lo entero. Una mas fuerte que la suya no baja, y cada impacto reinicia su duracion.
 */
export const FIRE = {
  /** Dano de la explosion de la mina a cada enemigo alcanzado. PROVISIONAL. */
  blastDamage: 200,
  /**
   * Dano por segundo de la quemadura entera de una disparadora de fuego de nivel 1, con los canones que tenga: crece con su
   * nivel, no con sus canones (T-084, Carmine, 16 dic 2026: cuenta cada impacto, venga de la planta que venga). Desde 0.30.21
   * (Carmine, 19 dic 2026) empieza en 9 (antes, 8) y sigue creciendo como el dano de la disparadora (`LEVELING`). PROVISIONAL.
   */
  burnDps: 9,
  /** Lo que dura la quemadura desde el ultimo impacto. PROVISIONAL. */
  burnMs: 3000,
  /**
   * Impactos que hacen falta para llegar a la quemadura entera (T-084, Carmine, 16 dic 2026): cada semilla suma esa parte,
   * venga de una planta o de varias. Una de 1 canon la alcanza en 3 disparos; una de 3, en uno.
   */
  burnStacks: 3,
  /** Disparadora de fuego (T-069, Carmine, 14 dic 2026): un 10 % mas de dano de impacto que una normal. La quemadura no cambia. */
  damageMultiplier: 1.1,
  /** Y un 10 % menos de vida que una normal (T-069). */
  hpMultiplier: 0.9,
} as const;

/**
 * Hielo (T-005). Solo, la mina no dana: frena con fuerza en area. Infundido, cada semilla frena al enemigo que toca,
 * menos que la mina, y mas con cada semilla, hasta `bulletSlow` (T-084). `slow` es la parte de la velocidad que se
 * pierde (0,7 = va al 30 %). Lo que frena nunca baja por un impacto mas debil, y si sube, la duracion vuelve a empezar.
 * Un enemigo ralentizado avanza y muerde mas despacio, en la misma proporcion.
 */
export const ICE = {
  /** Dano de la explosion de la mina de hielo: ninguno, solo frena. */
  blastDamage: 0,
  /** Mina de hielo (D-06, cerrada el 19 nov 2026 con la recomendacion): 70 % mas lento durante 4 s. PROVISIONAL. */
  blastSlow: 0.7,
  blastSlowMs: 4000,
  /**
   * Lo mas que frenan las semillas (T-084, Carmine, 16 dic 2026): el 30 %, con los canones que sea; siempre menos que la
   * mina. Los canones solo hacen que llegue antes, con mas semillas por disparo.
   */
  bulletSlow: 0.3,
  /** Lo que dura la ralentizacion de una semilla desde el impacto: mas que la recarga de la planta. PROVISIONAL. */
  bulletSlowMs: 2500,
  /**
   * Semillas que hacen falta para frenar lo entero (T-084, Carmine, 16 dic 2026): cada una suma esa parte, un 10 %,
   * venga de la planta que venga. Dos de 1 canon, o una de 2, frenan un 20 % con un disparo; una de 3, el 30 %. La mina
   * frena de golpe.
   */
  bulletSlowStacks: 3,
  /** Si el enemigo ralentizado tambien muerde y escupe mas despacio (en la misma proporcion que avanza). */
  slowsAttacks: true,
  /** Disparadora de hielo (T-069, Carmine, 14 dic 2026): un 10 % menos de dano de impacto que una normal. Lo que frena no cambia. */
  damageMultiplier: 0.9,
  /** Y un 10 % mas de vida que una normal (T-069). */
  hpMultiplier: 1.1,
} as const;
