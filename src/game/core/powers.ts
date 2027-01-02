/**
 * Poderes (T-021, ADR-0020): habilidades de un uso que se lanzan desde el panel izquierdo. Cada partida trae los suyos
 * con sus cargas (`MatchState.powers`); cada uso gasta exactamente una, alcance o no a alguien. Las reglas son de aqui;
 * la escena solo apunta, pinta y anima.
 * - **Recolocar** (O-03): una disparadora a una casilla vacia, tal como estaba (vida, nivel, elemento, canones y recarga).
 * - **Granada** (O-04): vuela en curva a una casilla, cuenta y explota (`Grenade`, la lleva `stepCombat`).
 * - **Muro de hielo** (O-05, O-09 a O-11): tres bloques de hielo en una columna (`IceBlock`), que bloquean el paso y se
 *   derriten.
 *
 * Desde T-022 cada poder tiene su nivel, del 1 al `POWER_LEVELS.max`, que se mejora en la tienda: recolocar cura y trae mas
 * cargas, la granada hace mas dano y alcanza mas, y el muro aguanta mas y es mas largo (`relocateAt`, `grenadeAt`,
 * `iceWallAt`). La partida lleva el nivel de cada poder en su hueco (`PowerSlot.level`).
 *
 * Desde T-081 el panel lleva tambien los ingenios de Ada (`DeviceId`: la rueda dentada, los abrojos y la traca, T-120), que se fabrican con
 * engranajes, tienen niveles (0.31.0) y comparten con los inventos los huecos de lo que se lleva (IG-04). Sus reglas estan
 * en `devices.ts` y `firecracker.ts`; aqui, lo comun: que se llevan, sus cargas y cuando se pueden usar. Y desde T-106, A toda marcha
 * (`ResearchedId`), que se investiga en la mesa; sus reglas, en `throttle.ts`.
 */
import { BOARD, DEVICES, FULL_THROTTLE, GRENADE, ICE_WALL, POWER_LEVELS, POWERS, RELOCATE } from '../config/balance';
import { boostAt, type Boost } from './boost';
import { isMilestone, milestonesReached } from './levels';
import { isOnBoard, type Cell } from './board';
import { enemyHalfLength, isAsleep, isOutOfReach, type CombatEvent, type Enemy, type Grenade } from './combat';
import { holdsDoors } from './doorFight';
import { awake } from './nap';
import { isDoorOpen, pushDoor, shutDoor } from './doors';
import { isMolten, isUnderSmelter, repairCell } from './smelter';
import { sownMaxHp } from './sownHp';
import { statueBlocks } from './statue';
import { isFiringPiece, type FiringPiece } from './gadgets';
import type { IceBlock, MatchState, Sown } from './match';

/** Los inventos de Patty (T-021): se fabrican con semillas en su Laboratorio y tienen niveles (T-022). */
export type InventionId = 'relocate' | 'grenade' | 'iceWall';

/** Los ingenios de Ada (T-081): se fabrican con engranajes en su Taller (la traca se gana, T-120) y, desde 0.31.0, tienen niveles (`DEVICES.maxLevel`). */
export type DeviceId = 'gearWheel' | 'caltrops' | 'firecracker';

/** El que se investiga en la mesa de Patty y Ada (T-106), con semillas y engranajes: A toda marcha (`throttle.ts`). */
export type ResearchedId = 'fullThrottle';

/** Lo que se lanza desde el panel izquierdo: un invento, un ingenio o A toda marcha. */
export type PowerId = InventionId | DeviceId | ResearchedId;

/** Los inventos, en el orden del panel y del Laboratorio. */
export const INVENTION_IDS: readonly InventionId[] = ['relocate', 'grenade', 'iceWall'];

/** Los ingenios, en el orden del panel y del Taller. */
export const DEVICE_IDS: readonly DeviceId[] = ['gearWheel', 'caltrops', 'firecracker'];

