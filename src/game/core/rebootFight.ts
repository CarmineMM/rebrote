/**
 * La pelea de Sasser, el Reinicio, jefe del brote 10 (T-101): anda, se para a contar y reinicia, y se le puede cancelar la cuenta.
 * SS-07 a SS-09, cerradas por Carmine el 23 dic 2026; sus numeros, en `SASSER` y `ENEMIES.sasser`.
 *
 * - **Anda** (`walk`): es un jefe que anda y muerde. Lo lleva `stepCombat`, como a los demas. A los `SASSER.pauseMs`, se para.
 * - **Cuenta** (`count`): la misma cuenta de las rondas 5 a 7 (`RoundState.reboot`, `reboot.ts`), y cuenta siempre, haya o no tropas en
 *   el tablero. Ni anda ni muerde (`isHalted`). Si nadie lo cancela, a cero se levantan las siluetas y vuelve a andar. El no recupera vida.
 * - **Cancelarla:** quitarle `cancelCost` de vida desde que empezo a contar, venga de donde venga: por eso se guarda la vida que tenia
 *   (`hpAtCount`) en vez de sumar golpes. Las siluetas se deshacen sin levantarse y se queda aturdido (`stun`).
 * - **Despues** de una cuenta o del aturdimiento espera otra pausa entera. La pausa dura lo que tocaba al empezar: con un tercio de la vida
 *   o menos (`isRebootEnraged`) es mas corta desde la siguiente.
 *
 * Lo avanza `stepRebootFight` desde `stepRound`, a tiempo fijo: el hielo lo frena al andar, pero no alarga ni acorta la cuenta ni la pausa.
 * Al caer el, `stepRound` borra la pelea y la cuenta: no se levanta nadie.
 */
import { REBOOT, SASSER } from '../config/balance';
import { hpFraction, type Enemy, type EnemyKind } from './combat';
import type { MatchState } from './match';
import { newReboot, stepReboot, type Reboot, type RebootEvent, type Silhouette } from './reboot';

/** Entre cuenta y cuenta, contando o aturdido tras una cancelada. */
export type RebootFightStage = 'walk' | 'count' | 'stun';

/** La pelea de Sasser. Se guarda con la partida (`RoundState.rebootFight`). */
export interface RebootFight {
  readonly stage: RebootFightStage;
  /** Lo que le queda de andar o de aturdido. Contando, 0: lo que falta lo dice `RoundState.reboot`. */
  readonly ms: number;
  /** Contando, la vida que tenia al empezar: con la de ahora, lo que se le ha quitado. Fuera de la cuenta, 0. */
  readonly hpAtCount: number;
  /** Cuentas que ya se le cancelaron: cada una encarece la siguiente. */
  readonly cancels: number;
}

/** Lo que paso en la pelea durante un paso, en orden. */
export type RebootFightEvent =
  | RebootEvent
  /** Le cancelaron la cuenta: se queda aturdido y las siluetas de `lost` se deshacen. */
  | { readonly type: 'rebootCancelled'; readonly enemyId: number; readonly lost: readonly Silhouette[] };

/** ¿Pelea contando? Sasser. */
export function fightsByRebooting(kind: EnemyKind): boolean {
  return kind === 'sasser';
}

/** ¿Esta parado, contando o aturdido? Ni anda ni muerde. */
export function isHalted(enemy: Pick<Enemy, 'kind'>, fight: RebootFight | null): boolean {
  return fight !== null && fight.stage !== 'walk' && fightsByRebooting(enemy.kind);
}

/** ¿Cuenta mas a menudo (SS-08)? Con `SASSER.enragedBelow` de su vida o menos. */
export function isRebootEnraged(enemy: Pick<Enemy, 'kind' | 'hp' | 'level' | 'clone'>): boolean {
  return fightsByRebooting(enemy.kind) && hpFraction(enemy) <= SASSER.enragedBelow;
}

/** Lo que anda entre una cuenta y la siguiente. */
export function rebootPauseMs(enraged: boolean): number {
  return SASSER.pauseMs[enraged ? 'enraged' : 'calm'];
}

/** Lo que tarda en cruzar quien anda `walkMs` y se para a contar por el camino, si nadie lo cancela (la ficha de Sasser). */
export function rebootCrossMs(walkMs: number, enraged: boolean): number {
  return walkMs + Math.floor(walkMs / rebootPauseMs(enraged)) * REBOOT.countMs;
}

