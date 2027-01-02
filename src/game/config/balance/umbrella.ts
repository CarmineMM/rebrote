/**
 * Numeros del paraguas de Ada (T-119, regla 2): lo que cuesta, lo que aguanta en cada nivel, lo que le quita cada cosa que le cae encima y
 * lo que cuesta subirlo en su Taller. Todo PROVISIONAL.
 */

/**
 * El paraguas (T-119; PG-02 a PG-09, Carmine, 30 dic 2026). Tiene vida, y cada cosa que para le quita la suya. La carga de Dropper le quita lo
 * mismo que a una planta, asi que crece con su nivel; los jefes, un numero aparte (`weight`), porque le cae encima el cuerpo entero. El nivel,
 * del 1 al `maxLevel`, es permanente: 3000, 4200, 5880, 8232 y, con el premio del 5 (regla 14), 16.464. A eso se suma "Artilugios mas resistentes" (T-128).
 */
export const UMBRELLA = {
  /** Lo que cuesta cubrir, en todos los niveles. No se recupera al arrancar lo de debajo. */
  cost: 75,
  /** Vida en el nivel 1. */
  hp: 3000,
  /** Lo que crece la vida en cada nivel, sobre el anterior, y en el que da premio. */
  hpPerLevel: 0.4,
  hpPerMilestone: 1,
  maxLevel: 5,
  /**
   * Lo que le quita cada jefe al caerle encima, tal cual: la fuerza de todos no le suma. Michelangelo y Melissa lo rompen a la segunda en los niveles 1 a 3, y a
   * la tercera en el 4 (sin lo investigado; mas de 3000 lo romperia a la primera en el 1); la gota de Chernobyl, siempre a la primera: es lo que mas dano hace.
   * Slammer y cada copia suya, lo mismo (T-123; PG-08 y PG-08b): seis picados en el nivel 1.
   */
  weight: { creeper: 3500, michelangelo: 2950, melissa: 2950, chernobylSpit: 20_000, slammer: 500 },
  /** Varillas que tiene. Se rompe una por cada parte igual de vida perdida: asi se cuenta lo que le queda sin numeros. */
  ribs: 5,
  /** Subirlo al nivel 2, 3, 4 y 5, en engranajes: 1060 todo. */
  levelPrices: [120, 200, 300, 440],
} as const;
