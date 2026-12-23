/**
 * Guion PROVISIONAL del brote 8, Code Red (T-087): sus 8 rondas, la marea, con las oleadas que la forman (`tide`). Lo junta
 * `OUTBREAKS` (`outbreaks.ts`).
 *
 * OJO al traer al jefe (T-089): lo que sale sin decir su velocidad lleva la de su ronda (`RoundScript.haste`). El grupo de Code
 * Red tiene que llevar la suya (`haste`), o saldria con el +45 % de la ronda 8.
 */
import type { EnemyKind } from '../../core/combat';
import type { RoundGroup, RoundScript } from '../../core/rounds';
import { ALL_LANES as ALL } from './match';

/** Todas sus tropas son de nivel 5 desde la ronda 1 (Carmine, 22 dic 2026): nivel fijo en cada grupo, sin tabla. */
const LEVEL = 5;

/** Lo que Code Red acelera a sus tropas (CR-02, Carmine, 23 dic 2026): +25 % desde que se asoma y +45 % en las dos ultimas. */
const HASTE = { looming: 1.25, highTide: 1.45 } as const;

/** Una oleada: `kind` por los carriles `lanes` a los `atMs`, y otra vez cada `everyMs` hasta `times` veces. */
interface Wave {
  readonly atMs: number;
  readonly kind: EnemyKind;
  readonly lanes: readonly number[];
  readonly times?: number;
  readonly everyMs?: number;
}

/** Los grupos de una ronda a partir de sus oleadas, en el orden en que salen, todos de nivel 5. */
function tide(waves: readonly Wave[]): RoundGroup[] {
  return waves
    .flatMap(({ atMs, kind, lanes, times = 1, everyMs = 0 }) => Array.from({ length: times }, (_, i) => ({ atMs: atMs + i * everyMs, kind, lanes, level: LEVEL })))
    .sort((a, b) => a.atMs - b.atMs);
}

const CENTER = [1, 2, 3] as const;
const SIDES = [0, 4] as const;
const INNER = [1, 3] as const;
const ODD = [0, 2, 4] as const;

/**
 * Las rondas del brote 8, el de Code Red (T-087, CR-01): 8. Solo gusanos, acorazados y Bricks, todos de nivel 5, con su nombre y
 * el color de Code Red (`recruits`). Cuantos salen en cada ronda lo dice la tabla de `docs/specs/12-brote-8-code-red.md`: tres
 * rondas para aprender, tres con el jefe asomado a la derecha y dos de marea alta. La entrada es suave a proposito (CR-05).
 *
 * La marea castiga el cesped lleno: la sobrecarga vuelve desde la ronda 1, con su umbral (`overload` en `OUTBREAKS`, CR-03), y se
 * multiplica con lo que acelera el jefe. PROVISIONAL: ajustado con `npm run sim`.
 */
