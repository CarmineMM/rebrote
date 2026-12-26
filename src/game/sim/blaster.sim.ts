/**
 * Simulacion del brote 11, Blaster, el Francotirador (T-109 y T-110), con bots: `npm run sim`. Los grupos salen siempre igual, asi que cada
 * partida mueve un poco el guion (`shuffled`). La referencia es el nivel base 7 (BL-11, Carmine, 26 dic 2026): con el se gana 9 de cada 10
 * o mas; con el 6, cerca de la mitad. Se juega tambien sin responder a la linea de luz: si diera igual, la mecanica no estaria haciendo
 * nada. Lo que da esta en `docs/specs/16-brote-11-blaster.md`.
 */
import { describe, expect, it } from 'vitest';
import { outbreakScript, roundCount, type OutbreakScript } from '../core/outbreaks';
import type { ResearchId } from '../core/research';
import type { RoundEvent } from '../core/rounds';
import { NO_UPGRADES } from '../core/workshop';
import { seeded, simulate, type BotStyle, type SimResult } from './bot';

const RUNS = 60;
/** Para comparar responder y no responder, mas: con menos, la diferencia baila. */
const DUEL_RUNS = 100;
/** Lo que se mueve la salida de cada grupo, como mucho, a cada lado. */
const JITTER_MS = 1_000;
const LAST = roundCount('blaster') - 1;

/** El bot de los brotes 4 a 10: muros, 3 canones y minas de fuego donde se junta un grupo. Al ver la linea de luz, un muro delante. */
const BLASTER_BOT: BotStyle = { name: 'con area y 3 canones', shields: 'always', columns: 3, cannons: 3, area: 5, areaEarly: true, answersRoof: true };

/** Una partida y en que acabaron los disparos de su combate final. */
interface Fight {
  readonly result: SimResult;
  readonly napped: number;
  readonly stopped: number;
}

const mean = (list: readonly number[]) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
const tenth = (n: number) => Math.round(n * 10) / 10;
const research = (baseLevel: number): readonly ResearchId[] => (baseLevel > 5 ? ['level10'] : []);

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

function fight(style: BotStyle, baseLevel: number, seed: number): Fight {
  let final = false;
  let napped = 0;
  let stopped = 0;
  const watch = (event: RoundEvent) => {
    if (event.type === 'roundStarted') final = event.index === LAST;
    if (!final || event.type !== 'roofFired') return;
    for (const { hit } of event.shots) hit === 'napped' ? napped++ : stopped++;
  };
  const result = shuffled(5000 + seed, () => simulate('blaster', { ...style, watch }, 1000 + seed, baseLevel, NO_UPGRADES, research(baseLevel)));
  return { result, napped, stopped };
}

/** Una linea con lo que paso y una tabla por ronda (el ataque, solo de las superadas). */
function report(title: string, baseLevel: number, fights: readonly Fight[]): void {
  const results = fights.map(({ result }) => result);
  const won = fights.filter(({ result }) => result.outcome === 'won');
  const lost = results.filter((r) => r.outcome !== 'won');
  const reached = fights.filter(({ result }) => result.bossOnBoardMs !== null);
  const lostToBoss = lost.filter((r) => r.round === LAST + 1);
  console.log(
    `\nblaster, ${title} · nivel base ${baseLevel}: ${won.length} de ${results.length} ganadas · ` +
      `${tenth(mean(results.map((r) => r.timeMs)) / 60_000)} min · ${tenth(mean(results.map((r) => r.lives)))} vidas · ` +
      `pelea ganada ${Math.round(mean(won.map(({ result }) => result.bossOnBoardMs ?? 0)) / 1000)} s · ` +
      `disparos parados ${tenth(mean(reached.map((f) => f.stopped)))} y acertados ${tenth(mean(reached.map((f) => f.napped)))} · ` +
      `perdidas en la pelea ${lostToBoss.length} (le quedaba el ${Math.round(mean(lostToBoss.map((r) => r.bossHpLeft ?? 1)) * 100)} %)`,
  );
  console.table(
    Array.from({ length: LAST + 1 }, (_, i) => {
      const passed = results.filter((r) => r.attackMs[i] !== undefined);
      return { ronda: i + 1, superada: passed.length, cae_ahi: lost.filter((r) => r.round === i + 1).length, ataque_s: Math.round(mean(passed.map((r) => r.attackMs[i])) / 1000) };
    }),
  );
}

/** Las mismas partidas (mismas semillas) con cada bot. Devuelve cuantas gana, de 0 a 1. */
function play(title: string, style: BotStyle, baseLevel: number, runs = RUNS): number {
  const fights = Array.from({ length: runs }, (_, i) => fight(style, baseLevel, i));
  report(title, baseLevel, fights);
  expect(fights.every(({ result }) => result.outcome !== 'timeout')).toBe(true);
  return fights.filter(({ result }) => result.outcome === 'won').length / runs;
}

describe('brote 11: Blaster, el Francotirador (T-110)', () => {
  for (const baseLevel of [5, 6, 7, 8, 10]) {
    it(`nivel base ${baseLevel}${baseLevel === 7 ? ': gana 9 de 10 o mas' : ' (se anota)'}`, () => {
      const won = play('responde a la linea de luz', BLASTER_BOT, baseLevel);
      if (baseLevel === 7) expect(won).toBeGreaterThanOrEqual(0.9);
    });
  }

  it('nivel base 6, sin responder nunca a la linea de luz: gana bastante menos', () => {
    const ignores = play('sin responder', { ...BLASTER_BOT, answersRoof: false }, 6, DUEL_RUNS);
    const answers = play('responde a la linea de luz', BLASTER_BOT, 6, DUEL_RUNS);
    expect(ignores).toBeLessThan(answers - 0.1);
  });
});
