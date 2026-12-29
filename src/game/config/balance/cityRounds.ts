/**
 * Lo comun de los guiones de la ciudad (T-099, T-109): como se escribe una ronda (`street`), los carriles de cada oleada y lo que el
 * Brick va por encima de las demas. Lo usan `sasserRounds.ts` y `blasterRounds.ts`.
 *
 * OJO: el nivel del Brick no sale de la tabla de la ronda: va siempre `BRICK_ABOVE` por encima de la tropa de mas nivel, porque el
 * nivel 1 de la ciudad vale lo que el 5 de antes (T-098) y el es de antes. Solo lo cambia una oleada con su `level`, como en Sasser.
 */
import type { EnemyKind } from '../../core/combat';
import type { LevelTable, RoundGroup, RoundScript } from '../../core/rounds';

/** Una oleada: `kind` por los carriles `lanes` a los `atMs`. Con `level`, ese nivel en vez del de la ronda. */
interface Wave {
  readonly atMs: number;
  readonly kind: EnemyKind;
  readonly lanes: readonly number[];
  readonly level?: number;
  /** Lo que grita el jefe al sacarla: solo su escolta. */
  readonly shout?: 'escort';
}

/**
 * Lo que el Brick va por encima de la tropa de mas nivel de su ronda (LC-03, SS-03, BL-02). Desde el brote 12, ademas, nunca baja del
 * nivel 10 (Carmine, 27 dic 2026; `docs/specs/mecanicas/enemigos.md`).
 */
const BRICK_ABOVE = 4;

export const CENTER = [1, 2, 3] as const;
export const SIDES = [0, 4] as const;
export const INNER = [1, 3] as const;
export const ODD = [0, 2, 4] as const;
export const OUTER = [0, 1, 3, 4] as const;

/** Una ronda: los pesos de sus niveles y sus oleadas, en orden, con cada Brick en su nivel. Ninguna acelera a sus tropas. */
export function street(levels: LevelTable, waves: readonly Wave[], script: Partial<RoundScript> = {}): RoundScript {
  const brickLevel = Math.max(...Object.keys(levels).map(Number)) + BRICK_ABOVE;
  const groups: RoundGroup[] = waves.map((wave) => (wave.kind === 'brick' ? { ...wave, level: wave.level ?? brickLevel } : wave));
  return { unlocks: [], levels, groups, ...script };
}
