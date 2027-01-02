/**
 * Partida guardada (T-011, ADR-0010). Un solo hueco por jugador, `partida` en su perfil (T-034, ADR-0018): se guarda sola
 * al empezar la partida y cada ronda, y en el momento exacto al salir al menu o al ocultar o cerrar la pestana. Al perder o
 * ganar se borra (I-04).
 * Lo que se guarda es el estado entero de la partida (`MatchState`, ADR-0008), mas el aviso de desbloqueo que el
 * jugador aun no acepto. Una guardada que no se entiende, de otra version o con una ronda que ya no existe, se ignora.
 * Lo que no se pierde al acabar la partida (jefes vencidos) va aparte, en `progress.ts` (T-017, ADR-0014).
 * Sin almacen, se usa el del jugador activo (`profiles.store()`).
 */
import { BOARD, CROSSBOW, ENEMIES, LIMITS, LIVES, SLINGSHOT } from './config/balance';
import { isAmbush, isCutShort } from './core/ambush';
import { antiairMaxHp, isJetList } from './core/antiair';
import { isMatchCards } from './core/cards';
import type { Burn, Enemy, Hop, Jump, Recital, Slow, Statue } from './core/combat';
import { isStatusEffect } from './core/immunity';
import type { Retreat } from './core/morrisRetreat';
import type { MatchState, Sown } from './core/match';
import { isFairKit } from './core/outbreakKit';
import { isOutbreakId, roundCount, type OutbreakId } from './core/outbreaks';
import { isBaseLevel } from './core/baseLevel';
import { isUpgrades } from './core/workshop';
import { isReboot } from './core/reboot';
import { isRebootFight } from './core/rebootFight';
import { isResearchList } from './core/research';
import { isJobs } from './core/refuge';
import { isBoxerHelp } from './core/boxerHelp';
import { isRunners } from './core/runners';
import { isBoost } from './core/boost';
import { isMount } from './core/mounts';
import { isNap } from './core/nap';
import { dives, isDive } from './core/diveFight';
import { fightsFromRoofs, isPerch, isRoofFight } from './core/roofFight';
import { isThrottle } from './core/throttle';
import { boltCapacity } from './core/gadgets';
import { fullLoad, isPayloadList } from './core/flyers';
import { slingshotMaxHp } from './core/slingshot';
import { chargesAt, isLevelOf, isPowerId } from './core/powers';
import { isCaltropsList, isWheelList } from './core/devices';
import { isFirecrackerList } from './core/firecracker';
import { fightsAtDoors, isDoorFight } from './core/doorFight';
import { isDoorList } from './core/doors';
import { isFeature } from './core/rounds';
import type { ElementType } from './core/plants';
import { sleepsOnBoard } from './core/sleepers';
import { smelts, type Guard, type Smelter } from './core/smelter';
import type { Tide } from './core/tide';
import type { UnlockInfo } from './EventBus';
import { profiles } from './profiles';
import type { SaveStore } from './storage';

export const SAVE_KEY = 'partida';

