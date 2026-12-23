/**
 * Guion del brote 9, Nimda (T-092): sus 8 rondas, la despedida de las tropas de los brotes 1 a 7, todavia sin puertas ni jefe. Lo
 * junta `OUTBREAKS` (`outbreaks.ts`).
 *
 * OJO: cada ronda se escribe en dos partes (`NIMDA_PLAN`): `doors`, lo que saldra por las puertas del cesped, con una tropa por
 * puerta en cada oleada, y `right`, lo que sale siempre por la derecha. Hasta T-093 no hay puertas y todo sale por la derecha.
 */
import type { EnemyKind } from '../../core/combat';
import type { LevelTable, RoundGroup, RoundScript } from '../../core/rounds';
import { ENEMY_LEVELS } from './enemies';
import { ALL_LANES as ALL } from './match';

/** Una oleada: `kind` por los carriles `lanes` a los `atMs`. */
interface Wave {
  readonly atMs: number;
  readonly kind: EnemyKind;
  readonly lanes: readonly number[];
}

/** Una ronda del brote 9: quien saldra por las puertas y quien por la derecha. */
export interface NimdaRound {
  /** Las puertas de la ronda: sus carriles (T-093 los elegira al azar) y lo que sueltan, una tropa por puerta en cada oleada. */
  readonly doors: { readonly lanes: readonly number[]; readonly waves: ReadonlyArray<Omit<Wave, 'lanes'>> };
  readonly right: readonly Wave[];
}

const CENTER = [1, 2, 3] as const;
const SIDES = [0, 4] as const;
const INNER = [1, 3] as const;
const ODD = [0, 2, 4] as const;

/**
 * Las rondas del brote 9, el de Nimda (T-092, NI-02): 8. Salen las doce tropas de los brotes 1 a 7, con su nombre y el color de
 * Nimda (`recruits`): es su despedida, porque en el 10 empiezan las de la ciudad. Cuantas salen en cada ronda, y cuantas por
 * puertas, lo dice la tabla de `docs/specs/14-brote-9-nimda.md`. PROVISIONAL.
 */
