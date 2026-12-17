/**
 * Ficha de informacion de lo senalado con doble clic (T-010; T-059, antes en `BoardScene.ts`): sus datos y su foto.
 *
 * `infoOf` saca los datos de las reglas (`view/entityInfo.ts`) y lo que tiene que salir en la foto (`PortraitSubject`);
 * `frontmost` (T-064) elige lo de mas delante bajo el punto. Puro, sin Phaser: la escena compone la foto con sus texturas
 * y lo manda a React.
 */
import { SHIELD } from '../../config/balance';
import { isEnraged } from '../../core/combat';
import { coveredIds } from '../../core/cover';
import { crossbowAt, iceAt, mineAt, plantAt, wallAt, type MatchState } from '../../core/match';
import { infuseFeature, isUnlocked, levelCap } from '../../core/rounds';
import { caltropsAt } from '../../core/devices';
import { caltropsInfo, crossbowInfo, enemyInfo, iceInfo, mineInfo, shooterInfo, wallInfo, type EntityInfoData } from '../../view/entityInfo';
import { hasUpgrades } from '../../core/workshop';
import { crossbowLook } from '../../view/crossbowArt';
import type { PortraitSubject } from '../../view/portrait';
import { iceWear } from '../../view/powerArt';
import { wallWear } from '../../view/wallArt';
import type { InfoTarget } from './state';

/** Algo con ficha bajo un punto de la pantalla y la altura a la que pisa (en pantalla). */
export interface Touched {
  readonly target: InfoTarget;
  readonly footY: number;
}

/** De lo que hay bajo el punto, lo de mas delante (lo que pisa mas abajo tapa a lo de detras); con empate, el primero. */
export function frontmost(hits: readonly Touched[]): InfoTarget | null {
  let best: Touched | null = null;
  for (const hit of hits) if (!best || hit.footY > best.footY) best = hit;
  return best?.target ?? null;
}

/** La ficha de `target` con el estado de ahora, o null si ya no esta (un enemigo que cayo, una mina que exploto). */
export function infoOf(match: MatchState, target: InfoTarget): { data: EntityInfoData; subject: PortraitSubject } | null {
  let data: EntityInfoData;
  let subject: PortraitSubject;
  if (target.kind === 'enemy') {
    const enemy = match.enemies.find((e) => e.id === target.id);
    if (!enemy) return null;
    data = enemyInfo(enemy, match.overload, coveredIds(match.enemies).has(enemy.id));
    subject = { kind: 'enemy', enemy: enemy.kind, level: enemy.level, enraged: isEnraged(enemy), hasted: enemy.haste > 1, clone: enemy.clone, variant: enemy.variant, awake: enemy.statue?.awake };
  } else if (target.kind === 'plant') {
    const plant = plantAt(match, target.cell);
    if (!plant) return null;
    data = shooterInfo(plant, target.cell, isUnlocked(match, 'levelUp') ? levelCap(match) : null, match.baseLevel);
    const { cannons, element, level } = plant.shooter;
    subject = { kind: 'shooter', cannons, element, level, baseLevel: match.baseLevel };
  } else if (target.kind === 'wall') {
    const wall = wallAt(match, target.cell);
    if (!wall) return null;
    data = wallInfo(wall, target.cell, isUnlocked(match, infuseFeature('shield')));
    subject = { kind: 'wall', wear: wallWear(wall.hp / SHIELD.wallHp) };
  } else if (target.kind === 'crossbow') {
    const crossbow = crossbowAt(match, target.cell);
    if (!crossbow) return null;
    data = crossbowInfo(crossbow, target.cell, match.upgrades);
    subject = hasUpgrades(match.upgrades) ? { kind: 'crossbow', look: crossbowLook(match.upgrades) } : { kind: 'crossbow' };
  } else if (target.kind === 'caltrops') {
    const patch = caltropsAt(match, target.cell);
    if (!patch) return null;
    data = caltropsInfo(patch, target.cell);
    subject = { kind: 'caltrops' };
  } else if (target.kind === 'ice') {
    const block = iceAt(match, target.cell);
    if (!block) return null;
    data = iceInfo(block, target.cell);
    subject = { kind: 'ice', wear: iceWear(block.hp / block.maxHp) };
  } else {
    const mine = mineAt(match, target.cell);
    if (!mine) return null;
    data = mineInfo(mine, target.cell);
    subject = { kind: 'mine', element: mine.element, armed: mine.fuseMs !== null };
  }
  return { data, subject };
}
