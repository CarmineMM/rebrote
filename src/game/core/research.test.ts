import { describe, expect, it } from 'vitest';
import { RESEARCH } from '../config/balance';
import { cardPlay, createMatch, levelUpOffer, levelUpPlant, playCard, plantAt } from './match';
import { roundCount } from './outbreaks';
import {
  RESEARCH_IDS,
  doResearch,
  isResearchList,
  isResearchTableOpen,
  isResearched,
  researchBlocker,
  researchLevelCap,
  sanitizeResearch,
  type ResearchWallet,
} from './research';
import { levelCap, matchUnlocks, roundUnlocks } from './rounds';

/**
 * Investigaciones (T-083, Carmine, 16 dic 2026): la mesa de Patty y Ada se abre al vencer a Melissa, y `level10` sube el
 * tope de nivel de las disparadoras al 10 en todos los brotes por 3000 semillas.
 */

const wallet = (seeds: number, defeated: readonly string[] = ['melissa']): ResearchWallet => ({ seeds, defeated, research: [] });
const at = { lane: 2, col: 3 };

describe('investigar en la mesa', () => {
  it('la mesa esta con el Taller: al vencer a Melissa', () => {
    expect(isResearchTableOpen([])).toBe(false);
    expect(isResearchTableOpen(['creeper', 'michelangelo'])).toBe(false);
    expect(isResearchTableOpen(['creeper', 'melissa'])).toBe(true);
  });

  it('`level10` cuesta 3000 semillas y sube el tope al 10 (Carmine)', () => {
    expect(RESEARCH_IDS).toEqual(['level10']);
    expect(RESEARCH.level10).toEqual({ price: 3000, after: 'melissa', levelCap: 10 });
  });

  it('investigar descuenta el precio y lo apunta; dos veces no cobra dos', () => {
    const done = doResearch(wallet(3200), 'level10');
    expect(done).toEqual({ seeds: 200, defeated: ['melissa'], research: ['level10'] });
    expect(isResearched(done.research, 'level10')).toBe(true);
    expect(researchBlocker(done, 'level10')).toBe('done');
    expect(doResearch(done, 'level10')).toBe(done);
  });

  it('sin semillas o sin Melissa vencida no se puede, y no cambia nada', () => {
    const poor = wallet(2999);
    expect(researchBlocker(poor, 'level10')).toBe('seeds');
    expect(doResearch(poor, 'level10')).toBe(poor);
    const early = wallet(99_999, ['creeper', 'michelangelo']);
    expect(researchBlocker(early, 'level10')).toBe('locked');
    expect(doResearch(early, 'level10')).toBe(early);
  });

  it('lo guardado: solo investigaciones que existen, sin repetidas', () => {
    expect(isResearchList([])).toBe(true);
    expect(isResearchList(['level10'])).toBe(true);
    for (const bad of [['level10', 'level10'], ['nada'], 'level10', null, [3]]) expect(isResearchList(bad)).toBe(false);
    expect(sanitizeResearch(['nada', 'level10', 'level10'])).toEqual(['level10']);
    expect(sanitizeResearch({ level10: true })).toEqual([]);
  });
});

describe('`level10` en la partida', () => {
  it('sin investigar, el tope sigue en el 5; con ella, en el 10 en todos los brotes y todas las rondas', () => {
    expect(researchLevelCap([])).toBe(0);
    expect(researchLevelCap(['level10'])).toBe(10);
    for (const outbreak of ['creeper', 'elkCloner', 'melissa', 'chernobyl'] as const) {
      for (let round = 0; round < roundCount(outbreak); round++) {
        expect(levelCap(createMatch(undefined, round, outbreak))).toBe(5);
        expect(levelCap(createMatch(undefined, round, outbreak, true, undefined, 1, [], undefined, undefined, ['level10']))).toBe(10);
      }
    }
  });

  it('una disparadora sube del 5 al 10 y ahi dice "Maximo"', () => {
    const last = roundCount('chernobyl') - 1;
    let match = createMatch(1_000_000, last, 'chernobyl', true, undefined, 5, [], undefined, undefined, ['level10']);
    match = playCard(match, 'shooter', at);
    expect(levelUpOffer(match, at)).toMatchObject({ level: 5, cap: 10, blocker: null });
    for (let level = 6; level <= 10; level++) {
      match = levelUpPlant(match, at);
      expect(plantAt(match, at)?.shooter.level).toBe(level);
    }
    expect(levelUpOffer(match, at)).toMatchObject({ level: 10, cap: 10, cost: null, capRaisedAt: null, blocker: 'max-level' });
    expect(cardPlay(match, 'shooter', { lane: 0, col: 0 }).cost).toBeGreaterThan(0);
  });

  it('nace con su nivel base del 6 al 10', () => {
    const match = playCard(createMatch(1000, 0, 'melissa', true, undefined, 8, [], undefined, undefined, ['level10']), 'shooter', at);
    expect(plantAt(match, at)?.shooter.level).toBe(8);
  });

  it('el aviso de subir de nivel del brote 2 dice el tope de verdad, el 10', () => {
    const index = Array.from({ length: roundCount('elkCloner') }, (_, i) => i).find((i) =>
      roundUnlocks('elkCloner', i).some((unlock) => unlock.kind === 'feature' && unlock.feature === 'levelUp'),
    );
    expect(index).toBeDefined();
    expect(roundUnlocks('elkCloner', index!)).toContainEqual({ kind: 'levelCap', level: 5 });
    const match = createMatch(undefined, index!, 'elkCloner', false, undefined, 1, [], undefined, undefined, ['level10']);
    expect(matchUnlocks(match, index!)).toContainEqual({ kind: 'levelCap', level: 10 });
    expect(matchUnlocks(match, index!)).not.toContainEqual({ kind: 'levelCap', level: 5 });
  });

  it('el aviso de lo nuevo sale hasta vencer el brote; al rejugarlo, en ninguna ronda (0.31.3)', () => {
    for (const outbreak of ['creeper', 'elkCloner', 'melissa'] as const) {
      const rounds = Array.from({ length: roundCount(outbreak) }, (_, i) => i);
      const notices = (replay: boolean) => rounds.flatMap((i) => matchUnlocks(createMatch(undefined, i, outbreak, replay), i));
      expect(notices(false).length).toBeGreaterThan(0);
      expect(notices(true)).toEqual([]);
    }
  });

  it('una partida guarda lo investigado al empezar y lo que no existe no se acepta', () => {
    expect(createMatch().research).toEqual([]);
    expect(() => createMatch(undefined, 0, 'creeper', false, undefined, 1, [], undefined, undefined, ['nada' as never])).toThrow();
  });
});
