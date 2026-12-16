/**
 * La retirada de Morris (T-051, RT-01 a RT-07): al quedarle poca vida se da la vuelta, retrocede, cambia de carril bajo tierra y
 * sale curado y con prisa. Sacada de combat.ts en T-080 para dejarle sitio a Chernobyl; `stepCombat` la llama igual que antes.
 */
import { BOARD, MORRIS } from '../config/balance';
import { enemyMaxHp, type CombatEvent, type Enemy } from './combat';

/**
 * Retirada de Morris (T-051, `MORRIS.retreat`), una sola vez, al quedarle poca vida. Primero se da la vuelta (`turn`, quieto),
 * luego retrocede de `from` a `to` (`back`), se mete bajo tierra y sale en `toLane` (`burrow`: ya esta en ese carril, como
 * Creeper en el aire, y no le dan las balas, las minas ni la granada), y al salir queda hecha (`done`): desde entonces va con
 * prisa (`Enemy.haste`). Mientras no esta hecha no muerde.
 */
export interface Retreat {
  readonly stage: 'turn' | 'back' | 'burrow' | 'done';
  /** Lo que le queda a la etapa: al darse la vuelta y bajo tierra. Al retroceder (acaba al llegar a `to`) y hecha, 0. */
  readonly ms: number;
  /** Donde empezo a retroceder y hasta donde llega, en casillas. */
  readonly from: number;
  readonly to: number;
  /** Carril en el que se retiro y al que sale bajo tierra. */
  readonly fromLane: number;
  readonly toLane: number;
}

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

/**
 * Morris (T-051) llego a `MORRIS.retreat.below` de su vida: deja de morder, pide perdon y se da la vuelta. Retrocedera
 * `MORRIS.retreat.cells` casillas o hasta el borde derecho del cesped (RT-04), y saldra en un carril al azar distinto del suyo
 * (RT-01): se elige ya, para que el estado lo diga todo.
 */
export function startRetreat(e: Mutable<Enemy>, random: () => number, events: CombatEvent[]): void {
  const others = Array.from({ length: BOARD.lanes }, (_, lane) => lane).filter((lane) => lane !== e.lane);
  const toLane = others[Math.min(others.length - 1, Math.floor(random() * others.length))];
  const to = Math.max(e.x, Math.min(e.x + MORRIS.retreat.cells, BOARD.columns));
  e.attackMs = null;
  e.retreat = { stage: 'turn', ms: MORRIS.retreat.turnMs, from: e.x, to, fromLane: e.lane, toLane };
  events.push({ type: 'retreatStarted', enemyId: e.id, from: e.x, to });
}

/**
 * Un paso de la retirada de Morris (T-051), a tiempo fijo. Al acabar de darse la vuelta, retrocede a `MORRIS.retreat.backSpeed`
 * hasta `to`, por encima de lo sembrado (si un muro de hielo lo echo mas alla, no vuelve). Al llegar se mete bajo tierra y pasa
 * a su carril nuevo; al acabar `MORRIS.retreat.burrowMs` sale con prisa (su paso por `MORRIS.retreat.rush`) y recupera
 * `MORRIS.retreat.heal` de su vida entera, sin pasarse de ella (RT-06).
 */
export function stepRetreat(e: Mutable<Enemy>, dtMs: number, events: CombatEvent[]): void {
  const retreat = e.retreat as Retreat;
  if (retreat.stage === 'turn') {
    const ms = retreat.ms - dtMs;
    e.retreat = ms > 0 ? { ...retreat, ms } : { ...retreat, stage: 'back', ms: 0 };
    return;
  }
  if (retreat.stage === 'back') {
    if (e.x < retreat.to) e.x = Math.min(retreat.to, e.x + (MORRIS.retreat.backSpeed * dtMs) / 1000);
    if (e.x < retreat.to) return;
    e.lane = retreat.toLane;
    e.retreat = { ...retreat, stage: 'burrow', ms: MORRIS.retreat.burrowMs };
    events.push({ type: 'burrowed', enemyId: e.id, fromLane: retreat.fromLane, toLane: retreat.toLane });
    return;
  }
  const ms = retreat.ms - dtMs;
  if (ms > 0) {
    e.retreat = { ...retreat, ms };
    return;
  }
  const full = enemyMaxHp(e.kind, e.level, e.clone);
  const healed = Math.min(full, e.hp + full * MORRIS.retreat.heal) - e.hp;
  e.hp += healed;
  e.retreat = { ...retreat, stage: 'done', ms: 0 };
  e.haste *= MORRIS.retreat.rush;
  events.push({ type: 'surfaced', enemyId: e.id, lane: e.lane, healed });
}

/**
 * La retirada de Morris (T-051) fuera de una partida, para el catalogo: la empieza (`random` elige el carril, como en
 * `stepCombat`) o la avanza `dtMs`, con las mismas reglas que en el combate. Devuelve como queda y lo que paso.
 */
export function advanceRetreat(enemy: Enemy, dtMs: number, random: () => number = Math.random): { readonly enemy: Enemy; readonly events: CombatEvent[] } {
  const e: Mutable<Enemy> = { ...enemy };
  const events: CombatEvent[] = [];
  if (e.retreat === null) startRetreat(e, random, events);
  else if (e.retreat.stage !== 'done') stepRetreat(e, dtMs, events);
  return { enemy: e, events };
}

/** ¿Esta Morris (T-051) a mitad de su retirada? Dandose la vuelta, retrocediendo o bajo tierra. */
export function isRetreating(enemy: Pick<Enemy, 'retreat'>): boolean {
  return enemy.retreat !== null && enemy.retreat.stage !== 'done';
}
