/**
 * Bots para simular un brote entero (T-026) sin pantalla: juegan con las reglas de `core` como lo haria un jugador que
 * sabe lo que hace, para ajustar el guion y comprobar que el escudo importa. No son parte del juego: los usa
 * `outbreaks.sim.ts` (`npm run sim`).
 *
 * El bot de siempre (el de T-009 y T-010, que fusiona antes de subir de nivel): primero cubre los cinco carriles; luego, en
 * cada uno, monta `columns` columnas de disparadoras de `cannons` canones desde la de mas atras, fusionando las que siembra
 * en la columna de detras, y ahorra para ello; infunde fuego en la primera y hielo en la segunda cuando ya tienen sus
 * canones, y con lo que sobra sube de nivel la mas baja. El que usa escudos, ademas, planta un muro
 * delante de sus disparadoras en cuanto un carril tiene algo que ataca de lejos (escupidor, Minstrel o el jefe), lo
 * repone si se rompe, cubre todos los carriles en cuanto tiene la primera columna montada y, si el jefe anuncia el poema
 * entero, siembra muros donde falten.
 *
 * Brote 3 (T-039): contra lo que salta (el Skipper y Brain), el que usa escudos pone la puerta antes que nada: si uno pisa el
 * cesped en un carril sin escudo por delante de el, ahorra hasta poder ponerla. La puerta es un muro o, con `door:
 * 'shooter'` y la infusion desbloqueada, el escudo infundido en la disparadora mas adelantada. Contra lo que llega oculto (los
 * Lurker), en cuanto tiene una disparadora en cada carril, ahorra para un muro delante de las suyas: se descubren 4 casillas
 * antes y se paran a morderlo, a tiro. Con `mines` llega al combate final sin ningun escudo en el carril de Brain (los que
 * habia se quitan al empezar la ronda) y no pone ninguno ahi: le siembra una mina de hielo donde va a caer (o, si aun le
 * queda descanso, debajo) para descubrirlo (BR-05).
 *
 * Brote 5 (T-056): ninguno siembra en la casilla de la estatua dormida (no se puede). Con `statue: 'dodge'`, ademas, mira la casilla a la
 * que va a saltar (MI-06): no siembra en ella y, si tiene algo que se puede arrancar, lo arranca (T-046) y recupera la mitad. Sin el, la
 * estatua le aplasta lo que pille. Brote 6 (T-065): Melissa tras su escudo es la misma estatua; el que esquiva mira tambien su sombra (`hopTarget`).
 *
 * La ballesta (T-064): con `crossbows`, la partida la trae desde la ronda 1 (como con el brote 6 vencido, regla 15) y el bot monta una en
 * cada carril detras de los muros, que pasan una columna mas adelante, en cuanto la primera columna del carril tiene sus canones; en el
 * de la estatua dormida, que tapa las balas pero no el virote, antes que nada, delante de sus disparadoras y detras de ella.
 *
 * Brote 7 (T-079): contra una columna (un Brick que pisa el cesped, con lo que lleve detras), cualquier bot responde antes de
 * seguir montando: con `crossbows`, una ballesta en ese carril; si no, o si ya la tiene, fuego en la disparadora mas adelantada
 * del carril, que la quemadura no mira el escudo (`columnAnswer`). Dropper (T-117) no hace urgente un carril: no lo cruza.
 *
 * Los ingenios de Ada (T-081, `deviceBot.ts`): con `devices`, la partida trae la rueda dentada y los abrojos, y antes que nada
 * los usa en el ataque si merece la pena. Con `swap` (T-111, `slingshotBot.ts`), un artilugio por carril en vez de su ultima columna de disparadoras.
 *
 * Contra Code Red (T-089, `tideBot.ts`): con `ebbIce`, guarda una mina de hielo para cada bajamar.
 *
 * Contra Chernobyl (T-080, `smelterBot.ts`): ninguno siembra, monta, infunde ni sube de nivel en una casilla fundida ni en
 * las que va a fundir (las de su camino desde la que brilla hasta el), y con lo que tiene en la casilla que brilla decide a
 * ultima hora si lo arranca o deja que lo funda, segun le convenga (`glowUproot`).
 */
import { isCutShort, stepAmbush } from '../core/ambush';
import { claimBoxerHelp, stepBoxerHelp } from '../core/boxerHelp';
import { CARDS } from '../core/cards';
import { kitRules } from '../core/outbreakKit';
import { BOARD, COSTS, LIMITS, MINE } from '../config/balance';
import type { Cell } from '../core/board';
import { enemyMaxHp, enemyReach, enemyReward, hops, isAirborne, isAsleep, isDefeated, isHidden, isOutOfReach, isShield, onLawn, overloadFill, poemWarning, stepCombat, type Enemy } from '../core/combat';
import type { CombatEvent } from '../core/combatEvents';
import { stepIncome } from '../core/economy';
import { cardPlay, createMatch, earn, playCard, plantAt, sownAt, type CardId, type MatchState } from '../core/match';
import { fusionBlocker, fusePlants, levelUpOffer, levelUpPlant, uprootRefund, uprootSown } from '../core/sownActions';
import { outbreakScript, roundCount, type OutbreakId } from '../core/outbreaks';
import { isBossRound, isWon, roundScript, stepRound, type Feature, type RoundEvent } from '../core/rounds';
import { isUnlocked, unlockRound } from '../core/unlocks';
import { hopTarget } from '../core/melissaFight';
import { shieldsSeeds } from '../core/cover';
import { flies } from '../core/flyers';
import { statueBlocks, statueCell } from '../core/statue';
import { NO_UPGRADES, type Upgrades } from '../core/workshop';
import { NO_JOBS } from '../core/refuge';
import { NO_RESEARCH, type ResearchId } from '../core/research';
import { clearedGlowing, glowUproot, smelterBlocks } from './smelterBot';
import { ebbIce, iceSavings } from './tideBot';
import { DEVICE_LOADOUT, caltropsMove, wheelMove } from './deviceBot';
import { isDoorOpen } from '../core/doors';
import { pushDoors, savesForDoors } from './doorBot';
import { GRENADE_LOADOUT, grenadeMove } from './rebootBot';
import { roofWall } from './roofBot';
import { seeded } from './seeded';
import type { SimResult } from './simResult';
import { sowCover } from './antiairBot';
import { coverPieces, isCovered, shelterFromDives } from './umbrellaBot';
import { setUpColumn, type Swap } from './slingshotBot';

