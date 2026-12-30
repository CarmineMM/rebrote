/**
 * Lo que suena con las monturas (T-119), sin Phaser ni Web Audio: `mountCue`, al parar algo o al romperse, lo piden `combatCues` y `roundCues`
 * (`cues.ts`).
 *
 * Lo que para no suena ademas contra la planta ni contra el suelo: no le ha dado. Los jefes si suenan al caer: pesan.
 */
import type { SfxId } from '../config/audio';
import { BOARD } from '../config/balance';
import type { MountHit } from '../core/mounts';
import type { SfxCue } from './cues';
import { panAt } from './voices';

export function mountCue({ cell, hp }: MountHit): SfxCue {
  const id: SfxId = hp > 0 ? 'umbrellaHit' : 'umbrellaBreak';
  return { id, pan: panAt(cell.col + 0.5, BOARD.columns) };
}
