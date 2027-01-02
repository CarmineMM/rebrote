/**
 * Numeros de los jefes (T-059, regla 2): Blaster, Sasser, Nimda, Code Red, Chernobyl, Brain, Michelangelo, Melissa, Morris, Elk Cloner y Creeper.
 *
 * La vida y el ataque de cada jefe como enemigo estan en `ENEMIES` (`enemies.ts`).
 */

/**
 * Lo propio de Slammer, el Relampago (T-123; SM-08, SM-12 y SM-13, Carmine, 28 dic 2026 y 1 ene 2027), jefe del brote 12: el picado
 * (`src/game/core/diveFight.ts`). Las pausas salen del original, que se duplicaba cada 8,5 segundos.
 * - Cada `everyMs` cae sobre una casilla, contando desde que se levanta; su sombra sale `warnMs` antes. Con `enragedBelow` de la vida o menos, antes.
 * - Si rebota en un paraguas, `downMs.bounced` en el suelo; si aplasta o falla, `downMs.crushed`. Lo que le quita al paraguas, en `UMBRELLA.weight`.
 * - Cada cosa que aplasta deja una copia (`ENEMIES.slammerCopy`), hasta `copies.max`; quitan `copies.damage` de la vida llena de lo que golpean.
 * - El dia de la derrota obligada (T-124, DO-06, Carmine, 2 ene 2027) cae cada `everyMs.ambush`, sube al momento y no deja copias.
 * - En el aire la dionea solo le hace `aloftDamage` de su dano (SM-16, Carmine, 2 ene 2027): si no, dos lo vencian solas y daba igual tumbarlo.
 * PROVISIONAL: se ajusta con `npm run sim`.
 */
export const SLAMMER = {
  everyMs: { calm: 8_500, enraged: 6_500, ambush: 3_000 },
  warnMs: 700,
  downMs: { bounced: 5_000, crushed: 1_000 },
  enragedBelow: 1 / 3,
  copies: { max: 4, damage: 0.5 },
  /** Solo a el: a sus copias les da entera. */
  aloftDamage: 1 / 3,
  /** Sus vueltas: un ocho tumbado con centro en `x`, que llega `xReach` casillas a cada lado y `laneReach` carriles arriba y abajo. `spreadMs` separa a las copias. */
  orbit: { periodMs: 6_000, x: 4.75, xReach: 3.5, laneReach: 2, spreadMs: 1_370 },
  /** Lo que tarda en volver a sus vueltas, y lo que dura y sube el bote al rebotar. Solo es como se ve: las reglas ya lo dan por arriba o por abajo. */
  riseMs: 900,
  bounceMs: 450,
  bounceHeight: 0.35,
  /** Donde se queda si rebota con el carril lleno: pisando el cesped y por delante de la ultima casilla. Lo vigila un test. */
  edgeX: 8.9,
  /** En la ronda en que se prepara solo se le ve cruzar el cielo (SM-13): cuando, lo que tarda y por que carriles. */
  passes: { atMs: [9_000, 27_000, 47_000], crossMs: 1_300, lanes: [1, 3, 2] },
} as const;

/**
 * Lo propio de Blaster, el Francotirador (T-110; BL-05 a BL-11 cerradas por Carmine el 26 dic 2026), jefe del brote 11: su turno en las
 * azoteas (`src/game/core/roofFight.ts`). El original disparaba peticiones, todos los equipos a la vez, contra el sitio del arreglo.
 * - Escondido `hiddenMs`, apunta `aimMs` y, tras disparar, sigue a la vista `spentMs`. Solo se le puede dar asomado: 5 de cada 8 s.
 * - Lo que acierta duerme `napMs`, o `finalNapMs` en su combate (`nap.ts`), y por ese carril entra una escuadra (`squad`).
 * - Mientras vive, un refuerzo cada `troopEveryMs`, por turnos entre los carriles, con los niveles de su ronda (3 y 4).
 * - Con `enragedBelow` de su vida o menos apunta a dos piezas de dos carriles.
 * PROVISIONAL: se ajusta con `npm run sim` y jugando, con el nivel base 7 como referencia (BL-11).
 */
