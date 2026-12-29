import { describe, expect, it } from 'vitest';
import { OUTBREAKS, RESEARCH, SHOOTER } from '../config/balance';
import { ACTS } from './acts';
import type { Cell } from './board';
import { cardPlay, createMatch, createMine, createPlant, createWall, playCard, plantAt, type Plant, type Sown } from './match';
import { fusePlants, infuseWithElement, levelUpOffer, levelUpPlant } from './sownActions';
import { outbreakScript, roundCount } from './outbreaks';
import { plantMaxHp } from './plants';
import {
  RESEARCH_IDS,
  RESEARCH_STEPS,
  doResearch,
  healingOf,
  isResearchList,
  isResearchTableOpen,
  isResearched,
  nextResearch,
  researchBlocker,
  carryLimit,
  researchGears,
  researchLevel,
  researchLevelCap,
  researchOpener,
  sanitizeResearch,
  startingCoins,
  type ResearchId,
  type ResearchWallet,
} from './research';
import { levelCap, matchUnlocks, roundUnlocks } from './unlocks';

/**
 * Investigaciones (T-083, Carmine, 16 dic 2026): la mesa de Patty y Ada se abre al vencer a Melissa, y `level10` sube el
 * tope de nivel de las disparadoras al 10 en todos los brotes por 5000 semillas. Desde T-106 va por lineas: `level15`, las
 * monedas de inicio y A toda marcha (que pide tambien engranajes).
 */

const wallet = (seeds: number, defeated: readonly string[] = ['melissa'], gears = 0): ResearchWallet => ({ seeds, gears, defeated, research: [] });
/** Con el tercer acto abierto. */
const CITY = ['melissa', 'nimda'];
const at = { lane: 2, col: 3 };

