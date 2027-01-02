/**
 * Ficha de informacion de lo senalado con doble clic (T-010; T-059, antes en `BoardScene.ts`): sus datos y su foto.
 *
 * `infoOf` saca los datos de las reglas (`view/entityInfo.ts`) y lo que tiene que salir en la foto (`PortraitSubject`);
 * `frontmost` (T-064) elige lo de mas delante bajo el punto; `groundTarget`, lo que hay en la casilla, y `preparingBoss`, el jefe que se prepara a la derecha tal como
 * saldra. Puro, sin Phaser: la escena compone la foto con sus texturas y lo manda a React.
 */
import { BOARD } from '../../config/balance';
import { enemyMaxHp, isEnraged, newEnemy, type Enemy } from '../../core/combat';
import { coveredIds } from '../../core/cover';
import { hasFlyers } from '../../core/flyers';
import { immunitiesOf } from '../../core/immunity';
import type { Cell } from '../../core/board';
import { doorCell } from '../../core/doors';
import { antiairAt, crossbowAt, iceAt, mineAt, plantAt, slingshotAt, sownAt, wallAt, type MatchState } from '../../core/match';
import { outbreakScript } from '../../core/outbreaks';
import { mountStatus } from '../../core/mounts';
import { doorOmen } from '../../core/doorFight';
import { isOnRoofs } from '../../core/roofFight';
import { isBossPreparing, roundScript } from '../../core/rounds';
import { infuseFeature, isUnlocked, levelCap } from '../../core/unlocks';
import { isEbbing, isLowTide, tideHaste } from '../../core/tide';
import { troopVariant } from '../../core/variants';
import { caltropsAt } from '../../core/devices';
import { antiairInfo, caltropsInfo, crossbowInfo, doorInfo, enemyInfo, fallenInfo, iceInfo, mineInfo, mountStat, shooterInfo, slingshotInfo, wallInfo, type EntityInfoData } from '../../view/entityInfo';
import { hasUpgrades } from '../../core/workshop';
import { wallFullHp } from '../../core/sownHp';
import { crossbowLook } from '../../view/crossbowArt';
import { slingshotLook } from '../../view/slingshotArt';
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

/** Lo que tiene ficha en la casilla `cell`: lo sembrado o, si esta vacia, los abrojos de Ada (T-081). Null si no hay nada. */
export function groundTarget(match: MatchState, cell: Cell | null): InfoTarget | null {
  const sown = cell && sownAt(match, cell);
  if (cell && sown) return { kind: sown.kind === 'shooter' ? 'plant' : sown.kind, cell };
  return cell && caltropsAt(match, cell) ? { kind: 'caltrops', cell } : null;
}

/**
 * El jefe que se prepara a la derecha del tablero (T-008 y los demas, `isBossPreparing`), se asoma por una puerta (Nimda, `doorOmen`) o anda por las azoteas
 * (Blaster, `isOnRoofs`) tal como saldra: con su vida llena, su
 * variante y sin nivel propio, como lo saca el guion (`spawnEnemy`). Null si no hay ninguno preparandose. Aun no esta en la
 * partida: su id no es de nadie y su carril, el del centro, solo sirve para la ficha.
 */
export function preparingBoss(match: MatchState): Enemy | null {
  const boss = outbreakScript(match.outbreak).boss;
  if (!boss || !(isBossPreparing(match) || doorOmen(match) || isOnRoofs(match))) return null;
  return newEnemy(-1, boss, Math.floor(BOARD.lanes / 2), BOARD.columns, enemyMaxHp(boss), 1, 1, troopVariant(boss, match.outbreak));
}

/**
 * La ficha de `target` con el estado de ahora, o null si ya no esta (un enemigo que cayo, una mina que exploto, el jefe que
 * ya salto al cesped, una silueta que se levanto).
 */
