import { describe, expect, it } from 'vitest';
import { BASE_LEVEL, COSTS, LEVELING, OUTBREAKS, POWER_LEVELS, RESEARCH, SHOP } from '../config/balance';
import {
  NO_BASE_LEVEL,
  baseLevelBlocker,
  baseLevelFromParam,
  baseLevelCost,
  baseLevelReach,
  baseLevelTotal,
  buyBaseLevel,
  isBaseLevel,
  nextBaseStep,
  sanitizeBaseLevel,
  type BaseLevelWallet,
} from './baseLevel';
import { createMatch, fusePlants, levelUpOffer, levelUpPlant, playCard, plantAt, cardPlay, type MatchState } from './match';
import { roundCount, type OutbreakId } from './outbreaks';
import { infusionCost, levelBonus, levelUpCost } from './plants';
import { researchLevelCap, type ResearchId } from './research';
import { levelCapAt } from './rounds';
import { upgradeCost } from './shop';

/**
 * Nivel base de la disparadora (T-023; N-01 a N-06 decididas el 22 nov 2026 con la recomendacion): se compra en el
 * Invernadero, del 1 al 5 y, con la investigacion `level10` (T-083), hasta el 10. Toda disparadora sembrada en una partida
 * nueva nace en ese nivel.
 */

const LEVEL10: readonly ResearchId[] = ['level10'];
const wallet = (seeds: number, baseLevel = NO_BASE_LEVEL, research: readonly ResearchId[] = []): BaseLevelWallet => ({ seeds, baseLevel, research });

describe('comprar el nivel base', () => {
  it('sin comprar nada es el 1, y el siguiente paso es el 2 con su precio', () => {
    expect(nextBaseStep(wallet(0))).toEqual({ level: 2, cost: BASE_LEVEL.first });
    expect(baseLevelBlocker(wallet(0))).toBe('seeds');
    expect(baseLevelBlocker(wallet(BASE_LEVEL.first))).toBeNull();
  });

  it('comprar descuenta las semillas y sube un paso', () => {
    const bought = buyBaseLevel(wallet(BASE_LEVEL.first + 7));
    expect(bought).toEqual({ seeds: 7, baseLevel: 2, research: [] });
  });

  it('sin semillas suficientes no cambia nada', () => {
    const poor = wallet(BASE_LEVEL.first - 1);
    expect(buyBaseLevel(poor)).toBe(poor);
  });

  it('sin investigar no pasa del 5: el paso al 6 sale, pero pide la investigacion y no cobra (T-083)', () => {
    const top = wallet(1_000_000, BASE_LEVEL.open);
    expect(BASE_LEVEL.open).toBe(5);
    expect(baseLevelReach([])).toBe(5);
    expect(nextBaseStep(top)).toEqual({ level: 6, cost: baseLevelCost(6) });
    expect(baseLevelBlocker(top)).toBe('research');
    expect(buyBaseLevel(top)).toBe(top);
  });

  it('con la investigacion sube hasta el 10, y en el 10 dice "Maximo" y no cobra', () => {
    expect(baseLevelReach(LEVEL10)).toBe(10);
    expect(baseLevelBlocker(wallet(1_000_000, 5, LEVEL10))).toBeNull();
    const top = wallet(1_000_000, BASE_LEVEL.max, LEVEL10);
    expect(BASE_LEVEL.max).toBe(10);
    expect(nextBaseStep(top)).toBeNull();
    expect(baseLevelBlocker(top)).toBe('max-level');
    expect(buyBaseLevel(top)).toBe(top);
  });

  it('del 1 al 10 se puede subir paso a paso, y dos compras seguidas cobran dos pasos distintos', () => {
    let w = wallet(baseLevelTotal(), NO_BASE_LEVEL, LEVEL10);
    for (let level = 2; level <= BASE_LEVEL.max; level++) {
      w = buyBaseLevel(w);
      expect(w.baseLevel).toBe(level);
    }
    expect(w.seeds).toBe(0);
  });

  it('cada paso cuesta un 62 % mas que el anterior, redondeado a 100 (T-083: la tasa de antes, un 88 %, bajada un 30 %)', () => {
    const prices = Array.from({ length: BASE_LEVEL.max - 1 }, (_, i) => baseLevelCost(i + 2));
    expect(prices).toEqual([1500, 2400, 3900, 6400, 10_300, 16_700, 27_100, 43_900, 71_200]);
    for (let i = 1; i < prices.length; i++) expect(prices[i] / prices[i - 1]).toBeCloseTo(1.62, 1);
    expect(baseLevelTotal(5)).toBe(14_200);
    expect(baseLevelTotal()).toBe(183_400);
    expect(() => baseLevelCost(1)).toThrow();
    expect(() => baseLevelCost(BASE_LEVEL.max + 1)).toThrow();
  });

  it('el paso al 5 sigue siendo el articulo mas caro del Laboratorio sin investigar (N-03)', () => {
    expect(baseLevelCost(BASE_LEVEL.open)).toBeGreaterThan(Math.max(...SHOP.powerPrices, upgradeCost(POWER_LEVELS.max), RESEARCH.level10.price));
  });

  it('cada paso da lo mismo que un nivel de partida, con el premio del 5 (N-02, N-05)', () => {
    // T-035: compuesto, un 15 % por nivel y un 45 % (y un 25 % de vida) en el 5 (0.30.8).
    expect(levelBonus(3).damage).toBeCloseTo((1 + LEVELING.damagePerLevel) ** 2 - 1);
    expect(levelBonus(5).damage).toBeCloseTo(1.15 ** 3 * 1.45 - 1);
    expect(levelBonus(5).hp).toBeCloseTo(0.25);
  });

  it('lo guardado que no es un nivel base cuenta como el 1', () => {
    expect(isBaseLevel(3)).toBe(true);
    for (const bad of [0, 11, 2.5, '3', null, undefined]) {
      expect(isBaseLevel(bad)).toBe(false);
      expect(sanitizeBaseLevel(bad)).toBe(NO_BASE_LEVEL);
    }
    expect(sanitizeBaseLevel(4)).toBe(4);
  });
});

