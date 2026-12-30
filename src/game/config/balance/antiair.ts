/**
 * Numeros de la antiaerea (T-118, regla 2): el pepinillo del diablo de Patty, la planta que solo alcanza a lo que vuela, y lo que cuesta
 * subirla de nivel en su Laboratorio. Todo PROVISIONAL.
 */

/**
 * La antiaerea (T-118; AE-01 a AE-05, Carmine, 23 y 30 dic 2026). Lanza un chorro de semillas a lo que vuela en su carril y en los dos de al lado; a
 * lo que va por el suelo, nada. Tiene su propio nivel, del 1 al `maxLevel`, que se paga con semillas en el Laboratorio de Patty y vale para
 * siempre: ni el nivel base ni la partida lo cambian (AE-03). Solo sube el dano, en compuesto, con premio en el 5 y el 10 (regla 14): 1905, 3950
 * en el 5 y 20.478 en el 10. El del nivel 1 es el que tenia la del nivel base 10 con que se simulo el brote 12: tumba en 3 tiros una Dropper de nivel 10.
 */
export const ANTIAIR = {
  /** Lo que cuesta sembrarla. Arrancarla devuelve la mitad (`UPROOT.refund`): 75. */
  cost: 150,
  /** Vida, en todos los niveles. Con las investigaciones de vida, mas (`sownHp.ts`). */
  hp: 300,
  /** Dano de cada chorro en el nivel 1. */
  damage: 1905,
  /** Lo que crece el dano en cada nivel, sobre el anterior, y en los que dan premio (el 5 y el 10). */
  damagePerLevel: 0.2,
  damagePerMilestone: [0.5, 1],
  /** Tiempo entre chorros, en todos los niveles. */
  fireIntervalMs: 1200,
  /** Lo que tarda el chorro en llegar. Sigue a su blanco: si otra lo tumba antes, se pierde. */
  flightMs: 380,
  /** Carriles que cubre a cada lado del suyo. */
  reach: 1,
  maxLevel: 10,
  /** Subirla al nivel N cuesta `perLevel` x N semillas, y al 5 y al 10, `milestoneFactor` veces eso: 69.000 del 1 al 10. */
  price: { perLevel: 1000, milestoneFactor: 2 },
} as const;
