/**
 * Estado de la partida (`MatchState`, `createMatch`) y sus acciones puras: lo sembrado (`Plant`, `Mine`, `Wall`, `IceBlock`),
 * `playCard` (sembrar e infundir desde la bandeja) y cobrar (`earn`). Lo que se hace con lo ya sembrado (infundir arrastrando, fusionar,
 * subir de nivel, arrancar), en `sownActions.ts`. Desde T-064, tambien lo montado: los artilugios (`Crossbow`, en `gadgets.ts`, y
 * `Slingshot`, en `slingshot.ts`). Desde T-075, el reparto del Refugio con que empezo (`jobs`), y desde T-077, lo que van dando sus
 * recaderos (`runners`).
 */
import { BOARD, COSTS, LIVES, SLINGSHOT } from '../config/balance';
import { isOnBoard, type Cell } from './board';
import { newAmbush, type Ambush } from './ambush';
import { CARDS } from './cards';
import { createAntiair, type Antiair, type Jet } from './antiair';
import type { Bullet, Enemy, Grenade, Spit, Verse } from './combat';
import type { Payload } from './flyers';
import {
  createShooter,
  infuse,
  infusionCost,
  isMineElement,
  type ElementType,
  type MineElement,
  type Shooter,
} from './plants';
import { NO_BASE_LEVEL, isBaseLevel } from './baseLevel';
import { NO_UPGRADES, isUpgrades, type Upgrades } from './workshop';
import { NO_JOBS, isJobs, type Jobs } from './refuge';
import { NO_RESEARCH, healingOf, isResearchList, startingCoins, type ResearchId } from './research';
import type { Throttle } from './throttle';
import type { Boost } from './boost';
import { awake } from './nap';
import { initialBoxerHelp, type BoxerHelp } from './boxerHelp';
import { NO_RUNNERS, type Runners } from './runners';
import { FIRST_OUTBREAK, outbreakScript, type OutbreakId } from './outbreaks';
import { createCrossbow, crossbowCost, isFiringPiece, isSideKind, type Bolt, type Crossbow, type FiringPiece, type SideKind } from './gadgets';
import { loadoutSlots, type CarriedPower, type PowerSlot } from './powers';
import { createRound, type Feature, type RoundState } from './rounds';
import { infuseFeature, isUnlocked, sowFeature } from './unlocks';
import { isMountKind, mountMaxHp, mountOf, withUmbrella, type Mount, type MountKind } from './mounts';
import type { Pod } from './pods';
import { newMatchSeeds, type MatchSeeds } from './seeds';
import { createSlingshot, infusedSlingshot, type Slingshot } from './slingshot';
import { isMolten } from './smelter';
import { isDoorOpen } from './doors';
import { caltropsAt, type Caltrops, type GearWheel } from './devices';
import type { Firecracker } from './firecracker';
import { statueBlocks } from './statue';
import { extraHpOf, mineFullHp, plantFullHp, wallFullHp } from './sownHp';

/**
 * Cartas que se pueden jugar desde el HUD: la disparadora, los elementos (fuego, hielo y, desde T-024, escudo), los
 * artilugios (T-064, la ballesta; T-111, el Tirachinas), que se montan en una casilla vacia, la antiaerea (T-118) y las monturas (T-119, el
 * paraguas), que van encima de lo que dispara.
 */
export type CardId = 'shooter' | ElementType | SideKind | MountKind;