/** Todos, en el orden del panel: primero los inventos, luego los ingenios y, al final, A toda marcha. */
export const POWER_IDS: readonly PowerId[] = [...INVENTION_IDS, ...DEVICE_IDS, 'fullThrottle'];

export function isDeviceId(value: unknown): value is DeviceId {
  return typeof value === 'string' && (DEVICE_IDS as readonly string[]).includes(value);
}

export function isInventionId(value: unknown): value is InventionId {
  return typeof value === 'string' && (INVENTION_IDS as readonly string[]).includes(value);
}

/** Un poder que se lleva a una partida, con su nivel (T-022). */
export interface CarriedPower {
  readonly id: PowerId;
  readonly level: number;
}

/** Un poder que lleva la partida, su nivel y las cargas que le quedan. */
export interface PowerSlot extends CarriedPower {
  readonly charges: number;
}

export function isPowerId(value: unknown): value is PowerId {
  return typeof value === 'string' && (POWER_IDS as readonly string[]).includes(value);
}

/** Un nivel de poder que existe: entero, del 1 al maximo. */
export function isPowerLevel(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= 1 && (value as number) <= POWER_LEVELS.max;
}

/** Hasta que nivel llega `id`: un invento, al `POWER_LEVELS.max`; un ingenio (0.31.0), al `DEVICES.maxLevel`; A toda marcha, al suyo. */
export function maxLevelOf(id: PowerId): number {
  if (id === 'fullThrottle') return FULL_THROTTLE.maxLevel;
  return isDeviceId(id) ? DEVICES.maxLevel : POWER_LEVELS.max;
}

/** Un nivel que existe para `id`: entero, del 1 al suyo maximo. */
export function isLevelOf(id: PowerId, value: unknown): value is number {
  return isPowerLevel(value) && value <= maxLevelOf(id);
}

// ---------------------------------------------------------------------------
// Niveles (T-022, T-01)

/** El nivel `level` da premio: cada 5 niveles (`LEVEL_MILESTONES`, T-035), el 5 y el 10. */
export function isPowerMilestone(level: number): boolean {
  return isMilestone(level) && level <= POWER_LEVELS.max;
}

/** Cuantos niveles con premio alcanzo un poder de nivel `level`: 0 antes del 5, 1 del 5 al 9 y 2 en el 10. */
export function powerMilestones(level: number): number {
  return milestonesReached(Math.min(level, POWER_LEVELS.max));
}

/**
 * Lo que suma un poder (o, desde 0.31.0, un ingenio) de nivel `level` sobre el de nivel 1, en fraccion de lo de nivel 1 (0.30.6): cada nivel del 2 en
 * adelante suma lo de su tramo en `rates`, el de los niveles con premio alcanzados al llegar a el (el primero hasta el 4, el
 * segundo desde el 5...; el ultimo vale para los que vengan). Como en las plantas (`levelBonus`), lo ganado se queda.
 */
export function tieredSum(level: number, rates: readonly number[]): number {
  let sum = 0;
  for (let reached = 2; reached <= level; reached++) sum += rates[Math.min(powerMilestones(reached), rates.length - 1)];
  return sum;
}

/**
 * Recolocar en el nivel `level`: cargas por partida, una mas por nivel, lo que cura a lo que se mueve, en fraccion de su vida
 * entera, y el impulso con que llega (T-105): null antes del nivel 5.
 */
export function relocateAt(level: number): { charges: number; heal: number; boost: Boost | null } {
  return { charges: POWERS.chargesPerMatch + (level - 1) * RELOCATE.chargesPerLevel, heal: RELOCATE.heal, boost: boostAt(powerMilestones(level)) };
}

/** La granada en el nivel `level`: el dano a cada enemigo alcanzado (entero) y el alcance, en casillas. */
export function grenadeAt(level: number): { damage: number; radius: number } {
  return {
    damage: Math.round(GRENADE.damage * (1 + tieredSum(level, GRENADE.damagePerLevel))),
    radius: GRENADE.blastRadius[Math.min(powerMilestones(level), GRENADE.blastRadius.length - 1)],
  };
}

