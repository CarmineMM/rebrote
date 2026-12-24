/**
 * Guion del brote 10, Sasser (T-099): sus 8 rondas, las primeras calles de la ciudad, con Capper, Lid, Sprayer y el Brick. Lo junta
 * `OUTBREAKS` (`outbreaks.ts`).
 *
 * Los reinicios de las rondas 5 a 7 (T-100) son la hora a la que Sasser empieza a contar (`reboots`). En la 8 entra el (T-101), y sus
 * cuentas las lleva su pelea (`rebootFight.ts`). OJO: el nivel del Brick no sale de la tabla de la ronda: va siempre
 * `BRICK_ABOVE` por encima de la tropa de mas nivel, porque el nivel 1 de la ciudad vale lo que el 5 de antes (T-098) y el es de antes.
 */
import type { EnemyKind } from '../../core/combat';
import type { LevelTable, RoundGroup, RoundScript } from '../../core/rounds';
import { ALL_LANES as ALL } from './match';

/** Una oleada: `kind` por los carriles `lanes` a los `atMs`. Con `level`, ese nivel en vez del de la ronda. */
interface Wave {
  readonly atMs: number;
  readonly kind: EnemyKind;
  readonly lanes: readonly number[];
  readonly level?: number;
  /** Lo que grita Sasser al sacarla: solo su escolta. */
  readonly shout?: 'escort';
}

/** Lo que el Brick va por encima de la tropa de mas nivel de su ronda (LC-03, SS-03). */
const BRICK_ABOVE = 4;

/** El nivel de los Lid de la escolta, en la ultima ronda (SS-03, Carmine, 23 dic 2026). */
const ESCORT_LEVEL = 4;

const CENTER = [1, 2, 3] as const;
const SIDES = [0, 4] as const;
const INNER = [1, 3] as const;
const ODD = [0, 2, 4] as const;
const OUTER = [0, 1, 3, 4] as const;

/** Una ronda: los pesos de sus niveles y sus oleadas, en orden, con cada Brick en su nivel. Ninguna acelera a sus tropas. */
function street(levels: LevelTable, waves: readonly Wave[], script: Partial<RoundScript> = {}): RoundScript {
  const brickLevel = Math.max(...Object.keys(levels).map(Number)) + BRICK_ABOVE;
  const groups: RoundGroup[] = waves.map((wave) => (wave.kind === 'brick' ? { ...wave, level: brickLevel } : wave));
  return { unlocks: [], levels, groups, ...script };
}

/**
 * Las rondas del brote 10, el de Sasser (T-099; SS-02 y SS-03, Carmine, 23 dic 2026): 8, del nivel 1 al 3. Hasta la 4, una tropa nueva
 * por ronda; desde la 5 Sasser se asoma. Cuantas salen en cada una lo dice la tabla de `docs/specs/15-brote-10-sasser.md`. Todo llega
 * por la derecha. PROVISIONAL.
 */