/** Disparadora sembrada: lo que es (`shooter`) y como esta en el combate. */
export interface Plant {
  readonly kind: 'shooter';
  readonly shooter: Shooter;
  readonly hp: number;
  /** Milisegundos hasta que puede volver a disparar; 0 si esta lista. */
  readonly reloadMs: number;
  /**
   * Moneda gastada en ella (T-046, AR-02): sembrarla, sus niveles y sus infusiones (tambien la mina o el muro arrastrados
   * para infundirla) y, si es una fusion, lo de las dos de origen. El nivel base no cuenta: es gratis (T-023). Es lo que
   * se recupera en parte al arrancarla (`uprootRefund`); recolocarla no lo cambia.
   */
  readonly spent: number;
  /** El impulso de recolocar con nivel (T-105), mientras dura. */
  readonly boost?: Boost;
  /** Dormida por Blaster (T-110, `nap.ts`): lo que le queda. */
  readonly napMs?: number;
  /** La vida de mas que le da lo investigado (T-128, `sownHp.ts`), por cada canon. Sin nada investigado, no esta. */
  readonly extraHp?: number;
  /** El paraguas que la cubre (T-119, `mounts.ts`). */
  readonly mount?: Mount;
}

/**
 * Elemento sembrado solo (T-004): una mina. Espera a que un enemigo entre en su radio, cuenta
 * `MINE.countdownMs` y explota. Tiene vida propia: si la destruyen antes, no explota.
 */
export interface Mine {
  readonly kind: 'mine';
  readonly element: MineElement;
  readonly hp: number;
  /** Milisegundos que le quedan al conteo; null mientras espera a un enemigo. */
  readonly fuseMs: number | null;
  /** La vida de mas que le da lo investigado (T-128, `sownHp.ts`). Sin nada investigado, no esta. */
  readonly extraHp?: number;
}

/**
 * Escudo sembrado solo (T-024): un muro. No dispara ni explota: aguanta `SHIELD.wallHp` y los enemigos lo muerden hasta
 * romperlo. Para lo que va por su carril hacia lo de detras (`isShield` en combat.ts).
 */
export interface Wall {
  readonly kind: 'wall';
  readonly hp: number;
  /** La vida de mas que le da lo investigado (T-128, `sownHp.ts`). Sin nada investigado, no esta. */
  readonly extraHp?: number;
}

/**
 * Bloque del muro de hielo (T-021, O-05): lo pone el poder, tres en una columna (`placeIceWall` en powers.ts; mas con su
 * nivel, T-022). Es un muro (bloquea el paso y, como el escudo, para lo que va hacia lo de detras: `isShield`) con la vida
 * del nivel del poder (`ICE_WALL.hp` en el nivel 1), y se derrite al acabarse `ms` (`stepCombat`). No se siembra, no se
 * arrastra ni se infunde.
 */
export interface IceBlock {
  readonly kind: 'ice';
  readonly hp: number;
  /** Su vida entera, la del nivel del poder que lo puso (T-022). */
  readonly maxHp: number;
  /** Lo que le queda antes de derretirse. */
  readonly ms: number;
}

/**
 * Lo que ocupa una casilla: una disparadora, una mina, un muro (T-024), un bloque de hielo (T-021), un artilugio montado
 * (T-064, ADR-0030: la ballesta o el Tirachinas) o una antiaerea (T-118). Los enemigos muerden todo.
 */
export type Sown = Plant | Mine | Wall | IceBlock | Crossbow | Slingshot | Antiair;

/**
 * Todo lo que forma una partida, incluido el combate. Al cambiar el nivel grafico el juego se recrea
 * con este estado, asi que lo que no este aqui se pierde (ADR-0008).
 */
