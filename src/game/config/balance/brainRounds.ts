/**
 * Guion del brote 3, Brain (T-038, T-039): sus rondas, grupo a grupo. Lo junta `OUTBREAKS` (`outbreaks.ts`).
 */
import type { RoundScript } from '../../core/rounds';
import { ENEMY_LEVELS } from './enemies';
import { ALL_LANES as ALL } from './match';

/**
 * Las rondas del brote 3, el de Brain (T-039; diseno en docs/specs/06-brote-3-brain.md): 8, como el brote 2, con un concepto
 * por ronda. En la 1, los Lurker ocultos (niveles `early`, como la 1 del brote 2: T-038); en la 2, infundir el escudo (T-037,
 * lo anuncia Patty, ES-01), con muchos escupidores; en la 3, el Skipper, de uno en uno; en la 4, mezcla de acorazados
 * ocultos y Skipper; en la 5, dos oleadas por los cinco carriles; en la 6 y la 7 Brain se prepara a la derecha y acelera a
 * sus tropas, como Elk Cloner; y la 8 es el combate: su escolta (BR-07, un Lurker acorazado oculto de nivel 10 por carril y
 * dos Skipper de nivel 10), el por el centro y, mientras vive, refuerzos. Misma banda de niveles que el brote 2: ninguna
 * tropa pasa del 9, solo la escolta lleva el 10. La simulacion que lo ajusta esta en `src/game/sim/` (`npm run sim`).
 * PROVISIONAL: se ajusta jugando.
 */
