/**
 * Las vainas del Tirachinas (T-111): a quien apunta (`podTarget`), lanzarlas (`launchPods`), su vuelo en arco y la zona que alcanzan al
 * reventar (`flyPods`). `stepCombat` llama a las dos: las que vuelan, detras de los virotes; las nuevas, cuando disparan las plantas.
 *
 * Pasan por encima de todo: no hay escudo que las pare ni quien se ponga delante. A cambio, no se lanzan a lo que esta pegado
 * (`SLINGSHOT.minRange`); esa distancia solo cuenta al apuntar. La zona es del carril: a los de al lado no les llega nada.
 *
 * Tambien alcanzan a lo que vuela (T-126), con `SLINGSHOT.airShare` del dano y sin quemarlo ni frenarlo; a quien esta a mitad de un salto, no (TI-11).
 * Apuntan solo en su carril, pero la vaina sigue a una voladora que cambia de carril: Slammer cruza los cinco en sus vueltas y, si no, casi nunca le daria.
 */
import { CLONE, ICE, SLINGSHOT } from '../config/balance';
import type { Cell } from './board';
import { boostedDamage, boostedRate, wearBoost } from './boost';
import { isAsleep, isHidden, isOutOfReach, leavesClone, onLawn, type Enemy } from './combat';
import type { CombatEvent } from './combatEvents';
import { isAloft } from './flyers';
import { applyEffect, type StatusEffect } from './immunity';
import type { BulletEffect } from './infusion';
import type { MatchState, Sown } from './match';
import { isNapping, wearNap } from './nap';
import { podEffect, slingshotStats, type Slingshot } from './slingshot';

/** Una vaina en vuelo. Va por encima de todo: solo cuenta donde cae. */
export interface Pod {
  readonly id: number;
  /** El carril donde caeria: el de su Tirachinas, salvo que siga a una voladora que cambio de carril. */
  readonly lane: number;
  /** El centro de la casilla de donde salio: la vista pinta el arco desde ahi. */
  readonly from: number;
  /** Donde caeria ahora, en casillas: el centro de su blanco mientras lo sigue y, si lo pierde, donde estaba. */
  readonly x: number;
  /** A quien sigue, por el suelo o volando. Null desde que cae, salta, se entierra o se esconde: ya no vuelve a seguirlo. */
  readonly target: number | null;
  /** Lo que le queda de vuelo. */
  readonly ms: number;
  /** Lo que quita a su blanco; a los demas de la zona, `SLINGSHOT.splashShare`. */
  readonly damage: number;
  /** Lo que deja cada una de sus `SLINGSHOT.seeds` semillas a todos los de la zona. Null sin fuego ni hielo. */
  readonly effect: BulletEffect | null;
}

/** Uno al que alcanza una vaina al reventar: `main`, su blanco, que se lo lleva entero si no vuela. */
export interface PodHit {
  readonly enemyId: number;
  readonly damage: number;
  readonly main: boolean;
  /** Volaba: ahi arriba es donde la vista ensena el golpe. */
  readonly aloft: boolean;
}

/** ¿Le llega una vaina? A lo que va por el suelo y a lo que vuela (T-126); a quien esta a mitad de un salto, no (TI-11). */
const inPodReach = (e: Enemy): boolean => isAloft(e) || !isOutOfReach(e);

type Target = { -readonly [K in keyof Enemy]: Enemy[K] };

/**
 * A quien apunta el Tirachinas de `cell`: el primero de su carril que esta a `SLINGSHOT.minRange` o mas, a la vista y en el cesped, por el suelo o volando. Lo que
 * tiene mas cerca no cuenta: salta al siguiente. Al jefe que duerme en el tablero (la estatua de Michelangelo, el escudo de Melissa) solo si no
 * hay nadie mas y durante el ataque (TI-03): lo suyo es pasar por encima. Null si no tiene a quien.
 */
export function podTarget(enemies: readonly Enemy[], cell: Cell, attacking = true): Enemy | null {
  const near = cell.col + 0.5 + SLINGSHOT.minRange;
  let best: Enemy | null = null;
  for (const e of enemies) {
    if (e.lane !== cell.lane || e.hp <= 0 || e.x < near || !onLawn(e) || !inPodReach(e) || isHidden(e)) continue;
    if (isAsleep(e) && !attacking) continue;
    const before = best === null || (isAsleep(best) === isAsleep(e) ? e.x < best.x : isAsleep(best));
    if (before) best = e;
  }
  return best;
}

/** ¿Tiene a alguien delante y a nadie a quien lanzar? Entonces espera con la liana floja: todo lo que ve esta demasiado cerca. */
export function isCrowded(enemies: readonly Enemy[], cell: Cell): boolean {
  const from = cell.col + 0.5;
  const close = enemies.some((e) => e.lane === cell.lane && e.hp > 0 && e.x > from && e.x < from + SLINGSHOT.minRange && inPodReach(e) && !isHidden(e));
  return close && podTarget(enemies, cell) === null;
}

