import { describe, expect, it } from 'vitest';
import { spawnEnemy } from '../../core/combat';
import { createMatch, playCard } from '../../core/match';
import { infoOf } from './info';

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
});
