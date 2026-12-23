/**
 * Actos de la historia (T-054, ES5-02; `04-historia.md`): tramos seguidos de brotes que comparten escenario y musica. Es el
 * unico sitio que dice que brotes son de cada acto: lo usan la musica (`MUSIC_STAGES`), el escenario (`SCENERY_OF_ACT` en
 * `src/game/view/scenery.ts`), la portada y los tramos de la ruta de brotes (`routeStretches`, T-058).
 *
 * - La defensa: los cuatro primeros brotes (Creeper, Elk Cloner, Brain y Morris) defienden el jardin del refugio.
 * - El viaje: del brote 5 (Michelangelo) al 9 (Nimda), afuera, hasta la primera torre de la IA.
 * - La ciudad: desde el brote 10 (Sasser), a por la segunda torre (T-097).
 *
 * Cada acto empieza en un brote (`from`) y llega hasta el siguiente acto. El ultimo no tiene fin: un brote nuevo que se
 * anada al final de `OUTBREAKS` es del ultimo acto sin tocar nada mas. Un acto nuevo es una entrada mas aqui (con su
 * nombre en `ActId`); entonces no compila hasta que tenga su musica, su escenario y su tramo de la ruta (`ACT_LOOK`, su
 * rotulo y el cartel de su puerta).
 *
 * `actOf` da el acto de un brote y `reachedAct`, el ultimo al que ha llegado un jugador. Sin Phaser y con test.
 */
import { OUTBREAKS } from '../config/balance';
import { outbreakIndex, type OutbreakId } from './outbreaks';

export type ActId = 'defense' | 'journey' | 'city';

export interface Act {
  readonly id: ActId;
  /** Primer brote del acto. */
  readonly from: OutbreakId;
  /**
   * El acto acaba en una torre de la IA (T-097): es el final de la ruta hasta que el jugador pasa al acto siguiente, y lo de
   * detras no se ensena. Vencida, se queda apagada en su sitio.
   */
  readonly tower?: boolean;
}

/** Torres que tiene la IA en toda la historia (`docs/specs/13-la-ciudad-y-el-final.md`). */
export const AI_TOWERS = 3;

export const ACTS: readonly Act[] = [
  { id: 'defense', from: 'creeper' },
  { id: 'journey', from: 'michelangelo', tower: true },
  { id: 'city', from: 'sasser', tower: true },
];

/** Acto de un brote: el ultimo que empieza en el o antes. */
export function actOf(outbreak: OutbreakId, acts: readonly Act[] = ACTS): ActId {
  const index = outbreakIndex(outbreak);
  let found = acts[0].id;
  for (const act of acts) if (outbreakIndex(act.from) <= index) found = act.id;
  return found;
}

/**
 * Hasta que acto ha llegado un jugador con estos jefes vencidos (ES5-03, a): el del brote que viene despues del ultimo
 * vencido, en el orden de `OUTBREAKS` (o el del ultimo brote, si los vencio todos). Sin nada vencido, el primero. Asi, con
 * Morris vencido ya esta en el viaje, aunque el brote 5 aun no se pueda jugar: en la historia salen al vencerlo. Y con Nimda
 * vencido, en la ciudad.
 */
export function reachedAct(defeated: readonly string[], acts: readonly Act[] = ACTS): ActId {
  let furthest = -1;
  OUTBREAKS.forEach((outbreak, index) => {
    if (defeated.includes(outbreak.id)) furthest = index;
  });
  const next = OUTBREAKS[Math.min(furthest + 1, OUTBREAKS.length - 1)];
  return actOf(next.id, acts);
}