export const SASSER_ROUNDS: readonly RoundScript[] = [
  // Solo Capper, y al final en fila: 17.
  street({ 1: 1 }, [
    { atMs: 4_000, kind: 'capper', lanes: [2] },
    { atMs: 11_000, kind: 'capper', lanes: INNER },
    { atMs: 19_000, kind: 'capper', lanes: SIDES },
    { atMs: 28_000, kind: 'capper', lanes: INNER },
    { atMs: 38_000, kind: 'capper', lanes: ALL },
    { atMs: 52_000, kind: 'capper', lanes: ALL },
  ]),
  // Llega Lid: 17 Capper y 6 Lid.
  street({ 1: 2, 2: 1 }, [
    { atMs: 4_000, kind: 'capper', lanes: INNER },
    { atMs: 10_000, kind: 'lid', lanes: [2] },
    { atMs: 16_000, kind: 'capper', lanes: SIDES },
    { atMs: 23_000, kind: 'capper', lanes: CENTER },
    { atMs: 30_000, kind: 'lid', lanes: INNER },
    { atMs: 37_000, kind: 'capper', lanes: ALL },
    { atMs: 46_000, kind: 'lid', lanes: ODD },
    { atMs: 54_000, kind: 'capper', lanes: ALL },
  ]),
  // Llega Sprayer: 17 Capper, 4 Lid y 6 Sprayer.
  street({ 1: 1, 2: 1 }, [
    { atMs: 4_000, kind: 'capper', lanes: INNER },
    { atMs: 9_000, kind: 'sprayer', lanes: [2] },
    { atMs: 16_000, kind: 'capper', lanes: SIDES },
    { atMs: 22_000, kind: 'sprayer', lanes: SIDES },
    { atMs: 28_000, kind: 'lid', lanes: INNER },
    { atMs: 33_000, kind: 'capper', lanes: CENTER },
    { atMs: 40_000, kind: 'sprayer', lanes: CENTER },
    { atMs: 46_000, kind: 'capper', lanes: ALL },
    { atMs: 52_000, kind: 'lid', lanes: INNER },
    { atMs: 58_000, kind: 'capper', lanes: ALL },
  ]),
  // Un Brick por el centro y todas juntas: 20 Capper, 6 Lid, 7 Sprayer y el Brick.
  street({ 2: 1 }, [
    { atMs: 4_000, kind: 'capper', lanes: INNER },
    { atMs: 6_000, kind: 'brick', lanes: [2] },
    { atMs: 13_000, kind: 'capper', lanes: CENTER },
    { atMs: 19_000, kind: 'sprayer', lanes: INNER },
    { atMs: 24_000, kind: 'lid', lanes: SIDES },
    { atMs: 29_000, kind: 'capper', lanes: ALL },
    { atMs: 36_000, kind: 'sprayer', lanes: [2] },
    { atMs: 40_000, kind: 'lid', lanes: INNER },
    { atMs: 45_000, kind: 'capper', lanes: ALL },
    { atMs: 50_000, kind: 'sprayer', lanes: OUTER },
    { atMs: 54_000, kind: 'lid', lanes: INNER },
    { atMs: 59_000, kind: 'capper', lanes: ALL },
  ]),
  // Sasser se asoma y Boxer cuenta quien fue (`story.lore.sasser`): 25 Capper, 6 Lid y 6 Sprayer. El primer reinicio (T-100).
  street(
    { 2: 2, 3: 1 },
    [
      { atMs: 4_000, kind: 'capper', lanes: ALL },
      { atMs: 11_000, kind: 'lid', lanes: INNER },
      { atMs: 17_000, kind: 'sprayer', lanes: SIDES },
      { atMs: 22_000, kind: 'capper', lanes: ALL },
      { atMs: 29_000, kind: 'capper', lanes: ALL },
      { atMs: 34_000, kind: 'lid', lanes: SIDES },
      { atMs: 40_000, kind: 'sprayer', lanes: INNER },
      { atMs: 45_000, kind: 'capper', lanes: ALL },
      { atMs: 51_000, kind: 'lid', lanes: INNER },
      { atMs: 55_000, kind: 'sprayer', lanes: SIDES },
      { atMs: 60_000, kind: 'capper', lanes: ALL },
    ],
    { bossPreparing: true, reboots: [35_000] },
  ),
  // Dos Bricks, con tropas detras: 22 Capper, 8 Lid, 8 Sprayer y los Bricks. Dos reinicios.
  street(
    { 2: 1, 3: 1 },
    [
      { atMs: 4_000, kind: 'capper', lanes: ALL },
      { atMs: 6_000, kind: 'brick', lanes: INNER },
      { atMs: 13_000, kind: 'capper', lanes: INNER },
      { atMs: 17_000, kind: 'sprayer', lanes: INNER },
      { atMs: 22_000, kind: 'lid', lanes: ODD },
      { atMs: 28_000, kind: 'capper', lanes: ALL },
      { atMs: 34_000, kind: 'sprayer', lanes: CENTER },
      { atMs: 39_000, kind: 'lid', lanes: INNER },
      { atMs: 43_000, kind: 'capper', lanes: ALL },
      { atMs: 49_000, kind: 'sprayer', lanes: ODD },
      { atMs: 53_000, kind: 'lid', lanes: CENTER },
      { atMs: 58_000, kind: 'capper', lanes: ALL },
    ],
    { bossPreparing: true, reboots: [20_000, 45_000] },
  ),
  // La oleada grande, con tres Bricks: 30 Capper, 8 Lid, 8 Sprayer y los Bricks. Dos reinicios.
  street(
    { 3: 1 },
    [
      { atMs: 4_000, kind: 'capper', lanes: ALL },
      { atMs: 6_000, kind: 'brick', lanes: [2] },
      { atMs: 12_000, kind: 'capper', lanes: ALL },
      { atMs: 16_000, kind: 'sprayer', lanes: CENTER },
      { atMs: 21_000, kind: 'lid', lanes: ODD },
      { atMs: 26_000, kind: 'capper', lanes: ALL },
      { atMs: 29_000, kind: 'brick', lanes: SIDES },
      { atMs: 35_000, kind: 'capper', lanes: ALL },
      { atMs: 39_000, kind: 'sprayer', lanes: INNER },
      { atMs: 43_000, kind: 'lid', lanes: CENTER },
      { atMs: 48_000, kind: 'capper', lanes: ALL },
      { atMs: 52_000, kind: 'sprayer', lanes: ODD },
      { atMs: 57_000, kind: 'lid', lanes: INNER },
      { atMs: 62_000, kind: 'capper', lanes: ALL },
    ],
    { bossPreparing: true, reboots: [20_000, 45_000] },
  ),
  // La escolta, Sasser por el centro (T-101, SS-08) y los refuerzos: 15 Capper, 5 Lid de nivel 4 y 6 Sprayer.
  street({ 3: 1 }, [
    { atMs: 4_000, kind: 'capper', lanes: ALL, shout: 'escort' },
    { atMs: 6_000, kind: 'lid', lanes: CENTER, level: ESCORT_LEVEL },
    { atMs: 10_000, kind: 'sasser', lanes: [2] },
    { atMs: 20_000, kind: 'capper', lanes: ALL },
    { atMs: 28_000, kind: 'sprayer', lanes: INNER },
    { atMs: 35_000, kind: 'lid', lanes: [2], level: ESCORT_LEVEL },
    { atMs: 39_000, kind: 'sprayer', lanes: SIDES },
    { atMs: 46_000, kind: 'capper', lanes: ALL },
    { atMs: 53_000, kind: 'sprayer', lanes: INNER },
    { atMs: 62_000, kind: 'lid', lanes: [2], level: ESCORT_LEVEL },
  ]),
];
