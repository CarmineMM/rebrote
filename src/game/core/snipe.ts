/**
 * El disparo que elige blanco (T-108): a que casilla apunta, quien lo para y el paso de Spotter, que apunta y dispara. Es la regla
 * que ensena el brote 11: si ves la linea de luz, pon un escudo delante. La usara tal cual su jefe, Blaster (T-110).
 *
 * El blanco es la casilla de lo que mas dano hace por segundo de su carril (SP-01, `firePower`), y no cambia aunque la planta se
 * mueva. El disparo es de luz: llega al momento, pasa por encima de lo que haya en medio y solo lo para un escudo (`isShield`).
 */
import { SHOOTER, type ENEMIES } from '../config/balance';
import { damageSown, enemyDamage, fireIntervalMs, onLawn, type Enemy } from './combat';
import type { CombatEvent } from './combatEvents';
import { crossbowStats, isGadget } from './gadgets';
import { isShield, rangedColumn } from './lanePath';
import type { Sown } from './match';
import { impactMultiplier } from './plants';
import { slingshotStats } from './slingshot';
import type { Upgrades } from './workshop';

type Lane = ReadonlyArray<Sown | null>;

/** Los numeros de quien apunta y dispara. */
type SnipeStats = Extract<(typeof ENEMIES)[keyof typeof ENEMIES], { attack: 'snipe' }>;

/**
 * Dano por segundo de lo sembrado, el mismo que dice su ficha: la disparadora, con su nivel, sus canones y su elemento; la
 * ballesta, con las mejoras del Taller; el Tirachinas (T-111), con las suyas y su nivel, a su blanco. Sin impulsos pasajeros (recolocar, A toda marcha). 0 en lo que no dispara y en la
 * antiaerea (T-118), que por el suelo no hace nada: no la eligen ni Spotter ni Blaster habiendo otra cosa que dispare, ni le suelta nada Dropper.
 */
export function firePower(sown: Sown | null | undefined, upgrades: Upgrades): number {
  if (sown?.kind === 'shooter') return (SHOOTER.damage * impactMultiplier(sown.shooter) * 1000) / fireIntervalMs(sown.shooter);
  if (!isGadget(sown)) return 0;
  const { damage, fireIntervalMs: everyMs } = sown.kind === 'slingshot' ? slingshotStats(sown.level, upgrades) : crossbowStats(upgrades);
  return (damage * 1000) / everyMs;
}

/**
 * Columna a la que apunta quien esta en `x`: la de lo que mas dano hace por segundo de lo que tiene delante; si empatan, lo mas
 * adelantado. Si nada dispara, lo primero sembrado. Null si no tiene nada delante.
 */
export function snipeTarget(lane: Lane, x: number, upgrades: Upgrades): number | null {
  let best: { col: number; power: number } | null = null;
  // De derecha a izquierda: a igual fuerza se queda el que ya estaba, el mas adelantado.
  for (let col = lane.length - 1; col >= 0; col--) {
    if (!lane[col] || col + 0.5 > x) continue;
    const power = firePower(lane[col], upgrades);
    if (!best || power > best.power + 1e-9) best = { col, power };
  }
  return best?.col ?? null;
}

/** Columna donde acaba un disparo de `x` a la columna `target`: el primer escudo que encuentra o, si no hay ninguno, `target`. */
export function snipeEnd(lane: Lane, x: number, target: number): number {
  for (let col = lane.length - 1; col > target; col--) if (col + 0.5 <= x && isShield(lane[col])) return col;
  return target;
}

/** Lo que lleva apuntado, de 0 (empieza) a 1 (dispara). 0 si no apunta. */
export function aimProgress(enemy: Pick<Enemy, 'aim' | 'attackMs'>, aimMs: number): number {
  if (enemy.aim === null || enemy.attackMs === null) return 0;
  return Math.max(0, Math.min(1, 1 - enemy.attackMs / aimMs));
}

/**
 * Un paso de Spotter. Si pisa el cesped y tiene algo sembrado a su distancia, se para y apunta ya; despues de disparar espera y
 * vuelve a elegir blanco cuando le queda `aimMs`. Lo que apunta lo dispara, aunque el carril se quede vacio. `clockMs` es su
 * reloj de atacar, que el hielo alarga. True si se queda donde esta; false si avanza.
 */
export function stepSnipe(
  e: { -readonly [K in keyof Enemy]: Enemy[K] },
  stats: SnipeStats,
  plants: Array<Array<Sown | null>>,
  clockMs: number,
  upgrades: Upgrades,
  events: CombatEvent[],
): boolean {
  const lane = plants[e.lane];
  if (e.aim === null && (!onLawn(e) || rangedColumn(lane, e.x, stats.range) === null)) return false;
  const before = e.attackMs ?? stats.aimMs;
  if (e.aim === null && before <= stats.aimMs) {
    const col = snipeTarget(lane, e.x, upgrades);
    if (col === null) return false;
    e.aim = { lane: e.lane, col };
    events.push({ type: 'aimed', enemyId: e.id, target: e.aim, aimMs: stats.aimMs });
  }
  e.attackMs = before - clockMs;
  if (e.aim === null || e.attackMs > 0) return true;
  const target = e.aim;
  const cell = { lane: e.lane, col: snipeEnd(lane, e.x, target.col) };
  const hit = lane[cell.col] !== null;
  events.push({ type: 'sniped', enemyId: e.id, target, cell, hit, blocked: cell.col !== target.col });
  if (hit) damageSown(plants, cell, enemyDamage(e), events);
  e.aim = null;
  e.attackMs += stats.shotIntervalMs;
  return true;
}