export const BRAIN_ROUNDS: readonly RoundScript[] = [
  {
    // Los Lurker, ocultos: las plantas tardan en verlos; las minas y el hielo los descubren. La de T-038, que `npm run sim`
    // pasaba siempre: con los grupos del brote 2, mas largos y con mas acorazados, el bot perdia aqui (solo se les dispara
    // en las ultimas casillas).
    unlocks: [],
    levels: ENEMY_LEVELS.tables.early,
    groups: [
      { atMs: 3_000, kind: 'lurker', lanes: [2] },
      { atMs: 10_000, kind: 'lurker', lanes: [1] },
      { atMs: 16_000, kind: 'lurker', lanes: [3] },
      { atMs: 22_000, kind: 'lurkerSpitter', lanes: [2] },
      { atMs: 28_000, kind: 'lurker', lanes: [0, 4] },
      { atMs: 34_000, kind: 'lurker', lanes: [1, 3] },
      { atMs: 40_000, kind: 'lurkerSpitter', lanes: [0, 4] },
      { atMs: 46_000, kind: 'lurker', lanes: [2] },
      { atMs: 52_000, kind: 'lurker', lanes: ALL },
      { atMs: 60_000, kind: 'lurker', lanes: [1, 2, 3] },
      { atMs: 66_000, kind: 'lurkerSpitter', lanes: [1, 3] },
    ],
  },
  {
    // Muchos escupidores: el muro les para los escupitajos antes de que lleguen a las disparadoras.
    unlocks: [],
    levels: ENEMY_LEVELS.tables.early,
    groups: [
      { atMs: 3_000, kind: 'lurkerSpitter', lanes: [2] },
      { atMs: 9_000, kind: 'lurker', lanes: [1, 3] },
      { atMs: 15_000, kind: 'lurkerSpitter', lanes: [0, 4] },
      { atMs: 22_000, kind: 'lurkerArmored', lanes: [2] },
      { atMs: 28_000, kind: 'lurkerSpitter', lanes: [1, 3] },
      { atMs: 35_000, kind: 'lurker', lanes: [0, 2, 4] },
      { atMs: 42_000, kind: 'lurkerSpitter', lanes: [0, 2, 4] },
      { atMs: 50_000, kind: 'lurkerArmored', lanes: [1, 3] },
      { atMs: 57_000, kind: 'lurkerSpitter', lanes: [1, 2, 3] },
      { atMs: 64_000, kind: 'lurker', lanes: ALL },
      { atMs: 72_000, kind: 'lurkerArmored', lanes: [0, 4] },
      { atMs: 76_000, kind: 'lurkerSpitter', lanes: [2] },
    ],
  },
  {
    // Llega el Skipper, de uno en uno: solo lo para un escudo, y en tierra es fragil.
    unlocks: [],
    levels: ENEMY_LEVELS.tables.mid,
    groups: [
      { atMs: 3_000, kind: 'lurkerArmored', lanes: [0, 4] },
      { atMs: 6_000, kind: 'skipper', lanes: [2] },
      { atMs: 12_000, kind: 'lurker', lanes: ALL },
      { atMs: 20_000, kind: 'skipper', lanes: [1] },
      { atMs: 26_000, kind: 'lurkerArmored', lanes: [1, 2, 3] },
      { atMs: 30_000, kind: 'skipper', lanes: [3] },
      { atMs: 34_000, kind: 'lurkerSpitter', lanes: [0, 4] },
      { atMs: 40_000, kind: 'lurker', lanes: ALL },
      { atMs: 46_000, kind: 'skipper', lanes: [0] },
      { atMs: 52_000, kind: 'skipper', lanes: [4] },
      { atMs: 56_000, kind: 'lurkerArmored', lanes: [0, 2, 4] },
      { atMs: 64_000, kind: 'lurker', lanes: ALL },
      { atMs: 70_000, kind: 'skipper', lanes: [1, 3] },
      { atMs: 74_000, kind: 'lurkerSpitter', lanes: [0, 1, 3, 4] },
      { atMs: 80_000, kind: 'lurker', lanes: [1, 2, 3] },
    ],
  },
  {
    // Mezcla: acorazados ocultos que piden minas y Skipper que piden escudos. Llega arrancar (T-046): mover un escudo o
    // cambiar de elemento cuesta la mitad de lo gastado.
    unlocks: ['uproot'],
    levels: ENEMY_LEVELS.tables.mid,
    groups: [
      { atMs: 3_000, kind: 'lurker', lanes: [0, 2, 4] },
      { atMs: 8_000, kind: 'lurkerArmored', lanes: [1, 3] },
      { atMs: 14_000, kind: 'skipper', lanes: [0, 4] },
      { atMs: 20_000, kind: 'lurkerSpitter', lanes: [2] },
      { atMs: 24_000, kind: 'lurker', lanes: ALL },
      { atMs: 32_000, kind: 'lurkerArmored', lanes: [0, 2, 4] },
      { atMs: 38_000, kind: 'skipper', lanes: [1, 3] },
      { atMs: 44_000, kind: 'lurkerSpitter', lanes: [0, 4] },
      { atMs: 50_000, kind: 'lurker', lanes: [1, 2, 3] },
      { atMs: 52_000, kind: 'lurker', lanes: [1, 2, 3] },
      { atMs: 60_000, kind: 'lurkerArmored', lanes: [1, 3] },
      { atMs: 64_000, kind: 'skipper', lanes: [0, 2, 4] },
      { atMs: 72_000, kind: 'lurkerSpitter', lanes: [1, 3] },
      { atMs: 78_000, kind: 'lurker', lanes: ALL },
      { atMs: 84_000, kind: 'lurkerArmored', lanes: [0, 2, 4] },
    ],
  },
  {
    // Dos oleadas por los cinco carriles, con Skipper detras de cada una: una puerta en cada carril.
    unlocks: [],
    levels: ENEMY_LEVELS.tables.late,
    groups: [
      { atMs: 3_000, kind: 'lurker', lanes: ALL },
      { atMs: 8_000, kind: 'skipper', lanes: [1, 3] },
      { atMs: 12_000, kind: 'lurkerArmored', lanes: [0, 2, 4] },
      { atMs: 18_000, kind: 'lurkerSpitter', lanes: [1, 3] },
      { atMs: 24_000, kind: 'lurker', lanes: ALL },
      { atMs: 27_000, kind: 'lurker', lanes: ALL },
      { atMs: 34_000, kind: 'skipper', lanes: [0, 2, 4] },
      { atMs: 40_000, kind: 'lurkerArmored', lanes: [1, 3] },
      { atMs: 46_000, kind: 'lurkerSpitter', lanes: [0, 2, 4] },
      { atMs: 54_000, kind: 'lurker', lanes: ALL },
      { atMs: 58_000, kind: 'lurkerArmored', lanes: ALL },
      { atMs: 66_000, kind: 'skipper', lanes: [1, 2, 3] },
      { atMs: 72_000, kind: 'lurkerSpitter', lanes: [0, 4] },
      { atMs: 78_000, kind: 'lurker', lanes: ALL },
      { atMs: 81_000, kind: 'lurker', lanes: ALL },
      { atMs: 88_000, kind: 'lurkerArmored', lanes: [1, 2, 3] },
    ],
  },
  {
    // Brain se prepara: todo un 15 % mas rapido. Boxer cuenta quien fue Brain. T-037: infundir el escudo (desde el
    // 24 nov 2026 en esta ronda; antes, en la 2).
    unlocks: ['shieldInfuse'],
    haste: 1.15,
    bossPreparing: true,
    levels: ENEMY_LEVELS.tables.late,
    groups: [
      { atMs: 3_000, kind: 'lurker', lanes: ALL },
      { atMs: 6_000, kind: 'lurkerArmored', lanes: [2] },
      { atMs: 9_000, kind: 'skipper', lanes: [0, 4] },
      { atMs: 13_000, kind: 'lurkerSpitter', lanes: [1, 3] },
      { atMs: 18_000, kind: 'lurker', lanes: ALL },
      { atMs: 22_000, kind: 'lurkerArmored', lanes: [0, 4] },
      { atMs: 26_000, kind: 'skipper', lanes: [1, 2, 3] },
      { atMs: 32_000, kind: 'lurker', lanes: ALL },
      { atMs: 35_000, kind: 'lurkerSpitter', lanes: [0, 2, 4] },
      { atMs: 40_000, kind: 'lurkerArmored', lanes: [1, 3] },
      { atMs: 46_000, kind: 'skipper', lanes: [0, 4] },
      { atMs: 50_000, kind: 'lurker', lanes: ALL },
      { atMs: 53_000, kind: 'lurker', lanes: [1, 2, 3] },
      { atMs: 58_000, kind: 'lurkerArmored', lanes: ALL },
      { atMs: 64_000, kind: 'lurkerSpitter', lanes: [1, 3] },
      { atMs: 68_000, kind: 'skipper', lanes: [0, 2, 4] },
      { atMs: 74_000, kind: 'lurker', lanes: ALL },
      { atMs: 77_000, kind: 'lurker', lanes: ALL },
      { atMs: 84_000, kind: 'lurkerArmored', lanes: [0, 2, 4] },
      { atMs: 90_000, kind: 'lurkerSpitter', lanes: ALL },
    ],
  },
  {
    // Mas tropas y mas rapidas (+25 %), con Skipper por los cinco carriles: hay que llegar con los cinco cerrados.
    unlocks: [],
    haste: 1.25,
    bossPreparing: true,
    levels: ENEMY_LEVELS.tables.high,
    groups: [
      { atMs: 3_000, kind: 'lurker', lanes: ALL },
      { atMs: 5_000, kind: 'lurkerArmored', lanes: [1, 3] },
      { atMs: 8_000, kind: 'skipper', lanes: [0, 2, 4] },
      { atMs: 12_000, kind: 'lurkerSpitter', lanes: [1, 3] },
      { atMs: 16_000, kind: 'lurker', lanes: ALL },
      { atMs: 19_000, kind: 'lurkerArmored', lanes: [0, 2, 4] },
      { atMs: 23_000, kind: 'skipper', lanes: [1, 3] },
      { atMs: 27_000, kind: 'lurker', lanes: ALL },
      { atMs: 30_000, kind: 'lurkerSpitter', lanes: [0, 2, 4] },
      { atMs: 34_000, kind: 'lurkerArmored', lanes: ALL },
      { atMs: 40_000, kind: 'skipper', lanes: [0, 2, 4] },
      { atMs: 44_000, kind: 'lurker', lanes: ALL },
      { atMs: 46_000, kind: 'lurker', lanes: ALL },
      { atMs: 52_000, kind: 'lurkerSpitter', lanes: [1, 3] },
      { atMs: 55_000, kind: 'lurkerArmored', lanes: [1, 2, 3] },
      { atMs: 60_000, kind: 'skipper', lanes: ALL },
      { atMs: 66_000, kind: 'lurker', lanes: ALL },
      { atMs: 69_000, kind: 'lurkerArmored', lanes: [0, 4] },
      { atMs: 74_000, kind: 'lurkerSpitter', lanes: ALL },
      { atMs: 80_000, kind: 'lurker', lanes: ALL },
      { atMs: 83_000, kind: 'lurker', lanes: ALL },
      { atMs: 88_000, kind: 'lurkerArmored', lanes: ALL },
      { atMs: 94_000, kind: 'skipper', lanes: [1, 3] },
    ],
  },
  {
    unlocks: [],
    levels: ENEMY_LEVELS.tables.high,
    groups: [
      // BR-07: su escolta, un Lurker acorazado oculto de nivel 10 por carril y dos Skipper de nivel 10, con su grito.
      { atMs: 2_000, kind: 'lurkerArmored', lanes: ALL, level: 10, shout: 'escort' },
      { atMs: 4_000, kind: 'skipper', lanes: [1, 3], level: 10 },
      { atMs: 6_000, kind: 'brain', lanes: [2] },
      // Refuerzos mientras vive: dejan de salir en cuanto cae.
      { atMs: 24_000, kind: 'skipper', lanes: [0, 4] },
      { atMs: 36_000, kind: 'lurkerArmored', lanes: [1, 3] },
      { atMs: 48_000, kind: 'skipper', lanes: [0, 2, 4] },
      { atMs: 62_000, kind: 'lurker', lanes: ALL },
      { atMs: 76_000, kind: 'skipper', lanes: [1, 3] },
      { atMs: 90_000, kind: 'lurkerArmored', lanes: [0, 2, 4] },
      { atMs: 104_000, kind: 'skipper', lanes: ALL },
    ],
  },
];
