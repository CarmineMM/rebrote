/**
 * Ficha de informacion (T-010): nombre, nivel, vida, datos y como funciona una disparadora, una mina o un enemigo, con
 * los numeros de las reglas de core. Sin Phaser: la escena le anade la foto (`portrait.ts`) y la manda a React. Los
 * textos salen del idioma en curso (`src/i18n/`, T-011).
 *
 * Funciones `shooterInfo`, `mineInfo`, `wallInfo`, `crossbowInfo` (T-064), `slingshotInfo` (T-111), `antiairInfo` (T-118), `iceInfo`, `mountStat` (T-119), `caltropsInfo` (T-081), `doorInfo` (T-093), `fallenInfo` (T-100) y `enemyInfo`; los numeros salen en el formato del idioma
 * con `formatNumber`. Con test.
 */
import { ANTIAIR, BLASTER, BOARD, BRAIN, BRICK, CHERNOBYL, CLONE, CODE_RED, CREEPER, CROSSBOW, ELK_CLONER, ENEMIES, FIRE, HOP, ICE, MELISSA, MICHELANGELO, MINE, MORRIS, OVERLOAD, REBOOT, SASSER, SLAMMER, SLINGSHOT, STEALTH } from '../config/balance';
import { antiairDamage, antiairLevel, antiairMaxHp, type Antiair } from '../core/antiair';
import type { Cell } from '../core/board';
import {
  bulletDamage,
  bulletEffect,
  enemyDamage,
  enemyFullHp,
  enemyReward,
  fireIntervalMs,
  hopGait,
  isBoss,
  isAsleep,
  isBuried,
  isEnraged,
  isHidden,
  leavesClone,
  mineBlast,
  overloadHaste,
  poemDamage,
  poemWarning,
  slamDamage,
  verseDamage,
  type Enemy,
} from '../core/combat';
import type { StatusEffect } from '../core/immunity';
import { isRetreating } from '../core/morrisRetreat';
import type { Silhouette } from '../core/reboot';
import { cancelCost, fightsByRebooting, rebootCrossMs, rebootPauseMs, type RebootFight } from '../core/rebootFight';
import { napLeft } from '../core/nap';
import { dives, taunts } from '../core/diveFight';
import { fightsFromRoofs, isRoofEnraged } from '../core/roofFight';
import { meltDps } from '../core/smelter';
import { boostedDamage, boostedRate, type Boosted } from '../core/boost';
import type { Throttle } from '../core/throttle';
import { boltDamage, crossbowStats, gadgetMaxHp, isSidePiece, type Crossbow } from '../core/gadgets';
import { podEffect, slingshotMaxHp, slingshotStats, type Slingshot } from '../core/slingshot';
import { NO_UPGRADES, hasUpgrades, upgradeLevel, upgradeStep, type Upgrades } from '../core/workshop';
import { isFlying } from '../core/sleepers';
import { hasTide, tideCrossMs } from '../core/tide';
import type { IceBlock, Mine, Plant, Wall } from '../core/match';
import type { Caltrops } from '../core/devices';
import { FIRST_OUTBREAK, outbreakNumber, outbreakOfBoss, outbreakScript, type OutbreakId } from '../core/outbreaks';
import { mineFullHp, plantFullHp, wallFullHp } from '../core/sownHp';
import type { EntityInfo, InfoStat, InfoTag } from '../EventBus';
import { formatNumber, formatPercent, formatSeconds, text } from '../../i18n';
import { medalTier, showsMedal } from './levelMedal';
import { iceWear } from './powerArt';
import { diveRows, diveTag } from './slammer/slammerInfo';
import { wallWear } from './wallArt';

export type EntityInfoData = Omit<EntityInfo, 'portrait'>;

/** Numero con el separador decimal del idioma (57,5 en espanol; 57.5 en ingles). Ver `formatNumber` de `src/i18n/`. */
export { formatNumber };

/** Vida en enteros: la que queda (sin pasar de la llena, y 1 si aun vive) y la llena. */
function hpOf(current: number, max: number): EntityInfo['hp'] {
  const full = Math.round(max);
  return { current: Math.min(full, Math.max(0, Math.ceil(current))), max: full };
}

/** Lo dormido por Blaster (T-110): lo que le queda, en segundos enteros. */
function napTags(piece: Plant | Crossbow | Slingshot | Antiair): InfoTag[] {
  const ms = napLeft(piece);
  return ms > 0 ? [{ text: text().info.tags.napping(formatSeconds(Math.ceil(ms / 1000) * 1000), isSidePiece(piece) && piece.kind === 'slingshot'), tone: 'alert' }] : [];
}

/** La pastilla del impulso de recolocar (T-105): lo que da y lo que le queda, contando solo el ataque. Ninguna sin el. */
function boostTags({ boost }: Boosted): InfoTag[] {
  if (!boost) return [];
  const damage = boost.damage > 0 ? formatPercent(boost.damage) : null;
  return [{ text: text().info.tags.boosted(formatPercent(boost.fireRate), damage, formatSeconds(Math.ceil(boost.ms / 1000) * 1000)), tone: 'nursery' }];
}

/** Lo que da A toda marcha a todo lo que dispara (T-106) y lo que le queda. Nada sin ella. */
function throttleTags(throttle: Throttle | null): InfoTag[] {
  if (!throttle) return [];
  const left = formatSeconds(Math.ceil(throttle.ms / 1000) * 1000);
  return [{ text: text().info.tags.throttled(formatPercent(throttle.fireRate), formatPercent(throttle.damage), left), tone: 'nursery' }];
}

/**
 * Ficha de la disparadora de `cell`. `levelCap` es el tope de nivel de la ronda, o null si aun no se puede subir de
 * nivel (no se dice). `baseLevel`, el de su partida (T-023): si se compro, una pastilla lo dice. `immuneTo`, a que son inmunes
 * los enemigos de su partida (T-088): si es a la ralentizacion, la de hielo dice que aqui no frena.
 */
