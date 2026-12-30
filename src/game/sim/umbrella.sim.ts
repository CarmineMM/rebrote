/**
 * Simulacion del paraguas en los brotes 1 a 7 (T-119), con bots: `npm run sim`. El bot de referencia de cada brote sin el y con el, en el nivel 1 y
 * en el 5 del Taller. En el 1, el 5, el 6 y el 7 cae algo de arriba; en el 2, el 3 y el 4 no, y las partidas son las mismas.
 *
 * Lo que da esta en `docs/specs/19-piezas-del-aire.md` ("Simulación"). Un brote solo, `npm run sim -- src/game/sim/umbrella.sim.ts -t "melissa"`.
 */
import { describe, expect, it } from 'vitest';
import { UMBRELLA } from '../config/balance';
import { NO_UPGRADES } from '../core/workshop';
import { simulate, type BotStyle, type SimResult } from './bot';
import { REFERENCE, shuffled } from './reference';

const RUNS = 20;
/** Donde nada cae de arriba (regla 21): con el paraguas no puede cambiar nada. */
const NOTHING_FALLS = ['elkCloner', 'brain', 'morris'];

const mean = (list: readonly number[]) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
const wins = (results: readonly SimResult[]) => results.filter((r) => r.outcome === 'won').length;

function line(name: string, results: readonly SimResult[]): string {
  const round = (value: number) => Math.round(value * 10) / 10;
  return `${name} ${wins(results)} de ${results.length}, ${round(mean(results.map((r) => r.lives)))} vidas, para ${round(mean(results.map((r) => r.sheltered)))}, aplastadas ${round(mean(results.map((r) => r.crushed)))}`;
}

describe('el paraguas en los brotes 1 a 7 (T-119)', () => {
  for (const [outbreak, reference, baseLevel] of REFERENCE.slice(0, 7)) {
    // Contra los jefes que caen en su casilla, el de referencia la deja libre: aqui no la esquiva, o no habria nada que cubrir.
    const bot: BotStyle = { ...reference, statue: undefined };
    it(`${outbreak}, nivel base ${baseLevel}: sin el, en el nivel 1 y en el 5 (se anota)`, () => {
      const play = (style: BotStyle, level = 1) =>
        Array.from({ length: RUNS }, (_, i) => shuffled(outbreak, 5000 + i, () => simulate(outbreak, style, 1000 + i, baseLevel, { ...NO_UPGRADES, umbrella: level - 1 })));
      const without = play(bot);
      const first = play({ ...bot, umbrella: true });
      const last = play({ ...bot, umbrella: true }, UMBRELLA.maxLevel);
      console.log(`PARAGUAS | ${outbreak} | ${line('sin', without)} | ${line('nivel 1', first)} | ${line('nivel 5', last)}`);
      expect([...first, ...last].every((r) => r.outcome !== 'timeout')).toBe(true);
      if (NOTHING_FALLS.includes(outbreak)) for (const results of [first, last]) expect(results.map((r) => [r.outcome, r.lives, r.timeMs])).toEqual(without.map((r) => [r.outcome, r.lives, r.timeMs]));
    });
  }
});
