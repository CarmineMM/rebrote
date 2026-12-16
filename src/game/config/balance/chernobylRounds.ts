/**
 * Guion PROVISIONAL del brote 7, Chernobyl (T-078): sus 8 rondas, grupo a grupo, sin el Brick ni el jefe todavia. Lo junta
 * `OUTBREAKS` (`outbreaks.ts`).
 */
import type { RoundScript } from '../../core/rounds';
import { ENEMY_LEVELS } from './enemies';
import { ALL_LANES as ALL } from './match';

/**
 * Las rondas del brote 7, el de Chernobyl (T-078, B7-03): 8. Vuelven los tres Copycat y el Skipper (B7-01), con su nombre y
 * el color de Chernobyl (`recruits`); sin los Lurker ni el Minstrel, porque la columna del Brick ya es bastante que aprender.
 * Llegan como dice la tabla de rondas de `docs/specs/11-brote-7-chernobyl.md`: Copycat, el escupidor en la 3, el Skipper en la
 * 4 y el acorazado en la 5; desde la 6, todo mezclado. Nivel (B7-04, Carmine, 15 dic 2026): del 5 al 9 (`high`) en todas las
 * rondas. El tope de nivel de las disparadoras sigue en 5 (B7-05).
 *
 * Deja sitio para lo que viene: el Brick (T-079) llegara en la ronda 1, solo, con nivel fijo (4 en las rondas 1 y 2, 5 en la 3
 * y la 4, 6 en la 5 y la 6 y 7 en la 7), y las demas tropas se pondran a cubierto detras de el. Por eso hay menos grupos que en
 * el brote 6: el Brick tarda unos 2 minutos en cruzar y las rondas se alargaran. Chernobyl, su guardia de Bricks de nivel 8 y
 * su escolta de nivel 10 llegan con T-080, que hace el guion definitivo. Hasta entonces la ronda 8 acaba como las demas y el
 * brote se gana sin jefe. PROVISIONAL: se ajusta con `npm run sim` en T-079 y T-080.
 */