/**
 * Sube cuando cambia la forma de `MatchState` o de la guardada: las de otra version se ignoran. La 2 (T-018) anade el
 * brote; la 3 (T-020), las semillas de la partida; la 4 (T-024), el muro y la disparadora con escudo; la 5 (T-025), las
 * copias de los copiones (`Enemy.clone`) y los versos de los juglares en vuelo (`MatchState.verses`); la 6 (T-026), el
 * recital de Elk Cloner (`Enemy.recital`) y quien recita cada verso y si es del poema entero (`Verse.by`, `Verse.poem`); la 7
 * (T-021), los poderes con sus cargas (`MatchState.powers`), las granadas en vuelo (`MatchState.grenades`) y los bloques
 * del muro de hielo; la 8 (T-022), el nivel de cada poder (`PowerSlot.level`), el dano y el alcance de cada granada y la
 * vida entera de cada bloque de hielo (`IceBlock.maxHp`); la 9 (T-023), el nivel base de la partida (`MatchState.baseLevel`); la 10
 * (T-037), lo que la partida trae de brotes posteriores vencidos (`MatchState.carried`). Con ella se descartan tambien las
 * del brote 2 con una disparadora con escudo, que desde T-037 no se infunde ahi (sin migracion, ADR-0014). La 11 (T-038), el
 * salto del Skipper (`Enemy.hop`) y el sigilo de los Lurker (`Enemy.revealMs`). La 12 (T-041), la variante de color de las
 * tropas que vuelven en otro brote (`Enemy.variant`). La 13 (T-042), la sobrecarga (`MatchState.overload`), lo que espera fuera
 * por el tope de enemigos (`RoundState.waiting`) y los gusanos de Morris (`RoundState.brood`). La 14 (T-046), lo gastado en cada
 * disparadora (`Plant.spent`), lo que se recupera en parte al arrancarla. La 15 (T-047) no cambia la forma: el brote 1 pasa
 * de 10 rondas a 9, y una guardada de antes cargaria en otra ronda (la 7 o la 8) con otros grupos. La 16 (T-051), la retirada de
 * Morris (`Enemy.retreat`). La 17 (T-056), la estatua de Michelangelo (`Enemy.statue`: dormida o despierta, su vida entera y
 * las veces que se vacio) y la casilla a la que saltara (`RoundState.landing`); con ella se descartan tambien las del brote 5
 * con el guion provisional de 3 rondas de T-053. La 18 (T-064), la ballesta montada (`Crossbow` en `MatchState.plants`) y sus
 * virotes en vuelo (`MatchState.bolts`). La 19 (T-065), Melissa: su escudo usa la estatua (`Enemy.statue`), que gana la pelea
 * a saltos (`Statue.flight`), y el brote 6 deja de estar en preparacion: con ella se descartan tambien las del brote 6 sin jefe.
 * La 20 (T-073), las mejoras del Taller de Ada con que empezo la partida (`MatchState.upgrades`). La 21 (T-075), el reparto del
 * Refugio con que empezo (`MatchState.jobs`). La 22 (T-082) no cambia la forma: el brote 1 pasa de 9 rondas a 6, y una
 * guardada de antes cargaria en otra ronda con otros grupos. La 23 (T-077), los recaderos del Refugio
 * (`MatchState.runners`): la ultima preparacion en que se tiro, los regalos dados y el que espera a salir. La 24 (T-083), lo
 * investigado en la mesa con que empezo (`MatchState.research`). La 25 (T-080), Chernobyl: las casillas fundidas
 * (`MatchState.slag`), su camino, lo que funde y la guardia que forja (`Enemy.smelter`), y los Bricks de su guardia
 * (`Enemy.guard`); el brote 7 deja de estar en preparacion: con ella se descartan tambien las del brote 7 sin jefe. La 26 (T-085), Chernobyl
 * mas duro: el metal que escupio, lo que le falta para escupir y si va al rojo vivo (`Smelter.spit`, `spitMs`, `rushing`). La 27
 * (T-086) no cambia la forma: los brotes 2 y 3 pasan de 8 rondas a 7, y una guardada de antes cargaria en otra ronda. La 28
 * (T-081), los ingenios de Ada: sus huecos en el panel (`PowerSlot`, siempre en el nivel 1), las ruedas dentadas que ruedan
 * (`MatchState.wheels`) y los abrojos del tablero (`MatchState.caltrops`). La 29 (0.30.1), la ayuda de Boxer contra Brain (`MatchState.boxerHelp`).
 * La 30 (0.30.24), si el brote ya se habia vuelto a ganar (`MatchSeeds.replayed`).
 * La 31 (0.31.0), los niveles de los ingenios: el de su hueco en el panel y lo que pinchan los abrojos (`Caltrops.dps`).
 * La 32 (0.31.5) no cambia la forma: los niveles de los enemigos cambian de escala, y los de una guardada de antes serian mas fuertes.
 * La 33 (T-088), los efectos que ya se vio que no le hacen nada a cada enemigo (`Enemy.resisted`).
 * La 34 (T-089), Code Red: la marea de su ronda (`RoundState.tide`); el brote 8 deja de estar en preparacion: con ella se descartan
 * tambien las del brote 8 sin jefe. La 35 (T-093), las puertas en el cesped (`RoundState.doors`) y si lo que espera fuera sale por
 * una (`Waiting.door`). La 36 (T-094), Nimda: su pelea en las puertas (`Enemy.doorFight`); el brote 9 deja de estar en preparacion: con
 * ella se descartan tambien las del brote 9 sin jefe. La 37 (T-098), quien dispara cada escupitajo (`Spit.by`).
 * La 38 (T-100), el reinicio: la cuenta de Sasser con sus siluetas (`RoundState.reboot`) y quien ya se levanto una vez (`Enemy.risen`).
 * La 39 (T-101), la pelea de Sasser (`RoundState.rebootFight`); el brote 10 deja de estar en preparacion: con ella se descartan tambien
 * las del brote 10 sin jefe. La 40 (T-105), el impulso de recolocar en disparadoras y ballestas (`Plant.boost`, `Crossbow.boost`) y en
 * sus virotes (`Bolt.power`), y lo que duran enteros los abrojos (`Caltrops.fullMs`). La 41 (T-106), A toda marcha en marcha
 * (`MatchState.throttle`) y su hueco en el panel. La 42 (T-108), la casilla a la que apunta Spotter (`Enemy.aim`). La 43 (T-110), Blaster:
 * su turno en las azoteas (`Enemy.roof`; antes de su combate, `RoundState.roof`) y lo que duerme (`Plant.napMs`, `Crossbow.napMs`); el
 * brote 11 deja de estar en preparacion: con ella se descartan tambien las del brote 11 sin jefe. La 44 (T-111), el Tirachinas montado
 * (`Slingshot` en `MatchState.plants`), sus vainas en vuelo (`MatchState.pods`) y sus mejoras (`Upgrades.fork`, `Upgrades.vine`).
 * La 45 (T-112), las cartas que lleva la partida (`MatchState.cards`). La 46 (T-117), las cargas que le quedan a Dropper
 * (`Enemy.load`) y las que caen (`MatchState.payloads`). La 47 (T-128), la vida de mas que da lo investigado a cada pieza (`extraHp`).
 * La 48 (T-118), la antiaerea sembrada (`Antiair`), sus tiros en vuelo (`MatchState.jets`) y su nivel (`Upgrades.antiair`).
 * La 49 (T-119), el paraguas que cubre a cada pieza (`mount`) y su nivel (`Upgrades.umbrella`).
 * La 50 (T-120), las tracas de Ada encendidas (`MatchState.firecrackers`) y su hueco en el panel. La 51 (T-123), Slammer y sus copias: su turno de
 * picados (`Enemy.dive`); el brote 12 deja de estar en preparacion: con ella se descartan tambien las del brote 12 sin jefe.
 * La 52 (T-124), la derrota obligada: si la partida es el primer intento y como va (`MatchState.ambush`), y los picados de ese dia (`Dive.ambush`).
 */
