/**
 * El reinicio, el rasgo del brote 10 (T-100): lo que cae mientras Sasser cuenta se levanta al llegar a cero. RE-01 a RE-05, cerradas por
 * Carmine el 23 dic 2026.
 *
 * - **La cuenta** (`Reboot`) empieza a las horas del guion (`RoundScript.reboots`), si hay alguna tropa en el tablero, y dura
 *   `REBOOT.countMs` (RE-04). Vive en `RoundState.reboot`.
 * - **Quien cae mientras cuenta** paga como siempre y deja su silueta donde cayo (`laySilhouettes`). Los jefes, las copias y quien ya se
 *   levanto una vez, no (`leavesSilhouette`).
 * - **A cero** cada silueta se levanta en su sitio, con su nivel y toda la vida (RE-02), sin fuego ni hielo, y marcada (`Enemy.risen`):
 *   la segunda vez cae para siempre y no paga (RE-03, `enemyReward`). Las que siguen de pie no cambian (RE-01).
 * - **Sembrar encima** se puede (RE-05). Una mina se queda debajo y le estalla al levantarse; con lo demas, se levanta en la primera
 *   casilla vacia a su derecha o, si no hay, en el agujero de salida (`riseX`).
 *
 * Se engancha en `stepRound`, que no acaba la ronda mientras queden siluetas, y en `stepCombat`. El jefe (T-101) usara la misma cuenta.
 */
import { BOARD, ENEMIES, REBOOT } from '../config/balance';
import { isBoss, spawnEnemy, type Enemy, type EnemyKind } from './combat';
import type { MatchState, Sown } from './match';
import { isOutbreakId, type OutbreakId } from './outbreaks';
import type { RoundState } from './rounds';

/** Lo que deja en el suelo quien cae durante la cuenta: lo que hace falta para volver a ponerlo de pie. */
export interface Silhouette {
  /** El id de quien cayo. Al levantarse lleva otro. */
  readonly id: number;
  readonly kind: EnemyKind;
  readonly lane: number;
  /** Donde cayo, en casillas. */
  readonly x: number;
  readonly level: number;
  readonly haste: number;
  readonly variant: OutbreakId | null;
}

/** Una cuenta en marcha. Se guarda con la partida. */
export interface Reboot {
  /** Lo que falta para el reinicio. */
  readonly ms: number;
  /** Las siluetas del suelo, en el orden en que cayeron. */
  readonly fallen: readonly Silhouette[];
}

/** Lo que paso con un reinicio en un paso de la ronda. */
export type RebootEvent =
  /** Sasser empieza a contar. */
  | { readonly type: 'rebootStarted' }
  /** Se acabo la cuenta y se levanta alguien. `risen`, ya en el estado: cada una con la silueta de la que sale. Si no habia ninguna, no pasa nada. */
  | { readonly type: 'rebooted'; readonly risen: ReadonlyArray<{ readonly from: Silhouette; readonly enemy: Enemy }> };

/** Una cuenta recien empezada, o que empezo hace `lateMs`. */
export function newReboot(lateMs = 0): Reboot {
  return { ms: REBOOT.countMs - lateMs, fallen: [] };
}

/** Las luces de Sasser que siguen encendidas: se apaga una por segundo. Las mismas que segundos quedan. */
export function rebootLights(reboot: Pick<Reboot, 'ms'>): number {
  return Math.ceil(reboot.ms / 1000);
}

/** ¿Deja silueta al caer durante la cuenta? Toda tropa menos los jefes, las copias y quien ya se levanto una vez (RE-02). */
export function leavesSilhouette(enemy: Pick<Enemy, 'kind' | 'clone' | 'risen'>): boolean {
  return !isBoss(enemy.kind) && !enemy.clone && !enemy.risen;
}

/** La ronda con las siluetas de quienes cayeron en este paso, si hay una cuenta en marcha. Sin ella, la misma. */
export function laySilhouettes(round: RoundState, down: readonly Enemy[]): RoundState {
  const fallen = round.reboot ? down.filter(leavesSilhouette) : [];
  if (!round.reboot || fallen.length === 0) return round;
  const laid = fallen.map(({ id, kind, lane, x, level, haste, variant }): Silhouette => ({ id, kind, lane, x, level, haste, variant }));
  return { ...round, reboot: { ...round.reboot, fallen: [...round.reboot.fallen, ...laid] } };
}

/** ¿Quedan siluetas por levantarse? Mientras tanto la ronda no acaba. */
export function awaitsReboot(round: Pick<RoundState, 'reboot'>): boolean {
  return round.reboot !== null && round.reboot.fallen.length > 0;
}

/** ¿No cabe nadie de pie ahi? Con una planta, un muro, hielo o un artilugio. Una mina no estorba: se queda debajo. */
const standsInTheWay = (sown: Sown | null | undefined): boolean => !!sown && sown.kind !== 'mine';

