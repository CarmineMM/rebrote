/**
 * Lo que dejan el fuego y el hielo al dar a un enemigo (T-004, T-005): la quemadura y la ralentizacion de cada semilla
 * infundida y de cada mina, y como se suman al llegar (T-084: por partes, hasta la entera). Sacado de combat.ts en T-084,
 * que lo reexporta; `stepCombat` lo aplica igual que antes.
 */
import { FIRE, ICE } from '../config/balance';
import { levelBonus, type MineElement, type Shooter } from './plants';

/** Quemadura (T-004): dano por segundo mientras le quede tiempo. */
export interface Burn {
  readonly dps: number;
  /** En una bala, lo que dura al impactar; en un enemigo, lo que le queda. */
  readonly ms: number;
}

/** Ralentizacion (T-005): parte de la velocidad que pierde mientras le quede tiempo. */
export interface Slow {
  /** De 0 a 1: 0,7 es un 70 % mas lento. */
  readonly amount: number;
  /** En una bala o una mina, lo que dura al alcanzar; en un enemigo, lo que le queda. */
  readonly ms: number;
}

/** Lo que deja una bala infundida al impactar, ademas de su dano: la de fuego quema y la de hielo frena. */
export type BulletEffect = { readonly element: 'fire'; readonly burn: Burn } | { readonly element: 'ice'; readonly slow: Slow };

/**
 * Lo que deja cada bala al impactar segun el elemento de la planta, entero: al enemigo le llega por partes, una por
 * impacto (`refreshBurn`, `refreshSlow`, T-084). Cuenta cada impacto, no los canones (Carmine, 16 dic 2026): la quemadura
 * crece con el nivel de la planta y no con sus canones, y la de hielo frena siempre hasta `ICE.bulletSlow`. Una de 3
 * canones llega antes, con sus tres semillas, pero no mas lejos. `power`, lo que multiplica el dano el impulso de
 * recolocar (T-105): tambien quema mas; no frena mas.
 */
export function bulletEffect(shooter: Shooter, power = 1): BulletEffect | null {
  if (shooter.element === 'fire') {
    return { element: 'fire', burn: { dps: FIRE.burnDps * (1 + levelBonus(shooter.level).damage) * power, ms: FIRE.burnMs } };
  }
  if (shooter.element === 'ice') return { element: 'ice', slow: { amount: ICE.bulletSlow, ms: ICE.bulletSlowMs } };
  return null;
}

/** Lo que hace la explosion de la mina de cada elemento a cada enemigo alcanzado: la de fuego dana y la de hielo frena. */
export function mineBlast(element: MineElement): { readonly damage: number; readonly slow: Slow | null } {
  return element === 'fire'
    ? { damage: FIRE.blastDamage, slow: null }
    : { damage: ICE.blastDamage, slow: { amount: ICE.blastSlow, ms: ICE.blastSlowMs } };
}

/**
 * Lo que queda tras sumar a `current` un impacto que trae `incoming` en `stacks` partes (T-084): sube una parte, sin
 * pasar de lo que trae, y con la ultima llega justo (sin los decimales de sumar tercios). Nunca baja: si ya habia mas, se queda.
 */
function stacked(current: number, incoming: number, stacks: number): number {
  if (current >= incoming) return current;
  const next = current + incoming / stacks;
  return next >= incoming * (1 - 1e-9) ? incoming : next;
}

/**
 * Quemadura que queda tras un impacto que quema con `incoming` (T-084, Carmine, 16 dic 2026): cada semilla suma un
 * tercio (`FIRE.burnStacks`) de la suya, hasta la entera; una mas fuerte sigue como estaba. La duracion vuelve a empezar.
 */
export function refreshBurn(current: Burn | null, incoming: Burn): Burn {
  return { dps: stacked(current?.dps ?? 0, incoming.dps, FIRE.burnStacks), ms: incoming.ms };
}

/**
 * Ralentizacion que queda tras recibir `incoming`, que llega en `stacks` partes: una semilla suma un tercio
 * (`ICE.bulletSlowStacks`, T-084) hasta lo que frena su planta; una mina, de golpe (1). Si ya frenaba mas, sigue como
 * estaba: una semilla no acorta lo que frena una mina, ni la alarga sin fin disparando sin parar. Si no, sube y la
 * duracion vuelve a empezar.
 */
export function refreshSlow(current: Slow | null, incoming: Slow, stacks = 1): Slow {
  if (current && current.amount > incoming.amount) return current;
  return { amount: stacked(current?.amount ?? 0, incoming.amount, stacks), ms: incoming.ms };
}
