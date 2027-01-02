import { describe, expect, it } from 'vitest';
import { BOARD, LIVES, OUTBREAKS, REFUGE, SEEDS } from '../config/balance';
import { createMatch, type MatchState } from './match';
import { FIRST_OUTBREAK, roundCount, type OutbreakId } from './outbreaks';
import { NO_JOBS, openRefuge, type Jobs, type Refuge } from './refuge';
import { roundScript, stepRound } from './rounds';
import {
  addSeeds,
  creditRound,
  defeatGift,
  heartBonusPercent,
  inFinalFight,
  newMatchSeeds,
  openingBonusCap,
  rollSeedPercent,
  rollSeeds,
  seedCaps,
  seedPayout,
  settleSeeds,
  victoryBonusPercent,
  victoryBonusSeeds,
} from './seeds';

const HOLE_X = BOARD.columns + 0.75;
/** El azar mas bajo y el mas alto que da Math.random. */
const LOW = () => 0;
const HIGH = () => 0.999_999;

/** La ronda en curso, ya despejada: todos sus grupos fuera y ningun enemigo vivo. El siguiente paso la da por superada. */
function cleared(state: MatchState): MatchState {
  const { groups } = roundScript(state.outbreak, state.round.index);
  return { ...state, enemies: [], round: { ...state.round, phase: 'attack', elapsedMs: 999_999, released: groups.length } };
}

/**
 * Juega un brote entero (el 1 si no se dice), ronda a ronda, con el azar `random` y las vidas `lives`; perdiendo en
 * `loseAt` (desde 0) si se dice. Con reparto (`jobs`) o con sitio en el cesto (`basketRoom`), el Refugio de Ada esta
 * abierto, con el cesto lleno hasta dejar ese sitio; `refuge` pone otro (o ninguno, con null).
 */
function play(
  random: () => number,
  {
    replay = false,
    lives = LIVES.start,
    loseAt,
    outbreak = FIRST_OUTBREAK,
    jobs = NO_JOBS,
    basketRoom,
    refuge,
  }: { replay?: boolean; lives?: number; loseAt?: number; outbreak?: OutbreakId; jobs?: Jobs; basketRoom?: number; refuge?: Refuge | null } = {},
): MatchState {
  const open = jobs !== NO_JOBS || basketRoom !== undefined;
  const home = refuge !== undefined ? refuge : open ? { ...openRefuge(), basket: REFUGE.seedbed.basket - (basketRoom ?? REFUGE.seedbed.basket) } : null;
  const context = { refuge: home };
  let state: MatchState = { ...createMatch(undefined, 0, outbreak, replay, undefined, 1, [], {}, jobs), lives };
  while (state.round.phase !== 'won') {
    if (state.round.index === loseAt) return settleSeeds({ ...state, lives: 0 }, random, context);
    state = stepRound(cleared(state), 16, HOLE_X, random).state;
  }
  return settleSeeds(state, random, context);
}

describe('semillas: cada recompensa, al azar entre un porcentaje y otro de su tope (T-020, C-02 y C-03)', () => {
  it('la primera vez, entre el 75 y el 100 % del tope, los dos incluidos', () => {
    expect(rollSeedPercent(false, LOW)).toBe(SEEDS.firstPercent.min);
    expect(rollSeedPercent(false, HIGH)).toBe(SEEDS.firstPercent.max);
    expect(SEEDS.firstPercent).toEqual({ min: 75, max: 100 });
  });

  it('en un brote ya vencido, entre el 15 y el 25 %', () => {
    expect(rollSeedPercent(true, LOW)).toBe(SEEDS.replayPercent.min);
    expect(rollSeedPercent(true, HIGH)).toBe(SEEDS.replayPercent.max);
    expect(SEEDS.replayPercent).toEqual({ min: 15, max: 25 });
  });

  it('nunca sale del margen ni da decimales, con cualquier azar', () => {
    for (let i = 0; i < 1000; i++) {
      const random = () => i / 1000;
      for (const replay of [false, true]) {
        const { min, max } = replay ? SEEDS.replayPercent : SEEDS.firstPercent;
        const percent = rollSeedPercent(replay, random);
        expect(Number.isInteger(percent) && percent >= min && percent <= max).toBe(true);
        expect(Number.isInteger(rollSeeds(SEEDS.round, replay, random))).toBe(true);
      }
    }
  });

  it('no da siempre lo mismo: con azares distintos salen cantidades distintas', () => {
    const amounts = new Set(Array.from({ length: 26 }, (_, i) => rollSeeds(SEEDS.round, false, () => i / 26)));
    expect(amounts.size).toBeGreaterThan(10);
  });

  it('redondea hacia abajo: 75 % de 50 son 37', () => {
    expect(rollSeeds(50, false, LOW)).toBe(37);
    expect(rollSeeds(50, true, LOW)).toBe(7);
  });

  it('los topes del brote 1 son los de SEEDS', () => {
    expect(seedCaps(FIRST_OUTBREAK)).toEqual({ round: SEEDS.round, boss: SEEDS.boss });
  });
});

