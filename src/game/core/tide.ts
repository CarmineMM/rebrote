/**
 * La marea de Code Red, la Marea Roja, jefe del brote 8 (T-089): cuando sube, cuando baja, las oleadas que trae y lo que apaga al
 * bajar. CE-03 a CE-06, cerradas por Carmine el 22 y el 23 dic 2026.
 *
 * - **El reloj** es de la ronda (`RoundState.tide`), como el de los gusanos de Morris: corre desde que sale y hasta que cae, a tiempo
 *   fijo. Frenarlo con hielo no lo alarga: cuando sube y cuando baja es una promesa, como el aviso de Creeper. Lo avanza `stepTide`
 *   desde `stepRound`, que saca las oleadas.
 * - **Pleamar:** anda, muerde y saca una oleada cada poco. **Bajamar:** duerme (`isEbbing`); nadie es inmune (`immunitiesOf`) ni va
 *   acelerado por la ronda (`tideHaste`), y lo que esperaba fuera por el tope sigue fuera. La sobrecarga no la toca nadie.
 * - **Enfurecido** (`isTideEnraged`): cada etapa dura lo que tocaba al empezar, asi que cambia desde la siguiente. No vuelve atras.
 */
import { CODE_RED } from '../config/balance';
import { hpFraction, isBoss, type Enemy, type EnemyKind } from './combat';

/** Marea alta (pleamar) o baja (bajamar). */
export type TideStage = 'high' | 'low';

/** La marea de la ronda del jefe. Se guarda con la partida. */
export interface Tide {
  readonly stage: TideStage;
  /** Lo que le queda a la etapa. */
  readonly ms: number;
  /** Lo que dura la etapa entera: con `ms`, la barra sabe por donde va. */
  readonly stageMs: number;
  /** Lo que falta para la siguiente oleada. Solo corre en la pleamar, y empieza de cero en cada una. */
  readonly waveMs: number;
  /** Oleadas que lleva: dice cual toca (`CODE_RED.waves`). */
  readonly waves: number;
  /** Ya se enfurecio (CE-06): no vuelve atras aunque algo lo cure. */
  readonly enraged: boolean;
}

/** Lo que paso con la marea en un paso, en orden. */
export type TideEvent =
  /** Falta `CODE_RED.warnMs` para que cambie a `to`. */
  | { readonly type: 'tideWarned'; readonly to: TideStage }
  /** Cambio: ahora esta en `stage`. Al salir el jefe no se cuenta: ya sube. */
  | { readonly type: 'tideTurned'; readonly stage: TideStage }
  /** El jefe saca una oleada de `kind` por los cinco carriles. Lo que cabe ya esta en `spawned`; lo que no, espera fuera. */
  | { readonly type: 'tideWave'; readonly kind: EnemyKind }
  /** El jefe se enfurece (CE-06). */
  | { readonly type: 'tideEnraged' };

/** ¿Va y viene con la marea? Code Red. */
export function hasTide(kind: EnemyKind): boolean {
  return kind === 'codeRed';
}

const mood = (enraged: boolean) => (enraged ? 'enraged' : 'calm');

/** Lo que dura una etapa que empieza ahora (CE-04 y, enfurecido, CE-06). */
export function tideStageMs(stage: TideStage, enraged: boolean): number {
  return (stage === 'high' ? CODE_RED.highMs : CODE_RED.lowMs)[mood(enraged)];
}

/** Lo que tarda en cruzar quien anda `walkMs` y duerme en cada bajamar por el camino (la ficha de Code Red). */
export function tideCrossMs(walkMs: number, enraged: boolean): number {
  return walkMs + Math.floor(walkMs / tideStageMs('high', enraged)) * tideStageMs('low', enraged);
}

/** La marea al salir el jefe: empieza a subir, con la primera oleada por llegar. */
export function newTide(): Tide {
  return startStage('high', 0, false);
}

function startStage(stage: TideStage, waves: number, enraged: boolean): Tide {
  const stageMs = tideStageMs(stage, enraged);
  return { stage, ms: stageMs, stageMs, waveMs: CODE_RED.waveEveryMs[mood(enraged)], waves, enraged };
}

/** ¿Esta baja la marea? Sin marea (los demas brotes y rondas), no. */
export function isLowTide(tide: Tide | null | undefined): boolean {
  return tide?.stage === 'low';
}

/** ¿Duerme este enemigo con la marea baja? Solo el jefe: ni anda ni muerde. */
export function isEbbing(enemy: Pick<Enemy, 'kind'>, tide: Tide | null): boolean {
  return hasTide(enemy.kind) && isLowTide(tide);
}

/** Lo que va acelerado ahora un enemigo (`Enemy.haste`): con la marea baja, a las tropas se les quita lo que las acelera la ronda. */
export function tideHaste(enemy: Pick<Enemy, 'kind' | 'haste'>, tide: Tide | null | undefined): number {
  return isLowTide(tide) && !isBoss(enemy.kind) ? Math.min(1, enemy.haste) : enemy.haste;
}

/** ¿Le toca enfurecerse (CE-06)? Con `CODE_RED.enragedBelow` de su vida o menos. */
export function isTideEnraged(enemy: Pick<Enemy, 'kind' | 'hp' | 'level' | 'clone'>): boolean {
  return hasTide(enemy.kind) && hpFraction(enemy) <= CODE_RED.enragedBelow;
}

/**
 * Avanza la marea `dtMs`: saca las oleadas que tocan, avisa antes de cambiar y cambia. `enraged`, si el jefe tiene ya la vida de
 * enfurecido. Lo que sobra de una etapa cuenta para la siguiente. Devuelve la marea y lo que paso, en orden.
 */
export function stepTide(tide: Tide, dtMs: number, enraged: boolean): { readonly tide: Tide; readonly events: readonly TideEvent[] } {
  const events: TideEvent[] = [];
  let now = tide;
  if (enraged && !now.enraged) {
    now = { ...now, enraged: true };
    events.push({ type: 'tideEnraged' });
  }
  let left = dtMs;
  while (left > 0) {
    const step = Math.min(left, now.ms);
    const ms = now.ms - step;
    left -= step;
    if (now.stage === 'high') {
      let { waveMs, waves } = now;
      waveMs -= step;
      while (waveMs <= 0) {
        const kinds = CODE_RED.waves[mood(now.enraged)];
        events.push({ type: 'tideWave', kind: kinds[waves % kinds.length] });
        waves++;
        waveMs += CODE_RED.waveEveryMs[mood(now.enraged)];
      }
      now = { ...now, waveMs, waves };
    }
    const next: TideStage = now.stage === 'high' ? 'low' : 'high';
    if (now.ms > CODE_RED.warnMs && ms <= CODE_RED.warnMs) events.push({ type: 'tideWarned', to: next });
    now = { ...now, ms };
    if (ms > 0) continue;
    now = startStage(next, now.waves, now.enraged);
    events.push({ type: 'tideTurned', stage: next });
  }
  return { tide: now, events };
}
