/**
 * Aspecto y ritmo del tablero (`LOOK`), atajos de desarrollo (`DEBUG`) y prueba de rendimiento (`STRESS`).
 *
 * Aspecto y ritmo del tablero (T-059, antes en `BoardScene.ts`): colores, tamanos, textos y tiempos de lo que pinta la
 * escena (`LOOK`), los atajos de desarrollo (`DEBUG`) y la prueba de rendimiento
 * de la tecla H (`STRESS`).
 *
 * Solo aspecto y ritmo de las animaciones: los numeros de juego viven en `balance.ts` (regla 2).
 */
import type { EnemyKind } from '../../core/combat';

export const LOOK = {
  highlightOk: 0xfff7d6,
  highlightBlocked: 0xff5a5f,
  /** Casilla de una disparadora que se puede infundir, del color del elemento. */
  highlightInfuse: { fire: 0xffa04d, ice: 0x6cc4ff, shield: 0xf0c27a },
  coinSize: 0.42,
  /** Altura a la que flota la moneda sobre el suelo, en anchos de casilla. */
  coinHover: 0.36,
  /** A partir de esta fraccion de su vida, la moneda soltada parpadea. */
  coinBlinkFrom: 0.7,
  /** Hacia donde vuelan las monedas cobradas: el saldo del HUD, medido desde la esquina superior derecha de la vista. */
  coinTargetFromCorner: { x: 150, y: 40 },
  /** Donde sale el aviso de vida perdida: en el camino, a la izquierda del cesped (casillas). */
  lifeLostX: -0.45,
  lifeLostText: { color: '#ff8fa3', stroke: '#5a0d1a' },
  /** Tiempo entre perder la ultima vida y la pantalla de derrota: deja ver como se cuela el gusano. */
  defeatDelayMs: 1100,
  /** Texto que salta sobre la planta al fusionar (y al recolocarla, T-021). */
  fusedText: { color: '#efffdf', stroke: '#24561c' },
  /** Lo que cura recolocar con nivel (T-022): verde hoja, poco despues de "¡Recolocada!". */
  healText: { color: '#b8ff8a', stroke: '#1d4a14' },
  healTextDelayMs: 260,
  /**
   * Poderes (T-021): casilla a la que apunta la granada y su alcance (rojo granada), las del muro de hielo (azul helado) y la
   * disparadora que se puede recolocar (dorada, como la seleccionada). El muro fantasma, mas transparente que la planta.
   */
  /** Los ingenios de Ada (T-081): el laton de la rueda, la chapa de los abrojos y el fuego de la traca (T-120). */
  powerColors: { grenade: 0xff6a5a, iceWall: 0x9fe0ff, relocate: 0xffe36b, gearWheel: 0xffc23a, caltrops: 0xdfe6ee, firecracker: 0xffc247, fullThrottle: 0xffc93d },
  iceGhostAlpha: 0.45,
  /** La traca fantasma del apuntado (T-120): es menuda y va entre plantas, asi que se transparenta menos. */
  firecrackerGhostAlpha: 0.75,
  /** La explosion de la granada sacude la camara algo mas que la mina. */
  grenadeShake: { ms: 240, intensity: 0.0055 },
  /** Casilla de la disparadora seleccionada para subirla de nivel (T-003): dorada, late despacio. */
  pickedColor: 0xffe36b,
  /** Donde se apoya el panel de nivel: sobre la cabeza y bajo los pies de la planta, en anchos de casilla. */
  panelAbove: 1.08,
  panelBelow: 0.14,
  /** Si no cabe ni encima ni debajo, a un lado de la planta: a la altura del cuerpo, en anchos de casilla. */
  panelSide: { x: 0.5, y: 0.5 },
  /** Al arrancar (T-046): la moneda sale cuando la planta ya asoma fuera de la tierra. */
  uprootCoinDelayMs: 160,
  /** Empieza el ataque de una ronda (T-007): aviso junto a los agujeros, en los colores de la corrupcion. */
  attackText: { color: '#b8ffd4', stroke: '#2b2034', fontSize: 44 },
  /** Ronda superada (T-007): texto en el centro del cesped. */
  clearedText: { color: '#fff6c0', stroke: '#24561c', fontSize: 48 },
  /**
   * Semillas que suma la ronda superada (T-020): debajo del texto de la ronda y algo despues, en el verde de las semillas
   * (el de la moneda es dorado).
   */
  seedsText: { color: '#b9f27c', stroke: '#2f4a12', fontSize: 34 },
  seedsBelow: 58,
  seedsDelayMs: 260,
  /** El premio de estreno de la ronda 1 del brote 1 (T-047): otra linea debajo, algo despues y con destellos. */
  bonusBelow: 116,
  bonusDelayMs: 620,
  bonusSparkles: 10,
  /** En la misma linea, el premio por rapidez de Michelangelo (T-061), en el dorado de la moneda. */
  speedBonusText: { color: '#ffe27a', stroke: '#6a3a00', fontSize: 34 },
  /** Partida ganada (T-007): tiempo de celebracion antes de que React muestre la victoria. */
  victoryDelayMs: 1600,
  /** Creeper (T-008): se escapa (en el camino) o lo derrotan (en el centro del cesped). */
  bossEscapedText: { color: '#ffd6df', stroke: '#5a0d1a', fontSize: 40 },
  /** Elk Cloner anuncia el poema entero (T-026): en dorado, en el centro del cesped. */
  poemText: { color: '#fff3b0', stroke: '#6a3a00', fontSize: 46 },
  /** La sobrecarga (T-042) se enciende: un rotulo rojo en el centro del cesped y un temblor corto. */
  overloadText: { color: '#ffd0d6', stroke: '#7a0d22', fontSize: 44 },
  overloadShake: { ms: 220, intensity: 0.004 },
  /** Copia que deja el Creeper al saltar: destello verde de "copiarse" sobre ella. */
  copyGlow: 0x39ff88,
  /** Doble clic (o doble toque) para abrir una ficha (T-010): tiempo maximo entre los dos y lo que se puede mover el puntero. */
  doubleTap: { ms: 450, distance: 30 },
  /**
   * Lo que ilumina un tour de ayuda (T-013), en anchos de casilla: una casilla (algo mayor que ella), el cuerpo de una
   * disparadora (centro sobre los pies y radios) y el de una mina. El borde por donde se cuelan los gusanos va del camino
   * (`fromX`) al borde del cesped.
   */
  tourSpot: {
    cell: 1.12,
    plant: { up: 0.42, rx: 0.58, ry: 0.66 },
    mine: { up: 0.22, rx: 0.5, ry: 0.44 },
    wall: { up: 0.42, rx: 0.62, ry: 0.62 },
    exitFromX: -0.85,
    /** Las tres casillas del muro de hielo (T-021): una elipse alta que las cubre. */
    iceWall: { rx: 0.62, ry: 1.62 },
  },
} as const;