export const BLASTER = {
  /** Donde esta, para las reglas: en la ultima casilla del carril, un pelo por delante de lo que se siembre en ella, que asi le dispara. */
  x: 8.75,
  hiddenMs: 3_000,
  aimMs: 4_000,
  spentMs: 1_000,
  /** Lo que se adelanta el brillo del catalejo a que se asome. Ahi elige blanco. */
  glintMs: 500,
  /** FINAL (Carmine, 27 dic 2026): 20 s. No se retoca al ajustar lo demas, que sigue PROVISIONAL. */
  napMs: 20_000,
  /** En su combate, la ronda final, duerme mas (Carmine, 27 dic 2026). */
  finalNapMs: 30_000,
  enragedBelow: 1 / 3,
  /** BL-08: lo que entra por el carril de cada pieza que duerme. */
  squad: ['lid', 'capper', 'capper'],
  /**
   * BL-11 pedia uno cada 3 s; con la escuadra de BL-08, el bot de nivel base 6 ganaba 15 de 60. Uno por turno suyo (8 s) lo deja en 4 de 10
   * y, con el 7, en todas. Cuanto mas aprietan, mas pesa parar sus disparos: sin ningun Lid entre ellos casi daba igual.
   */
  troopEveryMs: 8_000,
  troopLanes: [2, 0, 3, 1, 4],
  /** Que refuerzo toca. Cuantos son no puede ser multiplo de los carriles, o a cada carril le tocaria siempre el mismo. */
  troops: ['capper', 'sprayer', 'capper', 'lid'],
  /** Antes de su pelea, sin apuntar: lo que se queda en cada azotea, en que orden y con cuanto tiempo se va a la de su disparo. */
  stroll: { stayMs: 6_000, lanes: [1, 3, 0, 4, 2], leaveMs: 1_200 },
} as const;

/**
 * Lo propio de Sasser, el Reinicio (T-101; SS-07 a SS-09 cerradas por Carmine el 23 dic 2026), jefe del brote 10: cada cuanto cuenta y lo
 * que cuesta cancelarle la cuenta (`src/game/core/rebootFight.ts`). La cuenta es la de las rondas 5 a 7 (`REBOOT`).
 * - Anda `pauseMs` y se para a contar. Con `enragedBelow` de su vida o menos, la pausa es mas corta, desde la siguiente.
 * - Se le cancela quitandole `cancel.hp` de vida mientras cuenta, y `cancel.moreHp` mas por cada una que ya se le cancelo. Es vida
 *   de verdad, sin la fuerza de todos: lo que se le ve bajar.
 * - Cancelado, se queda aturdido `cancel.stunMs`: ni anda, ni muerde, ni corre la pausa.
 * PROVISIONAL: se ajusta con `npm run sim` y jugando.
 */
export const SASSER = {
  pauseMs: { calm: 18_000, enraged: 12_000 },
  enragedBelow: 1 / 3,
  cancel: { hp: 3_000, moreHp: 1_000, stunMs: 4_000 },
} as const;

/**
 * Lo propio de Nimda, el de las Mil Puertas (T-094; NI-07 a NI-09 cerradas por Carmine el 23 dic 2026), jefe del brote 9: su pelea en las
 * cinco puertas (`src/game/core/doorFight.ts`). El original entraba por cinco vias a la vez.
 * - Se asoma por una puerta `peekMs` y se va a otra, con `awayMs` entre medias, fuera de alcance.
 * - Cada `doorHp` que pierde, su puerta se cierra para siempre y las que quedan se abren mas cerca (`columns`). Lo que le queda tras
 *   cerrarlas todas (9 600 de 44 000) lo pelea a pie.
 * - Las demas puertas abiertas sueltan una tropa cada `troopEveryMs`, con los niveles de su ronda (del 5 al 8).
 * PROVISIONAL: se ajusta con `npm run sim`.
 */
export const NIMDA = {
  /** NI-08: lo que hay que quitarle para cerrar cada puerta, sin la fuerza de todos (con ella, 7 568). 0.35.1: un 20 % menos, como su vida. */
  doorHp: 6_880,
  /** NI-08: lo que aguanta asomado y lo que tarda en salir por otra. */
  peekMs: 9_000,
  awayMs: 1_500,
  /** Lo que se adelantan el temblor y sus ojos a que se asome. */
  warnMs: 500,
  /** Lo que se le ve, como poco, en una puerta que ya tenia perdida al llegar: un golpe enorme cierra dos, una tras otra. */
  slamMs: 400,
  /** NI-09: la columna de las puertas (desde 0) segun las que lleva cerradas: de la 7 a la 4, contando desde el jardin. */
  columns: [6, 5, 4, 3, 3],
  /**
   * NI-08: cada puerta abierta en la que no esta suelta una tropa cada tanto. Van por turnos, repartidas en ese tiempo. T-107 (Carmine,
   * 25 dic 2026): un 10 % menos de tropas; antes, cada 2,8 s.
   */
  troopEveryMs: 3_110,
  troopLanes: [2, 0, 3, 1, 4],
  /**
   * Que suelta cada turno, la perilla fina del combate: con un acorazado de cada cuatro, los bots de nivel base 6 ganaban 4 de 10 (algo mas de la mitad desde 0.35.1, con menos vida); sin
   * ninguno, casi todas. Cuantas son no puede ser multiplo de los carriles, o a cada carril le tocaria siempre la misma. PROVISIONAL.
   */
  troops: ['copycat', 'spitter', 'copycat', 'armored'],
  /** Donde se asoma en la ronda 7, sin pelear: cuando y por el carril de que puerta, y lo que se le ve. */
  omen: {
    peekMs: 2_600,
    shows: [
      { atMs: 9_000, lane: 3 },
      { atMs: 13_500, lane: 1 },
      { atMs: 35_000, lane: 2 },
      { atMs: 39_500, lane: 4 },
    ],
  },
} as const;

