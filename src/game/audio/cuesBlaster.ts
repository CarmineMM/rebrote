/**
 * Lo que suena con la pelea de Blaster (T-110), sin Phaser ni Web Audio. `isRoofCue` y `roofCues`, con cada evento de las azoteas, los pide
 * `roundCues` (`cues.ts`); `roofRage`, cuando se enfurece, lo pide `RoofStage` porque sale del estado.
 *
 * El brillo del catalejo, apuntar y disparar suenan por la derecha, donde esta. Lo que hace el disparo, desde la casilla donde acaba: el
 * ronquido de lo que se duerme, o el muro o el hielo que se rompe. Si falla, solo el disparo. Esconderse no suena.
 */
import type { SfxId } from '../config/audio';
import { BOARD } from '../config/balance';
import type { Enemy } from '../core/combat';
import type { MatchState } from '../core/match';
import { isRoofEnraged, type RoofEvent } from '../core/roofFight';
import type { SfxCue } from './cues';
import { panAt } from './voices';

const at = (id: SfxId, x: number): SfxCue => ({ id, pan: panAt(x, BOARD.columns) });

const ROOF_EVENTS: ReadonlySet<string> = new Set<RoofEvent['type']>(['roofGlinted', 'roofAimed', 'roofFired', 'roofHid']);

export const isRoofCue = (event: { readonly type: string }): event is RoofEvent => ROOF_EVENTS.has(event.type);

/** `before`, el estado de antes del paso: con el se sabe si lo que se rompe era un muro o un bloque de hielo. */
export function roofCues(event: RoofEvent, before?: MatchState): SfxCue[] {
  if (event.type === 'roofGlinted') return [at('blasterGlint', BOARD.columns)];
  if (event.type === 'roofAimed') return [at('blasterAim', BOARD.columns)];
  if (event.type === 'roofHid') return [];
  const landed = event.shots.flatMap(({ cell, hit }) => {
    if (hit === 'missed') return [];
    const x = cell.col + 0.5;
    if (hit === 'napped') return [at('blasterNap', x)];
    return [at(before?.plants[cell.lane]?.[cell.col]?.kind === 'ice' ? 'iceBreak' : 'wallBreak', x)];
  });
  return [at('blasterShot', BOARD.columns), ...landed];
}

/** Blaster se enfurece: desde ahora apunta a dos. `before` es el del paso anterior, o null si acaba de verse. */
export function roofRage(before: Enemy | null, after: Enemy | null): SfxCue[] {
  return before && after && !isRoofEnraged(before) && isRoofEnraged(after) ? [at('blasterRage', BOARD.columns)] : [];
}