export { seeded };
export type { SimResult };

export interface BotStyle {
  readonly name: string;
  /**
   * Cuando usa el escudo (muros): nunca; siempre que hace falta (`always`); o solo cuando el jefe anuncia el poema entero
   * (`poem`: el jugador que llega al jefe sin ningun escudo y reacciona durante el aviso).
   */
  readonly shields: 'never' | 'always' | 'poem';
  /** Columnas de disparadoras que monta, desde la 0; la siguiente es donde siembra las que fusiona. */
  readonly columns: number;
  /** Canones de cada una. */
  readonly cannons: number;
  /**
   * Brote 3 (T-039): la puerta contra lo que salta, un muro (`wall`, sin decirlo) o la disparadora mas adelantada con el
   * escudo infundido (`shooter`), cuando ya se puede infundir.
   */
  readonly door?: 'wall' | 'shooter';
  /**
   * Brote 3 (T-039, BR-05): en el combate final, ningun escudo en el carril de Brain y minas de hielo (o de fuego, si no
   * llega) donde va a caer, para descubrirlo.
   */
  readonly mines?: boolean;
  /**
   * Brote 4 (T-042): dano en area. Donde se junta un grupo de enemigos en tierra (los que muerden un muro, una oleada que
   * llega a la vez por varios carriles), siembra una mina de fuego que pille a `area` o mas, tambien en los carriles de al lado.
   */
  readonly area?: number;
  /** Las minas de `area` antes que montar sus columnas (si no, con lo que sobra tras montarlas). */
  readonly areaEarly?: boolean;
  /** Brote 5 (T-056): mira la casilla a la que saltara la estatua (`dodge`): ni siembra en ella y arranca lo que haya. */
  readonly statue?: 'dodge';
  /**
   * La ballesta (T-064): la trae desde la ronda 1 y monta una por carril, detras de sus columnas (`crossbowRow`). Sin el, no
   * la usa aunque este desbloqueada.
   */
  readonly crossbows?: boolean;
  /** Un artilugio por carril en el sitio de su ultima columna de disparadoras (T-111), que la partida trae desde la ronda 1. */
  readonly swap?: Swap;
  /** Dos antiaereas (T-118), que la partida trae desde la ronda 1 (`antiairBot.ts`). */
  readonly antiair?: boolean;
  /** El paraguas (T-119), que la partida trae desde la ronda 1: cubre donde va a caer algo (`umbrellaBot.ts`). */
  readonly umbrella?: boolean;
  /** El primer intento de un brote con derrota obligada (T-124): sin lo que aun no existe, y se acaba en el corte. */
  readonly firstTry?: boolean;
  /** Brote 12 (T-121): cuantas de sus mejores plantas tiene siempre bajo un paraguas, contra lo que suelta Dropper; en la ronda de Slammer, el doble (`shelterFromDives`). */
  readonly shelter?: number;
  /** Los ingenios de Ada (T-081): la partida trae la rueda y los abrojos y los usa en el ataque (`deviceBot.ts`). */
  readonly devices?: boolean;
  /**
   * El elemento de la primera y la segunda columna (T-088), que infunde en cuanto cada planta tiene sus canones. Sin el, fuego en
   * la primera y hielo en la segunda, y solo con todas sus columnas ya montadas.
   */
  readonly elements?: readonly [CardId, CardId];
  /** Brote 8 (T-089): contra Code Red, guarda una mina de hielo para cada bajamar (`tideBot.ts`). */
  readonly ebbIce?: boolean;
  /** Brote 9 (T-093): en la preparacion, una mina en la casilla marcada de cada puerta, para que se abra mas lejos (`doorBot.ts`). */
  readonly pushDoors?: boolean;
  /** Brote 10 (T-100): trae la granada y la lanza mientras Sasser cuenta o la guarda para cuando se levanten (`rebootBot.ts`). */
  readonly grenade?: 'now' | 'save' | 'cancel';
  /** Brote 11 (T-110): al ver la linea de luz de Blaster, un muro delante de su blanco (`roofBot.ts`). */
  readonly answersRoof?: boolean;
  /** Mira lo que pasa en las rondas: la simulacion de Sasser cuenta asi sus reinicios (T-101). */
  readonly watch?: (event: RoundEvent) => void;
  /** Lo mismo con lo que pasa en el combate: la de Slammer cuenta asi en que acaban sus picados (T-123). */
  readonly watchCombat?: (event: CombatEvent) => void;
}

/**
 * ¿Deja libre la casilla? La de la estatua dormida, siempre (ahi no se siembra); la fundida por Chernobyl y las que va a fundir
 * (T-080, `smelterBlocks`); la de una puerta abierta (T-093); con `statue: 'dodge'`, tambien la marcada, a la que saltara (T-056) o, en la pelea de Melissa, la
 * de su sombra (T-065).
 */
function keepsFree(state: MatchState, style: BotStyle, at: Cell): boolean {
  if (statueBlocks(state, at) || smelterBlocks(state, at) || isDoorOpen(state, at)) return true;
  const landing = marked(state);
  return style.statue === 'dodge' && landing !== null && landing.lane === at.lane && landing.col === at.col;
}

/** La casilla marcada a la que va a caer: la de la estatua entre rondas o la sombra de Melissa en su pelea (T-065). */
const marked = (state: MatchState): Cell | null => state.round.landing ?? hopTarget(state);