/**
 * Lo propio de Code Red, la Marea Roja (T-089; CE-03 a CE-06 cerradas por Carmine el 22 y el 23 dic 2026), jefe del brote 8: su
 * marea (`src/game/core/tide.ts`), que empieza alta en cuanto sale.
 * - Pleamar (`highMs`): anda, muerde lo que lo para y saca una oleada por los cinco carriles cada `waveEveryMs`, de tropas de nivel
 *   `level`. Las oleadas van por turnos: la que toca en `waves`, y vuelta a empezar.
 * - Bajamar (`lowMs`): duerme. Ni anda, ni muerde, ni saca nada; nadie es inmune y nadie va acelerado por la ronda. La sobrecarga
 *   sigue su regla.
 * - Enfurecido (CE-06), con `enragedBelow` de su vida o menos: lo que dura la siguiente pleamar y la siguiente bajamar cambia, y sus
 *   oleadas salen mas seguidas. No vuelve atras.
 * - Un aviso (`warnMs`) antes de cada cambio.
 * PROVISIONAL: se ajusta con `npm run sim`, y solo las oleadas (Carmine, 23 dic 2026).
 */
export const CODE_RED = {
  /** Lo que dura cada pleamar y cada bajamar (CE-04 y CE-06). */
  highMs: { calm: 16_000, enraged: 20_000 },
  lowMs: { calm: 6_000, enraged: 5_000 },
  /**
   * Las oleadas, la perilla fina del combate: cada cuanto y de que. En calma, las de CE-04: una de cada tres, de acorazados.
   * Enfurecido, mas duras que en CE-06 (una de cada tres cada 2,5 s, con las que un bot de nivel base 5 ganaba siempre): asi gana 6
   * de 10. Es muy sensible: 5 centesimas de segundo mueven un 15 % las partidas ganadas. PROVISIONAL.
   */
  waveEveryMs: { calm: 3_500, enraged: 2_250 },
  waves: { calm: ['worm', 'worm', 'armored'], enraged: ['armored', 'armored', 'armored', 'worm'] },
  /** Nivel de sus tropas (Carmine, 22 dic 2026). */
  level: 5,
  /** CE-06: con esta fraccion de su vida o menos, se enfurece. */
  enragedBelow: 0.5,
  /** Lo que se adelanta el aviso a cada cambio. */
  warnMs: 1_000,
} as const;

/**
 * Lo propio de Chernobyl, el Fundidor (T-080; CH-01 y CH-03 a CH-09 cerradas por Carmine el 16 dic 2026 con la
 * recomendacion), jefe del brote 7. Entra en la ultima ronda detras de su guardia de Bricks y camina por un camino que serpentea.
 * - Su camino (CH-04): cada `turnEvery` columnas pasa en diagonal al carril de al lado, arriba o abajo al azar (en el borde,
 *   hacia dentro). La casilla siguiente de la fila brilla al rojo desde que se decide, y mas fuerte los ultimos `glowStrongMs`.
 * - Funde (CH-09): la fila (su guardia y el) se para cuando el primero toca algo sembrado, y el lo funde a `meltDps`. Una mina
 *   no la funde: estalla como con cualquier enemigo. La casilla en la que entra queda fundida hasta el final (CH-07).
 * - Su guardia (CH-05): `guard.size` Bricks de nivel `guard.level` delante de el, en su camino. Si le falta alguno, forja otro
 *   a los `guard.forgeMs`.
 * - Enfurecido (CH-06): con `enragedBelow` de su vida o menos, cambia de carril en cada columna y forja antes, y escupe metal
 *   fundido (T-085, CH-11): `spit`.
 * - Al rojo vivo (T-085, CH-10): con `rush.below` de su vida o menos, anda `rush.pace` veces mas deprisa.
 * PROVISIONAL: se ajusta con `npm run sim` (docs/specs/11-brote-7-chernobyl.md).
 */
