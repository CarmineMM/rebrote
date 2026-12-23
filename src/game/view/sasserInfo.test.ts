/** Test de la ficha de Sasser, el Reinicio (T-101): cada cuanto cuenta, lo que cuesta cancelarlo ahora y si esta contando o aturdido. */
import { afterEach, describe, expect, it } from 'vitest';
import { BOARD, ENEMIES, REBOOT, SASSER } from '../config/balance';
import { enemyMaxHp, spawnEnemy, type Enemy } from '../core/combat';
import { createMatch } from '../core/match';
import { newRebootFight, type RebootFight } from '../core/rebootFight';
import { setLanguage } from '../../i18n';
import { enemyInfo } from './entityInfo';

const boss = (hp = enemyMaxHp('sasser')): Enemy => ({ ...spawnEnemy(createMatch(0, 7, 'sasser'), 'sasser', 2, 6).enemies[0], hp });
const card = (enemy: Enemy, fight: RebootFight | null = null) => enemyInfo(enemy, false, false, [], false, fight);
const stat = (info: ReturnType<typeof enemyInfo>, label: string) => info.stats.find((s) => s.label === label);

afterEach(() => setLanguage('es'));

describe('ficha de Sasser', () => {
  it('su nombre, su brote y su tono', () => {
    expect(card(boss())).toMatchObject({ title: 'Sasser', tone: 'sasser' });
    expect(card(boss()).subtitle).toContain('10');
  });

  it('dice cada cuanto cuenta, que cambia al enfurecerse', () => {
    const rows = [boss(), boss(enemyMaxHp('sasser') * SASSER.enragedBelow)].map((enemy) => card(enemy).stats.map((s) => s.value).join(' | '));
    expect(rows[0]).toContain(`${SASSER.pauseMs.calm / 1000} s`);
    expect(rows[1]).toContain(`${SASSER.pauseMs.enraged / 1000} s`);
  });

  it('lo que cuesta cancelarlo es lo de ahora: sube con cada cancelada', () => {
    setLanguage('en');
    const { hp, moreHp } = SASSER.cancel;
    const cost = (cancels: number) => Number(stat(card(boss(), { ...newRebootFight(), cancels }), 'Cancel it')?.value.replace(/\D/g, ''));
    expect([cost(0), cost(2)]).toEqual([hp, hp + 2 * moreHp]);
    // Asomado a la derecha aun no hay pelea: dice la primera.
    expect(Number(stat(card(boss()), 'Cancel it')?.value.replace(/\D/g, ''))).toBe(hp);
  });

  it('avisa si cuenta o si esta aturdido, y nada mas andando', () => {
    const tags = (stage: RebootFight['stage']) => card(boss(), { ...newRebootFight(), stage }).tags.map((tag) => tag.text);
    const [walk, count, stun] = [tags('walk'), tags('count'), tags('stun')];
    expect(count).toHaveLength(walk.length + 1);
    expect(stun).toHaveLength(walk.length + 1);
    expect(count).not.toEqual(stun);
  });

  it('el tiempo que tarda en cruzar cuenta sus paradas', () => {
    const walkS = BOARD.columns / ENEMIES.sasser.speed;
    const stops = Math.floor((walkS * 1000) / SASSER.pauseMs.calm);
    const text = card(boss()).stats.map((s) => `${s.value} ${s.note ?? ''}`).join(' | ');
    expect(stops).toBeGreaterThan(0);
    expect(text).toMatch(new RegExp(`${Math.round(walkS + (stops * REBOOT.countMs) / 1000)}`));
  });
});
