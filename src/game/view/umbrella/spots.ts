/**
 * Donde va el paraguas sobre cada pieza (T-119): `umbrellaSpot`, el centro del borde de su copa desde los pies de lo que cubre.
 *
 * Sin Phaser y con test. Va justo encima de la cabeza: tan bajo que no tape la cara de la planta del carril de detras, y tan alto que no tape
 * la medallita, el ojo ni las bocas de la suya. Medidas en pixeles de diseno, 160 por casilla.
 */
import type { FiringPiece } from '../../core/gadgets';
import type { ShooterCannons } from '../shooters/design';

export interface UmbrellaSpot {
  readonly x: number;
  /** Hacia arriba desde los pies. */
  readonly up: number;
}

export const UMBRELLA_SPOTS = {
  shooter: { 1: { x: -12, up: 122 }, 2: { x: -12, up: 128 }, 3: { x: -14, up: 136 } } as Readonly<Record<ShooterCannons, UmbrellaSpot>>,
  antiair: { x: 0, up: 148 } as UmbrellaSpot,
  crossbow: { x: -4, up: 118 } as UmbrellaSpot,
  slingshot: { x: 4, up: 146 } as UmbrellaSpot,
} as const;

export function umbrellaSpot(piece: FiringPiece): UmbrellaSpot {
  return piece.kind === 'shooter' ? UMBRELLA_SPOTS.shooter[piece.shooter.cannons] : UMBRELLA_SPOTS[piece.kind];
}
