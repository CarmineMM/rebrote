/**
 * La sobrecarga (T-042): lo que llena su barra, cuando se enciende y se apaga y lo que acelera. Sacada de combat.ts en T-094 para
 * dejarle sitio a Nimda; `stepCombat` la llama igual que antes, y quien la usaba la sigue importando de `combat.ts`.
 */
import { OVERLOAD } from '../config/balance';
import { isBoss, onLawn, type Enemy, type EnemyKind } from './combat';
import { flies } from './flyers';
import type { MatchState } from './match';
import { overloadFullAt } from './outbreaks';

/**
 * Lo que llena la barra de sobrecarga (T-042, MR-05): los enemigos vivos que pisan el cesped, tambien las copias y los ocultos.
 * El jefe no cuenta, ni las que vuelan (T-117), que no lo pisan. Los que esperan fuera por el tope (`CROWD`) tampoco: aun no estan.
 */
export function overloadCount(enemies: readonly Enemy[]): number {
  return enemies.filter((e) => e.hp > 0 && !isBoss(e.kind) && !flies(e.kind) && onLawn(e)).length;
}

/** Lo llena que esta la barra de sobrecarga (T-042), de 0 a 1: llena con el umbral de su brote (`overloadFullAt`). Siempre 0 en un brote sin ella. */
export function overloadFill(state: Pick<MatchState, 'outbreak' | 'enemies'>): number {
  return Math.min(1, overloadCount(state.enemies) / overloadFullAt(state.outbreak));
}

/**
 * ¿Esta encendida la sobrecarga tras un paso con la barra en `fill`? Se enciende al llenarse y, encendida, se apaga al bajar
 * de `OVERLOAD.offBelow` (MR-04: con ese margen no parpadea).
 */
export function nextOverload(active: boolean, fill: number): boolean {
  return active ? fill >= OVERLOAD.offBelow : fill >= 1;
}

/**
 * Lo que la sobrecarga (T-042) multiplica lo que avanza un enemigo de `kind`: `OVERLOAD.haste` si esta encendida (MR-03), salvo
 * al jefe (MR-05); si no, 1. Se suma a su acelerado (`Enemy.haste`) multiplicando, y el hielo lo frena sobre eso.
 */
export function overloadHaste(overload: boolean, kind: EnemyKind): number {
  return overload && !isBoss(kind) ? OVERLOAD.haste : 1;
}