export function shooterInfo(
  plant: Plant,
  cell: Cell,
  levelCap: number | null,
  baseLevel = 1,
  immuneTo: readonly StatusEffect[] = [],
  throttle: Throttle | null = null,
): EntityInfoData {
  const t = text().info;
  const { shooter } = plant;
  const { element, cannons, level } = shooter;
  // Con el impulso de recolocar (T-105) y A toda marcha (T-106), los numeros de ahora mismo.
  const power = boostedDamage(plant, throttle);
  const shot = bulletDamage(shooter) * power * cannons;
  const intervalMs = fireIntervalMs(shooter) / boostedRate(plant, throttle);
  const stats: InfoStat[] = [
    {
      label: t.stats.damage,
      value: t.stats.perShot(formatNumber(shot)),
      note: cannons > 1 ? t.stats.seeds(cannons, formatNumber(bulletDamage(shooter) * power)) : undefined,
    },
    { label: t.stats.rate, value: t.stats.every(formatSeconds(intervalMs)), note: t.stats.shotsPerSecond(formatNumber(1000 / intervalMs, 2)) },
    { label: t.stats.dps, value: formatNumber((shot * 1000) / intervalMs) },
  ];
  const effect = bulletEffect(shooter, power);
  const noSlow = element === 'ice' && immuneTo.includes('slow');
  // Lo entero, que llega por partes: una por semilla (T-084).
  if (effect?.element === 'fire') {
    const { dps, ms } = effect.burn;
    const note = t.stats.buildsUp(FIRE.burnStacks, formatNumber(dps / FIRE.burnStacks), formatSeconds(ms));
    stats.push({ label: t.stats.burn, value: t.stats.burnUpTo(formatNumber(dps)), note });
  } else if (noSlow) {
    stats.push({ label: t.stats.slows, value: t.stats.slowNone, note: t.stats.slowNoneNote });
  } else if (effect?.element === 'ice') {
    const { amount, ms } = effect.slow;
    const note = t.stats.buildsUp(ICE.bulletSlowStacks, formatPercent(amount / ICE.bulletSlowStacks), formatSeconds(ms));
    stats.push({ label: t.stats.slows, value: t.stats.slowUpTo(formatPercent(amount)), note });
  }
  stats.push({ label: t.stats.range, value: t.stats.rangeValue });
  // La de escudo (T-024, E-02) para lo que va hacia las de detras.
  if (element === 'shield') stats.push({ label: t.stats.blocks, value: t.stats.blocksValue });
  return {
    id: `planta:${cell.lane}:${cell.col}`,
    tone: element ?? 'plant',
    title: t.shooter.title[element ?? 'plain'],
    subtitle: cannons === 1 ? t.shooter.oneCannon : t.shooter.fused(cannons),
    level: { value: level, medalTier: showsMedal(level) ? medalTier(level) : null, note: levelCap === null ? null : t.shooter.cap(levelCap) },
    hp: hpOf(plant.hp, plantFullHp(plant)),
    stats,
    tags: [...napTags(plant), ...boostTags(plant), ...throttleTags(throttle), ...(baseLevel > 1 ? [{ text: t.shooter.baseLevel(baseLevel), tone: 'nursery' } as const] : [])],
    about: noSlow ? t.shooter.about.iceNoSlow(formatPercent(1 - ICE.damageMultiplier)) : t.shooter.about[element ?? 'plain'],
    lore: null,
  };
}

/** Ficha de la mina de `cell`. `immuneTo`, como en `shooterInfo` (T-088). */
export function mineInfo(mine: Mine, cell: Cell, immuneTo: readonly StatusEffect[] = []): EntityInfoData {
  const t = text().info;
  const blast = mineBlast(mine.element);
  const stats: InfoStat[] = [
    { label: t.stats.detects, value: t.stats.detectsValue(formatNumber(MINE.detectRadius)) },
    { label: t.stats.explodes, value: t.stats.explodesValue(formatSeconds(MINE.countdownMs)), note: t.stats.reaches(formatNumber(MINE.blastRadius)) },
  ];
  const noSlow = blast.slow !== null && immuneTo.includes('slow');
  if (noSlow) {
    stats.push({ label: t.stats.slows, value: t.stats.slowNone, note: t.stats.slowNoneNote });
  } else if (blast.slow) {
    stats.push({ label: t.stats.slows, value: t.stats.slowBy(formatPercent(blast.slow.amount)), note: t.stats.during(formatSeconds(blast.slow.ms)) });
  } else {
    stats.push({ label: t.stats.damage, value: t.stats.damageEach(formatNumber(blast.damage)) });
  }
  const tags: InfoTag[] =
    mine.fuseMs === null ? [{ text: t.tags.waiting, tone: 'calm' }] : [{ text: t.tags.explodesIn(formatSeconds(mine.fuseMs)), tone: 'alert' }];
  return {
    id: `mina:${cell.lane}:${cell.col}`,
    tone: mine.element,
    title: t.mine.title[mine.element],
    subtitle: t.mine.subtitle[mine.element],
    level: null,
    hp: hpOf(mine.hp, mineFullHp(mine)),
    stats,
    tags,
    about: t.mine.about[noSlow ? 'iceNoSlow' : mine.element](formatSeconds(MINE.countdownMs)),
    lore: null,
  };
}

/**
 * Ficha del muro (T-024): el escudo sembrado solo. No ataca y para lo de detras. Que se puede llevar a una disparadora solo
 * lo dice si en la partida ya se puede infundir el escudo (`canInfuse`, T-037: no en el brote 2).
 */
export function wallInfo(wall: Wall, cell: Cell, canInfuse: boolean): EntityInfoData {
  const t = text().info;
  const stats: InfoStat[] = [
    { label: t.stats.attack, value: t.stats.noAttack },
    { label: t.stats.blocks, value: t.stats.blocksValue },
    ...(canInfuse ? [{ label: t.stats.drag, value: t.stats.dragValue }] : []),
  ];
  const wear = wallWear(wall.hp / wallFullHp(wall));
  const tags: InfoTag[] = wear === 2 ? [{ text: t.tags.crumbling, tone: 'alert' }] : wear === 1 ? [{ text: t.tags.cracked, tone: 'calm' }] : [];
  return {
    id: `muro:${cell.lane}:${cell.col}`,
    tone: 'shield',
    title: t.wall.title,
    subtitle: t.wall.subtitle,
    level: null,
    hp: hpOf(wall.hp, wallFullHp(wall)),
    stats,
    tags,
    about: canInfuse ? `${t.wall.about} ${t.wall.aboutInfuse}` : t.wall.about,
    lore: null,
  };
}