/** ¿Ya se ha ido la luz? Justo antes del cero, y solo si hay alguien que levantar: sin siluetas no hay apagon. */
export function isDark(reboot: Reboot | null): boolean {
  return reboot !== null && reboot.fallen.length > 0 && reboot.ms <= REBOOT.darkMs;
}

/**
 * Donde se levantara una silueta con el tablero de ahora (RE-05): donde cayo o, si han sembrado encima, en la primera casilla vacia a
 * su derecha, a la misma altura de la casilla (dos que cayeron juntas no se pisan). Con el carril ocupado hasta el borde, en `spawnX`,
 * el agujero de salida.
 */
export function riseX(state: Pick<MatchState, 'plants'>, silhouette: Pick<Silhouette, 'lane' | 'x'>, spawnX: number): number {
  const lane = state.plants[silhouette.lane];
  const col = Math.floor(silhouette.x);
  if (!standsInTheWay(lane[col])) return silhouette.x;
  for (let free = col + 1; free < BOARD.columns; free++) if (!lane[free]) return silhouette.x + free - col;
  return spawnX;
}

/**
 * Avanza el reinicio de `beforeMs` a `nowMs` del ataque: corre la cuenta o, a una de las horas de `starts`, la empieza (si hay alguna
 * tropa en el tablero). A cero, levanta las siluetas. No modifica el estado recibido.
 */
export function stepReboot(
  state: MatchState,
  starts: readonly number[],
  beforeMs: number,
  nowMs: number,
  spawnX: number,
): { readonly state: MatchState; readonly events: readonly RebootEvent[] } {
  const running = state.round.reboot;
  if (running) {
    const ms = running.ms - (nowMs - beforeMs);
    return ms > 0 ? { state: withReboot(state, { ...running, ms }), events: [] } : riseAll(state, running.fallen, spawnX);
  }
  const at = starts.find((start) => start > beforeMs && start <= nowMs);
  if (at === undefined || !state.enemies.some((enemy) => !isBoss(enemy.kind))) return { state, events: [] };
  return { state: withReboot(state, newReboot(nowMs - at)), events: [{ type: 'rebootStarted' }] };
}

function withReboot(state: MatchState, reboot: Reboot | null): MatchState {
  return { ...state, round: { ...state.round, reboot } };
}

/** Se acaba la cuenta: cada silueta, de pie donde le toca, y la mina que tuviera debajo, a punto de estallar. */
function riseAll(state: MatchState, fallen: readonly Silhouette[], spawnX: number): ReturnType<typeof stepReboot> {
  let next = withReboot(state, null);
  if (fallen.length === 0) return { state: next, events: [] };
  const risen = fallen.map((from) => {
    next = spawnEnemy(next, from.kind, from.lane, riseX(state, from, spawnX), undefined, from.haste, from.level, from.variant);
    const enemy: Enemy = { ...next.enemies[next.enemies.length - 1], risen: true };
    next = { ...next, enemies: [...next.enemies.slice(0, -1), enemy] };
    return { from, enemy };
  });
  return { state: { ...next, plants: lightMines(state.plants, fallen) }, events: [{ type: 'rebooted', risen }] };
}

/**
 * Las minas que tenian una silueta encima, con la mecha en `REBOOT.mineFuseMs`: con su cuenta de siempre, quien se levanta la rompe de un
 * mordisco antes de que estalle.
 */
function lightMines(plants: MatchState['plants'], fallen: readonly Silhouette[]): MatchState['plants'] {
  return plants.map((row, lane) =>
    row.map((sown, col) => {
      if (sown?.kind !== 'mine' || !fallen.some((s) => s.lane === lane && Math.floor(s.x) === col)) return sown;
      return { ...sown, fuseMs: Math.min(sown.fuseMs ?? Infinity, REBOOT.mineFuseMs) };
    }),
  );
}

/** ¿Es una cuenta de la partida guardada? Con tiempo por correr y siluetas de tropas del juego. */
export function isReboot(value: unknown): value is Reboot {
  if (typeof value !== 'object' || value === null) return false;
  const { ms, fallen } = value as Reboot;
  return Number.isFinite(ms) && ms > 0 && ms <= REBOOT.countMs && Array.isArray(fallen) && fallen.every(isSilhouette);
}

function isSilhouette(value: unknown): value is Silhouette {
  if (typeof value !== 'object' || value === null) return false;
  const { id, kind, lane, x, level, haste, variant } = value as Silhouette;
  const troop = typeof kind === 'string' && Object.hasOwn(ENEMIES, kind) && !isBoss(kind);
  const placed = Number.isInteger(lane) && lane >= 0 && lane < BOARD.lanes && Number.isFinite(x);
  return troop && placed && Number.isInteger(id) && id >= 0 && Number.isInteger(level) && level >= 1 && Number.isFinite(haste) && haste > 0 && (variant === null || isOutbreakId(variant));
}
