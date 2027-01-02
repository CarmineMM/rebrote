/**
 * Las tropas que vuelan (T-117): cruzan su carril por arriba, sueltan sus cargas sobre lo que dispara y se van.
 *
 * Volar no es saltar: quien vuela vive arriba (`flies`), y casi nada le da (`isOutOfReach`, en `reach.ts`). No quiere cruzar el
 * jardin: al soltar la ultima carga o llegar al final se va por arriba, sin quitar vidas ni dar monedas. Asi la ronda nunca se queda
 * esperando a alguien a quien nada alcanza. La carga cae en su casilla, no en la planta: si ahi ya no hay nada, falla.
 */
import { ENEMIES, FLYERS } from '../config/balance';
import { isOnBoard, type Cell } from './board';
import { damageSown, enemyDamage, type Enemy, type EnemyKind } from './combat';
import type { CombatEvent } from './combatEvents';
import { dives, isDown, type Dive } from './diveFight';
import type { Sown } from './match';
import { shelterIn } from './mounts';
import { outbreakScript, type OutbreakId } from './outbreaks';
import { firePower } from './snipe';
import type { Upgrades } from './workshop';

/** Una carga en el aire: cae en su casilla dentro de `ms`, haya lo que haya en ella para entonces. */
export interface Payload {
  readonly id: number;
  readonly cell: Cell;
  /** Lo que le falta para caer (`fallMs` de quien la solto, al soltarla). */
  readonly ms: number;
  readonly damage: number;
}

/** ¿Vuela siempre (`FLYERS.kinds`)? Dropper y las copias de Slammer. Nada la para, no se pone a cubierto, no da cobertura y no pisa el cesped. */
export function flies(kind: EnemyKind): boolean {
  return (FLYERS.kinds as readonly EnemyKind[]).includes(kind);
}

/**
 * ¿Esta volando ahora mismo? Lo que vuela siempre (`flies`) y Slammer (T-123) mientras no este en el suelo. Es la pregunta de quien quiere darle: la
 * antiaerea, el Tirachinas (T-126) y la traca, si; lo demas, no (`isOutOfReach`).
 */
export function isAloft(enemy: Pick<Enemy, 'kind'> & { readonly dive?: Dive | null }): boolean {
  return enemy.dive ? !isDown(enemy) : flies(enemy.kind);
}

/** ¿Sale en este brote algo que vuela? Entonces la ficha del Tirachinas dice lo que le hace (T-126); en los demas no se nombra. */
export function hasFlyers(outbreak: OutbreakId): boolean {
  return outbreakScript(outbreak).rounds.some(({ groups }) => groups.some(({ kind }) => flies(kind) || dives(kind)));
}

/** Las cargas con que sale una tropa de `kind`, o null si no suelta nada. */
export function fullLoad(kind: EnemyKind): number | null {
  const stats = ENEMIES[kind];
  return stats.attack === 'drop' ? stats.payloads : null;
}

/** Lo que necesita un paso de quien vuela: lo sembrado y las mejoras del Taller, y donde apunta lo que suelta. */
export interface FlyStep {
  readonly plants: ReadonlyArray<ReadonlyArray<Sown | null>>;
  readonly upgrades: Upgrades;
  readonly dropped: Payload[];
  readonly events: CombatEvent[];
  readonly newId: () => number;
}

/**
 * Un paso de Dropper: avanza `distance` casillas por encima de todo y, en el centro de cada casilla con algo que dispara
 * (`firePower`), suelta una carga. Como siempre va hacia la izquierda, pasa una sola vez por cada una. False si se va: solto la
 * ultima o llego al final del carril.
 */
export function stepFlyer(e: { -readonly [K in keyof Enemy]: Enemy[K] }, distance: number, { plants, upgrades, dropped, events, newId }: FlyStep): boolean {
  const stats = ENEMIES[e.kind];
  const from = e.x;
  e.attackMs = null;
  e.x = from - distance;
  const lane = plants[e.lane];
  if (stats.attack === 'drop') {
    for (let col = lane.length - 1; col >= 0 && e.load; col--) {
      const center = col + 0.5;
      if (from <= center || e.x > center || firePower(lane[col], upgrades) <= 0) continue;
      const payload: Payload = { id: newId(), cell: { lane: e.lane, col }, ms: stats.fallMs, damage: enemyDamage(e) };
      e.load--;
      dropped.push(payload);
      events.push({ type: 'payloadDropped', enemyId: e.id, payload });
    }
  }
  if (e.load && e.x >= 0) return true;
  events.push({ type: 'flewOff', enemyId: e.id, kind: e.kind, at: { x: e.x, y: e.lane + 0.5 } });
  return false;
}

/**
 * Las cargas que caen: cada una da a lo que haya en su casilla al llegar, sea lo que sea, o falla si no hay nada. Dos en la misma
 * casilla caen las dos. Una mina destruida asi no explota. Si lo de debajo lleva paraguas (T-119), la para el, con lo mismo que le habria
 * quitado a la planta. Devuelve las que siguen en el aire.
 */
export function fallPayloads(payloads: readonly Payload[], dtMs: number, plants: Array<Array<Sown | null>>, events: CombatEvent[]): Payload[] {
  const falling: Payload[] = [];
  for (const payload of payloads) {
    const ms = payload.ms - dtMs;
    if (ms > 0) {
      falling.push({ ...payload, ms });
      continue;
    }
    const { cell, damage } = payload;
    if (shelterIn(plants, cell, damage, events)) {
      events.push({ type: 'payloadLanded', payloadId: payload.id, cell, hit: false, sheltered: true });
      continue;
    }
    const hit = plants[cell.lane][cell.col] !== null;
    events.push({ type: 'payloadLanded', payloadId: payload.id, cell, hit });
    if (hit) damageSown(plants, cell, damage, events);
  }
  return falling;
}

/** ¿Son cargas en el aire bien formadas (T-117)? Para la partida guardada. */
export function isPayloadList(value: unknown): value is readonly Payload[] {
  return Array.isArray(value) && value.every(isPayload);
}

function isPayload(value: unknown): value is Payload {
  if (typeof value !== 'object' || value === null) return false;
  const { id, cell, ms, damage } = value as Record<string, unknown>;
  if (typeof cell !== 'object' || cell === null) return false;
  const { lane, col } = cell as Record<string, unknown>;
  return Number.isInteger(id) && Number.isInteger(lane) && Number.isInteger(col) && isOnBoard(cell as Cell) && isPositive(ms) && isPositive(damage);
}

const isPositive = (value: unknown): boolean => typeof value === 'number' && Number.isFinite(value) && value > 0;
