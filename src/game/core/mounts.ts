/**
 * Las monturas (T-119, ADR-0035): lo que Ada pone encima de una pieza sin gastar casilla ni elemento. La primera, el paraguas (`umbrella`).
 *
 * Cubre lo que dispara y para lo que cae de arriba (`shelter`): las cargas de Dropper, la gota de Chernobyl y a los jefes que caen encima. Nada
 * mas: ni mordiscos ni lo que llega de frente (PG-07). Va apuntada en su pieza (`Mount`), asi que la acompana al recolocarla, infundirla o
 * subirla de nivel, y se pierde con ella. El golpe que la rompe tambien lo para entero. Su nivel es el del Taller de Ada (`umbrellaLevels.ts`)
 * y viene en las mejoras de la partida, como el de la antiaerea. Es de Ada: suma la vida de "Artilugios mas resistentes" (T-128).
 */
import { UMBRELLA } from '../config/balance';
import type { Cell } from './board';
import type { CombatEvent } from './combatEvents';
import { compoundGrowth } from './levels';
import type { MatchState, Sown } from './match';
import { RESEARCH_IDS, researchHp } from './research';
import { upgradeStep, type Upgrades } from './workshop';

/** Las monturas que hay. Cada una es una carta de la bandeja. */
export type MountKind = 'umbrella';

/** Una montura puesta. Una por pieza. */
export interface Mount {
  readonly kind: MountKind;
  readonly hp: number;
}

/** Lo que puede llevar una montura. */
export interface Mounted {
  readonly mount?: Mount;
}

export function isMountKind(value: unknown): value is MountKind {
  return value === 'umbrella';
}

/** Lo que lleva encima lo sembrado, o null. */
export function mountOf(sown: Sown | null | undefined): Mount | null {
  return (sown as Mounted | null | undefined)?.mount ?? null;
}

/** Nivel del paraguas en la partida, del 1 al `UMBRELLA.maxLevel`. */
export function umbrellaLevel(upgrades: Upgrades): number {
  return upgradeStep(upgrades, 'umbrella') + 1;
}

/** Vida de un paraguas de nivel `level`, sin lo investigado. */
export function umbrellaHp(level: number): number {
  return Math.round(UMBRELLA.hp * compoundGrowth(level, UMBRELLA.hpPerLevel, UMBRELLA.hpPerMilestone));
}

/** Lo que decide como nace una montura en la partida: su nivel del Taller y lo investigado. Ninguno cambia en ella. */
export type MountKit = Pick<MatchState, 'upgrades' | 'research'>;

/** Vida entera de la montura en la partida: la de su nivel y, tal cual, la de mas de los artilugios (T-128). */
export function mountMaxHp({ upgrades, research }: MountKit): number {
  return umbrellaHp(umbrellaLevel(upgrades)) + researchHp(research, 'gadgetHp');
}

/** Lo que se cuenta de la montura de `sown`: su nivel, lo que le queda y lo que tenia entera. Null si no lleva. */
export function mountStatus(state: MountKit, sown: Sown | null | undefined): { level: number; hp: number; maxHp: number } | null {
  const mount = mountOf(sown);
  return mount && { level: umbrellaLevel(state.upgrades), hp: Math.ceil(mount.hp), maxHp: mountMaxHp(state) };
}

/** `piece` con un paraguas nuevo encima. Si llevaba uno, lo cambia (PG-06). */
export function withUmbrella<T extends Mounted>(piece: T, kit: MountKit): T {
  return { ...piece, mount: { kind: 'umbrella', hp: mountMaxHp(kit) } };
}

/** Las varillas que le quedan sanas con `hp` de `maxHp`: todas entero, y al menos una mientras aguanta. */
export function ribsLeft(hp: number, maxHp: number): number {
  return Math.max(0, Math.min(UMBRELLA.ribs, Math.ceil((hp / maxHp) * UMBRELLA.ribs - 1e-9)));
}

/** La montura que queda al fusionar dos: la que mas vida tiene. */
export function bestMount(a: Mounted, b: Mounted): Mount | undefined {
  if (!a.mount || !b.mount) return a.mount ?? b.mount;
  return a.mount.hp > b.mount.hp ? a.mount : b.mount;
}

/** Lo que le paso a la montura de `cell` al parar algo: la vida que le queda, 0 si se rompio. */
export interface MountHit {
  readonly cell: Cell;
  readonly hp: number;
}

/**
 * Algo de fuerza `damage` cae sobre `cell`. Si lo de debajo lleva una montura, lo para ella: pierde esa vida en `plants` o se rompe, y lo de
 * debajo no recibe nada. Null si no hay nada que lo pare.
 */
export function shelter(plants: Array<Array<Sown | null>>, cell: Cell, damage: number): MountHit | null {
  const sown = plants[cell.lane][cell.col];
  const mount = mountOf(sown);
  if (!sown || !mount) return null;
  const hp = Math.max(0, mount.hp - damage);
  const { mount: _worn, ...bare } = sown as Sown & Mounted;
  plants[cell.lane][cell.col] = (hp > 0 ? { ...bare, mount: { ...mount, hp } } : bare) as Sown;
  return { cell, hp };
}

/**
 * A donde va a parar un jefe que ocupa casilla (Michelangelo, Melissa) tras rebotar en la montura de `hit` (PG-04): a la casilla de la que
 * salio, `from`. Si aparece de la nada (null) o se la ocuparon mientras volaba, a la mas cercana de esa columna sin montura, mejor una libre. Con
 * la columna entera cubierta, a la de al lado, antes hacia la derecha: nunca aplasta lo que su montura acaba de salvar.
 */
export function bounceCell(plants: ReadonlyArray<ReadonlyArray<Sown | null>>, from: Cell | null, hit: Cell): Cell {
  if (from && plants[from.lane][from.col] === null) return from;
  const base = from ?? hit;
  const away = ({ lane, col }: Cell): number =>
    Math.abs(lane - base.lane) + (plants[lane][col] ? plants.length : 0) + Math.abs(col - base.col) * 100 + (col < base.col ? 50 : 0);
  const open = plants.flatMap((row, lane) => row.map((_, col): Cell => ({ lane, col }))).filter((cell) => !mountOf(plants[cell.lane][cell.col]));
  return open.sort((a, b) => away(a) - away(b))[0] ?? base;
}

/** Lo mismo que `shelter`, en un paso del combate: lo cuenta con su `mountHit`. True si lo paro. */
export function shelterIn(plants: Array<Array<Sown | null>>, cell: Cell, damage: number, events: CombatEvent[]): boolean {
  const hit = shelter(plants, cell, damage);
  if (hit) events.push({ type: 'mountHit', ...hit });
  return hit !== null;
}

/** ¿Es una montura de la partida guardada? Con vida, sin pasar de la mas alta que puede tener. */
export function isMount(value: unknown): value is Mount {
  if (typeof value !== 'object' || value === null) return false;
  const { kind, hp } = value as Record<string, unknown>;
  return isMountKind(kind) && typeof hp === 'number' && hp > 0 && hp <= umbrellaHp(UMBRELLA.maxLevel) + researchHp(RESEARCH_IDS, 'gadgetHp');
}
