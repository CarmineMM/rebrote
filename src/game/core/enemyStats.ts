/**
 * Los tipos de enemigo y sus numeros: medidas, fuerza por nivel, dano, vida y moneda.
 *
 * T-116, antes en `combat.ts`: cuales son jefes (`BossKind`, `isBoss`), lo que miden y alcanzan,
 * su fuerza por nivel (`enemyPower`, `enemyMaxHp`, `enemyDamage`), lo que pagan (`enemyReward`) y el nivel que les toca al azar
 * (`rollEnemyLevel`). No sabe nada del combate, que es quien lo usa; `combat.ts` lo vuelve a exportar.
 */
import { CLONE, CREEPER, ELK_CLONER, ENEMIES, ENEMY_LEVELS, ENEMY_POWER } from '../config/balance';
import type { Enemy } from './combat';
import { compoundGrowth } from './levels';

export type EnemyKind = keyof typeof ENEMIES;

/**
 * Jefes (T-008, T-026, T-039, T-042, T-056, T-065, T-080, T-089, T-094, T-101, T-110 y T-123): el de cada brote (`boss` en `OUTBREAKS`). No tienen nivel, si cruzan el
 * jardin se pierde la partida y, al caer, caen con ellos todos los demas, sin copias, y sus versos en vuelo se deshacen.
 */
export type BossKind = 'creeper' | 'elkCloner' | 'brain' | 'morris' | 'michelangelo' | 'melissa' | 'chernobyl' | 'codeRed' | 'nimda' | 'sasser' | 'blaster' | 'slammer';

export const BOSS_KINDS: readonly BossKind[] = ['creeper', 'elkCloner', 'brain', 'morris', 'michelangelo', 'melissa', 'chernobyl', 'codeRed', 'nimda', 'sasser', 'blaster', 'slammer'];

/** ¿Es el jefe de un brote? */
export function isBoss(kind: EnemyKind): kind is BossKind {
  return (BOSS_KINDS as readonly EnemyKind[]).includes(kind);
}

/** Lo que mide una copia respecto a su tipo (T-025): su cuerpo y su alcance encogen con ella. */
const sizeOf = (enemy: Pick<Enemy, 'clone'>): number => (enemy.clone ? CLONE.size : 1);

/** Del centro del enemigo a su hocico: el de su tipo, o menos si es una copia (T-025). */
export function enemyHalfLength(enemy: Pick<Enemy, 'kind' | 'clone'>): number {
  return ENEMIES[enemy.kind].halfLength * sizeOf(enemy);
}

/** Hocico del enemigo: lo primero que encuentra una bala. */
export function enemyFront(enemy: Enemy): number {
  return enemy.x - enemyHalfLength(enemy);
}

/**
 * Distancia de su centro al de la planta a la que empieza a morder. La copia (T-025), mas corta, se acerca lo que le falta
 * de hocico: muerde con la boca donde la pondria su tipo.
 */
export function enemyReach(enemy: Pick<Enemy, 'kind' | 'clone'>): number {
  const stats = ENEMIES[enemy.kind];
  if (stats.attack !== 'bite' && stats.attack !== 'recite') return 0;
  return stats.reach - (stats.halfLength - enemyHalfLength(enemy));
}

/** ¿Deja una copia al caer (T-025, F-01)? Las tropas del brote 2, una sola vez: la copia ya no deja otra. */
export function leavesClone(enemy: Pick<Enemy, 'kind' | 'clone'>): boolean {
  return !enemy.clone && (CLONE.kinds as readonly EnemyKind[]).includes(enemy.kind);
}

/** Moneda que da al caer (T-009, P-03): la de su tipo, o la de una copia (T-025). Quien ya se levanto en un reinicio (T-100, RE-03), nada. */
export function enemyReward(enemy: Pick<Enemy, 'kind' | 'clone'> & { readonly risen?: boolean }): number {
  if (enemy.risen) return 0;
  return enemy.clone ? CLONE.reward : ENEMIES[enemy.kind].reward;
}

/**
 * Lo que multiplica el nivel a la vida y al dano de nivel 1 (T-035): compuesto, un 18,5 % en cada paso de la curva y un 27 %
 * en los que tienen premio (`ENEMY_LEVELS`). Cada nivel vale dos pasos (0.31.5): 1, x1; 2, x1,66; 3, x2,50; 4, x3,52; 5, x5,29.
 * Sin la fuerza de todos (ver `enemyPower`).
 */
