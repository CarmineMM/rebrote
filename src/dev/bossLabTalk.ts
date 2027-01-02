/**
 * Lo que dice cada jefe al pulsar "Hablar" en la escena "Movimientos" del catalogo de jefes (T-040): `bossLine`. Son las frases del juego (`src/i18n/`)
 * que suelta en la pelea; Elk Cloner no tiene: recita. Lo usa `bossLabScenes.ts`.
 */
import type { BossKind } from '../game/core/combat';
import { text } from '../i18n';

const LINES: Partial<Record<BossKind, () => readonly string[]>> = {
  creeper: () => text().cover.creeperLines,
  brain: () => {
    const { entrance, concealed, bite, escape } = text().brain;
    return [entrance, ...concealed, ...bite, escape];
  },
  morris: () => {
    const { entrance, brood, chew, overload, escape } = text().morris;
    return [entrance, ...brood, ...chew, overload, escape];
  },
  michelangelo: () => {
    const { crush, wake, escape, cheer } = text().michelangelo;
    return [crush, wake, escape, cheer];
  },
  melissa: () => {
    const { land, toppled, wake, escape, cheer, shouts } = text().melissa;
    return [land, toppled, wake, escape, cheer, shouts.mail];
  },
  chernobyl: () => {
    const { entrance, melt, forge, escape, cheer, preparing, spit, rush } = text().chernobyl;
    return [entrance, melt, forge, escape, cheer, preparing, spit, rush];
  },
  codeRed: () => {
    const { entrance, highTide, sleep, rage, escape, cheer, preparing } = text().codeRed;
    return [entrance, highTide, sleep, rage, escape, cheer, preparing];
  },
  nimda: () => {
    const { entrance, slip, slam, afoot, escape, cheer, preparing } = text().nimda;
    return [entrance, slip, slam, afoot, escape, cheer, preparing];
  },
  sasser: () => {
    const { entrance, count, reboot, cancelled, escape, cheer, preparing } = text().sasser;
    return [entrance, count, reboot, cancelled, escape, cheer, preparing];
  },
  blaster: () => {
    const { entrance, nap, miss, rage, escape, cheer, preparing } = text().blaster;
    return [entrance, nap, miss, rage, escape, cheer, preparing];
  },
  slammer: () => {
    const { entrance, crush, bounce, rage, escape, cheer, preparing } = text().slammer;
    return [entrance, crush, bounce, rage, escape, cheer, preparing];
  },
};

/** Una de sus frases, al azar. Null si no habla. */
export function bossLine(kind: BossKind): string | null {
  const lines = LINES[kind]?.() ?? [];
  return lines.length > 0 ? lines[Math.floor(Math.random() * lines.length)] : null;
}
