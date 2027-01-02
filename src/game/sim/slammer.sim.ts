/**
 * Simulacion del brote 12, Slammer (T-121 y T-123), con bots: `npm run sim`. Se juega con las piezas recien conseguidas (nivel 1): dos dioneas y el
 * paraguas sobre lo que mas vale; en su ronda, primero las dioneas. La referencia es el nivel base 11 (SM-06): 9 de 10 o mas y un combate de 45 a
 * 90 s; con el 9, ninguna. Con el 10 tenian que ser de 7 a 9 de 10 y son casi todas.
 *
 * Ninguna pieza del brote puede sobrar: se juega tambien sin dionea (con dos bots, que uno solo engana: el que mejor aguanta sin ella monta dos
 * columnas y no tres) y sin paraguas. Y con un paraguas que protege y no tumba al jefe (`unharmed`): se gana, pero tarda mucho mas (SM-16).
 *
 * Ya vencido, con el Tirachinas entero en vez de la dionea (T-126): menos de la mitad de lo que se gana con ella. El bot lleva dos columnas: con tres
 * ahorra para las disparadoras y no llega a montarlo.
 *
 * Y el primer intento (T-124), con lo de siempre: 9 de 10 o mas llegan a ver a Slammer en la ronda 3, y nadie le quita nada.
 *
 * Cada partida mueve un poco el guion (`shuffled`). Lo que da esta en `docs/specs/18-brote-12-slammer.md`.
 */
import { describe, expect, it } from 'vitest';
import { SLAMMER } from '../config/balance';
import type { CombatEvent } from '../core/combatEvents';
import type { DiveHit } from '../core/diveFight';
import { roundCount } from '../core/outbreaks';
import { NO_UPGRADES, upgradeSteps, type Upgrades } from '../core/workshop';
import { simulate, type BotStyle, type SimResult } from './bot';
import { shuffled } from './reference';

const RUNS = 60;
const LAST = roundCount('slammer');

/** El bot de los brotes 4 a 11, con dos dioneas y hasta cuatro paraguas (ocho en la ronda de Slammer). */
const SLAMMER_BOT: BotStyle = { name: 'con las dos piezas', shields: 'always', columns: 3, cannons: 3, area: 5, areaEarly: true, antiair: true, umbrella: true, shelter: 4 };
const NO_ANTIAIR: BotStyle = { ...SLAMMER_BOT, name: 'sin dionea', antiair: false };
const NO_ANTIAIR_SHORT: BotStyle = { ...NO_ANTIAIR, name: 'sin dionea, dos columnas', columns: 2 };
const SLINGSHOT_INSTEAD: BotStyle = { ...NO_ANTIAIR_SHORT, name: 'tirachinas entero, sin dionea', swap: { gadget: 'slingshot', from: 1 } };
const WHOLE_SLINGSHOT: Upgrades = { fork: upgradeSteps('fork'), vine: upgradeSteps('vine') };
const NO_UMBRELLA: BotStyle = { ...SLAMMER_BOT, name: 'sin paraguas', umbrella: false, shelter: undefined };

const mean = (list: readonly number[]) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
const tenth = (n: number) => Math.round(n * 10) / 10;

/** Juega `run` con un paraguas que lo para todo y no tumba a Slammer: rebota y vuelve arriba al momento. */
function unharmed<T>(run: () => T): T {
  const down = SLAMMER.downMs as { bounced: number };
  const { bounced } = down;
  down.bounced = 0;
  try {
    return run();
  } finally {
    down.bounced = bounced;
  }
}

/** Juega y lo anota. Devuelve cuantas gana, de 0 a 1, y lo que dura de media su pelea en las ganadas, en segundos. */
function match(style: BotStyle, baseLevel: number, upgrades: Upgrades = NO_UPGRADES): { won: number; fight: number } {
  const hits: Record<DiveHit, number> = { bounced: 0, broken: 0, crushed: 0, hurt: 0, missed: 0 };
  const watchCombat = (event: CombatEvent) => void (event.type === 'dived' && hits[event.hit]++);
  const results: SimResult[] = Array.from({ length: RUNS }, (_, i) =>
    shuffled('slammer', 5000 + i, () => simulate('slammer', { ...style, watchCombat }, 1000 + i, baseLevel, upgrades, ['level10'])),
  );
  const won = results.filter((r) => r.outcome === 'won');
  const fought = results.filter((r) => r.bossOnBoardMs !== null);
  const lost = fought.filter((r) => r.outcome !== 'won');
  const fights = won.map((r) => (r.bossOnBoardMs ?? 0) / 1000).sort((a, b) => a - b);
  const falls = Array.from({ length: LAST }, (_, i) => results.filter((r) => r.outcome !== 'won' && r.round === i + 1).length);
  const each = (hit: DiveHit) => tenth(hits[hit] / Math.max(1, fought.length));
  console.log(
    `SLAMMER | ${style.name} | nivel base ${baseLevel} | ganadas ${won.length} de ${RUNS} | caen en ${falls.join(' ')} | pelea ${Math.round(mean(fights))} s ` +
      `(${Math.round(fights[0] ?? 0)} a ${Math.round(fights.at(-1) ?? 0)}) | ${tenth(mean(won.map((r) => r.timeMs)) / 60_000)} min (la que mas, ${tenth(Math.max(0, ...won.map((r) => r.timeMs)) / 60_000)}) | ` +
      `${tenth(mean(won.map((r) => r.lives)))} vidas | rebota ${each('bounced')}, aplasta ${each('crushed')}, falla ${each('missed')} | copias: rotas ${each('broken')}, golpean ${each('hurt')} | ` +
      `al perder le quedaba el ${Math.round(mean(lost.map((r) => r.bossHpLeft ?? 1)) * 100)} %`,
  );
  expect(results.every((r) => r.outcome !== 'timeout')).toBe(true);
  return { won: won.length / RUNS, fight: mean(fights) };
}
const play = (style: BotStyle, baseLevel: number): number => match(style, baseLevel).won;

