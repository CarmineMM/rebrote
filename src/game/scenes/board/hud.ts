/**
 * Lo que la escena del tablero cuenta al HUD (T-059, antes en `BoardScene.ts`): la ronda (`roundInfo`), la barra del jefe
 * (`bossInfo`), la sobrecarga (`overloadInfo`) y los inventos (`powersInfo`). Funciones puras, sin Phaser y con test: la
 * escena las llama en cada fotograma y solo avisa por el `EventBus` si cambia lo que dan.
 */
import { BLASTER, BOARD, BRAIN, CHERNOBYL, CODE_RED, CREEPER, ELK_CLONER, MORRIS, OVERLOAD, SASSER, SLAMMER } from '../../config/balance';
import { enemyFullHp, isBoss, isBuried, isEnraged, isHidden, overloadFill, poemWarning, type BossKind, type Enemy } from '../../core/combat';
import { isAmbushed } from '../../core/ambush';
import { leftBehind } from '../../core/cards';
import { dives, type Dive } from '../../core/diveFight';
import { doorCloseHp } from '../../core/doorFight';
import { immunitiesOf } from '../../core/immunity';
import { isRetreating } from '../../core/morrisRetreat';
import type { MatchState } from '../../core/match';
import { isFlying } from '../../core/sleepers';
import { hasOverload, outbreakScript, roundCount, type OutbreakId } from '../../core/outbreaks';
import { powerBlocker, type PowerId } from '../../core/powers';
import { cancelProgress } from '../../core/rebootFight';
import { fightsFromRoofs } from '../../core/roofFight';
import { bossRoundIndex, broodEveryMs } from '../../core/rounds';
import { availableCards, infusableElements } from '../../core/unlocks';
import type { Tide } from '../../core/tide';
import type { BossInfo, OverloadInfo, PowerInfo, RoundInfo } from '../../EventBus';
import { text } from '../../../i18n';
import { noticeWithout } from './noticeCards';

/** En cuantos saltos cuenta la barra lo que le queda a la marea (T-089): asi el HUD no se avisa en cada fotograma. */
export const TIDE_STEPS = 20;

/** En cuantos saltos cuenta la barra lo que falta para cancelarle la cuenta a Sasser (T-101). */
export const CANCEL_STEPS = 24;

/** En cuantos saltos cuenta la barra lo que le queda a Slammer en el suelo (T-123). */
export const DIZZY_STEPS = 20;

/** Jefe de un brote (el de Creeper si el brote aun no tuviera). */
export function bossKindOf(outbreak: OutbreakId): BossKind {
  return outbreakScript(outbreak).boss ?? 'creeper';
}

/** ¿Se perdio por el jefe? Porque cruzo (`crossed`) o, si es Blaster (T-110) o Slammer (T-123), que no cruzan nunca, porque los suyos cruzaron en su pelea. */
export function lostToBossOf(match: MatchState, crossed: boolean): boolean {
  return crossed || match.enemies.some(({ kind }) => isBoss(kind) && (fightsFromRoofs(kind) || dives(kind)));
}

/** La marea para la barra del jefe: lo que le queda, redondeado hacia arriba al salto. */
export function tideGauge(tide: Tide): NonNullable<BossInfo['tide']> {
  const left = Math.ceil((tide.ms / tide.stageMs) * TIDE_STEPS) / TIDE_STEPS;
  return { stage: tide.stage, left, stepMs: tide.stageMs / TIDE_STEPS, turning: tide.ms <= CODE_RED.warnMs };
}

/** El turno de Slammer para la barra: mareado en el suelo, con lo que le queda, redondeado hacia arriba al salto. */
function diveGauge({ stage, dazed, ms, stageMs }: Dive): NonNullable<BossInfo['dive']> {
  return { stage, dazed, left: dazed ? Math.ceil((ms / stageMs) * DIZZY_STEPS) / DIZZY_STEPS : 0, stepMs: dazed ? stageMs / DIZZY_STEPS : 0 };
}