/**
 * Columna de la ballesta (T-064), con `crossbows`: la de detras de sus columnas o, si usa muros, la de despues de ellos, que
 * no se mueven de su sitio. Con los muros un paso mas adelante (y la ballesta detras) el bot perdia contra Brain: 5 de 10
 * frente a 9 de 10 sin ballestas, y sin muros la ballesta tan adelantada le costaba el Creeper (4 de 10).
 */
const crossbowColumn = (style: BotStyle): number => ownWallColumn(style) + (style.shields === 'never' ? 0 : 1);

/** Columna de los muros, sin contar con la estatua: la de detras de sus columnas. */
const ownWallColumn = (style: BotStyle): number => style.columns + 1;

/**
 * Columna de los muros del carril: la de detras de sus columnas (`ownWallColumn`) o, en el carril de la estatua dormida si esta
 * ahi o mas cerca de la salida (T-056), la de justo delante de ella: detras de la estatua las balas no llegan (MI-04) y lo que
 * muerde el muro se lo come tranquilo. -1 si la estatua esta en la columna 0.
 */
function wallColumn(state: MatchState, style: BotStyle, lane: number): number {
  const own = ownWallColumn(style);
  const statue = statueAhead(state, style);
  return statue && statue.lane === lane && statue.col <= own ? statue.col - 1 : own;
}

/**
 * Donde hay que contar con la estatua dormida (T-056): donde esta o, con `statue: 'dodge'`, durante la preparacion, donde va a
 * caer (MI-06), que es lo que importa para la ronda que viene.
 */
function statueAhead(state: MatchState, style: BotStyle): Cell | null {
  if (style.statue === 'dodge' && state.round.landing) return state.round.landing;
  return statueCell(state);
}

/** ¿Queda la columna detras de la estatua dormida, en su carril (T-056)? Ahi un muro no sirve: las balas no llegan. */
function behindStatue(state: MatchState, lane: number, col: number, style?: BotStyle): boolean {
  const statue = style ? statueAhead(state, style) : statueCell(state);
  return statue !== null && statue.lane === lane && col >= statue.col;
}

/**
 * La puerta del carril de la estatua (T-056), con `statue: 'dodge'`: en la preparacion, justo delante de donde va a caer. Si ahi
 * hay una disparadora que ya tiene elemento (y no puede llevar el escudo), la arranca para poner el muro; salvo en el combate
 * final, donde la necesita para tumbarla.
 */
function statueDoor(style: BotStyle): Move {
  return (state) => {
    const landing = state.round.landing;
    if (style.statue !== 'dodge' || !landing || landing.col < 1 || isBossRound(state.outbreak, state.round.index)) return null;
    const at = cell(landing.lane, landing.col - 1);
    const plant = plantAt(state, at);
    if (!plant || !plant.shooter.element || plant.shooter.element === 'shield') return null;
    return uprootSown(state, at);
  };
}

/** Con `statue: 'dodge'` (T-056): en la preparacion, arranca lo que haya en la casilla a la que saltara la estatua. */
function dodgeStatue(style: BotStyle): Move {
  return (state) => {
    const landing = marked(state);
    if (style.statue !== 'dodge' || !landing || isCovered(state, landing) || uprootRefund(state, landing) === null) return null;
    return uprootSown(state, landing);
  };
}

/** Carril por el que sale el jefe del brote en su ronda (Brain, por el centro). Null si la ronda no es la del jefe. */
export function bossLane(state: MatchState): number | null {
  if (!isBossRound(state.outbreak, state.round.index)) return null;
  const { boss } = outbreakScript(state.outbreak);
  return roundScript(state.outbreak, state.round.index).groups.find((group) => group.kind === boss)?.lanes[0] ?? null;
}

/** ¿Puede poner un escudo en este carril? Todos, salvo el de Brain en el combate final si juega con minas (BR-05). */
function shieldAllowed(state: MatchState, style: BotStyle, lane: number): boolean {
  return !(style.mines && bossLane(state) === lane);
}

/**
 * Lo que pide un muro delante de las disparadoras: lo que ataca desde lejos, por encima o por delante de las plantas; lo que
 * salta por encima (el Skipper, T-038); y lo que llega oculto (los Lurker, T-038), que se descubre a 4 casillas del muro y se
 * para a morderlo, a tiro de todas.
 */
const RANGED = new Set<Enemy['kind']>(['spitter', 'copycatSpitter', 'minstrel', 'elkCloner', 'lurker', 'lurkerSpitter', 'lurkerArmored', 'skipper', 'sprayer', 'spotter']);

const cell = (lane: number, col: number): Cell => ({ lane, col });

/** ¿Tiene un escudo por delante en su carril, antes de llegar a el? Entonces lo que salta se para ahi. */
function doorAhead(state: MatchState, e: Enemy): boolean {
  return state.plants[e.lane].some((sown, col) => isShield(sown) && col + 0.5 + enemyReach(e) <= e.x + 1e-6);
}

/** ¿Usa como puerta la disparadora con escudo (T-039)? Con `door: 'shooter'`, en cuanto se puede infundir el escudo. */
function shooterDoors(state: MatchState, style: BotStyle): boolean {
  return style.door === 'shooter' && isUnlocked(state, 'shieldInfuse');
}

/** ¿Le falta la puerta al carril? Con muros, el de la columna de los muros; con disparadoras con escudo, cualquier escudo. */
function doorMissing(state: MatchState, style: BotStyle, lane: number): boolean {
  if (shooterDoors(state, style)) return !state.plants[lane].some((sown, col) => isShield(sown) && !behindStatue(state, lane, col, style));
  const col = wallColumn(state, style, lane);
  return col >= 0 && !isShield(sownAt(state, cell(lane, col)));
}

