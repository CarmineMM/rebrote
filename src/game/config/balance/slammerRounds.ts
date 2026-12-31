/**
 * Guion del brote 12, Slammer (T-121): sus 5 rondas, con la primera tropa que vuela. Lo junta `OUTBREAKS` (`outbreaks.ts`).
 *
 * OJO: no usa `street` (`cityRounds.ts`), que pone el Brick cuatro niveles por encima de su ronda: aqui saldrian del 15 al 17 y el tope es 13
 * (SM-07). Cada Brick lleva su nivel escrito. Slammer (T-123) saldra en la 5, a los 12 s; sus refuerzos los llevara su pelea.
 */
import type { RoundGroup, RoundScript } from '../../core/rounds';
import { CENTER, INNER, ODD, SIDES } from './cityRounds';
import { ALL_LANES as ALL } from './match';

/** El nivel de la escolta, en la ultima ronda: el unico sitio donde sale el 14 (SM-07, Carmine, 28 dic 2026). */
const ESCORT_LEVEL = 14;

/** Lo que corre el Brick de este brote respecto al de siempre: un 50 % mas (SM-04, Carmine, 31 dic 2026). PROVISIONAL. */
const BRICK_HASTE = 1.5;

/** Un Brick con prisa por el centro. */
const brick = (atMs: number, level: number): RoundGroup => ({ atMs, kind: 'brick', lanes: [2], level, haste: BRICK_HASTE });

/**
 * Las rondas del brote 12, el de Slammer (T-121; SM-02, SM-05 y SM-07, Carmine, 28 y 31 dic 2026): 5, porque se juega dos veces (T-124), del
 * nivel 10 al 13 y la escolta en el 14. Cuantas salen en cada una lo dice la tabla de `docs/specs/18-brote-12-slammer.md`. Todo llega por la
 * derecha, y las copias de los Copycat llevan el nivel de quien las deja. PROVISIONAL.
 */
export const SLAMMER_ROUNDS: readonly RoundScript[] = [
  // La antiaerea, que la crea Patty, y una sola Dropper, por el centro y con el carril ya sembrado: 12 gusanos, 3 acorazados y 5 Copycat.
  {
    unlocks: ['antiair'],
    presenter: 'patty',
    levels: { 10: 1 },
    groups: [
      { atMs: 4_000, kind: 'worm', lanes: [2] },
      { atMs: 9_000, kind: 'worm', lanes: INNER },
      { atMs: 15_000, kind: 'copycat', lanes: [2] },
      { atMs: 20_000, kind: 'armored', lanes: [2] },
      { atMs: 25_000, kind: 'worm', lanes: SIDES },
      { atMs: 30_000, kind: 'dropper', lanes: [2] },
      { atMs: 36_000, kind: 'copycat', lanes: INNER },
      { atMs: 42_000, kind: 'armored', lanes: INNER },
      { atMs: 47_000, kind: 'worm', lanes: INNER },
      { atMs: 53_000, kind: 'copycat', lanes: SIDES },
      { atMs: 59_000, kind: 'worm', lanes: ALL },
    ],
  },
  // Dos Dropper a la vez, por carriles distintos: 13 gusanos, 3 acorazados, 4 Copycat y 2 Skipper.
  {
    unlocks: [],
    levels: { 10: 1, 11: 1 },
    groups: [
      { atMs: 4_000, kind: 'worm', lanes: INNER },
      { atMs: 9_000, kind: 'copycat', lanes: SIDES },
      { atMs: 15_000, kind: 'skipper', lanes: [2] },
      { atMs: 21_000, kind: 'worm', lanes: CENTER },
      { atMs: 27_000, kind: 'armored', lanes: SIDES },
      { atMs: 33_000, kind: 'dropper', lanes: INNER },
      { atMs: 39_000, kind: 'worm', lanes: ODD },
      { atMs: 45_000, kind: 'copycat', lanes: INNER },
      { atMs: 50_000, kind: 'skipper', lanes: [2] },
      { atMs: 54_000, kind: 'armored', lanes: [2] },
      { atMs: 59_000, kind: 'worm', lanes: ALL },
    ],
  },
  // El paraguas, de Ada, con tres Dropper y un Brick por abajo: 15 gusanos, 4 acorazados, 3 Copycat y 2 Skipper.
  {
    unlocks: ['umbrella'],
    levels: { 11: 1 },
    groups: [
      { atMs: 4_000, kind: 'worm', lanes: CENTER },
      brick(6_000, 11),
      { atMs: 14_000, kind: 'copycat', lanes: [2] },
      { atMs: 19_000, kind: 'armored', lanes: INNER },
      { atMs: 25_000, kind: 'worm', lanes: SIDES },
      { atMs: 30_000, kind: 'dropper', lanes: INNER },
      { atMs: 36_000, kind: 'worm', lanes: ALL },
      { atMs: 42_000, kind: 'skipper', lanes: SIDES },
      { atMs: 47_000, kind: 'armored', lanes: SIDES },
      { atMs: 51_000, kind: 'copycat', lanes: INNER },
      { atMs: 55_000, kind: 'dropper', lanes: [2] },
      { atMs: 60_000, kind: 'worm', lanes: ALL },
    ],
  },
  // La oleada grande, con cinco Dropper, y Boxer cuenta quien fue Slammer (`story.lore.slammer`): 15 gusanos, 5 acorazados, 6 Copycat, 2 Skipper y el Brick.
  {
    unlocks: [],
    bossPreparing: true,
    levels: { 12: 1, 13: 1 },
    groups: [
      { atMs: 4_000, kind: 'worm', lanes: ALL },
      brick(6_000, 13),
      { atMs: 12_000, kind: 'copycat', lanes: SIDES },
      { atMs: 18_000, kind: 'dropper', lanes: INNER },
      { atMs: 23_000, kind: 'armored', lanes: INNER },
      { atMs: 29_000, kind: 'worm', lanes: ALL },
      { atMs: 35_000, kind: 'skipper', lanes: SIDES },
      { atMs: 40_000, kind: 'copycat', lanes: INNER },
      { atMs: 45_000, kind: 'dropper', lanes: ODD },
      { atMs: 50_000, kind: 'armored', lanes: ODD },
      { atMs: 56_000, kind: 'copycat', lanes: INNER },
      { atMs: 61_000, kind: 'worm', lanes: ALL },
    ],
  },
  // La escolta, toda de nivel 14: 5 gusanos, 1 acorazado y 2 Copycat. Y un Brick, del 13. La tabla de la ronda es la de los refuerzos de Slammer (T-123).
  {
    unlocks: [],
    levels: { 11: 1, 12: 1 },
    groups: [
      { atMs: 4_000, kind: 'worm', lanes: ALL, level: ESCORT_LEVEL },
      { atMs: 6_000, kind: 'armored', lanes: [2], level: ESCORT_LEVEL },
      { atMs: 9_000, kind: 'copycat', lanes: INNER, level: ESCORT_LEVEL },
      brick(16_000, 13),
    ],
  },
];