export const SAVE_VERSION = 52;

export interface SavedGame {
  readonly version: number;
  /** Cuando se guardo (milisegundos desde 1970). */
  readonly savedAt: number;
  readonly match: MatchState;
  /** Aviso de lo desbloqueado sin aceptar (T-009): al cargar vuelve a salir. */
  readonly pendingUnlock: UnlockInfo | null;
}

/** Lo que dice "Cargar partida" en el menu. */
export interface SaveSummary {
  readonly outbreak: OutbreakId;
  /** Ronda en curso, desde 1. */
  readonly round: number;
  /** Rondas del brote de la partida (T-018). */
  readonly total: number;
  readonly lives: number;
  readonly balance: number;
  readonly savedAt: number;
}

export type { SaveStore };

/** Una partida acabada (sin vidas, ganada o cortada por la retirada, T-124) no se guarda: perder obliga a empezar desde la ronda 1. */
export function isSavable(match: MatchState): boolean {
  return match.lives > 0 && match.round.phase !== 'won' && !isCutShort(match);
}

export function encodeSave(match: MatchState, pendingUnlock: UnlockInfo | null, savedAt: number): string {
  const save: SavedGame = { version: SAVE_VERSION, savedAt, match, pendingUnlock };
  return JSON.stringify(save);
}

