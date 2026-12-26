/**
 * Numeros de los artilugios (T-064, regla 2): lo que Ada fabrica sin un solo chip y se monta en una casilla. La ballesta
 * y, desde T-111, el Tirachinas, que hace con Patty.
 */

/**
 * La ballesta (T-064, BA-01 y BA-02, decididas por Carmine el 13 dic 2026; recarga de 4 s desde T-070). Contra un enemigo
 * solo vale menos por moneda que una disparadora de nivel 1 (12,5 de dano por segundo por 150, frente a 14,3 por 100); su
 * ventaja es la fila: con cuatro en fila, 25, algo menos que una disparadora de nivel 5. No se infunde, no se fusiona ni sube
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
  /** Tiempo entre disparos (T-070: antes 2,4 s; disparaba demasiado para lo que pega cada virote). */
  fireIntervalMs: 4000,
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
  cost: 200,
  /** Infundirlo, con cualquier elemento (TI-02): el doble que una disparadora de un canon, porque alcanza a varios a la vez. */
  infuseCost: 150,
  /** Vida, en cualquier nivel: la de la ballesta. La del escudo, por `SHIELD.hpMultiplier`. Aguanta poco: va detras de algo. */
  hp: 300,
  /** Dano de la vaina a su blanco con el nivel base 1. */
  damage: 150,
  /** Tiempo entre vainas. */
  fireIntervalMs: 3200,
  /** Lo que vuela la vaina. */
  flightMs: 900,
  /** No apunta a lo que esta a menos de esto, en casillas de centro a centro. */
  minRange: 2,
  /** Zona al reventar: a cuantas casillas del centro, solo en su carril. */
  blastRadius: 0.9,
  /** Lo que se llevan los demas de la zona, en fraccion del dano entero. */
  splashShare: 0.5,
  /**
   * Las semillas en que se abre la vaina infundida: cada una quema o frena a todos los de la zona como la de una disparadora de su nivel.
   * Con tres llega entera de golpe, como de una de 3 canones; con menos, entre vaina y vaina se pasaria el efecto y nunca se sumaria.
   */
  seeds: 3,
} as const;