/** El muro de hielo en el nivel `level`: la vida de cada bloque (entera), cuantas casillas ocupa, nunca mas que los carriles, y lo que dura. */
export function iceWallAt(level: number): { hp: number; span: number; durationMs: number } {
  return {
    hp: Math.round(ICE_WALL.hp * (1 + tieredSum(level, ICE_WALL.hpPerLevel))),
    span: Math.min(BOARD.lanes, ICE_WALL.span + powerMilestones(level) * ICE_WALL.spanPerMilestone),
    durationMs: ICE_WALL.durationMs[Math.min(powerMilestones(level), ICE_WALL.durationMs.length - 1)],
  };
}

/**
 * Cargas con las que el poder `id` de nivel `level` empieza cada partida (O-01, b): recolocar, una por nivel; la granada
 * y el muro de hielo, una mas cada `POWERS.levelsPerCharge` niveles (0.30.12). Un ingenio, las suyas, iguales en
 * todos sus niveles (T-081), como A toda marcha (T-106).
 */
export function chargesAt(id: PowerId, level: number): number {
  if (id === 'fullThrottle') return FULL_THROTTLE.chargesPerMatch;
  if (isDeviceId(id)) return DEVICES.chargesPerMatch;
  if (id === 'relocate') return relocateAt(level).charges;
  return POWERS.chargesPerMatch + Math.floor(level / POWERS.levelsPerCharge);
}

/** Lo mas largo que llega a ser el muro de hielo: lo que hay que tener preparado para apuntarlo. */
export const ICE_WALL_MAX_SPAN = iceWallAt(POWER_LEVELS.max).span;

/**
 * Lo que lleva una partida nueva: cada poder de `loadout` una vez, en el orden del panel, con las cargas de su nivel. Sin
 * `loadout`, ninguno: los poderes salen de la tienda (T-022) y se eligen antes de empezar el brote. Un nivel
 * que no existe cuenta como el 1.
 */
export function loadoutSlots(loadout: readonly CarriedPower[] = []): PowerSlot[] {
  const levels = new Map<PowerId, number>();
  for (const carried of loadout) {
    if (isPowerId(carried.id) && !levels.has(carried.id)) levels.set(carried.id, isLevelOf(carried.id, carried.level) ? carried.level : 1);
  }
  return POWER_IDS.filter((id) => levels.has(id)).map((id) => {
    const level = levels.get(id) as number;
    return { id, level, charges: chargesAt(id, level) };
  });
}

/**
 * Poderes de la direccion, en desarrollo (`?poderes=granada,muro:10`; los ingenios, `rueda`, `abrojos` y `traca`; A toda marcha, `marcha`): asi se prueba una partida con otros poderes, con
 * otro nivel (tras dos puntos; sin el, el 1) o sin ninguno (`?poderes=` vacio). Null si no viene: la partida trae los
 * elegidos antes del brote. Lo que no se entiende se ignora; un nivel que no existe cuenta como el 1.
 */
const PARAM_NAMES: Readonly<Record<string, PowerId>> = {
  recolocar: 'relocate',
  relocate: 'relocate',
  granada: 'grenade',
  grenade: 'grenade',
  muro: 'iceWall',
  hielo: 'iceWall',
  icewall: 'iceWall',
  rueda: 'gearWheel',
  wheel: 'gearWheel',
  gearwheel: 'gearWheel',
  abrojos: 'caltrops',
  caltrops: 'caltrops',
  traca: 'firecracker',
  firecracker: 'firecracker',
  marcha: 'fullThrottle',
  throttle: 'fullThrottle',
};

export function powersFromParam(param: string | null): CarriedPower[] | null {
  if (param === null) return null;
  const carried: CarriedPower[] = [];
  for (const part of param.split(',')) {
    const [name, rawLevel] = part.split(':');
    const id = PARAM_NAMES[name.trim().toLowerCase()];
    if (!isPowerId(id) || carried.some((c) => c.id === id)) continue;
    const level = Number(rawLevel?.trim());
    carried.push({ id, level: isLevelOf(id, level) ? level : 1 });
  }
  return carried;
}