export const CODE_RED_ROUNDS: readonly RoundScript[] = [
  {
    // 17 gusanos sueltos en un minuto.
    unlocks: [],
    groups: tide([
      { atMs: 4_000, kind: 'worm', lanes: [2] },
      { atMs: 10_000, kind: 'worm', lanes: [0] },
      { atMs: 16_000, kind: 'worm', lanes: [4] },
      { atMs: 22_000, kind: 'worm', lanes: INNER },
      { atMs: 30_000, kind: 'worm', lanes: SIDES },
      { atMs: 38_000, kind: 'worm', lanes: [2] },
      { atMs: 44_000, kind: 'worm', lanes: INNER },
      { atMs: 52_000, kind: 'worm', lanes: SIDES },
      { atMs: 60_000, kind: 'worm', lanes: ALL },
    ]),
  },
  {
    // Los primeros acorazados: 19 gusanos y 5 acorazados.
    unlocks: [],
    groups: tide([
      { atMs: 4_000, kind: 'worm', lanes: INNER },
      { atMs: 10_000, kind: 'worm', lanes: [2] },
      { atMs: 14_000, kind: 'armored', lanes: [2] },
      { atMs: 20_000, kind: 'worm', lanes: SIDES },
      { atMs: 27_000, kind: 'armored', lanes: SIDES },
      { atMs: 32_000, kind: 'worm', lanes: CENTER },
      { atMs: 40_000, kind: 'worm', lanes: SIDES },
      { atMs: 46_000, kind: 'armored', lanes: INNER },
      { atMs: 52_000, kind: 'worm', lanes: INNER },
      { atMs: 58_000, kind: 'worm', lanes: SIDES },
      { atMs: 64_000, kind: 'worm', lanes: ALL },
    ]),
  },
  {
    // El primer Brick, por el centro: los gusanos que salen despues por su carril lo alcanzan y se ponen a cubierto. 36
    // gusanos, 4 acorazados y un Brick.
    unlocks: [],
    groups: tide([
      { atMs: 4_000, kind: 'worm', lanes: INNER },
      { atMs: 6_000, kind: 'brick', lanes: [2] },
      { atMs: 12_000, kind: 'worm', lanes: SIDES },
      { atMs: 17_000, kind: 'worm', lanes: [2], times: 2, everyMs: 3_000 },
      { atMs: 24_000, kind: 'worm', lanes: INNER, times: 2, everyMs: 3_000 },
      { atMs: 31_000, kind: 'armored', lanes: SIDES },
      { atMs: 34_000, kind: 'worm', lanes: ALL },
      { atMs: 42_000, kind: 'worm', lanes: SIDES, times: 3, everyMs: 3_000 },
      { atMs: 49_000, kind: 'armored', lanes: INNER },
      { atMs: 55_000, kind: 'worm', lanes: ALL, times: 3, everyMs: 5_000 },
    ]),
  },
  {
    // Code Red se asoma: Boxer cuenta quien fue (`story.lore.codeRed`) y todo va un 25 % mas deprisa. Oleadas por los cinco
    // carriles: 50 gusanos y 9 acorazados.
    unlocks: [],
    bossPreparing: true,
    haste: HASTE.looming,
    groups: tide([
      { atMs: 4_000, kind: 'worm', lanes: ALL },
      { atMs: 12_000, kind: 'worm', lanes: ALL, times: 2, everyMs: 5_000 },
      { atMs: 20_000, kind: 'armored', lanes: INNER },
      { atMs: 25_000, kind: 'worm', lanes: ALL, times: 2, everyMs: 5_000 },
      { atMs: 34_000, kind: 'armored', lanes: SIDES },
      { atMs: 40_000, kind: 'worm', lanes: ALL, times: 2, everyMs: 4_000 },
      { atMs: 48_000, kind: 'armored', lanes: ALL },
      { atMs: 54_000, kind: 'worm', lanes: ALL, times: 3, everyMs: 4_000 },
    ]),
  },
  {
    // Dos Bricks y oleadas dobles: 75 gusanos y 8 acorazados.
    unlocks: [],
    bossPreparing: true,
    haste: HASTE.looming,
    groups: tide([
      { atMs: 4_000, kind: 'worm', lanes: ALL },
      { atMs: 6_000, kind: 'brick', lanes: INNER },
      { atMs: 14_000, kind: 'worm', lanes: ALL, times: 2, everyMs: 1_000 },
      { atMs: 20_000, kind: 'armored', lanes: ODD },
      { atMs: 23_000, kind: 'worm', lanes: ALL, times: 2, everyMs: 1_000 },
      { atMs: 31_000, kind: 'worm', lanes: ALL, times: 3, everyMs: 1_000 },
      { atMs: 39_000, kind: 'armored', lanes: ALL },
      { atMs: 41_000, kind: 'worm', lanes: ALL, times: 3, everyMs: 1_000 },
      { atMs: 51_000, kind: 'worm', lanes: ALL, times: 4, everyMs: 1_000 },
    ]),
  },
  {
    // Bricks por fuera y por el centro: 95 gusanos y 24 acorazados.
    unlocks: [],
    bossPreparing: true,
    haste: HASTE.looming,
    groups: tide([
      { atMs: 4_000, kind: 'worm', lanes: ALL, times: 2, everyMs: 1_000 },
      { atMs: 7_000, kind: 'brick', lanes: SIDES },
      { atMs: 13_000, kind: 'armored', lanes: CENTER },
      { atMs: 16_000, kind: 'worm', lanes: ALL, times: 3, everyMs: 1_200 },
      { atMs: 24_000, kind: 'armored', lanes: ALL },
      { atMs: 26_000, kind: 'brick', lanes: [2] },
      { atMs: 28_000, kind: 'worm', lanes: ALL, times: 4, everyMs: 1_200 },
      { atMs: 36_000, kind: 'armored', lanes: ALL },
      { atMs: 38_000, kind: 'worm', lanes: ALL, times: 4, everyMs: 1_000 },
      { atMs: 46_000, kind: 'armored', lanes: ALL, times: 2, everyMs: 4_000 },
      { atMs: 47_000, kind: 'worm', lanes: ALL, times: 6, everyMs: 1_000 },
      { atMs: 56_000, kind: 'armored', lanes: [2] },
    ]),
  },
  {
    // La marea sube, un 45 % mas deprisa: oleadas triples. 115 gusanos y 36 acorazados.
    unlocks: [],
    bossPreparing: true,
    haste: HASTE.highTide,
    groups: tide([
      { atMs: 4_000, kind: 'worm', lanes: ALL, times: 3, everyMs: 2_000 },
      { atMs: 7_000, kind: 'brick', lanes: INNER },
      { atMs: 11_000, kind: 'armored', lanes: ALL },
      { atMs: 14_000, kind: 'worm', lanes: ALL, times: 5, everyMs: 2_000 },
      { atMs: 17_000, kind: 'armored', lanes: ALL, times: 2, everyMs: 4_000 },
      { atMs: 28_000, kind: 'worm', lanes: ALL, times: 7, everyMs: 2_000 },
      { atMs: 30_000, kind: 'brick', lanes: SIDES },
      { atMs: 33_000, kind: 'armored', lanes: ALL, times: 2, everyMs: 4_000 },
      { atMs: 45_000, kind: 'worm', lanes: ALL, times: 8, everyMs: 2_000 },
      { atMs: 48_000, kind: 'armored', lanes: ALL, times: 2, everyMs: 4_000 },
      { atMs: 60_000, kind: 'armored', lanes: [2] },
    ]),
  },
  {
    // La ultima: por ahora, la escolta sola (68 gusanos, 20 acorazados y dos Bricks). Code Red llega con T-089.
    unlocks: [],
    bossPreparing: true,
    haste: HASTE.highTide,
    groups: tide([
      { atMs: 4_000, kind: 'worm', lanes: ALL, times: 3, everyMs: 1_500 },
      { atMs: 7_000, kind: 'brick', lanes: INNER },
      { atMs: 12_000, kind: 'armored', lanes: ALL },
      { atMs: 16_000, kind: 'worm', lanes: ALL, times: 3, everyMs: 1_500 },
      { atMs: 25_000, kind: 'armored', lanes: ALL },
      { atMs: 28_000, kind: 'worm', lanes: ALL, times: 3, everyMs: 1_500 },
      { atMs: 37_000, kind: 'armored', lanes: ALL, times: 2, everyMs: 3_000 },
      { atMs: 41_000, kind: 'worm', lanes: ALL, times: 4, everyMs: 1_500 },
      { atMs: 49_000, kind: 'worm', lanes: CENTER },
    ]),
  },
];