export interface MatchState {
  /** Brote al que pertenece la partida (T-018): su guion de rondas, su jefe y lo que llega desbloqueado. No cambia. */
  readonly outbreak: OutbreakId;
  readonly balance: number;
  readonly lives: number;
  /** Lo sembrado por carril y columna (disparadoras y minas); null si la casilla esta vacia. */
  readonly plants: ReadonlyArray<ReadonlyArray<Sown | null>>;
  /**
   * Las casillas fundidas por Chernobyl (T-080, CH-07), en el orden en que se fundieron: ahi no se siembra ni se
   * monta, y no cabe el muro de hielo, hasta que acaba la partida (`isMolten`) o la repara recolocar. Vacio en los demas brotes.
   */
  readonly slag: readonly Cell[];
  readonly enemies: readonly Enemy[];
  readonly bullets: readonly Bullet[];
  /** Virotes de las ballestas en vuelo (T-064): atraviesan la fila de su carril. */
  readonly bolts: readonly Bolt[];
  /** Vainas de los Tirachinas en vuelo (T-111): van por encima de todo hasta reventar. */
  readonly pods: readonly Pod[];
  /** Tiros de las antiaereas en vuelo (T-118), cada uno hacia su blanco. */
  readonly jets: readonly Jet[];
  /** Escupitajos de los escupidores en vuelo (T-007). */
  readonly spits: readonly Spit[];
  /** Cargas de Dropper que caen (T-117), cada una hacia su casilla. */
  readonly payloads: readonly Payload[];
  /** Versos de los juglares en vuelo (T-025): ondas que cruzan el carril hasta el primer escudo. */
  readonly verses: readonly Verse[];
  /** Granadas lanzadas con el poder (T-021): en vuelo o contando para explotar. */
  readonly grenades: readonly Grenade[];
  /** Ruedas dentadas de Ada que ruedan por su carril (T-081). */
  readonly wheels: readonly GearWheel[];
  /**
   * Abrojos de Ada en el tablero (T-081), uno por casilla: no son lo sembrado (nadie los muerde), pero ahi no se siembra, no se
   * monta ni se recoloca mientras estan.
   */
  readonly caltrops: readonly Caltrops[];
  /** Tracas de Ada encendidas (T-120): suben, revientan y caen en chispas. No ocupan su casilla. */
  readonly firecrackers: readonly Firecracker[];
  /** A toda marcha (T-106): lo que da a todo lo que dispara y lo que le queda. Null si no esta en marcha. */
  readonly throttle: Throttle | null;
  /** Poderes que lleva la partida, en el orden del panel, con sus cargas (T-021). Vacio: sin panel. */
  readonly powers: readonly PowerSlot[];
  /**
   * Nivel con el que nace cada disparadora sembrada (T-023): el nivel base del Invernadero al empezar la partida. No
   * cambia aunque se compre otro paso con la partida a medias, asi que una guardada sigue igual al cargarla.
   */
  readonly baseLevel: number;
  /**
   * Pasos de las mejoras del Taller de Ada (T-073, EN-09): los comprados al empezar la partida. Dicen como dispara cada
   * ballesta (`crossbowStats`) y como se ve. No cambian aunque se mejore algo con la partida a medias.
   */
  readonly upgrades: Upgrades;
  /**
   * Cuantos supervivientes del Refugio trabajaban en cada oficio al empezar la partida (T-075, RF-05): lo que produce al
   * acabarla (el semillero, `seedbedYield`). No cambia aunque se cambie el reparto con la partida a medias.
   */
  readonly jobs: Jobs;
  /**
   * Lo investigado en la mesa de Patty y Ada al empezar la partida (T-083): con `level10`, el tope de nivel de toda ronda
   * es como poco el 10 (`levelCap`). No cambia aunque se investigue algo con la partida a medias.
   */
  readonly research: readonly ResearchId[];
  /**
   * Los recaderos del Refugio (T-077, `runners.ts`): la ultima preparacion en que se tiro, los regalos dados y el que espera a
   * salir. Sin nadie en los recaderos (`jobs`), nunca cambia.
   */
  readonly runners: Runners;
  /**
   * La ayuda de Boxer, en los brotes 3 y 12 (`boxerHelp.ts`): sin dar, esperando a que salga su bocadillo o ya cobrada. Una vez por
   * partida.
   */
  readonly boxerHelp: BoxerHelp;
  /**
   * Lo que la partida trae desbloqueado desde la ronda 1 por brotes posteriores ya vencidos (norma ES-03, T-037:
   * `carriedFeatures`). Se decide al empezarla y no cambia, aunque se venza otro brote con ella a medias.
   */
  readonly carried: readonly Feature[];
  /** Las cartas que lleva la partida (T-112, `matchCards`): sin una, no hay nada de lo suyo. No cambian aunque se elijan otras despues. */
  readonly cards: readonly CardId[];
  /** Ronda en curso: preparacion o ataque, y que grupos del guion ya salieron (T-007). */
  readonly round: RoundState;
  /**
   * Tiempo de ataque contado hacia el siguiente goteo de moneda (T-010): en la preparacion no corre y en el siguiente
   * ataque sigue donde iba (ver `stepIncome`).
   */
  readonly incomeMs: number;
  /**
   * Semillas de la partida (T-020): lo que llevan las rondas superadas, sin cobrar, y si el brote ya estaba vencido. Se
   * cobran al acabar (`settleSeeds`); salir al menu con la partida guardada no entrega nada.
   */
  readonly seeds: MatchSeeds;
  /**
   * Sobrecarga encendida (T-042, `OVERLOAD`): la barra se lleno y todos los enemigos, menos el jefe, avanzan mas deprisa hasta
   * que baja de `OVERLOAD.offBelow`. Lo llena que esta la barra no se guarda: sale de los enemigos (`overloadFill`). Siempre
   * false en un brote sin sobrecarga, y al empezar cada ronda.
   */
  readonly overload: boolean;
  /** La derrota obligada (T-124, `ambush.ts`) si es el primer intento de un brote que la tiene; null en las demas partidas. No cambia de una a otra. */
  readonly ambush: Ambush | null;
  /** Siguiente id libre para enemigos y balas: la vista sigue a cada uno por su id. */
  readonly nextId: number;
}