describe('semillas: lo que llevan las rondas de la partida (T-020)', () => {
  it('una partida empieza sin nada sumado ni cobrado, y sabe si su brote ya estaba vencido', () => {
    expect(createMatch().seeds).toEqual(newMatchSeeds(false));
    expect(createMatch(undefined, 0, FIRST_OUTBREAK, true).seeds).toEqual({ replay: true, replayed: false, rounds: 0, earned: 0, payout: null });
  });

  it('cada ronda superada suma lo suyo y cuenta una ronda mas; la 1 del brote 1, tambien el premio de estreno (T-047)', () => {
    const first = creditRound(createMatch(), HIGH);
    expect(first.seeds).toBe(SEEDS.round);
    expect(first.bonus).toBe(SEEDS.round);
    const second = creditRound({ ...first.state, round: createMatch(undefined, 1).round }, LOW);
    expect(second.bonus).toBe(0);
    expect(second.state.seeds).toEqual({ replay: false, replayed: false, rounds: 2, earned: 2 * SEEDS.round + 37, payout: null });
  });

  it('no modifica el estado recibido', () => {
    const state = createMatch();
    creditRound(state, HIGH);
    expect(state.seeds).toEqual(newMatchSeeds());
  });

  it('una partida ya cobrada no suma mas', () => {
    const paid = play(HIGH);
    expect(creditRound(paid, HIGH)).toEqual({ state: paid, seeds: 0, bonus: 0 });
  });
});

describe('semillas: lo que se cobra al acabar (T-020, C-04 y C-05)', () => {
  it('al ganar: las rondas, el jefe y un 10 % de eso por cada vida que queda', () => {
    const won = play(HIGH);
    const rounds = roundCount(FIRST_OUTBREAK) - 1;
    // T-047: con el premio de estreno de la ronda 1, una tirada mas. T-082: y el premio especial de Creeper la primera vez.
    const roundSeeds = rounds * SEEDS.round + openingBonusCap(FIRST_OUTBREAK);
    const bonusSeeds = victoryBonusSeeds(FIRST_OUTBREAK, false, rounds);
    const subtotal = roundSeeds + SEEDS.boss + bonusSeeds;
    expect(won.seeds.payout).toEqual({
      won: true,
      replay: false,
      replayPercent: null,
      rounds,
      roundSeeds,
      bossSeeds: SEEDS.boss,
      bonusPercent: victoryBonusPercent(FIRST_OUTBREAK, false),
      bonusSeeds,
      hearts: LIVES.start,
      heartSeeds: Math.floor((subtotal * LIVES.start * SEEDS.heartPercent) / 100),
      keptPercent: 100,
      giftSeeds: 0,
      help: null,
      countsForHelp: false,
      total: subtotal + Math.floor((subtotal * LIVES.start * SEEDS.heartPercent) / 100),
      // Sin el Taller abierto, ninguna victoria da engranajes (T-073).
      gears: 0,
      // Sin nadie en el semillero, el cesto no suma (T-075).
      seedbed: 0,
      seedbedFull: false,
      bench: 0,
      benchFull: false,
      // Sin Refugio, no llega nadie ni hay exploradores (T-076).
      survivors: null,
      scouts: null,
    });
  });

  it('cuantas mas vidas quedan, mas se cobra', () => {
    const totals = [1, 2, 3].map((lives) => play(HIGH, { lives }).seeds.payout?.total ?? 0);
    expect(totals[0]).toBeLessThan(totals[1]);
    expect(totals[1]).toBeLessThan(totals[2]);
    expect(heartBonusPercent(3)).toBe(30);
    expect(heartBonusPercent(0)).toBe(0);
  });

  it('al perder: solo el 25 % de lo de las rondas superadas, sin jefe ni vidas', () => {
    const lost = play(HIGH, { loseAt: 4 });
    expect(lost.seeds.payout).toEqual({
      won: false,
      replay: false,
      replayPercent: null,
      rounds: 4,
      roundSeeds: 5 * SEEDS.round,
      bossSeeds: 0,
      bonusPercent: 0,
      bonusSeeds: 0,
      hearts: 0,
      heartSeeds: 0,
      keptPercent: SEEDS.defeatPercent,
      giftSeeds: 0,
      help: null,
      countsForHelp: false,
      total: Math.floor((5 * SEEDS.round * SEEDS.defeatPercent) / 100),
      gears: 0,
      seedbed: 0,
      seedbedFull: false,
      bench: 0,
      benchFull: false,
      survivors: null,
      scouts: null,
    });
  });

  it('perder en la ronda 1 no da nada', () => {
    expect(play(HIGH, { loseAt: 0 }).seeds.payout?.total).toBe(0);
  });

  it('una partida a medias no se cobra; una acabada, una sola vez', () => {
    const playing = createMatch();
    expect(settleSeeds(playing)).toBe(playing);
    const paid = play(HIGH);
    expect(settleSeeds(paid, LOW)).toBe(paid);
  });

  it('siempre en enteros', () => {
    for (let i = 0; i < 50; i++) {
      const random = () => (i * 0.37) % 1;
      for (const options of [{}, { replay: true }, { lives: 1 }, { loseAt: 4 }, { replay: true, loseAt: 8 }]) {
        const payout = play(random, options).seeds.payout;
        expect(payout && Object.values(payout).every((value) => value === null || typeof value === 'boolean' || Number.isInteger(value))).toBe(true);
      }
    }
  });
});