/** Juega el primer intento (T-124) con ese nivel base y lo anota. Devuelve cuantas partidas llegan a la ronda 3, de 0 a 1, y como acaban. */
function firstTries(style: BotStyle, baseLevel: number): { reached: number; results: SimResult[] } {
  const crushed: number[] = [];
  const results = Array.from({ length: RUNS }, (_, i) => {
    let fell = 0;
    const watchCombat = (event: CombatEvent) => void (event.type === 'dived' && event.hit === 'crushed' && fell++);
    const result = shuffled('slammer', 5000 + i, () => simulate('slammer', { ...style, watchCombat }, 1000 + i, baseLevel, NO_UPGRADES, ['level10']));
    crushed.push(fell);
    return result;
  });
  const cut = results.filter((r) => r.outcome === 'retreated');
  const reached = results.filter((r) => r.round >= 3).length;
  const withHim = cut.map((r) => (r.bossOnBoardMs ?? 0) / 1000);
  console.log(
    `SLAMMER | primer intento, ${style.name} | nivel base ${baseLevel} | llegan a la ronda 3: ${reached} de ${RUNS} | se corta en ${cut.length}, pierden antes ${results.length - cut.length} | ` +
      `con el ${tenth(mean(withHim))} s (la que mas, ${tenth(Math.max(0, ...withHim))}), aplasta ${tenth(mean(crushed))} | ${tenth(mean(cut.map((r) => r.timeMs)) / 60_000)} min | ${tenth(mean(cut.map((r) => r.lives)))} vidas`,
  );
  return { reached: reached / RUNS, results };
}

describe('brote 12: el primer intento, la derrota obligada (T-124)', () => {
  const ATTEMPT: BotStyle = { ...SLAMMER_BOT, name: 'lo de siempre', antiair: false, umbrella: false, shelter: undefined, firstTry: true };
  for (const baseLevel of [6, 7, 8, 13]) {
    it(`nivel base ${baseLevel}: ${baseLevel >= 7 ? '9 de cada 10 o mas llegan a la ronda 3' : 'solo para saberlo'}; y nunca se gana ni pierde Slammer nada de vida`, () => {
      const { reached, results } = firstTries(ATTEMPT, baseLevel);
      if (baseLevel >= 7) expect(reached).toBeGreaterThanOrEqual(0.9);
      for (const { outcome, bossHpLeft } of results) {
        expect(['retreated', 'lost']).toContain(outcome);
        if (outcome === 'retreated') expect(bossHpLeft).toBe(1);
      }
    });
  }
});

describe('brote 12: Slammer (T-123)', () => {
  it('nivel base 9: ninguna', () => {
    expect(play(SLAMMER_BOT, 9)).toBe(0);
  });

  it('nivel base 10: 7 de cada 10 o mas', () => {
    expect(play(SLAMMER_BOT, 10)).toBeGreaterThanOrEqual(0.7);
  });

  for (const baseLevel of [11, 12, 13]) {
    it(`nivel base ${baseLevel}: 9 de cada 10 o mas`, () => {
      expect(play(SLAMMER_BOT, baseLevel)).toBeGreaterThanOrEqual(0.9);
    });
  }

  for (const [style, most] of [[NO_ANTIAIR, 0.1], [NO_ANTIAIR_SHORT, 0.1], [NO_UMBRELLA, 0.1]] as const) {
    for (const baseLevel of [10, 11]) {
      it(`${style.name}, nivel base ${baseLevel}: menos de ${Math.round(most * 100)} de cada 100`, () => {
        expect(play(style, baseLevel)).toBeLessThan(most);
      });
    }
  }

  for (const baseLevel of [10, 11]) {
    it(`con el Tirachinas entero y sin dionea, nivel base ${baseLevel}: menos de la mitad que con ella (T-126)`, () => {
      expect(match(SLINGSHOT_INSTEAD, baseLevel, WHOLE_SLINGSHOT).won).toBeLessThan(play(SLAMMER_BOT, baseLevel) / 2);
    });
  }

  // Con el 11 tarda mas del doble (61 y 144 s); con el 10, algo menos (69 y 115 s).
  for (const [baseLevel, times] of [[10, 1.5], [11, 2]] as const) {
    it(`con un paraguas que protege y no lo tumba, nivel base ${baseLevel}: ${times} veces mas larga, o mas (SM-16)`, () => {
      const knocked = match(SLAMMER_BOT, baseLevel).fight;
      const held = unharmed(() => match({ ...SLAMMER_BOT, name: 'sin tumbarlo' }, baseLevel)).fight;
      expect(held).toBeGreaterThan(knocked * times);
    });
  }
});
