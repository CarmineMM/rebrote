/**
 * El bot de referencia de cada brote (`REFERENCE`) y los brotes 8 a 11 con el guion movido (`shuffled`), para comparar partidas con una pieza y
 * sin ella: los usan las simulaciones del Tirachinas (T-111) y de la antiaerea (T-118).
 */
import { outbreakScript, type OutbreakId, type OutbreakScript } from '../core/outbreaks';
import { seeded, type BotStyle } from './bot';

const JITTER_MS = 1_000;

const STRONG: BotStyle = { name: 'con area y 3 canones', shields: 'always', columns: 3, cannons: 3, area: 5, areaEarly: true };
const DODGE: BotStyle = { ...STRONG, statue: 'dodge' };

/** El bot de referencia de cada brote y el nivel base con el que se le mide. */
export const REFERENCE: ReadonlyArray<readonly [OutbreakId, BotStyle, number]> = [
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

/** Los brotes 8 a 11 con el guion movido: en espejo la mitad de las veces y cada grupo, hasta un segundo antes o despues. */
export function shuffled<T>(outbreak: OutbreakId, seed: number, run: () => T): T {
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