/** La ronda en curso para el HUD (T-007); la escena avisa solo si cambia: en la preparacion, la cuenta atras cambia cada segundo. */
export function roundInfo(match: MatchState): RoundInfo {
  const { round, outbreak } = match;
  const bossRound = bossRoundIndex(outbreak);
  const info: RoundInfo = {
    outbreak,
    number: round.index + 1,
    total: roundCount(outbreak),
    // El dia de la derrota obligada (T-124), la del jefe es la ronda en que llega, pero solo desde que llega: nada lo anuncia antes.
    bossRound: isAmbushed(match) ? round.index + 1 : bossRound === null ? null : bossRound + 1,
    phase: round.phase,
    prepSeconds: round.phase === 'prep' ? Math.ceil(round.prepMs / 1000) : null,
    cards: availableCards(match),
    upgrades: match.upgrades,
    infusable: infusableElements(match),
    immune: immunitiesOf(match),
    notice: noticeWithout(text().round.notices[outbreak]?.[round.index] ?? '', leftBehind(match.cards), text().round.cardWords),
    // En el primer intento no se promete lo que la retirada no paga (T-124). Si se pierde de verdad, se cobran igual.
    seeds: match.ambush ? 0 : match.seeds.earned,
    powers: match.powers.map((slot) => slot.id),
    runnerGift: match.runners.pending,
    boxerHelp: match.boxerHelp === 'pending',
  };
  return info;
}

/** A que fraccion de su vida se le cierra a Nimda cada una de sus puertas (T-094), de la primera a la ultima. */
const closesAt = (boss: Enemy): number[] => Array.from({ length: BOARD.lanes }, (_, i) => doorCloseHp(boss, i + 1) / enemyFullHp(boss));

/**
 * La barra del jefe para el HUD; la escena avisa solo si cambia: de Creeper (T-008), su fase y sus umbrales de salto; de Elk Cloner
 * (T-026), los versos que lleva hacia el poema entero y si lo esta anunciando; de Brain (T-039), si esta oculto y donde
 * entra en su fase 2. Derrotado, la barra se queda a 0 hasta la
 * victoria; si se escapo, se queda como estaba.
 */
