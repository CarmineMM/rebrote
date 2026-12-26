/**
 * Lo que suena con el Tirachinas (T-111), sin Phaser ni Web Audio: `podCues`, al lanzar una vaina y al reventar, lo pide `combatCues`
 * (`cues.ts`), y `slingCreaks`, la liana que se tensa, la escena, porque sale del estado.
 *
 * La vaina de fuego o de hielo suena, ademas, como la semilla de su elemento al dar. Dormido, o con todo lo que ve pegado, la liana no se
 * estira y no cruje.
 *
 * Tambien lo de su hoja en la mesa de investigacion (T-113), que pide React: la tela que cae (`unveilCue`) y cada mejora (`slingshotUpgradeCue`).
 */
import { SLING_CREAK_AT, type SfxId } from '../config/audio';
import { BOARD } from '../config/balance';
import { boostedRate } from '../core/boost';
import type { CombatEvent } from '../core/combatEvents';
import type { MatchState } from '../core/match';
import { isNapping } from '../core/nap';
import { isCrowded } from '../core/pods';
import { slingshotStats } from '../core/slingshot';
import type { SlingshotUpgradeId } from '../core/workshop';
import type { SfxCue } from './cues';
import { panAt } from './voices';

type PodEvent = Extract<CombatEvent, { type: 'podLaunched' | 'podBurst' }>;

const at = (id: SfxId, x: number): SfxCue => ({ id, pan: panAt(x, BOARD.columns) });

export function podCues(event: PodEvent): SfxCue[] {
  if (event.type === 'podLaunched') return [at('slingRelease', event.cell.col + 0.5)];
  const burst = at('podBurst', event.at.x);
  return event.element ? [burst, at(event.element === 'fire' ? 'hitFire' : 'hitIce', event.at.x)] : [burst];
}

/** La liana que se tensa: un crujido por recarga, cuando pasa de `SLING_CREAK_AT`. */
export function slingCreaks(before: MatchState, after: MatchState): SfxCue[] {
  const cues: SfxCue[] = [];
  after.plants.forEach((row, lane) =>
    row.forEach((sown, col) => {
      const was = before.plants[lane]?.[col];
      if (sown?.kind !== 'slingshot' || was?.kind !== 'slingshot' || isNapping(sown)) return;
      const left = (1 - SLING_CREAK_AT) * (slingshotStats(sown.level, after.upgrades).fireIntervalMs / boostedRate(sown, after.throttle));
      if (was.reloadMs > left && sown.reloadMs <= left && !isCrowded(after.enemies, { lane, col })) cues.push(at('slingStretch', col + 0.5));
    }),
  );
  return cues;
}

/** La tela de la mesa que se suelta y cae (T-113), la primera vez que se entra con Sasser vencido. */
export function unveilCue(): SfxCue {
  return { id: 'clothFall', pan: 0 };
}

/**
 * Mejorarlo hasta el paso `step` de `steps` (T-113): la horquilla, el latón de Ada; la liana, la de Patty que se enrolla. El ultimo, "Al
 * maximo", como un desbloqueo, igual que en el Taller. Lo que no se pudo hacer no suena.
 */
export function slingshotUpgradeCue(id: SlingshotUpgradeId, step: number, steps: number): SfxCue {
  if (step >= steps) return { id: 'unlock', pan: 0 };
  return { id: id === 'fork' ? 'forkUpgrade' : 'vineUpgrade', pan: 0 };
}