describe('semillas: los ejemplos de la task (T-020)', () => {
  /** Lo menos y lo mas que puede dar cada partida, con el azar en un extremo y en el otro. */
  const range = (options: Parameters<typeof play>[1]) => [play(LOW, options), play(HIGH, options)].map((state) => state.seeds.payout?.total);

  // T-082: con 6 rondas y el premio especial de Creeper la primera vez (con 9 rondas, de 920 a 1235, de 778 a 1045 y de
  // 179 a 302).
  it('vencer el brote 1 por primera vez sin perder vidas da unas 1080 (de 951 a 1215)', () => {
    expect(range({})).toEqual([951, 1215]);
  });

  it('vencerlo con una sola vida da menos (de 805 a 1028)', () => {
    expect(range({ lives: 1 })).toEqual([805, 1028]);
  });

  it('volver a vencerlo da mucho menos (de 152 a 256): al repetir no hay premio especial', () => {
    expect(range({ replay: true })).toEqual([152, 256]);
  });

  it('perder en la ronda 5 sin haberlo vencido da poco (de 46 a 62)', () => {
    expect(range({ loseAt: 4 })).toEqual([46, 62]);
  });

  it('perder en el combate final sin haberlo vencido (de 55 a 75; de 83 a 112 con 9 rondas)', () => {
    expect(range({ loseAt: roundCount(FIRST_OUTBREAK) - 1 })).toEqual([55, 75]);
  });

  it('perder en la ronda 5 de un brote ya vencido (de 8 a 15)', () => {
    expect(range({ replay: true, loseAt: 4 })).toEqual([8, 15]);
  });

  it('perder a proposito en el combate final nunca da mas que volver a ganar el brote', () => {
    const bestLoss = play(HIGH, { loseAt: roundCount(FIRST_OUTBREAK) - 1 }).seeds.payout?.total ?? 0;
    const worstReplay = play(LOW, { replay: true, lives: 1 }).seeds.payout?.total ?? 0;
    expect(bestLoss).toBeLessThan(worstReplay);
  });
});

describe('semillas: el saldo (T-020)', () => {
  it('suma sin pasar de 6 cifras y nunca baja de 0', () => {
    expect(addSeeds(100, 50)).toBe(150);
    expect(addSeeds(SEEDS.maxBalance - 10, 500)).toBe(SEEDS.maxBalance);
    expect(SEEDS.maxBalance).toBe(999_999);
    expect(addSeeds(-5, -3)).toBe(0);
  });

  it('lo de una partida perdida tambien suma, por poco que sea', () => {
    const payout = seedPayout(play(HIGH, { loseAt: 3 }));
    expect(addSeeds(1000, payout.total)).toBe(1000 + payout.total);
  });
});

