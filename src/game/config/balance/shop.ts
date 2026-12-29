/**
 * Numeros del Laboratorio de Patty (T-022, T-023, T-059, regla 2; en el codigo, tienda): lo que cuesta fabricar y mejorar
 * inventos, el nivel base de la disparadora y las investigaciones de la mesa de Patty y Ada (T-083).
 */

/**
 * Tienda (T-022; T-01 a T-04 decididas el 22 nov 2026). Los poderes cuestan `powerPrices` segun el orden en que se
 * compran: el primero, sea cual sea, 1000 (al alcance tras vencer a Creeper una vez sin perder vidas). Mejorar un poder
 * al nivel N cuesta `upgradePerLevel` x N, y los niveles con premio (5 y 10), `milestoneFactor` veces eso: 13.800 por poder
 * del 1 al 10. Lo comprado no se devuelve (T-03). PROVISIONAL.
 */
export const SHOP = {
  powerPrices: [1000, 1500, 2000],
  upgradePerLevel: 200,
  milestoneFactor: 2,
} as const;

/**
 * Nivel base de la disparadora (T-023; N-01 a N-06 decididas el 22 nov 2026 con la recomendacion): una mejora permanente
 * del Invernadero con la que toda disparadora sembrada nace en ese nivel, sin cambiar el precio de sembrarla. Cada paso
 * da lo mismo que un nivel de partida (N-02: `LEVELING`, con el premio del nivel 5, N-05). Nunca pasa del tope de nivel
 * de ninguna ronda (un test lo comprueba): hasta `open` sin mas, y del `open + 1` al `max` con las investigaciones `level10`
 * (T-083, Carmine, 16 dic 2026), `level15` (T-106) y `level20` (0.42.0, Carmine, 27 dic 2026).
 *
 * Precios (T-083, Carmine, 16 dic 2026): el paso al 2 cuesta `first` y cada siguiente, `growthPercent` % mas, redondeado a
 * `roundTo`: 1500, 2400, 3900 y 6400 hasta el 5 (14.200). Desde T-106 (Carmine, 25 dic 2026), al abrir el nivel 15, los de
 * mas alla del `open` van aparte y mas suaves (`later`): 8000 al 6 y cada siguiente un 25 % mas, 19.500 al 10 (79.800 desde el
 * 1; antes, 183.400), 24.400, 30.500, 38.100, 47.700 y 59.600 del 11 al 15 (280.100) y 74.500, 93.100, 116.400, 145.500 y
 * 181.900 del 16 al 20 (891.500 en total). PROVISIONAL.
 *
 * Desde el paso al 11 (`gears.from`), pide ademas engranajes (0.42.0, Carmine, 27 dic 2026): `gears.percent` % de sus semillas,
 * la proporcion de la mesa (10.000 semillas, 300 engranajes), redondeado a `gears.roundTo`: 730, 920, 1140, 1430 y 1790 al 15
 * (6010) y 2240, 2790, 3490, 4370 y 5460 al 20 (24.360 en total).
 */
export const BASE_LEVEL = {
  max: 20,
  open: 5,
  first: 1500,
  growthPercent: 62,
  /** Lo mismo del `open + 1` en adelante. */
  later: { first: 8000, growthPercent: 25 },
  /** Los engranajes que pide ademas cada paso, del `from` en adelante. */
  gears: { from: 11, percent: 3, roundTo: 10 },
  roundTo: 100,
} as const;

/**
 * Lo que comparten los niveles de las monedas de inicio (T-106): cada uno cuesta lo mismo y estan desde que se abre la mesa. Del 5
 * en adelante (T-107, Carmine, 25 dic 2026) piden ademas engranajes, los que valen sus 10.000 semillas.
 */
const COINS_STEP = { price: 10_000, after: 'melissa' } as const;
const LATE_COINS_STEP = { ...COINS_STEP, gears: 300 } as const;

/**
 * Lo que comparten los niveles de las dos de vida (T-128, Carmine, 29 dic 2026): cada uno cuesta lo mismo y estan desde que se abre la mesa.
 * Las plantas, con semillas; los artilugios, solo con engranajes, los que valen esas 8000 (10.000 semillas son 300 engranajes).
 */
const PLANT_HP_STEP = { price: 8_000, after: 'melissa' } as const;
const GADGET_HP_STEP = { price: 0, gears: 240, after: 'melissa' } as const;