/** Atajos de desarrollo para probar las rondas. */
export const DEBUG = {
  /** Lo que da la tecla M. */
  coins: 500,
  /** Lo que sueltan las teclas J (un juglar) y K (un copion de cada tipo, por turnos) para probar las tropas de T-025. */
  minstrel: 'minstrel',
  copycats: ['copycat', 'copycatArmored', 'copycatSpitter'],
  /** Lo que sueltan las teclas L (un Lurker de cada tipo, por turnos) y S (un Skipper) para probar las de T-038. */
  lurkers: ['lurker', 'lurkerSpitter', 'lurkerArmored'],
  skipper: 'skipper',
  /** Lo que suelta la tecla D: una Dropper (T-117), que aun no sale en ningun brote. */
  dropper: 'dropper',
} as const satisfies { coins: number; minstrel: EnemyKind; copycats: readonly EnemyKind[]; lurkers: readonly EnemyKind[]; skipper: EnemyKind; dropper: EnemyKind };

/** Prueba de rendimiento en desarrollo (tecla H): el presupuesto de T-002, 20 plantas y 60 enemigos. */
export const STRESS = {
  plantColumns: 4,
  enemies: 60,
  /** Los gusanos salen repartidos por la derecha del cesped y tardan unos segundos en llegar a las plantas. */
  fromX: 6,
  gap: 0.3,
  /** Mucha vida para que sigan en pantalla mientras se miden los fps. */
  hpFactor: 20,
} as const;