/** La guardada, si se entiende y es de esta version; si no, null. */
export function decodeSave(raw: string | null): SavedGame | null {
  if (raw === null) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(data) || data.version !== SAVE_VERSION || !isNumber(data.savedAt)) return null;
  if (!isMatchState(data.match) || !isSavable(data.match)) return null;
  const pendingUnlock = isUnlockInfo(data.pendingUnlock, data.match.outbreak) ? data.pendingUnlock : null;
  return { version: SAVE_VERSION, savedAt: data.savedAt, match: data.match, pendingUnlock };
}

export function summarizeSave(save: SavedGame): SaveSummary {
  const { match } = save;
  return {
    outbreak: match.outbreak,
    round: match.round.index + 1,
    total: roundCount(match.outbreak),
    lives: match.lives,
    balance: match.balance,
    savedAt: save.savedAt,
  };
}

export function readSave(store: SaveStore | null = profiles.store()): SavedGame | null {
  if (!store) return null;
  try {
    return decodeSave(store.getItem(SAVE_KEY));
  } catch {
    return null;
  }
}

/**
 * Guarda la partida. Si ya esta acabada, borra la guardada. Devuelve si quedo guardada: sin almacenamiento o sin espacio,
 * el juego sigue igual y no hay partida que cargar.
 */
export function writeSave(
  match: MatchState,
  pendingUnlock: UnlockInfo | null = null,
  store: SaveStore | null = profiles.store(),
  now: number = Date.now(),
): boolean {
  if (!store) return false;
  if (!isSavable(match)) {
    clearSave(store);
    return false;
  }
  try {
    store.setItem(SAVE_KEY, encodeSave(match, pendingUnlock, now));
    return true;
  } catch {
    return false;
  }
}

export function clearSave(store: SaveStore | null = profiles.store()): void {
  try {
    store?.removeItem(SAVE_KEY);
  } catch {
    // Sin almacenamiento: no hay nada que borrar.
  }
}

// ---------------------------------------------------------------------------
// Comprobacion de la forma: una guardada rota o de otra version no debe romper la escena al cargarla.

type Data = Record<string, unknown>;

const isRecord = (value: unknown): value is Data => typeof value === 'object' && value !== null && !Array.isArray(value);
const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const isInt = (value: unknown, min = -Infinity, max = Infinity): value is number =>
  Number.isInteger(value) && (value as number) >= min && (value as number) <= max;
/** Elemento de una mina: fuego o hielo. */
const isMineElement = (value: unknown): boolean => value === 'fire' || value === 'ice';
/** Elemento infundido en una disparadora: los de mina o el escudo (T-024). */
const isElement = (value: unknown): boolean => isMineElement(value) || value === 'shield';
const isLane = (value: unknown): boolean => isInt(value, 0, BOARD.lanes - 1);
const isNullOr = (value: unknown, check: (value: unknown) => boolean): boolean => value === null || check(value);

const isBurn = (value: unknown): value is Burn => isRecord(value) && isNumber(value.dps) && isNumber(value.ms);
const isSlow = (value: unknown): value is Slow => isRecord(value) && isNumber(value.amount) && isNumber(value.ms);
const isJump = (value: unknown): value is Jump =>
  isRecord(value) &&
  (value.stage === 'crouch' || value.stage === 'air') &&
  isLane(value.from) &&
  isLane(value.to) &&
  isNumber(value.ms) &&
  isNumber(value.stageMs);

/** Salto del Skipper (T-038): en tierra o en el aire, lo que le queda de descanso y de donde a donde salta. */
const isHop = (value: unknown): value is Hop =>
  isRecord(value) && (value.stage === 'rest' || value.stage === 'air') && isNumber(value.ms) && isNumber(value.from) && isNumber(value.to);

