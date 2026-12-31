/**
 * Simulacion del brote 12, Slammer, en preparacion (T-121), con bots: `npm run sim`. Sin jefe hasta T-123: se mide hasta donde llega cada nivel base
 * y que hace la dionea, con las piezas recien conseguidas (nivel 1). El bot siembra dos dioneas y cubre lo que mas vale. La referencia es el nivel
 * base 11; con el 9 no se pasa de la ronda 4. Sin dionea se tiene que perder: si no, la pieza del brote sobraria. Eso se mide con dos bots, que
 * uno solo engana: el que mejor aguanta sin ella monta dos columnas y no tres.
 *
 * Cada partida mueve un poco el guion (`shuffled`). Lo que da esta en `docs/specs/18-brote-12-slammer.md`.
 */
import { describe, expect, it } from 'vitest';
import { roundCount } from '../core/outbreaks';
import { NO_UPGRADES } from '../core/workshop';
import { simulate, type BotStyle, type SimResult } from './bot';
import { shuffled } from './reference';

const RUNS = 60;
const LAST = roundCount('slammer');

/** El bot de los brotes 4 a 11, con dos dioneas y hasta cuatro paraguas. */
const SLAMMER_BOT: BotStyle = { name: 'con las dos piezas', shields: 'always', columns: 3, cannons: 3, area: 5, areaEarly: true, antiair: true, umbrella: true, shelter: 4 };
const NO_ANTIAIR: BotStyle = { ...SLAMMER_BOT, name: 'sin dionea', antiair: false };
const NO_ANTIAIR_SHORT: BotStyle = { ...NO_ANTIAIR, name: 'sin dionea, dos columnas', columns: 2 };
const NO_UMBRELLA: BotStyle = { ...SLAMMER_BOT, name: 'sin paraguas', umbrella: false, shelter: undefined };

const mean = (list: readonly number[]) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
const tenth = (n: number) => Math.round(n * 10) / 10;

/** Juega y lo anota. Devuelve cuantas pasan la ronda 4, de 0 a 1. */
function play(style: BotStyle, baseLevel: number): number {
  const results: SimResult[] = Array.from({ length: RUNS }, (_, i) =>
    shuffled('slammer', 5000 + i, () => simulate('slammer', style, 1000 + i, baseLevel, NO_UPGRADES, ['level10'])),
  );
  const passed = results.filter((r) => r.attackMs.length >= LAST - 1).length;
  const won = results.filter((r) => r.outcome === 'won');
  const falls = Array.from({ length: LAST }, (_, i) => results.filter((r) => r.outcome !== 'won' && r.round === i + 1).length);
  const attack = Array.from({ length: LAST }, (_, i) => Math.round(mean(results.flatMap((r) => (r.attackMs[i] === undefined ? [] : [r.attackMs[i]]))) / 1000));
  console.log(
    `SLAMMER | ${style.name} | nivel base ${baseLevel} | pasan la 4: ${passed} de ${RUNS} | ganadas ${won.length} | caen en ${falls.join(' ')} | ataque ${attack.join(' ')} s | ` +
      `${tenth(mean(won.map((r) => r.timeMs)) / 60_000)} min | ${tenth(mean(won.map((r) => r.lives)))} vidas | tiros ${Math.round(mean(results.map((r) => r.jets)))} | para ${tenth(mean(results.map((r) => r.sheltered)))}`,
  );
  expect(results.every((r) => r.outcome !== 'timeout')).toBe(true);
  return passed / RUNS;
}

describe('brote 12: Slammer, en preparacion (T-121)', () => {
  it('nivel base 9: ninguna pasa de la ronda 4', () => {
    expect(play(SLAMMER_BOT, 9)).toBe(0);
  });

  for (const baseLevel of [10, 11, 12]) {
    it(`nivel base ${baseLevel}: casi todas pasan la ronda 4`, () => {
      expect(play(SLAMMER_BOT, baseLevel)).toBeGreaterThanOrEqual(0.9);
    });
  }

  for (const style of [NO_ANTIAIR, NO_ANTIAIR_SHORT]) {
    it(`${style.name}, nivel base 10: pasa la ronda 4 menos de una de cada diez`, () => {
      expect(play(style, 10)).toBeLessThan(0.1);
    });
  }

  for (const [style, baseLevel] of [[NO_ANTIAIR, 11], [NO_ANTIAIR_SHORT, 11], [NO_UMBRELLA, 10], [NO_UMBRELLA, 11]] as const) {
    it(`${style.name}, nivel base ${baseLevel} (se anota)`, () => {
      play(style, baseLevel);
    });
  }
});
