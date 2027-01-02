/** Test de la ficha y la barra de Slammer, el Relampago, y de la ficha de sus copias (T-123). */
import { afterEach, describe, expect, it } from 'vitest';
import { SLAMMER } from '../../config/balance';
import { enemyMaxHp, spawnEnemy, type EnemyKind } from '../../core/combat';
import type { Dive } from '../../core/diveFight';
import { createMatch } from '../../core/match';
import { roundCount } from '../../core/outbreaks';
import { DIZZY_STEPS, bossInfo, lostToBossOf } from '../../scenes/board/hud';
import { setLanguage } from '../../../i18n';
import { enemyInfo } from '../entityInfo';

const empty = createMatch(0, roundCount('slammer') - 1, 'slammer');
/** La pelea con uno de los suyos en ese momento de su turno y con esa parte de la vida. */
const at = (dive: Partial<Dive>, share = 1, kind: EnemyKind = 'slammer') => {
  const state = spawnEnemy(empty, kind, 2, 7);
  return { ...state, enemies: state.enemies.map((enemy) => ({ ...enemy, hp: enemyMaxHp(kind) * share, dive: { ...(enemy.dive as Dive), ...dive } })) };
};
const DIZZY: Partial<Dive> = { stage: 'down', dazed: true, stageMs: SLAMMER.downMs.bounced, ms: SLAMMER.downMs.bounced / 2 };
const card = (dive: Partial<Dive> = {}, share = 1, kind: EnemyKind = 'slammer') => enemyInfo(at(dive, share, kind).enemies[0]);
const said = (info: ReturnType<typeof enemyInfo>) => info.stats.map((row) => `${row.label} ${row.value} ${row.note ?? ''}`).join(' | ');

afterEach(() => setLanguage('es'));

describe('la ficha de Slammer', () => {
  it('su nombre, su brote y su tono; la copia se llama de otra manera y no es un jefe', () => {
    expect(card()).toMatchObject({ title: 'Slammer', tone: 'slammer' });
    expect(card().subtitle).toContain('12');
    expect(card({}, 1, 'slammerCopy')).toMatchObject({ title: 'Copia de Slammer', tone: 'slammerCopy' });
  });

  it('dice cada cuanto se lanza, el aviso, cuantas copias deja y lo que dura en el suelo; nada de andar ni de morder', () => {
    const text = said(card());
    for (const piece of ['8,5 s', '0,7 s', `${SLAMMER.downMs.bounced / 1000} s`, `${SLAMMER.copies.max}`, 'paraguas', 'dionea']) expect(text).toContain(piece);
    expect(text).not.toMatch(/casillas\/s|Mordisco/);
  });

  it('el dia de la derrota obligada (T-124) cuenta lo que se ve y no nombra lo que aun no existe', () => {
    for (const language of ['es', 'en'] as const) {
      setLanguage(language);
      const info = card({ ambush: true });
      const tags = (['circling', 'diving'] as const).flatMap((stage) => card({ ambush: true, stage }).tags.map((tag) => tag.text));
      const text = `${said(info)} ${info.about} ${tags.join(' ')}`;
      expect(text, language).toMatch(/\b3 s/);
      expect(text, language).not.toMatch(/dionea|paraguas|traca|umbrella|dionaea|firecracker|copia|cop(y|ies)|33 ?%|ganas|win/i);
      expect(info.about, language).not.toBe(card().about);
    }
  });

  it('enfurecido, se lanza antes', () => {
    expect(said(card({}, SLAMMER.enragedBelow))).toContain('6,5 s');
  });

  it('una copia quita la mitad y se rompe contra un paraguas', () => {
    expect(said(card({}, 1, 'slammerCopy'))).toContain('50 %');
  });

  it('dice que en el aire la dionea le hace un tercio; a una copia, entera', () => {
    expect(said(card())).toContain('33 %');
    expect(said(card({}, 1, 'slammerCopy'))).not.toContain('33 %');
  });

  it('una pastilla dice si esta arriba, cayendo o en el suelo, en los dos idiomas', () => {
    for (const language of ['es', 'en'] as const) {
      setLanguage(language);
      const tags = (['circling', 'diving', 'down'] as const).map((stage) => card({ stage }).tags.map((tag) => tag.text).join());
      expect(new Set(tags).size, language).toBe(3);
    }
  });
});

describe('su barra', () => {
  it('en que esta, y mareado, lo que le queda para levantarse, por pasos', () => {
    expect(bossInfo(at({}), null, false)?.dive).toEqual({ stage: 'circling', dazed: false, left: 0, stepMs: 0 });
    expect(bossInfo(at(DIZZY), null, false)?.dive).toEqual({ stage: 'down', dazed: true, left: 0.5, stepMs: SLAMMER.downMs.bounced / DIZZY_STEPS });
    expect(bossInfo(at({ stage: 'down', dazed: false }), null, false)?.dive).toMatchObject({ dazed: false, left: 0 });
  });

  it('marca donde se enfurece', () => {
    expect(bossInfo(at({}), null, false)?.jumpAt).toEqual([SLAMMER.enragedBelow]);
  });

  it('perder durante su pelea es perder contra el, aunque nunca cruce; con solo una copia o sin el, no', () => {
    expect(lostToBossOf(at({}), false)).toBe(true);
    expect(lostToBossOf(at({}, 1, 'slammerCopy'), false)).toBe(false);
    expect(lostToBossOf(empty, false)).toBe(false);
  });
});
