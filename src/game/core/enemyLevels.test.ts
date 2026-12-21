/** Comprueba la escala de niveles de los enemigos (0.30.18): un nivel vale dos de los de antes y las tablas conservan la fuerza. */
import { describe, expect, it } from 'vitest';
import { CREEPER, ENEMY_LEVELS } from '../config/balance';
import { enemyLevelFactor } from './combat';
import { compoundGrowth } from './levels';

describe('escala de niveles de los enemigos (0.30.18)', () => {
  it('el 1 se queda en la base y, desde el 2, cada nivel tiene la fuerza del doble de antes', () => {
    expect(enemyLevelFactor(1)).toBe(1);
    for (let level = 2; level <= 10; level++) expect(enemyLevelFactor(level)).toBeCloseTo(compoundGrowth(2 * level, 0.185, 0.27), 9);
  });

  it('las tablas de niveles dan la misma fuerza media que con los niveles de antes de 0.30.18', () => {
    const { tables, copyTables } = ENEMY_LEVELS;
    const mean = (table: Readonly<Record<number, number>>) => {
      const entries = Object.entries(table);
      return entries.reduce((sum, [level, weight]) => sum + enemyLevelFactor(Number(level)) * weight, 0) / entries.reduce((sum, [, weight]) => sum + weight, 0);
    };
    // La media de cada una con los pesos y la curva de T-035.
    const before = { early: 1.203, mid: 1.743, late: 2.749, high: 3.159, firstMid: 1.551, firstLate: 1.686, from2to3: 1.997, from2to4: 2.269, from2to4Strong: 2.619, from4to5: 4.122 };
    for (const [name, value] of Object.entries(before)) expect(Math.abs(mean(tables[name as keyof typeof tables]) / value - 1), name).toBeLessThan(0.01);
    const copies = { from1to2: 1.08, from1to3: 1.544, from1to3Strong: 2.091, from2to4: 2.651 };
    for (const [name, value] of Object.entries(copies)) expect(Math.abs(mean(copyTables[name as keyof typeof copyTables]) / value - 1), name).toBeLessThan(0.01);
    expect(Object.keys(before).sort()).toEqual(Object.keys(tables).sort());
    // Las copias de Creeper, la del nivel 5 de antes.
    expect(Math.abs(mean(CREEPER.copyLevels) / 2.113 - 1)).toBeLessThan(0.01);
  });
});
