/**
 * Numeros de los enemigos (T-059, regla 2): cada tropa y jefe en `ENEMIES`, el salto y el oculto, la sobrecarga, el tope de
 * enemigos a la vez, los versos, las copias, el nivel de los enemigos y su fuerza.
 */
import { BRAIN } from './bosses';

/** Gusano (T-002): avanza y muerde lo que toca. Lo repite el copion del brote 2 (T-025). */
const WORM = {
  reward: 15,
  hp: 100, // PROVISIONAL
  /** Casillas por segundo. PROVISIONAL. */
  speed: 0.25,
  attack: 'bite',
  biteDamage: 50, // PROVISIONAL
  biteIntervalMs: 1000, // PROVISIONAL
  /** Lo que tarda el primer mordisco desde que toca la planta. PROVISIONAL. */
  firstBiteMs: 450,
  /** Distancia entre el centro del gusano y el de la planta a la que empieza a morderla. */
  reach: 0.6,
  /** Del centro del gusano a su hocico: ahi le dan las balas. */
  halfLength: 0.4,
} as const;

/** Gusano acorazado (T-007, desde la ronda 4): muerde como el gusano, con mucha mas vida y mas lento. */
const ARMORED = {
  reward: 25,
  /** Cuatro veces la del gusano. PROVISIONAL. */
  hp: 400,
  /** Casillas por segundo. PROVISIONAL. */
  speed: 0.16,
  attack: 'bite',
  biteDamage: 50, // PROVISIONAL
  biteIntervalMs: 1000, // PROVISIONAL
  firstBiteMs: 450,
  reach: 0.6,
  halfLength: 0.42,
} as const;

/**
 * Gusano escupidor (T-007, desde la ronda 6): se para a `range` casillas de lo primero sembrado en su carril
 * (planta o mina) y le escupe. Nunca se para antes de pisar el cesped, para que las plantas puedan darle.
 */
const SPITTER = {
  reward: 20,
  hp: 140, // PROVISIONAL
  /** Casillas por segundo. PROVISIONAL. */
  speed: 0.28,
  attack: 'spit',
  /**
   * Distancia de centro a centro a la que se para. Mayor que `MINE.detectRadius`: asi puede reventar una mina
   * sin que llegue a armarse. PROVISIONAL.
   */
  range: 2.6,
  spitDamage: 25, // PROVISIONAL
  spitIntervalMs: 1800, // PROVISIONAL
  /** Lo que tarda el primer escupitajo desde que se para. PROVISIONAL. */
  firstSpitMs: 900,
  /** Velocidad del escupitajo, en casillas por segundo. PROVISIONAL. */
  spitSpeed: 4,
  halfLength: 0.4,
} as const;

/**
 * Salto del Skipper (T-038; LK-05 a LK-07 cerradas por Carmine el 22 nov 2026 con la recomendacion). Avanza a saltos de
 * `length` casillas por encima de plantas y minas, con `restMs` en tierra entre uno y otro; en el ultimo `crouchMs` del
 * descanso se agacha: el aviso de que va a saltar. En el aire (`airMs`) no le dan las balas ni las minas. Un escudo en su
 * camino lo para: cae delante y lo muerde (`hopLanding`, T-024); si el escudo cae, sigue saltando (LK-07). El hielo le
 * alarga el descanso, no el vuelo. Con `restMs` y `airMs` va a unas 1,3 casillas por segundo de media. PROVISIONAL.
 */
export const HOP = {
  /** Los que avanzan a saltos. Brain (T-039) salta con su propio paso (`BRAIN`); estos numeros son los del Skipper. */
  kinds: ['skipper', 'brain'],
  /** Casillas por salto (LK-05). */
  length: 2,
  /** En tierra entre un salto y el siguiente (LK-05). Al salir del agujero tambien descansa esto. */
  restMs: 1000,
  /** Lo que dura cada salto en el aire. */
  airMs: 500,
  /** El final del descanso en que se agacha para saltar (dentro de `restMs`). */
  crouchMs: 350,
} as const;

