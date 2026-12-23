/**
 * Simulacion del brote 8, Code Red, la Marea Roja (T-087, T-088 y T-089), con bots: `npm run sim`. Su guion no tiene nada al azar,
 * asi que cada partida lo mueve un poco (`shuffledTide`). Se anota, no se exige ganar: el objetivo de T-089 es que, con nivel base 5,
 * el bot gane entre 4 y 7 de cada 10. Lo que da esta en `docs/specs/12-brote-8-code-red.md`.
 */
import { describe, expect, it } from 'vitest';
import type { ResearchId } from '../core/research';
import { outbreakScript, roundCount, type OutbreakScript } from '../core/outbreaks';
import { NO_UPGRADES, UPGRADE_IDS, upgradeSteps, type Upgrades } from '../core/workshop';
import { seeded, simulate, type BotStyle, type SimResult } from './bot';

const RUNS = 20;
/** Lo que se mueve la salida de cada grupo, como mucho, a cada lado. */
const JITTER_MS = 1_000;
/** Lo que puede durar de media la pelea antes de aburrir (riesgo "pelea eterna" de T-089): 3 minutos. */
const LONG_FIGHT_MS = 3 * 60_000;

/** El bot de los brotes 4 a 7: muros, 3 canones y minas de fuego donde se junta un grupo. */
const TIDE_BOT: BotStyle = { name: 'con area y 3 canones', shields: 'always', columns: 3, cannons: 3, area: 5, areaEarly: true };

const mean = (list: readonly number[]) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
const tenth = (n: number) => Math.round(n * 10) / 10;
const minutes = (ms: number) => tenth(ms / 60_000);
const percent = (part: number) => `${Math.round(part * 100)} %`;
const research = (baseLevel: number): readonly ResearchId[] => (baseLevel > 5 ? ['level10'] : []);

/** Juega con el guion del brote 8 movido: los carriles en espejo la mitad de las veces y cada grupo, hasta un segundo antes o despues. */
function shuffledTide<T>(seed: number, run: () => T): T {
  const script = outbreakScript('codeRed') as { rounds: OutbreakScript['rounds'] };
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

const ALL_UPGRADES: Upgrades = Object.fromEntries(UPGRADE_IDS.map((id) => [id, upgradeSteps(id)]));

const play = (style: BotStyle, baseLevel: number, upgrades: Upgrades = NO_UPGRADES): SimResult[] =>
  Array.from({ length: RUNS }, (_, i) => shuffledTide(4000 + i, () => simulate('codeRed', style, 1000 + i, baseLevel, upgrades, research(baseLevel))));

/** Una linea con lo que paso y una tabla por ronda (solo las superadas: de la que se pierde no se sabe lo que habria durado). */
function report(style: BotStyle, baseLevel: number, results: readonly SimResult[]): void {
  const last = roundCount('codeRed');
  const won = results.filter((r) => r.outcome === 'won');
  const lost = results.filter((r) => r.outcome !== 'won');
  const lostToBoss = lost.filter((r) => r.round === last);
  console.log(
    `\ncodeRed · bot ${style.name} · nivel base ${baseLevel}: ${won.length} de ${results.length} ganadas · ${minutes(mean(results.map((r) => r.timeMs)))} min · ` +
      `${tenth(mean(results.map((r) => r.lives)))} vidas · pelea ganada ${Math.round(mean(won.map((r) => r.bossOnBoardMs ?? 0)) / 1000)} s · ` +
      `perdidas en la pelea ${lostToBoss.length} (le quedaba el ${percent(mean(lostToBoss.map((r) => r.bossHpLeft ?? 1)))}; cruza en ${lost.filter((r) => r.bossEscaped).length}), antes ${lost.length - lostToBoss.length}`,
  );
  console.table(
    Array.from({ length: last }, (_, i) => {
      const passed = results.filter((r) => r.attackMs[i] !== undefined);
      return {
        ronda: i + 1,
        superada: passed.length,
        cae_ahi: lost.filter((r) => r.round === i + 1).length,
        ataque_s: Math.round(mean(passed.map((r) => r.attackMs[i])) / 1000),
        sobrecarga: percent(mean(passed.map((r) => r.overloadMs[i] / r.attackMs[i]))),
        barra_mas_llena: percent(mean(results.flatMap((r) => (r.fullest[i] === undefined ? [] : [r.fullest[i]])))),
      };
    }),
  );
}

describe('brote 8: Code Red, la Marea Roja (T-089)', () => {
  const CASES: ReadonlyArray<readonly [BotStyle, Upgrades]> = [
    [{ ...TIDE_BOT, name: 'sin ballestas' }, NO_UPGRADES],
    [{ ...TIDE_BOT, name: 'sin ballestas, con hielo en la bajamar', ebbIce: true }, NO_UPGRADES],
    [{ ...TIDE_BOT, name: 'con ballestas sin mejorar', crossbows: true }, NO_UPGRADES],
    // Lo que Carmine espera de quien llega aqui: nivel base 5 y 2 o 3 mejoras del virote, sin tocar la cuerda (23 dic 2026).
    [{ ...TIDE_BOT, name: 'con ballestas y 2 mejoras del virote', crossbows: true }, { bolt: 2 }],
    [{ ...TIDE_BOT, name: 'con ballestas y 3 mejoras del virote', crossbows: true }, { bolt: 3 }],
    [{ ...TIDE_BOT, name: 'con ballestas al maximo', crossbows: true }, ALL_UPGRADES],
  ];
  for (const baseLevel of [4, 5, 6, 8]) {
    for (const [style, upgrades] of CASES) {
      it(`nivel base ${baseLevel}, ${style.name} (se anota)`, () => {
        const results = play(style, baseLevel, upgrades);
        report(style, baseLevel, results);
        expect(results.every((r) => r.outcome !== 'timeout')).toBe(true);
        expect(mean(results.flatMap((r) => (r.outcome === 'won' && r.bossOnBoardMs !== null ? [r.bossOnBoardMs] : [])))).toBeLessThanOrEqual(LONG_FIGHT_MS);
      });
    }
  }
});

/**
 * Hielo contra fuego en el brote 8 (T-088): el mismo bot con las dos columnas de fuego o las dos de hielo, con la inmunidad del
 * brote y sin ella (como si el hielo frenara). Lo que hay en la spec se midio sin jefe.
 */
describe('brote 8: hielo contra fuego (T-088)', () => {
  /** Juega con la inmunidad del brote 8 quitada. */
  function withoutImmunity<T>(run: () => T): T {
    const script = outbreakScript('codeRed') as { immuneTo?: OutbreakScript['immuneTo'] };
    const { immuneTo } = script;
    script.immuneTo = [];
    try {
      return run();
    } finally {
      script.immuneTo = immuneTo;
    }
  }
  for (const element of ['fire', 'ice'] as const) {
    for (const immune of [true, false]) {
      for (const baseLevel of [4, 5, 6]) {
        it(`${element}, ${immune ? 'inmunes' : 'sin inmunidad'}, nivel base ${baseLevel} (se anota)`, () => {
          const style: BotStyle = { ...TIDE_BOT, name: `todo ${element}, ${immune ? 'inmunes' : 'sin inmunidad'}`, elements: [element, element] };
          const results = immune ? play(style, baseLevel) : withoutImmunity(() => play(style, baseLevel));
          report(style, baseLevel, results);
          expect(results.every((r) => r.outcome !== 'timeout')).toBe(true);
        });
      }
    }
  }
});
