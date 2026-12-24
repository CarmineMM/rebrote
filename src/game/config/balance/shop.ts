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
 * de ninguna ronda (un test lo comprueba): hasta `open` sin mas, y del `open + 1` al `max` con la investigacion `level10`
 * (T-083, Carmine, 16 dic 2026).
 *
 * Precios (T-083, Carmine, 16 dic 2026): el paso al 2 cuesta `first` y cada siguiente, `growthPercent` % mas, redondeado a
 * `roundTo`. Antes iban 1500, 3000, 5500 y 10.000, cada paso un 88 % mas que el anterior de media; Carmine bajo esa tasa
 * un 30 %, al 62 %, para que subir las plantas no cueste tanto y siga siendo algo dificil: 1500, 2400, 3900 y 6400 hasta
 * el 5 (14.200, antes 20.000) y 10.300, 16.700, 27.100, 43.900 y 71.200 del 6 al 10. PROVISIONAL.
 */
export const BASE_LEVEL = {
  max: 10,
  open: 5,
  first: 1500,
  growthPercent: 62,
  roundTo: 100,
} as const;

/**
 * Investigaciones (T-083, Carmine, 16 dic 2026): lo que Patty y Ada descubren en la mesa de investigacion del Invernadero,
 * que se abre con el Taller al vencer a Melissa. Se pagan con semillas una sola vez y valen para todas las partidas.
 * `level10`: el tope de nivel de las disparadoras sube a `levelCap` en todos los brotes, tambien al rejugar los de antes,
 * y el vivero puede pasar del nivel base 5. Cuesta 5000 desde 0.31.8 (Carmine; antes, 3000). Sustituye a B7-05. PROVISIONAL.
 *
 * Las pasivas (T-105, Carmine, 24 dic 2026): fusionar (`fuseHeal`) e infundir (`infuseHeal`) curan a la planta que queda una
 * parte de su vida entera (`heal`). Dos niveles cada una, y cada nivel es una investigacion: el 2 pide el 1 (`needs`).
 */
export const RESEARCH = {
  level10: { price: 5000, after: 'melissa', levelCap: 10 },
  fuseHeal1: { price: 10_000, after: 'melissa', heal: 0.5 },
  fuseHeal2: { price: 15_000, after: 'melissa', heal: 1, needs: 'fuseHeal1' },
  infuseHeal1: { price: 10_000, after: 'melissa', heal: 0.5 },
  infuseHeal2: { price: 15_000, after: 'melissa', heal: 1, needs: 'infuseHeal1' },
} as const;