/**
 * Partida nueva del brote `outbreak`, en la preparacion de la ronda `roundIndex` (desde 0) con el tablero vacio y, si no
 * se dice otro, el saldo inicial del brote (T-018, B-02: no se trae nada de otro brote) y las monedas de inicio investigadas (T-106). El juego siempre empieza en la
 * primera ronda; empezar en otra sirve para probar lo que desbloquean las siguientes. `replay` dice si su jefe ya estaba
 * vencido: entonces las semillas dan menos (T-020, C-03). `loadout`, los poderes que trae (T-021) con su nivel (T-022),
 * que salen de la tienda y se eligen antes del brote; sin el, ninguno. `baseLevel`, el nivel con el que nacen sus
 * disparadoras (T-023); sin el, el 1. `carried`, lo que trae desbloqueado de brotes posteriores ya vencidos (ES-03,
 * `carriedFeatures`); sin el, nada. `upgrades`, las mejoras del Taller de Ada para sus ballestas (T-073); sin ellas, ninguna.
 * `jobs`, el reparto del Refugio (T-075); sin el, nadie trabaja. `research`, lo investigado en la mesa (T-083); sin ello, nada.
 * `replayed`, si el brote ya se habia vuelto a ganar (0.30.24): desde el 5, da menos que la primera vez que se repite. `cards`, las que lleva (T-112); sin ellas, todas.
 * `firstTry`, si es el primer intento de un brote con derrota obligada (T-124).
 */
export function createMatch(
  balance?: number,
  roundIndex = 0,
  outbreak: OutbreakId = FIRST_OUTBREAK,
  replay = false,
  loadout?: readonly CarriedPower[],
  baseLevel = NO_BASE_LEVEL,
  carried: readonly Feature[] = [],
  upgrades: Upgrades = NO_UPGRADES,
  jobs: Jobs = NO_JOBS,
  research: readonly ResearchId[] = NO_RESEARCH,
  replayed = false,
  cards: readonly CardId[] = CARDS,
  firstTry = false,
): MatchState {
  if (!isBaseLevel(baseLevel)) throw new Error(`Nivel base invalido: ${baseLevel}`);
  if (!isUpgrades(upgrades)) throw new Error(`Mejoras invalidas: ${JSON.stringify(upgrades)}`);
  if (!isJobs(jobs)) throw new Error(`Reparto invalido: ${JSON.stringify(jobs)}`);
  if (!isResearchList(research)) throw new Error(`Investigaciones invalidas: ${JSON.stringify(research)}`);
  const start = balance ?? outbreakScript(outbreak).startingBalance + startingCoins(research);
  assertWholeAmount(start);
  const plants = Array.from({ length: BOARD.lanes }, () => Array.from({ length: BOARD.columns }, (): Sown | null => null));
  return {
    outbreak,
    balance: start,
    lives: LIVES.start,
    plants,
    slag: [],
    enemies: [],
    bullets: [],
    bolts: [],
    pods: [],
    jets: [],
    spits: [],
    payloads: [],
    verses: [],
    grenades: [],
    wheels: [],
    caltrops: [],
    firecrackers: [],
    throttle: null,
    powers: loadoutSlots(loadout),
    baseLevel,
    upgrades: { ...upgrades },
    jobs: { ...jobs },
    research: [...research],
    runners: NO_RUNNERS,
    boxerHelp: initialBoxerHelp(outbreak, roundIndex),
    carried: [...carried],
    cards: [...cards],
    round: createRound(outbreak, roundIndex),
    incomeMs: 0,
    seeds: newMatchSeeds(replay, replayed),
    overload: false,
    ambush: firstTry ? newAmbush(outbreak) : null,
    nextId: 1,
  };
}