export const CHERNOBYL = {
  /** Lo que funde por segundo (CH-03): 220 con la fuerza de todos. Una disparadora dura un par de segundos; un muro, unos 5. */
  meltDps: 200,
  /** Columnas que anda por un carril antes de pasar al de al lado (CH-04); enfurecido, en cada una (CH-06). */
  turnEvery: { calm: 2, enraged: 1 },
  /** CH-06: con la mitad de su vida o menos, se enfurece. */
  enragedBelow: 0.5,
  /**
   * Su guardia (CH-05): cuantos Bricks, de que nivel, y lo que tarda en forjar uno cuando le falta alguno (CH-06, enfurecido).
   * T-085 (Carmine, 16 dic 2026): forja antes, 12 s en calma y 8 enfurecido (eran 20 y 12).
   */
  guard: { size: 2, level: 4, forgeMs: { calm: 12_000, enraged: 8_000 } },
  /** Al rojo vivo (T-085, CH-10, Carmine): con esta fraccion de vida o menos, anda `pace` veces mas deprisa. No vuelve atras. */
  rush: { below: 0.3, pace: 1.5 },
  /**
   * Escupe metal fundido (T-085, CH-11, Carmine), solo enfurecido: el primero `firstMs` despues de enfurecerse y luego cada
   * `everyMs` desde el anterior, a una casilla de su camino a `ahead` columnas por delante de la del primero de la fila (una de
   * las dos al azar; mejor donde haya algo sembrado). La gota cae, brilla `warnMs` y funde la casilla como si el entrara: lo que
   * haya se pierde. Sus relojes van frenados si el hielo lo frena.
   */
  spit: { firstMs: 2_000, everyMs: 9_000, warnMs: 3_000, ahead: [2, 3] },
  /** CH-04: la casilla que brilla lo hace mas fuerte en estos ultimos milisegundos antes de que llegue la fila. */
  glowStrongMs: 4_000,
} as const;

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
  /**
   * La ayuda de Boxer (Carmine, 17 dic 2026, `core/boxerHelp.ts`): la primera vez que Brain se para a morder en una partida,
   * Boxer asoma y regala estas monedas. El momento lo dice su brote (`OUTBREAKS`).
   */
  boxerHelp: { coins: 300 },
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
  /** MI-06: avanza una columna hacia la salida en cada cambio de ronda (Melissa, cada dos). */
  advanceEvery: 1,
  /** MI-07: salta al carril de arriba o al de abajo (`'adjacent'`); Melissa, a cualquier otro (`'other'`). */
  lanes: 'adjacent',
  /** MI-08: cae donde le toca y aplasta lo que haya. Melissa busca antes una casilla libre (ML-04). */
  prefersFree: false,
  sleep: {
    /** MI-03: vida de la estatua al aparecer, sin la fuerza de todos (4400 con ella). */
    hp: 4000,
    /** MI-03: al vaciarse vuelve llena con esto mas por cada disparadora sembrada en ese momento (sobre la que tenia). */
    growthPerPlant: 0.08,
    /** MI-03: crece sobre la vida entera que tenia (`'current'`, en compuesto), sin tope. Melissa, sobre la de partida (ML-16). */
    growth: 'current',
    maxGrowth: null,
    /** MI-03: moneda que suelta al vaciarse si no la tumba (en la ronda final), como un acorazado al caer. PROVISIONAL. */
    reward: 25,
    /** T-061 (MT-01): al tumbarla se paga lo que faltaba por salir en la ronda con este tanto por ciento mas. */
    toppleBonusPercent: 30,
  },
  /** MI-10: despierto, lo que avanza respecto a su paso mientras muerde algo (como Morris, `MORRIS.chewPace`). */
  chewPace: 0.5,
} as const;

