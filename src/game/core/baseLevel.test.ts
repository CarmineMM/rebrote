import { describe, expect, it } from 'vitest';
import { BASE_LEVEL, COSTS, LEVELING, OUTBREAKS, POWER_LEVELS, RESEARCH, SHOP } from '../config/balance';
import {
  NO_BASE_LEVEL,
  baseLevelBlocker,
  baseLevelFromParam,
  baseLevelCost,
  baseLevelGears,
  baseLevelReach,
  baseLevelTotal,
  buyBaseLevel,
  isBaseLevel,
  nextBaseStep,
  sanitizeBaseLevel,
  type BaseLevelWallet,
} from './baseLevel';
import { createMatch, playCard, plantAt, cardPlay, type MatchState } from './match';
import { fusePlants, levelUpOffer, levelUpPlant } from './sownActions';
import { roundCount, type OutbreakId } from './outbreaks';
import { infusionCost, levelBonus, levelUpCost } from './plants';
import { researchLevelCap, type ResearchId } from './research';
import { levelCapAt } from './unlocks';
import { upgradeCost } from './shop';

/**
 * Nivel base de la disparadora (T-023; N-01 a N-06 decididas el 22 nov 2026 con la recomendacion): se compra en el
 * Invernadero, del 1 al 5 y, con la investigacion `level10` (T-083), hasta el 10; con `level15` (T-106), hasta el 15, y con `level20` (0.42.0), hasta el 20. Toda disparadora sembrada en una partida
 * nueva nace en ese nivel.
 */

const LEVEL10: readonly ResearchId[] = ['level10'];
const LEVEL15: readonly ResearchId[] = ['level10', 'level15'];
const LEVEL20: readonly ResearchId[] = ['level10', 'level15', 'level20'];
const STEPS = Array.from({ length: BASE_LEVEL.max - 1 }, (_, i) => i + 2);
const wallet = (seeds: number, baseLevel = NO_BASE_LEVEL, research: readonly ResearchId[] = [], gears = 1_000_000): BaseLevelWallet => ({ seeds, gears, baseLevel, research });