/**
 * El escudo del Brick (T-079; BK-05, Carmine, 16 dic 2026): una plancha delante que deja pasar `seedShare` del dano del golpe
 * de cada semilla. Lo que deja la semilla (quemar o frenar) le llega entero, y lo demas (el virote, la quemadura, las minas, la
 * granada y el muro de hielo) no mira el escudo. No se rompe ni se quita. PROVISIONAL.
 */
export const BRICK = {
  /** Las tropas que llevan el escudo delante. */
  kinds: ['brick'],
  /** Parte del dano de una semilla que pasa el escudo: la mitad. */
  seedShare: 0.5,
} as const;

/**
 * Ponerse a cubierto (T-079; BK-03 y BK-04, Carmine, 16 dic 2026): la tropa que camina y alcanza a un Brick en su carril (o a
 * la ultima de su fila) se queda detras, a su paso, sin adelantarla. Lo que se arriman: de centro a centro, la mitad de cada
 * una menos `overlap`, para que se lean pegadas. PROVISIONAL.
 */
export const COVER = {
  /** Casillas que se solapan dos tropas seguidas de la fila. */
  overlap: 0.12,
} as const;

/** Vida de los Lurker respecto a su pareja del brote 1 (T-038, LK-09, ajustada con `npm run sim`). PROVISIONAL. */
const LURKER_HP = 0.75;

/**
 * Vida de base de Morris (T-051, Carmine, 28 nov 2026: un 20 % mas que en T-042, 15 000). Aparte porque Michelangelo despierto
 * lleva una parte de ella (T-056, MI-05).
 */
const MORRIS_HP = 18000;

/**
 * Sigilo de las tropas del brote 3 (T-038; LK-02 a LK-04 cerradas por Carmine el 22 nov 2026 con la recomendacion). Llegan
 * ocultas: las disparadoras no les apuntan, pero una bala que ya va por el carril les da (LK-04) y las minas estallan igual.
 * Se descubren a `revealRadius` casillas (de centro a centro) de lo primero sembrado que tienen delante en su carril y,
 * ademas, al recibir dano o ir frenadas o quemadas (LK-03). Vuelven a ocultarse `holdMs` despues de lo ultimo que las
 * descubrio, si siguen lejos. El jugador siempre las ve: oculto se pinta como una silueta que tiembla (LK-02). PROVISIONAL.
 */
export const STEALTH = {
  /**
   * Las que llegan ocultas. Brain (T-039) tambien, con su propia regla (`BRAIN`): a el no lo descubren la cercania ni el
   * dano, y estos numeros no le tocan.
   */
  kinds: ['lurker', 'lurkerSpitter', 'lurkerArmored', 'brain'],
  /** Decidido el 22 nov 2026: a 4 casillas de lo primero sembrado en su carril. */
  revealRadius: 4,
  /** LK-03: "unos segundos". */
  holdMs: 3000,
  /**
   * Lo que vale la vida de una tropa oculta al medir lo dura que es una ronda (`roundThreat`, T-039; el juego no lo usa). Con
   * las disparadoras atras, solo se le dispara desde `revealRadius` casillas de la primera: unas 3,4 de las 8,65 que anda
   * desde el agujero hasta morderla, el 40 %. Asi que su vida vale 1 / 0,4 = 2,5 veces la de una que se ve. Con un muro
   * delante vale menos, pero la ronda 1 se juega sin muros (docs/specs/06-brote-3-brain.md).
   */
  threat: 2.5,
} as const;

/**
 * Enemigos. Posiciones y velocidades en casillas (ADR-0005): la logica no sabe de pixeles.
 * `attack` dice como ataca: `bite` muerde lo que toca; `spit` se para a distancia y escupe (T-007); `verse` se para a
 * distancia y suelta versos, ondas que cruzan el carril por encima de las plantas (T-025, el juglar).
 * `hp` y el dano son la base de nivel 1: cada nivel suma `ENEMY_LEVELS.perLevel` (T-009) y despues los multiplica la
 * fuerza de `ENEMY_POWER` (T-010). `reward` es la moneda que da al caer (T-009, P-03): fija por tipo, sea cual sea su
 * nivel.
 */
