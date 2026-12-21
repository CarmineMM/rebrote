/**
 * Guion del brote 5, Michelangelo (T-053, T-056): sus rondas, grupo a grupo. Lo junta `OUTBREAKS` (`outbreaks.ts`).
 */
import type { RoundScript } from '../../core/rounds';
import { ENEMY_LEVELS } from './enemies';
import { ALL_LANES as ALL } from './match';

/**
 * Las rondas del brote 5, el de Michelangelo (T-056; hasta entonces, un guion provisional de 3 rondas de T-053): 5, pocas y
 * largas (MI-02): la estatua aparece en la columna mas alejada, la 8, al empezar el ataque de la ronda 1 (T-061, MT-04), salta
 * una columna en cada cambio de ronda y empieza la ultima en la 4, con las cuatro primeras libres para sembrar. No trae tropas
 * nuevas (B5-01): vuelven las de los virus de arranque, la familia de Michelangelo (Elk Cloner y Brain), con su nombre y el
 * color de Michelangelo (`recruits`). Los gusanos no: Michelangelo no es un gusano. No desbloquea nada, y el tope de nivel de
 * las disparadoras sigue en 5 (Carmine, 9 dic 2026: hasta que diga el nuevo maximo). Sus tropas no bajan del nivel 2 y suben
 * ronda a ronda (MI-11: `from2to3`, `from2to4`, `from2to4Strong` y `high`); la escolta, el 5. En la 4 se prepara (Boxer cuenta quien
 * fue el de verdad) y en la 5, al final, despierta con su escolta. PROVISIONAL: ajustado con `npm run sim`.
 */