export function bossInfo(match: MatchState, lastBoss: BossInfo | null, lostToBoss: boolean): BossInfo | null {
  const boss = match.enemies.find((enemy) => isBoss(enemy.kind));
  let info: BossInfo | null = lastBoss;
  if (boss && isBoss(boss.kind)) {
    const kind = boss.kind;
    info = {
      kind,
      name: text().info.enemy.names[kind],
      hp: Math.max(0, Math.ceil(boss.hp)),
      // La estatua de Michelangelo (T-056): su vida entera crece cada vez que se vacia dormida.
      maxHp: enemyFullHp(boss),
      enraged: isEnraged(boss),
      // Creeper marca donde salta; Brain (T-039) y Chernobyl (T-080), donde entran en su fase 2 (Chernobyl, tambien donde se pone
      // al rojo vivo, T-085) y Code Red (T-089), donde se enfurece; Morris (T-051), donde se retira;
      // Nimda (T-094), donde se le cierra cada puerta; Sasser (T-101), desde donde cuenta mas seguido, Blaster (T-110), desde donde
      // apunta a dos, y Slammer (T-123), desde donde se lanza mas seguido y a cualquiera.
      jumpAt:
        kind === 'creeper'
          ? [...CREEPER.jumpAt]
          : kind === 'brain'
            ? [BRAIN.enragedBelow]
            : kind === 'chernobyl'
              ? [CHERNOBYL.enragedBelow, CHERNOBYL.rush.below]
              : kind === 'codeRed'
                ? [CODE_RED.enragedBelow]
              : kind === 'sasser'
                ? [SASSER.enragedBelow]
              : kind === 'blaster'
                ? [BLASTER.enragedBelow]
              : kind === 'slammer'
                ? [SLAMMER.enragedBelow]
              : kind === 'morris'
                ? [MORRIS.retreat.below]
                : boss.doorFight
                  ? closesAt(boss)
                  : [],
      poem: boss.recital ? { sung: Math.min(boss.recital.sung, ELK_CLONER.poemEvery), every: ELK_CLONER.poemEvery, warning: poemWarning(boss) !== null } : null,
      // Michelangelo (T-056): dormido (se recupera) o despierto, y si muerde sin pararse.
      // Melissa (T-065): tras su escudo, a saltos o en el aire.
      statue: boss.statue ? { awake: boss.statue.awake, chewing: boss.statue.awake && boss.attackMs !== null, flying: isFlying(boss) } : null,
      hidden: boss.revealMs === null ? null : isHidden(boss),
      // Chernobyl (T-080): fundiendo lo que paro a su fila o forjando un Brick; y (T-085) su metal escupido y al rojo vivo.
      smelter: boss.smelter
        ? { melting: boss.smelter.melting !== null, forging: boss.smelter.forgeMs !== null, spitting: boss.smelter.spit !== null, rush: boss.smelter.rushing ? CHERNOBYL.rush.pace : null }
        : null,
      // Code Red (T-089): la marea y lo que le queda.
      tide: match.round.tide ? tideGauge(match.round.tide) : null,
      // Nimda (T-094): sus cinco puertas, cada una donde se cierra, y si esta asomado, entre una y otra o a pie.
      doors: boss.doorFight
        ? { stage: boss.doorFight.stage, closed: boss.doorFight.closed, at: closesAt(boss) }
        : null,
      // Sasser (T-101): su cuenta y lo que lleva cancelada, redondeado hacia abajo: llena solo cuando se cancela.
      reboot: match.round.rebootFight
        ? { stage: match.round.rebootFight.stage, cancel: Math.floor((cancelProgress(match.round.rebootFight, boss.hp) ?? 0) * CANCEL_STEPS) / CANCEL_STEPS }
        : null,
      // Blaster (T-110): escondido o a la vista.
      roof: boss.roof ? { stage: boss.roof.stage, targets: boss.roof.targets.length } : null,
      // Slammer (T-123): arriba, en picado o en el suelo, y lo que le queda ahi.
      dive: boss.dive ? diveGauge(boss.dive) : null,
      // Morris (T-042): cada cuanto suelta ahora un gusano (MR-07), en decimas de segundo para no avisar al HUD en cada
      // fotograma, si muerde algo sin pararse (MR-06) y su retirada (T-051).
      brood:
        kind === 'morris'
          ? {
              everyMs: Math.round(broodEveryMs(match.round.brood?.sinceMs ?? 0) / 100) * 100,
              chewing: boss.attackMs !== null,
              retreat: isBuried(boss) ? 'buried' : isRetreating(boss) ? 'back' : null,
              rush: boss.retreat?.stage === 'done' ? boss.haste : null,
            }
          : null,
    };
  } else if (lastBoss && !lostToBoss) {
    info = { ...lastBoss, hp: 0 };
  }
  return info;
}

/**
 * La barra de la sobrecarga para el HUD (T-042); la escena avisa solo si cambia: lo llena que esta (`overloadFill`) y si esta encendida.
 * Null en un brote sin sobrecarga: no hay barra.
 */
export function overloadInfo(match: MatchState): OverloadInfo | null {
  const info: OverloadInfo | null = hasOverload(match.outbreak)
    ? { fill: overloadFill(match), active: match.overload, offBelow: OVERLOAD.offBelow }
    : null;
  return info;
}

/** Los inventos de la partida para el panel izquierdo (T-021): nivel, cargas y por que no se pueden usar ahora. */
export function powersInfo(match: MatchState): PowerInfo[] {
  // Lo que le queda a A toda marcha (T-106), en segundos enteros: asi solo se avisa a React cuando cambia el numero.
  const left = (id: PowerId) => (id === 'fullThrottle' && match.throttle ? Math.ceil(match.throttle.ms / 1000) : null);
  const info: PowerInfo[] = match.powers.map((slot) => ({
    id: slot.id,
    level: slot.level,
    charges: slot.charges,
    blocker: powerBlocker(match, slot.id),
    secondsLeft: left(slot.id),
  }));
  return info;
}
