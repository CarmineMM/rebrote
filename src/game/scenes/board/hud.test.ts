import { describe, expect, it } from 'vitest';
import { spawnEnemy } from '../../core/combat';
import { createMatch } from '../../core/match';
import { roundCount } from '../../core/outbreaks';
import { bossRoundIndex } from '../../core/rounds';
import { bossInfo, overloadInfo, powersInfo, roundInfo } from './hud';

describe('lo que la escena cuenta al HUD (T-059)', () => {
  it('la ronda de una partida nueva: la 1, en preparacion, con su total y la del jefe', () => {
    const match = createMatch();
    const info = roundInfo(match);
    expect(info.number).toBe(1);
    expect(info.total).toBe(roundCount(match.outbreak));
    expect(info.bossRound).toBe((bossRoundIndex(match.outbreak) ?? -1) + 1);
    expect(info.phase).toBe('prep');
    expect(info.prepSeconds).toBeGreaterThan(0);
  });

  it('sin jefe en el tablero ni antes, no hay barra', () => {
    expect(bossInfo(createMatch(), null, false)).toBeNull();
  });

  it('con el jefe en el tablero, su vida; si cae, la barra se queda a 0; si se escapo, como estaba', () => {
    const withBoss = spawnEnemy(createMatch(), 'creeper', 2, 8);
    const info = bossInfo(withBoss, null, false);
    expect(info?.kind).toBe('creeper');
    expect(info?.hp).toBeGreaterThan(0);
    const after = createMatch();
    expect(bossInfo(after, info, false)?.hp).toBe(0);
    expect(bossInfo(after, info, true)).toEqual(info);
  });

  it('la sobrecarga solo tiene barra en el brote de Morris', () => {
    expect(overloadInfo(createMatch())).toBeNull();
    const morris = overloadInfo(createMatch(undefined, 0, 'morris'));
    expect(morris).not.toBeNull();
    expect(morris?.active).toBe(false);
  });

  it('los inventos: los que se llevan, con su nivel', () => {
    expect(powersInfo(createMatch())).toEqual([]);
    const carried = powersInfo(createMatch(undefined, 0, 'creeper', false, [{ id: 'grenade', level: 3 }]));
    expect(carried.map(({ id, level }) => ({ id, level }))).toEqual([{ id: 'grenade', level: 3 }]);
  });
});