/** Retirada de Morris (T-051): su etapa, lo que le queda, de donde a donde retrocede y de que carril a cual. */
const isRetreat = (value: unknown): value is Retreat =>
  isRecord(value) &&
  (value.stage === 'turn' || value.stage === 'back' || value.stage === 'burrow' || value.stage === 'done') &&
  isNumber(value.ms) &&
  value.ms >= 0 &&
  isNumber(value.from) &&
  isNumber(value.to) &&
  isLane(value.fromLane) &&
  isLane(value.toLane);

/** Casilla del tablero (T-056: a la que saltara la estatua). */
const isCell = (value: unknown): boolean => isRecord(value) && isLane(value.lane) && isInt(value.col, 0, BOARD.columns - 1);

/** La pelea a saltos de Melissa (T-065): la etapa, lo que le queda, de donde sale y a donde va (null: fuera del jardin). */
const isFlight = (value: unknown): boolean =>
  isRecord(value) && ['rest', 'warn', 'air'].includes(value.stage as string) && isNumber(value.ms) && isCell(value.from) && isNullOr(value.to, isCell);

/**
 * Un jefe que espera en el tablero (T-056, T-065): dormido o despierto, su vida entera (que crece al vaciarse), las veces que se
 * vacio y, Melissa despierta, su pelea a saltos.
 */
const isStatue = (value: unknown): value is Statue =>
  isRecord(value) &&
  typeof value.awake === 'boolean' &&
  isNumber(value.maxHp) &&
  value.maxHp > 0 &&
  isInt(value.refills, 0) &&
  isNullOr(value.flight, isFlight);

/**
 * Chernobyl (T-080): su camino (un carril o null por columna, decidido de derecha a izquierda, con la ultima siempre decidida),
 * lo que funde, lo que le falta para forjar y si ya se enfurecio; y (T-085) el metal que escupio, lo que le falta para escupir
 * y si va al rojo vivo.
 */
const isSmelter = (value: unknown): value is Smelter => {
  if (!isRecord(value) || !Array.isArray(value.path) || value.path.length !== BOARD.columns) return false;
  const path = value.path as unknown[];
  const decided = path.findIndex((lane) => lane !== null);
  return (
    decided >= 0 &&
    path.every((lane, col) => (col < decided ? lane === null : isLane(lane))) &&
    isNullOr(value.melting, isCell) &&
    isNullOr(value.forgeMs, (ms) => isNumber(ms) && ms >= 0) &&
    typeof value.enraged === 'boolean' &&
    typeof value.rushing === 'boolean' &&
    isNullOr(value.spit, (spit) => isRecord(spit) && isCell(spit.cell) && isNumber(spit.ms) && spit.ms >= 0) &&
    isNullOr(value.spitMs, (ms) => isNumber(ms) && ms >= 0)
  );
};

/** Un Brick de la guardia de Chernobyl (T-080): de quien es y su sitio en la fila. */
const isGuard = (value: unknown): value is Guard => isRecord(value) && isInt(value.of, 0) && isInt(value.slot, 1);

/** Recital de Elk Cloner (T-026): su reloj de versos, los que lleva y el aviso del poema entero, si lo anuncia. */
const isRecital = (value: unknown): value is Recital =>
  isRecord(value) && isNumber(value.ms) && isInt(value.sung, 0) && isNullOr(value.poemMs, isNumber);

