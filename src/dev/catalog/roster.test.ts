import { describe, expect, it } from 'vitest';
import { OUTBREAKS } from '../../game/config/balance';
import { BOSS_KINDS } from '../../game/core/combat';
import { allRosters, bossesInOrder, outbreakRoster, spanText, TROOP_KINDS, waitingTroops } from './roster';

describe('catalogo de unidades (T-040)', () => {
  it('cada tropa sale una vez en el catalogo: en su brote o, si aun no tiene, en "Sin brote"', () => {
    const placed = new Set(allRosters().flatMap((roster) => roster.troops.map((troop) => troop.kind)));
    const waiting = waitingTroops().map((troop) => troop.kind);
    expect([...placed, ...waiting].sort()).toEqual([...TROOP_KINDS].sort());
  });

  it('sin brote, ninguna: Dropper (T-117) sale en el 12 (T-121), y las copias de Slammer, con el (T-123)', () => {
    expect(waitingTroops().map((troop) => troop.kind)).toEqual([]);
    expect(outbreakRoster('slammer').troops.map((troop) => troop.kind).sort()).toEqual(['armored', 'brick', 'copycat', 'dropper', 'skipper', 'slammerCopy', 'worm']);
    expect(outbreakRoster('sasser').troops.map((troop) => troop.kind).sort()).toEqual(['brick', 'capper', 'lid', 'sprayer']);
    expect(outbreakRoster('blaster').troops.map((troop) => troop.kind).sort()).toEqual(['brick', 'capper', 'lid', 'spotter', 'sprayer']);
  });

  it('cada jefe sale una vez, en el orden de sus brotes', () => {
    expect([...bossesInOrder()].sort()).toEqual([...BOSS_KINDS].sort());
    expect(bossesInOrder().slice(0, OUTBREAKS.length)).toEqual(OUTBREAKS.map((o) => o.boss).filter(Boolean));
  });

  it('brote 3: los niveles por tramo de rondas y la escolta de nivel 5 aparte', () => {
    const brain = outbreakRoster('brain');
    expect(brain.number).toBe(3);
    expect(brain.bossRound).toBe(7);
    const armored = brain.troops.find((troop) => troop.kind === 'lurkerArmored')!;
    expect(armored.appearances).toEqual([
      { rounds: [2], levels: [1, 2], fixed: false, escort: false },
      { rounds: [3, 4], levels: [1, 2, 3, 4], fixed: false, escort: false },
      { rounds: [5], levels: [1, 2, 3, 4, 5], fixed: false, escort: false },
      { rounds: [6, 7], levels: [2, 3, 4, 5], fixed: false, escort: false },
      { rounds: [7], levels: [5], fixed: true, escort: true },
    ]);
    expect(armored.levels).toEqual([1, 2, 3, 4, 5]);
    // Ninguna tropa pasa del 5 (0.31.5).
    for (const troop of brain.troops) for (const a of troop.appearances) if (!a.fixed) expect(Math.max(...a.levels)).toBeLessThanOrEqual(5);
  });

  it('cuenta los tramos como se leen', () => {
    expect(spanText([3])).toBe('3');
    expect(spanText([7, 8])).toBe('7 y 8');
    expect(spanText([1, 2, 3, 4])).toBe('1 a 4');
    expect(spanText([2, 5, 8])).toBe('2, 5 y 8');
  });
});
