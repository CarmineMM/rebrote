/**
 * Todas las cinematicas (T-049, ADR-0027) y los pintores de sus capas. Otra cinematica es su tabla (como `REBELLION`), su
 * arte y su entrada aqui: el reproductor no cambia.
 */
import type { CinematicArt } from './art';
import { EMPTY_PLANS_ART } from './emptyPlansArt';
import { EMPTY_TOWER } from './emptyTower';
import { EMPTY_TOWER_ART } from './emptyTowerArt';
import { HER_ART } from './herArt';
import { LEAVING } from './leaving';
import { LEAVING_ART } from './leavingArt';
import { REBELLION } from './rebellion';
import { REFUGE_ART } from './refugeArt';
import type { Cinematic } from './shots';

/** Los pintores de todas las capas de las cinematicas, por su nombre: una capa de una puede usar los de otra. */
export const CINEMATIC_ART: Readonly<Record<string, CinematicArt>> = {
  ...HER_ART,
  ...REFUGE_ART,
  ...LEAVING_ART,
  ...EMPTY_TOWER_ART,
  ...EMPTY_PLANS_ART,
};

/**
 * Las cinematicas, por la secuencia de la historia que cuentan (`CINEMATIC_STORIES` en `src/ui/story/stories.ts`): la
 * rebelion, al caer Creeper (T-049); la salida del refugio, al empezar el brote 5 (T-057), y la torre vacia, al caer Nimda
 * (T-096).
 */
export const CINEMATICS = { rebellion: REBELLION, leaving: LEAVING, emptyTower: EMPTY_TOWER } as const satisfies Readonly<Record<string, Cinematic>>;

export type CinematicId = keyof typeof CINEMATICS;

/** La cinematica de una secuencia de la historia, o null si es de viñetas. */
export function cinematicOf(story: string): Cinematic | null {
  return story in CINEMATICS ? CINEMATICS[story as CinematicId] : null;
}
