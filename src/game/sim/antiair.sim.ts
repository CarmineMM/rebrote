/**
 * Simulacion de la antiaerea en los brotes 1 a 11 (T-118), con bots: `npm run sim`. El bot de referencia de cada brote sin ella y con dos, desde la
 * ronda 4: en estos brotes no vuela nada, asi que no lanza ni un chorro y solo cuesta su casilla y sus monedas.
 *
 * Lo que da esta en `docs/specs/19-piezas-del-aire.md` ("Simulación"). Un brote solo, `npm run sim -- src/game/sim/antiair.sim.ts -t "nimda"`.
 */
import { describe, expect, it } from 'vitest';
import { ANTIAIR } from '../config/balance';
import { NO_UPGRADES } from '../core/workshop';
import { simulate, type BotStyle, type SimResult } from './bot';
import { REFERENCE, shuffled } from './reference';

const RUNS = 20;

const mean = (list: readonly number[]) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);

function line(name: string, results: readonly SimResult[]): string {
  const won = results.filter((r) => r.outcome === 'won');
  const lives = Math.round(mean(results.map((r) => r.lives)) * 10) / 10;
  return `${name} ${won.length} de ${results.length}, ${lives} vidas, pelea ganada ${Math.round(mean(won.map((r) => r.bossFightMs ?? 0)) / 1000)} s`;
}

describe('la antiaerea en los brotes 1 a 11 (T-118)', () => {
  for (const [outbreak, bot, baseLevel] of REFERENCE) {
    it(`${outbreak}, nivel base ${baseLevel}: sin ella y con dos (se anota), y ningun chorro`, () => {
      const play = (style: BotStyle) =>
        Array.from({ length: RUNS }, (_, i) =>
          shuffled(outbreak, 5000 + i, () => simulate(outbreak, style, 1000 + i, baseLevel, { ...NO_UPGRADES, antiair: ANTIAIR.maxLevel - 1 }, baseLevel > 5 ? ['level10'] : [])),
        );
      const [without, withTwo] = [play(bot), play({ ...bot, antiair: true })];
      const sown = mean(withTwo.flatMap(({ bossState }) => (bossState ? [bossState.plants.flat().filter((piece) => piece?.kind === 'antiair').length] : [])));
      console.log(`AIRE | ${outbreak} | ${line('sin', without)} | ${line('con dos', withTwo)} | ${Math.round(sown * 10) / 10} sembradas al llegar el jefe`);
      expect(withTwo.every((r) => r.outcome !== 'timeout' && r.jets === 0)).toBe(true);
    });
  }
});
