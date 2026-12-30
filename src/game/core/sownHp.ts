/**
 * La vida entera de lo sembrado y lo montado (`sownMaxHp`), con lo que suben las investigaciones de vida (T-128).
 *
 * Cada pieza nace con lo suyo apuntado (`extraHp`), que no cambia en la partida, como lo investigado (`MatchState.research`). Es vida de mas,
 * tal cual: ni el elemento ni el nivel la multiplican. Una disparadora fusionada lleva la de cada una de sus partes, una por canon: asi
 * fusionar nunca quita vida. El muro de hielo es un invento, no una planta: no la lleva.
 */
import { MINE, SHIELD } from '../config/balance';
import { antiairMaxHp } from './antiair';
import { gadgetMaxHp } from './gadgets';
import type { Mine, Plant, Sown, Wall } from './match';
import { plantMaxHp } from './plants';
import { researchHp, type ResearchId } from './research';

/** Lo que nace con vida de mas: todo lo que se siembra o se monta. */
export type ToughKind = 'shooter' | 'mine' | 'wall' | 'antiair' | 'crossbow' | 'slingshot';

/** La vida de mas con la que nace una pieza: las plantas, la suya; los artilugios, la suya; y el Tirachinas, que es de las dos, ambas. */
export function extraHpOf(research: readonly ResearchId[], kind: ToughKind): number {
  if (kind === 'crossbow') return researchHp(research, 'gadgetHp');
  const plants = researchHp(research, 'plantHp');
  return kind === 'slingshot' ? plants + researchHp(research, 'gadgetHp') : plants;
}

/** Vida entera de una disparadora: la de sus canones, su elemento y su nivel, mas lo investigado por cada canon. */
export function plantFullHp(plant: Pick<Plant, 'shooter' | 'extraHp'>): number {
  return plantMaxHp(plant.shooter) + (plant.extraHp ?? 0) * plant.shooter.cannons;
}

/** Vida entera de un muro. */
export function wallFullHp(wall: Pick<Wall, 'extraHp'>): number {
  return SHIELD.wallHp + (wall.extraHp ?? 0);
}

/** Vida entera de una mina. */
export function mineFullHp(mine: Pick<Mine, 'extraHp'>): number {
  return MINE.hp + (mine.extraHp ?? 0);
}

/** Vida entera de lo que ocupa una casilla: una disparadora, una mina, un muro, un bloque de hielo (T-021), un artilugio (T-064) o la antiaerea (T-118). */
export function sownMaxHp(sown: Sown): number {
  switch (sown.kind) {
    case 'shooter':
      return plantFullHp(sown);
    case 'mine':
      return mineFullHp(sown);
    case 'wall':
      return wallFullHp(sown);
    case 'ice':
      return sown.maxHp;
    case 'antiair':
      return antiairMaxHp(sown);
    case 'crossbow':
    case 'slingshot':
      return gadgetMaxHp(sown);
  }
}
