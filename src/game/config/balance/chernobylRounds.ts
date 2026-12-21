/**
 * Guion PROVISIONAL del brote 7, Chernobyl (T-078): sus 8 rondas, grupo a grupo, con el Brick (T-079) y el jefe (T-080). Lo
 * junta `OUTBREAKS` (`outbreaks.ts`).
 */
import type { RoundScript } from '../../core/rounds';
import { ENEMY_LEVELS } from './enemies';
import { ALL_LANES as ALL } from './match';

/**
 * Nivel fijo del Brick en cada ronda: el 4, el mas bajo de las tropas del brote 7 (Carmine, 16 y 21 dic 2026). Es la misma
 * fuerza que su nivel 8 de antes de 0.31.5.
 */
const BRICK_LEVEL = { first: 4, second: 4, third: 4, last: 4 } as const;

/**
 * Las rondas del brote 7, el de Chernobyl (T-078, B7-03): 8. Vuelven los tres Copycat y el Skipper (B7-01), con su nombre y
 * el color de Chernobyl (`recruits`); sin los Lurker ni el Minstrel, porque la columna del Brick ya es bastante que aprender.
 * Llegan como dice la tabla de rondas de `docs/specs/11-brote-7-chernobyl.md`: Copycat, el escupidor en la 3, el Skipper en la
 * 4 y el acorazado en la 5; desde la 6, todo mezclado. Nivel: 4 o 5 (`from4to5`) en todas las rondas (Carmine,
 * 21 dic 2026: la fuerza que tenian del 8 al 10; del 19 al 21 llevaron los niveles del brote 6). El tope de nivel de las disparadoras
 * sigue en 5 (B7-05), salvo con la investigacion del nivel 10 (T-083).
 *
 * El Brick (T-079) llega en la ronda 1, solo en su carril, para verlo llegar, con nivel fijo (`BRICK_LEVEL`). Desde la 2, las
 * tropas que salen poco despues por su carril lo alcanzan y se ponen a cubierto detras: la columna. Salen unos 10 s despues que
 * el, cuando ya les ha dejado sitio para no salir pegadas. Hay menos grupos que en el brote 6: el Brick tarda unos 2 minutos en
 * cruzar y alarga las rondas. En la 7 se prepara Chernobyl y Boxer cuenta quien fue; en la 8 llegan su escolta de nivel 5 y el,
 * con su guardia de Bricks de nivel 4 (T-080, CH-05 y CH-08). PROVISIONAL: ajustado con `npm run sim` en T-079 y T-080.
 */
