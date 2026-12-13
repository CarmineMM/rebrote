/**
 * Guion PROVISIONAL del brote 6, Melissa (T-063): sus 8 rondas, grupo a grupo, sin jefe ni envio masivo. Lo junta `OUTBREAKS`
 * (`outbreaks.ts`).
 */
import type { RoundScript } from '../../core/rounds';
import { ENEMY_LEVELS } from './enemies';
import { ALL_LANES as ALL } from './match';

/**
 * Las rondas del brote 6, el de Melissa (T-063, B6-06): 8. No trae tropas nuevas (B6-01): vuelve la familia del correo, los
 * tres Copycat (sus copias, como un correo reenviado), el Minstrel y el Skipper, con su nombre y el color de Melissa
 * (`recruits`). Ni los Lurker (el brote 5 fue el de las tropas ocultas) ni los gusanos (Melissa no es un gusano). Llegan como
 * dice la tabla de rondas de `docs/specs/09-brote-6-melissa.md`: Copycat, el Minstrel en la 2, el escupidor en la 3, el
 * Skipper en la 4 y el acorazado en la 5; desde la 6, todo mezclado. Niveles (B6-04): rondas 1 y 2, del 4 al 7; 3 y 4, del 4
 * al 8; de la 5 a la 8, del 5 al 9 (`high`). El tope de nivel de las disparadoras sigue en 5 (B6-05).
 *
 * Deja sitio para lo que viene: la ballesta ya se desbloquea en la ronda 1 (T-064), y Melissa, su envio masivo al empezar cada
 * ataque (los cinco carriles, antes de los 4 s del primer grupo), su escolta y la pelea final llegan con T-065, que hace el
 * guion definitivo. Hasta entonces la ronda 8 acaba como las demas y el brote se gana sin jefe. PROVISIONAL: se ajusta con
 * `npm run sim` en T-065.
 */
