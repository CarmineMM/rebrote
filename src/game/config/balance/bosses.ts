/**
 * Numeros de los jefes (T-059, regla 2): Brain, Michelangelo, Morris, Elk Cloner y Creeper.
 *
 * La vida y el ataque de cada jefe como enemigo estan en `ENEMIES` (`enemies.ts`).
 */

/**
 * Lo propio de Brain, el Cerebro (T-039; BR-02 a BR-09 cerradas por Carmine el 22 nov 2026 con la recomendacion), jefe del
 * brote 3. Avanza oculto y a saltos por su carril, por encima de las plantas y las minas, como el Skipper (`HOP.kinds`), y
 * solo lo para un escudo: cae delante (`hopLanding`) y lo muerde. Oculto, las plantas no le apuntan.
 * - Solo lo descubren chocar con un escudo, la explosion de una mina que lo alcanza y la granada. Ni la cercania de lo
 *   sembrado ni las balas, tampoco las de hielo o fuego (a los Lurker si: `STEALTH`): una bala perdida, disparada a su
 *   escolta, lo dejaria al descubierto todo el carril.
 * - Mientras muerde un escudo sigue descubierto, y `shieldRevealMs` despues de que caiga (BR-03: la ventana para
 *   castigarle). Una mina de fuego o la granada lo descubren `revealMinMs`; la de hielo, lo que lo frena, y nunca menos
 *   (BR-04).
 * - Fase 2 (BR-06): con `enragedBelow` de su vida o menos descansa menos entre saltos.
 * PROVISIONAL: se ajusta con `npm run sim` (docs/specs/06-brote-3-brain.md).
 */
export const BRAIN = {
  /** Casillas por salto (BR-02). */
  hopLength: 2,
  /** Lo que dura cada salto en el aire (BR-02). En el aire no le dan las balas ni las minas (BR-08). */
  airMs: 800,
  /**
   * En tierra entre un salto y el siguiente, y el final de ese descanso en que se agacha (el aviso de que salta). BR-02: 3 s y
   * 1 s. En la fase 2 (BR-06) descansa menos, pero mas que la cuenta de una mina (`MINE.countdownMs`): asi la mina que arma
   * al caer aun le alcanza antes de que salte.
   */
  calm: { restMs: 3000, crouchMs: 1000 },
  enraged: { restMs: 2400, crouchMs: 600 },
  /** Fase 2: con esta fraccion de vida o menos. */
  enragedBelow: 0.5,
  /** BR-03: lo que sigue descubierto tras caer el escudo que lo paraba. */
  shieldRevealMs: 2000,
  /** BR-04: lo que lo descubre, como poco, una mina o la granada. La de hielo, lo que lo frena, si es mas. */
  revealMinMs: 3000,
} as const;

/**
 * Lo propio de Michelangelo, el Paciente (T-056; MI-01 a MI-14 cerradas por Carmine el 10 dic 2026 con la recomendacion, y
 * MI-11 con sus niveles), jefe del brote 5. El de verdad dormia todo el ano en los disquetes y despertaba cada 6 de marzo.
 * - Aparece al empezar el ataque de la ronda 1 en `startColumn`, la mas alejada de la salida (T-061, MT-04), y en un carril al
 *   azar, y se duerme: una estatua (MI-01).
 * - Dormido lo resiste todo: las balas le quitan vida, pero al vaciarse la recupera entera y crece `sleep.growthPerPlant` por
 *   cada disparadora sembrada en ese momento, y suelta `sleep.reward` monedas, como un enemigo al caer (MI-03). Antes de la ronda
 *   final, vaciarlo durante el ataque ademas lo tumba (T-061): la ronda se acaba y paga lo que faltaba por salir con
 *   `sleep.toppleBonusPercent` mas (`statueTopple.ts`). Las balas chocan con el (MI-04) y las minas no lo detectan (MI-13).
 * - Al empezar el ataque de cada ronda salta: una columna hacia la salida y al carril de arriba o de abajo, al azar (MI-07),
 *   y aplasta lo que haya en la casilla, sin devolver nada (MI-08). La casilla se marca al empezar la preparacion (MI-06).
 * - En la ronda del combate despierta, cuando su guion lo dice, con la vida de `ENEMIES.michelangelo`, y camina recto hacia la
 *   salida mordiendo al paso (MI-09 y MI-10): mientras muerde avanza a `chewPace` de su paso.
 * PROVISIONAL: se ajusta con `npm run sim` (docs/specs/08-brote-5-michelangelo.md).
 */
