/**
 * Las tres propuestas de Slammer, el Relampago (T-123, SM-11): `SLAMMER_DESIGNS`, para la galeria `/proposals/jefes.html`, y la que usa el juego
 * (`SLAMMER_DESIGN`). Cambiar de una a otra es cambiar esa linea.
 */
import type { EnemyKind } from '../../core/combat';
import { AVIATOR } from './aviatorArt';
import type { SlammerDesign } from './design';
import { FLEA } from './fleaArt';
import { WASP } from './waspArt';

export const SLAMMER_DESIGNS: readonly SlammerDesign[] = [AVIATOR, WASP, FLEA];

/** La que usa el juego: la A, elegida por Carmine viendo las tres (2 ene 2027). */
export const SLAMMER_DESIGN: SlammerDesign = AVIATOR;

/** Los que se pintan con `SlammerView`: el y sus copias. */
export type DiverKind = 'slammer' | 'slammerCopy';

export const isDiverKind = (kind: EnemyKind): kind is DiverKind => kind === 'slammer' || kind === 'slammerCopy';