/**
 * Los Tirachinas recargan y lanzan si tienen a quien. Cambia los suyos en `plants` (el tablero del paso) y devuelve las vainas nuevas. Como
 * las disparadoras: lo que sobra de la recarga cuenta para la siguiente, dormidos ni lanzan ni recargan, y el impulso (T-105) y A toda
 * marcha (T-106) les dan mas dano y cadencia.
 */
export function launchPods(state: MatchState, plants: Array<Array<Sown | null>>, enemies: readonly Enemy[], dtMs: number, newId: () => number, events: CombatEvent[]): Pod[] {
  const attacking = state.round.phase === 'attack';
  const launched: Pod[] = [];
  plants.forEach((row, lane) =>
    row.forEach((sown, col) => {
      if (sown?.kind !== 'slingshot') return;
      if (isNapping(sown)) return void (row[col] = wearBoost(wearNap(sown, dtMs), dtMs));
      const cell = { lane, col };
      let reloadMs = Math.max(0, sown.reloadMs - dtMs);
      const target = reloadMs > 0 ? null : podTarget(enemies, cell, attacking);
      if (target) {
        const { damage, fireIntervalMs } = slingshotStats(sown.level, state.upgrades);
        const power = boostedDamage(sown, state.throttle);
        const pod: Pod = { id: newId(), lane, from: col + 0.5, x: target.x, target: target.id, ms: SLINGSHOT.flightMs, damage: damage * power, effect: podEffect(sown, power) };
        launched.push(pod);
        events.push({ type: 'podLaunched', cell, pod });
        reloadMs = (sown.reloadMs > 0 ? sown.reloadMs - dtMs : 0) + fireIntervalMs / boostedRate(sown, state.throttle);
      }
      const worn: Slingshot = attacking ? wearBoost(sown, dtMs) : sown;
      if (reloadMs !== sown.reloadMs || worn !== sown) row[col] = { ...worn, reloadMs };
    }),
  );
  return launched;
}

/** A quien alcanza la vaina donde cae: los de su carril a `SLINGSHOT.blastRadius` o menos, tambien los ocultos. El primero de la lista se lo lleva entero: su blanco o, si lo perdio, el mas adelantado, antes uno del suelo que uno que vuele. */
function inZone(pod: Pod, enemies: readonly Target[]): Target[] {
  return enemies
    .filter((e) => e.lane === pod.lane && e.hp > 0 && inPodReach(e) && Math.abs(e.x - pod.x) <= SLINGSHOT.blastRadius)
    .sort((a, b) => Number(b.id === pod.target) - Number(a.id === pod.target) || Number(isAloft(a)) - Number(isAloft(b)) || a.x - b.x);
}

/**
 * Vuelan las vainas: siguen a su blanco y, al acabar el vuelo, revientan. Quita vida a los alcanzados de `enemies` (los del paso) y `fall`
 * cuenta los que caen; de los copiones, solo los primeros `CLONE.maxPerBlast` dejan copia, como con una mina. A Brain no lo descubre: eso
 * es de las minas y la granada (BR-04). Devuelve las que siguen en el aire.
 */
export function flyPods(
  pods: readonly Pod[],
  dtMs: number,
  enemies: readonly Target[],
  fall: (e: Target, mayClone: boolean) => void,
  immuneTo: readonly StatusEffect[],
  events: CombatEvent[],
): Pod[] {
  const flying: Pod[] = [];
  for (const before of pods) {
    const followed = enemies.find((e) => e.id === before.target && (e.lane === before.lane || isAloft(e)) && e.hp > 0 && inPodReach(e));
    const pod: Pod = { ...before, lane: followed?.lane ?? before.lane, x: followed?.x ?? before.x, target: followed?.id ?? null, ms: before.ms - dtMs };
    if (pod.ms > 0) {
      flying.push(pod);
      continue;
    }
    const zone = inZone(pod, enemies);
    const hits = zone.map((e, i): PodHit => {
      const aloft = isAloft(e);
      const share = aloft ? SLINGSHOT.airShare : i === 0 ? 1 : SLINGSHOT.splashShare;
      return { enemyId: e.id, damage: pod.damage * share, main: i === 0, aloft };
    });
    events.push({ type: 'podBurst', podId: pod.id, at: { x: pod.x, y: pod.lane + 0.5 }, element: pod.effect?.element ?? null, hits });
    let clones = 0;
    zone.forEach((e, i) => {
      e.hp -= hits[i].damage;
      if (!hits[i].aloft) for (let seed = 0; seed < SLINGSHOT.seeds; seed++) applyEffect(e, pod.effect, ICE.bulletSlowStacks, immuneTo, events);
      if (e.hp > 0) return;
      const mayClone = leavesClone(e) && clones < CLONE.maxPerBlast;
      if (mayClone) clones++;
      fall(e, mayClone);
    });
  }
  return flying;
}