export const NIMDA_PLAN: readonly NimdaRound[] = [
  {
    // Gusanos y Copycat: 15, 4 por una puerta.
    doors: {
      lanes: [2],
      waves: [
        { atMs: 8_000, kind: 'worm' },
        { atMs: 20_000, kind: 'copycat' },
        { atMs: 32_000, kind: 'worm' },
        { atMs: 44_000, kind: 'copycat' },
      ],
    },
    right: [
      { atMs: 4_000, kind: 'worm', lanes: INNER },
      { atMs: 14_000, kind: 'copycat', lanes: SIDES },
      { atMs: 26_000, kind: 'worm', lanes: INNER },
      { atMs: 38_000, kind: 'copycat', lanes: SIDES },
      { atMs: 50_000, kind: 'worm', lanes: ODD },
    ],
  },
  {
    // Escupidores por las puertas y acorazados por la derecha: 24, 8 por dos puertas.
    doors: {
      lanes: INNER,
      waves: [
        { atMs: 8_000, kind: 'spitter' },
        { atMs: 20_000, kind: 'spitter' },
        { atMs: 34_000, kind: 'spitter' },
        { atMs: 48_000, kind: 'spitter' },
      ],
    },
    right: [
      { atMs: 4_000, kind: 'worm', lanes: ODD },
      { atMs: 14_000, kind: 'armored', lanes: [2] },
      { atMs: 18_000, kind: 'copycat', lanes: SIDES },
      { atMs: 26_000, kind: 'armored', lanes: SIDES },
      { atMs: 32_000, kind: 'copycatArmored', lanes: [2] },
      { atMs: 40_000, kind: 'worm', lanes: SIDES },
      { atMs: 46_000, kind: 'copycatArmored', lanes: SIDES },
      { atMs: 54_000, kind: 'armored', lanes: ODD },
    ],
  },
  {
    // El Minstrel por la derecha mientras se mira a las puertas: 28, 8 por dos puertas.
    doors: {
      lanes: SIDES,
      waves: [
        { atMs: 8_000, kind: 'copycat' },
        { atMs: 21_000, kind: 'spitter' },
        { atMs: 34_000, kind: 'copycat' },
        { atMs: 48_000, kind: 'spitter' },
      ],
    },
    right: [
      { atMs: 4_000, kind: 'worm', lanes: CENTER },
      { atMs: 12_000, kind: 'minstrel', lanes: [2] },
      { atMs: 18_000, kind: 'copycatSpitter', lanes: INNER },
      { atMs: 25_000, kind: 'worm', lanes: CENTER },
      { atMs: 30_000, kind: 'minstrel', lanes: INNER },
      { atMs: 38_000, kind: 'armored', lanes: CENTER },
      { atMs: 44_000, kind: 'minstrel', lanes: INNER },
      { atMs: 52_000, kind: 'copycatArmored', lanes: INNER },
      { atMs: 56_000, kind: 'worm', lanes: SIDES },
    ],
  },
  {
    // Los Lurker llegan ocultos por la derecha, y las puertas distraen: 27, 15 por tres puertas.
    doors: {
      lanes: ODD,
      waves: [
        { atMs: 6_000, kind: 'worm' },
        { atMs: 17_000, kind: 'copycat' },
        { atMs: 28_000, kind: 'worm' },
        { atMs: 39_000, kind: 'spitter' },
        { atMs: 50_000, kind: 'copycat' },
      ],
    },
    right: [
      { atMs: 4_000, kind: 'lurker', lanes: INNER },
      { atMs: 14_000, kind: 'lurkerArmored', lanes: [2] },
      { atMs: 22_000, kind: 'lurker', lanes: SIDES },
      { atMs: 32_000, kind: 'lurkerSpitter', lanes: INNER },
      { atMs: 42_000, kind: 'lurkerArmored', lanes: INNER },
      { atMs: 54_000, kind: 'lurker', lanes: CENTER },
    ],
  },
  {
    // El Skipper salta por encima de lo adelantado: 29, 12 por tres puertas.
    doors: {
      lanes: CENTER,
      waves: [
        { atMs: 8_000, kind: 'copycat' },
        { atMs: 21_000, kind: 'worm' },
        { atMs: 35_000, kind: 'copycatSpitter' },
        { atMs: 49_000, kind: 'copycat' },
      ],
    },
    right: [
      { atMs: 4_000, kind: 'skipper', lanes: [2] },
      { atMs: 13_000, kind: 'armored', lanes: INNER },
      { atMs: 18_000, kind: 'skipper', lanes: SIDES },
      { atMs: 27_000, kind: 'lurkerArmored', lanes: CENTER },
      { atMs: 32_000, kind: 'skipper', lanes: INNER },
      { atMs: 40_000, kind: 'minstrel', lanes: SIDES },
      { atMs: 46_000, kind: 'skipper', lanes: ODD },
      { atMs: 55_000, kind: 'copycatArmored', lanes: SIDES },
    ],
  },
  {
    // Un Brick por la derecha tapa el unico carril sin puerta, con tropas a cubierto detras: 32, 16 por las otras cuatro.
    doors: {
      lanes: [0, 1, 3, 4],
      waves: [
        { atMs: 8_000, kind: 'worm' },
        { atMs: 21_000, kind: 'spitter' },
        { atMs: 35_000, kind: 'copycat' },
        { atMs: 49_000, kind: 'worm' },
      ],
    },
    right: [
      { atMs: 4_000, kind: 'brick', lanes: [2] },
      { atMs: 12_000, kind: 'lurkerSpitter', lanes: INNER },
      { atMs: 14_000, kind: 'copycatSpitter', lanes: [2] },
      { atMs: 20_000, kind: 'armored', lanes: [2] },
      { atMs: 27_000, kind: 'skipper', lanes: SIDES },
      { atMs: 32_000, kind: 'copycatSpitter', lanes: [2] },
      { atMs: 41_000, kind: 'copycatArmored', lanes: INNER },
      { atMs: 46_000, kind: 'minstrel', lanes: [2] },
      { atMs: 54_000, kind: 'lurkerArmored', lanes: ALL },
    ],
  },
  {
    // Nimda se asoma y Boxer cuenta quien fue (`story.lore.nimda`). Las cinco puertas a la vez: 39, 25 por ellas, de ocho tipos.
    doors: {
      lanes: ALL,
      waves: [
        { atMs: 6_000, kind: 'copycat' },
        { atMs: 17_000, kind: 'worm' },
        { atMs: 29_000, kind: 'spitter' },
        { atMs: 41_000, kind: 'worm' },
        { atMs: 54_000, kind: 'copycat' },
      ],
    },
    right: [
      { atMs: 4_000, kind: 'armored', lanes: INNER },
      { atMs: 13_000, kind: 'skipper', lanes: ODD },
      { atMs: 23_000, kind: 'minstrel', lanes: INNER },
      { atMs: 34_000, kind: 'lurkerArmored', lanes: CENTER },
      { atMs: 47_000, kind: 'copycatArmored', lanes: SIDES },
      { atMs: 58_000, kind: 'lurkerArmored', lanes: SIDES },
    ],
  },
  {
    // La escolta de Nimda: ocho acorazados y dos Copycat, de nivel 9 (`ESCORT_LEVEL`). Sus puertas las abrira el (T-094).
    doors: { lanes: [], waves: [] },
    right: [
      { atMs: 4_000, kind: 'armored', lanes: ALL },
      { atMs: 12_000, kind: 'copycat', lanes: SIDES },
      { atMs: 18_000, kind: 'armored', lanes: CENTER },
    ],
  },
];