export function infoOf(match: MatchState, target: InfoTarget): { data: EntityInfoData; subject: PortraitSubject } | null {
  let data: EntityInfoData;
  let subject: PortraitSubject;
  if (target.kind === 'enemy' || target.kind === 'omen') {
    const enemy = target.kind === 'omen' ? preparingBoss(match) : match.enemies.find((e) => e.id === target.id);
    if (!enemy) return null;
    // Con la marea de Code Red baja (T-089), ni va acelerado ni lleva su color: la ficha lo cuenta como se ve.
    const { tide } = match.round;
    const haste = tideHaste(enemy, tide);
    data = enemyInfo({ ...enemy, haste }, match.overload, coveredIds(match.enemies).has(enemy.id), immunitiesOf(match), isEbbing(enemy, tide), match.round.rebootFight);
    subject = { kind: 'enemy', enemy: enemy.kind, level: enemy.level, enraged: isEnraged(enemy), hasted: haste > 1, clone: enemy.clone, variant: isLowTide(tide) ? null : enemy.variant, awake: enemy.statue?.awake };
  } else if (target.kind === 'fallen') {
    const { reboot } = match.round;
    const silhouette = reboot?.fallen.find(({ id }) => id === target.id);
    if (!reboot || !silhouette) return null;
    data = fallenInfo(silhouette, reboot.ms);
    subject = { kind: 'fallen', enemy: silhouette.kind };
  } else if (target.kind === 'plant') {
    const plant = plantAt(match, target.cell);
    if (!plant) return null;
    data = shooterInfo(plant, target.cell, isUnlocked(match, 'levelUp') ? levelCap(match) : null, match.baseLevel, immunitiesOf(match), match.throttle);
    const { cannons, element, level } = plant.shooter;
    subject = { kind: 'shooter', cannons, element, level, baseLevel: match.baseLevel };
  } else if (target.kind === 'wall') {
    const wall = wallAt(match, target.cell);
    if (!wall) return null;
    data = wallInfo(wall, target.cell, isUnlocked(match, infuseFeature('shield')));
    subject = { kind: 'wall', wear: wallWear(wall.hp / wallFullHp(wall)) };
  } else if (target.kind === 'crossbow') {
    const crossbow = crossbowAt(match, target.cell);
    if (!crossbow) return null;
    data = crossbowInfo(crossbow, target.cell, match.upgrades, match.throttle);
    subject = hasUpgrades(match.upgrades) ? { kind: 'crossbow', look: crossbowLook(match.upgrades) } : { kind: 'crossbow' };
  } else if (target.kind === 'slingshot') {
    const sling = slingshotAt(match, target.cell);
    if (!sling) return null;
    data = slingshotInfo(sling, target.cell, match.upgrades, immunitiesOf(match), match.throttle, hasFlyers(match.outbreak));
    subject = { kind: 'slingshot', element: sling.element, look: slingshotLook(match.upgrades) };
  } else if (target.kind === 'antiair') {
    const antiair = antiairAt(match, target.cell);
    if (!antiair) return null;
    data = antiairInfo(antiair, target.cell, match.upgrades, match.throttle);
    subject = { kind: 'antiair' };
  } else if (target.kind === 'caltrops') {
    const patch = caltropsAt(match, target.cell);
    if (!patch) return null;
    data = caltropsInfo(patch, target.cell);
    subject = { kind: 'caltrops' };
  } else if (target.kind === 'door') {
    const { cell } = target;
    const door = match.round.doors.find((d) => d.lane === cell.lane && doorCell(match, d)?.col === cell.col);
    if (!door) return null;
    data = doorInfo(cell, door.stage === 'open', roundScript(match.outbreak, match.round.index).doors?.byBoss === true);
    subject = { kind: 'door', open: door.stage === 'open' };
  } else if (target.kind === 'ice') {
    const block = iceAt(match, target.cell);
    if (!block) return null;
    data = iceInfo(block, target.cell);
    subject = { kind: 'ice', wear: iceWear(block.hp / block.maxHp) };
  } else {
    const mine = mineAt(match, target.cell);
    if (!mine) return null;
    data = mineInfo(mine, target.cell, immunitiesOf(match));
    subject = { kind: 'mine', element: mine.element, armed: mine.fuseMs !== null };
  }
  // El paraguas que lo cubre (T-119), sea lo que sea lo de debajo.
  const mount = 'cell' in target ? mountStatus(match, sownAt(match, target.cell)) : null;
  if (mount) data = { ...data, stats: [...data.stats, mountStat(mount.level, mount.hp, mount.maxHp)] };
  return { data, subject };
}