describe('comprar el nivel base', () => {
  it('sin comprar nada es el 1, y el siguiente paso es el 2 con su precio', () => {
    expect(nextBaseStep(wallet(0))).toEqual({ level: 2, cost: BASE_LEVEL.first, gears: 0 });
    expect(baseLevelBlocker(wallet(0))).toBe('seeds');
    expect(baseLevelBlocker(wallet(BASE_LEVEL.first))).toBeNull();
  });

  it('comprar descuenta las semillas y sube un paso', () => {
    const bought = buyBaseLevel(wallet(BASE_LEVEL.first + 7, 1, [], 40));
    expect(bought).toEqual({ seeds: 7, gears: 40, baseLevel: 2, research: [] });
  });

  it('sin semillas suficientes no cambia nada', () => {
    const poor = wallet(BASE_LEVEL.first - 1);
    expect(buyBaseLevel(poor)).toBe(poor);
  });

  it('sin investigar no pasa del 5: el paso al 6 sale, pero pide la investigacion y no cobra (T-083)', () => {
    const top = wallet(1_000_000, BASE_LEVEL.open);
    expect(BASE_LEVEL.open).toBe(5);
    expect(baseLevelReach([])).toBe(5);
    expect(nextBaseStep(top)).toEqual({ level: 6, cost: baseLevelCost(6), gears: 0 });
    expect(baseLevelBlocker(top)).toBe('research');
    expect(buyBaseLevel(top)).toBe(top);
  });

  it('con `level10` sube hasta el 10, y el paso al 11 pide `level15` (T-106)', () => {
    expect(baseLevelReach(LEVEL10)).toBe(10);
    expect(baseLevelBlocker(wallet(1_000_000, 5, LEVEL10))).toBeNull();
    const ten = wallet(1_000_000, 10, LEVEL10);
    expect(baseLevelBlocker(ten)).toBe('research');
    expect(buyBaseLevel(ten)).toBe(ten);
    expect(baseLevelBlocker({ ...ten, research: LEVEL15 })).toBeNull();
  });

  it('con `level15` sube hasta el 15, y el paso al 16 pide `level20` (0.42.0)', () => {
    expect(baseLevelReach(LEVEL15)).toBe(15);
    const fifteen = wallet(1_000_000, 15, LEVEL15);
    expect(baseLevelBlocker(fifteen)).toBe('research');
    expect(buyBaseLevel(fifteen)).toBe(fifteen);
    expect(baseLevelBlocker({ ...fifteen, research: LEVEL20 })).toBeNull();
  });

  it('con `level20` sube hasta el 20, y ahi dice "Maximo" y no cobra', () => {
    expect(baseLevelReach(LEVEL20)).toBe(20);
    const top = wallet(1_000_000, BASE_LEVEL.max, LEVEL20);
    expect(BASE_LEVEL.max).toBe(20);
    expect(nextBaseStep(top)).toBeNull();
    expect(baseLevelBlocker(top)).toBe('max-level');
    expect(buyBaseLevel(top)).toBe(top);
  });

  it('del 1 al 20 se puede subir paso a paso, y dos compras seguidas cobran dos pasos distintos', () => {
    let w = wallet(baseLevelTotal(), NO_BASE_LEVEL, LEVEL20, 24_360);
    for (let level = 2; level <= BASE_LEVEL.max; level++) {
      w = buyBaseLevel(w);
      expect(w.baseLevel).toBe(level);
    }
    expect(w).toMatchObject({ seeds: 0, gears: 0 });
  });

  it('hasta el 5, cada paso cuesta un 62 % mas; desde el 6, que cuesta 8000, un 25 % mas (T-106, Carmine), redondeado a 100', () => {
    const prices = STEPS.map(baseLevelCost);
    expect(prices).toEqual([1500, 2400, 3900, 6400, 8000, 10_000, 12_500, 15_600, 19_500, 24_400, 30_500, 38_100, 47_700, 59_600, 74_500, 93_100, 116_400, 145_500, 181_900]);
    for (let i = 1; i < prices.length; i++) expect(prices[i]).toBeGreaterThan(prices[i - 1]);
    for (let i = 5; i < prices.length; i++) expect(prices[i] / prices[i - 1]).toBeCloseTo(1.25, 1);
    expect(baseLevelTotal(5)).toBe(14_200);
    expect(baseLevelTotal(10)).toBe(79_800);
    expect(baseLevelTotal(15)).toBe(280_100);
    expect(baseLevelTotal()).toBe(891_500);
    expect(() => baseLevelCost(1)).toThrow();
    expect(() => baseLevelCost(BASE_LEVEL.max + 1)).toThrow();
  });

  it('desde el paso al 11 pide ademas engranajes: el 3 % de sus semillas, la proporcion de la mesa (0.42.0, Carmine)', () => {
    expect(STEPS.map(baseLevelGears)).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 730, 920, 1140, 1430, 1790, 2240, 2790, 3490, 4370, 5460]);
    expect(BASE_LEVEL.gears.percent / 100).toBe(RESEARCH.startCoins5.gears / RESEARCH.startCoins5.price);
  });

  it('sin engranajes bastantes no sube ni cobra las semillas; con ellos, se pagan los dos', () => {
    const short = wallet(24_500, 10, LEVEL15, 729);
    expect(baseLevelBlocker(short)).toBe('gears');
    expect(buyBaseLevel(short)).toBe(short);
    expect(baseLevelBlocker(wallet(24_399, 10, LEVEL15, 0))).toBe('seeds');
    expect(buyBaseLevel({ ...short, gears: 735 })).toMatchObject({ seeds: 100, gears: 5, baseLevel: 11 });
    // Hasta el 10, solo semillas.
    expect(buyBaseLevel(wallet(19_500, 9, LEVEL10, 0))).toMatchObject({ seeds: 0, gears: 0, baseLevel: 10 });
  });

  it('el paso al 5 sigue siendo el articulo mas caro del Laboratorio sin investigar (N-03)', () => {
    expect(baseLevelCost(BASE_LEVEL.open)).toBeGreaterThan(Math.max(...SHOP.powerPrices, upgradeCost(POWER_LEVELS.max), RESEARCH.level10.price));
  });

  it('cada paso da lo mismo que un nivel de partida, con el premio del 5 (N-02, N-05)', () => {
    // T-035: compuesto, un 28 % por nivel y un 80 % (y un 25 % de vida) en el 5 (0.30.21).
    expect(levelBonus(3).damage).toBeCloseTo((1 + LEVELING.damagePerLevel) ** 2 - 1);
    expect(levelBonus(5).damage).toBeCloseTo(1.28 ** 3 * 1.8 - 1);
    expect(levelBonus(5).hp).toBeCloseTo(0.25);
  });

  it('lo guardado que no es un nivel base cuenta como el 1', () => {
    expect(isBaseLevel(3)).toBe(true);
    for (const bad of [0, 21, 2.5, '3', null, undefined]) {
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
    // Sin investigar llega al 5, el tope de las rondas; con lo de la mesa, al suyo, que es el tope de todas (T-083).
    for (const research of [LEVEL10, LEVEL15, LEVEL20]) expect(baseLevelReach(research)).toBe(researchLevelCap(research));
    expect(researchLevelCap(LEVEL20)).toBe(BASE_LEVEL.max);
    for (const outbreak of OUTBREAKS) {
      for (let round = 0; round < outbreak.rounds.length; round++) expect(levelCapAt(outbreak.id, round)).toBeGreaterThanOrEqual(BASE_LEVEL.open);
    }
  });

  it('una partida sin decir nada es de nivel base 1, y uno que no existe no se acepta', () => {
    expect(createMatch().baseLevel).toBe(NO_BASE_LEVEL);
    expect(() => createMatch(undefined, 0, undefined, false, undefined, 21)).toThrow();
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
    for (const bad of ['', '0', '21', 'cinco', '2.5']) expect(baseLevelFromParam(bad)).toBeNull();
  });
});
