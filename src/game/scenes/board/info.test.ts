import { describe, expect, it } from 'vitest';
import { spawnEnemy } from '../../core/combat';
import { createMatch, playCard } from '../../core/match';
import { OUTBREAKS } from '../../config/balance';
import { isOutbreakReady, roundCount, type OutbreakId } from '../../core/outbreaks';
import { isBossPreparing } from '../../core/rounds';
import { infoOf, preparingBoss } from './info';

/** La primera ronda en que el jefe de `outbreak` se prepara a la derecha (en su preparacion), o -1 si nunca. */
function firstPreparing(outbreak: OutbreakId): number {
  for (let i = 0; i < roundCount(outbreak); i++) if (isBossPreparing(createMatch(0, i, outbreak))) return i;
  return -1;
}

describe('la ficha de informacion (T-010, T-059)', () => {
  it('lo que ya no esta no tiene ficha', () => {
    const match = createMatch();
    expect(infoOf(match, { kind: 'enemy', id: 999 })).toBeNull();
    expect(infoOf(match, { kind: 'plant', cell: { lane: 0, col: 0 } })).toBeNull();
    expect(infoOf(match, { kind: 'mine', cell: { lane: 0, col: 0 } })).toBeNull();
  });

  it('una disparadora sembrada: su ficha y su foto de disparadora', () => {
    const match = playCard(createMatch(1000), 'shooter', { lane: 1, col: 2 });
    const info = infoOf(match, { kind: 'plant', cell: { lane: 1, col: 2 } });
    expect(info?.subject).toMatchObject({ kind: 'shooter', cannons: 1, element: null, level: 1 });
  });

  it('un enemigo: su foto con su tipo y su nivel', () => {
    const match = spawnEnemy(createMatch(), 'worm', 0, 8);
    const enemy = match.enemies[0];
    const info = infoOf(match, { kind: 'enemy', id: enemy.id });
    expect(info?.subject).toMatchObject({ kind: 'enemy', enemy: 'worm', level: enemy.level });
  });

  it('el jefe que se prepara a la derecha tiene ficha antes de salir: entero, sin nivel propio y con lo que cuenta Boxer', () => {
    const preparing = OUTBREAKS.filter((outbreak) => isOutbreakReady(outbreak.id) && outbreak.boss && firstPreparing(outbreak.id) >= 0);
    expect(preparing.map((outbreak) => outbreak.boss)).toEqual(expect.arrayContaining(['creeper', 'elkCloner', 'brain', 'morris', 'chernobyl']));
    for (const { id, boss } of preparing) {
      const match = createMatch(0, firstPreparing(id), id);
      const enemy = preparingBoss(match);
      expect(enemy, id).toMatchObject({ kind: boss, level: 1 });
      expect(match.enemies.some((e) => e.id === enemy?.id), id).toBe(false);
      const info = infoOf(match, { kind: 'omen' });
      expect(info?.subject, id).toMatchObject({ kind: 'enemy', enemy: boss, level: 1, enraged: false });
      expect(info?.data.lore, id).toBeTruthy();
    }
  });

  it('sin jefe preparandose (antes de su ronda, o Michelangelo y Melissa, que ya estan en el tablero), no hay ficha', () => {
    expect(isBossPreparing(createMatch())).toBe(false);
    expect(preparingBoss(createMatch())).toBeNull();
    expect(infoOf(createMatch(), { kind: 'omen' })).toBeNull();
    for (const outbreak of ['michelangelo', 'melissa'] as const) {
      const id = OUTBREAKS.find((o) => o.boss === outbreak)?.id as OutbreakId;
      for (let i = 0; i < roundCount(id); i++) expect(infoOf(createMatch(0, i, id), { kind: 'omen' }), `${id} ${i}`).toBeNull();
    }
  });
});