function isSown(value: unknown): value is Sown {
  if (!isRecord(value) || !isNumber(value.hp) || value.hp <= 0) return false;
  if (value.extraHp !== undefined && !isInt(value.extraHp, 1)) return false;
  if (value.kind === 'mine') return isMineElement(value.element) && isNullOr(value.fuseMs, isNumber);
  if (value.kind === 'wall') return true;
  if (value.boost !== undefined && !isBoost(value.boost)) return false;
  if (value.napMs !== undefined && !isNap(value.napMs)) return false;
  if (value.mount !== undefined && !isMount(value.mount)) return false;
  // La ballesta (T-064) y el Tirachinas (T-111): su vida, que no pasa de la entera, y su recarga. El segundo, ademas, su nivel y su elemento.
  if (value.kind === 'crossbow') return value.hp <= CROSSBOW.hp + ((value.extraHp as number | undefined) ?? 0) && isNumber(value.reloadMs);
  if (value.kind === 'slingshot') return isBaseLevel(value.level) && isNullOr(value.element, isElement) && value.hp <= slingshotMaxHp({ element: value.element as ElementType | null, extraHp: value.extraHp as number | undefined }) && isNumber(value.reloadMs);
  if (value.kind === 'antiair') return value.hp <= antiairMaxHp({ extraHp: value.extraHp as number | undefined }) && isNumber(value.reloadMs);
  if (value.kind === 'ice') return isNumber(value.ms) && value.ms > 0 && isNumber(value.maxHp) && value.maxHp >= value.hp;
  if (value.kind !== 'shooter' || !isNumber(value.reloadMs) || !isInt(value.spent, 0) || !isRecord(value.shooter)) return false;
  const { shooter } = value;
  return isNullOr(shooter.element, isElement) && isInt(shooter.cannons, 1, LIMITS.maxCannons) && isInt(shooter.level, 1, LIMITS.maxLevel);
}

/** Las cargas que le quedan a Dropper (T-117): de 1 a las suyas, que con ninguna se va. Null en los demas. */
const isLoad = (load: unknown, kind: Enemy['kind']): boolean => {
  const full = fullLoad(kind);
  return full === null ? load === null : isInt(load, 1, full);
};

function isEnemy(value: unknown): value is Enemy {
  return (
    isRecord(value) &&
    isInt(value.id, 0) &&
    typeof value.kind === 'string' &&
    Object.hasOwn(ENEMIES, value.kind) &&
    isLane(value.lane) &&
    isNumber(value.x) &&
    isNumber(value.hp) &&
    isNullOr(value.attackMs, isNumber) &&
    isNullOr(value.aim, isCell) &&
    isLoad(value.load, value.kind as Enemy['kind']) &&
    isNullOr(value.burn, isBurn) &&
    isNullOr(value.slow, isSlow) &&
    Array.isArray(value.resisted) &&
    value.resisted.every(isStatusEffect) &&
    isNumber(value.haste) &&
    value.haste > 0 &&
    isInt(value.level, 1) &&
    isNullOr(value.jump, isJump) &&
    isInt(value.jumpsUsed, 0) &&
    typeof value.clone === 'boolean' &&
    isNullOr(value.recital, isRecital) &&
    isNullOr(value.hop, isHop) &&
    isNullOr(value.revealMs, (ms) => isNumber(ms) && ms >= 0) &&
    isNullOr(value.variant, isOutbreakId) &&
    isNullOr(value.retreat, isRetreat) &&
    isNullOr(value.statue, isStatue) &&
    (value.statue === null) === !sleepsOnBoard(value.kind) &&
    isNullOr(value.doorFight, isDoorFight) &&
    (value.doorFight === null) === !fightsAtDoors(value.kind as Enemy['kind']) &&
    isNullOr(value.roof, isRoofFight) &&
    (value.roof === null) === !fightsFromRoofs(value.kind as Enemy['kind']) &&
    isNullOr(value.dive, isDive) &&
    (value.dive === null) === !dives(value.kind as Enemy['kind']) &&
    isNullOr(value.smelter, isSmelter) &&
    (value.smelter === null) === !smelts(value.kind as Enemy['kind']) &&
    isNullOr(value.guard, isGuard) &&
    typeof value.risen === 'boolean'
  );
}

const isBulletEffect = (value: unknown): boolean =>
  isRecord(value) && ((value.element === 'fire' && isBurn(value.burn)) || (value.element === 'ice' && isSlow(value.slow)));

const isProjectile = (value: unknown): value is Data =>
  isRecord(value) && isInt(value.id, 0) && isLane(value.lane) && isNumber(value.x) && isNumber(value.damage);

