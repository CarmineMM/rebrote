import { describe, expect, it } from 'vitest';
import { REFUGE } from '../config/balance';
import { NO_BASE_LEVEL } from './baseLevel';
import { createMatch, type MatchState } from './match';
import { roundCount } from './outbreaks';
import type { Jobs } from './refuge';
import {
  NO_RUNNERS,
  claimRunnerGift,
  isRunners,
  rollRunners,
  runnerChance,
  runnerCoins,
  runnerSpeaker,
  runnersRoll,
  type Runners,
} from './runners';
import { NO_UPGRADES } from './workshop';

/** Partida del brote 6 con `jobs` de reparto y, si se dice, otros recaderos. */
function match(jobs: Jobs, runners: Runners = NO_RUNNERS): MatchState {
  return { ...createMatch(undefined, 0, 'melissa', false, undefined, NO_BASE_LEVEL, [], NO_UPGRADES, jobs), runners };
}

/** Un azar que siempre sale (0) o nunca (casi 1). */
const always = () => 0;
const never = () => 0.999;

describe('los numeros de los recaderos (RF-11)', () => {
  it('10 % de posibilidades por cada uno, hasta el 40 %', () => {
    expect(runnerChance(0)).toBe(0);
    expect(runnerChance(1)).toBe(REFUGE.runners.chancePer);
    expect(runnerChance(3)).toBe(30);
    expect(runnerChance(5)).toBe(REFUGE.runners.maxChance);
  });

  it('25 monedas por cada uno, hasta 100', () => {
    expect(runnerCoins(0)).toBe(0);
    expect(runnerCoins(3)).toBe(75);
    expect(runnerCoins(5)).toBe(REFUGE.runners.maxCoins);
  });

  it('Patty y Ada por turnos, empezando por Patty (RC-01)', () => {
    expect([0, 1, 2, 3].map(runnerSpeaker)).toEqual(['patty', 'ada', 'patty', 'ada']);
  });
});

describe('cuando se tira (RC-03)', () => {
  it('nunca sin nadie en los recaderos', () => {
    expect(runnersRoll({}, NO_RUNNERS, 3)).toBe(false);
    expect(runnersRoll({ seedbed: 2 }, NO_RUNNERS, 3)).toBe(false);
    expect(rollRunners(match({ seedbed: 2 }), 3, always)).toEqual(match({ seedbed: 2 }));
  });

  it('nunca en la preparacion de la ronda 1, que empieza con el saldo entero', () => {
    expect(REFUGE.runners.fromRound).toBe(1);
    expect(runnersRoll({ runners: 2 }, NO_RUNNERS, 0)).toBe(false);
    expect(runnersRoll({ runners: 2 }, NO_RUNNERS, 1)).toBe(true);
  });

  it('una sola vez por preparacion: lo ya tirado no se repite', () => {
    const first = rollRunners(match({ runners: 2 }), 2, never);
    expect(first.runners).toEqual({ given: 0, rolled: 2, pending: null });
    expect(rollRunners(first, 2, always)).toBe(first);
    expect(rollRunners(first, 3, always).runners.pending).not.toBeNull();
  });

  it('no tira otro mientras uno espera a salir', () => {
    const waiting = rollRunners(match({ runners: 2 }), 1, always);
    expect(rollRunners(waiting, 2, always)).toBe(waiting);
  });

  it('como mucho 2 regalos por brote', () => {
    let state = match({ runners: 4 });
    for (let round = 1; round < roundCount('melissa'); round++) state = claimRunnerGift(rollRunners(state, round, always));
    expect(state.runners.given).toBe(REFUGE.runners.perOutbreak);
    expect(state.balance).toBe(match({ runners: 4 }).balance + 2 * runnerCoins(4));
  });

  it('el azar decide con la posibilidad de los recaderos que hay', () => {
    // 3 recaderos: 30 %. Un azar de 0,29 sale; uno de 0,30, no.
    expect(rollRunners(match({ runners: 3 }), 1, () => 0.29).runners.pending).not.toBeNull();
    expect(rollRunners(match({ runners: 3 }), 1, () => 0.3).runners.pending).toBeNull();
  });
});

describe('el regalo', () => {
  it('3 recaderos en la ronda 4: Patty trae 75 monedas, que llegan al saldo al verse', () => {
    const start = match({ runners: 3 });
    const rolled = rollRunners(start, 3, always);
    expect(rolled.runners.pending).toEqual({ amount: 75, round: 3, speaker: 'patty' });
    expect(rolled.balance).toBe(start.balance);
    const claimed = claimRunnerGift(rolled);
    expect(claimed.balance).toBe(start.balance + 75);
    expect(claimed.runners).toEqual({ given: 1, rolled: 3, pending: null });
    expect(claimRunnerGift(claimed)).toBe(claimed);
  });

  it('el segundo lo trae Ada', () => {
    const first = claimRunnerGift(rollRunners(match({ runners: 1 }), 1, always));
    expect(rollRunners(first, 2, always).runners.pending?.speaker).toBe('ada');
  });

  it('no modifica el estado recibido', () => {
    const start = match({ runners: 2 });
    const copy = structuredClone(start);
    claimRunnerGift(rollRunners(start, 1, always));
    expect(start).toEqual(copy);
  });

  it('la partida nueva empieza sin tirar ni dar nada', () => {
    expect(createMatch().runners).toEqual(NO_RUNNERS);
  });
});

describe('lo guardado', () => {
  const rounds = roundCount('melissa');

  it('acepta lo que dejan las reglas', () => {
    expect(isRunners(NO_RUNNERS, rounds)).toBe(true);
    expect(isRunners(rollRunners(match({ runners: 2 }), 1, always).runners, rounds)).toBe(true);
    expect(isRunners({ given: 2, rolled: rounds - 1, pending: null }, rounds)).toBe(true);
  });

  it('rechaza lo que no cuadra', () => {
    expect(isRunners(null, rounds)).toBe(false);
    expect(isRunners({ given: 3, rolled: 1, pending: null }, rounds)).toBe(false);
    expect(isRunners({ given: 0, rolled: rounds, pending: null }, rounds)).toBe(false);
    expect(isRunners({ given: 0, rolled: 1, pending: { amount: 25, round: 1, speaker: 'patty' } }, rounds)).toBe(false);
    expect(isRunners({ given: 1, rolled: 1, pending: { amount: 125, round: 1, speaker: 'patty' } }, rounds)).toBe(false);
    expect(isRunners({ given: 1, rolled: 1, pending: { amount: 25, round: 1, speaker: 'boxer' } }, rounds)).toBe(false);
  });
});