/** Elemento de la carta, o null si es la disparadora, un artilugio (T-064), la antiaerea (T-118) o una montura (T-119). */
export function cardElement(card: CardId): ElementType | null {
  return card === 'shooter' || isSideKind(card) || isMountKind(card) ? null : card;
}

/** Precio de la carta en el HUD: sembrarla en una casilla vacia, o infundir una disparadora de un canon. La ballesta, segun sus mejoras. */
export function cardCost(card: CardId, upgrades: Upgrades): number {
  return card === 'crossbow' ? crossbowCost(upgrades) : COSTS[card];
}

export function canAfford(balance: number, cost: number): boolean {
  return balance >= cost;
}

/** Lo que hay sembrado en la casilla (disparadora o mina), o null si esta vacia o fuera del tablero. */
export function sownAt(state: MatchState, cell: Cell): Sown | null {
  return isOnBoard(cell) ? state.plants[cell.lane][cell.col] : null;
}

/** Disparadora de la casilla, o null si esta vacia, tiene una mina o cae fuera del tablero. */
export function plantAt(state: MatchState, cell: Cell): Plant | null {
  const sown = sownAt(state, cell);
  return sown?.kind === 'shooter' ? sown : null;
}

/** Mina de la casilla, o null si no hay. */
export function mineAt(state: MatchState, cell: Cell): Mine | null {
  const sown = sownAt(state, cell);
  return sown?.kind === 'mine' ? sown : null;
}

/** Muro de la casilla (T-024), o null si no hay. */
export function wallAt(state: MatchState, cell: Cell): Wall | null {
  const sown = sownAt(state, cell);
  return sown?.kind === 'wall' ? sown : null;
}

/** Bloque de hielo de la casilla (T-021), o null si no hay. */
export function iceAt(state: MatchState, cell: Cell): IceBlock | null {
  const sown = sownAt(state, cell);
  return sown?.kind === 'ice' ? sown : null;
}

/** Ballesta de la casilla (T-064), o null si no hay. */
export function crossbowAt(state: MatchState, cell: Cell): Crossbow | null {
  const sown = sownAt(state, cell);
  return sown?.kind === 'crossbow' ? sown : null;
}

/** Tirachinas de la casilla (T-111), o null si no hay. */
export function slingshotAt(state: MatchState, cell: Cell): Slingshot | null {
  const sown = sownAt(state, cell);
  return sown?.kind === 'slingshot' ? sown : null;
}

/** Antiaerea de la casilla (T-118), o null si no hay. */
export function antiairAt(state: MatchState, cell: Cell): Antiair | null {
  const sown = sownAt(state, cell);
  return sown?.kind === 'antiair' ? sown : null;
}

/** Lo que se infunde: una disparadora o el Tirachinas (T-111), el unico artilugio que si. */
export type Infusable = Plant | Slingshot;

