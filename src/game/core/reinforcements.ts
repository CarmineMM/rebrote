/**
 * Refuerzos que no paran mientras el jefe siga en pie (0.44.6, Carmine, 29 dic 2026): en el combate final de Sasser, un ciclo de oleadas que
 * vuelve a empezar (`RoundScript.reinforcements`).
 *
 * No guardan nada: cuales tocan sale de lo que lleva el ataque, como los reinicios de sus rondas (`reboots`). Los saca `stepRound`, y el
 * que no cabe no sale (`CROWD`): si esperase fuera, la cola no se acabaria nunca. Al caer el jefe dejan de salir.
 */
import type { RoundGroup } from './rounds';

/** Un ciclo de oleadas. El `atMs` de cada una cuenta desde que empieza su vuelta, siempre menos que `everyMs`. */
export interface Reinforcements {
  /** Cuando empieza la primera vuelta, en milisegundos desde que empieza el ataque: despues del jefe. */
  readonly fromMs: number;
  /** Lo que dura una vuelta. */
  readonly everyMs: number;
  readonly groups: readonly RoundGroup[];
}

/** Las oleadas que tocan entre `beforeMs` (sin contarlo) y `elapsedMs` del ataque, en orden. */
export function dueReinforcements(loop: Reinforcements, beforeMs: number, elapsedMs: number): readonly RoundGroup[] {
  const due: RoundGroup[] = [];
  const turnOf = (ms: number) => Math.floor((ms - loop.fromMs) / loop.everyMs);
  for (let turn = Math.max(0, turnOf(beforeMs)); turn <= turnOf(elapsedMs); turn++) {
    const start = loop.fromMs + turn * loop.everyMs;
    for (const group of loop.groups) if (start + group.atMs > beforeMs && start + group.atMs <= elapsedMs) due.push(group);
  }
  return due;
}