/**
 * Ficha de la ballesta de Ada (T-064): un artilugio, no una planta. Su daño al primero, lo que da a los que atraviesa, su
 * cadencia y su alcance, con las mejoras del Taller de la partida (T-073), y el nivel de su
 * cuerda y su virote ("Cuerda nivel 3 · Virote nivel 2", 0.31.6).
 */
export function crossbowInfo(crossbow: Crossbow, cell: Cell, upgrades: Upgrades = NO_UPGRADES, throttle: Throttle | null = null): EntityInfoData {
  const t = text().info;
  const base = crossbowStats(upgrades);
  const damage = base.damage * boostedDamage(crossbow, throttle);
  const fireIntervalMs = base.fireIntervalMs / boostedRate(crossbow, throttle);
  const stats: InfoStat[] = [
    { label: t.stats.damage, value: t.stats.toFirst(formatNumber(damage)) },
    { label: t.stats.pierces, value: t.stats.piercesValue(CROSSBOW.pierce), note: t.stats.damageEach(formatNumber(boltDamage(1, damage))) },
    { label: t.stats.rate, value: t.stats.every(formatSeconds(fireIntervalMs)) },
    { label: t.stats.range, value: t.stats.rangeValue },
  ];
  const levels = t.crossbow.levels(upgradeLevel(upgradeStep(upgrades, 'cord')), upgradeLevel(upgradeStep(upgrades, 'bolt')));
  return {
    id: `ballesta:${cell.lane}:${cell.col}`,
    tone: 'shield',
    title: t.crossbow.title,
    subtitle: t.crossbow.subtitle,
    level: null,
    hp: hpOf(crossbow.hp, gadgetMaxHp(crossbow)),
    stats,
    tags: [...napTags(crossbow), ...boostTags(crossbow), ...throttleTags(throttle), { text: levels, tone: hasUpgrades(upgrades) ? 'nursery' : 'calm' }],
    about: t.crossbow.about,
    lore: null,
  };
}

/**
 * Ficha del Tirachinas (T-111): lo que quita la vaina a su blanco y a los demas de la zona, cada cuanto la lanza y que no alcanza a lo pegado, con
 * las mejoras `upgrades`, su nivel base y lo que lleve infundido: cada vaina deja el efecto entero, sin ir por partes. Con `flyers`, donde sale
 * algo que vuela (`hasFlyers`), tambien lo que le hace (T-126).
 */
export function slingshotInfo(sling: Slingshot, cell: Cell, upgrades: Upgrades = NO_UPGRADES, immuneTo: readonly StatusEffect[] = [], throttle: Throttle | null = null, flyers = false): EntityInfoData {
  const t = text().info;
  const { element, level } = sling;
  const base = slingshotStats(level, upgrades);
  const power = boostedDamage(sling, throttle);
  const damage = base.damage * power;
  const stats: InfoStat[] = [
    { label: t.stats.damage, value: t.stats.toFirst(formatNumber(damage)) },
    { label: t.stats.zone, value: t.stats.zoneValue(formatNumber(SLINGSHOT.blastRadius)), note: t.stats.zoneNote(formatNumber(damage * SLINGSHOT.splashShare)) },
    ...(flyers ? [{ label: t.slingshot.air, value: t.slingshot.airValue(formatNumber(damage * SLINGSHOT.airShare)), note: t.slingshot.airNote(formatPercent(SLINGSHOT.airShare), element) }] : []),
    { label: t.stats.rate, value: t.stats.every(formatSeconds(base.fireIntervalMs / boostedRate(sling, throttle))) },
    { label: t.stats.range, value: t.stats.rangeFrom(formatNumber(SLINGSHOT.minRange)), note: t.stats.tooClose },
  ];
  const effect = podEffect(sling, power);
  const noSlow = element === 'ice' && immuneTo.includes('slow');
  if (effect?.element === 'fire') stats.push({ label: t.stats.burn, value: t.stats.burnAll(formatNumber(effect.burn.dps)), note: t.stats.during(formatSeconds(effect.burn.ms)) });
  else if (noSlow) stats.push({ label: t.stats.slows, value: t.stats.slowNone, note: t.stats.slowNoneNote });
  else if (effect?.element === 'ice') stats.push({ label: t.stats.slows, value: t.stats.slowAll(formatPercent(effect.slow.amount)), note: t.stats.during(formatSeconds(effect.slow.ms)) });
  if (element === 'shield') stats.push({ label: t.stats.blocks, value: t.stats.blocksValue });
  const levels = t.slingshot.levels(upgradeLevel(upgradeStep(upgrades, 'fork')), upgradeLevel(upgradeStep(upgrades, 'vine')));
  const improved = upgradeStep(upgrades, 'fork') > 0 || upgradeStep(upgrades, 'vine') > 0;
  return {
    id: `tirachinas:${cell.lane}:${cell.col}`,
    tone: element ?? 'shield',
    title: t.slingshot.title[element ?? 'plain'],
    subtitle: t.slingshot.subtitle,
    level: null,
    hp: hpOf(sling.hp, slingshotMaxHp(sling)),
    stats,
    tags: [
      ...napTags(sling),
      ...boostTags(sling),
      ...throttleTags(throttle),
      ...(level > 1 ? [{ text: t.shooter.baseLevel(level), tone: 'nursery' } as const] : []),
      { text: levels, tone: improved ? 'nursery' : 'calm' },
    ],
    about: t.slingshot.about[noSlow ? 'iceNoSlow' : (element ?? 'plain')],
    lore: null,
  };
}

