/**
 * Guion del brote 2, Elk Cloner (T-025, T-026): sus rondas, grupo a grupo. Lo junta `OUTBREAKS` (`outbreaks.ts`).
 */
import type { RoundScript } from '../../core/rounds';
import { ENEMY_LEVELS } from './enemies';
import { ALL_LANES as ALL } from './match';

/**
 * Las rondas del brote 2, el de Elk Cloner (T-026; L-01, L-07 y L-08 cerradas el 22 nov 2026 con la recomendacion): 8
 * rondas, porque el jugador ya sabe jugar y solo hay dos cosas nuevas. Empiezan con lo aprendido en el brote 1 (B-01) y
 * con el tope de nivel en 5, como el brote 1 (T-035; hasta entonces subia a 10, L-08). Un concepto por ronda (L-07): en la 1, los Copycat (y, desde T-067, subir de nivel); en
 * la 2, el escudo; en la 3, el Minstrel; de la 4 a la 7, mezcla y mas dificultad (los niveles suben de `mid` a `high`), y
 * en la 6 y la 7 Elk Cloner se prepara a la derecha y acelera a sus tropas, como Creeper. La 8 es el combate: primero su
 * escolta de acorazados de nivel 10 por los cinco carriles y dos Minstrel (L-06, para que las minas sigan sirviendo), y
 * detras el, por el centro; mientras vive llegan refuerzos, que dejan de salir en cuanto cae (`stepRound`). La simulacion
 * con bots que lo ajusta esta en `src/game/sim/` (`npm run sim`), y lo que dio, en `docs/specs/05-brote-2-elk-cloner.md`.
 * PROVISIONAL: se ajusta jugando.
 */