/** Cargas que le quedan a un poder en la partida; 0 si no lo lleva. */
export function powerCharges(state: MatchState, id: PowerId): number {
  return state.powers.find((slot) => slot.id === id)?.charges ?? 0;
}

/** Nivel del poder que lleva la partida (T-022); el 1 si no lo lleva (para apuntar y ensenar algo igualmente). */
export function powerLevel(state: MatchState, id: PowerId): number {
  return state.powers.find((slot) => slot.id === id)?.level ?? 1;
}

/**
 * Por que no se puede usar un poder ahora: no lo lleva, no le quedan cargas, solo va en el ataque (O-07: la granada y el
 * muro; recolocar tambien en la preparacion) o la partida ya acabo.
 */
export type PowerBlocker = 'not-carried' | 'no-charges' | 'attack-only' | 'over';

export function powerBlocker(state: MatchState, id: PowerId): PowerBlocker | null {
  if (state.lives <= 0 || state.round.phase === 'won') return 'over';
  const slot = state.powers.find((s) => s.id === id);
  if (!slot) return 'not-carried';
  if (slot.charges <= 0) return 'no-charges';
  if (state.round.phase === 'prep' && !POWERS.usableInPrep[id]) return 'attack-only';
  return null;
}

/** Gasta una carga del poder. Solo la llaman los usos, despues de comprobar que se puede (tambien los ingenios, `devices.ts`). */
export function spend(state: MatchState, id: PowerId): MatchState {
  return { ...state, powers: state.powers.map((slot) => (slot.id === id ? { ...slot, charges: slot.charges - 1 } : slot)) };
}

const sownIn = (state: MatchState, cell: Cell): Sown | null => (isOnBoard(cell) ? state.plants[cell.lane][cell.col] : null);

/** ¿Hay abrojos de Ada en la casilla (T-081)? Mientras estan, ahi no se recoloca ni cabe el muro de hielo. */
const hasCaltrops = (state: MatchState, cell: Cell): boolean => state.caltrops.some((c) => c.lane === cell.lane && c.col === cell.col);

/** Lo mismo que hay en el tablero, con `cells` cambiadas. */
function withSown(state: MatchState, changes: ReadonlyArray<readonly [Cell, Sown | null]>): MatchState {
  const plants = state.plants.map((lane) => [...lane]);
  for (const [cell, sown] of changes) plants[cell.lane][cell.col] = sown;
  return { ...state, plants };
}

// ---------------------------------------------------------------------------
// Recolocar (O-03)

/** Por que no se puede recolocar de `from` a `to`: lo del poder, fuera del tablero, sin disparadora, la misma casilla u ocupada. */
export type RelocateBlocker = PowerBlocker | 'off-board' | 'no-plant' | 'same-cell' | 'occupied' | 'molten';

/**
 * Por que no se puede elegir la planta de `from` para recolocarla (o null si se puede): solo disparadoras (O-03) y, desde
 * T-064 (BA-08), los artilugios.
 */
export function relocateSourceBlocker(state: MatchState, from: Cell): RelocateBlocker | null {
  const power = powerBlocker(state, 'relocate');
  if (power) return power;
  if (!isOnBoard(from)) return 'off-board';
  return isFiringPiece(sownIn(state, from)) ? null : 'no-plant';
}