/** Lo que se puede infundir de la casilla, o null si no hay (tenga ya elemento o no). */
export function infusableAt(state: MatchState, cell: Cell): Infusable | null {
  return plantAt(state, cell) ?? slingshotAt(state, cell);
}

/** El elemento que lleva infundido, o null. */
export function infusedElement(piece: Infusable): ElementType | null {
  return piece.kind === 'shooter' ? piece.shooter.element : piece.element;
}

/** Lo que cuesta infundirlo desde la carta: un elemento por canon o, el Tirachinas, su precio, sea cual sea el elemento (TI-02). */
export function pieceInfusionCost(piece: Infusable, element: ElementType): number {
  return piece.kind === 'shooter' ? infusionCost(piece.shooter, element) : SLINGSHOT.infuseCost;
}

/** Lo que queda al infundirlo. `heal`, lo que cura la pasiva investigada (T-105). */
export function infusedPiece(piece: Infusable, element: ElementType, heal = 0): Infusable {
  return piece.kind === 'shooter' ? infusedPlant(piece, element, heal) : infusedSlingshot(piece, element, heal);
}

/**
 * Elemento sembrado solo en la casilla: el de la mina, o el escudo del muro (T-024). Null si es una disparadora. Es lo que
 * vale al arrastrarlo sobre una disparadora para infundirla (`elementInfusion`).
 */
export function sownElement(sown: Sown): ElementType | null {
  if (sown.kind === 'mine') return sown.element;
  return sown.kind === 'wall' ? 'shield' : null;
}

/**
 * Planta recien sembrada: vida llena y lista para disparar en cuanto tenga a quien. `spent`, lo gastado en ella (T-046): sin
 * el, lo que cuesta sembrar una disparadora. `extraHp`, la vida de mas de lo investigado (T-128): sin ella, ninguna.
 */
export function createPlant(shooter: Shooter = createShooter(), spent: number = COSTS.shooter, extraHp = 0): Plant {
  const extra = extraHp > 0 ? { extraHp } : {};
  return { kind: 'shooter', shooter, hp: plantFullHp({ shooter, ...extra }), reloadMs: 0, spent, ...extra };
}

/** Mina recien sembrada: vida llena y esperando a un enemigo. */
export function createMine(element: MineElement, extraHp = 0): Mine {
  const extra = extraHp > 0 ? { extraHp } : {};
  return { kind: 'mine', element, hp: mineFullHp(extra), fuseMs: null, ...extra };
}

/** Muro recien sembrado (T-024): vida llena. */
export function createWall(extraHp = 0): Wall {
  const extra = extraHp > 0 ? { extraHp } : {};
  return { kind: 'wall', hp: wallFullHp(extra), ...extra };
}

/** Lo que brota al sembrar el elemento solo en una casilla vacia: una mina (fuego o hielo) o un muro (escudo). */
export function createSownElement(element: ElementType, extraHp = 0): Mine | Wall {
  return isMineElement(element) ? createMine(element, extraHp) : createWall(extraHp);
}

/** La vida `hp` mas lo que se cura, `heal` en fraccion de la entera (`maxHp`), sin pasarse de ella. */
export function healedHp(hp: number, maxHp: number, heal: number): number {
  return heal > 0 ? Math.min(maxHp, hp + maxHp * heal) : hp;
}

/**
 * La disparadora infundida con `element`. Conserva su nivel y su recarga. Si su vida maxima cambia (el escudo la dobla,
 * T-024), conserva la proporcion de vida que tenia: una a media vida queda a media vida. El fuego y el hielo no cambian
 * la vida. Lo gastado en ella (T-046) sube un elemento por canon (`infusionCost`), con la carta o arrastrando una mina o un
 * muro: lo arrastrado costo un elemento al sembrarlo y se pagan los que faltan. `heal`, lo que cura ademas la pasiva
 * investigada (T-105, `healingOf`), en fraccion de su vida entera nueva. Si dormia (T-110), se despierta.
 */
