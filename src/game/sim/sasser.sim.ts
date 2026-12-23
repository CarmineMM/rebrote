/**
 * Simulacion del brote 10, Sasser, el Reinicio (T-099 a T-101), con bots: `npm run sim`. Los grupos salen siempre igual, asi que cada partida
 * mueve un poco el guion (`shuffled`). Se anota y solo se exige lo de T-101: con nivel base 6, 8 de cada 10 o mas, y con el 5, que cueste. Lo
 * que da, y lo que daba sin reinicios y sin jefe, esta en `docs/specs/15-brote-10-sasser.md`.
 */
import { describe, expect, it } from 'vitest';
import { outbreakScript, roundCount, type OutbreakScript } from '../core/outbreaks';
import type { ResearchId } from '../core/research';
import type { RoundEvent } from '../core/rounds';
import { NO_UPGRADES } from '../core/workshop';
import { seeded, simulate, type BotStyle, type SimResult } from './bot';

const RUNS = 24;
/** Lo que se mueve la salida de cada grupo, como mucho, a cada lado. */
const JITTER_MS = 1_000;
const LAST = roundCount('sasser') - 1;

/** El bot de los brotes 4 a 9: muros, 3 canones y minas de fuego donde se junta un grupo. No apunta a Sasser: cancela de rebote. */
const SASSER_BOT: BotStyle = { name: 'con area y 3 canones', shields: 'always', columns: 3, cannons: 3, area: 5, areaEarly: true };

/** Una partida y lo que paso con las cuentas de su combate final. */
interface Fight {
  readonly result: SimResult;
  readonly rebooted: number;
  readonly cancelled: number;
}

const mean = (list: readonly number[]) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
const tenth = (n: number) => Math.round(n * 10) / 10;
const research = (baseLevel: number): readonly ResearchId[] => (baseLevel > 5 ? ['level10'] : []);

/** Juega con el guion movido: los carriles en espejo la mitad de las veces y cada grupo, hasta un segundo antes o despues. */
function shuffled<T>(seed: number, run: () => T): T {
  const script = outbreakScript('sasser') as { rounds: OutbreakScript['rounds'] };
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
  let rebooted = 0;
  let cancelled = 0;
  const watch = (event: RoundEvent) => {
    if (event.type === 'roundStarted') final = event.index === LAST;
    if (final && event.type === 'rebooted') rebooted++;
    if (final && event.type === 'rebootCancelled') cancelled++;
  };
  const result = shuffled(5000 + seed, () => simulate('sasser', { ...style, watch }, 1000 + seed, baseLevel, NO_UPGRADES, research(baseLevel)));
  return { result, rebooted, cancelled };
}

/** Una linea con lo que paso y una tabla por ronda (el ataque, solo de las superadas). */
function report(title: string, baseLevel: number, fights: readonly Fight[]): void {
  const results = fights.map(({ result }) => result);
  const won = fights.filter(({ result }) => result.outcome === 'won');
  const lost = results.filter((r) => r.outcome !== 'won');
  const reached = fights.filter(({ result }) => result.bossOnBoardMs !== null);
  const lostToBoss = lost.filter((r) => r.round === LAST + 1);
  console.log(
    `\nsasser, ${title} · nivel base ${baseLevel}: ${won.length} de ${results.length} ganadas · ` +
      `${tenth(mean(results.map((r) => r.timeMs)) / 60_000)} min · ${tenth(mean(results.map((r) => r.lives)))} vidas · ` +
      `pelea ganada ${Math.round(mean(won.map(({ result }) => result.bossOnBoardMs ?? 0)) / 1000)} s (ronda, ${Math.round(mean(won.map(({ result }) => result.bossFightMs ?? 0)) / 1000)} s) · ` +
      `cuentas canceladas ${tenth(mean(reached.map((f) => f.cancelled)))} y cumplidas ${tenth(mean(reached.map((f) => f.rebooted)))} · ` +
      `perdidas en la pelea ${lostToBoss.length} (le quedaba el ${Math.round(mean(lostToBoss.map((r) => r.bossHpLeft ?? 1)) * 100)} %; cruza en ${lost.filter((r) => r.bossEscaped).length})`,
  );
  console.table(
    Array.from({ length: LAST + 1 }, (_, i) => {
      const passed = results.filter((r) => r.attackMs[i] !== undefined);
      return { ronda: i + 1, superada: passed.length, cae_ahi: lost.filter((r) => r.round === i + 1).length, ataque_s: Math.round(mean(passed.map((r) => r.attackMs[i])) / 1000) };
    }),
  );
}

/** Las mismas partidas (mismas semillas) con cada bot. Devuelve cuantas gana, de 0 a 1. */
function play(title: string, style: BotStyle, baseLevel: number): number {
  const fights = Array.from({ length: RUNS }, (_, i) => fight(style, baseLevel, i));
  report(title, baseLevel, fights);
  expect(fights.every(({ result }) => result.outcome !== 'timeout')).toBe(true);
  return fights.filter(({ result }) => result.outcome === 'won').length / RUNS;
}

describe('brote 10: Sasser, el Reinicio (T-101)', () => {
  for (const baseLevel of [5, 6, 7, 8]) {
    it(`nivel base ${baseLevel}${baseLevel === 6 ? ': gana 8 de 10 o mas' : baseLevel === 5 ? ': le cuesta' : ' (se anota)'}`, () => {
      const won = play('sin inventos', SASSER_BOT, baseLevel);
      if (baseLevel === 6) expect(won).toBeGreaterThanOrEqual(0.8);
      if (baseLevel === 5) expect(won).toBeLessThan(0.8);
    });

    it(`nivel base ${baseLevel}, con una granada guardada para cancelar (se anota)`, () => {
      play('con la granada para cancelar', { ...SASSER_BOT, grenade: 'cancel' }, baseLevel);
    });
  }

  for (const [grenade, title] of [['now', 'en cuanto pilla a un grupo'], ['save', 'guardada hasta que se levantan']] as const) {
    it(`nivel base 5, con una granada mientras cuenta en la ronda 7, ${title} (se anota)`, () => {
      play(`con la granada en la ronda 7, ${title}`, { ...SASSER_BOT, grenade }, 5);
    });
  }
});
