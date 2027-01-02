/**
 * Las explosiones del suelo: la de una mina (`explode`) y la de la granada (`blastGrenade`), a quien alcanzan y lo que descubren a Brain.
 *
 * T-123, antes en `combat.ts`, que las vuelve a exportar: a ninguna le importa el carril, solo la distancia al centro de su casilla.
 */
import { BRAIN, CLONE, ICE, MINE } from '../config/balance';
import type { Cell } from './board';
import { leavesClone, type Enemy, type Grenade } from './combat';
import type { CombatEvent } from './combatEvents';
import { applyEffect, type StatusEffect } from './immunity';
import { mineBlast } from './infusion';
import type { Mine } from './match';
import type { MineElement } from './plants';
import { isOutOfReach } from './reach';

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

/**
 * ¿Le alcanza la explosion de la granada (T-021)? Si esta vivo, en el suelo (a Creeper en el aire no, como a las minas, ni a
 * Morris bajo tierra) y a su alcance (`radius`, el de su nivel) o menos del centro de su casilla, en cualquier carril.
 */
export function grenadeReaches(grenade: Pick<Grenade, 'cell' | 'radius'>, enemy: Enemy): boolean {
  return enemy.hp > 0 && !isOutOfReach(enemy) && distanceToCell(enemy, grenade.cell) <= grenade.radius;
}

/**
 * Lo que una explosion descubre a Brain (T-039, BR-04): una mina de fuego o la granada (`null`), `BRAIN.revealMinMs`; la de
 * hielo, lo que lo frena (`ICE.blastSlowMs`), y nunca menos.
 */
export function blastRevealMs(element: MineElement | null): number {
  return element === 'ice' ? Math.max(BRAIN.revealMinMs, ICE.blastSlowMs) : BRAIN.revealMinMs;
}

/** Apunta que la explosion alcanzo a `e` y lo que lo descubre (`blastRevealMs`), quedandose con lo mas largo del paso. */
function markBlasted(blasted: Map<number, number>, e: Enemy, ms: number): void {
  blasted.set(e.id, Math.max(blasted.get(e.id) ?? 0, ms));
}

/**
 * La granada (T-021) explota: alcanza a todos los enemigos vivos de su radio (`grenadeReaches`), en cualquier carril y
 * tambien a los jefes (O-06), con el dano de su nivel (en el 1, el de la mina de fuego). Las plantas no reciben nada. De los copiones que tumba,
 * solo los primeros `CLONE.maxPerBlast` dejan copia, como con una mina. A Brain oculto lo descubre (T-039).
 */
export function blastGrenade(
  grenade: Grenade,
  enemies: Array<Mutable<Enemy>>,
  events: CombatEvent[],
  fall: (e: Enemy, mayClone: boolean) => void,
  blasted: Map<number, number>,
): void {
  const hit = enemies.filter((e) => grenadeReaches(grenade, e));
  events.push({ type: 'grenadeExploded', grenadeId: grenade.id, cell: grenade.cell, enemyIds: hit.map((e) => e.id) });
  let clones = 0;
  for (const e of hit) {
    markBlasted(blasted, e, blastRevealMs(null));
    e.hp -= grenade.damage;
    if (e.hp > 0) continue;
    const mayClone = leavesClone(e) && clones < CLONE.maxPerBlast;
    if (mayClone) clones++;
    fall(e, mayClone);
  }
}

/** Distancia del centro del enemigo al centro de la casilla, en casillas. Cuenta tambien en otros carriles. */
export function distanceToCell(enemy: Enemy, cell: Cell): number {
  return Math.hypot(enemy.x - (cell.col + 0.5), enemy.lane - cell.lane);
}

/**
 * La mina explota: alcanza a todos los enemigos vivos de su radio, en cualquier carril, con lo que hace la de su
 * elemento (`mineBlast`): la de fuego dana y la de hielo frena. De los copiones que tumba, solo los primeros
 * `CLONE.maxPerBlast` dejan copia (T-025): una mina no llena el carril de copias. A Brain oculto lo descubre (T-039).
 */
export function explode(
  mine: Mine,
  cell: Cell,
  enemies: Array<Mutable<Enemy>>,
  events: CombatEvent[],
  fall: (e: Enemy, mayClone: boolean) => void,
  blasted: Map<number, number>,
  immuneTo: readonly StatusEffect[],
): void {
  const hit = enemies.filter((e) => e.hp > 0 && !isOutOfReach(e) && distanceToCell(e, cell) <= MINE.blastRadius);
  const { damage, slow } = mineBlast(mine.element);
  events.push({ type: 'mineExploded', cell, element: mine.element, enemyIds: hit.map((e) => e.id) });
  let clones = 0;
  for (const e of hit) {
    markBlasted(blasted, e, blastRevealMs(mine.element));
    e.hp -= damage;
    if (slow) applyEffect(e, { element: 'ice', slow }, 1, immuneTo, events);
    if (e.hp > 0) continue;
    const mayClone = leavesClone(e) && clones < CLONE.maxPerBlast;
    if (mayClone) clones++;
    fall(e, mayClone);
  }
}