export const MICHELANGELO = {
  /**
   * MI-01: columna en la que aparece en la ronda 1, desde 0 en la salida. Desde T-061 (MT-04, Carmine, 13 dic 2026), la mas
   * alejada: con 5 rondas despierta en la 4 y deja libres las cuatro primeras (`BOSS_FREE_COLUMNS`). Antes, la 6.
   */
  startColumn: 8,
  sleep: {
    /** MI-03: vida de la estatua al aparecer, sin la fuerza de todos (4400 con ella). */
    hp: 4000,
    /** MI-03: al vaciarse vuelve llena con esto mas por cada disparadora sembrada en ese momento (sobre la que tenia). */
    growthPerPlant: 0.08,
    /** MI-03: moneda que suelta al vaciarse si no la tumba (en la ronda final), como un acorazado al caer. PROVISIONAL. */
    reward: 25,
    /** T-061 (MT-01): al tumbarla se paga lo que faltaba por salir en la ronda con este tanto por ciento mas. */
    toppleBonusPercent: 30,
  },
  /** MI-10: despierto, lo que avanza respecto a su paso mientras muerde algo (como Morris, `MORRIS.chewPace`). */
  chewPace: 0.5,
} as const;

/**
 * Regla de los jefes que avanzan por el tablero ronda a ronda, como la estatua de Michelangelo (T-061, MT-05, Carmine, 13 dic
 * 2026): cuando empieza la pelea, el jugador tiene siempre libres al menos estas columnas, las primeras desde la salida, para
 * sembrar delante de el. Con dos no bastaba para defenderse. La vigila un test (`statueTopple.test.ts`).
 */
export const BOSS_FREE_COLUMNS = 3;

/**
 * Lo propio de Morris, el Imparable (T-042; MR-06 y MR-07 cerradas por Carmine el 23 nov 2026 con la recomendacion), jefe del
 * brote 4. El Morris real se copiaba una y otra vez en equipos ya infectados hasta dejarlos sin recursos.
 * - Nada lo para (MR-06): mientras muerde algo avanza a `chewPace` de su velocidad. Un muro aguanta mas que una disparadora,
 *   asi que lo frena durante mas tiempo.
 * - Mientras vive saca gusanos (MR-07) por los agujeros de los cinco carriles, uno cada vez, por turnos (`brood.lanes`): el
 *   primero `brood.firstMs` despues de salir y luego cada vez mas seguido con el tiempo, no con su vida. Es una carrera. Salen
 *   con los niveles de su ronda, la variante de Morris y sin acelerar; si no caben (`CROWD`), esperan fuera.
 * PROVISIONAL: se ajusta con `npm run sim` (docs/specs/07-brote-4-morris.md).
 */
export const MORRIS = {
  /** MR-06: lo que avanza, respecto a su velocidad, mientras muerde algo. */
  chewPace: 0.5,
  brood: {
    /** Lo que saca cada vez. */
    kind: 'worm',
    /** Carriles por turnos: el primero, el de arriba. */
    lanes: [0, 4, 1, 3, 2],
    /** Desde que sale hasta su primer gusano. PROVISIONAL. */
    firstMs: 4000,
    /** Entre un gusano y el siguiente al empezar... PROVISIONAL. */
    startEveryMs: 1500,
    /** ...y como mucho, tras `rampMs` fuera: entre medias baja en linea recta. PROVISIONAL. */
    minEveryMs: 400,
    rampMs: 50_000,
  },
  /**
   * La retirada (T-051; RT-01 a RT-05, Carmine, 28 nov 2026). Con `below` de su vida o menos, una sola vez: pide perdon y se da
   * la vuelta (`turnMs`), retrocede `cells` casillas hacia la derecha (o hasta el borde derecho del cesped) a `backSpeed`, por
   * encima de lo sembrado y sin morder, y se mete bajo tierra para salir en otro carril al azar (`burrowMs`). Bajo tierra no le
   * dan las balas, las minas ni la granada. Al salir recupera `heal` de su vida entera (RT-06) y desde entonces avanza `rush`
   * veces mas deprisa (`Enemy.haste`), tambien mientras muerde. Va a tiempo fijo, como el aviso de Creeper: el hielo no la
   * alarga. Sigue soltando gusanos (RT-02). PROVISIONAL.
   */
  retreat: {
    /** Parte de su vida con la que empieza. */
    below: 0.3,
    /** Lo que tarda en darse la vuelta, quieto, mientras pide perdon. PROVISIONAL. */
    turnMs: 700,
    /** RT-04: casillas que retrocede como mucho. */
    cells: 2,
    /** Casillas por segundo al retroceder: deprisa, se va. PROVISIONAL. */
    backSpeed: 1.6,
    /** Lo que esta bajo tierra, de que se hunde a que sale en el carril nuevo. PROVISIONAL. */
    burrowMs: 1600,
    /** Lo que multiplica su paso desde que sale: un 40 % mas. */
    rush: 1.4,
    /**
     * RT-06 y RT-07 (Carmine, 28 nov 2026): lo que recupera al salir, en fraccion de su vida entera, sin pasarse de ella. Con
     * un 40 %, sin mejoras no se ganaba ninguna; con un 30 %, tampoco, pero con nivel base 3 el bot de area gana 9 de 10.
     */
    heal: 0.3,
  },
} as const;