export const ELK_CLONER_ROUNDS: readonly RoundScript[] = [
  {
    // T-067: subir de nivel (antes en la ronda 2 del brote 1). Lo presenta Boxer, como en el brote 1: no es algo que
    // cree Patty (VT-03). Su tour empieza sembrando una disparadora, porque el tablero empieza vacio (B-02).
    unlocks: ['levelUp'],
    presenter: 'boxer',
    // T-035: el tope de nivel sigue en el 5 del brote 1 (antes subia a 10 aqui, L-08). Sube a 10 en el brote 5, con Patty.
    // El tablero empieza vacio (B-02): de uno en uno al principio, como en el brote 1, pero ya con nivel y con copias.
    levels: ENEMY_LEVELS.tables.early,
    groups: [
      { atMs: 3_000, kind: 'copycat', lanes: [2] },
      { atMs: 12_000, kind: 'copycat', lanes: [1] },
      { atMs: 20_000, kind: 'copycat', lanes: [3] },
      { atMs: 27_000, kind: 'copycat', lanes: [0, 4] },
      { atMs: 34_000, kind: 'copycatSpitter', lanes: [2] },
      { atMs: 40_000, kind: 'copycat', lanes: [1, 3] },
      { atMs: 47_000, kind: 'copycatArmored', lanes: [2] },
      { atMs: 54_000, kind: 'copycat', lanes: [0, 2, 4] },
      { atMs: 60_000, kind: 'copycatSpitter', lanes: [1, 3] },
      { atMs: 66_000, kind: 'copycat', lanes: ALL },
      { atMs: 74_000, kind: 'copycatArmored', lanes: [1, 3] },
    ],
  },
  {
    unlocks: ['shield'],
    levels: ENEMY_LEVELS.tables.mid,
    // Muchos escupidores: el muro les para los escupitajos antes de que lleguen a las disparadoras.
    groups: [
      { atMs: 3_000, kind: 'copycatSpitter', lanes: [2] },
      { atMs: 9_000, kind: 'copycat', lanes: [1, 3] },
      { atMs: 15_000, kind: 'copycatSpitter', lanes: [0, 4] },
      { atMs: 22_000, kind: 'copycatArmored', lanes: [2] },
      { atMs: 28_000, kind: 'copycatSpitter', lanes: [1, 3] },
      { atMs: 35_000, kind: 'copycat', lanes: [0, 2, 4] },
      { atMs: 42_000, kind: 'copycatSpitter', lanes: [0, 2, 4] },
      { atMs: 50_000, kind: 'copycatArmored', lanes: [1, 3] },
      { atMs: 57_000, kind: 'copycatSpitter', lanes: [1, 2, 3] },
      { atMs: 64_000, kind: 'copycat', lanes: ALL },
      { atMs: 72_000, kind: 'copycatArmored', lanes: [0, 4] },
      { atMs: 76_000, kind: 'copycatSpitter', lanes: [2] },
    ],
  },
  {
    unlocks: [],
    levels: ENEMY_LEVELS.tables.mid,
    // Llegan los Minstrel: sus versos cruzan el carril y solo los para un escudo.
    groups: [
      { atMs: 3_000, kind: 'copycatArmored', lanes: [0, 4] },
      { atMs: 6_000, kind: 'minstrel', lanes: [2] },
      { atMs: 12_000, kind: 'copycat', lanes: ALL },
      { atMs: 20_000, kind: 'minstrel', lanes: [1, 3] },
      { atMs: 26_000, kind: 'copycatArmored', lanes: [1, 2, 3] },
      { atMs: 34_000, kind: 'copycatSpitter', lanes: [0, 4] },
      { atMs: 40_000, kind: 'copycat', lanes: ALL },
      { atMs: 46_000, kind: 'minstrel', lanes: [0, 2, 4] },
      { atMs: 56_000, kind: 'copycatArmored', lanes: [0, 2, 4] },
      { atMs: 64_000, kind: 'copycat', lanes: ALL },
      { atMs: 70_000, kind: 'minstrel', lanes: [1, 3] },
      { atMs: 74_000, kind: 'copycatSpitter', lanes: [0, 1, 3, 4] },
      { atMs: 80_000, kind: 'copycat', lanes: [1, 2, 3] },
    ],
  },
  {
    unlocks: [],
    levels: ENEMY_LEVELS.tables.late,
    // Mezcla: acorazados que piden minas, Minstrel que piden escudos y escupidores que los desgastan.
    groups: [
      { atMs: 3_000, kind: 'copycat', lanes: [0, 2, 4] },
      { atMs: 8_000, kind: 'copycatArmored', lanes: [1, 3] },
      { atMs: 14_000, kind: 'minstrel', lanes: [0, 4] },
      { atMs: 20_000, kind: 'copycatSpitter', lanes: [2] },
      { atMs: 24_000, kind: 'copycat', lanes: ALL },
      { atMs: 32_000, kind: 'copycatArmored', lanes: [0, 2, 4] },
      { atMs: 38_000, kind: 'minstrel', lanes: [1, 3] },
      { atMs: 44_000, kind: 'copycatSpitter', lanes: [0, 4] },
      { atMs: 50_000, kind: 'copycat', lanes: [1, 2, 3] },
      { atMs: 52_000, kind: 'copycat', lanes: [1, 2, 3] },
      { atMs: 60_000, kind: 'copycatArmored', lanes: [1, 3] },
      { atMs: 64_000, kind: 'minstrel', lanes: [0, 2, 4] },
      { atMs: 72_000, kind: 'copycatSpitter', lanes: [1, 3] },
      { atMs: 78_000, kind: 'copycat', lanes: ALL },
      { atMs: 84_000, kind: 'copycatArmored', lanes: [0, 2, 4] },
    ],
  },
  {
    unlocks: [],
    levels: ENEMY_LEVELS.tables.late,
    // Dos oleadas por los cinco carriles, con Minstrel detras de cada una.
    groups: [
      { atMs: 3_000, kind: 'copycat', lanes: ALL },
      { atMs: 8_000, kind: 'minstrel', lanes: [1, 3] },
      { atMs: 12_000, kind: 'copycatArmored', lanes: [0, 2, 4] },
      { atMs: 18_000, kind: 'copycatSpitter', lanes: [1, 3] },
      { atMs: 24_000, kind: 'copycat', lanes: ALL },
      { atMs: 27_000, kind: 'copycat', lanes: ALL },
      { atMs: 34_000, kind: 'minstrel', lanes: [0, 2, 4] },
      { atMs: 40_000, kind: 'copycatArmored', lanes: [1, 3] },
      { atMs: 46_000, kind: 'copycatSpitter', lanes: [0, 2, 4] },
      { atMs: 54_000, kind: 'copycat', lanes: ALL },
      { atMs: 58_000, kind: 'copycatArmored', lanes: ALL },
      { atMs: 66_000, kind: 'minstrel', lanes: [1, 2, 3] },
      { atMs: 72_000, kind: 'copycatSpitter', lanes: [0, 4] },
      { atMs: 78_000, kind: 'copycat', lanes: ALL },
      { atMs: 81_000, kind: 'copycat', lanes: ALL },
      { atMs: 88_000, kind: 'copycatArmored', lanes: [1, 2, 3] },
    ],
  },
  {
    unlocks: [],
    haste: 1.15,
    bossPreparing: true,
    levels: ENEMY_LEVELS.tables.high,
    groups: [
      { atMs: 3_000, kind: 'copycat', lanes: ALL },
      { atMs: 6_000, kind: 'copycatArmored', lanes: [2] },
      { atMs: 9_000, kind: 'minstrel', lanes: [0, 4] },
      { atMs: 13_000, kind: 'copycatSpitter', lanes: [1, 3] },
      { atMs: 18_000, kind: 'copycat', lanes: ALL },
      { atMs: 22_000, kind: 'copycatArmored', lanes: [0, 4] },
      { atMs: 26_000, kind: 'minstrel', lanes: [1, 2, 3] },
      { atMs: 32_000, kind: 'copycat', lanes: ALL },
      { atMs: 35_000, kind: 'copycatSpitter', lanes: [0, 2, 4] },
      { atMs: 40_000, kind: 'copycatArmored', lanes: [1, 3] },
      { atMs: 46_000, kind: 'minstrel', lanes: [0, 4] },
      { atMs: 50_000, kind: 'copycat', lanes: ALL },
      { atMs: 53_000, kind: 'copycat', lanes: [1, 2, 3] },
      { atMs: 58_000, kind: 'copycatArmored', lanes: ALL },
      { atMs: 64_000, kind: 'copycatSpitter', lanes: [1, 3] },
      { atMs: 68_000, kind: 'minstrel', lanes: [0, 2, 4] },
      { atMs: 74_000, kind: 'copycat', lanes: ALL },
      { atMs: 77_000, kind: 'copycat', lanes: ALL },
      { atMs: 84_000, kind: 'copycatArmored', lanes: [0, 2, 4] },
      { atMs: 90_000, kind: 'copycatSpitter', lanes: ALL },
    ],
  },
  {
    unlocks: [],
    haste: 1.25,
    bossPreparing: true,
    levels: ENEMY_LEVELS.tables.high,
    groups: [
      { atMs: 3_000, kind: 'copycat', lanes: ALL },
      { atMs: 5_000, kind: 'copycatArmored', lanes: [1, 3] },
      { atMs: 8_000, kind: 'minstrel', lanes: [0, 2, 4] },
      { atMs: 12_000, kind: 'copycatSpitter', lanes: [1, 3] },
      { atMs: 16_000, kind: 'copycat', lanes: ALL },
      { atMs: 19_000, kind: 'copycatArmored', lanes: [0, 2, 4] },
      { atMs: 23_000, kind: 'minstrel', lanes: [1, 3] },
      { atMs: 27_000, kind: 'copycat', lanes: ALL },
      { atMs: 30_000, kind: 'copycatSpitter', lanes: [0, 2, 4] },
      { atMs: 34_000, kind: 'copycatArmored', lanes: ALL },
      { atMs: 40_000, kind: 'minstrel', lanes: [0, 2, 4] },
      { atMs: 44_000, kind: 'copycat', lanes: ALL },
      { atMs: 46_000, kind: 'copycat', lanes: ALL },
      { atMs: 52_000, kind: 'copycatSpitter', lanes: [1, 3] },
      { atMs: 55_000, kind: 'copycatArmored', lanes: [1, 2, 3] },
      { atMs: 60_000, kind: 'minstrel', lanes: ALL },
      { atMs: 66_000, kind: 'copycat', lanes: ALL },
      { atMs: 69_000, kind: 'copycatArmored', lanes: [0, 4] },
      { atMs: 74_000, kind: 'copycatSpitter', lanes: ALL },
      { atMs: 80_000, kind: 'copycat', lanes: ALL },
      { atMs: 83_000, kind: 'copycat', lanes: ALL },
      { atMs: 88_000, kind: 'copycatArmored', lanes: ALL },
      { atMs: 94_000, kind: 'minstrel', lanes: [1, 3] },
    ],
  },
  {
    unlocks: [],
    levels: ENEMY_LEVELS.tables.high,
    groups: [
      // L-06: su escolta, un acorazado de nivel 10 por carril (como la de Creeper) y dos Minstrel de nivel 10.
      { atMs: 2_000, kind: 'copycatArmored', lanes: ALL, level: 10, shout: 'escort' },
      { atMs: 4_000, kind: 'minstrel', lanes: [1, 3], level: 10 },
      { atMs: 6_000, kind: 'elkCloner', lanes: [2] },
      // Refuerzos mientras vive: dejan de salir en cuanto cae.
      { atMs: 26_000, kind: 'minstrel', lanes: [0, 4] },
      { atMs: 40_000, kind: 'copycatArmored', lanes: [1, 3] },
      { atMs: 54_000, kind: 'minstrel', lanes: [0, 2, 4] },
      { atMs: 70_000, kind: 'copycat', lanes: ALL },
      { atMs: 86_000, kind: 'minstrel', lanes: [1, 3] },
      { atMs: 100_000, kind: 'copycatArmored', lanes: [0, 2, 4] },
      { atMs: 116_000, kind: 'minstrel', lanes: ALL },
    ],
  },
];