export const ENEMIES = {
  worm: WORM,
  armored: ARMORED,
  spitter: SPITTER,
  /**
   * Creeper (T-008), jefe del brote 1, que sale con su escolta en la ronda 6 (T-082; la 10 hasta T-047 y la 9 hasta T-082): muerde como el gusano, con mucha mas vida, y
   * salta de carril al perder vida (`CREEPER`). Mas grande que el gusano: le dan antes y se para mas lejos a morder.
   * No tiene nivel: de `ENEMY_POWER` solo le toca la fuerza de todos (T-010). Al caer se gana la partida: no da moneda.
   */
  creeper: {
    reward: 0,
    /** T-082 (B6-04): el 70 % de los 4000 de antes, para que el brote 1 se gane con facilidad. PROVISIONAL. */
    hp: 2800,
    /** Casillas por segundo. PROVISIONAL. */
    speed: 0.2,
    attack: 'bite',
    /** Lo que mordia en T-009 un gusano de nivel 10 (P-07). Con la fuerza de T-010, 129,25. PROVISIONAL. */
    biteDamage: 117.5,
    biteIntervalMs: 1000, // PROVISIONAL
    firstBiteMs: 500,
    reach: 0.85,
    halfLength: 0.62,
  },
  /**
   * Tropas del brote 2, el de Elk Cloner (T-025, F-01): las del brote 1 con otra cara y los mismos numeros, pero al caer
   * dejan una copia pequena y debil (`CLONE`), una sola vez. Elk Cloner se copiaba a cada disquete que tocaba.
   */
  copycat: WORM,
  copycatArmored: ARMORED,
  copycatSpitter: SPITTER,
  /**
   * Juglar (T-025, F-02 a F-06): se para a `range` casillas de lo primero sembrado en su carril (nunca antes de pisar el
   * cesped), toma aire `warnMs` (se hincha: el aviso, F-04) y suelta un verso cada `verseIntervalMs`. El verso es una onda
   * que recorre el carril hacia la izquierda (`VERSE`) y quita `verseDamage` a todo lo sembrado que cruza, minas incluidas
   * (F-06), hasta el primer escudo, que lo recibe y lo para (F-05, `waveReach`). Sin nada sembrado delante, avanza: no
   * muerde. Ralentizado, tarda mas entre versos.
   */
  minstrel: {
    reward: 25,
    /** T-035: un 40 % mas que en T-025 (150). PROVISIONAL. */
    hp: 210,
    /** Casillas por segundo. PROVISIONAL. */
    speed: 0.25,
    attack: 'verse',
    /** Distancia de centro a centro a la que se para: mas lejos que el escupidor, porque su verso cruza el carril. PROVISIONAL. */
    range: 3.5,
    /**
     * Lo que quita el verso a cada cosa que cruza: poco, porque da a todas (F-06: las minas aguantan varios). T-035: un 40 %
     * mas que en T-025 (15). PROVISIONAL.
     */
    verseDamage: 21,
    verseIntervalMs: 3600, // PROVISIONAL
    /** Lo que tarda el primer verso desde que se para. Mas que `warnMs`: siempre avisa. PROVISIONAL. */
    firstVerseMs: 1800,
    /** Aviso (F-04): lo que dura hinchado, tomando aire, antes de cada verso. PROVISIONAL. */
    warnMs: 900,
    halfLength: 0.4,
  },
  /**
   * Elk Cloner, el Poeta (T-026), jefe del brote 2 y lo grande de su ultima ronda. Avanza despacio todo el rato (L-05) y
   * muerde lo que toca, como Creeper (`attack: 'recite'`). Mientras pisa el cesped recita: cada `verseIntervalMs` suelta un
   * verso por su carril, con su aviso (`warnMs`), como el Minstrel pero mas grande; y tras `ELK_CLONER.poemEvery` versos
   * recita el poema entero por los cinco carriles (L-03). No tiene nivel: de `ENEMY_POWER` solo le toca la fuerza de todos.
   * Si cruza el jardin, se pierde la partida; al caer se gana: no da moneda.
   */
  elkCloner: {
    reward: 0,
    /** T-035: un 10 % mas que en T-026 (9000); 10 890 con la fuerza de todos. PROVISIONAL (docs/specs/05-brote-2-elk-cloner.md). */
    hp: 9900,
    /** Casillas por segundo: T-035, un 50 % mas que en T-026 (0,1), y algo menos que Creeper. No se para (L-05). PROVISIONAL. */
    speed: 0.15,
    attack: 'recite',
    /** Muerde lo que toca, como Creeper. T-035: un 30 % mas que en T-026 (100); 143 con la fuerza de todos. PROVISIONAL. */
    biteDamage: 130,
    biteIntervalMs: 1200, // PROVISIONAL
    firstBiteMs: 600,
    reach: 0.8,
    halfLength: 0.55,
    /**
     * Lo que quita cada verso de su carril: mas que el del Minstrel, porque es el suyo en grande. T-035: 75 en la partida, ya
     * con la fuerza de todos (`ENEMY_POWER.base`, x1,1), que aqui no se puede leer porque va despues. PROVISIONAL.
     */
    verseDamage: 750 / 11,
    verseIntervalMs: 3500, // PROVISIONAL
    /** Lo que tarda el primer verso desde que pisa el cesped. Mas que `warnMs`: siempre avisa. PROVISIONAL. */
    firstVerseMs: 2500,
    /** Aviso de cada verso: se hincha tomando aire, como el Minstrel. PROVISIONAL. */
    warnMs: 1000,
  },
  /**
   * Tropas del brote 3, el de Brain (T-038, LK-09): las del brote 1 con otro aspecto, pero llegan ocultas (`STEALTH`). Brain
   * se escondia de quien lo buscaba. Con su vida, `npm run sim` no pasaba de la ronda 1 (el sigilo les quita a las plantas
   * mas de la mitad del tiempo de disparo): llevan un 25 % menos, como permitia LK-09. Lo demas, igual. PROVISIONAL.
   */
  lurker: { ...WORM, hp: WORM.hp * LURKER_HP },
  lurkerSpitter: { ...SPITTER, hp: SPITTER.hp * LURKER_HP },
  lurkerArmored: { ...ARMORED, hp: ARMORED.hp * LURKER_HP },
  /**
   * Skipper (T-038, LK-05 a LK-08): avanza a saltos por encima de plantas y minas (`HOP`) y solo lo para un escudo, al que
   * muerde. No muerde nada mas: va a la salida y cuesta una vida. Fragil: unos dos tercios de la vida del Lurker (LK-08).
   * No llega oculto. `speed` es su media con salto y descanso, para la ficha y quien cuente lo que tarda en cruzar: no anda.
   */
  skipper: {
    /** LK-08: lo de un escupidor. */
    reward: 20,
    /** LK-08: unos dos tercios de la del Lurker (100); 71,5 con la fuerza de todos. PROVISIONAL. */
    hp: 65,
    /** Casillas por segundo, de media: `HOP.length` cada `HOP.restMs` + `HOP.airMs`. */
    speed: HOP.length / ((HOP.restMs + HOP.airMs) / 1000),
    attack: 'bite',
    /** Al escudo que lo para, como un gusano. PROVISIONAL. */
    biteDamage: 50,
    biteIntervalMs: 1000, // PROVISIONAL
    firstBiteMs: 450,
    reach: 0.6,
    halfLength: 0.36,
  },
  /**
   * Brain, el Cerebro (T-039), jefe del brote 3 y lo grande de su ultima ronda. Avanza oculto y a saltos (`BRAIN`) y solo
   * muerde el escudo que lo para. No tiene nivel: de `ENEMY_POWER` solo le toca la fuerza de todos. Si cruza el jardin, se
   * pierde la partida; al caer se gana: no da moneda. `speed` es su media con salto y descanso (fase 1), para la ficha y
   * quien cuente lo que tarda en cruzar: no anda.
   */
  brain: {
    reward: 0,
    /**
     * Solo se le dispara mientras esta descubierto. 0.15.1 (Carmine, 23 nov 2026): un 50 % mas que en T-039 (4500). 0.30.2
     * (Carmine, 17 dic 2026): un 20 % menos (de 6750), con la ayuda de Boxer (`BRAIN.boxerHelp`). PROVISIONAL
     * (docs/specs/06-brote-3-brain.md).
     */
    hp: 5400,
    /** Casillas por segundo, de media en la fase 1: `BRAIN.hopLength` cada descanso y vuelo. */
    speed: BRAIN.hopLength / ((BRAIN.calm.restMs + BRAIN.airMs) / 1000),
    attack: 'bite',
    /** Al escudo que lo para. PROVISIONAL. */
    biteDamage: 80,
    biteIntervalMs: 1200, // PROVISIONAL
    firstBiteMs: 600,
    /**
     * Grande y con la boca pegada al escudo: su hocico queda por delante del de cualquier tropa que muerda el mismo escudo
     * (`reach` - `halfLength`, 0,15; el acorazado, 0,18), asi que descubierto se lleva el los disparos y no su escolta.
     */
    reach: 0.75,
    halfLength: 0.6,
  },
  /**
   * Morris, el Imparable (T-042), jefe del brote 4 y lo grande de su ultima ronda. Nada lo para (MR-06): muerde lo que toca
   * (muro, disparadora, mina o hielo) y, mientras lo muerde, avanza a `MORRIS.chewPace` de su velocidad. Mientras vive saca
   * gusanos por los cinco carriles (`MORRIS.brood`). No tiene nivel: de `ENEMY_POWER` solo le toca la fuerza de todos. Si
   * cruza el jardin, se pierde la partida; al caer se gana: no da moneda.
   */
  morris: {
    reward: 0,
    /** T-051 (Carmine, 28 nov 2026): un 20 % mas que en T-042 (15 000); 19 800 con la fuerza de todos. PROVISIONAL (docs/specs/07-brote-4-morris.md). */
    hp: MORRIS_HP,
    /** Casillas por segundo: algo menos que Elk Cloner (0,15). Con lo que muerde, a la mitad (MR-06). PROVISIONAL. */
    speed: 0.13,
    attack: 'bite',
    /** PROVISIONAL. */
    biteDamage: 120,
    biteIntervalMs: 1200, // PROVISIONAL
    firstBiteMs: 600,
    reach: 0.85,
    halfLength: 0.7,
  },
  /**
   * Michelangelo, el Paciente (T-056), jefe del brote 5. Duerme en el tablero desde la ronda 1, convertido en estatua
   * (`MICHELANGELO`): lo resiste todo y, en cada cambio de ronda, salta una casilla hacia la salida aplastando lo que hay. Estos
   * numeros son los de despierto, al final de la ultima ronda: camina recto hacia la salida y muerde al paso lo que toca, sin
   * pararse, como Morris (MI-09 y MI-10). No tiene nivel: de `ENEMY_POWER` solo le toca la fuerza de todos. Si cruza el
   * jardin, se pierde la partida; al caer se gana: no da moneda.
   */
  michelangelo: {
    reward: 0,
    /** MI-05 (a): el 60 % de la vida entera de Morris (18 000): 10 800; 11 880 con la fuerza de todos. */
    hp: MORRIS_HP * 0.6,
    /**
     * Casillas por segundo, despierto: despacio, menos de la mitad que Morris (0,13). Solo le alcanzan las disparadoras de las
     * dos casillas de delante de su carril: con 0,1 cruzaba en 38 s y ni dos de 3 canones, de nivel 5, de fuego y de hielo, le
     * ganaban; con 0,06 (y su mordisco), esas dos lo tumban en un minuto, y unas normales no. PROVISIONAL
     * (docs/specs/08-brote-5-michelangelo.md).
     */
    speed: 0.06,
    attack: 'bite',
    /** Al paso (MI-10): 88 con la fuerza de todos. PROVISIONAL. */
    biteDamage: 80,
    biteIntervalMs: 1200, // PROVISIONAL
    firstBiteMs: 600,
    reach: 0.8,
    /** Cabe en su casilla: dormido, su hocico queda dentro de ella. */
    halfLength: 0.45,
  },
  /**
   * Melissa, la Mensajera (T-065), jefa del brote 6. Espera en el tablero tras su escudo desde la ronda 1 (`MELISSA`, con las
   * reglas de la estatua). Estos numeros son los de la pelea, al final de la ultima ronda (ML-10): suelta el escudo y vuela a
   * saltos de casilla en casilla hacia la salida (`MELISSA.fight`), sin andar ni morder. Si salta desde la columna de la salida,
   * se pierde la partida; al caer se gana: no da moneda.
   */
  melissa: {
    reward: 0,
    /** ML-10: 8000; 8800 con la fuerza de todos, unos 60 s para tumbarla entre salto y salto. PROVISIONAL. */
    hp: 8000,
    /** No anda: vuela a saltos (`MELISSA.fight`). */
    speed: 0,
    attack: 'bite',
    /** No muerde: posada, solo espera a su siguiente salto. */
    biteDamage: 0,
    biteIntervalMs: 1200,
    firstBiteMs: 600,
    reach: 0.8,
    /** Cabe en su casilla, como la estatua: su escudo queda dentro de ella. */
    halfLength: 0.45,
  },
  /**
   * Chernobyl, el Fundidor (T-080; CH-01 y CH-03 a CH-09 cerradas por Carmine el 16 dic 2026), jefe del brote 7. Entra en la
   * ultima ronda detras de su guardia de Bricks y camina lentisimo, serpenteando (`CHERNOBYL`): no muerde, funde lo que tiene
   * delante y la casilla en la que entra queda fundida hasta el final de la partida. No tiene nivel: de `ENEMY_POWER` solo le
   * toca la fuerza de todos. Si cruza el jardin, se pierde la partida; al caer se gana: no da moneda. PROVISIONAL
   * (docs/specs/11-brote-7-chernobyl.md).
   */
  chernobyl: {
    reward: 0,
    /** CH-03: 14 000; 15 400 con la fuerza de todos. PROVISIONAL. */
    hp: 14_000,
    /** CH-03: casillas por segundo, el mas lento de todos (Michelangelo despierto va a 0,06): mas de 3 minutos en cruzar. */
    speed: 0.05,
    attack: 'bite',
    /** No muerde: funde lo que tiene delante (`CHERNOBYL.meltDps`). */
    biteDamage: 0,
    biteIntervalMs: 1000,
    firstBiteMs: 600,
    /**
     * Hasta donde le llega el calor, desde su centro, a lo que tiene delante cuando no le queda guardia. Mas de media casilla:
     * asi lo funde antes de entrar en su casilla.
     */
    reach: 0.8,
    halfLength: 0.6,
  },
  /**
   * El Brick (T-079, BK-01 a BK-06), la tropa del brote 7: lentisimo, durisimo y con un escudo delante que para la mitad de
   * las semillas (`BRICK`). Muerde lo sembrado como las demas, despacio. Las tropas que lo alcanzan se ponen a cubierto detras
   * (`COVER`). No se oculta, no salta y no deja copia (BK-06). PROVISIONAL (docs/specs/11-brote-7-chernobyl.md).
   */
  brick: {
    reward: 40,
    /** Dos veces y media la del acorazado: 1830 en el nivel 4 y 2755 en el 6, con la fuerza de todos. Contra las semillas, el doble. */
    hp: 1000,
    /** Casillas por segundo: la mitad que el acorazado, unos 2 minutos en cruzar. */
    speed: 0.08,
    attack: 'bite',
    /** Poco: su peligro es lo que tapa. */
    biteDamage: 20,
    biteIntervalMs: 1000,
    firstBiteMs: 600,
    /** Muerde por debajo de la plancha, que va pegada a lo que tiene delante. */
    reach: 0.66,
    /** Del centro al escudo: ahi le dan las semillas. */
    halfLength: 0.5,
  },
} as const;

