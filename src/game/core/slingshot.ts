/**
 * El Tirachinas (T-111, ADR-0033): la horquilla de Ada con la liana de Patty, el artilugio que se infunde y al que le toca el nivel base.
 * Que es (`Slingshot`, `createSlingshot`), como lanza con sus mejoras (`slingshotStats`), su vida, lo gastado en el y como se infunde
 * (`infusedSlingshot`). A quien apunta, la vaina en vuelo y lo que hace al reventar estan en `pods.ts`.
 *
 * No sube de nivel en la partida ni se fusiona: nace en el nivel base y ahi se queda. Sus mejoras son la horquilla (dano) y la liana
 * (recarga), `fork` y `vine` en `workshop.ts`.
 */
import { SHIELD, SLINGSHOT } from '../config/balance';
import type { Boost } from './boost';
import { bulletEffect, type BulletEffect } from './infusion';
import type { Mount } from './mounts';
import { awake } from './nap';
import { damageMultiplier, type ElementType } from './plants';
import { upgradeStep, upgradeValue, type Upgrades } from './workshop';

/** El Tirachinas montado. Lanza cada `slingshotStats().fireIntervalMs` si tiene a quien (`podTarget`, en `pods.ts`). */
export interface Slingshot {
  readonly kind: 'slingshot';
  /** El nivel base de la partida al montarlo: de el salen su dano y su quemadura. No cambia. */
  readonly level: number;
  /** Lo que se le infundio, una vez. Null, nada. */
  readonly element: ElementType | null;
  readonly hp: number;
  /** Milisegundos hasta que puede volver a lanzar; 0 si esta listo. */
  readonly reloadMs: number;
  /** El impulso de recolocar con nivel (T-105), mientras dura. */
  readonly boost?: Boost;
  /** Dormido por Blaster (T-110, `nap.ts`): lo que le queda. */
  readonly napMs?: number;
  /** La vida de mas que le da lo investigado (T-128, `sownHp.ts`), las dos: la de las plantas y la de los artilugios. Sin nada investigado, no esta. */
  readonly extraHp?: number;
  /** El paraguas que lo cubre (T-119, `mounts.ts`). */
  readonly mount?: Mount;
}

/** Tirachinas recien montado, en el nivel base `level`: vida llena y listo para lanzar en cuanto tenga a quien. */
export function createSlingshot(level = 1, extraHp = 0): Slingshot {
  return { kind: 'slingshot', level, element: null, hp: SLINGSHOT.hp + extraHp, reloadMs: 0, ...(extraHp > 0 && { extraHp }) };
}

/** Vida entera: la misma en todos los niveles; con el escudo, el doble, como una disparadora (TI-02). Mas lo investigado (T-128). */
export function slingshotMaxHp({ element, extraHp = 0 }: Pick<Slingshot, 'element' | 'extraHp'>): number {
  return SLINGSHOT.hp * (element === 'shield' ? SHIELD.hpMultiplier : 1) + extraHp;
}

/** Como lanza un Tirachinas: su recarga y el dano de la vaina a su blanco. Los demas de la zona, `SLINGSHOT.splashShare` de el. */
export interface SlingshotStats {
  readonly fireIntervalMs: number;
  readonly damage: number;
}

/** El de nivel base `level` con las mejoras `upgrades` de la partida. El dano crece con el nivel igual que el de la disparadora. */
export function slingshotStats(level: number, upgrades: Upgrades): SlingshotStats {
  return {
    fireIntervalMs: upgradeValue('vine', upgradeStep(upgrades, 'vine')),
    damage: upgradeValue('fork', upgradeStep(upgrades, 'fork')) * damageMultiplier({ element: null, cannons: 1, level }),
  };
}

/** Lo que deja cada semilla de su vaina, como la de una disparadora de su nivel y elemento. `power`, el dano de mas de su impulso. */
export function podEffect({ element, level }: Pick<Slingshot, 'element' | 'level'>, power = 1): BulletEffect | null {
  return bulletEffect({ element, cannons: 1, level }, power);
}

/** Moneda gastada en el: montarlo y, si lo esta, infundirlo. Un elemento sembrado y arrastrado costo lo suyo y se pago el resto. */
export function slingshotSpent({ element }: Pick<Slingshot, 'element'>): number {
  return SLINGSHOT.cost + (element ? SLINGSHOT.infuseCost : 0);
}

/**
 * El Tirachinas infundido con `element`: conserva su nivel, su recarga y la proporcion de vida que tenia. Si dormia (T-110), se despierta.
 * `heal`, lo que cura la pasiva de infundir (T-105), en fraccion de su vida entera nueva.
 */
export function infusedSlingshot(sling: Slingshot, element: ElementType, heal = 0): Slingshot {
  const infused = { ...awake(sling), element };
  const maxHp = slingshotMaxHp(infused);
  return { ...infused, hp: Math.min(maxHp, (sling.hp * maxHp) / slingshotMaxHp(sling) + maxHp * heal) };
}
