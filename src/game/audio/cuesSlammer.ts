/**
 * Lo que suena con los picados de Slammer y de sus copias (T-123), sin Phaser ni Web Audio. `diveCue`, con cada evento, lo pide `combatCues` (`cues.ts`);
 * `slammerRage` (se enfurece) y `slammerFlies` (cruza el cielo en la ronda en que se prepara), `DiveStage`, porque salen del estado.
 *
 * El silbido de caer es el aviso: dura lo que la sombra y suena desde su casilla. Rebotar y aplastar no se parecen en nada: un muelle alegre y un golpe
 * seco. Lo que para el paraguas suena ademas a chapa (`mountCue`), y lo que se pierde, con su `plantDestroyed`. Una copia que se rompe no suena aparte:
 * es una tropa que cae.
 */
import type { SfxId } from '../config/audio';
import { BOARD } from '../config/balance';
import type { Enemy } from '../core/combat';
import type { CombatEvent } from '../core/combatEvents';
import { isDiveEnraged, type DiveHit, type SlammerPass } from '../core/diveFight';
import type { SfxCue } from './cues';
import { panAt } from './voices';

const at = (id: SfxId, x: number): SfxCue => ({ id, pan: panAt(x, BOARD.columns) });

const HIT: Readonly<Record<DiveHit, SfxId | null>> = { bounced: 'slammerBounce', broken: null, crushed: 'slammerCrush', hurt: 'slammerHit', missed: 'slammerHit' };

type DiveEvent = Extract<CombatEvent, { readonly type: 'diveWarned' | 'dived' | 'diveDowned' | 'diveRose' }>;

export function diveCue(event: DiveEvent): SfxCue[] {
  if (event.type === 'diveWarned') return [at('slammerDive', event.target.col + 0.5)];
  if (event.type === 'diveDowned') return [at('slammerBounce', event.at.x)];
  if (event.type === 'diveRose') return [at('slammerRise', event.at.x)];
  const id = HIT[event.hit];
  return id ? [at(id, event.cell.col + 0.5)] : [];
}

/** Se enfurece: desde ahora se lanza antes y a cualquiera. `before` es el del paso anterior, o null si acaba de verse. */
export function slammerRage(before: Enemy | null, after: Enemy | null): SfxCue[] {
  return before && after && !isDiveEnraged(before) && isDiveEnraged(after) ? [at('slammerRage', after.x)] : [];
}

/** Empieza una pasada por el cielo. */
export function slammerFlies(before: SlammerPass | null, after: SlammerPass | null): SfxCue[] {
  return after && before?.index !== after.index ? [at('slammerPass', BOARD.columns / 2)] : [];
}