/**
 * La sobrecarga (T-042; MR-02 a MR-05 cerradas por Carmine el 23 nov 2026 con la recomendacion): el rasgo del brote 4 (`overload`
 * en `OUTBREAKS`). Una barra sube con los enemigos vivos que pisan el cesped (tambien las copias y los ocultos; el jefe no,
 * MR-05). Al llenarse (`fullAt`) se enciende y todos, menos el jefe, avanzan `haste` veces mas deprisa (MR-03; como el acelerado
 * de las rondas antes del jefe, solo cambia lo que avanzan: muerden y escupen igual). Se apaga al bajar de `offBelow` (MR-04):
 * sin ese margen parpadearia. Se combina con todo lo demas multiplicando: con el acelerado de la ronda y con lo que frena el
 * hielo. Desde la ronda 1 (MR-02): en las primeras casi no se llena. Al acabar la ronda se apaga. PROVISIONAL.
 */
export const OVERLOAD = {
  /** Enemigos vivos en el cesped con los que la barra se llena. PROVISIONAL. */
  fullAt: 24,
  /** MR-04: encendida, se apaga al bajar de esta parte de la barra. */
  offBelow: 0.6,
  /** MR-03: un 25 % mas deprisa. */
  haste: 1.25,
} as const;

/**
 * Tope de enemigos a la vez en el tablero (T-042, MR-10, Carmine, 23 nov 2026): el presupuesto de rendimiento de T-002, en todos
 * los brotes. Lo que el guion (o Morris) saca cuando ya estan todos espera fuera, en orden, y sale en cuanto hay sitio. El jefe
 * sale siempre, y las copias (las de los Copycat y las del Creeper) tambien: nacen de alguien que ya estaba en el tablero.
 */