export const CHERNOBYL_ROUNDS: readonly RoundScript[] = [
  {
    // Copycat, pocos a la vez, y el primer Brick, solo en su carril, para verlo llegar: nadie sale despues por el suyo.
    unlocks: [],
    levels: ENEMY_LEVELS.tables.from4to5,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: [2] },
      { atMs: 11_000, kind: 'copycat', lanes: [0] },
      { atMs: 14_000, kind: 'brick', lanes: [2], level: BRICK_LEVEL.first },
      { atMs: 18_000, kind: 'copycat', lanes: [4] },
      { atMs: 25_000, kind: 'copycat', lanes: [1, 3] },
      { atMs: 33_000, kind: 'copycat', lanes: [0] },
      { atMs: 41_000, kind: 'copycat', lanes: [0, 4] },
      { atMs: 50_000, kind: 'copycat', lanes: [1, 3] },
    ],
  },
  {
    // Copycat mas seguidos, y un Brick con dos Copycat a cubierto.
    unlocks: [],
    levels: ENEMY_LEVELS.tables.from4to5,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: [1, 3] },
      { atMs: 8_000, kind: 'brick', lanes: [2], level: BRICK_LEVEL.first },
      { atMs: 16_000, kind: 'copycat', lanes: [0, 4] },
      { atMs: 18_000, kind: 'copycat', lanes: [2] },
      { atMs: 23_000, kind: 'copycat', lanes: [1, 2, 3] },
      { atMs: 30_000, kind: 'copycat', lanes: [0, 4] },
      { atMs: 38_000, kind: 'copycat', lanes: [1, 3] },
      { atMs: 46_000, kind: 'copycat', lanes: ALL },
    ],
  },
  {
    // Vuelve el Copycat escupidor, y un Brick con un escupidor detras, que escupe por encima del escudo.
    unlocks: [],
    levels: ENEMY_LEVELS.tables.from4to5,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: [1, 3] },
      { atMs: 6_000, kind: 'brick', lanes: [2], level: BRICK_LEVEL.second },
      { atMs: 16_000, kind: 'copycatSpitter', lanes: [2] },
      { atMs: 17_000, kind: 'copycat', lanes: [0, 4] },
      { atMs: 24_000, kind: 'copycatSpitter', lanes: [1, 3] },
      { atMs: 31_000, kind: 'copycat', lanes: [0, 2, 4] },
      { atMs: 38_000, kind: 'copycatSpitter', lanes: [0, 4] },
      { atMs: 46_000, kind: 'copycat', lanes: ALL },
    ],
  },
  {
    // Vuelve el Skipper, que le salta por encima a la columna, y columnas en dos carriles.
    unlocks: [],
    levels: ENEMY_LEVELS.tables.from4to5,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: [2] },
      { atMs: 6_000, kind: 'brick', lanes: [1, 3], level: BRICK_LEVEL.second },
      { atMs: 10_000, kind: 'skipper', lanes: [2] },
      { atMs: 16_000, kind: 'copycat', lanes: [1, 3] },
      { atMs: 22_000, kind: 'skipper', lanes: [0] },
      { atMs: 28_000, kind: 'copycatSpitter', lanes: [1, 3] },
      { atMs: 35_000, kind: 'skipper', lanes: [4] },
      { atMs: 42_000, kind: 'copycat', lanes: ALL },
      { atMs: 50_000, kind: 'skipper', lanes: [1, 3] },
    ],
  },
  {
    // Vuelve el Copycat acorazado, y columnas de tres: Brick, escupidor y acorazado.
    unlocks: [],
    levels: ENEMY_LEVELS.tables.from4to5,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: [1, 2, 3] },
      { atMs: 6_000, kind: 'brick', lanes: [0, 4], level: BRICK_LEVEL.third },
      { atMs: 10_000, kind: 'copycatArmored', lanes: [2] },
      { atMs: 16_000, kind: 'copycatSpitter', lanes: [0, 4] },
      { atMs: 22_000, kind: 'skipper', lanes: [1, 3] },
      { atMs: 28_000, kind: 'copycatArmored', lanes: [0, 4] },
      { atMs: 35_000, kind: 'copycat', lanes: [1, 2, 3] },
      { atMs: 42_000, kind: 'copycatArmored', lanes: [1, 3] },
      { atMs: 50_000, kind: 'copycatSpitter', lanes: [2] },
    ],
  },
  {
    // Columnas por tres carriles a la vez, y todo mezclado.
    unlocks: [],
    levels: ENEMY_LEVELS.tables.from4to5,
    groups: [
      { atMs: 4_000, kind: 'brick', lanes: [0, 2, 4], level: BRICK_LEVEL.third },
      { atMs: 6_000, kind: 'copycat', lanes: [1, 3] },
      { atMs: 14_000, kind: 'copycatArmored', lanes: [2] },
      { atMs: 16_000, kind: 'skipper', lanes: [0, 4] },
      { atMs: 22_000, kind: 'copycatSpitter', lanes: [0, 2, 4] },
      { atMs: 29_000, kind: 'copycat', lanes: [1, 3] },
      { atMs: 36_000, kind: 'copycatArmored', lanes: [1, 3] },
      { atMs: 43_000, kind: 'skipper', lanes: [2] },
      { atMs: 50_000, kind: 'copycatSpitter', lanes: [1, 3] },
      { atMs: 57_000, kind: 'copycat', lanes: ALL },
    ],
  },
  {
    // Todo mezclado, con columnas en los carriles de fuera y una mas por el centro. Chernobyl se prepara y Boxer cuenta quien
    // fue el de verdad (`story.lore.chernobyl`).
    unlocks: [],
    bossPreparing: true,
    levels: ENEMY_LEVELS.tables.from4to5,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: [2] },
      { atMs: 6_000, kind: 'brick', lanes: [0, 4], level: BRICK_LEVEL.last },
      { atMs: 10_000, kind: 'skipper', lanes: [1, 3] },
      { atMs: 16_000, kind: 'copycatArmored', lanes: [0, 4] },
      { atMs: 22_000, kind: 'copycatSpitter', lanes: [0, 2, 4] },
      { atMs: 29_000, kind: 'brick', lanes: [2], level: BRICK_LEVEL.last },
      { atMs: 36_000, kind: 'skipper', lanes: [1, 3] },
      { atMs: 40_000, kind: 'copycatArmored', lanes: [2] },
      { atMs: 43_000, kind: 'copycat', lanes: ALL },
      { atMs: 50_000, kind: 'copycatSpitter', lanes: ALL },
      { atMs: 58_000, kind: 'copycat', lanes: ALL },
    ],
  },
  {
    // La ultima (CH-08): su escolta, tres columnas de nivel 5 (un Copycat acorazado con dos escupidores detras), con su grito, y
    // Chernobyl por el carril del centro, con su guardia de Bricks de nivel 4 delante (CH-05). Sin refuerzos: su guardia es lo
    // que le sale mientras vive.
    unlocks: [],
    levels: ENEMY_LEVELS.tables.from4to5,
    groups: [
      { atMs: 2_000, kind: 'copycatArmored', lanes: [0, 2, 4], level: 5, shout: 'escort' },
      { atMs: 4_000, kind: 'copycatSpitter', lanes: [0, 2, 4], level: 5 },
      { atMs: 6_000, kind: 'copycatSpitter', lanes: [0, 2, 4], level: 5 },
      { atMs: 14_000, kind: 'chernobyl', lanes: [2] },
    ],
  },
];
