/**
 * Todas las formas de la disparadora: la de siempre, las tres del rediseno (T-016) y los tres injertos (T-071). Solo lo
 * usan las galerias de desarrollo (`/proposals/disparadoras.html` y `/proposals/injertos.html`) y los tests: el juego
 * importa solo la activa (`SHOOTER` en `shooterShape.ts`), asi que las demas no entran en `npm run build`.
 */
import { BULB_SHOOTER } from './bulb';
import { CACTUS_SHOOTER } from './cactus';
import { CASING_SHOOTER } from './casing';
import type { ShooterDesign } from './design';
import { LEGACY_SHOOTER } from './legacy';
import { PIPES_SHOOTER } from './pipes';
import { POD_SHOOTER } from './pod';
import { WATERING_CAN_SHOOTER } from './wateringCan';

/** Las propuestas del rediseno (X-01): a) brote, b) cactus, c) vaina. */
export const SHOOTER_PROPOSALS: readonly ShooterDesign[] = [BULB_SHOOTER, CACTUS_SHOOTER, POD_SHOOTER];

/** Las formas de la galeria del rediseno (T-016): la de antes y sus tres propuestas. */
export const REDESIGN_SHOOTERS: readonly ShooterDesign[] = [LEGACY_SHOOTER, ...SHOOTER_PROPOSALS];

/** Los injertos (T-071, IJ-01): a) regadera, b) tuberia, c) carcasa. Sin cara (IJ-02). */
export const GRAFT_SHOOTERS: readonly ShooterDesign[] = [WATERING_CAN_SHOOTER, PIPES_SHOOTER, CASING_SHOOTER];

export const SHOOTER_DESIGNS: readonly ShooterDesign[] = [...REDESIGN_SHOOTERS, ...GRAFT_SHOOTERS];