export const CROWD = {
  max: 60,
} as const;

/**
 * Verso (T-025): la onda del juglar (y, con T-026, la de Elk Cloner). Nace en el centro de quien recita y recorre su
 * carril hacia la izquierda por encima de las plantas: da a todo lo sembrado que cruza, de delante atras, hasta el primer
 * escudo, que lo recibe y lo para (`waveReach`). Lo que hay detras de un escudo no sufre nada. PROVISIONAL.
 */
export const VERSE = {
  /** Casillas por segundo: mas despacio que el escupitajo, para que se vea pasar. */
  speed: 2.5,
} as const;

/**
 * Copias de las tropas del brote 2 (T-025, F-01): al caer un copion deja en su sitio una copia suya, pequena y debil, que
 * ataca igual (muerde o escupe) y ya no deja otra. Hereda lo acelerado y el nivel, salvo en las rondas con tabla propia para
 * las copias (`copyLevels`, brote 2); nada de la quemadura ni del frio.
 * Si se cuela, resta una vida como cualquier otro. Si cae el jefe, no salen copias. PROVISIONAL.
 */
export const CLONE = {
  /** Las tropas que dejan copia al caer. */
  kinds: ['copycat', 'copycatArmored', 'copycatSpitter'],
  /** Parte de la vida y del dano de su tipo y nivel. */
  hp: 0.3,
  damage: 0.5,
  /** Tamano respecto al de su tipo: tambien su cuerpo (le dan algo mas tarde) y su alcance al morder. */
  size: 0.62,
  /** Moneda que da al caer, en vez de la de su tipo. */
  reward: 5,
  /** Una explosion de mina que tumba a muchos copiones solo deja estas copias, las de los primeros que alcanza. */
  maxPerBlast: 2,
} as const;

