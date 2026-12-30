/**
 * Numeros de los engranajes y del Taller de Ada (T-073, regla 2): la moneda permanente de los artilugios, cuanto da cada
 * brote y lo que cuesta y da cada paso de las mejoras de la ballesta. Todo PROVISIONAL.
 */

/**
 * Engranajes (T-073, EN-02, decidida por Carmine el 15 dic 2026): se ganan al vencer brotes, desde la primera victoria
 * contra Melissa. Cada brote tiene su tope (`first` mas `perOutbreak` por cada brote anterior: el 1, 10; el 6, 25). La
 * primera victoria lo da entero; repetir, `replayPercent` de el, hacia abajo y nunca menos de `replayMin` (desde el brote 5,
 * lo de `REPLAY_REWARD`, en `match.ts`). Solo al ganar y sin azar. PROVISIONAL.
 */
export const GEARS = {
  /** Tope del brote 1. */
  first: 10,
  /** Lo que sube el tope por cada brote anterior. */
  perOutbreak: 3,
  /** Lo que da repetir un brote ya vencido, del 1 al 4, en % de su tope. Desde el 5, `REPLAY_REWARD`. */
  replayPercent: 20,
  /** Repetir un brote ya vencido nunca da menos. */
  replayMin: 1,
  /** Saldo maximo: con 5 cifras sobra (todo el Taller de hoy cuesta 1040). */
  maxBalance: 99_999,
} as const;

/**
 * Las mejoras de la ballesta en el Taller de Ada (T-073, EN-03 a EN-05, decididas por Carmine el 15 dic 2026): dos,
 * independientes, de 5 pasos cada una. El jugador las ve como niveles, del 1 al 6 (0.31.6), pero no llevan medallita ni el premio de cada 5 niveles.
 * `prices[id][i]` es lo que cuesta el paso `i + 1` de cada una: la cuerda, 295, y el virote, 745 (1040 todo). Los dos ultimos del virote,
 * los que mas dan, cuestan mas que los de la cuerda (0.37.6, Carmine, 26 dic 2026: 200 y 450; antes, 80 y 120). En cada mejora, `steps[i]` es lo que da el paso
 * `i + 1`; sin mejorar vale lo de `CROSSBOW`. Con todo, 725,9 de dano por segundo contra uno y
 * 1451,9 con la fila llena (0.45.2; antes, 816,7 y 1633,3). PROVISIONAL.
 */
export const WORKSHOP = {
  prices: { cord: [15, 30, 50, 80, 120], bolt: [15, 30, 50, 200, 450] },
  /**
   * Lo que cuesta de mas montar una ballesta, en monedas de la partida, con cada mejora en su ultimo paso (0.37.8, Carmine, 26 dic 2026:
   * los virotes dorados y la cuerda roja son mas caros). Se suman: con las dos, 150 mas (`crossbowCost`).
   */
  setUpExtra: { cord: 50, bolt: 100 },
  /**
   * La cuerda: tiempo entre disparos de la ballesta, en ms (sin mejorar, 4500). Cada paso deja el 90, 80, 70, 57,5 y 45 % de la base, lo
   * mismo que antes de subirla (0.45.2, Carmine, 30 dic 2026: era 4000, y de 3600 a 1800).
   */
  cord: [4050, 3600, 3150, 2588, 2025],
  /**
   * El virote: dano al primer enemigo que toca (sin mejorar, 50). Los de detras siguen llevandose un tercio. Cada paso suma un
   * 80 % sobre el anterior y el 5, un 180 % (compuesto, como las disparadoras, y redondeado; T-106, Carmine, 25 dic 2026: antes,
   * un 45 % y un 90 %, hasta 420; y hasta 0.30.22, 15 mas por paso, hasta 125).
   */
  bolt: [90, 162, 292, 525, 1470],
  /**
   * El Tirachinas (T-111; se compran en su hoja de la mesa, T-113: `SLINGSHOT_UPGRADES`). La horquilla: dano de la vaina a su blanco con el nivel base 1
   * (sin mejorar, 150). Con todo, 120 de dano por segundo en el nivel base 1 y 580 en el 6, sin contar la zona.
   */
  fork: [172, 195, 225, 255, 300],
  /**
   * La liana: tiempo entre vainas, en ms (sin mejorar, 4000). Cada paso quita a la base el mismo porcentaje que antes de subirla, hasta un
   * 37,5 % (0.45.2, Carmine, 30 dic 2026: era 3200, y de 2900 a 2000).
   */
  vine: [3625, 3375, 3125, 2875, 2500],
} as const;

/**
 * Lo que cuesta cada paso de las dos mejoras del Tirachinas (T-113, TI-07, decidida por Carmine el 26 dic 2026; el doble desde el 27 dic 2026) y en que se paga: la
 * horquilla, que es de Ada, con engranajes (1700 toda), y la liana, que es de Patty, con semillas (90.000 toda). Lo que da cada paso esta en
 * `WORKSHOP.fork` y `WORKSHOP.vine`. PROVISIONAL.
 */
export const SLINGSHOT_UPGRADES = {
  fork: { currency: 'gears', prices: [120, 200, 300, 440, 640] },
  vine: { currency: 'seeds', prices: [6000, 10_000, 16_000, 24_000, 34_000] },
} as const;
