import { describe, expect, it } from 'vitest';
import { FRIENDS_HELP, REFUGE, SEEDS } from '../config/balance';
import { countsForHelp, friendsHelp, helpRound, helpsIn, helpsLeft } from './friendsHelp';
import { createMatch, type MatchState } from './match';
import { FIRST_OUTBREAK, roundCount, type OutbreakId } from './outbreaks';
import { settleSeeds } from './seeds';

const BRAIN: OutbreakId = 'brain';
const LOW = () => 0;
const fresh = { streak: 0, helped: false, given: 0, workshopOpen: false };
/** Sin ayudas recibidas. */
const none = { helped: false, given: 0 };
/** La ultima derrota que falta para la ayuda. */
const almost = { ...fresh, streak: FRIENDS_HELP.losses - 1 };
/** La primera ronda (desde 0) en la que perder cuenta. */
const counting = (outbreak: OutbreakId) => helpRound(outbreak) - 1;

/** Una partida de `outbreak` perdida en la ronda `roundIndex` (desde 0). */
function lostAt(outbreak: OutbreakId, roundIndex: number, replay = false): MatchState {
  const match = createMatch(undefined, roundIndex, outbreak, replay);
  return { ...match, lives: 0 };
}

describe('la ayuda de Patty y Boxer (0.30.3): cuando llega', () => {
  it('con 4 derrotas seguidas que cuentan, regala 1500 semillas', () => {
    expect(FRIENDS_HELP.losses).toBe(4);
    expect(FRIENDS_HELP.seeds).toBe(1500);
    expect(friendsHelp(BRAIN, counting(BRAIN), false, almost)).toEqual({ seeds: FRIENDS_HELP.seeds, gears: 0 });
    expect(friendsHelp(BRAIN, counting(BRAIN), false, { ...almost, streak: FRIENDS_HELP.losses - 2 })).toBeNull();
    expect(friendsHelp(BRAIN, counting(BRAIN), false, fresh)).toBeNull();
  });

  it('con el Taller de Ada abierto, regala tambien engranajes', () => {
    expect(friendsHelp(BRAIN, counting(BRAIN), false, { ...almost, workshopOpen: true })).toEqual({ seeds: FRIENDS_HELP.seeds, gears: FRIENDS_HELP.gears });
  });

  it('los engranajes valen lo que las semillas, con la cuenta del regalo de despedida del Refugio', () => {
    const { seeds, gears } = REFUGE.farewell;
    expect(FRIENDS_HELP.gears).toBe(Math.round((FRIENDS_HELP.seeds * gears) / seeds));
  });

  it('una vez por brote, nunca en un brote ya vencido ni en el primero', () => {
    expect(friendsHelp(BRAIN, counting(BRAIN), false, { ...almost, helped: true })).toBeNull();
    expect(friendsHelp(BRAIN, counting(BRAIN), true, almost)).toBeNull();
    expect(helpsIn(FIRST_OUTBREAK)).toBe(false);
    expect(friendsHelp(FIRST_OUTBREAK, roundCount(FIRST_OUTBREAK) - 1, false, almost)).toBeNull();
  });
});

describe('la ayuda de Patty y Boxer (0.30.4): como mucho en 4 brotes distintos', () => {
  it('quedan ayudas mientras no se hayan dado 4', () => {
    expect(FRIENDS_HELP.maxTimes).toBe(4);
    expect(helpsLeft(FRIENDS_HELP.maxTimes - 1)).toBe(true);
    expect(helpsLeft(FRIENDS_HELP.maxTimes)).toBe(false);
  });

  it('la cuarta ayuda aun llega; dadas las 4, ni llega otra ni cuenta la derrota', () => {
    const last = { ...almost, given: FRIENDS_HELP.maxTimes - 1 };
    expect(friendsHelp(BRAIN, counting(BRAIN), false, last)).not.toBeNull();
    expect(friendsHelp(BRAIN, counting(BRAIN), false, { ...last, given: FRIENDS_HELP.maxTimes })).toBeNull();
    expect(countsForHelp(BRAIN, counting(BRAIN), false, { ...none, given: FRIENDS_HELP.maxTimes })).toBe(false);
  });
});

describe('la ayuda de Patty y Boxer (0.30.3): solo cuenta llegar a la mitad de las rondas', () => {
  it('la ronda que cuenta es la de la mitad, hacia arriba: en Brain, de 7 rondas, la 4', () => {
    expect(roundCount(BRAIN)).toBe(7);
    expect(helpRound(BRAIN)).toBe(4);
    expect(helpRound('michelangelo')).toBe(Math.ceil(roundCount('michelangelo') / 2));
  });

  it('perder antes no cuenta ni da la ayuda', () => {
    expect(countsForHelp(BRAIN, counting(BRAIN) - 1, false, none)).toBe(false);
    expect(countsForHelp(BRAIN, counting(BRAIN), false, none)).toBe(true);
    expect(friendsHelp(BRAIN, counting(BRAIN) - 1, false, almost)).toBeNull();
  });

  it('tampoco cuenta en un brote vencido, ya ayudado o el primero', () => {
    expect(countsForHelp(BRAIN, counting(BRAIN), true, none)).toBe(false);
    expect(countsForHelp(BRAIN, counting(BRAIN), false, { ...none, helped: true })).toBe(false);
    expect(countsForHelp(FIRST_OUTBREAK, roundCount(FIRST_OUTBREAK) - 1, false, none)).toBe(false);
  });
});

describe('la ayuda de Patty y Boxer (0.30.3): en el cobro de la partida', () => {
  it('va en lo cobrado: sus semillas en el total y sus engranajes en los engranajes', () => {
    const lost = lostAt(BRAIN, counting(BRAIN));
    const without = settleSeeds(lost, LOW, { lossStreak: 0 }).seeds.payout;
    const payout = settleSeeds(lost, LOW, { lossStreak: FRIENDS_HELP.losses - 1, workshopOpen: true }).seeds.payout;
    expect(without).toMatchObject({ help: null, countsForHelp: true, gears: 0 });
    expect(payout).toMatchObject({ help: { seeds: FRIENDS_HELP.seeds, gears: FRIENDS_HELP.gears }, countsForHelp: true, gears: FRIENDS_HELP.gears });
    expect(payout?.total).toBe((without?.total ?? 0) + FRIENDS_HELP.seeds);
  });

  it('una derrota temprana no cuenta', () => {
    const payout = settleSeeds(lostAt(BRAIN, 0), LOW, { lossStreak: FRIENDS_HELP.losses - 1 }).seeds.payout;
    expect(payout).toMatchObject({ help: null, countsForHelp: false });
  });

  it('ganar nunca la da ni cuenta', () => {
    const match = createMatch(undefined, roundCount(BRAIN) - 1, BRAIN);
    const won: MatchState = { ...match, round: { ...match.round, phase: 'won' } };
    expect(settleSeeds(won, LOW, { lossStreak: 9 }).seeds.payout).toMatchObject({ won: true, help: null, countsForHelp: false });
  });

  it('el total no pasa del saldo maximo de semillas al sumarse', () => {
    expect(FRIENDS_HELP.seeds).toBeLessThan(SEEDS.maxBalance);
  });
});
