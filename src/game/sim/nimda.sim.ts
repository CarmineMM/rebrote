/**
 * Simulacion del brote 9, Nimda, en preparacion (T-092), con bots: `npm run sim`. Todavia sin puertas ni jefe: es la linea de base
 * para medir lo que cambian las puertas (T-093). Los grupos salen siempre igual, asi que cada partida mueve un poco el guion
 * (`shuffled`). Se anota, no se exige ganar. Lo que da esta en `docs/specs/14-brote-9-nimda.md`.
 */
import { describe, expect, it } from 'vitest';
import { outbreakScript, roundCount, type OutbreakScript } from '../core/outbreaks';
import type { ResearchId } from '../core/research';
import { NO_UPGRADES } from '../core/workshop';
import { seeded, simulate, type BotStyle, type SimResult } from './bot';

const RUNS = 24;
/** Lo que se mueve la salida de cada grupo, como mucho, a cada lado. */
const JITTER_MS = 1_000;

/** El bot de los brotes 4 a 8: muros, 3 canones y minas de fuego donde se junta un grupo. */
const NIMDA_BOT: BotStyle = { name: 'con area y 3 canones', shields: 'always', columns: 3, cannons: 3, area: 5, areaEarly: true };

const mean = (list: readonly number[]) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
const tenth = (n: number) => Math.round(n * 10) / 10;
const research = (baseLevel: number): readonly ResearchId[] => (baseLevel > 5 ? ['level10'] : []);

/** Juega con el guion movido: los carriles en espejo la mitad de las veces y cada grupo, hasta un segundo antes o despues. */
function shuffled<T>(seed: number, run: () => T): T {
  const script = outbreakScript('nimda') as { rounds: OutbreakScript['rounds'] };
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
    `\nnimda, sin puertas · bot ${NIMDA_BOT.name} · nivel base ${baseLevel}: ${results.length - lost.length} de ${results.length} ganadas · ` +
      `${tenth(mean(results.map((r) => r.timeMs)) / 60_000)} min · ${tenth(mean(results.map((r) => r.lives)))} vidas`,
  );
  console.table(
    Array.from({ length: roundCount('nimda') }, (_, i) => {
      const passed = results.filter((r) => r.attackMs[i] !== undefined);
      return { ronda: i + 1, superada: passed.length, cae_ahi: lost.filter((r) => r.round === i + 1).length, ataque_s: Math.round(mean(passed.map((r) => r.attackMs[i])) / 1000) };
    }),
  );
}

describe('brote 9: Nimda, sin puertas ni jefe (T-092)', () => {
  for (const baseLevel of [4, 5, 6, 7, 8]) {
    it(`nivel base ${baseLevel} (se anota)`, () => {
      const results = Array.from({ length: RUNS }, (_, i) => shuffled(4000 + i, () => simulate('nimda', NIMDA_BOT, 1000 + i, baseLevel, NO_UPGRADES, research(baseLevel))));
      report(baseLevel, results);
      expect(results.every((r) => r.outcome !== 'timeout')).toBe(true);
    });
  }
});