export function infusedPlant(plant: Plant, element: ElementType, heal = 0): Plant {
  const shooter = infuse(plant.shooter, element);
  const maxHp = plantFullHp({ ...plant, shooter });
  const hp = (plant.hp * maxHp) / plantFullHp(plant);
  return { ...awake(plant), shooter, hp: healedHp(hp, maxHp, heal), spent: plant.spent + infusionCost(plant.shooter, element) };
}

/**
 * Por que no se puede jugar una carta en una casilla: fuera del tablero, lo que haria aun no esta desbloqueado
 * en esta ronda (T-007), casilla ocupada (para sembrar, o una mina para infundir), fundida o con una puerta abierta, disparadora que ya tiene
 * elemento, o saldo que no alcanza. Al cubrir (T-119): nada que dispare en la casilla (`no-piece`) o un paraguas entero (`covered`).
 */
export type PlayBlocker = 'off-board' | 'locked' | 'occupied' | 'molten' | 'door' | 'has-element' | 'no-piece' | 'covered' | 'insufficient-funds';

/** Lo que pasaria al soltar una carta en una casilla. */
export interface CardPlay {
  /** Sembrar en la casilla vacia, infundir la disparadora o el Tirachinas (solo cartas de elemento) o cubrir lo que dispara (T-119, el paraguas). */
  readonly action: 'sow' | 'infuse' | 'cover';
  /** Lo que se cobra: el precio de la carta al sembrar o al cubrir, `infusionCost` al infundir. */
  readonly cost: number;
  /** Por cuanto se multiplica el precio de la carta: 1 al sembrar; al infundir, los canones (D-04: "x3 = 225") o lo que pida el Tirachinas (T-111). */
  readonly multiplier: number;
  /** Por que no se puede, o null si se puede. */
  readonly blocker: PlayBlocker | null;
}

/**
 * Que pasa al soltar `card` en `cell`. La disparadora se siembra en una casilla vacia, y un artilugio (T-064) se monta en
 * una. Un elemento se siembra en una casilla vacia (mina, o muro el escudo) o se infunde en una disparadora sin elemento, y
 * cuesta un elemento por canon. Sembrar e infundir cada elemento se desbloquean por separado (T-007: el fuego solo llega
 * antes que infundirlo). Sobre la ballesta no se juega un elemento (BA-05); el Tirachinas (T-111) se infunde como una disparadora. El paraguas
 * (T-119) va encima de lo que dispara (`coverPlay`).
 */
export function cardPlay(state: MatchState, card: CardId, cell: Cell): CardPlay {
  if (isMountKind(card)) return { action: 'cover', cost: COSTS[card], multiplier: 1, blocker: coverBlocker(state, card, cell) };
  const sow = (blocker: PlayBlocker | null): CardPlay => ({ action: 'sow', cost: cardCost(card, state.upgrades), multiplier: 1, blocker });
  if (!isOnBoard(cell)) return sow('off-board');
  // El jefe que espera en el tablero (la estatua de Michelangelo, T-056; Melissa, T-065) ocupa su casilla: ahi no se siembra.
  if (statueBlocks(state, cell)) return sow('occupied');
  // Chernobyl (T-080, CH-07): en la casilla fundida no se siembra ni se monta nada.
  if (isMolten(state, cell)) return sow('molten');
  // Una puerta abierta en el cesped (T-093) ocupa la suya. Marcada, no: sembrar ahi la empuja (PU-04).
  if (isDoorOpen(state, cell)) return sow('door');
  // Mientras hay abrojos de Ada (T-081), ahi tampoco.
  if (caltropsAt(state, cell)) return sow('occupied');
  const sown = sownAt(state, cell);
  if (!sown) {
    if (!isUnlocked(state, sowFeature(card))) return sow('locked');
    return sow(canAfford(state.balance, cardCost(card, state.upgrades)) ? null : 'insufficient-funds');
  }
  const element = cardElement(card);
  const piece = infusableAt(state, cell);
  if (!element || !piece) return sow('occupied');
  const cost = pieceInfusionCost(piece, element);
  const blocker = !isUnlocked(state, infuseFeature(element))
    ? 'locked'
    : infusedElement(piece)
      ? 'has-element'
      : canAfford(state.balance, cost)
        ? null
        : 'insufficient-funds';
  return { action: 'infuse', cost, multiplier: cost / COSTS[element], blocker };
}