/**
 * Pone la puerta del carril `lane` por delante de `x` (el que salta, o `Infinity` si es de antemano): con `door: 'shooter'`,
 * el escudo infundido en la disparadora sin elemento mas adelantada que ya tiene sus canones; si no, o si es urgente y no le
 * llega para infundirla, un muro en la columna de los muros o, si es urgente y ya la paso, en la primera libre por delante.
 * Devuelve el estado nuevo, `'wait'` si no le llega la moneda o null si no hay donde.
 */
function placeDoor(state: MatchState, style: BotStyle, lane: number, x: number, reach: number, urgent: boolean): MatchState | 'wait' | null {
  const ahead = (col: number) => col + 0.5 + reach <= x + 1e-6;
  if (shooterDoors(state, style)) {
    for (let col = BOARD.columns - 1; col >= 0; col--) {
      const plant = plantAt(state, cell(lane, col));
      if (!plant || plant.shooter.element || plant.shooter.cannons < style.cannons || !ahead(col) || behindStatue(state, lane, col, style)) continue;
      if (canPlay(state, 'shield', cell(lane, col))) return playCard(state, 'shield', cell(lane, col));
      if (!urgent) return 'wait';
      break;
    }
  }
  const wallCol = wallColumn(state, style, lane);
  const cols = urgent ? [wallCol, ...Array.from({ length: BOARD.columns }, (_, i) => BOARD.columns - 1 - i)] : [wallCol];
  const col = cols.find((c) => c >= 0 && ahead(c) && !sownAt(state, cell(lane, c)) && !keepsFree(state, style, cell(lane, c)) && !behindStatue(state, lane, c, style));
  if (col === undefined) return null;
  return canPlay(state, 'shield', cell(lane, col)) ? playCard(state, 'shield', cell(lane, col)) : 'wait';
}

/**
 * La puerta contra lo que salta (T-039): para cada Skipper o Brain que pisa el cesped sin escudo por delante, la pone ya
 * (`placeDoor`, urgente). Si no le llega la moneda, ahorra (`'wait'`).
 */
function doorMove(style: BotStyle): Move {
  return (state) => {
    if (style.shields !== 'always') return null;
    for (const e of state.enemies) {
      if (!hops(e.kind) || !onLawn(e) || doorAhead(state, e) || !shieldAllowed(state, style, e.lane)) continue;
      const next = placeDoor(state, style, e.lane, e.x, enemyReach(e), true);
      if (next) return next;
    }
    return null;
  };
}

/**
 * Minas contra Brain (T-039, BR-05): oculto, en el aire, una de hielo en la casilla donde va a caer; en tierra, si le queda
 * mas descanso que la cuenta de la mina y no tiene ninguna cerca, debajo de el. De fuego si no llega para la de hielo.
 */
function brainMines(style: BotStyle): Move {
  return (state) => {
    if (!style.mines) return null;
    const brain = state.enemies.find((e) => e.kind === 'brain');
    if (!brain || !onLawn(brain) || !brain.hop || !isHidden(brain)) return null;
    const x = isAirborne(brain) ? brain.hop.to : brain.x;
    if (!isAirborne(brain) && brain.hop.ms < MINE.countdownMs + 200) return null;
    const col = Math.floor(x);
    if (col < 0 || col >= BOARD.columns) return null;
    const near = state.plants[brain.lane].some((sown, c) => sown?.kind === 'mine' && Math.abs(c + 0.5 - x) <= MINE.detectRadius);
    if (near || sownAt(state, cell(brain.lane, col))) return null;
    for (const card of ['ice', 'fire'] as const) {
      if (canPlay(state, card, cell(brain.lane, col))) return playCard(state, card, cell(brain.lane, col));
    }
    return 'wait';
  };
}

/**
 * Dano en area (T-042): la casilla vacia delante de los muros donde una mina de fuego, al explotar dentro de
 * `MINE.countdownMs`, alcanzaria a mas enemigos en tierra (en su carril y en los de al lado), contando lo que avanzan mientras
 * tanto. La siembra si pilla a `style.area` o mas, alguien la arma ya y no hay otra mina de fuego cerca, con lo que le sobra:
 * no ahorra para ella y guarda para reponer un muro.
 */
function areaMines(style: BotStyle): Move {
  return (state) => {
    if (!style.area || !isUnlocked(state, 'fireMine')) return null;
    const targets = state.enemies.filter((e) => e.hp > 0 && onLawn(e) && !isOutOfReach(e) && !isHidden(e));
    if (targets.length < style.area) return null;
    /** Donde estara dentro de la cuenta de la mina: quieto si muerde o ataca; si no, lo que anda. */
    const ahead = (e: Enemy) => (e.attackMs !== null ? e.x : e.x - (0.25 * e.haste * MINE.countdownMs) / 1000);
    let best: { at: Cell; hits: number } | null = null;
    // Solo delante de los muros: detras estan sus columnas y la de los muros, que tiene que poder reponer.
    for (let lane = 0; lane < BOARD.lanes; lane++) {
      for (let col = ownWallColumn(style) + 1; col < BOARD.columns; col++) {
        const at = cell(lane, col);
        if (sownAt(state, at) || keepsFree(state, style, at)) continue;
        const near = (e: Enemy, x: number) => Math.hypot(x - (col + 0.5), e.lane - lane);
        const hits = targets.filter((e) => near(e, ahead(e)) <= MINE.blastRadius - 0.2).length;
        if (hits < style.area || (best && hits <= best.hits)) continue;
        // Que se arme ya: alguien llega a su radio de deteccion dentro de la cuenta.
        if (!targets.some((e) => near(e, ahead(e)) <= MINE.detectRadius)) continue;
        const counting = state.plants.some((row, l) => row.some((sown, c) => sown?.kind === 'mine' && sown.element === 'fire' && Math.hypot(c - col, l - lane) <= 1.5));
        if (!counting) best = { at, hits };
      }
    }
    if (!best) return null;
    // Con lo que sobra: no ahorra para ella y guarda para reponer un muro.
    if (style.shields === 'always' && state.balance < COSTS.fire + COSTS.shield) return null;
    return canPlay(state, 'fire', best.at) ? playCard(state, 'fire', best.at) : null;
  };
}