export const MICHELANGELO_ROUNDS: readonly RoundScript[] = [
  {
    // Los tres Copycat, que dejan su copia. La estatua aparece al empezar el ataque. Pocos a la vez: ya llegan del nivel 2.
    unlocks: [],
    quiet: true,
    levels: ENEMY_LEVELS.tables.from2to3,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: [2] },
      { atMs: 11_000, kind: 'copycat', lanes: [1] },
      { atMs: 16_000, kind: 'copycat', lanes: [3] },
      { atMs: 22_000, kind: 'copycat', lanes: [0, 4] },
      { atMs: 29_000, kind: 'copycatSpitter', lanes: [2] },
      { atMs: 35_000, kind: 'copycat', lanes: [1, 3] },
      { atMs: 42_000, kind: 'copycatArmored', lanes: [2] },
      { atMs: 48_000, kind: 'copycat', lanes: [0, 4] },
      { atMs: 54_000, kind: 'copycatSpitter', lanes: [1, 3] },
      { atMs: 61_000, kind: 'copycat', lanes: [0, 2, 4] },
      { atMs: 68_000, kind: 'copycatArmored', lanes: [1, 3] },
      { atMs: 75_000, kind: 'copycat', lanes: ALL },
    ],
  },
  {
    // El Minstrel y los tres Lurker, ocultos.
    unlocks: [],
    levels: ENEMY_LEVELS.tables.from2to4,
    groups: [
      { atMs: 4_000, kind: 'lurker', lanes: [2] },
      { atMs: 10_000, kind: 'copycat', lanes: [1, 3] },
      { atMs: 16_000, kind: 'minstrel', lanes: [2] },
      { atMs: 22_000, kind: 'lurker', lanes: [0, 4] },
      { atMs: 28_000, kind: 'lurkerSpitter', lanes: [1] },
      { atMs: 34_000, kind: 'copycat', lanes: [0, 2, 4] },
      { atMs: 40_000, kind: 'lurkerArmored', lanes: [3] },
      { atMs: 46_000, kind: 'lurker', lanes: [1, 3] },
      { atMs: 52_000, kind: 'minstrel', lanes: [0, 4] },
      { atMs: 58_000, kind: 'lurkerSpitter', lanes: [2] },
      { atMs: 64_000, kind: 'copycat', lanes: ALL },
      { atMs: 71_000, kind: 'lurkerArmored', lanes: [1, 3] },
      { atMs: 78_000, kind: 'lurker', lanes: [0, 2, 4] },
    ],
  },
  {
    // El Skipper, con todo lo demas.
    unlocks: [],
    levels: ENEMY_LEVELS.tables.from2to4Strong,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: [1, 2, 3] },
      { atMs: 10_000, kind: 'skipper', lanes: [2] },
      { atMs: 16_000, kind: 'lurker', lanes: [0, 4] },
      { atMs: 22_000, kind: 'copycatSpitter', lanes: [1, 3] },
      { atMs: 28_000, kind: 'skipper', lanes: [0] },
      { atMs: 33_000, kind: 'lurkerArmored', lanes: [2] },
      { atMs: 39_000, kind: 'copycat', lanes: ALL },
      { atMs: 45_000, kind: 'skipper', lanes: [4] },
      { atMs: 50_000, kind: 'minstrel', lanes: [1, 3] },
      { atMs: 56_000, kind: 'lurker', lanes: [0, 2, 4] },
      { atMs: 62_000, kind: 'copycatArmored', lanes: [1, 3] },
      { atMs: 68_000, kind: 'skipper', lanes: [1, 3] },
      { atMs: 74_000, kind: 'lurkerSpitter', lanes: [0, 4] },
      { atMs: 80_000, kind: 'copycat', lanes: ALL },
    ],
  },
  {
    // Michelangelo se prepara: todo mezclado. Boxer cuenta quien fue el de verdad (`bossPreparing`; la estatua ya esta en el
    // tablero, asi que no hay nadie preparandose a la derecha).
    unlocks: [],
    bossPreparing: true,
    levels: ENEMY_LEVELS.tables.high,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: [1, 2, 3] },
      { atMs: 10_000, kind: 'lurker', lanes: [0, 4] },
      { atMs: 16_000, kind: 'skipper', lanes: [2] },
      { atMs: 22_000, kind: 'copycatArmored', lanes: [1, 3] },
      { atMs: 28_000, kind: 'minstrel', lanes: [0, 4] },
      { atMs: 34_000, kind: 'lurkerSpitter', lanes: [2] },
      { atMs: 40_000, kind: 'copycat', lanes: ALL },
      { atMs: 46_000, kind: 'skipper', lanes: [0, 4] },
      { atMs: 52_000, kind: 'lurkerArmored', lanes: [1, 3] },
      { atMs: 58_000, kind: 'copycatSpitter', lanes: [0, 2, 4] },
      { atMs: 64_000, kind: 'lurker', lanes: [1, 2, 3] },
      { atMs: 70_000, kind: 'skipper', lanes: [1, 3] },
      { atMs: 76_000, kind: 'copycatArmored', lanes: [0, 4] },
      { atMs: 82_000, kind: 'copycat', lanes: ALL },
    ],
  },
  {
    // El combate: tropas y, al final, despierta con su escolta (MI-11: de nivel 5). Su carril en el guion no cuenta: despierta
    // donde esta.
    unlocks: [],
    levels: ENEMY_LEVELS.tables.high,
    groups: [
      { atMs: 4_000, kind: 'copycat', lanes: [1, 2, 3] },
      { atMs: 10_000, kind: 'lurker', lanes: [0, 4] },
      { atMs: 16_000, kind: 'skipper', lanes: [2] },
      { atMs: 22_000, kind: 'copycatArmored', lanes: [1, 3] },
      { atMs: 28_000, kind: 'minstrel', lanes: [0, 4] },
      { atMs: 34_000, kind: 'lurkerSpitter', lanes: [1, 2, 3] },
      { atMs: 40_000, kind: 'copycat', lanes: ALL },
      // Su escolta, con su grito: un Lurker acorazado de nivel 5 en los carriles 0, 2 y 4, y dos Minstrel de nivel 5.
      { atMs: 50_000, kind: 'lurkerArmored', lanes: [0, 2, 4], level: 5, shout: 'escort' },
      { atMs: 52_000, kind: 'minstrel', lanes: [1, 3], level: 5 },
      { atMs: 54_000, kind: 'michelangelo', lanes: [2] },
      // Refuerzos, por si tarda: dejan de salir en cuanto cae.
      { atMs: 75_000, kind: 'copycat', lanes: ALL },
      { atMs: 95_000, kind: 'lurker', lanes: ALL },
      { atMs: 115_000, kind: 'skipper', lanes: ALL },
    ],
  },
];
