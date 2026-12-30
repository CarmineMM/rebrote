/** Test del nivel de la antiaerea en el Laboratorio de Patty (T-118, AE-03): precios, dano, comprar y el atajo de desarrollo. */
import { describe, expect, it } from 'vitest';
import { ANTIAIR } from '../config/balance';
import { antiairDamage } from './antiair';
import { antiairBlocker, antiairFromParam, antiairLevelCost, antiairTotal, nextAntiairLevel, upgradeAntiair } from './antiairLevels';
import { sanitizeUpgrades } from './workshop';

const LEVELS = Array.from({ length: ANTIAIR.maxLevel }, (_, i) => i + 1);

describe('el nivel de la antiaerea', () => {
  it('cuesta 1000 semillas por nivel y el doble en el 5 y el 10: 69.000 en total', () => {
    expect(LEVELS.slice(1).map(antiairLevelCost)).toEqual([2000, 3000, 4000, 10_000, 6000, 7000, 8000, 9000, 20_000]);
    expect(antiairTotal()).toBe(69_000);
    expect(() => antiairLevelCost(11)).toThrow();
  });

  it('el dano sube en cada nivel y da premio en el 5 y el 10', () => {
    expect(LEVELS.map((level) => Math.round(antiairDamage(level)))).toEqual([1905, 2286, 2743, 3292, 4938, 5925, 7110, 8532, 10_239, 20_478]);
  });

  it('comprar descuenta semillas, no pasa del 10 y sin bastante no hace nada', () => {
    const poor = { seeds: 1999, upgrades: {} };
    expect(antiairBlocker(poor)).toBe('seeds');
    expect(upgradeAntiair(poor)).toBe(poor);
    let wallet: { seeds: number; upgrades: Record<string, number> } = { seeds: antiairTotal() + 5, upgrades: { cord: 2 } };
    for (let i = 0; i < 12; i++) wallet = upgradeAntiair(wallet);
    expect(wallet).toEqual({ seeds: 5, upgrades: { cord: 2, antiair: 9 } });
    expect(nextAntiairLevel(wallet.upgrades)).toBeNull();
    expect(antiairBlocker(wallet)).toBe('max-level');
  });

  it('lo guardado vale del 1 al 10', () => {
    expect(sanitizeUpgrades({ antiair: 9 })).toEqual({ antiair: 9 });
    expect(sanitizeUpgrades({ antiair: 10 })).toEqual({});
  });

  it('?antiaerea= da su nivel, del 1 al 10', () => {
    expect(['1', '10', '0', '11', '', 'x', null].map(antiairFromParam)).toEqual([1, 10, null, null, null, null, null]);
  });
});
