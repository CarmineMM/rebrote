/**
 * Numeros del Refugio (T-075, regla 2): cuantos supervivientes trae Ada, el sitio y lo que cuesta ampliarlo, los puestos de
 * cada oficio, cuantos supervivientes abren cada oficio y lo que da el semillero. Desde T-076, de donde llega mas gente,
 * lo que encuentran los exploradores y el regalo de quien se va a otro refugio; desde T-077, lo que dan el banco del taller
 * y los recaderos. Todo PROVISIONAL (`docs/specs/10-taller-y-refugio.md`, parte 3; RF-03, RF-04, RF-06, RF-08, RF-11 y
 * RF-12, cerradas por Carmine el 15 dic 2026, MR-02 de T-076 y RC-03 de T-077, el 16 dic 2026).
 */

export const REFUGE = {
  /** Supervivientes que manda Ada al acabar las viñetas de "Ada confia" (RF-03). */
  fromAda: 3,
  /**
   * Sitio: cuantos caben. Empieza en `start`, justo los que trae Ada; cada ampliacion pasa al siguiente `to` y cuesta su
   * `price` en semillas (RF-08). La hace Patty. Desde 0.42.0 (Carmine, 27 dic 2026) llega a 20
   * y cada paso cuesta un 10 % mas (antes, 800, 1600, 3000 y 5000 hasta 15): 20.240 semillas en total. De 11 a 15 en
   * adelante piden ademas `gears` engranajes (0.42.1, Carmine): el 3 % de sus semillas, la proporcion de la mesa, redondeado a 10. PROVISIONAL.
   */
  room: {
    start: 3,
    steps: [
      { to: 5, price: 880 },
      { to: 8, price: 1760 },
      { to: 11, price: 3300 },
      { to: 15, price: 5500, gears: 170 },
      { to: 20, price: 8800, gears: 260 },
    ],
  },
  /**
   * Puestos de cada oficio: empieza con `start`; Ada monta los demas con engranajes, a `prices` (el 3.º, el 4.º...), hasta los `posts`
   * de cada oficio (RF-08). Desde 0.44.0 (Carmine, 27 dic 2026) cada uno cuesta mas o menos el doble que el anterior: antes, 10, 20
   * y 40. Un puesto del banco (3 engranajes por ronda) paga el 3.º en una partida y el 6.º en unas siete. PROVISIONAL.
   */
  posts: {
    start: 2,
    prices: [20, 40, 80, 140],
  },
  /**
   * Los oficios, en el orden del Refugio, con cuantos supervivientes hacen falta para abrirse (RF-04) y cuantos puestos llegan a
   * tener: 5 y, los que producen, 6 (0.44.0, Carmine). Con todos montados hay 22 puestos y caben 20: hay que elegir. Un oficio nuevo es
   * una entrada mas: las reglas no cambian (lo que da lo dice su propia regla).
   */
  trades: {
    seedbed: { opensAt: 3, posts: 6 },
    scouts: { opensAt: 5, posts: 5 },
    bench: { opensAt: 8, posts: 6 },
    runners: { opensAt: 11, posts: 5 },
  },
  /**
   * El semillero (RF-11): `perRound` semillas por superviviente por cada ronda superada (las que dan semillas: la del jefe
   * no cuenta, SV-04), que van a un cesto de `basket` como mucho. Lleno, no suma mas. Desde 0.31.9 (Carmine, 22 dic 2026)
   * son 95 por superviviente (115 desde 0.31.2; 200 desde 0.30.18; al principio, 3). En el cesto cabe de sobra un brote entero con los seis
   * puestos: 6 x 95 x las 8 rondas con semillas del brote mas largo son 4560.
   */
  seedbed: {
    perRound: 95,
    basket: 8000,
  },
  /**
   * El banco del taller (T-077, RF-11): `perRound` engranajes por superviviente por cada ronda superada (las que dan
   * semillas: la del jefe no cuenta, SV-04), que van a una caja de `box` como mucho. Llena, no suma mas. Desde 0.31.9
   * (Carmine, 22 dic 2026) son 3 por ronda (antes, 1 por cada 3 rondas) y la caja, de 200 (antes, 20): cabe de sobra un
   * brote entero con los seis puestos (6 x 3 x 8 rondas son 144).
   */
  bench: {
    perRound: 3,
    box: 200,
  },
  /**
   * Los recaderos (T-077, RF-11): en cada preparacion desde la ronda `fromRound` (desde 0: la 1 empieza con el saldo entero,
   * RC-03), `chancePer` % de posibilidades por cada uno, hasta `maxChance`, de traer `coinsPer` monedas por cada uno, hasta
   * `maxCoins`; como mucho `perOutbreak` regalos por brote.
   */
  runners: {
    chancePer: 10,
    maxChance: 40,
    coinsPer: 25,
    maxCoins: 100,
    perOutbreak: 2,
    fromRound: 1,
  },
  /**
   * De donde llega mas gente (T-076, RF-03 y RF-12). En cada victoria en un brote del exterior (desde el 5, el segundo acto)
   * con el Refugio abierto, `chance` % de posibilidades de encontrar a uno, tambien la primera vez (EX-02), hasta
   * `perOutbreak` por brote en toda la vida del jugador: cuentan los encontrados alguna vez, sigan o no en el Refugio. Y
   * cada brote desde el `firstWinFrom` (por su numero) trae `firstWin` la primera vez que se vence (EX-03).
   */
  finds: {
    chance: 20,
    perOutbreak: 2,
    firstWinFrom: 7,
    firstWin: 2,
  },
  /**
   * Los exploradores (T-076, RF-06): al ganar, `chancePer` % de posibilidades por cada uno, hasta `maxChance`, de cobrar un
   * `bonusPer` % mas por cada uno, hasta `maxBonus`, sobre todo lo cobrado, corazones incluidos (EX-01).
   */
  scouts: {
    chancePer: 15,
    maxChance: 60,
    bonusPer: 5,
    maxBonus: 25,
  },
  /**
   * Enviar a alguien a otro refugio (T-076, MR-02): el regalo de despedida que deja, a elegir. 150 semillas son algo mas
   * que ronda y media de su trabajo en el semillero (95 por ronda desde 0.31.9).
   */
  farewell: {
    seeds: 150,
    gears: 8,
  },
} as const;
