/**
 * La antiaerea (T-118): la dionea, la planta que solo alcanza a lo que vuela. Que es (`Antiair`), su nivel y su dano, los
 * carriles que cubre, a quien apunta (`antiairTarget`) y sus tiros en vuelo (`fireJets`, `flyJets`).
 *
 * Cubre su carril y los de al lado, a todo lo ancho, tambien a lo que ya la paso. Volar no es saltar (`flies`): a Creeper, Brain, Skipper y
 * Melissa en el aire no les hace nada (AE-04), y a lo que va por el suelo, tampoco. Ni se infunde ni se fusiona (AE-02). Su nivel no es el
 * nivel base ni se sube en la partida: es el del Laboratorio de Patty (`antiairLevels.ts`) y viene en las mejoras de la partida, como el de la ballesta.
 */
import { ANTIAIR, BOARD, SLAMMER } from '../config/balance';
import { boostedDamage, boostedRate, wearBoost, type Boost } from './boost';
import { isOnBoard, type Cell } from './board';
import { isBoss, onLawn, type Enemy } from './combat';
import type { CombatEvent } from './combatEvents';
import { isDown } from './diveFight';
import { isAloft } from './flyers';
import { compoundGrowth } from './levels';
import type { MatchState, Sown } from './match';
import type { Mount } from './mounts';
import { isNapping, wearNap } from './nap';
import { upgradeStep, type Upgrades } from './workshop';

/** La antiaerea sembrada. No lleva su nivel: en una partida todas tienen el mismo (`antiairLevel`), como las mejoras de la ballesta. */
export interface Antiair {
  readonly kind: 'antiair';
  readonly hp: number;
  /** Milisegundos hasta que puede volver a disparar; 0 si esta lista. */
  readonly reloadMs: number;
  /** El impulso de recolocar con nivel (T-105), mientras dura. */
  readonly boost?: Boost;
  /** Dormida por Blaster (T-110, `nap.ts`): lo que le queda. */
  readonly napMs?: number;
  /** La vida de mas que le da lo investigado (T-128, `sownHp.ts`), la de las plantas. Sin nada investigado, no esta. */
  readonly extraHp?: number;
  /** El paraguas que la cubre (T-119, `mounts.ts`). */
  readonly mount?: Mount;
}

/** Un tiro en vuelo. Va por encima de todo: nada lo para. */
export interface Jet {
  readonly id: number;
  /** De que casilla salio: la vista pinta el tiro desde ahi. */
  readonly from: Cell;
  /** A quien sigue. */
  readonly target: number;
  /** Lo que le queda de vuelo. */
  readonly ms: number;
  readonly damage: number;
}

/** Recien sembrada: vida llena y lista para disparar en cuanto vuele alguien. */
export function createAntiair(extraHp = 0): Antiair {
  return { kind: 'antiair', hp: ANTIAIR.hp + extraHp, reloadMs: 0, ...(extraHp > 0 && { extraHp }) };
}

export function antiairMaxHp({ extraHp = 0 }: Pick<Antiair, 'extraHp'>): number {
  return ANTIAIR.hp + extraHp;
}

/** Su nivel en la partida, del 1 al `ANTIAIR.maxLevel`. */
export function antiairLevel(upgrades: Upgrades): number {
  return upgradeStep(upgrades, 'antiair') + 1;
}

/** Lo que quita cada tiro en el nivel `level`. */
export function antiairDamage(level: number): number {
  return ANTIAIR.damage * compoundGrowth(level, ANTIAIR.damagePerLevel, ANTIAIR.damagePerMilestone);
}

/** Los carriles que cubre desde `lane`: el suyo y los de al lado que haya. En el de arriba y el de abajo, dos. */
export function antiairLanes(lane: number): number[] {
  return Array.from({ length: BOARD.lanes }, (_, i) => i).filter((i) => Math.abs(i - lane) <= ANTIAIR.reach);
}

/** ¿Esta en el aire y dentro del jardin? */
const inTheAir = (e: Enemy): boolean => e.hp > 0 && isAloft(e) && onLawn(e);

/**
 * A quien apunta la que esta en `lane`: de lo que vuela por sus carriles, a lo mas cercano a la salida. A un jefe, solo si no hay nadie mas: si
 * no, haria de escudo de los suyos. Null si no vuela nadie.
 */
export function antiairTarget(enemies: readonly Enemy[], lane: number): Enemy | null {
  const lanes = antiairLanes(lane);
  let best: Enemy | null = null;
  for (const e of enemies) {
    if (!lanes.includes(e.lane) || !inTheAir(e)) continue;
    const before = best === null || (isLast(best) === isLast(e) ? e.x < best.x : isLast(best));
    if (before) best = e;
  }
  return best;
}

