/**
 * Guion del brote 11, Blaster (T-109): sus 8 rondas, las calles de arriba, con las tropas de la ciudad y Spotter. Lo junta `OUTBREAKS`
 * (`outbreaks.ts`).
 *
 * Blaster (T-110) anda por las azoteas desde la 5, dispara una vez en la 6 y dos en la 7 (`roofShots`, BL-10) y sale en la 8. Sus
 * escuadras y sus refuerzos los lleva su pelea (`roofFight.ts`). El nivel del Brick lo pone `street` (`cityRounds.ts`).
 */
import type { RoundScript } from '../../core/rounds';
import { CENTER, INNER, OUTER, SIDES, street } from './cityRounds';
import { ALL_LANES as ALL } from './match';

/** El nivel de la escolta, en la ultima ronda: el unico sitio donde sale el 5 (BL-02, Carmine, 26 dic 2026). */
const ESCORT_LEVEL = 5;

/** Cuando sale Blaster en la ultima ronda, tras su escolta. */
const BOSS_AT_MS = 12_000;

/**
 * Las rondas del brote 11, el de Blaster (T-109; BL-02 y BL-03, Carmine, 26 dic 2026): 8, del nivel 1 al 4, y la escolta en el 5.
 * Cuantas salen en cada una lo dice la tabla de `docs/specs/16-brote-11-blaster.md`. Todo llega por la derecha. PROVISIONAL.
 */