export const CHERNOBYL_ROUNDS: readonly RoundScript[] = [
  {
    // Copycat, pocos a la vez. Aqui llegara el primer Brick, solo, para verlo llegar (T-079).
    unlocks: [],
    levels: ENEMY_LEVELS.tables.high,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: [2] },
      { atMs: 11_000, kind: 'copycat', lanes: [0] },
      { atMs: 18_000, kind: 'copycat', lanes: [4] },
      { atMs: 25_000, kind: 'copycat', lanes: [1, 3] },
      { atMs: 33_000, kind: 'copycat', lanes: [2] },
      { atMs: 41_000, kind: 'copycat', lanes: [0, 4] },
      { atMs: 50_000, kind: 'copycat', lanes: [1, 2, 3] },
    ],
  },
  {
    // Copycat mas seguidos. Aqui, un Brick con dos Copycat a cubierto (T-079).
    unlocks: [],
    levels: ENEMY_LEVELS.tables.high,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: [1, 3] },
      { atMs: 10_000, kind: 'copycat', lanes: [2] },
      { atMs: 16_000, kind: 'copycat', lanes: [0, 4] },
      { atMs: 23_000, kind: 'copycat', lanes: [1, 2, 3] },
      { atMs: 30_000, kind: 'copycat', lanes: [0, 2, 4] },
      { atMs: 38_000, kind: 'copycat', lanes: [1, 3] },
      { atMs: 46_000, kind: 'copycat', lanes: ALL },
    ],
  },
  {
    // Vuelve el Copycat escupidor. Aqui, un Brick con un escupidor detras, que escupe por encima del escudo (T-079).
    unlocks: [],
    levels: ENEMY_LEVELS.tables.high,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: [1, 2, 3] },
      { atMs: 10_000, kind: 'copycatSpitter', lanes: [2] },
      { atMs: 17_000, kind: 'copycat', lanes: [0, 4] },
      { atMs: 24_000, kind: 'copycatSpitter', lanes: [1, 3] },
      { atMs: 31_000, kind: 'copycat', lanes: [0, 2, 4] },
      { atMs: 38_000, kind: 'copycatSpitter', lanes: [0, 4] },
      { atMs: 46_000, kind: 'copycat', lanes: ALL },
    ],
  },
  {
    // Vuelve el Skipper. Aqui, columnas en dos carriles (T-079).
    unlocks: [],
    levels: ENEMY_LEVELS.tables.high,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: [1, 2, 3] },
      { atMs: 10_000, kind: 'skipper', lanes: [2] },
      { atMs: 16_000, kind: 'copycatSpitter', lanes: [0, 4] },
      { atMs: 22_000, kind: 'skipper', lanes: [0] },
      { atMs: 28_000, kind: 'copycat', lanes: ALL },
      { atMs: 35_000, kind: 'skipper', lanes: [4] },
      { atMs: 42_000, kind: 'copycatSpitter', lanes: [1, 2, 3] },
      { atMs: 50_000, kind: 'skipper', lanes: [1, 3] },
    ],
  },
  {
    // Vuelve el Copycat acorazado. Aqui, columnas de tres (T-079).
    unlocks: [],
    levels: ENEMY_LEVELS.tables.high,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: [1, 2, 3] },
      { atMs: 10_000, kind: 'copycatArmored', lanes: [2] },
      { atMs: 16_000, kind: 'copycatSpitter', lanes: [0, 4] },
      { atMs: 22_000, kind: 'skipper', lanes: [1, 3] },
      { atMs: 28_000, kind: 'copycatArmored', lanes: [0, 4] },
      { atMs: 35_000, kind: 'copycat', lanes: ALL },
      { atMs: 42_000, kind: 'copycatArmored', lanes: [1, 3] },
      { atMs: 50_000, kind: 'copycatSpitter', lanes: [0, 2, 4] },
    ],
  },
  {
    // Todo mezclado. Aqui, columnas por tres carriles a la vez (T-079).
    unlocks: [],
    levels: ENEMY_LEVELS.tables.high,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: [0, 2, 4] },
      { atMs: 10_000, kind: 'copycatArmored', lanes: [2] },
      { atMs: 16_000, kind: 'skipper', lanes: [0, 4] },
      { atMs: 22_000, kind: 'copycatSpitter', lanes: [1, 2, 3] },
      { atMs: 29_000, kind: 'copycat', lanes: ALL },
      { atMs: 36_000, kind: 'copycatArmored', lanes: [0, 4] },
      { atMs: 43_000, kind: 'skipper', lanes: [2] },
      { atMs: 50_000, kind: 'copycatSpitter', lanes: [1, 3] },
      { atMs: 57_000, kind: 'copycat', lanes: ALL },
    ],
  },
  {
    // Todo mezclado. En T-080, Chernobyl se preparara y Boxer contara quien fue el de verdad (`story.lore.chernobyl`).
    unlocks: [],
    levels: ENEMY_LEVELS.tables.high,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: [1, 2, 3] },
      { atMs: 10_000, kind: 'skipper', lanes: [0, 4] },
      { atMs: 16_000, kind: 'copycatArmored', lanes: [1, 3] },
      { atMs: 22_000, kind: 'copycatSpitter', lanes: [0, 2, 4] },
      { atMs: 29_000, kind: 'copycat', lanes: ALL },
      { atMs: 36_000, kind: 'skipper', lanes: [1, 3] },
      { atMs: 43_000, kind: 'copycatArmored', lanes: [0, 2, 4] },
      { atMs: 50_000, kind: 'copycatSpitter', lanes: ALL },
      { atMs: 58_000, kind: 'copycat', lanes: ALL },
    ],
  },
  {
    // La ultima: todo mezclado. En T-080, la escolta de nivel 10 y Chernobyl con su guardia de Bricks de nivel 8.
    unlocks: [],
    levels: ENEMY_LEVELS.tables.high,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: ALL },
      { atMs: 10_000, kind: 'copycatArmored', lanes: [1, 3] },
      { atMs: 16_000, kind: 'skipper', lanes: [0, 2, 4] },
      { atMs: 22_000, kind: 'copycatSpitter', lanes: ALL },
      { atMs: 29_000, kind: 'copycatArmored', lanes: [0, 2, 4] },
      { atMs: 36_000, kind: 'skipper', lanes: [1, 3] },
      { atMs: 43_000, kind: 'copycat', lanes: ALL },
      { atMs: 50_000, kind: 'copycatArmored', lanes: [1, 2, 3] },
      { atMs: 58_000, kind: 'copycatSpitter', lanes: ALL },
    ],
  },
];