export function relocateBlocker(state: MatchState, from: Cell, to: Cell): RelocateBlocker | null {
  const source = relocateSourceBlocker(state, from);
  if (source) return source;
  if (!isOnBoard(to)) return 'off-board';
  if (from.lane === to.lane && from.col === to.col) return 'same-cell';
  // Una casilla que bloqueo un jefe, como la fundida por Chernobyl (T-080, CH-07), se repara al recolocar en ella (0.31.4):
  // solo no vale la que el pisa ahora, que volveria a fundir en el acto.
  if (isMolten(state, to) && isUnderSmelter(state, to)) return 'molten';
  // La estatua dormida de Michelangelo (T-056) ocupa su casilla con el cuerpo: no es un sitio bloqueado.
  // Una puerta abierta (T-093, PU-05) tampoco estorba: recolocar encima la cierra o, si es de Nimda, la empuja (T-094).
  // Mientras hay abrojos de Ada (T-081), ahi no se lleva nada.
  return sownIn(state, to) || statueBlocks(state, to) || hasCaltrops(state, to) ? 'occupied' : null;
}

/** Casillas vacias (o fundidas, que se reparan) a las que se puede llevar la planta de `from`. */
export function relocateTargets(state: MatchState, from: Cell): Cell[] {
  const targets: Cell[] = [];
  for (let lane = 0; lane < BOARD.lanes; lane++) {
    for (let col = 0; col < BOARD.columns; col++) {
      if (relocateBlocker(state, from, { lane, col }) === null) targets.push({ lane, col });
    }
  }
  return targets;
}

/**
 * Vida con la que llega a su casilla nueva la planta (o la ballesta, T-064) que se recoloca con el poder de nivel `level`
 * (T-022): la que tenia mas lo que cura, en fraccion de su vida entera, sin pasarse de ella. Desde 0.30.15, la entera.
 */
export function relocatedHp(plant: FiringPiece, level: number): number {
  const full = sownMaxHp(plant);
  return Math.min(full, plant.hp + full * relocateAt(level).heal);
}

/**
 * Lleva la disparadora (o la ballesta, T-064) de `from` a la casilla vacia `to` tal como estaba: nivel, elemento, canones y
 * recarga, pero con la vida entera (0.30.15) y, desde el nivel 5 del invento, impulsada (T-105; si ya lo iba, el impulso
 * vuelve a empezar). Gasta una carga. Si dormia (T-110), se despierta. Si `to` estaba fundida, la repara y se queda reparada aunque
 * luego se quite la planta (0.31.4). Si habia una puerta abierta, la cierra lo que queda de ronda (T-093, PU-05); si es de
 * Nimda, la empuja a la primera casilla libre a su derecha (T-094). Lo que la mordia sigue avanzando (ya no tiene nada delante).
 */
export function relocatePlant(state: MatchState, from: Cell, to: Cell): MatchState {
  const blocker = relocateBlocker(state, from, to);
  if (blocker) throw new Error(`No se puede recolocar: ${blocker}`);
  const plant = sownIn(state, from) as FiringPiece;
  const level = powerLevel(state, 'relocate');
  const { boost } = relocateAt(level);
  const hp = relocatedHp(plant, level);
  const moved = withSown(state, [
    [from, null],
    [to, { ...awake(plant), hp, ...(boost ? { boost } : {}) }],
  ]);
  const repaired = { ...moved, slag: repairCell(state.slag, to) };
  const doors = holdsDoors(state) ? pushDoor(repaired, state.round.doors, to) : shutDoor(state.round.doors, to);
  return spend({ ...repaired, round: { ...state.round, doors } }, 'relocate');
}

// ---------------------------------------------------------------------------
// Granada (O-04)

/** Por que no se puede lanzar la granada a una casilla: lo del poder o fuera del tablero. Puede caer donde haya algo sembrado. */
export type GrenadeBlocker = PowerBlocker | 'off-board';

export function grenadeBlocker(state: MatchState, cell: Cell): GrenadeBlocker | null {
  return powerBlocker(state, 'grenade') ?? (isOnBoard(cell) ? null : 'off-board');
}

/**
 * Lanza la granada a `cell`: entra en vuelo (`GRENADE.flightMs`) y, al caer, cuenta `GRENADE.fuseMs` y explota
 * (`stepCombat`) con el dano y el alcance del nivel del poder (`grenadeAt`, T-022). Gasta una carga. No ocupa la casilla:
 * puede caer junto a una planta, que no recibe nada.
 */