export const BLASTER_ROUNDS: readonly RoundScript[] = [
  // Las de siempre: 17 Capper, 3 Lid y 3 Sprayer.
  street({ 1: 1 }, [
    { atMs: 4_000, kind: 'capper', lanes: [2] },
    { atMs: 10_000, kind: 'capper', lanes: INNER },
    { atMs: 16_000, kind: 'lid', lanes: [2] },
    { atMs: 21_000, kind: 'capper', lanes: SIDES },
    { atMs: 27_000, kind: 'sprayer', lanes: INNER },
    { atMs: 32_000, kind: 'capper', lanes: INNER },
    { atMs: 38_000, kind: 'lid', lanes: SIDES },
    { atMs: 43_000, kind: 'capper', lanes: ALL },
    { atMs: 49_000, kind: 'sprayer', lanes: [2] },
    { atMs: 55_000, kind: 'capper', lanes: ALL },
  ]),
  // Llega Spotter, uno solo y por el centro: 17 Capper, 3 Lid y 5 Spotter.
  street({ 1: 2, 2: 1 }, [
    { atMs: 4_000, kind: 'capper', lanes: INNER },
    { atMs: 10_000, kind: 'spotter', lanes: [2] },
    { atMs: 18_000, kind: 'capper', lanes: SIDES },
    { atMs: 24_000, kind: 'capper', lanes: CENTER },
    { atMs: 30_000, kind: 'lid', lanes: INNER },
    { atMs: 36_000, kind: 'spotter', lanes: INNER },
    { atMs: 42_000, kind: 'capper', lanes: ALL },
    { atMs: 48_000, kind: 'lid', lanes: [2] },
    { atMs: 52_000, kind: 'spotter', lanes: SIDES },
    { atMs: 58_000, kind: 'capper', lanes: ALL },
  ]),
  // Las dos que disparan, a la vez: 18 Capper, 3 Lid, 4 Sprayer y 5 Spotter.
  street({ 1: 1, 2: 2 }, [
    { atMs: 4_000, kind: 'capper', lanes: CENTER },
    { atMs: 10_000, kind: 'sprayer', lanes: INNER },
    { atMs: 16_000, kind: 'spotter', lanes: [2] },
    { atMs: 22_000, kind: 'capper', lanes: ALL },
    { atMs: 28_000, kind: 'lid', lanes: SIDES },
    { atMs: 33_000, kind: 'sprayer', lanes: SIDES },
    { atMs: 39_000, kind: 'spotter', lanes: INNER },
    { atMs: 44_000, kind: 'capper', lanes: ALL },
    { atMs: 49_000, kind: 'lid', lanes: [2] },
    { atMs: 53_000, kind: 'spotter', lanes: SIDES },
    { atMs: 58_000, kind: 'capper', lanes: ALL },
  ]),
  // Un Brick por el centro y un Spotter a cubierto detras: 19 Capper, 3 Lid, 3 Sprayer, 4 Spotter y el Brick.
  street({ 2: 1 }, [
    { atMs: 4_000, kind: 'capper', lanes: INNER },
    { atMs: 6_000, kind: 'brick', lanes: [2] },
    { atMs: 14_000, kind: 'spotter', lanes: [2] },
    { atMs: 19_000, kind: 'capper', lanes: SIDES },
    { atMs: 24_000, kind: 'sprayer', lanes: INNER },
    { atMs: 28_000, kind: 'capper', lanes: ALL },
    { atMs: 33_000, kind: 'lid', lanes: SIDES },
    { atMs: 37_000, kind: 'spotter', lanes: INNER },
    { atMs: 42_000, kind: 'capper', lanes: ALL },
    { atMs: 47_000, kind: 'sprayer', lanes: [2] },
    { atMs: 51_000, kind: 'lid', lanes: [2] },
    { atMs: 54_000, kind: 'spotter', lanes: [2] },
    { atMs: 58_000, kind: 'capper', lanes: ALL },
  ]),
  // Blaster ya anda por las azoteas y Boxer cuenta quien fue (`story.lore.blaster`): 20 Capper, 4 Lid, 5 Sprayer y 5 Spotter.
  street(
    { 3: 1 },
    [
      { atMs: 4_000, kind: 'capper', lanes: ALL },
      { atMs: 11_000, kind: 'lid', lanes: INNER },
      { atMs: 16_000, kind: 'sprayer', lanes: [2] },
      { atMs: 21_000, kind: 'capper', lanes: ALL },
      { atMs: 27_000, kind: 'spotter', lanes: [2] },
      { atMs: 32_000, kind: 'sprayer', lanes: INNER },
      { atMs: 37_000, kind: 'lid', lanes: SIDES },
      { atMs: 42_000, kind: 'capper', lanes: ALL },
      { atMs: 47_000, kind: 'spotter', lanes: SIDES },
      { atMs: 52_000, kind: 'sprayer', lanes: SIDES },
      { atMs: 56_000, kind: 'spotter', lanes: INNER },
      { atMs: 61_000, kind: 'capper', lanes: ALL },
    ],
    { bossPreparing: true },
  ),
  // Su primer disparo, a los 30 s. Otro Brick con su Spotter: 21 Capper, 4 Lid, 3 Sprayer, 5 Spotter y el Brick.
  street(
    { 3: 3, 4: 1 },
    [
      { atMs: 4_000, kind: 'capper', lanes: ALL },
      { atMs: 6_000, kind: 'brick', lanes: [2] },
      { atMs: 12_000, kind: 'capper', lanes: [2] },
      { atMs: 15_000, kind: 'spotter', lanes: [2] },
      { atMs: 21_000, kind: 'lid', lanes: INNER },
      { atMs: 26_000, kind: 'capper', lanes: ALL },
      { atMs: 33_000, kind: 'sprayer', lanes: CENTER },
      { atMs: 38_000, kind: 'spotter', lanes: INNER },
      { atMs: 43_000, kind: 'capper', lanes: ALL },
      { atMs: 48_000, kind: 'lid', lanes: SIDES },
      { atMs: 52_000, kind: 'spotter', lanes: SIDES },
      { atMs: 58_000, kind: 'capper', lanes: ALL },
    ],
    { bossPreparing: true, roofShots: [30_000] },
  ),
  // Dos disparos, a los 25 y a los 50 s. La oleada grande, con dos Bricks por el centro, uno tras otro y cada uno con un Spotter detras: 21 Capper, 4 Lid, 2 Sprayer, 6
  // Spotter y los Bricks. A la vez y por carriles distintos, el nivel base 6 caia mucho mas (T-109, spec 16).
  street(
    { 3: 2, 4: 1 },
    [
      { atMs: 4_000, kind: 'capper', lanes: ALL },
      { atMs: 6_000, kind: 'brick', lanes: [2] },
      { atMs: 13_000, kind: 'spotter', lanes: [2] },
      { atMs: 18_000, kind: 'capper', lanes: [2] },
      { atMs: 22_000, kind: 'lid', lanes: SIDES },
      { atMs: 27_000, kind: 'capper', lanes: ALL },
      { atMs: 31_000, kind: 'brick', lanes: [2] },
      { atMs: 36_000, kind: 'spotter', lanes: [2] },
      { atMs: 40_000, kind: 'sprayer', lanes: INNER },
      { atMs: 44_000, kind: 'capper', lanes: ALL },
      { atMs: 49_000, kind: 'lid', lanes: INNER },
      { atMs: 53_000, kind: 'spotter', lanes: OUTER },
      { atMs: 59_000, kind: 'capper', lanes: ALL },
    ],
    { bossPreparing: true, roofShots: [25_000, 50_000] },
  ),
  // Nada mas empezar, tres Bricks: el del centro, de nivel 9 (Carmine, 27 dic 2026), y los demas, del 8, como en la 6 y la 7. La escolta, toda de nivel 5: 5 Capper, 3 Lid y 2 Spotter. Tras ella, Blaster, y al rato, otros
  // cuatro Bricks, si sigue en pie. La tabla de la ronda es la de sus refuerzos.
  street({ 3: 1, 4: 1 }, [
    { atMs: 1_000, kind: 'brick', lanes: [2], level: 9 },
    { atMs: 1_000, kind: 'brick', lanes: INNER },
    { atMs: 4_000, kind: 'capper', lanes: ALL, level: ESCORT_LEVEL, shout: 'escort' },
    { atMs: 6_000, kind: 'lid', lanes: CENTER, level: ESCORT_LEVEL },
    { atMs: 10_000, kind: 'spotter', lanes: INNER, level: ESCORT_LEVEL },
    { atMs: BOSS_AT_MS, kind: 'blaster', lanes: [2] },
    { atMs: 40_000, kind: 'brick', lanes: OUTER },
  ]),
];