describe('semillas: el premio de estreno (T-047, R9-05)', () => {
  /** La ronda 1 del brote `outbreak`, recien superada, con el brote ya vencido o no. */
  const firstRound = (outbreak: (typeof OUTBREAKS)[number]['id'], replay = false) => createMatch(undefined, 0, outbreak, replay);

  it('solo lo tiene el brote 1, que perdio su ronda de repaso: el 100 % del tope de una ronda', () => {
    expect(OUTBREAKS.filter((outbreak) => outbreak.openingBonus !== undefined).map((outbreak) => [outbreak.id, outbreak.openingBonus])).toEqual([['creeper', 100]]);
    expect(openingBonusCap(FIRST_OUTBREAK)).toBe(SEEDS.round);
    for (const outbreak of OUTBREAKS.slice(1)) expect(openingBonusCap(outbreak.id), outbreak.id).toBe(0);
  });

  it('sale al superar la ronda 1, con el azar de una ronda: entre el 75 y el 100 % la primera vez', () => {
    expect(creditRound(firstRound(FIRST_OUTBREAK), LOW).bonus).toBe(37);
    expect(creditRound(firstRound(FIRST_OUTBREAK), HIGH).bonus).toBe(SEEDS.round);
  });

  it('en un brote ya vencido da lo de repetir, entre el 15 y el 25 %', () => {
    expect(creditRound(firstRound(FIRST_OUTBREAK, true), LOW).bonus).toBe(7);
    expect(creditRound(firstRound(FIRST_OUTBREAK, true), HIGH).bonus).toBe(12);
  });

  it('tiene su propio azar: no tiene por que dar lo mismo que la ronda', () => {
    const rolls = [0, 0.999];
    const credit = creditRound(firstRound(FIRST_OUTBREAK), () => rolls.shift() ?? 0);
    expect([credit.seeds, credit.bonus]).toEqual([37, SEEDS.round]);
    expect(credit.state.seeds.earned).toBe(37 + SEEDS.round);
  });

  it('ninguna otra ronda lo da, ni la ronda 1 de los demas brotes', () => {
    for (let index = 1; index < roundCount(FIRST_OUTBREAK) - 1; index++) {
      expect(creditRound(createMatch(undefined, index), HIGH).bonus, `ronda ${index + 1}`).toBe(0);
    }
    for (const outbreak of OUTBREAKS.slice(1)) expect(creditRound(firstRound(outbreak.id), HIGH).bonus, outbreak.id).toBe(0);
  });

  it('con 6 rondas (T-082) el premio de estreno sigue: 5 superadas mas el premio dan lo de 6 rondas', () => {
    expect(play(LOW).seeds.payout?.roundSeeds).toBe(6 * 37);
    expect(play(HIGH).seeds.payout?.roundSeeds).toBe(6 * SEEDS.round);
  });

  it('T-082 (B6-02): con el premio especial de Creeper, la primera victoria da de media lo mismo que con 9 rondas (920 a 1235)', () => {
    const mean = (play(LOW).seeds.payout?.total ?? 0) / 2 + (play(HIGH).seeds.payout?.total ?? 0) / 2;
    expect(Math.abs(mean - (920 + 1235) / 2)).toBeLessThan(15);
  });

  it('al perder se cobra su 25 %, como lo de las rondas; perder en la ronda 1 sigue sin dar nada', () => {
    const lostIn2 = play(HIGH, { loseAt: 1 }).seeds.payout;
    expect(lostIn2).toMatchObject({ rounds: 1, roundSeeds: 2 * SEEDS.round, total: Math.floor((2 * SEEDS.round * SEEDS.defeatPercent) / 100) });
    expect(play(HIGH, { loseAt: 0 }).seeds.payout?.total).toBe(0);
  });
});