export function throwGrenade(state: MatchState, cell: Cell): MatchState {
  const blocker = grenadeBlocker(state, cell);
  if (blocker) throw new Error(`No se puede lanzar la granada: ${blocker}`);
  const { damage, radius } = grenadeAt(powerLevel(state, 'grenade'));
  const grenade: Grenade = { id: state.nextId, cell: { lane: cell.lane, col: cell.col }, flightMs: GRENADE.flightMs, fuseMs: GRENADE.fuseMs, damage, radius };
  return spend({ ...state, grenades: [...state.grenades, grenade], nextId: state.nextId + 1 }, 'grenade');
}

// ---------------------------------------------------------------------------
// Muro de hielo (O-05, O-09 a O-11)

/**
 * Bloque de hielo recien puesto por el poder de nivel `level`: la vida de su nivel (la de una disparadora de nivel 1 en el
 * nivel 1; `iceWallAt`, T-022), que es tambien la entera, y su tiempo entero.
 */
export function createIceBlock(level = 1): IceBlock {
  const { hp, durationMs } = iceWallAt(level);
  return { kind: 'ice', hp, maxHp: hp, ms: durationMs };
}

/**
 * Casillas del muro de `span` casillas que se pone apuntando a `cell` (O-09): la suya y las de arriba y abajo, en su
 * columna (con un numero par, una mas arriba). En el carril de arriba o el de abajo se mete dentro del tablero, asi que
 * siempre son `span` (nunca mas que los carriles). Fuera del tablero, ninguna.
 */
export function iceWallCells(cell: Cell, span: number = ICE_WALL.span): Cell[] {
  if (!isOnBoard(cell)) return [];
  const length = Math.max(1, Math.min(span, BOARD.lanes));
  const first = Math.max(0, Math.min(BOARD.lanes - length, cell.lane - Math.floor(length / 2)));
  return Array.from({ length }, (_, i) => ({ lane: first + i, col: cell.col }));
}

/** Casillas del muro que pondria la partida apuntando a `cell`: las del nivel de su poder (T-022). */
export function iceWallCellsIn(state: MatchState, cell: Cell): Cell[] {
  return iceWallCells(cell, iceWallAt(powerLevel(state, 'iceWall')).span);
}

/** Por que no se puede poner el muro apuntando a una casilla: lo del poder, fuera del tablero o alguna de sus casillas ocupada. */
export type IceWallBlocker = PowerBlocker | 'off-board' | 'occupied' | 'molten';

export function iceWallBlocker(state: MatchState, cell: Cell): IceWallBlocker | null {
  const power = powerBlocker(state, 'iceWall');
  if (power) return power;
  const cells = iceWallCellsIn(state, cell);
  if (cells.length === 0) return 'off-board';
  // En la casilla fundida por Chernobyl (T-080, CH-07) no cabe.
  if (cells.some((c) => isMolten(state, c))) return 'molten';
  return cells.some((c) => sownIn(state, c) || statueBlocks(state, c) || isDoorOpen(state, c) || hasCaltrops(state, c)) ? 'occupied' : null;
}

/** Un enemigo que estaba dentro de una casilla del muro y sale de ella: de donde a donde (centro, en casillas). */
export interface IcePush {
  readonly enemyId: number;
  readonly fromX: number;
  readonly toX: number;
}

/**
 * A donde sale el enemigo que esta en una casilla del muro (O-05): uno cuyo centro cae en la casilla sale por el lado mas
 * cercano, con el cuerpo entero fuera. Si aun no llego a la mitad, hacia atras (el hocico en el borde derecho, y se para a
 * morder el hielo); si ya la paso, hacia delante (la cola en el borde izquierdo, y sigue), salvo que justo detras del muro,
 * en su carril, haya una disparadora: entonces tambien hacia atras, para no soltarlo encima de lo que el muro protege. Los
 * jefes igual (O-06). Uno en el aire (Creeper saltando) o bajo tierra (Morris, T-051) no esta en el suelo: no se mueve. Null si
 * no esta dentro.
 */
