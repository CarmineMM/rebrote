/**
 * Los artilugios (T-064, ADR-0030): lo que Ada fabrica sin un solo chip y se monta en una casilla, como se siembra una planta.
 * Tienen vida, los enemigos los atacan, se desmontan como se arranca una planta y se recolocan con el invento; no se fusionan ni
 * suben de nivel. El primero es la ballesta (`Crossbow`), que no se infunde: dispara virotes (`Bolt`) que
 * atraviesan la fila de su carril, con todo su dano al primero y un tercio a los tres siguientes (`boltPierces`). Su dano y
 * su recarga dependen de las mejoras del Taller de Ada que lleva la partida (T-073, `crossbowStats` en `workshop.ts`). El segundo es el
 * Tirachinas (T-111), a medias con Patty, que si se infunde: lo suyo esta en `slingshot.ts` y `pods.ts`.
 */
import { BOARD, CROSSBOW } from '../config/balance';
import type { Cell } from './board';
import type { Boost } from './boost';
import type { Antiair } from './antiair';
import type { Plant } from './match';
import type { Mount } from './mounts';
import { slingshotMaxHp, type Slingshot } from './slingshot';
import { WORKSHOP_UPGRADE_IDS, setUpExtra, upgradeStep, upgradeValue, type Upgrades } from './workshop';

/** Los artilugios que hay. Cada uno es una carta de la bandeja y lo que ocupa su casilla. */
export type GadgetKind = 'crossbow' | 'slingshot';

/** Todos los artilugios, en el orden de la bandeja (van detras de las plantas, BA-06). Sin uno, no compila. */
const GADGET_SET: Record<GadgetKind, true> = { crossbow: true, slingshot: true };

export const GADGET_KINDS = Object.keys(GADGET_SET) as readonly GadgetKind[];

export function isGadgetKind(value: unknown): value is GadgetKind {
  return typeof value === 'string' && Object.hasOwn(GADGET_SET, value);
}

/**
 * La ballesta montada (T-064): dispara por su carril cuando tiene a quien, como una disparadora (`hasTarget`), cada
 * `CROSSBOW.fireIntervalMs` o lo que diga la cuerda del Taller (T-073). Su vida entera es `CROSSBOW.hp` y lo investigado. No lleva la cuenta de lo gastado,
 * como el muro: en una partida todas cuestan lo mismo (`crossbowCost`).
 */
export interface Crossbow {
  readonly kind: 'crossbow';
  readonly hp: number;
  /** Milisegundos hasta que puede volver a disparar; 0 si esta lista. */
  readonly reloadMs: number;
  /** El impulso de recolocar con nivel (T-105), mientras dura. */
  readonly boost?: Boost;
  /** Dormida por Blaster (T-110, `nap.ts`): lo que le queda. */
  readonly napMs?: number;
  /** La vida de mas que le da lo investigado (T-128, `sownHp.ts`). Sin nada investigado, no esta. */
  readonly extraHp?: number;
  /** El paraguas que la cubre (T-119, `mounts.ts`). */
  readonly mount?: Mount;
}

/** Un artilugio montado: la ballesta o el Tirachinas. */
export type Gadget = Crossbow | Slingshot;

/** Lo que dispara: una disparadora, un artilugio o la antiaerea (T-118). Todo lo que hay hoy en esta lista se puede dormir, impulsar y recolocar. */
export type FiringPiece = Plant | SidePiece;

/** Lo que dispara sin ser una disparadora: ni se fusiona ni sube de nivel en la partida. */
export type SidePiece = Gadget | Antiair;

export type SideKind = SidePiece['kind'];

/** ¿Es un artilugio lo que ocupa la casilla? */
export function isGadget(sown: { readonly kind: string } | null | undefined): sown is Gadget {
  return isGadgetKind(sown?.kind);
}

/** ¿Es de lo que dispara sin ser una disparadora? Vale para lo sembrado y para su carta (`SideKind`). */
export function isSideKind(kind: unknown): kind is SideKind {
  return kind === 'antiair' || isGadgetKind(kind);
}

export function isSidePiece(sown: { readonly kind: string } | null | undefined): sown is SidePiece {
  return isSideKind(sown?.kind);
}

/**
 * ¿Es una pieza que dispara? La disparadora, los artilugios (BA-07) y la antiaerea (T-118): el invento de recolocar las mueve, A toda marcha les
 * vale y Blaster las duerme.
 */
export function isFiringPiece(sown: { readonly kind: string } | null | undefined): sown is FiringPiece {
  return sown?.kind === 'shooter' || isSidePiece(sown);
}

/** Ballesta recien montada: vida llena y lista para disparar en cuanto tenga a quien. */
export function createCrossbow(extraHp = 0): Crossbow {
  return { kind: 'crossbow', hp: CROSSBOW.hp + extraHp, reloadMs: 0, ...(extraHp > 0 && { extraHp }) };
}

/** Como dispara una ballesta con unas mejoras del Taller (T-073): su recarga y el dano del virote al primero (EN-04). */
export interface CrossbowStats {
  readonly fireIntervalMs: number;
  readonly damage: number;
}