describe('semillas: el premio especial de Morris, el jefe para farmear (T-052, PM-01)', () => {
  const MORRIS: OutbreakId = 'morris';
  const range = (options: Parameters<typeof play>[1]) =>
    [play(LOW, { outbreak: MORRIS, ...options }), play(HIGH, { outbreak: MORRIS, ...options })].map((state) => state.seeds.payout?.total);

  it('lo tiene Morris: 45 puntos la primera vez y 50 al repetir; Creeper (T-082), 18 solo la primera vez', () => {
    expect(OUTBREAKS.filter((outbreak) => outbreak.victoryBonus).map((outbreak) => outbreak.id)).toEqual([FIRST_OUTBREAK, MORRIS]);
    expect(victoryBonusPercent(MORRIS, false)).toBe(45);
    expect(victoryBonusPercent(MORRIS, true)).toBe(50);
    expect(victoryBonusPercent(FIRST_OUTBREAK, false)).toBe(18);
    expect(victoryBonusSeeds(FIRST_OUTBREAK, false, 5)).toBe(5 * 9 + 90);
    expect(victoryBonusSeeds(FIRST_OUTBREAK, true, 5)).toBe(0);
  });

  it('suma sus puntos sobre el tope de cada ronda superada y del jefe, sin azar', () => {
    const caps = seedCaps(MORRIS);
    expect(victoryBonusSeeds(MORRIS, false, 8)).toBe(8 * Math.floor((caps.round * 45) / 100) + Math.floor((caps.boss * 45) / 100));
    expect(victoryBonusSeeds(MORRIS, true, 8)).toBe(8 * Math.floor((caps.round * 50) / 100) + Math.floor((caps.boss * 50) / 100));
  });

  it('al ganar sale aparte y lo suben las vidas', () => {
    const payout = play(HIGH, { outbreak: MORRIS }).seeds.payout;
    const rounds = roundCount(MORRIS) - 1;
    expect(payout?.rounds).toBe(rounds);
    expect(payout?.bonusPercent).toBe(45);
    expect(payout?.bonusSeeds).toBe(victoryBonusSeeds(MORRIS, false, rounds));
    const subtotal = (payout?.roundSeeds ?? 0) + (payout?.bossSeeds ?? 0) + (payout?.bonusSeeds ?? 0);
    expect(payout?.heartSeeds).toBe(Math.floor((subtotal * LIVES.start * SEEDS.heartPercent) / 100));
    expect(payout?.total).toBe(subtotal + (payout?.heartSeeds ?? 0));
  });

  it('al perder no da nada del premio: solo el 25 % de las rondas, como siempre', () => {
    const payout = play(HIGH, { outbreak: MORRIS, loseAt: roundCount(MORRIS) - 1 }).seeds.payout;
    expect(payout?.bonusSeeds).toBe(0);
    expect(payout?.total).toBe(Math.floor(((payout?.roundSeeds ?? 0) * SEEDS.defeatPercent) / 100));
  });

  it('vencerlo por primera vez sin perder vidas: del 120 al 145 % de cada tope (de 1592 a 1935; sin el premio, de 997 a 1340)', () => {
    expect(range({})).toEqual([1592, 1935]);
  });

  it('volver a vencerlo: del 65 al 75 % de cada tope (de 859 a 995; sin el premio, de 195 a 331), mucho mas que repetir otro brote', () => {
    expect(range({ replay: true })).toEqual([859, 995]);
    const otherReplay = play(HIGH, { outbreak: 'brain', replay: true }).seeds.payout?.total ?? 0;
    expect(play(LOW, { outbreak: MORRIS, replay: true }).seeds.payout?.total ?? 0).toBeGreaterThan(2 * otherReplay);
  });
});