/** Ficha de la antiaerea (T-118): lo que quita cada tiro en su nivel, que es el del Laboratorio de Patty, su cadencia y a quien alcanza. */
export function antiairInfo(antiair: Antiair, cell: Cell, upgrades: Upgrades = NO_UPGRADES, throttle: Throttle | null = null): EntityInfoData {
  const t = text().info;
  const level = antiairLevel(upgrades);
  const intervalMs = ANTIAIR.fireIntervalMs / boostedRate(antiair, throttle);
  return {
    id: `antiaerea:${cell.lane}:${cell.col}`,
    tone: 'plant',
    title: t.antiair.title,
    subtitle: t.antiair.subtitle,
    level: { value: level, medalTier: showsMedal(level) ? medalTier(level) : null, note: null },
    hp: hpOf(antiair.hp, antiairMaxHp(antiair)),
    stats: [
      { label: t.antiair.targets, value: t.antiair.targetsValue },
      { label: t.stats.damage, value: t.stats.perShot(formatNumber(Math.round(antiairDamage(level) * boostedDamage(antiair, throttle)))) },
      { label: t.stats.rate, value: t.stats.every(formatSeconds(intervalMs)) },
      { label: t.stats.range, value: t.antiair.rangeValue, note: t.antiair.rangeNote },
    ],
    tags: [...napTags(antiair), ...boostTags(antiair), ...throttleTags(throttle), ...(level > 1 ? [{ text: t.antiair.fromLab, tone: 'nursery' } as const] : [])],
    about: t.antiair.about,
    lore: null,
  };
}

/** El paraguas que cubre lo de la ficha (T-119): lo que le queda de vida y para que sirve. */
export function mountStat(level: number, hp: number, maxHp: number): InfoStat {
  const t = text().info.mount;
  return { label: t.label(level), value: t.value(formatNumber(Math.ceil(hp)), formatNumber(maxHp)), note: t.note };
}

/** Con esto o menos por delante, la ficha del bloque dice que se derrite. */
const ICE_MELTING_MS = 10_000;

/**
 * Ficha de un bloque del muro de hielo del poder (T-021): no ataca, para lo de detras (como el escudo, O-11) y cuando se
 * derrite. Con desgaste, agrietado o a punto de romperse; en sus ultimos segundos, derritiendose.
 */
export function iceInfo(block: IceBlock, cell: Cell): EntityInfoData {
  const t = text().info;
  const stats: InfoStat[] = [
    { label: t.stats.attack, value: t.stats.noAttack },
    { label: t.stats.blocks, value: t.stats.blocksValue },
    { label: t.stats.melts, value: t.stats.meltsIn(formatSeconds(Math.ceil(block.ms / 1000) * 1000)) },
  ];
  const wear = iceWear(block.hp / block.maxHp);
  const tags: InfoTag[] = [];
  if (block.ms <= ICE_MELTING_MS) tags.push({ text: t.tags.melting, tone: 'ice' });
  if (wear === 2) tags.push({ text: t.tags.crumbling, tone: 'alert' });
  else if (wear === 1) tags.push({ text: t.tags.cracked, tone: 'calm' });
  return {
    id: `hielo:${cell.lane}:${cell.col}`,
    tone: 'iceWall',
    title: t.iceWall.title,
    subtitle: t.iceWall.subtitle,
    level: null,
    hp: hpOf(block.hp, block.maxHp),
    stats,
    tags,
    about: t.iceWall.about,
    lore: null,
  };
}

/**
 * Ficha de los abrojos de Ada (T-081): no tienen vida (nadie los muerde), cuanto pinchan a quien los pisa y cuando se
 * gastan. En sus ultimos segundos, gastandose.
 */
export function caltropsInfo(patch: Caltrops, cell: Cell): EntityInfoData {
  const t = text().info;
  const stats: InfoStat[] = [
    { label: t.stats.pricks, value: t.stats.pricksValue(patch.dps) },
    { label: t.stats.blocks, value: t.stats.noAttack },
    { label: t.stats.wearsOut, value: t.stats.meltsIn(formatSeconds(Math.ceil(patch.ms / 1000) * 1000)) },
  ];
  return {
    id: `abrojos:${cell.lane}:${cell.col}`,
    tone: 'caltrops',
    title: t.caltrops.title,
    subtitle: t.caltrops.subtitle,
    level: null,
    hp: null,
    stats,
    tags: patch.ms <= patch.fullMs * 0.3 ? [{ text: t.tags.wearing, tone: 'calm' }] : [],
    about: t.caltrops.about,
    lore: null,
  };
}

/**
 * Ficha de una puerta en el cesped (T-093), en `cell`: marcada, como alejarla; abierta, como cerrarla. No tiene vida ni nivel. `ofBoss`: una de
 * las de Nimda en su pelea (T-094), que se cierra dandole a el y no al recolocar.
 */
export function doorInfo(cell: Cell, open: boolean, ofBoss = false): EntityInfoData {
  const t = text().info;
  const { opens, push, closes, shut } = ofBoss ? { ...t.door.boss.stats, shut: t.door.boss.stats.push } : t.door.stats;
  const about = ofBoss ? t.door.boss.about : t.door.about;
  return {
    id: `puerta:${cell.lane}:${cell.col}`,
    tone: 'door',
    title: t.door.title,
    subtitle: open ? t.door.open : t.door.marked,
    level: null,
    hp: null,
    stats: open ? [closes, shut] : [opens, push],
    tags: [],
    about: open ? about.open : about.marked,
    lore: null,
  };
}

/** Ficha de la silueta de una tropa (T-100), a la que le faltan `ms` para levantarse: cuando, que hacer con ella y por que no paga dos veces. */
export function fallenInfo({ id, kind, level }: Silhouette, ms: number): EntityInfoData {
  const t = text().info;
  const { rises, sow, reward } = t.fallen.stats;
  return {
    id: `silueta:${id}`,
    tone: 'fallen',
    title: t.enemy.names[kind],
    subtitle: t.fallen.subtitle,
    level: { value: level, medalTier: showsMedal(level) ? medalTier(level) : null, note: null },
    hp: null,
    stats: [{ ...rises, value: rises.value(formatSeconds(Math.ceil(ms / 1000) * 1000)) }, sow, reward],
    tags: [],
    about: t.fallen.about,
    lore: null,
  };
}

