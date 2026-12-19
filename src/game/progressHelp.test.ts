import { describe, expect, it } from 'vitest';
import { FRIENDS_HELP } from './config/balance';
import { helpRound } from './core/friendsHelp';
import { createMatch, type MatchState } from './core/match';
import { roundCount, type OutbreakId } from './core/outbreaks';
import { PROGRESS_VERSION, ProgressKeeper, decodeProgress, emptyProgress, encodeProgress, hasProgress, lossStreak, recordLossStreak, type Progress } from './progress';
import type { SaveStore } from './storage';

/** La ayuda de Patty y Boxer en el progreso permanente (0.30.3): las derrotas seguidas y donde ya ayudaron. */

const BRAIN: OutbreakId = 'brain';
const LOW = () => 0;

function memoryStore(progress?: Progress): SaveStore {
  const data = new Map<string, string>(progress ? [['progreso', encodeProgress(progress)]] : []);
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => void data.set(key, value), removeItem: (key) => void data.delete(key) };
}

/** Una partida de Brain perdida en la ronda `roundIndex` (desde 0); por defecto, la primera que cuenta. */
function lost(roundIndex = helpRound(BRAIN) - 1): MatchState {
  return { ...createMatch(undefined, roundIndex, BRAIN), lives: 0 };
}

function won(): MatchState {
  const match = createMatch(undefined, roundCount(BRAIN) - 1, BRAIN);
  return { ...match, round: { ...match.round, phase: 'won' } };
}

describe('progreso permanente: la ayuda de Patty y Boxer (0.30.3)', () => {
  it('a la cuarta derrota seguida que cuenta, regalan 1500 semillas y no vuelven a hacerlo en ese brote', () => {
    const store = memoryStore();
    const keeper = new ProgressKeeper(() => store);
    for (let i = 1; i < FRIENDS_HELP.losses; i++) {
      const { match, progress } = keeper.settleMatch(lost(), LOW);
      expect(match.seeds.payout?.help).toBeNull();
      expect(lossStreak(progress, BRAIN)).toBe(i);
    }
    const before = keeper.read().seeds;
    const { match, progress } = keeper.settleMatch(lost(), LOW);
    expect(match.seeds.payout?.help).toEqual({ seeds: FRIENDS_HELP.seeds, gears: 0 });
    expect(progress.seeds).toBe(before + (match.seeds.payout?.total ?? 0));
    expect(progress.helped).toEqual([BRAIN]);
    expect(progress.losses).toEqual({});
    // Ya ayudado: ni cuenta ni vuelve a regalar.
    for (let i = 0; i < FRIENDS_HELP.losses; i++) expect(keeper.settleMatch(lost(), LOW).match.seeds.payout?.help).toBeNull();
    expect(keeper.read().losses).toEqual({});
  });

  it('con el Taller de Ada abierto, regalan tambien sus engranajes', () => {
    const store = memoryStore({ ...emptyProgress(), defeated: ['melissa'], losses: { [BRAIN]: FRIENDS_HELP.losses - 1 } });
    const { progress } = new ProgressKeeper(() => store).settleMatch(lost(), LOW);
    expect(progress.gears).toBe(FRIENDS_HELP.gears);
  });

  it('dadas 4 ayudas en brotes distintos, ya no ayudan en ninguno ni cuentan derrotas (0.30.4)', () => {
    const helped = ['elkCloner', 'morris', 'michelangelo', 'melissa'];
    expect(helped).toHaveLength(FRIENDS_HELP.maxTimes);
    const store = memoryStore({ ...emptyProgress(), helped, losses: { [BRAIN]: FRIENDS_HELP.losses - 1 } });
    const keeper = new ProgressKeeper(() => store);
    const { match, progress } = keeper.settleMatch(lost(), LOW);
    expect(match.seeds.payout).toMatchObject({ help: null, countsForHelp: false });
    expect(progress.helped).toEqual(helped);
    expect(lossStreak(progress, BRAIN)).toBe(FRIENDS_HELP.losses - 1);
    // Con 3 dadas, la cuarta aun llega.
    const three = memoryStore({ ...emptyProgress(), helped: helped.slice(1), losses: { [BRAIN]: FRIENDS_HELP.losses - 1 } });
    expect(new ProgressKeeper(() => three).settleMatch(lost(), LOW).progress.helped).toEqual([...helped.slice(1), BRAIN]);
  });

  it('perder antes de la mitad de las rondas no suma ni corta la racha', () => {
    const store = memoryStore({ ...emptyProgress(), losses: { [BRAIN]: 2 } });
    const keeper = new ProgressKeeper(() => store);
    keeper.settleMatch(lost(0), LOW);
    expect(lossStreak(keeper.read(), BRAIN)).toBe(2);
  });

  it('ganar el brote borra su racha; perder otro brote no la toca', () => {
    const progress: Progress = { ...emptyProgress(), losses: { [BRAIN]: 3, morris: 2 } };
    expect(recordLossStreak(progress, BRAIN, { won: true, help: null, countsForHelp: false }).losses).toEqual({ morris: 2 });
    expect(recordLossStreak(progress, 'morris', { won: false, help: null, countsForHelp: true }).losses).toEqual({ [BRAIN]: 3, morris: 3 });
    const store = memoryStore(progress);
    const keeper = new ProgressKeeper(() => store);
    keeper.settleMatch(won(), LOW);
    expect(keeper.read().losses).toEqual({ morris: 2 });
  });

  it('se guarda, cuenta como progreso y lo roto se pierde', () => {
    const progress: Progress = { ...emptyProgress(), losses: { [BRAIN]: 2 }, helped: ['morris'] };
    expect(decodeProgress(encodeProgress(progress))).toEqual(progress);
    expect(hasProgress({ ...emptyProgress(), losses: { [BRAIN]: 1 } })).toBe(true);
    expect(hasProgress({ ...emptyProgress(), helped: ['morris'] })).toBe(true);
    const decode = (data: object) => decodeProgress(JSON.stringify({ ...emptyProgress(), version: PROGRESS_VERSION, ...data }));
    expect(decode({ losses: { brain: 2, morris: 0, x: 'y' }, helped: ['brain', 3, ''] })).toMatchObject({ losses: { brain: 2 }, helped: ['brain'] });
    expect(decode({ losses: undefined, helped: undefined })).toMatchObject({ losses: {}, helped: [] });
  });

  it('un progreso de la version 12 (antes de la ayuda) se descarta (ADR-0014)', () => {
    expect(PROGRESS_VERSION).toBeGreaterThanOrEqual(13);
    expect(decodeProgress(JSON.stringify({ ...emptyProgress(), version: 12, defeated: ['creeper'] }))).toBeNull();
  });
});
