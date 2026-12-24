import { describe, expect, it } from 'vitest';
import { RESEARCH, SHOOTER } from '../config/balance';
import type { Cell } from './board';
import { cardPlay, createMatch, createMine, createPlant, createWall, fusePlants, infuseWithElement, levelUpOffer, levelUpPlant, playCard, plantAt, type Plant, type Sown } from './match';
import { roundCount } from './outbreaks';
import { plantMaxHp } from './plants';
import {
  HEALING_RESEARCH,
  RESEARCH_IDS,
  doResearch,
  healingLevel,
  healingOf,
  isResearchList,
  isResearchTableOpen,
  isResearched,
  researchBlocker,
  researchLevelCap,
  sanitizeResearch,
  type ResearchId,
  type ResearchWallet,
} from './research';
import { levelCap, matchUnlocks, roundUnlocks } from './rounds';

/**
 * Investigaciones (T-083, Carmine, 16 dic 2026): la mesa de Patty y Ada se abre al vencer a Melissa, y `level10` sube el
 * tope de nivel de las disparadoras al 10 en todos los brotes por 5000 semillas.
 */

const wallet = (seeds: number, defeated: readonly string[] = ['melissa']): ResearchWallet => ({ seeds, defeated, research: [] });
const at = { lane: 2, col: 3 };

describe('investigar en la mesa', () => {
  it('la mesa esta con el Taller: al vencer a Melissa', () => {
    expect(isResearchTableOpen([])).toBe(false);
    expect(isResearchTableOpen(['creeper', 'michelangelo'])).toBe(false);
    expect(isResearchTableOpen(['creeper', 'melissa'])).toBe(true);
  });

  it('`level10` cuesta 5000 semillas y sube el tope al 10 (Carmine)', () => {
    expect(RESEARCH_IDS).toEqual(['level10', 'fuseHeal1', 'fuseHeal2', 'infuseHeal1', 'infuseHeal2']);
    expect(RESEARCH.level10).toEqual({ price: 5000, after: 'melissa', levelCap: 10 });
  });

  it('investigar descuenta el precio y lo apunta; dos veces no cobra dos', () => {
    const done = doResearch(wallet(5200), 'level10');
    expect(done).toEqual({ seeds: 200, defeated: ['melissa'], research: ['level10'] });
    expect(isResearched(done.research, 'level10')).toBe(true);
    expect(researchBlocker(done, 'level10')).toBe('done');
    expect(doResearch(done, 'level10')).toBe(done);
  });

  it('sin semillas o sin Melissa vencida no se puede, y no cambia nada', () => {
    const poor = wallet(4999);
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

describe('las pasivas: fusionar e infundir curan (T-105, Carmine, 24 dic 2026)', () => {
  const plant = (hp: number, cannons: 1 | 2 = 1): Plant => ({ ...createPlant({ element: null, cannons, level: 1 }), hp });
  const board = (research: readonly ResearchId[], cells: ReadonlyArray<readonly [Cell, Sown]>) => {
    const match = createMatch(5000, 0, 'melissa', true, undefined, 1, [], undefined, undefined, research);
    const sownIn = (lane: number, col: number) => cells.find(([c]) => c.lane === lane && c.col === col)?.[1] ?? null;
    return { ...match, plants: match.plants.map((row, lane) => row.map((_, col) => sownIn(lane, col))) };
  };
  const from = { lane: 0, col: 0 };

  it('dos niveles cada una, de 10.000 y 15.000 semillas, desde que se abre la mesa', () => {
    for (const act of ['fuse', 'infuse'] as const) {
      expect(HEALING_RESEARCH[act].map((id) => RESEARCH[id].price)).toEqual([10_000, 15_000]);
      expect(HEALING_RESEARCH[act].map((id) => RESEARCH[id].heal)).toEqual([0.5, 1]);
      expect(HEALING_RESEARCH[act].every((id) => RESEARCH[id].after === RESEARCH.level10.after)).toBe(true);
    }
  });

  it('el nivel 2 pide el 1; cada pasiva va por su lado', () => {
    const rich = wallet(30_000);
    expect(researchBlocker(rich, 'fuseHeal2')).toBe('locked');
    expect(doResearch(rich, 'fuseHeal2')).toBe(rich);
    const one = doResearch(rich, 'fuseHeal1');
    expect(one).toMatchObject({ seeds: 20_000, research: ['fuseHeal1'] });
    expect([healingLevel(one.research, 'fuse'), healingLevel(one.research, 'infuse')]).toEqual([1, 0]);
    expect(researchBlocker(one, 'infuseHeal2')).toBe('locked');
    const two = doResearch(one, 'fuseHeal2');
    expect(two).toMatchObject({ seeds: 5000, research: ['fuseHeal1', 'fuseHeal2'] });
    expect([healingOf([], 'fuse'), healingOf(one.research, 'fuse'), healingOf(two.research, 'fuse'), healingOf(two.research, 'infuse')]).toEqual([0, 0.5, 1, 0]);
  });

  it('fusionar cura la mitad o toda la vida de la que queda, sin pasarse', () => {
    const cells = [[from, plant(60)], [at, plant(90)]] as const;
    const hp = (research: readonly ResearchId[]) => plantAt(fusePlants(board(research, cells), from, at), at)?.hp;
    expect(hp([])).toBe(150);
    expect(hp(['infuseHeal1'])).toBe(150);
    expect(hp(['fuseHeal1'])).toBe(450);
    expect(hp(['fuseHeal1', 'fuseHeal2'])).toBe(600);
    expect(plantAt(fusePlants(board(['fuseHeal1'], [[from, plant(300)], [at, plant(290)]]), from, at), at)?.hp).toBe(600);
  });

  it('infundir cura con la carta y arrastrando una mina o un muro', () => {
    const full = plantMaxHp({ element: 'ice', cannons: 1, level: 1 });
    const half = SHOOTER.hp / 2;
    const card = (research: readonly ResearchId[]) => plantAt(playCard(board(research, [[at, plant(half)]]), 'ice', at), at)?.hp;
    expect(card([])).toBeCloseTo(full * 0.5);
    expect(card(['fuseHeal1'])).toBeCloseTo(full * 0.5);
    expect(card(['infuseHeal1'])).toBeCloseTo(full);
    const low = board(['infuseHeal1'], [[at, plant(30)], [from, createMine('ice')]]);
    expect(plantAt(infuseWithElement(low, from, at), at)?.hp).toBeCloseTo(full * 0.6);
    const wall = board(['infuseHeal1', 'infuseHeal2'], [[at, plant(30)], [from, createWall()]]);
    expect(plantAt(infuseWithElement(wall, from, at), at)?.hp).toBe(plantMaxHp({ element: 'shield', cannons: 1, level: 1 }));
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
