/** Test de la ficha y la barra de Blaster, el Francotirador, y de lo que se lee de lo que duerme (T-110). */
import { afterEach, describe, expect, it } from 'vitest';
import { BLASTER } from '../config/balance';
import { enemyMaxHp } from '../core/combat';
import { createCrossbow } from '../core/gadgets';
import { createMatch, createPlant } from '../core/match';
import { createShooter } from '../core/plants';
import { enterRoof, type PerchStage, type RoofFight } from '../core/roofFight';
import { bossInfo, lostToBossOf } from '../scenes/board/hud';
import { setLanguage } from '../../i18n';
import { crossbowInfo, enemyInfo, shooterInfo } from './entityInfo';

const fight = enterRoof(createMatch(0, 7, 'blaster'));
/** La pelea en esa etapa, con esos blancos y esa parte de la vida. */
const at = (stage: PerchStage, targets = 1, share = 1) => {
  const cells = Array.from({ length: targets }, (_, lane) => ({ lane, col: 0 }));
  const enemies = fight.enemies.map((enemy) => ({ ...enemy, hp: enemyMaxHp('blaster') * share, roof: { ...(enemy.roof as RoofFight), stage, targets: cells } }));
  return { ...fight, enemies };
};
const card = (stage: PerchStage, share = 1) => enemyInfo(at(stage, 1, share).enemies[0]);
const said = (info: ReturnType<typeof enemyInfo>) => info.stats.map((row) => `${row.label} ${row.value} ${row.note ?? ''}`).join(' | ');

afterEach(() => setLanguage('es'));

describe('la ficha de Blaster', () => {
  it('su nombre, su brote y su tono', () => {
    expect(card('hidden')).toMatchObject({ title: 'Blaster', tone: 'blaster' });
    expect(card('hidden').subtitle).toContain('11');
  });

  it('dice lo que duerme, lo que apunta, cuanto se le puede dar y con que se despierta; nada de andar ni de morder', () => {
    const text = said(card('aiming'));
    for (const ms of [BLASTER.finalNapMs, BLASTER.aimMs, BLASTER.aimMs + BLASTER.spentMs]) expect(text).toContain(`${ms / 1000} s`);
    for (const word of ['muro', 'Fusiona', 'sube de nivel']) expect(text).toContain(word);
    expect(text).not.toMatch(/casillas\/s|Mordisco/);
  });

  it('una pastilla dice si esta escondido, apuntando o a la vista', () => {
    const tags = (['hidden', 'aiming', 'spent'] as const).map((stage) => card(stage).tags.map((tag) => tag.text).join());
    expect(new Set(tags).size).toBe(3);
  });

  it('enfurecido, dice que apunta a dos', () => {
    expect(said(card('aiming', BLASTER.enragedBelow))).not.toBe(said(card('aiming')));
  });
});

describe('su barra', () => {
  it('en que esta, a cuantos apunta y donde se enfurece', () => {
    expect(bossInfo(at('hidden', 0), null, false)?.roof).toEqual({ stage: 'hidden', targets: 0 });
    expect(bossInfo(at('aiming', 2), null, false)?.roof).toEqual({ stage: 'aiming', targets: 2 });
    expect(bossInfo(at('aiming'), null, false)?.jumpAt).toEqual([BLASTER.enragedBelow]);
  });

  it('perder durante su pelea es perder contra el, aunque nunca cruce; sin el, no', () => {
    expect(lostToBossOf(at('hidden'), false)).toBe(true);
    expect(lostToBossOf(createMatch(0, 7, 'blaster'), false)).toBe(false);
  });
});

describe('lo que duerme', () => {
  const napped = { napMs: 4_300 };
  it('la ficha de la disparadora y la de la ballesta dicen que duerme y lo que le queda; despiertas, no', () => {
    const plant = createPlant(createShooter());
    const cell = { lane: 0, col: 0 };
    const tags = [shooterInfo({ ...plant, ...napped }, cell, null).tags, crossbowInfo({ ...createCrossbow(), ...napped }, cell).tags];
    for (const list of tags) expect(list.some((tag) => /Dormida.*5 s/.test(tag.text)), JSON.stringify(list)).toBe(true);
    expect(shooterInfo(plant, cell, null).tags.some((tag) => /Dormida/.test(tag.text))).toBe(false);
  });
});
