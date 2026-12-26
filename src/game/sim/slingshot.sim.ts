/**
 * Simulacion del Tirachinas en los brotes 1 a 11 (T-111), con bots: `npm run sim`. El bot de referencia de cada brote con su tercera
 * columna de disparadoras o, en su sitio, ballestas o Tirachinas, sin mejorar, con todo e infundidos.
 *
 * Lo que da esta en `docs/specs/17-tirachinas.md` ("Simulación"). Los brotes 8 a 11 no tienen azar en su guion: cada partida lo mueve un poco.
 * Un brote solo, `npm run sim -- src/game/sim/slingshot.sim.ts -t "nimda"`.
 */
import { describe, expect, it } from 'vitest';
import { roundCount, outbreakScript, type OutbreakId, type OutbreakScript } from '../core/outbreaks';
import { NO_UPGRADES, UPGRADE_IDS, upgradeSteps, type Upgrades } from '../core/workshop';
import { seeded, simulate, type BotStyle, type SimResult } from './bot';
import type { Swap } from './slingshotBot';

const RUNS = 20;
const JITTER_MS = 1_000;

const STRONG: BotStyle = { name: 'con area y 3 canones', shields: 'always', columns: 3, cannons: 3, area: 5, areaEarly: true };
const DODGE: BotStyle = { ...STRONG, statue: 'dodge' };

/** El bot de referencia de cada brote y el nivel base con el que se le mide. */
const REFERENCE: ReadonlyArray<readonly [OutbreakId, BotStyle, number]> = [
  ['creeper', { name: 'sin escudos', shields: 'never', columns: 3, cannons: 2 }, 1],
  ['elkCloner', { name: 'con escudos y 3 canones', shields: 'always', columns: 3, cannons: 3 }, 1],
  ['brain', { name: 'con escudos y 3 canones', shields: 'always', columns: 3, cannons: 3 }, 3],
  ['morris', STRONG, 3],
  ['michelangelo', DODGE, 3],
  ['melissa', DODGE, 3],
  ['chernobyl', STRONG, 5],
  ['codeRed', STRONG, 5],
  ['nimda', STRONG, 6],
  ['sasser', STRONG, 5],
  ['blaster', { ...STRONG, answersRoof: true }, 6],
];

const ALL: Upgrades = Object.fromEntries(UPGRADE_IDS.map((id) => [id, upgradeSteps(id)]));
const one: Upgrades = { fork: 1, vine: 1 };

const CASES: ReadonlyArray<readonly [string, Swap | undefined, Upgrades]> = [
  ['disparadoras', undefined, NO_UPGRADES],
  ['ballesta sin mejorar', { gadget: 'crossbow' }, NO_UPGRADES],
  ['ballesta entera', { gadget: 'crossbow' }, ALL],
  ['tirachinas sin mejorar', { gadget: 'slingshot' }, NO_UPGRADES],
  ['tirachinas, un paso', { gadget: 'slingshot' }, one],
  ['tirachinas entero', { gadget: 'slingshot' }, ALL],
  ['tirachinas entero, fuego', { gadget: 'slingshot', element: 'fire' }, ALL],
  ['tirachinas entero, hielo', { gadget: 'slingshot', element: 'ice' }, ALL],
  ['tirachinas entero, escudo', { gadget: 'slingshot', element: 'shield' }, ALL],
];

/** Los brotes 8 a 11 con el guion movido: en espejo la mitad de las veces y cada grupo, hasta un segundo antes o despues. */
function shuffled<T>(outbreak: OutbreakId, seed: number, run: () => T): T {
  const script = outbreakScript(outbreak) as { rounds: OutbreakScript['rounds'] };
  const { rounds } = script;
  const random = seeded(seed);
  const mirror = random() < 0.5;
  if (REFERENCE.findIndex(([id]) => id === outbreak) >= 7) {
    script.rounds = rounds.map((round) => ({
      ...round,
      groups: round.groups
        .map((group) => ({ ...group, atMs: Math.max(0, group.atMs + (random() * 2 - 1) * JITTER_MS), lanes: mirror && !group.via ? group.lanes.map((lane) => 4 - lane) : group.lanes }))
        .sort((a, b) => a.atMs - b.atMs),
    }));
  }
  try {
    return run();
  } finally {
    script.rounds = rounds;
  }
}

const mean = (list: readonly number[]) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);
const tenth = (n: number) => Math.round(n * 10) / 10;

function line(outbreak: OutbreakId, name: string, results: readonly SimResult[]): string {
  const won = results.filter((r) => r.outcome === 'won');
  const before = results.filter((r) => r.outcome !== 'won' && r.round < roundCount(outbreak)).length;
  return (
    `TIRA | ${outbreak} | ${name} | ${won.length} de ${results.length} | ${tenth(mean(results.map((r) => r.lives)))} vidas | ` +
    `pelea ganada ${Math.round(mean(won.map((r) => r.bossFightMs ?? 0)) / 1000)} s | caen antes del jefe ${before}`
  );
}

describe('el Tirachinas en los brotes 1 a 11 (T-111)', () => {
  for (const [outbreak, bot, baseLevel] of REFERENCE) {
    for (const [name, swap, upgrades] of CASES) {
      it(`${outbreak}, nivel base ${baseLevel}: ${name} (se anota)`, () => {
        const style: BotStyle = { ...bot, swap, name };
        const results = Array.from({ length: RUNS }, (_, i) =>
          shuffled(outbreak, 5000 + i, () => simulate(outbreak, style, 1000 + i, baseLevel, upgrades, baseLevel > 5 ? ['level10'] : [])),
        );
        console.log(line(outbreak, name, results));
        expect(results.every((r) => r.outcome !== 'timeout')).toBe(true);
      });
    }
  }
});
