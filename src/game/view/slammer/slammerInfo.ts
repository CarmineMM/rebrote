/**
 * Lo propio de Slammer y de sus copias en la ficha (T-123), sin Phaser: las filas de su picado (`diveRows`) y su estado de ahora (`diveTag`).
 * `entityInfo.ts` les pone lo comun. Cambian con su fase: enfurecido se lanza antes y a cualquiera.
 */
import { SLAMMER } from '../../config/balance';
import type { Enemy } from '../../core/combat';
import { isDiveEnraged } from '../../core/diveFight';
import type { InfoStat, InfoTag } from '../../EventBus';
import { formatPercent, formatSeconds, text } from '../../../i18n';

/** Su picado, lo que hace si acierta, quien le da arriba y como se le tumba. */
export function diveRows(enemy: Pick<Enemy, 'kind' | 'hp' | 'level' | 'clone'>): InfoStat[] {
  const t = text().info.stats;
  const { everyMs, warnMs, copies, downMs } = SLAMMER;
  const rage = isDiveEnraged(enemy);
  const copy = enemy.kind === 'slammerCopy';
  return [
    { label: t.dive, value: t.diveValue(formatSeconds(rage ? everyMs.enraged : everyMs.calm)), note: t.diveNote(rage, formatSeconds(warnMs)) },
    copy
      ? { label: t.diveDamage, value: t.copyDamageValue(formatPercent(copies.damage)), note: t.copyDamageNote }
      : { label: t.diveDamage, value: t.diveDamageValue, note: t.diveDamageNote(copies.max) },
    { label: t.aloft, value: t.aloftValue, note: t.aloftNote(copy ? null : formatPercent(Math.round(SLAMMER.aloftDamage * 100) / 100)) },
    copy ? { label: t.knock, value: t.copyKnockValue, note: t.copyKnockNote } : { label: t.knock, value: t.knockValue(formatSeconds(downMs.bounced)), note: t.knockNote },
  ];
}

/** Dando vueltas, en picado o en el suelo. */
export function diveTag({ dive }: Pick<Enemy, 'dive'>): InfoTag[] {
  if (!dive) return [];
  const { tags } = text().info;
  if (dive.stage === 'circling') return [{ text: tags.circling, tone: 'calm' }];
  return [{ text: dive.stage === 'diving' ? tags.diving : tags.grounded, tone: 'alert' }];
}