export const MELISSA_ROUNDS: readonly RoundScript[] = [
  {
    // Copycat, pocos a la vez. Llega la ballesta (T-064, BA-10), y la presenta Ada (`presenter` del brote).
    unlocks: ['crossbow'],
    levels: ENEMY_LEVELS.tables.from4to7,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: [2] },
      { atMs: 10_000, kind: 'copycat', lanes: [0] },
      { atMs: 15_000, kind: 'copycat', lanes: [4] },
      { atMs: 21_000, kind: 'copycat', lanes: [1, 3] },
      { atMs: 28_000, kind: 'copycat', lanes: [2] },
      { atMs: 34_000, kind: 'copycat', lanes: [0, 4] },
      { atMs: 41_000, kind: 'copycat', lanes: [1, 3] },
      { atMs: 48_000, kind: 'copycat', lanes: [0, 2, 4] },
      { atMs: 56_000, kind: 'copycat', lanes: [1, 3] },
      { atMs: 64_000, kind: 'copycat', lanes: ALL },
    ],
  },
  {
    // Copycat mas seguidos, y llega el Minstrel.
    unlocks: [],
    levels: ENEMY_LEVELS.tables.from4to7,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: [1, 3] },
      { atMs: 9_000, kind: 'copycat', lanes: [2] },
      { atMs: 14_000, kind: 'minstrel', lanes: [2] },
      { atMs: 20_000, kind: 'copycat', lanes: [0, 4] },
      { atMs: 25_000, kind: 'copycat', lanes: [1, 2, 3] },
      { atMs: 31_000, kind: 'minstrel', lanes: [0, 4] },
      { atMs: 37_000, kind: 'copycat', lanes: [0, 2, 4] },
      { atMs: 43_000, kind: 'copycat', lanes: [1, 3] },
      { atMs: 49_000, kind: 'minstrel', lanes: [1, 3] },
      { atMs: 55_000, kind: 'copycat', lanes: [0, 2, 4] },
      { atMs: 62_000, kind: 'copycat', lanes: ALL },
    ],
  },
  {
    // El Copycat escupidor, con el Minstrel.
    unlocks: [],
    levels: ENEMY_LEVELS.tables.from4to8,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: [1, 2, 3] },
      { atMs: 10_000, kind: 'copycatSpitter', lanes: [2] },
      { atMs: 16_000, kind: 'minstrel', lanes: [0, 4] },
      { atMs: 22_000, kind: 'copycatSpitter', lanes: [1, 3] },
      { atMs: 28_000, kind: 'copycat', lanes: [0, 2, 4] },
      { atMs: 34_000, kind: 'minstrel', lanes: [2] },
      { atMs: 40_000, kind: 'copycatSpitter', lanes: [0, 4] },
      { atMs: 46_000, kind: 'copycat', lanes: ALL },
      { atMs: 53_000, kind: 'minstrel', lanes: [1, 3] },
      { atMs: 59_000, kind: 'copycatSpitter', lanes: [0, 2, 4] },
      { atMs: 66_000, kind: 'copycat', lanes: ALL },
    ],
  },
  {
    // Llega el Skipper.
    unlocks: [],
    levels: ENEMY_LEVELS.tables.from4to8,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: [1, 2, 3] },
      { atMs: 10_000, kind: 'skipper', lanes: [2] },
      { atMs: 16_000, kind: 'copycatSpitter', lanes: [0, 4] },
      { atMs: 22_000, kind: 'minstrel', lanes: [1, 3] },
      { atMs: 28_000, kind: 'skipper', lanes: [0] },
      { atMs: 33_000, kind: 'copycat', lanes: ALL },
      { atMs: 39_000, kind: 'skipper', lanes: [4] },
      { atMs: 45_000, kind: 'copycatSpitter', lanes: [1, 2, 3] },
      { atMs: 51_000, kind: 'minstrel', lanes: [0, 4] },
      { atMs: 57_000, kind: 'skipper', lanes: [1, 3] },
      { atMs: 63_000, kind: 'copycat', lanes: ALL },
      { atMs: 70_000, kind: 'copycatSpitter', lanes: [0, 2, 4] },
    ],
  },
  {
    // Llega el Copycat acorazado.
    unlocks: [],
    levels: ENEMY_LEVELS.tables.high,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: [1, 2, 3] },
      { atMs: 10_000, kind: 'copycatArmored', lanes: [2] },
      { atMs: 16_000, kind: 'copycatSpitter', lanes: [0, 4] },
      { atMs: 22_000, kind: 'skipper', lanes: [1, 3] },
      { atMs: 28_000, kind: 'copycatArmored', lanes: [0, 4] },
      { atMs: 34_000, kind: 'minstrel', lanes: [2] },
      { atMs: 40_000, kind: 'copycat', lanes: ALL },
      { atMs: 46_000, kind: 'copycatArmored', lanes: [1, 3] },
      { atMs: 52_000, kind: 'copycatSpitter', lanes: [0, 2, 4] },
      { atMs: 58_000, kind: 'skipper', lanes: [0, 4] },
      { atMs: 64_000, kind: 'minstrel', lanes: [1, 3] },
      { atMs: 70_000, kind: 'copycat', lanes: ALL },
    ],
  },
  {
    // Todo mezclado.
    unlocks: [],
    levels: ENEMY_LEVELS.tables.high,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: [0, 2, 4] },
      { atMs: 10_000, kind: 'minstrel', lanes: [1, 3] },
      { atMs: 16_000, kind: 'copycatArmored', lanes: [2] },
      { atMs: 22_000, kind: 'skipper', lanes: [0, 4] },
      { atMs: 28_000, kind: 'copycatSpitter', lanes: [1, 2, 3] },
      { atMs: 34_000, kind: 'copycat', lanes: ALL },
      { atMs: 40_000, kind: 'copycatArmored', lanes: [0, 4] },
      { atMs: 46_000, kind: 'skipper', lanes: [2] },
      { atMs: 52_000, kind: 'minstrel', lanes: [0, 2, 4] },
      { atMs: 58_000, kind: 'copycatSpitter', lanes: [1, 3] },
      { atMs: 64_000, kind: 'copycatArmored', lanes: [1, 3] },
      { atMs: 70_000, kind: 'copycat', lanes: ALL },
    ],
  },
  {
    // Todo mezclado. Aqui se preparara Melissa y Boxer contara quien fue la de verdad (T-065).
    unlocks: [],
    levels: ENEMY_LEVELS.tables.high,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: [1, 2, 3] },
      { atMs: 10_000, kind: 'skipper', lanes: [0, 4] },
      { atMs: 16_000, kind: 'copycatArmored', lanes: [1, 3] },
      { atMs: 22_000, kind: 'minstrel', lanes: [2] },
      { atMs: 28_000, kind: 'copycatSpitter', lanes: [0, 2, 4] },
      { atMs: 34_000, kind: 'copycat', lanes: ALL },
      { atMs: 40_000, kind: 'skipper', lanes: [1, 3] },
      { atMs: 46_000, kind: 'copycatArmored', lanes: [0, 2, 4] },
      { atMs: 52_000, kind: 'minstrel', lanes: [1, 3] },
      { atMs: 58_000, kind: 'copycatSpitter', lanes: ALL },
      { atMs: 65_000, kind: 'copycatArmored', lanes: [0, 4] },
      { atMs: 72_000, kind: 'copycat', lanes: ALL },
    ],
  },
  {
    // La ultima: todo mezclado. En T-065, la escolta de nivel 10 y la pelea a saltos.
    unlocks: [],
    levels: ENEMY_LEVELS.tables.high,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: ALL },
      { atMs: 10_000, kind: 'copycatArmored', lanes: [1, 3] },
      { atMs: 16_000, kind: 'skipper', lanes: [0, 2, 4] },
      { atMs: 22_000, kind: 'minstrel', lanes: [1, 3] },
      { atMs: 28_000, kind: 'copycatSpitter', lanes: ALL },
      { atMs: 34_000, kind: 'copycatArmored', lanes: [0, 2, 4] },
      { atMs: 40_000, kind: 'skipper', lanes: [1, 3] },
      { atMs: 46_000, kind: 'copycat', lanes: ALL },
      { atMs: 52_000, kind: 'minstrel', lanes: [0, 2, 4] },
      { atMs: 58_000, kind: 'copycatArmored', lanes: [1, 2, 3] },
      { atMs: 65_000, kind: 'copycatSpitter', lanes: ALL },
      { atMs: 72_000, kind: 'copycat', lanes: ALL },
    ],
  },
];
