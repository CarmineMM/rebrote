/**
 * Guion PROVISIONAL del brote 6, Melissa (T-063 y T-065): sus 8 rondas, grupo a grupo, con el envio masivo al empezar cada
 * ataque y, en la ultima, su escolta y la pelea a saltos. Lo junta `OUTBREAKS` (`outbreaks.ts`).
 */
import type { EnemyKind } from '../../core/combat';
import type { RoundGroup, RoundScript } from '../../core/rounds';
import { MELISSA } from './bosses';
import { ENEMY_LEVELS } from './enemies';
import { ALL_LANES as ALL } from './match';

/** Los carriles del envio que llevan la tropa mas fuerte cuando mezcla dos niveles, y los demas. */
const STRONG_LANES = [1, 3] as const;
const PLAIN_LANES = [0, 2, 4] as const;

/**
 * El envio masivo de Melissa (T-065, ML-08 y ML-09): al acabar la corneta, una tropa de `kind` y nivel `level` por cada carril,
 * las cinco a la vez, a la mitad de su paso, con su grito ("¡Correo para todos!", que suena con la corneta). Es lo primero de
 * cada ronda: sale a los 2,3 s, antes de los 4 s del siguiente grupo. Con `strong`, los carriles 1 y 3 la llevan de ese nivel
 * (0.30.18): entre las cinco suman la fuerza de los niveles 7 y 9 de antes, que no tienen uno igual en la escala nueva.
 */
const send = (kind: EnemyKind, level: number, strong?: number): RoundGroup[] => {
  const group: RoundGroup = { atMs: MELISSA.send.hornAtMs + MELISSA.send.hornMs, kind, lanes: ALL, level, haste: MELISSA.send.haste };
  if (strong === undefined) return [{ ...group, shout: 'mail' }];
  return [
    { ...group, lanes: PLAIN_LANES, shout: 'mail' },
    { ...group, lanes: STRONG_LANES, level: strong },
  ];
};

/**
 * Las rondas del brote 6, el de Melissa (T-063, B6-06): 8. No trae tropas nuevas (B6-01): vuelve la familia del correo, los
 * tres Copycat (sus copias, como un correo reenviado), el Minstrel y el Skipper, con su nombre y el color de Melissa
 * (`recruits`). Ni los Lurker (el brote 5 fue el de las tropas ocultas) ni los gusanos (Melissa no es un gusano). Llegan como
 * dice la tabla de rondas de `docs/specs/09-brote-6-melissa.md`: Copycat, el Minstrel en la 2, el escupidor en la 3, el
 * Skipper en la 4 y el acorazado en la 5; desde la 6, todo mezclado. Niveles (B6-04): de la 1 a la 4, del 2 al 4, mas
 * altos en la 3 y la 4; de la 5 a la 8, del 2 al 5 (`high`). El tope de nivel de las disparadoras sigue en 5 (B6-05).
 *
 * La ballesta se desbloquea en la ronda 1 (T-064). Melissa (T-065) espera en el tablero desde la ronda 1, tras su escudo: cada
 * ataque empieza con su envio masivo (`send`, ML-09: Copycat de nivel 3 en las rondas 1 y 2 y de 3 y 4 en la 3 y la 4,
 * Copycat escupidor de nivel 4 en la 5 y la 6 y de 4 y 5 en la 7, y Copycat acorazado de nivel 5 en la 8). En la 7 se prepara
 * (`bossPreparing`: Boxer cuenta quien fue la de verdad, ML-15) y en la 8, tras su escolta de dos Minstrel de nivel 5 (ML-11),
 * suelta el escudo y pelea a saltos (ML-10). PROVISIONAL: se ajusta con `npm run sim` (docs/specs/09-brote-6-melissa.md).
 */
export const MELISSA_ROUNDS: readonly RoundScript[] = [
  {
    // Copycat, pocos a la vez. Llega la ballesta (T-064, BA-10), y la presenta Ada (`presenter` del brote).
    unlocks: ['crossbow'],
    levels: ENEMY_LEVELS.tables.from2to4,
    groups: [
      ...send('copycat', 3),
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
    levels: ENEMY_LEVELS.tables.from2to4,
    groups: [
      ...send('copycat', 3),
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
    levels: ENEMY_LEVELS.tables.from2to4Strong,
    groups: [
      ...send('copycat', 3, 4),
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
    levels: ENEMY_LEVELS.tables.from2to4Strong,
    groups: [
      ...send('copycat', 3, 4),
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
      ...send('copycatSpitter', 4),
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
      ...send('copycatSpitter', 4),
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
    // Todo mezclado. Melissa se prepara y Boxer cuenta quien fue la de verdad (ML-15; ya esta en el tablero, tras su escudo).
    unlocks: [],
    bossPreparing: true,
    levels: ENEMY_LEVELS.tables.high,
    groups: [
      ...send('copycatSpitter', 4, 5),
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
    // La pelea: acorazados de nivel 5 en el envio, tropas y, tras su escolta (ML-11: dos Minstrel de nivel 5), suelta el
    // escudo y pelea a saltos (ML-10). Su carril en el guion no cuenta: despierta donde esta.
    unlocks: [],
    levels: ENEMY_LEVELS.tables.high,
    groups: [
      ...send('copycatArmored', 5),
      { atMs: 4_000, kind: 'copycat', lanes: [1, 2, 3] },
      { atMs: 10_000, kind: 'skipper', lanes: [0, 4] },
      { atMs: 16_000, kind: 'copycatSpitter', lanes: [1, 3] },
      { atMs: 22_000, kind: 'minstrel', lanes: [0, 4] },
      { atMs: 28_000, kind: 'copycatArmored', lanes: [2] },
      { atMs: 34_000, kind: 'skipper', lanes: [1, 3] },
      { atMs: 40_000, kind: 'copycat', lanes: ALL },
      // Su escolta, justo antes de despegar.
      { atMs: 48_000, kind: 'minstrel', lanes: [1, 3], level: 5 },
      { atMs: 50_000, kind: 'melissa', lanes: [2] },
      // Refuerzos, por si tarda: dejan de salir en cuanto cae.
      { atMs: 75_000, kind: 'copycat', lanes: ALL },
      { atMs: 95_000, kind: 'skipper', lanes: ALL },
      { atMs: 115_000, kind: 'copycatSpitter', lanes: ALL },
    ],
  },
];
