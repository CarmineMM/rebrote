/**
 * Numeros de los artilugios (T-064, regla 2): lo que Ada fabrica sin un solo chip y se monta en una casilla. La ballesta
 * y, desde T-111, el Tirachinas, que hace con Patty.
 */

/**
 * La ballesta (T-064, BA-01 y BA-02, decididas por Carmine el 13 dic 2026; recarga de 4,5 s desde 0.45.2). Contra un enemigo
 * solo vale menos por moneda que una disparadora de nivel 1 (11,1 de dano por segundo por 150, frente a 14,3 por 100); su
 * ventaja es la fila: con cuatro en fila, 22,2, menos que una disparadora de nivel 5. No se infunde, no se fusiona ni sube
 * de nivel (de momento). Todo PROVISIONAL: se ajusta con `npm run sim`.
 */
export const CROSSBOW = {
  /** Lo que cuesta montarla; con el virote o la cuerda al maximo, mas (`WORKSHOP.setUpExtra`). Desmontarla devuelve la mitad (`UPROOT.refund`): 75. */
  cost: 150,
  /** Vida: la de una disparadora de nivel 1. */
  hp: 300,
  /** Dano del virote al primer enemigo que toca. */
  damage: 50,
  /** A cuantos atraviesa despues del primero (BA-01). El siguiente, nada: el virote desaparece. */
  pierce: 3,
  /** Lo que se lleva cada uno de los de detras, en fraccion del dano entero (BA-01): un tercio. */
  pierceShare: 1 / 3,
  /** Tiempo entre disparos (0.45.2, Carmine, 30 dic 2026: antes 4 s; y 2,4 s hasta T-070). */
  fireIntervalMs: 4500,
  /** Velocidad del virote, en casillas por segundo (la bala de una disparadora va a 6). */
  boltSpeed: 9,
} as const;

/**
 * El Tirachinas (T-111, TI-01 y TI-02, decididas por Carmine el 26 dic 2026): la horquilla de Ada con la liana de Patty. Lanza una vaina en
 * arco, por encima de los escudos, que revienta en una zona de su carril; no da a lo que tiene pegado. Nace en el nivel base y su dano
 * crece con el como el de la disparadora. Recien hecho rinde como la tercera columna de disparadoras a la que sustituye; con mejoras, la
 * pasa (`WORKSHOP.fork`, `WORKSHOP.vine`). Todo PROVISIONAL: se ajusta con `npm run sim`.
 */
export const SLINGSHOT = {
  /** Lo que cuesta montarlo. Desmontarlo devuelve la mitad de lo gastado, con su infusion (`UPROOT.refund`). */
  cost: 250,
  /** Infundirlo, con cualquier elemento (TI-02): el doble que una disparadora de un canon, porque alcanza a varios a la vez. */
  infuseCost: 150,
  /** Vida, en cualquier nivel: la de la ballesta. La del escudo, por `SHIELD.hpMultiplier`. Aguanta poco: va detras de algo. */
  hp: 300,
  /** Dano de la vaina a su blanco con el nivel base 1. */
  damage: 150,
  /** Tiempo entre vainas (0.45.2, Carmine, 30 dic 2026; antes, 3200). */
  fireIntervalMs: 4000,
  /** Lo que vuela la vaina. */
  flightMs: 900,
  /** No apunta a lo que esta a menos de esto, en casillas de centro a centro. */
  minRange: 2,
  /** Zona al reventar: a cuantas casillas del centro, solo en su carril. */
  blastRadius: 0.9,
  /** Lo que se llevan los demas de la zona, en fraccion del dano entero. */
  splashShare: 0.5,
  /** Lo que se lleva lo que vuela (T-126, TI-10, Carmine, 2 ene 2027), en fraccion del dano entero: lo mismo si es su blanco que si solo esta en la zona. */
  airShare: 0.4,
  /**
   * Las semillas en que se abre la vaina infundida: cada una quema o frena a todos los de la zona como la de una disparadora de su nivel.
   * Con tres llega entera de golpe, como de una de 3 canones; con menos, entre vaina y vaina se pasaria el efecto y nunca se sumaria.
   */
  seeds: 3,
} as const;