/** Como funciona cada enemigo, en el idioma en curso. Una copia (T-025) cuenta de donde sale y lo que tiene de su copion. */
function enemyAbout(enemy: Enemy, iceWorks: boolean): string {
  const about = text().info.enemy.about;
  if (enemy.clone) return about.clone(formatPercent(CLONE.hp), formatPercent(CLONE.damage));
  const { kind } = enemy;
  if (kind === 'spitter' || kind === 'copycatSpitter' || kind === 'minstrel' || kind === 'sprayer') return about[kind](formatNumber(ENEMIES[kind].range));
  if (kind === 'spotter') return about.spotter(formatNumber(ENEMIES.spotter.range), formatSeconds(ENEMIES.spotter.aimMs));
  if (kind === 'dropper') return about.dropper(ENEMIES.dropper.payloads, formatSeconds(ENEMIES.dropper.fallMs));
  if (kind === 'elkCloner') return about.elkCloner(ELK_CLONER.poemEvery);
  // Tropas del brote 3 (T-038): a que distancia las ven las plantas y, el Skipper, cuanto salta.
  const seen = formatNumber(STEALTH.revealRadius);
  if (kind === 'lurker' || kind === 'lurkerArmored') return about[kind](seen);
  if (kind === 'lurkerSpitter') return about.lurkerSpitter(seen, formatNumber(ENEMIES.lurkerSpitter.range));
  if (kind === 'skipper') return about.skipper(formatNumber(HOP.length));
  if (kind === 'brick') return about.brick(formatPercent(BRICK.seedShare), iceWorks);
  if (kind === 'brain') return about.brain(formatNumber(BRAIN.hopLength));
  if (kind === 'michelangelo') return about.michelangelo(isAsleep(enemy));
  if (kind === 'melissa') return about.melissa(isAsleep(enemy));
  if (taunts(enemy)) return about.slammerAmbush;
  if (kind === 'slammerCopy') return about.slammerCopy(formatPercent(SLAMMER.copies.damage));
  return about[kind];
}

/** Segundos que tarda en cruzar el jardin a `speed`; Code Red (T-089), con lo que duerme en cada marea baja, y Sasser (T-101), con sus cuentas. */
function crossSeconds(enemy: Enemy, speed: number): number {
  const seconds = BOARD.columns / speed;
  if (fightsByRebooting(enemy.kind)) return rebootCrossMs(seconds * 1000, isEnraged(enemy)) / 1000;
  return hasTide(enemy.kind) ? tideCrossMs(seconds * 1000, isEnraged(enemy)) / 1000 : seconds;
}

/** Nombre del enemigo: el de su tipo o, si es una copia (T-025), el de la copia de su copion. */
function enemyName(enemy: Enemy): string {
  const { names, cloneNames } = text().info.enemy;
  if (!enemy.clone) return names[enemy.kind];
  return (cloneNames as Partial<Record<Enemy['kind'], string>>)[enemy.kind] ?? names[enemy.kind];
}

/** "Jefe del brote 1" (T-018: el brote del que es jefe), y su fase; los de Elk Cloner (T-026) y Brain (T-039), con su apodo. */
function bossSubtitle(enemy: Enemy): string {
  const { subtitle } = text().info.enemy;
  const number = outbreakNumber(outbreakOfBoss(enemy.kind) ?? FIRST_OUTBREAK);
  if (enemy.kind === 'elkCloner') return subtitle.poet(number);
  if (enemy.kind === 'brain') return isEnraged(enemy) ? subtitle.mastermindEnraged(number) : subtitle.mastermind(number);
  if (enemy.kind === 'morris') return subtitle.unstoppable(number);
  if (enemy.kind === 'michelangelo') return subtitle.patient(number);
  if (enemy.kind === 'melissa') return subtitle.messenger(number);
  if (enemy.kind === 'chernobyl') return subtitle.smelter(number);
  if (enemy.kind === 'codeRed') return subtitle.redTide(number);
  if (enemy.kind === 'nimda') return subtitle.thousandDoors(number);
  if (enemy.kind === 'sasser') return subtitle.reboot(number);
  if (enemy.kind === 'blaster') return subtitle.sniper(number);
  if (enemy.kind === 'slammer') return subtitle.lightning(number);
  return isEnraged(enemy) ? subtitle.bossEnraged(number) : subtitle.boss(number);
}

/**
 * Ficha de un enemigo: su nivel y su tramo (T-009 y T-010), lo que quita, lo rapido que va y lo que le pasa ahora. Los
 * copiones (T-025) dicen que dejan copia; el juglar, su verso y si toma aire. Elk Cloner (T-026), su mordisco, su verso,
 * su poema entero y cuantos versos le faltan para el. Con la sobrecarga encendida (T-042, `overload`), lo que le acelera.
 * El Brick (T-079), su escudo, que cubre a las demas y con que se le responde; `covered`, la que va a cubierto tras el.
 * `immuneTo` (T-088), los efectos que en su partida no le hacen nada. `ebbing` (T-089), Code Red dormido con la marea baja.
 * `fight` (T-101), la pelea de Sasser: lo que cuesta cancelarle la cuenta ahora, y si esta contando o aturdido.
 */