const isEnemyKind = (value: unknown): boolean => typeof value === 'string' && Object.hasOwn(ENEMIES, value);

/** Virote de la ballesta (T-064): su carril, su punta y los que ya atraveso, nunca mas de los que puede. */
const isBolt = (value: unknown): boolean =>
  isRecord(value) &&
  isInt(value.id, 0) &&
  isLane(value.lane) &&
  isNumber(value.x) &&
  Array.isArray(value.hits) &&
  value.hits.length < boltCapacity() &&
  (value.power === undefined || isNumber(value.power)) &&
  value.hits.every((id) => isInt(id, 0));

/** Vaina del Tirachinas (T-111): de donde salio, donde cae, a quien sigue y lo que le queda de vuelo. */
const isPod = (value: unknown): boolean =>
  isProjectile(value) && isNumber(value.from) && isNullOr(value.target, (id) => isInt(id, 0)) && isNumber(value.ms) && value.ms > 0 && value.ms <= SLINGSHOT.flightMs && isNullOr(value.effect, isBulletEffect);

/** Granada del poder (T-021): su casilla, lo que le queda de vuelo y de mecha. */
const isGrenade = (value: unknown): boolean =>
  isRecord(value) &&
  isInt(value.id, 0) &&
  isRecord(value.cell) &&
  isLane(value.cell.lane) &&
  isInt(value.cell.col, 0, BOARD.columns - 1) &&
  isNumber(value.flightMs) &&
  value.flightMs >= 0 &&
  isNumber(value.fuseMs) &&
  isNumber(value.damage) &&
  value.damage >= 0 &&
  isNumber(value.radius) &&
  value.radius > 0;

/**
 * Poderes de la partida (T-021): cada uno una vez, con su nivel (T-022) y sus cargas, nunca mas de las que trae una
 * partida con ese nivel.
 */
const isPowers = (value: unknown): boolean =>
  Array.isArray(value) &&
  value.every(
    (slot) =>
      isRecord(slot) &&
      isPowerId(slot.id) &&
      isLevelOf(slot.id, slot.level) &&
      isInt(slot.charges, 0, chargesAt(slot.id, slot.level)),
  ) &&
  new Set(value.map((slot: Data) => slot.id)).size === value.length;

/** Lo que espera fuera a que haya sitio (T-042, `CROWD`): un enemigo de un tipo del juego, con su carril, nivel y paso. */
const isWaiting = (value: unknown): boolean =>
  isRecord(value) &&
  typeof value.kind === 'string' &&
  Object.hasOwn(ENEMIES, value.kind) &&
  isLane(value.lane) &&
  isInt(value.level, 1) &&
  isNumber(value.haste) &&
  value.haste > 0 &&
  typeof value.door === 'boolean';

/** Los gusanos de Morris (T-042): lo que lleva fuera, lo que falta para el siguiente y cuantos lleva. */
const isBrood = (value: unknown): boolean => isRecord(value) && isNumber(value.sinceMs) && value.sinceMs >= 0 && isNumber(value.nextMs) && isInt(value.count, 0);

/** La marea de Code Red (T-089): en que etapa va, lo que le queda, sus oleadas y si ya se enfurecio. */
const isTide = (value: unknown): value is Tide =>
  isRecord(value) &&
  (value.stage === 'high' || value.stage === 'low') &&
  isNumber(value.stageMs) &&
  isNumber(value.ms) &&
  value.ms >= 0 &&
  value.ms <= value.stageMs &&
  isNumber(value.waveMs) &&
  isInt(value.waves, 0) &&
  typeof value.enraged === 'boolean';

