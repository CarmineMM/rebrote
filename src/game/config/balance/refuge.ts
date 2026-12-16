/**
 * Numeros del Refugio (T-075, regla 2): cuantos supervivientes trae Ada, el sitio y lo que cuesta ampliarlo, los puestos de
 * cada oficio, cuantos supervivientes abren cada oficio y lo que da el semillero. Todo PROVISIONAL
 * (`docs/specs/10-taller-y-refugio.md`, parte 3; RF-03, RF-04, RF-08 y RF-11, cerradas por Carmine el 15 dic 2026).
 */

export const REFUGE = {
  /** Supervivientes que manda Ada al acabar las viñetas de "Ada confia" (RF-03). */
  fromAda: 3,
  /**
   * Sitio: cuantos caben. Empieza en `start`, justo los que trae Ada; cada ampliacion pasa al siguiente `to` y cuesta su
   * `price` en semillas (RF-08). La hace Patty.
   */
  room: {
    start: 3,
    steps: [
      { to: 5, price: 800 },
      { to: 8, price: 1600 },
      { to: 11, price: 3000 },
      { to: 15, price: 5000 },
    ],
  },
  /** Puestos de cada oficio: empieza con `start`; Ada monta el 3.º, el 4.º y el 5.º con engranajes, a `prices` (RF-08). */
  posts: {
    start: 2,
    prices: [10, 20, 40],
  },
  /**
   * Los oficios, en el orden del Refugio, con cuantos supervivientes hacen falta para abrirse (RF-04). Un oficio nuevo es
   * una entrada mas: las reglas no cambian (lo que da lo dice su propia regla).
   */
  trades: {
    seedbed: { opensAt: 3 },
    scouts: { opensAt: 5 },
    bench: { opensAt: 8 },
    runners: { opensAt: 11 },
  },
  /**
   * El semillero (RF-11): `perRound` semillas por superviviente por cada ronda superada (las que dan semillas: la del jefe
   * no cuenta, SV-04), que van a un cesto de `basket` como mucho. Lleno, no suma mas.
   */
  seedbed: {
    perRound: 3,
    basket: 200,
  },
} as const;
