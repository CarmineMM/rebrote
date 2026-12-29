/**
 * Lo que suena con las tropas que vuelan (T-117), sin Phaser ni Web Audio: `payloadCue`, al soltar una carga y al dar, lo pide
 * `combatCues` (`cues.ts`), y `wingBeats`, el aleteo mientras cruzan, la escena, porque sale del estado.
 *
 * Soltarla es un aviso: silba lo que tarda en caer. Al irse no suena nada: solo se aleja.
 */
import { DROPPER_WINGS, type SfxId } from '../config/audio';
import { BOARD } from '../config/balance';
import type { Cell } from '../core/board';
import type { CombatEvent } from '../core/combatEvents';
import { flies } from '../core/flyers';
import type { MatchState } from '../core/match';
import type { SfxCue } from './cues';
import { panAt } from './voices';

type PayloadEvent = Extract<CombatEvent, { type: 'payloadDropped' | 'payloadLanded' }>;

const at = (id: SfxId, x: number): SfxCue => ({ id, pan: panAt(x, BOARD.columns) });

/** `hitOn` dice a que suena lo que hay en la casilla: madera en un escudo, cristal en el hielo. Si falla, la carga contra el suelo. */
export function payloadCue(event: PayloadEvent, hitOn: (cell: Cell) => SfxId): SfxCue {
  if (event.type === 'payloadDropped') return at('dropperDrop', event.payload.cell.col + 0.5);
  return at(event.hit ? hitOn(event.cell) : 'dropperHit', event.cell.col + 0.5);
}

/** El aleteo: un zumbido cada `1 / DROPPER_WINGS.perCell` casillas, con su desfase para que dos no zumben a la vez. En pausa no avanza, y calla. */
export function wingBeats(before: MatchState, after: MatchState): SfxCue[] {
  const was = new Map(before.enemies.map((enemy) => [enemy.id, enemy.x]));
  const beat = (x: number, id: number) => Math.floor(x * DROPPER_WINGS.perCell + ((id * 0.618) % 1));
  return after.enemies.flatMap(({ id, kind, x }) => {
    const from = was.get(id);
    return flies(kind) && from !== undefined && beat(from, id) !== beat(x, id) ? [at('dropperWings', x)] : [];
  });
}