/**
 * Niveles de los enemigos (T-009; curva de T-035, Carmine, 22 nov 2026). Crecimiento compuesto: cada nivel multiplica la
 * vida y el dano (mordisco, escupitajo o verso) del nivel anterior por 1 + `perLevel`, y cada nivel con premio
 * (`LEVEL_MILESTONES`) por 1 + `perMilestone`; la velocidad y la cadencia no cambian. Encima va la fuerza de todos
 * (`ENEMY_POWER`). Nivel 5, x2,11 sobre la base del tipo (con la fuerza, x2,33); nivel 9, x4,17 (x4,58); nivel 10, x5,29
 * (x5,82). Cada ronda dice con que pesos sale cada nivel (`levels` en las rondas de `OUTBREAKS`); sin tabla, todos de
 * nivel 1. Las copias del Creeper y las escoltas de los jefes tienen nivel fijo.
 * T-035: en los brotes 1 y 2 ninguna tropa al azar pasa del nivel 9; solo los aliados de los jefes llevan el 10. Para
 * los brotes siguientes, el nivel de los enemigos se pregunta a Carmine. PROVISIONAL.
 */
export const ENEMY_LEVELS = {
  /** Lo que crece la vida y el dano en cada nivel, sobre los del anterior (compuesto). */
  perLevel: 0.185,
  /** Lo mismo en cada nivel con premio (`LEVEL_MILESTONES`: 5, 10, 15...), en vez de `perLevel`. */
  perMilestone: 0.27,
  /** Pesos de cada nivel (no hace falta que sumen 100). */
  tables: {
    /** Del 1 al 4, mas probable cuanto mas bajo. */
    early: { 1: 40, 2: 30, 3: 20, 4: 10 },
    /** Del 1 al 7, con el pico en el 4; menos el 1 y aun menos el 7. */
    mid: { 1: 8, 2: 14, 3: 20, 4: 24, 5: 16, 6: 12, 7: 6 },
    /** Del 3 al 9, con el pico en el 7 (T-035: sin el 10, que era el 4 %; su parte, al 8 y al 9). */
    late: { 3: 6, 4: 10, 5: 15, 6: 20, 7: 22, 8: 15, 9: 12 },
    /**
     * Brote 2 desde la ronda 6 (T-026): del 5 al 9, con el pico en el 7 y el 8 (T-035: antes llegaba al 12). Es lo que
     * hace que el final del brote 2 sea mas duro que el del brote 1.
     */
    high: { 5: 12, 6: 18, 7: 25, 8: 25, 9: 20 },
    /** Brote 1 desde la ronda 4 (T-082): del 1 al 5, el tope de sus tropas, con el pico en el 3 y el 4. */
    firstMid: { 1: 8, 2: 16, 3: 28, 4: 28, 5: 20 },
    /** Brote 1, cuando Creeper se prepara (T-082): del 2 al 5, casi siempre 4 o 5. */
    firstLate: { 2: 10, 3: 25, 4: 35, 5: 30 },
    /**
     * Brote 5 (T-056, MI-11, Carmine, 10 dic 2026): ninguna tropa baja del nivel 4 y, de ahi, sube ronda a ronda. Ronda 1, del 4
     * al 6, mas probable cuanto mas bajo; ronda 2, del 4 al 7; ronda 3, del 4 al 8. Las rondas 4 y 5 usan `high` (del 5 al 9),
     * y la escolta, el 10.
     */
    from4to6: { 4: 45, 5: 33, 6: 22 },
    from4to7: { 4: 24, 5: 30, 6: 28, 7: 18 },
    from4to8: { 4: 12, 5: 20, 6: 26, 7: 24, 8: 18 },
    /**
     * Desde el brote 7 (Carmine, 16 dic 2026): ninguna tropa baja del nivel 8, el Brick tampoco, y las de al azar llegan al 10,
     * mas probable cuanto mas bajo (como `from4to6`). PROVISIONAL.
     */
    from8to10: { 8: 45, 9: 33, 10: 22 },
  },
  /**
   * Niveles de las copias de los Copycat en el brote 2 (Carmine, 18 dic 2026): `copyLevels` de sus rondas. Los pesos son los de
   * la tabla de su ronda, recortados a estos niveles; los de la 5 y la 6, los de `high` un nivel mas abajo. PROVISIONAL.
   */
  copyTables: {
    /** Ronda 1 (`early`). */
    from1to2: { 1: 57, 2: 43 },
    /** Rondas 2 y 3 (`mid`), con el pico en el 4. */
    from1to5: { 1: 10, 2: 17, 3: 24, 4: 29, 5: 20 },
    /** Ronda 4 (`late`), mas probable cuanto mas alto. */
    from3to6: { 3: 12, 4: 20, 5: 29, 6: 39 },
    /** Rondas 5 y 6 (`high`), con el pico en el 6 y el 7. */
    from4to8: { 4: 12, 5: 18, 6: 25, 7: 25, 8: 20 },
  },
} as const;

/**
 * Fuerza de los enemigos (T-010, A-07, decidida el 20 nov 2026). Multiplica su vida y su dano (mordisco, escupitajo, verso,
 * el golpe del Creeper al aterrizar y el poema de Elk Cloner), encima de lo que da su nivel (`ENEMY_LEVELS`). Vale para
 * todos los enemigos, tambien los jefes (que no tienen nivel: solo `base`) y los que vengan. La velocidad no cambia.
 * El extra por tramo de nivel de T-010 (+20 % desde el 5 y +40 % desde el 10) lo sustituye desde T-035 el premio de cada
 * 5 niveles (`ENEMY_LEVELS.perMilestone`). PROVISIONAL.
 */
export const ENEMY_POWER = {
  /** Todos los enemigos: un 10 % mas. */
  base: 1.1,
} as const;
