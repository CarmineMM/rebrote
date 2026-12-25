/**
 * Simulacion del brote 9, Nimda, con sus puertas en el cesped (T-093) y su jefe (T-094), con bots: `npm run sim`. Lo que da, y lo que
 * daba sin puertas y sin jefe, esta en `docs/specs/14-brote-9-nimda.md`. Los grupos de la derecha salen siempre igual, asi que cada
 * partida mueve un poco el guion (`shuffled`); el carril de las puertas ya es al azar. Se anota, no se exige ganar: el objetivo de T-094
 * es que, con nivel base 6, los bots ganen unas 4 de cada 10 (Carmine, 23 dic 2026: es el jefe que cierra la segunda parte; desde 0.35.1, algo mas de la mitad, y desde T-107, unas 7) tras una pelea
 * de 90 a 150 s, y con el 7, 9 o mas.
 */
import { describe, expect, it } from 'vitest';
import { outbreakScript, roundCount, type OutbreakScript } from '../core/outbreaks';
import type { ResearchId } from '../core/research';
import { NO_UPGRADES, type Upgrades } from '../core/workshop';
import { seeded, simulate, type BotStyle, type SimResult } from './bot';

const RUNS = 24;
/** Lo que se mueve la salida de cada grupo, como mucho, a cada lado. */
const JITTER_MS = 1_000;

/** El bot de los brotes 4 a 8 (muros, 3 canones y minas de fuego donde se junta un grupo) y el mismo, empujando las puertas. */
const NIMDA_BOT: BotStyle = { name: 'con area y 3 canones', shields: 'always', columns: 3, cannons: 3, area: 5, areaEarly: true };
const PUSHER: BotStyle = { ...NIMDA_BOT, name: 'que empuja puertas', pushDoors: true };
const CROSSBOWS: BotStyle = { ...NIMDA_BOT, name: 'con ballestas sin mejorar', crossbows: true };

const mean = (list: readonly number[]) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
const tenth = (n: number) => Math.round(n * 10) / 10;
const research = (baseLevel: number): readonly ResearchId[] => (baseLevel > 5 ? ['level10'] : []);

/**
 * Juega con el guion movido: los carriles de la derecha en espejo la mitad de las veces y cada grupo, hasta un segundo antes o
 * despues. Los que van por puertas o por el hueco no se tocan: sus `lanes` no son carriles.
 */
function shuffled<T>(seed: number, run: () => T): T {
  const script = outbreakScript('nimda') as { rounds: OutbreakScript['rounds'] };
  const { rounds } = script;
  const random = seeded(seed);
  const mirror = random() < 0.5;
  script.rounds = rounds.map((round) => ({
    ...round,
    groups: round.groups
      .map((group) => ({ ...group, atMs: Math.max(0, group.atMs + (random() * 2 - 1) * JITTER_MS), lanes: mirror && !group.via ? group.lanes.map((lane) => 4 - lane) : group.lanes }))
      .sort((a, b) => a.atMs - b.atMs),
  }));
  try {
    return run();
  } finally {
    script.rounds = rounds;
  }
}

/** Una linea con lo que paso y una tabla por ronda (el ataque, solo de las superadas). */
function report(style: BotStyle, upgrades: Upgrades, baseLevel: number, results: readonly SimResult[]): void {
  const last = roundCount('nimda');
  const won = results.filter((r) => r.outcome === 'won');
  const lost = results.filter((r) => r.outcome !== 'won');
  const lostToBoss = lost.filter((r) => r.round === last);
  const seconds = (list: readonly SimResult[]) => Math.round(mean(list.map((r) => r.bossOnBoardMs ?? 0)) / 1000);
  console.log(
    `\nnimda · bot ${style.name}${upgrades.bolt ? ` y ${upgrades.bolt} mejoras del virote` : ''} · nivel base ${baseLevel}: ${won.length} de ${results.length} ganadas · ` +
      `${tenth(mean(results.map((r) => r.timeMs)) / 60_000)} min · ${tenth(mean(results.map((r) => r.lives)))} vidas · pelea ganada ${seconds(won)} s · ` +
      `perdidas en la pelea ${lostToBoss.length} (le quedaba el ${Math.round(mean(lostToBoss.map((r) => r.bossHpLeft ?? 1)) * 100)} %, tras ${seconds(lostToBoss)} s; cruza en ${lost.filter((r) => r.bossEscaped).length}), antes ${lost.length - lostToBoss.length}`,
  );
  console.table(
    Array.from({ length: last }, (_, i) => {
      const passed = results.filter((r) => r.attackMs[i] !== undefined);
      return { ronda: i + 1, superada: passed.length, cae_ahi: lost.filter((r) => r.round === i + 1).length, ataque_s: Math.round(mean(passed.map((r) => r.attackMs[i])) / 1000) };
    }),
  );
}

describe('brote 9: Nimda, el de las Mil Puertas (T-094)', () => {
  const CASES: ReadonlyArray<readonly [BotStyle, Upgrades]> = [
    [NIMDA_BOT, NO_UPGRADES],
    [PUSHER, NO_UPGRADES],
    [CROSSBOWS, NO_UPGRADES],
    // Lo que Carmine espera de quien llega al 8 (23 dic 2026): 2 o 3 mejoras del virote.
    [{ ...CROSSBOWS, name: 'con ballestas' }, { bolt: 3 }],
  ];
  for (const [style, upgrades] of CASES) {
    for (const baseLevel of [5, 6, 7, 8]) {
      it(`bot ${style.name}, ${upgrades.bolt ?? 0} mejoras, nivel base ${baseLevel} (se anota)`, () => {
        const results = Array.from({ length: RUNS }, (_, i) => shuffled(4000 + i, () => simulate('nimda', style, 1000 + i, baseLevel, upgrades, research(baseLevel))));
        report(style, upgrades, baseLevel, results);
        expect(results.every((r) => r.outcome !== 'timeout')).toBe(true);
      });
    }
  }
});