const isLast = (e: Enemy): boolean => isBoss(e.kind);

/**
 * Las antiaereas recargan y disparan si vuela alguien. Cambia las suyas en `plants` (el tablero del paso) y devuelve los tiros nuevos. Dos
 * sobre el mismo blanco no se lo reparten. Como lo demas que dispara: lo que sobra de la recarga cuenta para la siguiente, dormida ni dispara ni
 * recarga, y el impulso (T-105) y A toda marcha (T-106) le dan mas dano y cadencia.
 */
export function fireJets(state: MatchState, plants: Array<Array<Sown | null>>, enemies: readonly Enemy[], dtMs: number, newId: () => number, events: CombatEvent[]): Jet[] {
  const attacking = state.round.phase === 'attack';
  const damage = antiairDamage(antiairLevel(state.upgrades));
  const fired: Jet[] = [];
  plants.forEach((row, lane) =>
    row.forEach((sown, col) => {
      if (sown?.kind !== 'antiair') return;
      if (isNapping(sown)) return void (row[col] = wearBoost(wearNap(sown, dtMs), dtMs));
      let reloadMs = Math.max(0, sown.reloadMs - dtMs);
      const target = reloadMs > 0 ? null : antiairTarget(enemies, lane);
      if (target) {
        const from = { lane, col };
        const jet: Jet = { id: newId(), from, target: target.id, ms: ANTIAIR.flightMs, damage: damage * boostedDamage(sown, state.throttle) };
        fired.push(jet);
        events.push({ type: 'jetShot', cell: from, jet });
        reloadMs = (sown.reloadMs > 0 ? sown.reloadMs - dtMs : 0) + ANTIAIR.fireIntervalMs / boostedRate(sown, state.throttle);
      }
      const worn: Antiair = attacking ? wearBoost(sown, dtMs) : sown;
      if (reloadMs !== sown.reloadMs || worn !== sown) row[col] = { ...worn, reloadMs };
    }),
  );
  return fired;
}

/** Que parte del dano le hace un tiro: a Slammer, en el aire, un tercio (SM-16); a los demas, y a el en el suelo, todo. */
const jetBite = (e: Enemy): number => (e.kind === 'slammer' && !isDown(e) ? SLAMMER.aloftDamage : 1);

/**
 * Vuelan los tiros: cada uno llega a su blanco, este donde este (tambien a Slammer, si se lanzo mientras tanto), o se pierde si ya no esta. Quita vida a los de `enemies` (los del paso) y
 * `fall` cuenta los que caen. Devuelve los que siguen en el aire.
 */
export function flyJets(
  jets: readonly Jet[],
  dtMs: number,
  enemies: ReadonlyArray<{ -readonly [K in keyof Enemy]: Enemy[K] }>,
  fall: (e: { -readonly [K in keyof Enemy]: Enemy[K] }) => void,
  events: CombatEvent[],
): Jet[] {
  const flying: Jet[] = [];
  for (const jet of jets) {
    const target = enemies.find((e) => e.id === jet.target && e.hp > 0 && (isAloft(e) || isDown(e)));
    const ms = jet.ms - dtMs;
    if (!target) {
      events.push({ type: 'jetLost', jetId: jet.id });
    } else if (ms > 0) {
      flying.push({ ...jet, ms });
    } else {
      const damage = jet.damage * jetBite(target);
      target.hp -= damage;
      events.push({ type: 'jetHit', jetId: jet.id, enemyId: target.id, damage, at: { x: target.x, y: target.lane + 0.5 } });
      if (target.hp <= 0) fall(target);
    }
  }
  return flying;
}

/** ¿Son tiros en vuelo bien formados? Para la partida guardada. */
export function isJetList(value: unknown): value is readonly Jet[] {
  return Array.isArray(value) && value.every(isJet);
}

function isJet(value: unknown): value is Jet {
  if (typeof value !== 'object' || value === null) return false;
  const { id, from, target, ms, damage } = value as Record<string, unknown>;
  if (typeof from !== 'object' || from === null) return false;
  const { lane, col } = from as Record<string, unknown>;
  const positive = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0;
  return Number.isInteger(id) && Number.isInteger(target) && Number.isInteger(lane) && Number.isInteger(col) && isOnBoard(from as Cell) && positive(ms) && ms <= ANTIAIR.flightMs && positive(damage);
}
