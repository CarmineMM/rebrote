/**
 * Numeros de los artilugios (T-064, regla 2): lo que Ada fabrica sin un solo chip y se monta en una casilla. Hoy, la ballesta.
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