/** Lo que comparten los niveles de A toda marcha (T-106): estan desde que se abre la mesa. */
const THROTTLE_STEP = { after: 'melissa' } as const;

/**
 * Investigaciones (T-083, Carmine, 16 dic 2026): lo que Patty y Ada descubren en la mesa de investigacion del Invernadero,
 * que se abre con el Taller al vencer a Melissa. Se pagan una sola vez, con semillas (y engranajes las que llevan `gears`), y
 * valen para todas las partidas. Cada nivel es una investigacion: pide el anterior (`needs`) y el jefe de `after` vencido.
 * `level10`: el tope de nivel de las disparadoras sube a `levelCap` en todos los brotes, tambien al rejugar los de antes,
 * y el vivero puede pasar del nivel base 5. Cuesta 5000 desde 0.31.8 (Carmine; antes, 3000). Sustituye a B7-05. `level15`
 * (T-106, Carmine, 25 dic 2026), lo mismo hasta el 15, desde el tercer acto: vencer a Nimda, el ultimo del viaje. Cuesta 20.000 desde
 * 0.42.0 (Carmine, 27 dic 2026; antes, 15.000), y `level20`, de la misma version, lo sube al 20 por 40.000 y 3000 engranajes. Se abre al
 * vencer el brote 15 (0.42.1, Carmine), que aun no existe: va por su numero (`afterNumber`) y se abrira solo cuando este en `OUTBREAKS`. PROVISIONAL.
 *
 * Las pasivas (T-105, Carmine, 24 dic 2026): fusionar (`fuseHeal`) e infundir (`infuseHeal`) curan a la planta que queda una
 * parte de su vida entera (`heal`). El nivel 2, desde el tercer acto (T-106).
 *
 * Monedas de inicio (T-106, Carmine, 25 dic 2026), otra pasiva: `coins`, lo que suma en total cada nivel al saldo con el que
 * empieza cualquier brote: de 100 en 100 hasta 1000 en el nivel 10 y, desde 0.43.0 (Carmine, 27 dic 2026), diez niveles mas que cuestan lo mismo:
 * 200 mas cada uno del 11 al 19 (2800) y 300 el 20 (3100). Los veinte, 200.000 semillas y 4800 engranajes.
 *
 * A toda marcha (T-106, Carmine, 25 dic 2026): el poder, que se lleva al brote como un invento (`FULL_THROTTLE`, lo que da). Cada
 * nivel cuesta 15.000 semillas y 450 engranajes mas que el anterior: 225.000 y 6750 los cinco (un 50 % mas desde 0.42.0, Carmine,
 * 27 dic 2026; antes, 10.000 y 300). Los engranajes salen de lo que
 * da el Refugio por el mismo trabajo: 95 semillas o 3 engranajes por superviviente y ronda, 10.000 por unos 316.
 *
 * La mochila (T-107, Carmine, 25 dic 2026), otra pasiva: `carry`, cuantos inventos, ingenios y A toda marcha se llevan al brote,
 * en vez de los `POWERS.maxCarried`.
 *
 * La vida (T-128, Carmine, 29 dic 2026), dos pasivas mas: `hp`, lo que suma en total cada nivel a la vida entera de lo que se siembra
 * (`plantHp`: disparadoras, minas y muros) o se monta (`gadgetHp`: ballestas); el Tirachinas recibe las dos (`sownHp.ts`). 200 mas por nivel, y
 * los cinco de cada una, 40.000 semillas o 1200 engranajes.
 *
 * El Tirachinas (T-113, TI-06, Carmine, 26 dic 2026; el doble desde el 27 dic 2026; de 12.000 y 300 a 17.000 y 425 desde T-128, porque recibe las dos investigaciones de vida): hacerlo. Estaba tapado en la mesa desde T-083 y se destapa al vencer a Sasser. Sus
 * mejoras, en `SLINGSHOT_UPGRADES` (`workshop.ts`).
 */
