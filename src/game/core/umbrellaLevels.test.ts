/** Test del nivel del paraguas en el Taller de Ada (T-119, PG-09): precios, comprar y el atajo de desarrollo. */
import { describe, expect, it } from 'vitest';
import { UMBRELLA } from '../config/balance';
import { nextUmbrellaLevel, umbrellaBlocker, umbrellaFromParam, umbrellaLevelCost, umbrellaTotal, upgradeUmbrella } from './umbrellaLevels';
import { sanitizeUpgrades, workshopTotal } from './workshop';

describe('el nivel del paraguas', () => {
  it('cuesta 120, 200, 300 y 440 engranajes: 1060 en total', () => {
    expect([2, 3, 4, 5].map(umbrellaLevelCost)).toEqual([120, 200, 300, 440]);
    expect(UMBRELLA.levelPrices).toHaveLength(UMBRELLA.maxLevel - 1);
    expect(umbrellaTotal()).toBe(1060);
    expect(() => umbrellaLevelCost(6)).toThrow();
    expect(() => umbrellaLevelCost(1)).toThrow();
  });

  it('comprar descuenta engranajes, no pasa del 5 y sin bastantes no hace nada', () => {
    const poor = { gears: 119, upgrades: {} };
    expect(umbrellaBlocker(poor)).toBe('gears');
    expect(upgradeUmbrella(poor)).toBe(poor);
    let wallet: { gears: number; upgrades: Record<string, number> } = { gears: umbrellaTotal() + 5, upgrades: { cord: 2 } };
    for (let i = 0; i < 7; i++) wallet = upgradeUmbrella(wallet);
    expect(wallet).toEqual({ gears: 5, upgrades: { cord: 2, umbrella: 4 } });
    expect(nextUmbrellaLevel(wallet)).toBeNull();
    expect(umbrellaBlocker(wallet)).toBe('max-step');
  });

  it('no cuenta en lo que cuestan las mejoras de la ballesta', () => {
    expect(workshopTotal()).toBe(1040);
  });

  it('lo guardado vale del 1 al 5', () => {
    expect(sanitizeUpgrades({ umbrella: 4 })).toEqual({ umbrella: 4 });
    expect(sanitizeUpgrades({ umbrella: 5 })).toEqual({});
  });

  it('?paraguas= da su nivel, del 1 al 5', () => {
    expect(['1', '5', '0', '6', '', 'x', null].map(umbrellaFromParam)).toEqual([1, 5, null, null, null, null, null]);
  });
});