/**
 * Lo propio de Melissa, la Mensajera (T-065; ML-01 a ML-16 cerradas por Carmine el 13 dic 2026), jefa del brote 6. La de verdad
 * llegaba en un correo y se reenviaba sola a cincuenta contactos. Espera en el tablero como la estatua de Michelangelo (las
 * mismas reglas, `sleepers.ts`), pero tras un escudo, y con lo suyo:
 * - Aparece al empezar el ataque de la ronda 1 en `startColumn` (ML-02) y, en cada cambio de ronda, vuela a cualquier otro
 *   carril, al azar, y una columna mas cerca de la salida en las rondas pares (ML-03: `advanceEvery`). Se posa en una casilla
 *   libre de la columna; si no hay ninguna, aplasta lo de la elegida (ML-04).
 * - El escudo (ML-05 y ML-16): al vaciarse vuelve lleno con `sleep.growthPerPlant` mas por cada pieza que dispara, pero sobre
 *   su vida de partida (no sobre la que tenia) y nunca mas de `sleep.maxGrowth` veces ella. Antes de la ronda final, vaciarlo
 *   en el ataque la tumba, con la regla de T-061 (`statueTopple.ts`).
 * - El envio masivo (ML-08): al empezar cada ataque, ya posada, toca la corneta `send.hornMs` desde `send.hornAtMs` y, al
 *   acabar, sale una tropa por cada carril, a `send.haste` de su paso. En el guion es un grupo mas (`melissaRounds.ts`).
 * - La pelea a saltos (ML-10): tras su escolta suelta el escudo y, cada `fight.everyMs` en tierra, vuela una columna hacia la
 *   salida, a otro carril y a una casilla libre, con su sombra marcada `fight.warnMs` antes. Si salta desde la columna de la
 *   salida, se pierde la partida.
 * PROVISIONAL: se ajusta con `npm run sim` (docs/specs/09-brote-6-melissa.md).
 */
export const MELISSA = {
  /** ML-02: la columna mas alejada de la salida (la 9 contando desde ella), como Michelangelo. */
  startColumn: 8,
  /** ML-03: una columna mas cerca solo en las rondas pares (2, 4, 6 y 8): empieza la 8 en la columna 5. */
  advanceEvery: 2,
  /** ML-03: a cualquier otro carril, al azar. Nunca repite. */
  lanes: 'other',
  /** ML-04: de las casillas libres de la columna, una al azar; si no hay, aplasta lo de la elegida. */
  prefersFree: true,
  sleep: {
    /** ML-05: vida del escudo al aparecer, sin la fuerza de todos (5500 con ella). PROVISIONAL. */
    hp: 5000,
    /** ML-16: al vaciarse vuelve lleno con esto mas por cada pieza que dispara... */
    growthPerPlant: 0.08,
    /** ...sobre su vida de partida, no sobre la que tenia (Carmine, 13 dic 2026: se recalcula cada vez desde ella)... */
    growth: 'start',
    /** ...y nunca mas de estas veces la de partida (16.500). */
    maxGrowth: 3,
    /** ML-05: lo que suelta al vaciarse si no la tumba (en la ronda final y en la preparacion). PROVISIONAL. */
    reward: 25,
    /** ML-05: al tumbarla se paga lo que faltaba por salir con este tanto por ciento mas, como a Michelangelo (T-061). */
    toppleBonusPercent: 30,
  },
  /**
   * ML-08: el envio masivo. La corneta empieza `hornAtMs` despues de empezar el ataque, cuando ya se poso (su vuelo cabe en ese
   * tiempo), y suena `hornMs`; al acabar salen las tropas, a `haste` de su paso. Con todo, salen a los 2,3 s: antes del
   * primer grupo de cada ronda (4 s).
   */
  send: { hornAtMs: 800, hornMs: 1500, haste: 0.5 },
  /**
   * ML-10: la pelea a saltos. En tierra `everyMs` entre un salto y el siguiente; los ultimos `warnMs` de ellos, su sombra ya
   * marca la casilla a la que vuela (el aviso, a tiempo fijo). Luego vuela `airMs`: en el aire no le dan las balas ni las
   * minas. El hielo alarga lo que descansa antes del aviso, no el aviso ni el vuelo. PROVISIONAL.
   */
  fight: { everyMs: 12_000, warnMs: 2_000, airMs: 900 },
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
   * T-026 (350), 507,5. 0.30.10 (Carmine, 18 dic 2026): 375 para que los bots de referencia ganen unas 4 de 10; 412,5 con la
   * fuerza. PROVISIONAL.
   */
  poemDamage: 375,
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
 * T-009 (P-07 y P-08): sus copias tienen su propio nivel (`copyLevels`) y en la fase 2 cada copia puede ser un acorazado o un escupidor.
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
  /**
   * Pesos del nivel de sus copias: 2 o 3, el tope de las tropas del brote 1 (B6-03). Entre los dos dan la fuerza del nivel 5 de
   * antes de 0.31.5, el que llevaban desde T-082. Su escolta va en el 5.
   */
  copyLevels: { 2: 47, 3: 53 },
  /** Distancia entre copias, hacia atras (a la derecha) desde donde estaba. */
  copyGap: 0.8,
  /** Velocidad de sus copias respecto a la normal, como los gusanos que acelera al prepararse (la ronda 8 hasta T-082). PROVISIONAL. */
  copyHaste: 1.35,
} as const;