export function icePushOf(state: MatchState, enemy: Enemy, cell: Cell): number | null {
  // La estatua dormida (T-056) es marmol: no se mueve (y su casilla no admite el muro, `iceWallBlocker`). Blaster (T-110) esta en su azotea y a Slammer tumbado (T-123)
  // nada lo mueve.
  if (enemy.lane !== cell.lane || enemy.hp <= 0 || isOutOfReach(enemy) || isAsleep(enemy) || enemy.roof || enemy.dive) return null;
  if (enemy.x < cell.col || enemy.x >= cell.col + 1) return null;
  const half = enemyHalfLength(enemy);
  const back = cell.col + 1 + half;
  if (enemy.x >= cell.col + 0.5) return back;
  const guarded = sownIn(state, { lane: cell.lane, col: cell.col - 1 })?.kind === 'shooter';
  return guarded ? back : cell.col - half;
}

/** Lo que pasaria al poner el muro apuntando a `cell`: sus casillas y los enemigos que saldrian de ellas. */
export function iceWallPushes(state: MatchState, cell: Cell): IcePush[] {
  const pushes: IcePush[] = [];
  for (const wallCell of iceWallCellsIn(state, cell)) {
    for (const enemy of state.enemies) {
      const toX = icePushOf(state, enemy, wallCell);
      if (toX !== null) pushes.push({ enemyId: enemy.id, fromX: enemy.x, toX });
    }
  }
  return pushes;
}

export interface IceWallPlaced {
  readonly state: MatchState;
  /** Casillas de los bloques, de arriba abajo. */
  readonly cells: readonly Cell[];
  /** Enemigos que salieron de sus casillas, para animarlos. */
  readonly pushed: readonly IcePush[];
}

/**
 * Pone el muro de hielo apuntando a `cell`: un bloque por casilla, con el largo y la vida del nivel del poder
 * (`iceWallAt`, T-022), y saca de ellas a los enemigos que estaban dentro (`icePushOf`). Gasta una carga. Si un enemigo
 * sale hacia atras empieza a morder el hielo desde ahi.
 */
export function placeIceWall(state: MatchState, cell: Cell): IceWallPlaced {
  const blocker = iceWallBlocker(state, cell);
  if (blocker) throw new Error(`No se puede poner el muro de hielo: ${blocker}`);
  const level = powerLevel(state, 'iceWall');
  const cells = iceWallCellsIn(state, cell);
  const pushed = iceWallPushes(state, cell);
  const moved = new Map(pushed.map((push) => [push.enemyId, push.toX]));
  const enemies = state.enemies.map((enemy) => {
    const toX = moved.get(enemy.id);
    // Sale de la casilla: lo que estuviera mordiendo o escupiendo vuelve a empezar desde donde queda.
    return toX === undefined ? enemy : { ...enemy, x: toX, attackMs: null };
  });
  const placed = withSown({ ...state, enemies }, cells.map((c) => [c, createIceBlock(level)] as const));
  return { state: spend(placed, 'iceWall'), cells, pushed };
}

/** Los bloques del muro de hielo pierden `dtMs` de su tiempo; el que lo acaba se derrite y deja su casilla (lo llama `stepCombat`). */
export function meltIce(plants: Array<Array<Sown | null>>, dtMs: number, events: CombatEvent[]): void {
  plants.forEach((lane, laneIndex) =>
    lane.forEach((sown, col) => {
      if (sown?.kind !== 'ice') return;
      const ms = sown.ms - dtMs;
      if (ms > 0) {
        lane[col] = { ...sown, ms };
        return;
      }
      lane[col] = null;
      events.push({ type: 'iceMelted', cell: { lane: laneIndex, col } });
    }),
  );
}