// T-066 (Michelangelo) y T-072 (Melissa, 15 dic 2026): los dos jefes dificiles regalan lo mismo.
describe.each<OutbreakId>(['michelangelo', 'melissa'])('semillas: el regalo de consuelo de %s (T-066, CM-01 a CM-03; T-072)', (OUTBREAK) => {
  const lastRound = roundCount(OUTBREAK) - 1;
  const { boss } = OUTBREAKS.find((script) => script.id === OUTBREAK) as (typeof OUTBREAKS)[number];
  const bossGroup = roundScript(OUTBREAK, lastRound).groups.findIndex((group) => group.kind === boss);

  /** Una partida del brote perdida en la ronda `index`, con `released` grupos ya fuera y 200 semillas de las rondas. */
  function lost(index: number, released: number, replay = false): MatchState {
    const match = createMatch(undefined, index, OUTBREAK, replay);
    return { ...match, lives: 0, round: { ...match.round, phase: 'attack', released }, seeds: { ...match.seeds, rounds: index, earned: 200 } };
  }
  const kept = Math.floor((200 * SEEDS.defeatPercent) / 100);

  it('tiene los suyos: 500 la primera vez y 800 la segunda; ya vencido, solo los 500 (T-072)', () => {
    expect(OUTBREAKS.find((outbreak) => outbreak.id === OUTBREAK)?.defeatGifts).toEqual([500, 800]);
    expect([0, 1, 2, 3].map((given) => defeatGift(OUTBREAK, given, false))).toEqual([500, 800, 0, 0]);
    expect([0, 1, 2, 3].map((given) => defeatGift(OUTBREAK, given, true))).toEqual([500, 0, 0, 0]);
  });

  it('la pelea final empieza cuando sale su grupo, el que lo despierta (CM-01)', () => {
    expect(bossGroup).toBeGreaterThanOrEqual(0);
    expect(inFinalFight(lost(lastRound, bossGroup))).toBe(false);
    expect(inFinalFight(lost(lastRound, bossGroup + 1))).toBe(true);
    expect(inFinalFight(lost(lastRound - 1, 99))).toBe(false);
    expect(inFinalFight({ ...lost(lastRound, bossGroup + 1), round: { ...lost(lastRound, bossGroup + 1).round, phase: 'prep' } })).toBe(false);
  });

  it('perder la pelea final regala el que toca, entero y sin azar, aparte del 25 % de las rondas', () => {
    const first = settleSeeds(lost(lastRound, bossGroup + 1), LOW, { giftsGiven: 0 }).seeds.payout;
    expect(first).toMatchObject({ won: false, giftSeeds: 500, total: kept + 500 });
    expect(settleSeeds(lost(lastRound, bossGroup + 1), HIGH, { giftsGiven: 1 }).seeds.payout).toMatchObject({ giftSeeds: 800, total: kept + 800 });
    expect(settleSeeds(lost(lastRound, bossGroup + 1), HIGH, { giftsGiven: 2 }).seeds.payout).toMatchObject({ giftSeeds: 0, total: kept });
  });

  it('perder antes de que despierte no regala nada', () => {
    expect(settleSeeds(lost(lastRound, bossGroup), HIGH, { giftsGiven: 0 }).seeds.payout).toMatchObject({ giftSeeds: 0, total: kept });
    expect(settleSeeds(lost(2, 99), HIGH, { giftsGiven: 0 }).seeds.payout?.giftSeeds).toBe(0);
  });

  it('en un brote ya vencido solo vale el primero (CM-02, cambiada en T-072)', () => {
    expect(settleSeeds(lost(lastRound, bossGroup + 1, true), HIGH, { giftsGiven: 0 }).seeds.payout?.giftSeeds).toBe(500);
    expect(settleSeeds(lost(lastRound, bossGroup + 1, true), HIGH, { giftsGiven: 1 }).seeds.payout).toMatchObject({ giftSeeds: 0, total: kept });
  });

  it('ganar no regala nada, y una partida ya cobrada no regala otra vez', () => {
    expect(play(HIGH, { outbreak: OUTBREAK }).seeds.payout?.giftSeeds).toBe(0);
    const paid = settleSeeds(lost(lastRound, bossGroup + 1), HIGH, { giftsGiven: 0 });
    expect(settleSeeds(paid, HIGH, { giftsGiven: 1 })).toBe(paid);
  });
});