describe('investigar en la mesa', () => {
  it('la mesa esta con el Taller: al vencer a Melissa', () => {
    expect(isResearchTableOpen([])).toBe(false);
    expect(isResearchTableOpen(['creeper', 'michelangelo'])).toBe(false);
    expect(isResearchTableOpen(['creeper', 'melissa'])).toBe(true);
  });

  it('`level10` cuesta 5000 semillas y sube el tope al 10 (Carmine)', () => {
    expect(RESEARCH.level10).toEqual({ price: 5000, after: 'melissa', levelCap: 10 });
  });

  it('investigar descuenta el precio y lo apunta; dos veces no cobra dos', () => {
    const done = doResearch(wallet(5200), 'level10');
    expect(done).toEqual({ seeds: 200, gears: 0, defeated: ['melissa'], research: ['level10'] });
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

  it('dos niveles cada una, de 10.000 y 15.000 semillas: el 1, con la mesa; el 2, desde el tercer acto (T-106)', () => {
    for (const act of ['fuse', 'infuse'] as const) {
      expect(RESEARCH_STEPS[act].map((id) => RESEARCH[id].price)).toEqual([10_000, 15_000]);
      expect(RESEARCH_STEPS[act].map((id) => RESEARCH[id].heal)).toEqual([0.5, 1]);
      expect(RESEARCH_STEPS[act].map((id) => RESEARCH[id].after)).toEqual([RESEARCH.level10.after, RESEARCH.level15.after]);
    }
  });

  it('el nivel 2 pide el 1; cada pasiva va por su lado', () => {
    const rich = wallet(30_000, CITY);
    expect(researchBlocker(rich, 'fuseHeal2')).toBe('locked');
    expect(doResearch(rich, 'fuseHeal2')).toBe(rich);
    const one = doResearch(rich, 'fuseHeal1');
    expect(one).toMatchObject({ seeds: 20_000, research: ['fuseHeal1'] });
    expect([researchLevel(one.research, 'fuse'), researchLevel(one.research, 'infuse')]).toEqual([1, 0]);
    // Con el 1 y semillas, pero sin Nimda vencida, espera.
    expect(researchBlocker({ ...one, defeated: ['melissa'] }, 'fuseHeal2')).toBe('locked');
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

describe('las lineas de la mesa (T-106, Carmine, 25 dic 2026)', () => {
  it('cada investigacion esta en una linea, y cada una pide la anterior de la suya', () => {
    const lines: ReadonlyArray<readonly ResearchId[]> = Object.values(RESEARCH_STEPS);
    expect(lines.flat().sort()).toEqual([...RESEARCH_IDS].sort());
    for (const line of lines) {
      line.forEach((id, i) => {
        const step = RESEARCH[id];
        expect('needs' in step ? step.needs : undefined).toBe(line[i - 1]);
      });
    }
  });

  it('lo del tercer acto se abre al vencer al ultimo jefe del segundo', () => {
    const city = ACTS.find((act) => act.id === 'city')!;
    const first = OUTBREAKS.findIndex((outbreak) => outbreak.id === city.from);
    expect(RESEARCH.level15.after).toBe(OUTBREAKS[first - 1].id);
  });

  it('`level15` cuesta 20.000 semillas (0.42.0; antes, 15.000), pide `level10` y el tercer acto, y sube el tope al 15', () => {
    const rich = { ...wallet(20_000), research: ['level10'] as const };
    expect(researchBlocker(rich, 'level15')).toBe('locked');
    expect(researchBlocker(wallet(20_000, CITY), 'level15')).toBe('locked');
    const done = doResearch({ ...rich, defeated: CITY }, 'level15');
    expect(done).toMatchObject({ seeds: 0, research: ['level10', 'level15'] });
    expect(researchLevelCap(done.research)).toBe(15);
    expect([nextResearch([], 'shooters'), nextResearch(['level10'], 'shooters'), nextResearch(done.research, 'shooters')]).toEqual(['level10', 'level15', 'level20']);
  });

  it('`level20` cuesta 40.000 semillas y 3000 engranajes y sube el tope al 20 (0.42.0, Carmine)', () => {
    expect(RESEARCH.level20).toEqual({ price: 40_000, gears: 3000, afterNumber: 15, levelCap: 20, needs: 'level15' });
    const all: readonly ResearchId[] = ['level10', 'level15', 'level20'];
    expect(researchLevelCap(all)).toBe(20);
    expect(nextResearch(all, 'shooters')).toBeNull();
  });

  it('`level20` se abre al vencer el brote 15, y mientras no exista no se puede investigar (0.42.1, Carmine)', () => {
    const fifteen = Array.from({ length: 15 }, (_, i) => ({ id: OUTBREAKS[i % OUTBREAKS.length].id }));
    expect(researchOpener('level20', fifteen.slice(0, 14))).toBeNull();
    expect(researchOpener('level20', fifteen)).toBe(fifteen[14].id);
    expect(researchOpener('level15')).toBe('nimda');
    const rich = { ...wallet(1_000_000, OUTBREAKS.map(({ id }) => id), 10_000), research: ['level10', 'level15'] as const };
    // Al llegar el brote 15 a `OUTBREAKS`, vencerlo lo abre.
    expect(researchBlocker(rich, 'level20')).toBe(OUTBREAKS.length < 15 ? 'locked' : null);
    expect(doResearch(rich, 'level20') === rich).toBe(OUTBREAKS.length < 15);
    expect(researchBlocker({ ...rich, defeated: OUTBREAKS.slice(0, 14).map(({ id }) => id) }, 'level20')).toBe('locked');
  });

  it('las monedas de inicio: veinte niveles de 10.000 semillas: de 100 en 100 hasta 1000, de 200 en 200 hasta el 19 y 300 el 20 (0.43.0, Carmine), en cualquier brote', () => {
    const steps = RESEARCH_STEPS.coins;
    expect(steps.map((id) => RESEARCH[id].price)).toEqual(steps.map(() => 10_000));
    expect(steps.map((_, i) => startingCoins(steps.slice(0, i + 1)))).toEqual([
      100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1200, 1400, 1600, 1800, 2000, 2200, 2400, 2600, 2800, 3100,
    ]);
    expect(startingCoins([])).toBe(0);
    for (const outbreak of ['creeper', 'melissa', 'sasser'] as const) {
      const start = outbreakScript(outbreak).startingBalance;
      const balance = (research: readonly ResearchId[]) => createMatch(undefined, 0, outbreak, false, undefined, 1, [], undefined, undefined, research).balance;
      expect([balance([]), balance(steps.slice(0, 1)), balance(steps)]).toEqual([start, start + 100, start + 3100]);
    }
  });

  it('las monedas de inicio piden ademas engranajes del nivel 5 en adelante, los que valen sus semillas (T-107)', () => {
    expect(RESEARCH_STEPS.coins.map(researchGears)).toEqual([0, 0, 0, 0, ...Array.from({ length: 16 }, () => 300)]);
    // La misma equivalencia que A toda marcha: 10.000 semillas, 300 engranajes.
    expect(researchGears('startCoins5') / RESEARCH.startCoins5.price).toBe(researchGears('fullThrottle1') / RESEARCH.fullThrottle1.price);
    const four = { ...wallet(10_000, ['melissa'], 299), research: RESEARCH_STEPS.coins.slice(0, 4) };
    expect(researchBlocker(four, 'startCoins5')).toBe('gears');
    expect(doResearch({ ...four, gears: 300 }, 'startCoins5')).toMatchObject({ seeds: 0, gears: 0 });
  });

  it('la mochila: 3 por 8000 semillas y 4 por 20.000 y 900 engranajes, desde que se abre la mesa (T-107)', () => {
    expect([[], ['backpack1'], ['backpack1', 'backpack2'], ['backpack2']].map((done) => carryLimit(done as ResearchId[]))).toEqual([2, 3, 4, 2]);
    expect(researchBlocker(wallet(8000, []), 'backpack1')).toBe('locked');
    const one = doResearch(wallet(28_000, ['melissa'], 900), 'backpack1');
    expect(one).toMatchObject({ seeds: 20_000, gears: 900, research: ['backpack1'] });
    expect(researchBlocker(wallet(20_000, ['melissa'], 900), 'backpack2')).toBe('locked');
    expect(researchBlocker({ ...one, gears: 899 }, 'backpack2')).toBe('gears');
    expect(doResearch(one, 'backpack2')).toMatchObject({ seeds: 0, gears: 0, research: ['backpack1', 'backpack2'] });
  });

  it('A toda marcha: el nivel n cuesta 15.000 n semillas y 450 n engranajes (0.42.0, un 50 % mas), y se pagan los dos', () => {
    const steps = RESEARCH_STEPS.throttle;
    expect(steps.map((id) => RESEARCH[id].price)).toEqual([15_000, 30_000, 45_000, 60_000, 75_000]);
    expect(steps.map(researchGears)).toEqual([450, 900, 1350, 1800, 2250]);
    expect(researchGears('level10')).toBe(0);
    expect(researchBlocker(wallet(14_999, ['melissa'], 450), 'fullThrottle1')).toBe('seeds');
    const short = wallet(15_000, ['melissa'], 449);
    expect(researchBlocker(short, 'fullThrottle1')).toBe('gears');
    expect(doResearch(short, 'fullThrottle1')).toBe(short);
    expect(doResearch(wallet(15_500, ['melissa'], 470), 'fullThrottle1')).toMatchObject({ seeds: 500, gears: 20, research: ['fullThrottle1'] });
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

  it('con `level15`, sube hasta el 15 en todos los brotes y una puede nacer en el (T-106)', () => {
    const research: readonly ResearchId[] = ['level10', 'level15'];
    for (const outbreak of ['creeper', 'melissa', 'sasser'] as const) {
      expect(levelCap(createMatch(undefined, 0, outbreak, true, undefined, 1, [], undefined, undefined, research))).toBe(15);
    }
    const match = playCard(createMatch(1000, 0, 'creeper', true, undefined, 15, [], undefined, undefined, research), 'shooter', at);
    expect(plantAt(match, at)?.shooter.level).toBe(15);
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
