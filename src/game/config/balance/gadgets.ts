/**
 * Numeros de los artilugios (T-064, regla 2): lo que Ada fabrica sin un solo chip y se monta en una casilla. Hoy, la ballesta.
 */

/**
 * La ballesta (T-064, BA-01 y BA-02, decididas por Carmine el 13 dic 2026). Contra un enemigo solo vale por moneda lo que una
 * disparadora de nivel 1 (20,8 de dano por segundo por 150, frente a 14,3 por 100); su ventaja es la fila, con un tope: con
 * cuatro en fila, 41,7, nunca mas del doble de una disparadora de nivel 5. No se infunde, no se fusiona ni sube de nivel (de
 * momento). Todo PROVISIONAL: se ajusta con `npm run sim`.
 */
export const CROSSBOW = {
  /** Lo que cuesta montarla. Desmontarla devuelve la mitad (`UPROOT.refund`): 75. */
  cost: 150,
  /** Vida: la de una disparadora de nivel 1. */
  hp: 300,
  /** Dano del virote al primer enemigo que toca. */
  damage: 50,
  /** A cuantos atraviesa despues del primero (BA-01). El siguiente, nada: el virote desaparece. */
  pierce: 3,
  /** Lo que se lleva cada uno de los de detras, en fraccion del dano entero (BA-01): un tercio. */
  pierceShare: 1 / 3,
  /** Tiempo entre disparos. */
  fireIntervalMs: 2400,
  /** Velocidad del virote, en casillas por segundo (la bala de una disparadora va a 6). */
  boltSpeed: 9,
} as const;