/** Ronda que existe en el guion del brote de la partida (T-018: cada brote tiene sus rondas). */
function isRound(value: unknown, outbreak: OutbreakId): boolean {
  return (
    isRecord(value) &&
    isInt(value.index, 0, roundCount(outbreak) - 1) &&
    (value.phase === 'prep' || value.phase === 'attack') &&
    isNumber(value.prepMs) &&
    isNumber(value.elapsedMs) &&
    isInt(value.released, 0) &&
    Array.isArray(value.waiting) &&
    value.waiting.every(isWaiting) &&
    isNullOr(value.brood, isBrood) &&
    isNullOr(value.tide, isTide) &&
    isNullOr(value.landing, isCell) &&
    isDoorList(value.doors) &&
    isNullOr(value.reboot, isReboot) &&
    isNullOr(value.rebootFight, (fight) => isRebootFight(fight, value.reboot !== null)) &&
    isNullOr(value.roof, isPerch)
  );
}

export function isMatchState(value: unknown): value is MatchState {
  if (!isRecord(value)) return false;
  const { plants, enemies, bullets, bolts, pods, spits, verses, grenades } = value;
  return (
    isOutbreakId(value.outbreak) &&
    isInt(value.balance, 0) &&
    isInt(value.lives, 0, LIVES.start) &&
    Array.isArray(plants) &&
    plants.length === BOARD.lanes &&
    plants.every((lane) => Array.isArray(lane) && lane.length === BOARD.columns && lane.every((cell) => isNullOr(cell, isSown))) &&
    Array.isArray(value.slag) &&
    value.slag.every(isCell) &&
    Array.isArray(enemies) &&
    enemies.every(isEnemy) &&
    Array.isArray(bullets) &&
    bullets.every((bullet) => isProjectile(bullet) && isNullOr(bullet.effect, isBulletEffect)) &&
    Array.isArray(bolts) &&
    bolts.every(isBolt) &&
    Array.isArray(pods) &&
    pods.every(isPod) &&
    isJetList(value.jets) &&
    Array.isArray(spits) &&
    spits.every((spit) => isProjectile(spit) && isEnemyKind(spit.by)) &&
    isPayloadList(value.payloads) &&
    Array.isArray(verses) &&
    verses.every((verse) => isProjectile(verse) && isEnemyKind(verse.by) && typeof verse.poem === 'boolean') &&
    Array.isArray(grenades) &&
    grenades.every(isGrenade) &&
    isWheelList(value.wheels) &&
    isCaltropsList(value.caltrops) &&
    isFirecrackerList(value.firecrackers) &&
    isNullOr(value.throttle, isThrottle) &&
    isPowers(value.powers) &&
    isBaseLevel(value.baseLevel) &&
    isUpgrades(value.upgrades) &&
    isJobs(value.jobs) &&
    isResearchList(value.research) &&
    isRunners(value.runners, roundCount(value.outbreak)) &&
    isBoxerHelp(value.boxerHelp) &&
    Array.isArray(value.carried) &&
    value.carried.every(isFeature) &&
    isMatchCards(value.cards) &&
    isRound(value.round, value.outbreak) &&
    isNumber(value.incomeMs) &&
    isMatchSeeds(value.seeds, value.outbreak) &&
    isFairKit(value.outbreak, value.seeds.replay, value.cards) &&
    typeof value.overload === 'boolean' &&
    (value.ambush === null || isAmbush(value.ambush, value.outbreak)) &&
    isInt(value.nextId, 0)
  );
}

/**
 * Semillas de una partida a medias (T-020): lo que llevan sus rondas, sin cobrar. Nunca mas rondas de las que tiene su
 * brote. Una guardada nunca esta cobrada: al acabar la partida se borra.
 */
function isMatchSeeds(value: unknown, outbreak: OutbreakId): value is MatchState['seeds'] {
  return (
    isRecord(value) &&
    typeof value.replay === 'boolean' &&
    typeof value.replayed === 'boolean' &&
    isInt(value.rounds, 0, roundCount(outbreak)) &&
    isInt(value.earned, 0) &&
    value.payout === null
  );
}

function isUnlockInfo(value: unknown, outbreak: OutbreakId): value is UnlockInfo {
  return isRecord(value) && isInt(value.round, 1, roundCount(outbreak)) && Array.isArray(value.items) && value.items.every((item) => isRecord(item) && typeof item.id === 'string');
}