describe('el nivel base en la partida', () => {
  const at = { lane: 2, col: 3 };
  const other = { lane: 2, col: 5 };
  /** La ultima ronda del brote: todo desbloqueado. */
  const lastRound = (outbreak: OutbreakId, baseLevel: number, balance = 5000): MatchState =>
    createMatch(balance, roundCount(outbreak) - 1, outbreak, false, undefined, baseLevel);

  it('nunca pasa del tope de nivel de ninguna ronda: la planta no nace por encima del tope', () => {
    // Sin investigar llega al 5, el tope de las rondas; con `level10`, al 10, que es el tope de todas (T-083).
    expect(researchLevelCap(LEVEL10)).toBe(BASE_LEVEL.max);
    for (const outbreak of OUTBREAKS) {
      for (let round = 0; round < outbreak.rounds.length; round++) expect(levelCapAt(outbreak.id, round)).toBeGreaterThanOrEqual(BASE_LEVEL.open);
    }
  });

  it('una partida sin decir nada es de nivel base 1, y uno que no existe no se acepta', () => {
    expect(createMatch().baseLevel).toBe(NO_BASE_LEVEL);
    expect(() => createMatch(undefined, 0, undefined, false, undefined, 11)).toThrow();
  });

  it('toda disparadora sembrada nace en el nivel base, tambien en la ronda 1, y sembrar cuesta lo mismo', () => {
    const first = createMatch(1000, 0, 'creeper', false, undefined, 3);
    expect(cardPlay(first, 'shooter', at).cost).toBe(COSTS.shooter);
    const sown = playCard(first, 'shooter', at);
    expect(plantAt(sown, at)?.shooter.level).toBe(3);
    expect(sown.balance).toBe(1000 - COSTS.shooter);
  });

  it('infundir cuesta lo mismo', () => {
    const sown = playCard(lastRound('creeper', 4), 'shooter', at);
    expect(cardPlay(sown, 'fire', at).cost).toBe(infusionCost(plantAt(sown, at)!.shooter, 'fire'));
    expect(cardPlay(sown, 'fire', at).cost).toBe(COSTS.fire);
  });

  it('en el brote 1 (tope 5), una de nivel base 5 nace al maximo para la ronda', () => {
    // T-067: en el brote 1 aun no se sube de nivel, pero nace en su nivel base.
    const sown = playCard(lastRound('creeper', 5), 'shooter', at);
    expect(plantAt(sown, at)?.shooter.level).toBe(5);
    expect(levelUpOffer(sown, at)?.blocker).toBe('locked');
    // Rejugado con el brote 2 vencido, que trae subir de nivel (regla 15): al maximo.
    const replay = playCard(createMatch(5000, roundCount('creeper') - 1, 'creeper', true, undefined, 5, ['levelUp']), 'shooter', at);
    expect(levelUpOffer(replay, at)).toMatchObject({ level: 5, cap: 5, cost: null, capRaisedAt: null, blocker: 'max-level' });
  });

  it('con un tope mayor sube con normalidad desde su nivel, y cuesta lo de su nivel (N-06 a)', () => {
    // T-035: el tope sigue en 5 en el brote 2; un nivel base 3 sube con normalidad hasta el.
    const sown = playCard(lastRound('elkCloner', 3), 'shooter', at);
    const offer = levelUpOffer(sown, at);
    expect(offer).toMatchObject({ level: 3, cap: 5, blocker: null, cost: LEVELING.baseCost + 2 * LEVELING.costStep });
    expect(offer?.cost).toBe(levelUpCost(plantAt(sown, at)!.shooter));
    expect(plantAt(levelUpPlant(sown, at), at)?.shooter.level).toBe(4);
  });

  it('fusionar no pierde ni duplica la mejora: queda el nivel mas bajo, que nunca baja del base', () => {
    let match = playCard(playCard(lastRound('elkCloner', 3), 'shooter', at), 'shooter', other);
    match = fusePlants(match, other, at);
    expect(plantAt(match, at)?.shooter).toMatchObject({ cannons: 2, level: 3 });
    match = levelUpPlant(match, at);
    match = playCard(match, 'shooter', other);
    match = fusePlants(match, other, at);
    expect(plantAt(match, at)?.shooter).toMatchObject({ cannons: 3, level: 3 });
  });
});

describe('en desarrollo: ?nivelbase=', () => {
  it('acepta un nivel base que existe y nada mas', () => {
    expect(baseLevelFromParam('5')).toBe(5);
    expect(baseLevelFromParam(' 2 ')).toBe(2);
    expect(baseLevelFromParam(null)).toBeNull();
    expect(baseLevelFromParam('8')).toBe(8);
    for (const bad of ['', '0', '11', 'cinco', '2.5']) expect(baseLevelFromParam(bad)).toBeNull();
  });
});