function canPlay(state: MatchState, card: CardId, at: Cell): boolean {
  return cardPlay(state, card, at).blocker === null;
}

/** Carriles ordenados por peligro: primero los que tienen enemigos mas adelantados. Las que vuelan (T-117) no cuentan. */
function lanesByThreat(state: MatchState): number[] {
  const nearest = (lane: number) => Math.min(Infinity, ...state.enemies.filter((e) => e.lane === lane && !flies(e.kind)).map((e) => e.x));
  return Array.from({ length: BOARD.lanes }, (_, lane) => lane).sort((a, b) => nearest(a) - nearest(b));
}

/**
 * Una accion del bot: el estado nuevo; `'wait'` si quiere hacer algo pero aun no le alcanza (ahorra: no sigue con lo de
 * menos prioridad); o null si no tiene nada que hacer.
 */
type Move = (state: MatchState) => MatchState | 'wait' | null;

function wallMoves(style: BotStyle): Move[] {
  if (style.shields === 'never') return [];
  /** La puerta de antemano, si falta y le llega: si no, sigue con lo demas (no ahorra para ella). */
  const sowWall = (state: MatchState, lane: number) => {
    if (!shieldAllowed(state, style, lane) || !doorMissing(state, style, lane)) return null;
    const next = placeDoor(state, style, lane, Infinity, 0, false);
    return next === 'wait' ? null : next;
  };
  return [
    // El jefe anuncia el poema entero: muro donde falte.
    (state) => {
      if (!state.enemies.some((e) => poemWarning(e) !== null)) return null;
      for (const lane of lanesByThreat(state)) {
        const next = sowWall(state, lane);
        if (next) return next;
      }
      return null;
    },
    // Un carril con algo que ataca de lejos.
    (state) => {
      if (style.shields !== 'always') return null;
      for (const lane of lanesByThreat(state)) {
        if (!state.enemies.some((e) => e.lane === lane && RANGED.has(e.kind) && onLawn(e))) continue;
        const next = sowWall(state, lane);
        if (next) return next;
      }
      return null;
    },
  ];
}

/** Puerta (muro o disparadora con escudo) en todos los carriles en cuanto la primera columna esta montada. */
function allWalls(style: BotStyle): Move {
  return (state) => {
    if (style.shields !== 'always') return null;
    const ready = Array.from({ length: BOARD.lanes }, (_, lane) => (plantAt(state, cell(lane, 0))?.shooter.cannons ?? 0) >= style.cannons);
    if (!ready.every(Boolean) && !isBossRound(state.outbreak, state.round.index)) return null;
    for (let lane = 0; lane < BOARD.lanes; lane++) {
      if (!doorMissing(state, style, lane) || !shieldAllowed(state, style, lane)) continue;
      const next = placeDoor(state, style, lane, Infinity, 0, false);
      if (next && next !== 'wait') return next;
    }
    return null;
  };
}

/**
 * Muro contra lo que llega oculto (T-039): con la primera columna montada (antes no hay moneda para muros), si una tropa
 * oculta pisa el cesped en un carril sin escudo, un muro en la columna de los muros; si no llega, ahorra (`'wait'`).
 */
function hiddenDoor(style: BotStyle): Move {
  return (state) => {
    if (style.shields !== 'always') return null;
    const wallCol = ownWallColumn(style);
    const ready = Array.from({ length: BOARD.lanes }, (_, lane) => (plantAt(state, cell(lane, 0))?.shooter.cannons ?? 0) >= style.cannons);
    if (!ready.every(Boolean)) return null;
    for (const lane of lanesByThreat(state)) {
      if (!shieldAllowed(state, style, lane)) continue;
      const hidden = state.enemies.some((e) => e.lane === lane && isHidden(e) && !hops(e.kind) && onLawn(e) && e.x > wallCol + 1.5);
      if (!hidden || state.plants[lane].some(isShield)) continue;
      const next = placeDoor(state, style, lane, Infinity, 0, false);
      if (next) return next;
    }
    return null;
  };
}

/** Una disparadora en la columna 0 de cada carril, los mas peligrosos primero. */
function cover(style: BotStyle): Move {
  return (state) => {
    for (const lane of lanesByThreat(state)) {
      const at = cell(lane, 0);
      if (sownAt(state, at) || keepsFree(state, style, at)) continue;
      return canPlay(state, 'shooter', at) ? playCard(state, 'shooter', at) : 'wait';
    }
    return null;
  };
}

/**
 * Monta las columnas: la primera planta a la que le faltan canones (columna a columna) recibe la de la columna de
 * fusionar, que se siembra si hace falta. Sin fusionar desbloqueado, llena las columnas con disparadoras de un canon.
 */
function build(style: BotStyle): Move {
  return (state) => {
    const feeder = style.columns;
    const fuse = isUnlocked(state, 'fuse');
    for (let col = 0; col < (fuse ? style.columns : style.columns + 1) - (style.swap ? 1 : 0); col++) {
      for (const lane of lanesByThreat(state)) {
        const at = cell(lane, col);
        const plant = plantAt(state, at);
        if (!plant) {
          if (sownAt(state, at) || keepsFree(state, style, at)) continue;
          return canPlay(state, 'shooter', at) ? playCard(state, 'shooter', at) : 'wait';
        }
        if (!fuse || plant.shooter.cannons >= Math.min(style.cannons, LIMITS.maxCannons) || smelterBlocks(state, at)) continue;
        const from = cell(lane, feeder);
        if (plantAt(state, from)) {
          if (fusionBlocker(state, from, at) === null) return fusePlants(state, from, at);
          continue;
        }
        if (sownAt(state, from) || keepsFree(state, style, from)) continue;
        return canPlay(state, 'shooter', from) ? playCard(state, 'shooter', from) : 'wait';
      }
    }
    return null;
  };
}

