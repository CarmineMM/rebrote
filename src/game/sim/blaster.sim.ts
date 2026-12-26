/**
 * Simulacion del brote 11, Blaster, en preparacion (T-109), con bots: `npm run sim`. Todavia sin jefe ni sus disparos: es el suelo para
 * medir lo que cambian (T-110). Los grupos salen siempre igual, asi que cada partida mueve un poco el guion (`shuffled`). Se mira quien
 * pasa la ronda 7: la 8, sin Blaster, es solo su escolta. Lo que da esta en `docs/specs/16-brote-11-blaster.md`.
 */
import { describe, expect, it } from 'vitest';
import { outbreakScript, roundCount, type OutbreakScript } from '../core/outbreaks';
import type { ResearchId } from '../core/research';
import { NO_UPGRADES } from '../core/workshop';
import { seeded, simulate, type BotStyle, type SimResult } from './bot';

const RUNS = 60;
/** Lo que se mueve la salida de cada grupo, como mucho, a cada lado. */
const JITTER_MS = 1_000;
/** La oleada grande: la ultima antes de la escolta. */
const BIG_ROUND = 7;

/** El bot de los brotes 4 a 10: muros, 3 canones y minas de fuego donde se junta un grupo. */
const BLASTER_BOT: BotStyle = { name: 'con area y 3 canones', shields: 'always', columns: 3, cannons: 3, area: 5, areaEarly: true };

const mean = (list: readonly number[]) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
const tenth = (n: number) => Math.round(n * 10) / 10;
const research = (baseLevel: number): readonly ResearchId[] => (baseLevel > 5 ? ['level10'] : []);
const passed = (results: readonly SimResult[], round: number) => results.filter((r) => r.attackMs[round - 1] !== undefined);

/** Juega con el guion movido: los carriles en espejo la mitad de las veces y cada grupo, hasta un segundo antes o despues. */
function shuffled<T>(seed: number, run: () => T): T {
  const script = outbreakScript('blaster') as { rounds: OutbreakScript['rounds'] };
  const { rounds } = script;
  const random = seeded(seed);
  const mirror = random() < 0.5;
  script.rounds = rounds.map((round) => ({
    ...round,
    groups: round.groups
      .map((group) => ({ ...group, atMs: Math.max(0, group.atMs + (random() * 2 - 1) * JITTER_MS), lanes: mirror ? group.lanes.map((lane) => 4 - lane) : group.lanes }))
      .sort((a, b) => a.atMs - b.atMs),
  }));
  try {
    return run();
  } finally {
    script.rounds = rounds;
  }
}

/** Una linea con lo que paso y una tabla por ronda (el ataque, solo de las superadas). */
function report(baseLevel: number, results: readonly SimResult[]): void {
  const lost = results.filter((r) => r.outcome !== 'won');
  console.log(
    `\nblaster, sin jefe · bot ${BLASTER_BOT.name} · nivel base ${baseLevel}: pasan la ${BIG_ROUND} ${passed(results, BIG_ROUND).length} de ${results.length} y ganan ${results.length - lost.length} · ` +
      `${tenth(mean(results.map((r) => r.timeMs)) / 60_000)} min · ${tenth(mean(results.map((r) => r.lives)))} vidas`,
  );
  console.table(
    Array.from({ length: roundCount('blaster') }, (_, i) => {
      const over = passed(results, i + 1);
      return { ronda: i + 1, superada: over.length, cae_ahi: lost.filter((r) => r.round === i + 1).length, ataque_s: Math.round(mean(over.map((r) => r.attackMs[i])) / 1000) };
    }),
  );
}

describe('brote 11: Blaster, sin jefe (T-109)', () => {
  for (const baseLevel of [5, 6, 7, 8]) {
    it(`nivel base ${baseLevel}${baseLevel === 7 ? ': pasa la ronda 7 en 9 de 10 o mas' : ' (se anota)'}`, () => {
      const results = Array.from({ length: RUNS }, (_, i) => shuffled(5000 + i, () => simulate('blaster', BLASTER_BOT, 1000 + i, baseLevel, NO_UPGRADES, research(baseLevel))));
      report(baseLevel, results);
      expect(results.every((r) => r.outcome !== 'timeout')).toBe(true);
      if (baseLevel === 7) expect(passed(results, BIG_ROUND).length / RUNS).toBeGreaterThanOrEqual(0.9);
    });
  }
});