describe('semillas: el regalo de consuelo de los demas jefes (T-068)', () => {
  /** Una partida perdida en la pelea final de `outbreak`, con su jefe ya fuera y 200 semillas de las rondas. */
  function lostToBoss(outbreak: OutbreakId, replay = false): MatchState {
    const index = roundCount(outbreak) - 1;
    const { boss } = OUTBREAKS.find((script) => script.id === outbreak) as (typeof OUTBREAKS)[number];
    const released = roundScript(outbreak, index).groups.findIndex((group) => group.kind === boss) + 1;
    const match = createMatch(undefined, index, outbreak, replay);
    return { ...match, lives: 0, round: { ...match.round, phase: 'attack', released }, seeds: { ...match.seeds, rounds: index, earned: 200 } };
  }
  const kept = Math.floor((200 * SEEDS.defeatPercent) / 100);
  // Un brote en preparacion (sin jefe) no tiene pelea final: no puede dar el regalo. El 7 lo tiene desde T-080; el 8, desde T-089, el 10, desde T-101, el 11, desde T-110, y el 12, desde T-123.
  const withGift = OUTBREAKS.filter((outbreak) => outbreak.boss !== null && outbreak.defeatGifts === undefined).map((outbreak) => outbreak.id);

  it('300 semillas, la primera vez', () => {
    expect(SEEDS.firstDefeatGift).toBe(300);
    expect(withGift).toEqual(['elkCloner', 'brain', 'morris', 'chernobyl', 'codeRed', 'sasser', 'blaster', 'slammer']);
    for (const outbreak of withGift) {
      expect(inFinalFight(lostToBoss(outbreak))).toBe(true);
      expect(settleSeeds(lostToBoss(outbreak), HIGH, { giftsGiven: 0 }).seeds.payout).toMatchObject({ giftSeeds: 300, total: kept + 300 });
      expect(settleSeeds(lostToBoss(outbreak), HIGH, { giftsGiven: 1 }).seeds.payout).toMatchObject({ giftSeeds: 0, total: kept });
    }
  });

  it('solo si aun no se le vencio', () => {
    for (const outbreak of withGift) expect(settleSeeds(lostToBoss(outbreak, true), HIGH, { giftsGiven: 0 }).seeds.payout?.giftSeeds).toBe(0);
  });

  it('perder antes de que salga el jefe no regala nada', () => {
    for (const outbreak of withGift) expect(settleSeeds({ ...lostToBoss(outbreak), round: { ...lostToBoss(outbreak).round, released: 0 } }, HIGH, { giftsGiven: 0 }).seeds.payout?.giftSeeds).toBe(0);
  });

  it('Creeper no regala: aun no hay Invernadero', () => {
    expect(OUTBREAKS[0].defeatGifts).toEqual([]);
    expect(settleSeeds(lostToBoss(FIRST_OUTBREAK), HIGH, { giftsGiven: 0 }).seeds.payout).toMatchObject({ giftSeeds: 0, total: kept });
  });

  it('Michelangelo, Melissa (T-072) y Nimda (T-094, NI-11) llevan los suyos: 500 y 800, sin los 300 de los demas', () => {
    for (const id of ['michelangelo', 'melissa', 'nimda']) expect(OUTBREAKS.find((outbreak) => outbreak.id === id)?.defeatGifts, id).toEqual([500, 800]);
    expect(settleSeeds(lostToBoss('nimda'), HIGH, { giftsGiven: 1 }).seeds.payout?.giftSeeds).toBe(800);
    expect(settleSeeds(lostToBoss('michelangelo'), HIGH, { giftsGiven: 0 }).seeds.payout?.giftSeeds).toBe(500);
    expect(settleSeeds(lostToBoss('melissa'), HIGH, { giftsGiven: 0 }).seeds.payout?.giftSeeds).toBe(500);
  });
});

describe('semillas: lo que el semillero echa al cesto (T-075, RF-11, SV-04)', () => {
  it('ganada: 95 por superviviente del semillero por cada ronda superada, sin la del jefe; no va en lo cobrado', () => {
    const rounds = roundCount(FIRST_OUTBREAK) - 1;
    const without = play(HIGH).seeds.payout;
    const payout = play(HIGH, { jobs: { seedbed: 2 } }).seeds.payout;
    expect(payout?.rounds).toBe(rounds);
    expect(payout?.seedbed).toBe(2 * 95 * rounds);
    expect(payout?.seedbedFull).toBe(false);
    expect(payout?.total).toBe(without?.total);
  });

  it('un brote de 8 rondas ganado con 2 en el semillero da 1330; con 3, 1995', () => {
    const eight = OUTBREAKS.find((outbreak) => roundCount(outbreak.id) === 8)?.id;
    expect(eight).toBeDefined();
    expect(play(HIGH, { outbreak: eight, jobs: { seedbed: 2 } }).seeds.payout?.seedbed).toBe(1330);
    expect(play(HIGH, { outbreak: eight, jobs: { seedbed: 3 } }).seeds.payout?.seedbed).toBe(1995);
  });

  it('perdida tambien produce, por las rondas superadas; perder en la ronda 1 no', () => {
    expect(play(HIGH, { loseAt: 4, jobs: { seedbed: 2 } }).seeds.payout?.seedbed).toBe(760);
    expect(play(HIGH, { loseAt: 0, jobs: { seedbed: 2 } }).seeds.payout).toMatchObject({ seedbed: 0, seedbedFull: false });
  });

  it('con el cesto casi lleno, echa lo que cabe y avisa de que se lleno', () => {
    expect(play(HIGH, { jobs: { seedbed: 2 }, basketRoom: 10 }).seeds.payout).toMatchObject({ seedbed: 10, seedbedFull: true });
    expect(play(HIGH, { jobs: { seedbed: 2 }, basketRoom: 0 }).seeds.payout).toMatchObject({ seedbed: 0, seedbedFull: true });
  });

  it('una partida ya cobrada no vuelve a echar nada: lo apuntado se queda como estaba', () => {
    const settled = play(HIGH, { jobs: { seedbed: 2 } });
    expect(settleSeeds(settled, HIGH, { refuge: openRefuge() })).toBe(settled);
  });
});