/** Fuego en la primera columna y hielo en la segunda (o lo que diga `elements`), cuando ya tienen sus canones. */
function infuseFront(style: BotStyle): Move {
  return (state) => {
  const [first, second] = style.elements ?? ['fire', 'ice'];
  const plan: Array<[number, CardId]> = [
    [0, first],
    [1, second],
  ];
  for (const [col, card] of plan) {
    for (let lane = 0; lane < BOARD.lanes; lane++) {
      const at = cell(lane, col);
      const plant = plantAt(state, at);
      if (!plant || plant.shooter.element || plant.shooter.cannons < style.cannons || smelterBlocks(state, at)) continue;
      if (cardPlay(state, card, at).blocker === 'locked') continue;
      return canPlay(state, card, at) ? playCard(state, card, at) : 'wait';
    }
  }
  return null;
  };
}

/**
 * La ballesta (T-064), con `crossbows`: una por carril en su columna (`crossbowColumn`), en cuanto la primera columna del
 * carril tiene sus canones. En el carril de la estatua dormida (T-056), que tapa las balas pero no el virote (BA-07), antes que
 * nada: en la primera casilla libre por detras de ella, empezando por la de la ballesta. No ahorra para ella: si no le llega,
 * sigue montando sus columnas.
 */
function crossbowRow(style: BotStyle): Move {
  return (state) => {
    if (!style.crossbows || !isUnlocked(state, 'crossbow')) return null;
    const statue = statueAhead(state, style);
    for (const lane of lanesByThreat(state)) {
      if (state.plants[lane].some((sown) => sown?.kind === 'crossbow')) continue;
      const statueLane = statue?.lane === lane;
      const ready = (plantAt(state, cell(lane, 0))?.shooter.cannons ?? 0) >= Math.min(style.cannons, LIMITS.maxCannons);
      if (!statueLane && !ready) continue;
      const first = statueLane ? Math.min(crossbowColumn(style), statue.col - 1) : crossbowColumn(style);
      const cols = statueLane ? Array.from({ length: first + 1 }, (_, i) => first - i) : [first];
      const col = cols.find((c) => c >= 0 && c < BOARD.columns && !sownAt(state, cell(lane, c)) && !keepsFree(state, style, cell(lane, c)));
      if (col !== undefined && canPlay(state, 'crossbow', cell(lane, col))) return playCard(state, 'crossbow', cell(lane, col));
    }
    return null;
  };
}

/**
 * Respuesta a una columna (T-079): en el carril de cada Brick que pisa el cesped, con `crossbows`, una ballesta en su columna o
 * en la primera libre por detras; si no la usa o ya la tiene, y el carril no tiene fuego, fuego en la disparadora sin elemento
 * mas adelantada que ya tiene sus canones. Si no le llega la moneda, ahorra para ello (`'wait'`): sin respuesta, la columna se
 * come el carril.
 */
function columnAnswer(style: BotStyle): Move {
  return (state) => {
    for (const lane of lanesByThreat(state)) {
      if (!state.enemies.some((e) => e.lane === lane && e.hp > 0 && shieldsSeeds(e.kind) && onLawn(e))) continue;
      if (style.crossbows && isUnlocked(state, 'crossbow') && !state.plants[lane].some((sown) => sown?.kind === 'crossbow')) {
        const first = Math.min(crossbowColumn(style), BOARD.columns - 1);
        const col = Array.from({ length: first + 1 }, (_, i) => first - i).find((c) => !sownAt(state, cell(lane, c)) && !keepsFree(state, style, cell(lane, c)));
        if (col !== undefined && canPlay(state, 'crossbow', cell(lane, col))) return playCard(state, 'crossbow', cell(lane, col));
      }
      if (state.plants[lane].some((sown) => sown?.kind === 'shooter' && sown.shooter.element === 'fire')) continue;
      // Con sus canones: infundida antes, ya no se le podria fusionar la de detras.
      for (let col = BOARD.columns - 1; col >= 0; col--) {
        const plant = plantAt(state, cell(lane, col));
        if (!plant || plant.shooter.element || plant.shooter.cannons < Math.min(style.cannons, LIMITS.maxCannons) || smelterBlocks(state, cell(lane, col))) continue;
        if (cardPlay(state, 'fire', cell(lane, col)).blocker === 'locked') break;
        return canPlay(state, 'fire', cell(lane, col)) ? playCard(state, 'fire', cell(lane, col)) : 'wait';
      }
    }
    return null;
  };
}

/**
 * Sube la disparadora de nivel mas bajo (de las de delante si empatan), dejando `reserve` en la caja. No la que va a fundir
 * Chernobyl (T-080).
 */
function levelLowest(reserve: number): Move {
  return (state) => {
    let best: { at: Cell; level: number; cost: number } | null = null;
    state.plants.forEach((lane, laneIndex) =>
      lane.forEach((sown, col) => {
        if (sown?.kind !== 'shooter') return;
        const at = cell(laneIndex, col);
        if (smelterBlocks(state, at)) return;
        const offer = levelUpOffer(state, at);
        if (!offer || offer.cost === null || offer.blocker === 'locked' || offer.blocker === 'max-level') return;
        if (!best || offer.level < best.level || (offer.level === best.level && offer.cost < best.cost)) best = { at, level: offer.level, cost: offer.cost };
      }),
    );
    const pick = best as { at: Cell; level: number; cost: number } | null;
    if (!pick || state.balance - pick.cost < reserve) return null;
    return levelUpPlant(state, pick.at);
  };
}