export function enemyInfo(enemy: Enemy, overload = false, covered = false, immuneTo: readonly StatusEffect[] = [], ebbing = false, fight: RebootFight | null = null): EntityInfoData {
  const t = text().info;
  const stats = ENEMIES[enemy.kind];
  const boss = isBoss(enemy.kind);
  const damage = formatNumber(enemyDamage(enemy));
  const rows: InfoStat[] = [];
  if (stats.attack === 'spit') {
    rows.push({ label: enemy.kind === 'sprayer' ? t.stats.jet : t.stats.spit, value: damage, note: t.stats.spitNote(formatSeconds(stats.spitIntervalMs), formatNumber(stats.range)) });
  } else if (stats.attack === 'verse') {
    rows.push({ label: t.stats.verse, value: damage, note: t.stats.verseNote(formatSeconds(stats.verseIntervalMs), formatNumber(stats.range)) });
  } else if (stats.attack === 'snipe') {
    // Spotter (T-108): lo que quita, lo que apunta antes y que lo para.
    rows.push({ label: t.stats.beam, value: damage, note: t.stats.spitNote(formatSeconds(stats.shotIntervalMs), formatNumber(stats.range)) });
    rows.push({ label: t.stats.aim, value: t.stats.aimValue(formatSeconds(stats.aimMs)), note: t.stats.aimNote });
    rows.push({ label: t.stats.counter, value: t.stats.beamCounterValue, note: t.stats.beamCounterNote });
  } else if (stats.attack === 'drop') {
    // Dropper (T-117): lo que quita cada carga, lo que tarda en caer y que solo la alcanza lo que tira hacia arriba (T-118).
    rows.push({ label: t.stats.payload, value: damage, note: t.stats.payloadNote(stats.payloads) });
    rows.push({ label: t.stats.payloadFall, value: formatSeconds(stats.fallMs), note: t.stats.payloadFallNote });
    rows.push({ label: t.stats.outOfReach, value: t.stats.outOfReachValue, note: t.stats.outOfReachNote });
    rows.push({ label: t.stats.leaves, value: t.stats.leavesValue, note: t.stats.leavesNote });
  } else {
    rows.push({ label: t.stats.bite, value: damage, note: t.stats.biteNote(formatSeconds(stats.biteIntervalMs)) });
  }
  if (stats.attack === 'recite') {
    rows.push({ label: t.stats.verse, value: formatNumber(verseDamage(enemy)), note: t.stats.bossVerseNote(formatSeconds(stats.verseIntervalMs)) });
    rows.push({ label: t.stats.poem, value: formatNumber(poemDamage()), note: t.stats.poemNote(ELK_CLONER.poemEvery, formatSeconds(ELK_CLONER.poemWarnMs)) });
  }
  if (enemy.kind === 'creeper') rows.push({ label: t.stats.slam, value: formatNumber(slamDamage()), note: t.stats.slamNote });
  // Michelangelo (T-056): dormido lo resiste todo (MI-03), salta en cada cambio de ronda (MI-07) y, vaciado antes de la ultima
  // ronda, acaba la ronda (T-061); despierto, nada lo para (MI-10), como a Morris.
  if (enemy.kind === 'michelangelo') {
    if (isAsleep(enemy)) {
      rows.length = 0;
      rows.push({ label: t.stats.statue, value: t.stats.statueValue, note: t.stats.statueNote(formatPercent(MICHELANGELO.sleep.growthPerPlant), MICHELANGELO.sleep.reward) });
      rows.push({ label: t.stats.statueJump, value: t.stats.statueJumpValue, note: t.stats.statueJumpNote });
      // T-061: vaciarla antes de la ultima ronda la tumba.
      rows.push({ label: t.stats.statueTopple, value: t.stats.statueToppleValue, note: t.stats.statueToppleNote(formatPercent(MICHELANGELO.sleep.toppleBonusPercent / 100)) });
    } else {
      rows.push({ label: t.stats.chew, value: t.stats.chewValue, note: t.stats.chewNote });
    }
  }
  // Melissa (T-065): tras su escudo lo resiste todo (ML-05), vuela cada ronda (ML-03 y ML-04), manda su correo (ML-08) y,
  // vaciada antes de la ultima ronda, la acaba (ML-06); en la pelea no muerde: salta hacia la salida (ML-10).
  if (enemy.kind === 'melissa') {
    rows.length = 0;
    const { sleep, fight } = MELISSA;
    if (isAsleep(enemy)) {
      rows.push({ label: t.stats.shield, value: t.stats.shieldValue, note: t.stats.shieldNote(formatPercent(sleep.growthPerPlant), sleep.maxGrowth, sleep.reward) });
      rows.push({ label: t.stats.shieldFlight, value: t.stats.shieldFlightValue, note: t.stats.shieldFlightNote });
      rows.push({ label: t.stats.send, value: t.stats.sendValue, note: t.stats.sendNote });
      rows.push({ label: t.stats.shieldTopple, value: t.stats.statueToppleValue, note: t.stats.statueToppleNote(formatPercent(sleep.toppleBonusPercent / 100)) });
    } else {
      rows.push({ label: t.stats.hops, value: t.stats.hopsValue(formatSeconds(fight.everyMs)), note: t.stats.hopsNote });
    }
  }
  // Morris (T-042): nada lo para (MR-06) y suelta gusanos cada vez mas seguido (MR-07).
  if (enemy.kind === 'morris') {
    rows.push({ label: t.stats.chew, value: t.stats.chewValue, note: t.stats.chewNote });
    rows.push({ label: t.stats.brood, value: t.stats.broodValue(formatSeconds(MORRIS.brood.startEveryMs)), note: t.stats.broodNote(formatSeconds(MORRIS.brood.minEveryMs)) });
    // T-051: su retirada, una vez, con poca vida, y lo que recupera al salir (RT-06). Hecha, su velocidad ya la lleva (`haste`).
    const { below, cells, rush, heal } = MORRIS.retreat;
    const note = t.stats.retreatNote(formatNumber(cells), formatPercent(heal), formatPercent(rush - 1));
    rows.push({ label: t.stats.retreat, value: t.stats.retreatValue(formatPercent(below)), note });
  }
  // Chernobyl (T-080): no muerde, funde lo que para a su fila (CH-09); deja fundido donde pisa (CH-07), serpentea (CH-04, mas
  // enfurecido, CH-06) y lleva su guardia (CH-05).
  if (enemy.kind === 'chernobyl') {
    const enraged = enemy.smelter?.enraged ?? false;
    const { guard } = CHERNOBYL;
    rows.length = 0;
    rows.push({ label: t.stats.melt, value: t.stats.meltValue(formatNumber(meltDps())), note: t.stats.meltNote });
    rows.push({ label: t.stats.molten, value: t.stats.moltenValue, note: t.stats.moltenNote });
    rows.push({ label: t.stats.path, value: t.stats.pathValue(CHERNOBYL.turnEvery[enraged ? 'enraged' : 'calm']), note: t.stats.pathNote });
    rows.push({ label: t.stats.guard, value: t.stats.guardValue(guard.size, guard.level), note: t.stats.guardNote(formatSeconds(guard.forgeMs[enraged ? 'enraged' : 'calm'])) });
    // T-085: escupe metal enfurecido (CH-11) y anda mas deprisa al rojo vivo (CH-10).
    const { spit, rush } = CHERNOBYL;
    rows.push({ label: t.stats.metal, value: t.stats.metalValue(formatSeconds(spit.everyMs)), note: t.stats.metalNote(spit.ahead.join('–'), formatSeconds(spit.warnMs)) });
    rows.push({ label: t.stats.rush, value: t.stats.rushValue(formatPercent(rush.pace - 1)), note: t.stats.rushNote(formatPercent(rush.below)) });
  }
  // Code Red (T-089): la marea alta y la baja, con lo que duran en su fase (CE-04 y CE-06).
  if (enemy.kind === 'codeRed') {
    const mood = isEnraged(enemy) ? 'enraged' : 'calm';
    const waves = CODE_RED.waves[mood];
    const armored = waves.filter((kind) => kind === 'armored').length;
    const wavesNote = t.stats.highTideNote(formatSeconds(CODE_RED.waveEveryMs[mood]), armored, waves.length);
    rows.push({ label: t.stats.highTide, value: t.stats.highTideValue(formatSeconds(CODE_RED.highMs[mood])), note: wavesNote });
    rows.push({ label: t.stats.lowTide, value: t.stats.lowTideValue(formatSeconds(CODE_RED.lowMs[mood])), note: t.stats.lowTideNote });
  }
  // Sasser (T-101): cada cuanto cuenta y como se le cancela (SS-08 y SS-09).
  if (enemy.kind === 'sasser') {
    rows.push({ label: t.stats.count, value: t.stats.countValue(formatSeconds(rebootPauseMs(isEnraged(enemy)))), note: t.stats.countNote(formatSeconds(REBOOT.countMs)) });
    const { moreHp, stunMs } = SASSER.cancel;
    rows.push({ label: t.stats.cancel, value: t.stats.cancelValue(formatNumber(cancelCost(fight?.cancels ?? 0))), note: t.stats.cancelNote(formatNumber(moreHp), formatSeconds(stunMs)) });
  }
  // Blaster (T-110): ni anda ni muerde. Su disparo y como se para (BL-05 y BL-06), cuando se le puede dar, el hueco que abre (BL-08) y como
  // se despierta lo que duerme (BL-07).
  if (fightsFromRoofs(enemy.kind)) {
    const { hiddenMs, aimMs, spentMs, finalNapMs } = BLASTER;
    rows.length = 0;
    rows.push({ label: t.stats.beam, value: t.stats.roofShotValue(formatSeconds(finalNapMs)), note: t.stats.roofShotNote(isRoofEnraged(enemy), formatSeconds(hiddenMs + aimMs + spentMs)) });
    rows.push({ label: t.stats.aim, value: t.stats.aimValue(formatSeconds(aimMs)), note: t.stats.roofAimNote });
    rows.push({ label: t.stats.counter, value: t.stats.beamCounterValue, note: t.stats.roofCounterNote });
    rows.push({ label: t.stats.exposed, value: t.stats.exposedValue(formatSeconds(aimMs + spentMs)), note: t.stats.exposedNote });
    rows.push({ label: t.stats.squad, value: t.stats.squadValue, note: t.stats.squadNote });
    rows.push({ label: t.stats.wakes, value: t.stats.wakesValue, note: t.stats.wakesNote });
  }
  // Slammer y sus copias (T-123): ni andan ni muerden, se lanzan.
  if (dives(enemy.kind)) rows.splice(0, rows.length, ...diveRows(enemy));
  if (enemy.kind === 'brick') {
    rows.push({ label: t.stats.brickShield, value: t.stats.brickShieldValue(formatPercent(BRICK.seedShare)), note: t.stats.brickShieldNote(!immuneTo.includes('slow')) });
    rows.push({ label: t.stats.cover, value: t.stats.coverValue, note: t.stats.coverNote });
    rows.push({ label: t.stats.counter, value: t.stats.counterValue, note: t.stats.counterNote });
  }
  // Skipper (T-038) y Brain (T-039): cuanto salta y cuanto descansa (Brain, el de su fase); su velocidad es la media de los dos.
  const gait = hopGait(enemy);
  if (enemy.hop) rows.push({ label: t.stats.hop, value: t.stats.hopValue(formatNumber(gait.length)), note: t.stats.hopNote(formatSeconds(gait.restMs)) });
  const speed = stats.speed * enemy.haste;
  // La estatua dormida (T-056) no anda: salta una casilla en cada ronda (ya lo dice arriba). Melissa vuela y Blaster (T-110) y Slammer (T-123) no bajan a andar.
  if (!isAsleep(enemy) && enemy.kind !== 'melissa' && !fightsFromRoofs(enemy.kind) && !dives(enemy.kind)) rows.push({ label: t.stats.speed, value: t.stats.speedValue(formatNumber(speed, 2)), note: t.stats.crosses(Math.round(crossSeconds(enemy, speed))) });
  // Lurker (T-038): a que distancia lo ven las plantas. A Brain (T-039), solo lo descubren el escudo, las minas y la granada.
  if (enemy.kind === 'brain') rows.push({ label: t.stats.revealedBy, value: t.stats.revealedByValue, note: t.stats.revealedByNote });
  else if (enemy.revealMs !== null) rows.push({ label: t.stats.seen, value: t.stats.seenValue(formatNumber(STEALTH.revealRadius)), note: t.stats.seenNote });
  if (enemy.kind === 'creeper') {
    const next = CREEPER.jumpAt[enemy.jumpsUsed];
    rows.push({ label: t.stats.nextJump, value: next === undefined ? t.stats.noMoreJumps : t.stats.jumpAt(formatPercent(next)) });
  }
  if (enemy.recital) {
    const left = Math.max(0, ELK_CLONER.poemEvery - enemy.recital.sung);
    rows.push({ label: t.stats.nextPoem, value: poemWarning(enemy) !== null ? t.stats.poemNow : t.stats.poemIn(left) });
  }
  if (boss) {
    // La estatua dormida (T-056) no cae: vuelve llena (ya lo dice arriba). Y el dia de la derrota obligada (T-124) no se promete ganar.
    if (!isAsleep(enemy) && !taunts(enemy)) rows.push({ label: t.stats.onDefeat, value: t.stats.youWin });
  } else {
    if (leavesClone(enemy)) rows.push({ label: t.stats.onDefeat, value: t.stats.leavesClone });
    rows.push(enemy.risen ? t.fallen.stats.reward : { label: t.stats.reward, value: t.stats.rewardValue(enemyReward(enemy)) });
  }

  const tags: InfoTag[] = [];
  // Una tropa que vuelve en otro brote (T-041, MT-02): su nombre es el de siempre y la pastilla dice quien la recluto.
  if (enemy.variant) tags.push({ text: t.tags.recruited(recruiterName(enemy.variant)), tone: 'recruit' });
  for (const effect of immuneTo) tags.push({ text: t.tags.immune[effect], tone: 'calm' });
  // Tropas del brote 3 (T-038): si esta oculta, y el Skipper, si esta en el aire o a punto de saltar.
  if (enemy.revealMs !== null) tags.push(isHidden(enemy) ? { text: t.tags.hidden, tone: 'calm' } : { text: t.tags.revealed, tone: 'alert' });
  if (covered) tags.push({ text: t.tags.inCover, tone: 'calm' });
  if (enemy.load !== null) tags.push({ text: t.tags.flying, tone: 'calm' }, { text: t.tags.loadLeft(enemy.load), tone: 'alert' });
  if (enemy.risen) tags.push({ text: t.tags.risen, tone: 'calm' });
  // Chernobyl (T-080) fundiendo, y los Bricks de su guardia.
  if (enemy.guard) tags.push({ text: t.tags.guard, tone: 'calm' });
  if (enemy.smelter?.melting) tags.push({ text: t.tags.smelting, tone: 'fire' });
  if (enemy.hop?.stage === 'air') tags.push({ text: t.tags.airborne, tone: 'alert' });
  else if (enemy.hop && enemy.attackMs === null && enemy.hop.ms <= gait.crouchMs) tags.push({ text: t.tags.crouching, tone: 'alert' });
  if (boss && isEnraged(enemy)) tags.push({ text: t.tags.enraged, tone: 'alert' });
  if (ebbing) tags.push({ text: t.tags.ebbing, tone: 'calm' });
  if (fightsByRebooting(enemy.kind) && fight?.stage === 'count') tags.push({ text: t.tags.counting, tone: 'alert' });
  if (fightsByRebooting(enemy.kind) && fight?.stage === 'stun') tags.push({ text: t.tags.stunned, tone: 'calm' });
  if (enemy.roof) tags.push(enemy.roof.stage === 'hidden' ? { text: t.tags.behindRoof, tone: 'calm' } : { text: enemy.roof.stage === 'aiming' ? t.tags.aiming : t.tags.inSight, tone: 'alert' });
  tags.push(...diveTag(enemy));
  // Michelangelo (T-056): dormido no se le puede vencer; despierto, si.
  // Melissa (T-065): tras su escudo, o sin el; en el aire no le dan las balas.
  if (enemy.kind === 'melissa' && enemy.statue) {
    tags.push(enemy.statue.awake ? { text: t.tags.unshielded, tone: 'alert' } : { text: t.tags.shielded, tone: 'calm' });
    if (isFlying(enemy)) tags.push({ text: t.tags.airborne, tone: 'alert' });
  } else if (enemy.statue) tags.push(enemy.statue.awake ? { text: t.tags.awake, tone: 'alert' } : { text: t.tags.asleep, tone: 'calm' });
  // Morris (T-051): a mitad de su retirada, y bajo tierra.
  if (isBuried(enemy)) tags.push({ text: t.tags.buried, tone: 'alert' });
  else if (isRetreating(enemy)) tags.push({ text: t.tags.retreating, tone: 'alert' });
  if (enemy.jump) tags.push({ text: t.tags.jumping, tone: 'alert' });
  else if (poemWarning(enemy) !== null) tags.push({ text: t.tags.poem, tone: 'alert' });
  else if (enemy.attackMs !== null && stats.attack === 'verse') {
    tags.push({ text: enemy.attackMs <= stats.warnMs ? t.tags.inhaling : t.tags.reciting, tone: 'alert' });
  } else if (enemy.attackMs !== null && stats.attack === 'snipe') tags.push({ text: enemy.aim ? t.tags.aiming : t.tags.seeking, tone: 'alert' });
  else if (enemy.attackMs !== null) tags.push({ text: enemy.kind === 'sprayer' ? t.tags.squirting : stats.attack === 'spit' ? t.tags.spitting : t.tags.biting, tone: 'alert' });
  if (enemy.burn) tags.push({ text: t.tags.burning(formatNumber(enemy.burn.dps)), tone: 'fire' });
  if (enemy.slow) tags.push({ text: t.tags.slowed(formatPercent(enemy.slow.amount)), tone: 'ice' });
  if (enemy.haste > 1) tags.push({ text: t.tags.hasted(formatPercent(enemy.haste - 1)), tone: 'haste' });
  if (overloadHaste(overload, enemy.kind) > 1) tags.push({ text: t.tags.overloaded(formatPercent(OVERLOAD.haste - 1)), tone: 'haste' });

  const subtitle = t.enemy.subtitle;
  return {
    id: `enemigo:${enemy.id}`,
    tone: enemy.kind,
    title: enemyName(enemy),
    subtitle: isBoss(enemy.kind) ? bossSubtitle(enemy) : enemy.clone ? subtitle.clone : subtitle[enemy.kind],
    level: boss
      ? null
      : {
          value: enemy.level,
          medalTier: showsMedal(enemy.level) ? medalTier(enemy.level) : null,
          note: null,
        },
    // La estatua de Michelangelo (T-056): su vida entera de ahora, que crece cada vez que se vacia dormida.
    hp: hpOf(enemy.hp, enemyFullHp(enemy)),
    stats: rows,
    tags,
    about: enemyAbout(enemy, !immuneTo.includes('slow')),
    lore: bossLore(enemy.kind),
  };
}

/**
 * Quien recluto a una tropa de variante (T-041): el jefe del brote, o el que tendra si aun esta en preparacion
 * (`outbreak.comingBoss`, como `bossName` de `src/ui/outbreakName.ts`).
 */
function recruiterName(outbreak: OutbreakId): string {
  const { boss } = outbreakScript(outbreak);
  if (boss) return text().info.enemy.names[boss];
  return (text().outbreak.comingBoss as Partial<Record<OutbreakId, string>>)[outbreak] ?? text().outbreak.number(outbreakNumber(outbreak));
}

/** Lo que cuenta Boxer del virus de verdad (T-032, VT-04), completo: solo si es el jefe de un brote. */
function bossLore(kind: Enemy['kind']): string | null {
  const outbreak = outbreakOfBoss(kind);
  return outbreak ? text().story.lore[outbreak].card : null;
}