export const RESEARCH = {
  level10: { price: 5000, after: 'melissa', levelCap: 10 },
  level15: { price: 20_000, after: 'nimda', levelCap: 15, needs: 'level10' },
  level20: { price: 40_000, gears: 3000, afterNumber: 15, levelCap: 20, needs: 'level15' },
  fuseHeal1: { price: 10_000, after: 'melissa', heal: 0.5 },
  fuseHeal2: { price: 15_000, after: 'nimda', heal: 1, needs: 'fuseHeal1' },
  infuseHeal1: { price: 10_000, after: 'melissa', heal: 0.5 },
  infuseHeal2: { price: 15_000, after: 'nimda', heal: 1, needs: 'infuseHeal1' },
  startCoins1: { ...COINS_STEP, coins: 100 },
  startCoins2: { ...COINS_STEP, coins: 200, needs: 'startCoins1' },
  startCoins3: { ...COINS_STEP, coins: 300, needs: 'startCoins2' },
  startCoins4: { ...COINS_STEP, coins: 400, needs: 'startCoins3' },
  startCoins5: { ...LATE_COINS_STEP, coins: 500, needs: 'startCoins4' },
  startCoins6: { ...LATE_COINS_STEP, coins: 600, needs: 'startCoins5' },
  startCoins7: { ...LATE_COINS_STEP, coins: 700, needs: 'startCoins6' },
  startCoins8: { ...LATE_COINS_STEP, coins: 800, needs: 'startCoins7' },
  startCoins9: { ...LATE_COINS_STEP, coins: 900, needs: 'startCoins8' },
  startCoins10: { ...LATE_COINS_STEP, coins: 1000, needs: 'startCoins9' },
  startCoins11: { ...LATE_COINS_STEP, coins: 1_200, needs: 'startCoins10' },
  startCoins12: { ...LATE_COINS_STEP, coins: 1_400, needs: 'startCoins11' },
  startCoins13: { ...LATE_COINS_STEP, coins: 1_600, needs: 'startCoins12' },
  startCoins14: { ...LATE_COINS_STEP, coins: 1_800, needs: 'startCoins13' },
  startCoins15: { ...LATE_COINS_STEP, coins: 2_000, needs: 'startCoins14' },
  startCoins16: { ...LATE_COINS_STEP, coins: 2_200, needs: 'startCoins15' },
  startCoins17: { ...LATE_COINS_STEP, coins: 2_400, needs: 'startCoins16' },
  startCoins18: { ...LATE_COINS_STEP, coins: 2_600, needs: 'startCoins17' },
  startCoins19: { ...LATE_COINS_STEP, coins: 2_800, needs: 'startCoins18' },
  startCoins20: { ...LATE_COINS_STEP, coins: 3_100, needs: 'startCoins19' },
  backpack1: { price: 8000, after: 'melissa', carry: 3 },
  backpack2: { price: 20_000, gears: 900, after: 'melissa', carry: 4, needs: 'backpack1' },
  plantHp1: { ...PLANT_HP_STEP, hp: 200 },
  plantHp2: { ...PLANT_HP_STEP, hp: 400, needs: 'plantHp1' },
  plantHp3: { ...PLANT_HP_STEP, hp: 600, needs: 'plantHp2' },
  plantHp4: { ...PLANT_HP_STEP, hp: 800, needs: 'plantHp3' },
  plantHp5: { ...PLANT_HP_STEP, hp: 1_000, needs: 'plantHp4' },
  gadgetHp1: { ...GADGET_HP_STEP, hp: 200 },
  gadgetHp2: { ...GADGET_HP_STEP, hp: 400, needs: 'gadgetHp1' },
  gadgetHp3: { ...GADGET_HP_STEP, hp: 600, needs: 'gadgetHp2' },
  gadgetHp4: { ...GADGET_HP_STEP, hp: 800, needs: 'gadgetHp3' },
  gadgetHp5: { ...GADGET_HP_STEP, hp: 1_000, needs: 'gadgetHp4' },
  fullThrottle1: { ...THROTTLE_STEP, price: 15_000, gears: 450 },
  fullThrottle2: { ...THROTTLE_STEP, price: 30_000, gears: 900, needs: 'fullThrottle1' },
  fullThrottle3: { ...THROTTLE_STEP, price: 45_000, gears: 1350, needs: 'fullThrottle2' },
  fullThrottle4: { ...THROTTLE_STEP, price: 60_000, gears: 1800, needs: 'fullThrottle3' },
  fullThrottle5: { ...THROTTLE_STEP, price: 75_000, gears: 2250, needs: 'fullThrottle4' },
  slingshot: { price: 17_000, gears: 425, after: 'sasser' },
} as const;
