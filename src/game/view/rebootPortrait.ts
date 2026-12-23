/**
 * La foto de una silueta del reinicio (T-100) para su ficha: `fallenPieces` da sus piezas a `portrait.ts`, la tropa tumbada con el simbolo
 * de "en espera" encima. Aqui estan tambien las claves de sus texturas (`REBOOT_TEX`), que pinta `rebootTextures.ts`.
 */
import type { EnemyKind } from '../core/combat';
import type { Piece } from './portrait';
import { REBOOT_SIZE } from './rebootArt';

export const REBOOT_TEX = {
  shade: 'reboot-sasser-shade',
  lantern: (lit: boolean) => `reboot-lantern-${lit ? 'lit' : 'out'}`,
  standby: (spent: boolean) => `reboot-standby${spent ? '-spent' : ''}`,
  ring: 'reboot-risen-ring',
  fallen: (kind: EnemyKind) => `reboot-fallen-${kind}`,
} as const;

export function fallenPieces(kind: EnemyKind): Piece[] {
  const { fallen, standby } = REBOOT_SIZE;
  return [
    { key: REBOOT_TEX.fallen(kind), x: 0, y: -34, scale: 1, ox: fallen.cx / fallen.width, oy: fallen.cy / fallen.height, width: fallen.width, height: fallen.height },
    { key: REBOOT_TEX.standby(false), x: 0, y: -112, scale: 0.9, ox: 0.5, oy: 0.5, width: standby.width, height: standby.height },
  ];
}