/** Lo que hace el bot en un momento: hasta unas pocas acciones, en orden de prioridad. */
export function botAct(state: MatchState, style: BotStyle): MatchState {
  const shieldsReady = style.shields !== 'never' && isUnlocked(state, 'shield');
  // El que reacciona tarde guarda en el combate final para los muros que sembrara al oir el poema: tiene la moneda, pero
  // ningun escudo puesto.
  const saving = style.shields === 'poem' && shieldsReady && isBossRound(state.outbreak, state.round.index) ? 5 * 150 : 0;
  // El de las minas guarda en el combate contra Brain para unas cuantas (T-039).
  const mining = style.mines && isBossRound(state.outbreak, state.round.index) ? 4 * 75 : 0;
  const reserve = (style.shields === 'always' && shieldsReady ? 150 : saving + mining) + (style.ebbIce ? iceSavings(state) : 0);
  const moves: Move[] = [
    (match) => (style.umbrella ? coverPieces(match, marked(match)) : null),
    ...(style.devices ? [wheelMove, caltropsMove] : []),
    (match) => (style.grenade ? grenadeMove(match, style.grenade) : null),
    ...(style.ebbIce ? [(match: MatchState) => ebbIce(match, ownWallColumn(style) + 1)] : []),
    ...(style.pushDoors ? [(match: MatchState) => pushDoors(match, style.cannons)] : []),
    (match) => (style.answersRoof ? roofWall(match, ownWallColumn(style)) : null),
    glowUproot,
    dodgeStatue(style),
    statueDoor(style),
    ...(shieldsReady ? [doorMove(style), ...wallMoves(style)] : []),
    brainMines(style),
    cover(style),
    columnAnswer(style),
    crossbowRow(style),
    ...(style.areaEarly ? [areaMines(style)] : []),
    ...(shieldsReady ? [hiddenDoor(style)] : []),
    ...(style.elements ? [infuseFront(style)] : []),
    ...(style.pushDoors ? [(match: MatchState) => savesForDoors(match, style.cannons)] : []),
    // Donde vuela algo (T-121), las dioneas van antes que las columnas y en el sitio de la ultima (en la de fusionar, su carril no montaria nada), y los paraguas, en cuanto le sobra para una planta mas.
    (match) => (style.antiair && unlockRound(match.outbreak, 'antiair') !== null ? sowCover(match, style.columns - 1, (at) => keepsFree(match, style, at)) : null),
    (match) => (style.shelter ? shelterFromDives(match, style.shelter, COSTS.shooter) : null),
    build(style),
    (match) => (style.swap ? setUpColumn(match, style.swap, style.columns - 1, lanesByThreat(match), (at) => keepsFree(match, style, at)) : null),
    (match) => (style.antiair ? sowCover(match, style.columns, (at) => keepsFree(match, style, at)) : null),
    infuseFront(style),
    ...(shieldsReady ? [allWalls(style)] : []),
    ...(style.areaEarly ? [] : [areaMines(style)]),
    levelLowest(reserve),
  ];
  let current = state;
  for (let actions = 0; actions < 6; actions++) {
    let next: MatchState | 'wait' | null = null;
    for (const move of moves) {
      next = move(current);
      if (next) break;
    }
    if (!next || next === 'wait') break;
    current = next;
  }
  return current;
}

/** Quita los escudos (muros y bloques de hielo) del carril `lane`. */
export function clearShields(state: MatchState, lane: number | null): MatchState {
  if (lane === null) return state;
  return { ...state, plants: state.plants.map((row, l) => (l === lane ? row.map((sown) => (sown && sown.kind !== 'shooter' && isShield(sown) ? null : sown)) : row)) };
}

/** Agujero por el que salen los enemigos (`SCENERY.holeX` de la vista, sin importarla). */
const HOLE_X = BOARD.columns + 0.75;
const STEP_MS = 50;
const THINK_MS = 250;
const LIMIT_MS = 60 * 60 * 1000;

/**
 * Juega el brote `outbreak` entero con el bot `style`, con las preparaciones enteras. `baseLevel`, el nivel con el que
 * nacen sus disparadoras (T-023); sin el, el 1. Con `crossbows` (T-064), la partida trae la ballesta desde la ronda 1, como
 * con el brote 6 vencido, y nada mas de lo que trae ese brote: se mide solo lo que cambia la ballesta. `upgrades`, las
 * mejoras del Taller de Ada que lleva la partida (T-073); sin ellas, la ballesta de siempre. `research`, lo investigado en la
 * mesa (T-083): con `level10`, el bot sube sus disparadoras hasta el 10.
 */
export function simulate(
  outbreak: OutbreakId,
  style: BotStyle,
  seed: number,
  baseLevel = 1,
  upgrades: Upgrades = NO_UPGRADES,
  research: readonly ResearchId[] = NO_RESEARCH,
): SimResult {
  const random = seeded(seed);
  const brought: Feature[] = [...(style.crossbows ? (['crossbow'] as const) : []), ...(style.swap ? [style.swap.gadget] : []), ...(style.antiair ? (['antiair'] as const) : []), ...(style.umbrella ? (['umbrella'] as const) : [])];
  // Lo que ensena el propio brote llega en su ronda (T-121), como en el juego.
  const carried = brought.filter((feature) => unlockRound(outbreak, feature) === null);
  const loadout = style.devices ? DEVICE_LOADOUT : style.grenade && GRENADE_LOADOUT;
  const rules = kitRules(outbreak, [], []);
  const cards = style.firstTry ? CARDS.filter((card) => !rules.barred.includes(card) && !rules.withheld.includes(card)) : CARDS;
  return playOn(createMatch(undefined, 0, outbreak, false, loadout, baseLevel, carried, upgrades, NO_JOBS, research, false, cards, style.firstTry), style, random, random);
}

/**
 * Vuelve a jugar el combate final de `result` desde que empezo su ataque, con el mismo tablero y el mismo bot (T-065): las tropas
 * salen igual en cada repeticion (`ROUND_SEED`) y solo cambian los dados del combate (`seed`), que en el brote 6 son sobre todo
 * los vuelos de Melissa. En el 9, las puertas de Nimda son dados de la ronda: con `roundSeed` cambian tambien. Null si la partida no
 * llego al combate final.
 */