/**
 * Con que pesos sale cada nivel en las rondas 1 a 7 (NI-03, Carmine, 23 dic 2026): del 5 al 8, subiendo a lo largo del brote. No
 * estan en `ENEMY_LEVELS.tables`, que son las que tenian equivalente antes de 0.31.5. PROVISIONAL.
 */
const LEVELS: readonly LevelTable[] = [
  { 5: 1 },
  { 5: 1 },
  { 5: 2, 6: 1 },
  { 5: 1, 6: 1 },
  { 5: 2, 6: 2, 7: 1 },
  { 5: 1, 6: 2, 7: 1 },
  { 5: 2, 6: 2, 7: 1, 8: 1 },
];

/** La escolta del jefe, en la ultima ronda (NI-03). */
const ESCORT_LEVEL = 9;

/** Los grupos de una ronda, los de las puertas y los de la derecha, en el orden en que salen. */
function groupsOf({ doors, right }: NimdaRound, level?: number): RoundGroup[] {
  return [...doors.waves.map((wave) => ({ ...wave, lanes: doors.lanes })), ...right]
    .map((group) => (level === undefined ? group : { ...group, level }))
    .sort((a, b) => a.atMs - b.atMs);
}

/**
 * Las rondas del brote 9 para `OUTBREAKS`. Ninguna acelera a sus tropas. Las copias de los Copycat son del 2 al 4 en todas (NI-05,
 * Carmine, 23 dic 2026): sin tabla heredarian el nivel de quien las deja, hasta el 9. El jefe se asoma en la 7; la del combate no
 * lleva `bossPreparing`.
 */
export const NIMDA_ROUNDS: readonly RoundScript[] = NIMDA_PLAN.map((plan, index) => {
  const last = index === NIMDA_PLAN.length - 1;
  return {
    unlocks: [],
    copyLevels: ENEMY_LEVELS.copyTables.from2to4,
    ...(last ? {} : { levels: LEVELS[index] }),
    ...(index === NIMDA_PLAN.length - 2 ? { bossPreparing: true } : {}),
    groups: groupsOf(plan, last ? ESCORT_LEVEL : undefined),
  };
});
