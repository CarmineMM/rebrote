/**
 * Lo que suena con la antiaerea (T-118), sin Phaser ni Web Audio: `jetCue`, al lanzar el chorro y al dar, lo pide `combatCues` (`cues.ts`).
 *
 * Sembrarla suena como cualquier planta. El chorro que se queda sin blanco no suena: no ha dado a nada. Lo que tumba suena a lo suyo: Dropper,
 * a sus tuercas por el suelo (`dropperFall`).
 */
import type { SfxId } from '../config/audio';
import { BOARD } from '../config/balance';
import type { CombatEvent } from '../core/combatEvents';
import type { SfxCue } from './cues';
import { panAt } from './voices';

type JetEvent = Extract<CombatEvent, { type: 'jetShot' | 'jetHit' }>;

const at = (id: SfxId, x: number): SfxCue => ({ id, pan: panAt(x, BOARD.columns) });

export function jetCue(event: JetEvent): SfxCue {
  return event.type === 'jetShot' ? at('cucumberSquirt', event.cell.col + 0.5) : at('jetHit', event.at.x);
}