/** La ballesta de una partida con las mejoras `upgrades`: la cuerda da la recarga y el virote el dano. Sin ellas, `CROSSBOW`. */
export function crossbowStats(upgrades: Upgrades): CrossbowStats {
  return { fireIntervalMs: upgradeValue('cord', upgradeStep(upgrades, 'cord')), damage: upgradeValue('bolt', upgradeStep(upgrades, 'bolt')) };
}

/** Lo que cuesta montar una ballesta con las mejoras `upgrades`: con el virote o la cuerda al maximo, mas (0.37.8, `setUpExtra`). */
export function crossbowCost(upgrades: Upgrades): number {
  return WORKSHOP_UPGRADE_IDS.reduce<number>((cost, id) => cost + setUpExtra(id, upgradeStep(upgrades, id)), CROSSBOW.cost);
}

/** Vida entera del artilugio, con lo investigado (T-128). */
export function gadgetMaxHp(gadget: Gadget): number {
  return gadget.kind === 'slingshot' ? slingshotMaxHp(gadget) : CROSSBOW.hp + (gadget.extraHp ?? 0);
}

/**
 * Virote de la ballesta en vuelo. Sale del centro de su casilla y vuela hacia la derecha por su carril, atravesando a los
 * enemigos que encuentra hasta que atraviesa a `1 + CROSSBOW.pierce` o sale del tablero (`boltPierces`, `movedBolt`).
 */
export interface Bolt {
  readonly id: number;
  readonly lane: number;
  /** Punta del virote, en casillas. Avanza hacia la derecha. */
  readonly x: number;
  /** Enemigos que ya atraveso, en el orden en que los toco: el primero se llevo el dano entero (BA-01). */
  readonly hits: readonly number[];
  /** Por cuanto se multiplica su dano si lo disparo una ballesta impulsada (T-105). Sin decir, 1. */
  readonly power?: number;
}

/** El virote que dispara la ballesta de `cell`: nace en el centro de su casilla, sin haber tocado a nadie. `power`, el dano de su impulso (T-105). */
export function createBolt(id: number, cell: Cell, power = 1): Bolt {
  return { id, lane: cell.lane, x: cell.col + 0.5, hits: [], ...(power === 1 ? {} : { power }) };
}

/**
 * Lo que quita el virote al enemigo numero `order` que atraviesa (desde 0): el dano entero (`damage`, el de la partida con
 * sus mejoras, T-073) al primero y su parte a los demas.
 */
export function boltDamage(order: number, damage: number = CROSSBOW.damage): number {
  return order === 0 ? damage : damage * CROSSBOW.pierceShare;
}

/** A cuantos atraviesa un virote como mucho: el primero y los `CROSSBOW.pierce` siguientes (BA-01). */
export function boltCapacity(): number {
  return 1 + CROSSBOW.pierce;
}

/** Donde llega la punta del virote tras volar `dtMs`. */
export function boltReach(bolt: Bolt, dtMs: number): number {
  return bolt.x + (CROSSBOW.boltSpeed * dtMs) / 1000;
}

/** Un enemigo al que el virote puede dar: su id, su hocico y su centro, en casillas. */
export interface BoltTarget {
  readonly id: number;
  readonly front: number;
  readonly x: number;
}

/** Un enemigo que atraviesa el virote en un paso, con lo que le quita y su numero en la fila (desde 0). */
export interface BoltPierce {
  readonly id: number;
  readonly damage: number;
  readonly order: number;
}

/**
 * A quien atraviesa el virote al llevar su punta hasta `to`, con `damage` de dano entero (T-073), en el orden en que los
 * toca (por su hocico; empatados, en el orden de `targets`): los que aun no atraveso, con el centro por delante de su punta y el hocico ya a su alcance, hasta
 * completar `boltCapacity`. Cada enemigo recibe un golpe por virote, aunque haya dos en el mismo punto. `targets` son los
 * enemigos vivos de su carril a los que se puede dar: ni en el aire ni bajo tierra, que los pasa; a los ocultos si, porque
 * el virote ya vuela (LK-04). Asi una copia que nace mas adelante en su camino tambien cuenta para la fila.
 */
export function boltPierces(bolt: Bolt, targets: readonly BoltTarget[], to: number, damage: number = CROSSBOW.damage): BoltPierce[] {
  const left = boltCapacity() - bolt.hits.length;
  if (left <= 0) return [];
  return targets
    .filter((t) => !bolt.hits.includes(t.id) && t.x >= bolt.x && t.front <= to)
    .sort((a, b) => a.front - b.front)
    .slice(0, left)
    .map((t, i) => {
      const order = bolt.hits.length + i;
      return { id: t.id, damage: boltDamage(order, damage), order };
    });
}

/**
 * El virote tras un paso en el que atraveso a `pierced`: con la punta en `to` y ellos apuntados. Null si ya atraveso a todos
 * los que podia (desaparece) o salio del tablero por la derecha.
 */
export function movedBolt(bolt: Bolt, pierced: readonly BoltPierce[], to: number): Bolt | null {
  const hits = [...bolt.hits, ...pierced.map((p) => p.id)];
  if (hits.length >= boltCapacity() || to > BOARD.columns) return null;
  return { ...bolt, x: to, hits };
}
