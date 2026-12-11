/**
 * Lo que se ensena en la ficha de informacion (T-010; T-059, antes en `BoardScene.ts`): los datos de lo senalado con doble
 * clic (`infoOf`), sacados de las reglas (`view/entityInfo.ts`), y lo que tiene que salir en su foto (`PortraitSubject`).
 * Puro, sin Phaser: la escena compone la foto con sus texturas y lo manda a React.
 */
import { SHIELD } from '../../config/balance';
import { isEnraged } from '../../core/combat';
import { iceAt, mineAt, plantAt, wallAt, type MatchState } from '../../core/match';
import { infuseFeature, isUnlocked, levelCap } from '../../core/rounds';
import { enemyInfo, iceInfo, mineInfo, shooterInfo, wallInfo, type EntityInfoData } from '../../view/entityInfo';
import type { PortraitSubject } from '../../view/portrait';
import { iceWear } from '../../view/powerArt';
import { wallWear } from '../../view/wallArt';
import type { InfoTarget } from './state';

/** La ficha de `target` con el estado de ahora, o null si ya no esta (un enemigo que cayo, una mina que exploto). */
export function infoOf(match: MatchState, target: InfoTarget): { data: EntityInfoData; subject: PortraitSubject } | null {
  let data: EntityInfoData;
  let subject: PortraitSubject;
  if (target.kind === 'enemy') {
    const enemy = match.enemies.find((e) => e.id === target.id);
    if (!enemy) return null;
    data = enemyInfo(enemy, match.overload);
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