/**
 * Lo propio de Elk Cloner (T-026; L-03 a L-06 cerradas el 22 nov 2026 con la recomendacion). El de verdad ensenaba un
 * poema cada 50 arranques: aqui, cada `poemEvery` versos recita el poema entero, una onda por cada uno de los cinco
 * carriles a la vez (L-03), tras un aviso largo (`poemWarnMs`) en el que no avanza ni muerde y que deja tiempo para sembrar
 * un escudo. El poema hace mucho dano, pero no mata lo que tenia la vida entera (L-04): lo deja con `spareFraction` de
 * ella. Cada onda la para el primer escudo de su carril, como un verso (`waveReach`). PROVISIONAL.
 */
export const ELK_CLONER = {
  /** Versos de su carril entre un poema entero y el siguiente. PROVISIONAL. */
  poemEvery: 2,
  /** Aviso del poema entero: largo, para que de tiempo a sembrar o infundir un escudo. No va mas lento aunque este frenado. PROVISIONAL. */
  poemWarnMs: 5000,
  /**
   * Lo que quita el poema a cada cosa que cruza, sin la fuerza de todos (T-010). Alto (L-04). T-035: un 45 % mas que en
   * T-026 (350); 558,25 con la fuerza. PROVISIONAL.
   */
  poemDamage: 507.5,
  /** L-04: a lo que tenia la vida entera, el poema lo deja como poco con esta parte de su vida: nunca lo mata. */
  spareFraction: 0.25,
} as const;

/**
 * Lo propio del Creeper (T-008; J-01 a J-05 cerradas el 20 nov 2026). Salta de carril al perder vida: cada umbral
 * de `jumpAt` (fraccion de su vida maxima) que cruza provoca un salto. Avisa del carril de destino (`warnMs`), vuela
 * (`airMs`) y al aterrizar golpea lo primero sembrado que tiene delante (`slamDamage`). Al despegar deja copias suyas
 * (gusanos normales, acelerados) en el carril que abandona. Por debajo de `enragedBelow` entra en su fase 2: salta
 * cada 10 % en vez de cada 20 %, avisa menos y deja dos copias en vez de una. Si cruza el borde izquierdo, se pierde
 * la partida. Al derrotarlo se desconectan sus copias.
 * T-009 (P-07 y P-08): sus copias son de nivel 10 y en la fase 2 cada copia puede ser un acorazado o un escupidor.
 * T-010: su mordisco (`ENEMIES.creeper.biteDamage`) y su golpe llevan la fuerza de todos (`ENEMY_POWER.base`).
 */
export const CREEPER = {
  /** Umbrales de vida que lo hacen saltar: cada 20 % en la fase 1 y cada 10 % en la 2 (que empieza saltando en el 50 %). */
  jumpAt: [0.8, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1],
  /** Fase 2: con esta fraccion de vida o menos. */
  enragedBelow: 0.5,
  /** Aviso antes de despegar: se agacha y marca el carril de destino (J-01). PROVISIONAL. */
  warnMs: { calm: 1000, enraged: 600 },
  /** Lo que tarda en el aire: no le dan las balas ni las minas, y no muerde ni avanza. PROVISIONAL. */
  airMs: 600,
  /** Golpe al aterrizar a lo primero sembrado que tiene delante en su carril nuevo (J-05), sin la fuerza. PROVISIONAL. */
  slamDamage: 150,
  /** Copias que deja en el carril que abandona al despegar (J-03). */
  copies: { calm: 1, enraged: 2 },
  /** De que tipo sale cada copia, con sus pesos: en la fase 1 siempre gusano; en la 2, 50 % gusano y 25 % cada otro. */
  copyKinds: { calm: { worm: 1 }, enraged: { worm: 50, armored: 25, spitter: 25 } },
  /** Nivel de sus copias (no salen al azar como el resto). */
  copyLevel: 10,
  /** Distancia entre copias, hacia atras (a la derecha) desde donde estaba. */
  copyGap: 0.8,
  /** Velocidad de sus copias respecto a la normal, como los gusanos que acelera en las rondas 8 y 9. PROVISIONAL. */
  copyHaste: 1.35,
} as const;