export function enemyLevelFactor(level: number): number {
  return compoundGrowth(level > 1 ? level * ENEMY_LEVELS.stepsPerLevel : 1, ENEMY_LEVELS.perStep, ENEMY_LEVELS.perMilestone);
}

/**
 * Lo que multiplica la vida y el dano de la base de su tipo un enemigo de nivel `level`: lo que da el nivel y la fuerza de
 * todos (T-010). Nivel 1, por 1,1; nivel 3, por 2,75; nivel 5, por 5,82.
 */
export function enemyPower(level: number): number {
  return enemyLevelFactor(level) * ENEMY_POWER.base;
}

/** Nivel que cuenta para su fuerza: el suyo, o 1 un jefe (Creeper, Elk Cloner), que no tiene. */
function powerLevel(kind: EnemyKind, level: number): number {
  return isBoss(kind) ? 1 : level;
}

/**
 * Vida llena de un enemigo de `kind` y nivel `level`, con su fuerza. Un jefe no tiene nivel: la suya por la fuerza de
 * todos. Una copia (`clone`, T-025), `CLONE.hp` de la de su tipo y nivel.
 */
export function enemyMaxHp(kind: EnemyKind, level = 1, clone = false): number {
  return ENEMIES[kind].hp * enemyPower(powerLevel(kind, level)) * (clone ? CLONE.hp : 1);
}

/** El dano de base de un ataque: el del nivel 1, sin la fuerza. */
function baseDamage(stats: (typeof ENEMIES)[EnemyKind]): number {
  switch (stats.attack) {
    case 'spit':
      return stats.spitDamage;
    case 'verse':
      return stats.verseDamage;
    case 'snipe':
      return stats.shotDamage;
    case 'drop':
      return stats.dropDamage;
    default:
      return stats.biteDamage;
  }
}

/**
 * Dano de cada mordisco (los que muerden, tambien los jefes), escupitajo (el escupidor), verso (el juglar, T-025) disparo
 * (Spotter, T-108) o carga (Dropper, T-117), con su fuerza. Una copia (T-025) quita `CLONE.damage` de lo de su tipo y nivel. De Elk Cloner (T-026), su mordisco: sus
 * versos, en `verseDamage`, y su poema, en `poemDamage`.
 */
export function enemyDamage(enemy: Pick<Enemy, 'kind' | 'level'> & { readonly clone?: boolean }): number {
  return baseDamage(ENEMIES[enemy.kind]) * enemyPower(powerLevel(enemy.kind, enemy.level)) * (enemy.clone ? CLONE.damage : 1);
}

/** Golpe del Creeper al aterrizar de un salto (J-05), con la fuerza de todos (T-010). */
export function slamDamage(): number {
  return CREEPER.slamDamage * enemyPower(1);
}

/** Lo que quita cada verso de quien recita, con su fuerza: el del Minstrel (T-025) o el de Elk Cloner (T-026). 0 si no recita. */
export function verseDamage(enemy: Pick<Enemy, 'kind' | 'level'> & { readonly clone?: boolean }): number {
  const stats = ENEMIES[enemy.kind];
  if (stats.attack !== 'verse' && stats.attack !== 'recite') return 0;
  return stats.verseDamage * enemyPower(powerLevel(enemy.kind, enemy.level)) * (enemy.clone ? CLONE.damage : 1);
}

/** Lo que quita el poema entero de Elk Cloner (T-026, L-04) a cada cosa que cruza, con la fuerza de todos (T-010). */
export function poemDamage(): number {
  return ELK_CLONER.poemDamage * enemyPower(1);
}

/**
 * Nivel al azar segun una tabla de pesos (`ENEMY_LEVELS.tables`, T-009): `random` en [0, 1), como Math.random.
 * Sin tabla, nivel 1.
 */
export function rollEnemyLevel(table: Readonly<Record<number, number>> | undefined, random: () => number = Math.random): number {
  if (!table) return 1;
  const entries = Object.entries(table).map(([level, weight]) => [Number(level), weight] as const);
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  let roll = random() * total;
  for (const [level, weight] of entries) {
    roll -= weight;
    if (roll < 0) return level;
  }
  return entries[entries.length - 1][0];
}