/**
 * Por que no se puede cubrir lo de `cell` (T-119), o null si se puede: solo lo que dispara lleva una montura. Uno gastado se cambia por uno
 * nuevo (PG-06); entero, no, que seria tirar la moneda.
 */
function coverBlocker(state: MatchState, card: MountKind, cell: Cell): PlayBlocker | null {
  if (!isOnBoard(cell)) return 'off-board';
  const piece = sownAt(state, cell);
  if (!isFiringPiece(piece)) return 'no-piece';
  if (!isUnlocked(state, card)) return 'locked';
  if ((mountOf(piece)?.hp ?? 0) >= mountMaxHp(state)) return 'covered';
  return canAfford(state.balance, COSTS[card]) ? null : 'insufficient-funds';
}

/** Lo que hace un toque (o soltar la carta arrastrada) con una carta elegida: jugarla o soltarla sin jugar. */
export type CardTap = 'play' | 'release';

/**
 * Toque con `card` elegida en `cell` (T-045, SC-01): donde se puede jugar, la juega; fuera del tablero (`cell` null) o donde
 * no se puede por cualquier motivo (ocupada, aun bloqueada, el elemento ya puesto, sin moneda), la suelta sin cobrar,
 * como el panel de nivel se cierra al tocar fuera de las plantas.
 */
export function cardTap(state: MatchState, card: CardId, cell: Cell | null): CardTap {
  return cell && cardPlay(state, card, cell).blocker === null ? 'play' : 'release';
}

/**
 * Juega la carta en la casilla (siembra, monta, infunde o cubre) y cobra su costo. La disparadora nace en el nivel base de la
 * partida (T-023) y cuesta lo mismo, igual que el Tirachinas (T-111); a la ballesta (T-064) y a la antiaerea (T-118) no les toca. No modifica el estado recibido.
 */
export function playCard(state: MatchState, card: CardId, cell: Cell): MatchState {
  const play = cardPlay(state, card, cell);
  if (play.blocker) {
    throw new Error(`No se puede jugar la carta: ${play.blocker}`);
  }
  const element = cardElement(card);
  let placed: Sown;
  if (play.action === 'cover') {
    placed = withUmbrella(sownAt(state, cell) as FiringPiece, state);
  } else if (play.action === 'infuse' && element) {
    placed = infusedPiece(infusableAt(state, cell) as Infusable, element, healingOf(state.research, 'infuse'));
  } else if (element) {
    placed = createSownElement(element, extraHpOf(state.research, isMineElement(element) ? 'mine' : 'wall'));
  } else if (card === 'crossbow') {
    placed = createCrossbow(extraHpOf(state.research, 'crossbow'));
  } else if (card === 'antiair') {
    placed = createAntiair(extraHpOf(state.research, 'antiair'));
  } else {
    placed =
      card === 'slingshot'
        ? createSlingshot(state.baseLevel, extraHpOf(state.research, 'slingshot'))
        : createPlant(createShooter(state.baseLevel), COSTS.shooter, extraHpOf(state.research, 'shooter'));
  }
  const plants = state.plants.map((lane, laneIndex) =>
    laneIndex === cell.lane ? lane.map((sown, col) => (col === cell.col ? placed : sown)) : lane,
  );
  return { ...state, balance: state.balance - play.cost, plants };
}

/** Suma moneda al saldo. Solo enteros no negativos: el juego no usa decimales. */
export function earn(state: MatchState, amount: number): MatchState {
  assertWholeAmount(amount);
  return { ...state, balance: state.balance + amount };
}

function assertWholeAmount(amount: number): void {
  if (!Number.isInteger(amount) || amount < 0) {
    throw new Error(`Cantidad de moneda invalida: ${amount}`);
  }
}