describe('semillas: lo que se encuentra fuera al ganar (T-076)', () => {
  /** Las victorias en el brote 5 (Michelangelo, del exterior), con el Refugio de Ada y el semillero entero en los exploradores. */
  const outside = 'michelangelo' as const;

  it('fuera, con el Refugio abierto, la victoria dice si se encontro a alguien; dentro, nada', () => {
    expect(play(LOW, { outbreak: outside, refuge: openRefuge() }).seeds.payout?.survivors).toMatchObject({ rolled: true, found: 1, waiting: 1 });
    expect(play(HIGH, { outbreak: outside, refuge: openRefuge() }).seeds.payout?.survivors).toMatchObject({ rolled: true, found: 0 });
    expect(play(LOW, { refuge: openRefuge() }).seeds.payout?.survivors).toBeNull();
  });

  it('con el tope del brote alcanzado, ya no se encuentra a nadie y lo dice', () => {
    const refuge = { ...openRefuge(), found: { [outside]: REFUGE.finds.perOutbreak } };
    expect(play(LOW, { outbreak: outside, refuge }).seeds.payout?.survivors).toMatchObject({ rolled: false, found: 0, left: 0 });
  });

  it('al perder no se encuentra a nadie ni hacen nada los exploradores', () => {
    const lost = play(LOW, { outbreak: outside, refuge: openRefuge(), jobs: { seedbed: 2, scouts: 2 }, loseAt: 3 }).seeds.payout;
    expect(lost).toMatchObject({ won: false, survivors: null, scouts: null });
  });

  it('los exploradores suman su % a todo lo cobrado, corazones incluidos (EX-01), y va en lo cobrado', () => {
    const without = play(LOW, { outbreak: outside, refuge: null }).seeds.payout;
    const payout = play(LOW, { outbreak: outside, refuge: null, jobs: { scouts: 2 } }).seeds.payout;
    const earned = (without?.total ?? 0);
    expect(payout?.scouts).toEqual({ scouts: 2, chance: 30, percent: 10, found: true, seeds: Math.floor((earned * 10) / 100) });
    expect(payout?.total).toBe(earned + (payout?.scouts?.seeds ?? 0));
  });

  it('si no encuentran nada, la linea lo dice y no suma; sin nadie en el oficio, no hay linea', () => {
    const payout = play(HIGH, { outbreak: outside, jobs: { seedbed: 2, scouts: 1 } }).seeds.payout;
    expect(payout?.scouts).toMatchObject({ found: false, seeds: 0 });
    expect(play(HIGH, { outbreak: outside, jobs: { seedbed: 2 } }).seeds.payout?.scouts).toBeNull();
  });

  it('sin Refugio ni exploradores, el azar se tira igual que antes: lo cobrado no cambia', () => {
    for (const random of [LOW, HIGH, () => 0.37]) {
      const before = play(random, { outbreak: outside }).seeds.payout;
      const inside = play(random, { refuge: openRefuge() }).seeds.payout;
      expect(before?.survivors).toBeNull();
      expect(inside).toEqual(play(random, {}).seeds.payout);
    }
  });

  it('una partida ya cobrada no vuelve a tirar el azar de la gente ni de los exploradores', () => {
    const paid = play(LOW, { outbreak: outside, refuge: openRefuge(), jobs: { seedbed: 2, scouts: 1 } });
    expect(settleSeeds(paid, HIGH, { refuge: openRefuge() })).toBe(paid);
  });
});