export function replayBossFight(result: SimResult, style: BotStyle, seed: number, roundSeed = ROUND_SEED): SimResult | null {
  return result.bossState && playOn(result.bossState, style, seeded(roundSeed), seeded(seed));
}

/** Semilla de las rondas al repetir un combate final: las mismas tropas por los mismos carriles en cada repeticion. */
const ROUND_SEED = 7;

/**
 * Juega desde `start` hasta ganar o perder. `roundRandom` tira los dados de las rondas (por donde sale cada tropa) y
 * `combatRandom` los del combate (los saltos de carril, las copias y los vuelos de Melissa).
 */
function playOn(start: MatchState, style: BotStyle, roundRandom: () => number, combatRandom: () => number): SimResult {
  const outbreak = start.outbreak;
  const boss = outbreakScript(outbreak).boss;
  let state = start;
  let time = 0;
  let thought = -Infinity;
  let bossStart: number | null = isBossRound(outbreak, start.round.index) && start.round.phase === 'attack' ? 0 : null;
  let bossFightMs: number | null = null;
  let bossState: MatchState | null = bossStart === null ? null : start;
  let bossHpLeft: number | null = null;
  let attackStart = 0;
  const attackMs: number[] = [];
  let crushed = 0;
  let toppled = 0;
  let toppleCoins = 0;
  let bossEscaped = false;
  let guardEscaped = false;
  let bossSeen: number | null = null;
  let bossGone: number | null = null;
  let glowCleared = 0;
  let melted = 0;
  let lostInSlag = 0;
  const overloadMs: number[] = [];
  const fullest: number[] = [];
  let jets = 0;
  let sheltered = 0;
  const bossRound = roundCount(outbreak) - 1;
  while (!isDefeated(state) && !isWon(state) && !isCutShort(state) && time < LIMIT_MS) {
    if (time - thought >= THINK_MS) {
      const before = state;
      state = botAct(state, style);
      glowCleared += clearedGlowing(before, state);
      thought = time;
    }
    const round = stepRound(state, STEP_MS, HOLE_X, roundRandom);
    state = round.state;
    // BR-05: el de las minas llega al combate final sin escudos en el carril de Brain.
    if (style.mines && round.events.some((event) => event.type === 'roundStarted' && event.index === bossRound)) state = clearShields(state, bossLane(state));
    for (const event of round.events) {
      style.watch?.(event);
      if (event.type === 'attackStarted') attackStart = time;
      if (event.type === 'roundCleared') attackMs.push(time - attackStart);
      if (event.type === 'attackStarted' && event.index === bossRound) [bossStart, bossState] = [time, state];
      if (event.type === 'won' && bossStart !== null) bossFightMs = time - bossStart;
      if (event.type === 'statueLanded' && event.crushed) crushed++;
      if (event.type === 'statueLanded' && event.bounced) sheltered++;
    }
    state = stepIncome(state, STEP_MS).state;
    const fighting = state;
    // La ayuda de Boxer contra Brain se cobra en cuanto Brain se para a morder: en el juego, lo que tarda su bocadillo.
    const combat = stepAmbush(stepBoxerHelp(stepCombat(state, STEP_MS, combatRandom)), STEP_MS);
    state = claimBoxerHelp(combat.state);
    for (const event of combat.events) {
      style.watchCombat?.(event);
      if (event.type === 'enemyEscaped' && fighting.enemies.some((e) => e.id === event.enemyId && e.guard)) guardEscaped = true;
      if (event.type === 'enemyKilled') state = earn(state, enemyReward(event));
      // La estatua dormida que se vacia suelta su moneda (T-056, MI-03); tumbada, lo que faltaba por salir (T-061).
      if (event.type === 'statueRefilled') state = earn(state, event.reward);
      if (event.type === 'statueRefilled' && event.toppled) [toppled, toppleCoins] = [toppled + 1, toppleCoins + event.reward];
      if (event.type === 'enemyEscaped' && event.kind === boss) bossEscaped = true;
      if (event.type === 'flightLanded' && event.crushed) crushed++;
      if (event.type === 'meltStarted') melted++;
      if (event.type === 'jetShot') jets++;
      if (event.type === 'mountHit') sheltered++;
      if ((event.type === 'cellMolten' || event.type === 'spitLanded') && event.lost) lostInSlag++;
    }
    const { index } = state.round;
    overloadMs[index] = (overloadMs[index] ?? 0) + (state.overload ? STEP_MS : 0);
    fullest[index] = Math.max(fullest[index] ?? 0, overloadFill(state));
    // La vida del jefe en su pelea: la de la estatua dormida es la de su escudo, y no cuenta.
    const bossNow = boss && state.enemies.find((enemy) => enemy.kind === boss && !isAsleep(enemy));
    if (bossNow) bossHpLeft = bossNow.hp / enemyMaxHp(bossNow.kind);
    if (boss && bossHpLeft !== null && !bossNow && isWon(state)) bossHpLeft = 0;
    time += STEP_MS;
    if (bossNow && bossSeen === null) bossSeen = time;
    if (!bossNow && bossSeen !== null && bossGone === null) bossGone = time;
  }
  if (bossStart !== null && bossFightMs === null && isDefeated(state)) bossFightMs = time - bossStart;
  const outcome = isWon(state) ? 'won' : isDefeated(state) ? 'lost' : isCutShort(state) ? 'retreated' : 'timeout';
  return {
    outcome,
    round: state.round.index + 1,
    lives: state.lives,
    timeMs: time,
    bossFightMs,
    attackMs,
    crushed,
    toppled,
    toppleCoins,
    bossEscaped,
    guardEscaped,
    bossHpLeft,
    bossState,
    bossOnBoardMs: bossSeen === null ? null : (bossGone ?? time) - bossSeen,
    slag: state.slag,
    glowCleared,
    melted,
    lostInSlag,
    overloadMs,
    fullest,
    jets,
    sheltered,
  };
}