/** La vida que hay que quitarle para cancelar una cuenta cuando ya se le cancelaron `cancels` (SS-09). */
export function cancelCost(cancels: number): number {
  return SASSER.cancel.hp + SASSER.cancel.moreHp * cancels;
}

/**
 * Lo que lleva cancelada la cuenta en marcha, de 0 a 1, con la vida que le queda (`hp`). Si no le quedaba tanta vida como cuesta, hasta que
 * caiga. Null si no esta contando.
 */
export function cancelProgress(fight: RebootFight | null, hp: number): number | null {
  if (fight?.stage !== 'count') return null;
  return Math.min(1, Math.max(0, (fight.hpAtCount - hp) / Math.min(cancelCost(fight.cancels), fight.hpAtCount)));
}

/** La pelea al entrar: andando, con la primera cuenta a una pausa entera. */
export function newRebootFight(): RebootFight {
  return { stage: 'walk', ms: rebootPauseMs(false), hpAtCount: 0, cancels: 0 };
}

/**
 * Avanza la pelea `dtMs`: para a Sasser cuando le toca contar, corre la cuenta, la cancela si ya perdio lo que cuesta y lo devuelve a andar.
 * Lo que sobra de una etapa cuenta para la siguiente. Sin el en el tablero no hace nada. No modifica el estado recibido.
 */
export function stepRebootFight(state: MatchState, dtMs: number, spawnX: number): { readonly state: MatchState; readonly events: readonly RebootFightEvent[] } {
  const boss = state.enemies.find((enemy) => fightsByRebooting(enemy.kind));
  if (!boss || !state.round.rebootFight) return { state, events: [] };
  const events: RebootFightEvent[] = [];
  let current = state;
  let fight = state.round.rebootFight;
  const walk = (): RebootFight => ({ ...fight, stage: 'walk', ms: rebootPauseMs(isRebootEnraged(boss)), hpAtCount: 0 });
  let left = dtMs;
  while (left > 0) {
    if (fight.stage === 'count') {
      const reboot = current.round.reboot as Reboot;
      // Antes de correr el reloj: el golpe que lo cancela puede haber llegado en el ultimo instante.
      if (fight.hpAtCount - boss.hp >= cancelCost(fight.cancels)) {
        events.push({ type: 'rebootCancelled', enemyId: boss.id, lost: reboot.fallen });
        current = { ...current, round: { ...current.round, reboot: null } };
        fight = { stage: 'stun', ms: SASSER.cancel.stunMs, hpAtCount: 0, cancels: fight.cancels + 1 };
        continue;
      }
      const step = Math.min(left, reboot.ms);
      const counted = stepReboot(current, [], 0, step, spawnX);
      current = counted.state;
      events.push(...counted.events);
      left -= step;
      if (!current.round.reboot) fight = walk();
      continue;
    }
    const step = Math.min(left, fight.ms);
    left -= step;
    fight = { ...fight, ms: fight.ms - step };
    if (fight.ms > 0) continue;
    if (fight.stage === 'stun') {
      fight = walk();
      continue;
    }
    fight = { ...fight, stage: 'count', hpAtCount: boss.hp };
    current = { ...current, round: { ...current.round, reboot: newReboot() } };
    events.push({ type: 'rebootStarted' });
  }
  return { state: { ...current, round: { ...current.round, rebootFight: fight } }, events };
}

/** ¿Es la pelea de Sasser de una partida guardada? Contando, con su cuenta en marcha (`counting`); si no, sin ella. */
export function isRebootFight(value: unknown, counting: boolean): value is RebootFight {
  if (typeof value !== 'object' || value === null) return false;
  const { stage, ms, hpAtCount, cancels } = value as RebootFight;
  if (stage !== 'walk' && stage !== 'count' && stage !== 'stun') return false;
  const longest = stage === 'walk' ? SASSER.pauseMs.calm : stage === 'stun' ? SASSER.cancel.stunMs : 0;
  const timed = Number.isFinite(ms) && ms >= 0 && ms <= longest;
  const measured = Number.isFinite(hpAtCount) && (stage === 'count' ? hpAtCount > 0 : hpAtCount === 0);
  return timed && measured && Number.isInteger(cancels) && cancels >= 0 && (stage === 'count') === counting;
}
