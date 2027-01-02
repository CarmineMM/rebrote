/**
 * Rondas con guion (T-007). Cada ronda empieza con una preparacion (se puede sembrar, infundir, fusionar y subir
 * de nivel) y sigue con un ataque que saca sus grupos de enemigos a su hora. Acaba cuando no quedan enemigos por
 * salir ni vivos; tras la ultima, la partida esta ganada. Cada brote tiene su guion (T-018, `OUTBREAKS` de balance.ts):
 * anadir o cambiar una ronda es editar esos datos. La ultima de cada brote es el combate contra su jefe (T-008: Creeper
 * en el brote 1), un grupo mas del guion.
 */
import { BOARD, CLONE, CODE_RED, CROWD, ENEMIES, MELISSA, MORRIS, ROUND_PREP, STEALTH } from '../config/balance';
import { springAmbush } from './ambush';
import type { Cell } from './board';
import { enemyPower, isAsleep, isBoss, isDefeated, rollEnemyLevel, sneaks, spawnEnemy, type Enemy, type EnemyKind } from './combat';
import type { MatchState } from './match';
import { outbreakScript, roundCount, type OutbreakId } from './outbreaks';
import { doorCells, doorExit, doorsOpenAt, drawDoors, groupLanes, openDoors, type Door, type DoorEvent, type DoorPlan } from './doors';
import { dives } from './diveFight';
import { enterByDoors, fightsAtDoors, stepDoorFight, type DoorFightEvent } from './doorFight';
import type { MountHit } from './mounts';
import { wakeAll } from './nap';
import { awaitsReboot, stepReboot, type Reboot } from './reboot';
import { fightsByRebooting, newRebootFight, stepRebootFight, type RebootFight, type RebootFightEvent } from './rebootFight';
import { dueReinforcements, type Reinforcements } from './reinforcements';
import { enterRoof, fightsFromRoofs, stepRoof, type Perch, type RoofEvent } from './roofFight';
import { rollRunners } from './runners';
import { creditRound } from './seeds';
import { smelts, spawnSmelter } from './smelter';
import { chooseLanding, findStatue, hasStatue, landStatue, sleepsOnBoard, statueColumnAt, wakeStatue } from './statue';
import { hasTide, isLowTide, isTideEnraged, newTide, stepTide, type Tide, type TideEvent } from './tide';

/**
 * Lo que una ronda desbloquea (un concepto nuevo por ronda): sembrar disparadoras, subir de nivel, sembrar o
 * infundir cada elemento, fusionar, y el escudo en dos pasos (T-037): sembrarlo como muro (`shield`, brote 2) e
 * infundirlo en una disparadora (`shieldInfuse`, brote 3). Lo desbloqueado sigue desbloqueado en las rondas siguientes y
 * en los brotes siguientes (T-018, B-01) y, si su brote ya esta vencido, tambien en los anteriores (ES-03,
 * `carriedFeatures`).
 */
export type Feature =
  | 'shooter'
  | 'levelUp'
  | 'fireMine'
  | 'fireInfuse'
  | 'iceMine'
  | 'iceInfuse'
  | 'fuse'
  | 'shield'
  | 'shieldInfuse'
  // Arrancar una disparadora o un muro (T-046), en la ronda 4 del brote 3.
  | 'uproot'
  // Montar la ballesta (T-064), el primer artilugio de Ada, en la ronda 1 del brote 6 (BA-10).
  | 'crossbow'
  // Montar el Tirachinas (T-111). No lo desbloquea ninguna ronda: se investiga (T-113) y viene en `MatchState.carried`.
  | 'slingshot'
  // Sembrar la antiaerea (T-118), en la ronda 1 del brote 12 (T-121).
  | 'antiair'
  // Cubrir con el paraguas (T-119), en la ronda 3 del brote 12 (T-121).
  | 'umbrella';

/** Todas las `Feature`, para comprobar las que trae una partida guardada (`MatchState.carried`). Sin una, no compila. */
const FEATURE_SET: Record<Feature, true> = {
  shooter: true,
  levelUp: true,
  fireMine: true,
  fireInfuse: true,
  iceMine: true,
  iceInfuse: true,
  fuse: true,
  shield: true,
  shieldInfuse: true,
  uproot: true,
  crossbow: true,
  slingshot: true,
  antiair: true,
  umbrella: true,
};

export function isFeature(value: unknown): value is Feature {
  return typeof value === 'string' && Object.hasOwn(FEATURE_SET, value);
}

/**
 * Gritos del jefe al sacar un grupo (T-009): el de mandar a su escolta y, desde T-065, el del envio masivo de Melissa (`mail`,
 * ML-08), que suena con la corneta, antes de que salga su grupo (`shoutLeadMs`). El texto de cada uno, en cada idioma y de
 * cada jefe, esta en `<jefe>.shouts` de `src/i18n/` (T-011; el de Elk Cloner, T-026).
 */
export type BossShout = 'escort' | 'mail';

/**
 * Lo que se adelanta cada grito a la salida de su grupo: el de la escolta suena al salir; el del envio masivo de Melissa, al
 * empezar la corneta (ML-08), `MELISSA.send.hornMs` antes de que salgan sus tropas.
 */
export function shoutLeadMs(shout: BossShout): number {
  return shout === 'mail' ? MELISSA.send.hornMs : 0;
}

/**
 * Quien presenta lo nuevo en el aviso "¡YA LO TIENES!" (T-032): un personaje de la historia (`CharacterId` de
 * `view/characters/design.ts`). La regla de la historia: lo del brote 1 lo da Boxer (VT-02); las plantas y piezas nuevas
 * de los brotes siguientes las crea Patty (VT-03); los artilugios, que no son plantas, los fabrica Ada (T-062, IN-04).
 * Es un dato del guion; la vista pinta su retrato y su frase.
 */
export type Presenter = 'boxer' | 'patty' | 'ada';

/** Grupo del guion: un enemigo de `kind` por cada carril de `lanes`, todos a la vez. */
export interface RoundGroup {
  /** Milisegundos desde que empieza el ataque. Los grupos de una ronda van en orden. */
  readonly atMs: number;
  readonly kind: EnemyKind;
  readonly lanes: readonly number[];
  /**
   * Por donde sale (T-093). Sin el, por el agujero de sus carriles. `'door'`, por las puertas de la ronda: `lanes` dice cuales, desde
   * la 0. `'gap'`, por los carriles que se quedaron sin puerta (`groupLanes`).
   */
  readonly via?: 'door' | 'gap';
  /** Nivel fijo de sus enemigos (T-009: la escolta de Creeper). Sin el, al azar con los pesos de la ronda. */
  readonly level?: number;
  /** Velocidad de sus enemigos respecto a la normal, en vez de la de la ronda (T-009: la escolta va al paso de Creeper). */
  readonly haste?: number;
  /** Lo que grita el jefe al sacar el grupo (T-009: "¡ADELANTE!" al mandar a su escolta). */
  readonly shout?: BossShout;
}

/** Pesos de cada nivel de enemigo (`ENEMY_LEVELS.tables`). */
export type LevelTable = Readonly<Record<number, number>>;

export interface RoundScript {
  /**
   * Lo que se desbloquea al empezar la ronda, ya en su preparacion. Lo que ya llego desbloqueado de antes (de un brote
   * anterior, B-01) no cuenta como nuevo: ni avisa ni trae su tour.
   */
  readonly unlocks: readonly Feature[];
  /**
   * Hasta que nivel se pueden subir las disparadoras desde esta ronda (T-010: 5 desde la 2 del brote 1). Sigue el de la
   * ultima ronda que lo dijo, tambien de un brote anterior (T-018, B-01); antes de ninguna, `LIMITS.maxLevel` (pero subir
   * de nivel aun no esta desbloqueado).
   */
  readonly levelCap?: number;
  /** Con que pesos sale cada nivel de enemigo (T-009). Sin tabla, todos de nivel 1. */
  readonly levels?: LevelTable;
  /** Con que pesos sale el nivel de las copias de los Copycat (brote 2). Sin tabla, heredan el de quien las deja. */
  readonly copyLevels?: LevelTable;
  /**
   * Lo que desbloquea no sale en el aviso que hay que aceptar (T-010, A-01: la disparadora de la ronda 1 se da por
   * sabida). El aviso de una linea sale igual.
   */
  readonly quiet?: boolean;
  /**
   * Velocidad de los enemigos de la ronda respecto a la normal (T-008: Creeper los acelera en las rondas 8 y 9).
   * Sin ella, 1.
   */
  readonly haste?: number;
  /** El jefe se prepara durante esta ronda: se le ve esperando a la derecha (T-008). */
  readonly bossPreparing?: boolean;
  /**
   * Quien presenta lo que desbloquea la ronda (T-032), en vez del que toca (`unlockPresenter`): por ejemplo, Boxer en una
   * ronda del brote 2 que trae algo que no es una planta ni una pieza que haya creado Patty.
   */
  readonly presenter?: Presenter;
  /** Las puertas que se abren en el cesped (T-093): cuantas y en que columna. Sin ellas, todo sale por la derecha. */
  readonly doors?: DoorPlan;
  /** Cuando empieza a contar Sasser (T-100), en milisegundos desde que empieza el ataque. Sin ellas, no hay reinicios. */
  readonly reboots?: readonly number[];
  /** Cuando se asoma Blaster a disparar antes de su combate (T-110), en milisegundos desde que empieza el ataque. */
  readonly roofShots?: readonly number[];
  /** Oleadas que se repiten mientras el jefe siga en pie (0.44.6, `reinforcements.ts`), ademas de `groups`. */
  readonly reinforcements?: Reinforcements;
  readonly groups: readonly RoundGroup[];
}

/** Preparacion (cuenta atras antes del ataque), ataque, o partida ganada tras la ultima ronda del brote. */
export type RoundPhase = 'prep' | 'attack' | 'won';

/**
 * Un enemigo que tenia que salir cuando ya no cabia (T-042, MR-10: `CROWD.max` a la vez): espera fuera, en orden, y sale por
 * el agujero de su carril en cuanto hay sitio, con el nivel y el paso que le tocaron; si era de una puerta (`door`, T-093), por
 * ella o, si ya se cerro, por la derecha.
 */
export interface Waiting {
  readonly kind: EnemyKind;
  readonly lane: number;
  readonly level: number;
  readonly haste: number;
  readonly door: boolean;
}

/**
 * Los gusanos de Morris (T-042, MR-07): lo que lleva fuera, lo que falta para el siguiente y cuantos lleva. Corre desde que
 * sale y hasta que cae, tambien si va frenado: es una carrera contra el.
 */
export interface Brood {
  readonly sinceMs: number;
  readonly nextMs: number;
  readonly count: number;
}

export interface RoundState {
  /** Ronda en curso, empezando en 0. */
  readonly index: number;
  readonly phase: RoundPhase;
  /** En la preparacion, lo que falta para el ataque. */
  readonly prepMs: number;
  /** En el ataque, lo que lleva. */
  readonly elapsedMs: number;
  /** Grupos del guion que ya salieron. */
  readonly released: number;
  /** Lo que espera fuera a que haya sitio (T-042, `CROWD`), en el orden en que tenia que salir. */
  readonly waiting: readonly Waiting[];
  /** Los gusanos de Morris (T-042), desde que sale en el combate final; null antes y en las demas rondas. */
  readonly brood: Brood | null;
  /** La marea de Code Red (T-089), desde que sale en el combate final hasta que cae; null antes y en las demas rondas. */
  readonly tide: Tide | null;
  /**
   * La casilla en la que caera la estatua de Michelangelo al empezar el ataque (T-056, MI-06): se elige al empezar la
   * preparacion y se ve marcada mientras dura (`chooseLanding`). Null en los demas brotes, en el ataque y si ya esta despierta.
   */
  readonly landing: Cell | null;
  /** Las puertas de la ronda (T-093): marcadas desde la preparacion y abiertas en el ataque. Vacio en una ronda sin ellas. */
  readonly doors: readonly Door[];
  /** La cuenta de Sasser en marcha (T-100) y las siluetas de quienes cayeron en ella; null si no esta contando. */
  readonly reboot: Reboot | null;
  /** La pelea de Sasser (T-101), desde que sale en el combate final hasta que cae; null antes y en las demas rondas. */
  readonly rebootFight: RebootFight | null;
  /** El disparo de Blaster en una ronda antes de su combate (T-110, `roofShots`): el que viene o el que esta en marcha. En su combate, null: va en el. */
  readonly roof: Perch | null;
}

/** Lo que paso con las rondas durante un paso. La vista lo anima; el estado ya esta cambiado. */
export type RoundEvent =
  /** Acabo la preparacion (o el jugador la adelanto): empiezan a salir enemigos. */
  | { readonly type: 'attackStarted'; readonly index: number }
  /**
   * No quedan enemigos por salir ni vivos. Tras la ultima ronda del brote le sigue `won`; si no, `roundStarted`. `seeds`
   * es lo que sumo a la partida (T-020): 0 en la ultima, que da las del jefe al cobrar. `bonus`, lo que sumo ademas el
   * premio de estreno (T-047): solo en la ronda 1 de un brote con `openingBonus`; si no, 0.
   */
  | { readonly type: 'roundCleared'; readonly index: number; readonly seeds: number; readonly bonus: number }
  /** Empieza la preparacion de la ronda `index`, con lo que desbloquea y su aviso. */
  | { readonly type: 'roundStarted'; readonly index: number }
  /** Superada la ultima ronda del brote (vencido su jefe): partida ganada. */
  | { readonly type: 'won' }
  /** El jefe grita al sacar un grupo (T-009: manda a su escolta). Lo pinta la vista. */
  | { readonly type: 'shout'; readonly shout: BossShout }
  /**
   * Morris (T-042) suelta un gusano por el carril `lane` (MR-07). Si cabe, ya esta en `spawned`; si no, espera fuera
   * (`RoundState.waiting`). La vista anima que se le suelta.
   */
  | { readonly type: 'brooded'; readonly lane: number }
  /**
   * La estatua de Michelangelo (T-056) cae en `to` al empezar el ataque: salta desde `from` (MI-07) o, si `from` es null,
   * aparece (MI-01; ya esta en `spawned`). Si aplasto algo (MI-08), `crushed` es su casilla, que ya esta libre. Si reboto en un paraguas
   * (T-119), `bounced` dice en cual y lo que le queda, y `to` es a donde fue a parar.
   */
  | { readonly type: 'statueLanded'; readonly enemyId: number; readonly from: Cell | null; readonly to: Cell; readonly crushed: Cell | null; readonly bounced?: MountHit }
  /** La estatua despierta (T-056, MI-05): ya tiene su vida de despierto y camina hacia la salida. */
  | { readonly type: 'statueWoke'; readonly enemyId: number }
  /** Empieza la preparacion y se agrieta la casilla `cell`, a la que saltara la estatua al empezar el ataque (T-056, MI-06). */
  | { readonly type: 'landingMarked'; readonly cell: Cell }
  /** La marea de Code Red (T-089): sus oleadas, sus avisos y sus cambios (`tide.ts`). */
  | TideEvent
  /** Las puertas en el cesped (T-093): marcarse, levantarse, abrirse, salir alguien y cerrarse (`doors.ts`). */
  | DoorEvent
  /** La pelea de Nimda en sus puertas (T-094, `doorFight.ts`). */
  | DoorFightEvent
  /** El reinicio (T-100, `reboot.ts`): Sasser empieza a contar y, a cero, se levantan los que cayeron. En su pelea (T-101), se le cancela. */
  | RebootFightEvent
  /** Blaster en las azoteas (T-110, `roofFight.ts`): asomarse, apuntar, disparar y esconderse. */
  | RoofEvent;

export interface RoundStep {
  readonly state: MatchState;
  /** Enemigos que acaban de salir, para animar su entrada. */
  readonly spawned: readonly Enemy[];
  readonly events: readonly RoundEvent[];
}

/** Ronda `index` (desde 0) del brote `outbreak` al empezar: en su preparacion, sin enemigos fuera. */
export function createRound(outbreak: OutbreakId, index = 0): RoundState {
  if (!Number.isInteger(index) || index < 0 || index >= roundCount(outbreak)) {
    throw new Error(`Ronda invalida: ${index} del brote ${outbreak}`);
  }
  return { index, phase: 'prep', prepMs: ROUND_PREP.durationMs, elapsedMs: 0, released: 0, waiting: [], brood: null, tide: null, landing: null, doors: [], reboot: null, rebootFight: null, roof: null };
}

export function roundScript(outbreak: OutbreakId, index: number): RoundScript {
  const script = outbreakScript(outbreak).rounds[index];
  if (!script) throw new Error(`Ronda invalida: ${index} del brote ${outbreak}`);
  return script;
}

export function isWon(state: MatchState): boolean {
  return state.round.phase === 'won';
}

/** Velocidad de los enemigos que saca la ronda `index` respecto a la normal (1 si no los acelera). */
export function roundHaste(outbreak: OutbreakId, index: number): number {
  return roundScript(outbreak, index).haste ?? 1;
}

/** Grupo del guion de la ronda que saca al jefe del brote, o -1 si no lo saca. */
function bossGroupIndex(outbreak: OutbreakId, script: RoundScript): number {
  const { boss } = outbreakScript(outbreak);
  return script.groups.findIndex((group) => group.kind === boss);
}

/** ¿Saca la ronda `index` al jefe del brote? Es la del combate final (T-008). */
export function isBossRound(outbreak: OutbreakId, index: number): boolean {
  return bossGroupIndex(outbreak, roundScript(outbreak, index)) >= 0;
}

/** Ronda (desde 0) del combate contra el jefe del brote, o null si su guion no lo saca. */
export function bossRoundIndex(outbreak: OutbreakId): number | null {
  const index = outbreakScript(outbreak).rounds.findIndex((round) => bossGroupIndex(outbreak, round) >= 0);
  return index < 0 ? null : index;
}

/**
 * Primera ronda (desde 0) en la que se ve al jefe del brote: la primera que lo pone a prepararse (`bossPreparing`) o, si
 * ninguna lo hace, la de su combate. Null si su guion no lo saca. En ella cuenta Boxer que hizo el virus de verdad (T-032,
 * VT-04).
 */
export function bossFirstSeenRound(outbreak: OutbreakId): number | null {
  const index = outbreakScript(outbreak).rounds.findIndex((round) => round.bossPreparing);
  return index >= 0 ? index : bossRoundIndex(outbreak);
}

/**
 * ¿Se ve al jefe preparandose a la derecha? En las rondas que lo dicen (`bossPreparing`) y en la del combate hasta
 * que sale. Lo pinta la vista; aqui solo se decide cuando.
 */
export function isBossPreparing(state: MatchState): boolean {
  const { round, outbreak } = state;
  // La estatua de Michelangelo (T-056) ya esta en el tablero: no hay nadie preparandose a la derecha.
  // Nimda (T-094) no espera ahi: en la ronda de antes se asoma por las puertas del cesped (`doorOmen`). Blaster (T-110), por las azoteas
  // (`roofStroll`). Slammer (T-123) cruza el cielo (`slammerPass`).
  const { boss } = outbreakScript(outbreak);
  if (round.phase === 'won' || hasStatue(outbreak) || (boss && (fightsAtDoors(boss) || fightsFromRoofs(boss) || dives(boss)))) return false;
  const script = roundScript(outbreak, round.index);
  if (script.bossPreparing) return true;
  const bossGroup = bossGroupIndex(outbreak, script);
  if (bossGroup < 0) return false;
  return round.phase === 'prep' || round.released <= bossGroup;
}

/** Nivel medio de una tabla de pesos (`ENEMY_LEVELS.tables`); sin tabla, 1. */
function expectedPower(table: LevelTable | undefined): number {
  if (!table) return enemyPower(1);
  const entries = Object.entries(table).map(([level, weight]) => [Number(level), weight] as const);
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  return entries.reduce((sum, [level, weight]) => sum + (enemyPower(level) * weight) / total, 0);
}

/**
 * Lo dura que es la ronda `index` del brote, para comparar rondas y brotes (T-026: la dificultad sube de ronda en ronda y
 * el final del brote 2 es mas duro que el del brote 1): la vida que saca su guion por segundo de ataque, con la fuerza
 * media de sus niveles (o el nivel fijo de su grupo), las copias que dejan los Copycat, lo que vale el sigilo de las tropas
 * ocultas (`STEALTH.threat`, T-039) y lo que la acelera. Sin el jefe, que no tiene par. Es una medida de diseno: el juego no
 * la usa.
 */
export function roundThreat(outbreak: OutbreakId, index: number): number {
  const { groups, levels, copyLevels, haste } = roundScript(outbreak, index);
  const { boss } = outbreakScript(outbreak);
  let hp = 0;
  for (const group of groups) {
    if (group.kind === boss) continue;
    const power = group.level === undefined ? expectedPower(levels) : enemyPower(group.level);
    const copyPower = copyLevels ? expectedPower(copyLevels) : power;
    const copies = (CLONE.kinds as readonly EnemyKind[]).includes(group.kind) ? CLONE.hp * copyPower : 0;
    const hidden = sneaks(group.kind) ? STEALTH.threat : 1;
    hp += ENEMIES[group.kind].hp * (power + copies) * hidden * group.lanes.length * (group.haste ?? haste ?? 1);
  }
  const lastAt = Math.max(...groups.map((group) => group.atMs));
  return hp / (lastAt / 1000);
}

/** ¿Saca gusanos mientras vive (T-042, MR-07)? Morris. */
export function broods(kind: EnemyKind): boolean {
  return kind === 'morris';
}

/**
 * Lo que tarda Morris en soltar el siguiente gusano cuando lleva `sinceMs` fuera (T-042, MR-07): `MORRIS.brood.startEveryMs` al
 * salir, y cada vez menos, en linea recta, hasta `minEveryMs` a los `rampMs`. Con el tiempo, no con su vida.
 */
export function broodEveryMs(sinceMs: number): number {
  const { startEveryMs, minEveryMs, rampMs } = MORRIS.brood;
  const t = Math.min(1, Math.max(0, sinceMs / rampMs));
  return startEveryMs + (minEveryMs - startEveryMs) * t;
}

/** Los gusanos de Morris recien salido: el primero, a los `MORRIS.brood.firstMs`. */
export function newBrood(): Brood {
  return { sinceMs: 0, nextMs: MORRIS.brood.firstMs, count: 0 };
}

/**
 * Avanza `dtMs` los gusanos de Morris (T-042): los carriles por los que suelta uno en este paso, por turnos
 * (`MORRIS.brood.lanes`), y como queda su reloj.
 */
export function stepBrood(brood: Brood, dtMs: number): { readonly brood: Brood; readonly lanes: readonly number[] } {
  const { lanes: order } = MORRIS.brood;
  const sinceMs = brood.sinceMs + dtMs;
  let nextMs = brood.nextMs - dtMs;
  let count = brood.count;
  const lanes: number[] = [];
  while (nextMs <= 0) {
    lanes.push(order[count % order.length]);
    count++;
    nextMs += broodEveryMs(sinceMs + nextMs);
  }
  return { brood: { sinceMs, nextMs, count }, lanes };
}

/** ¿Salio ya el jefe de la ronda y no queda vivo? Entonces la ronda esta despejada aunque falten grupos (T-026). */
function bossFallen(outbreak: OutbreakId, script: RoundScript, released: number, enemies: readonly Enemy[]): boolean {
  const bossGroup = bossGroupIndex(outbreak, script);
  if (bossGroup < 0 || released <= bossGroup) return false;
  const { boss } = outbreakScript(outbreak);
  return !enemies.some((enemy) => enemy.kind === boss);
}

/** El jugador adelanta el ataque ("¡Que vengan!"): la preparacion acaba en el siguiente paso. Fuera de ella no hace nada. */
export function startAttack(state: MatchState): MatchState {
  if (state.round.phase !== 'prep' || isDefeated(state)) return state;
  return { ...state, round: { ...state.round, prepMs: 0 } };
}

/**
 * Avanza la ronda `dtMs` milisegundos: cuenta la preparacion, saca los grupos del guion a su hora (en `spawnX`, el
 * agujero de su carril, que pone la vista) y pasa a la siguiente ronda cuando la actual queda despejada. El tiempo
 * que sobra al acabar la preparacion cuenta para el ataque. No modifica el estado recibido. Sin vidas o con la
 * partida ganada no hace nada. `random` (en [0, 1), como Math.random) elige el nivel de cada enemigo (T-009), las semillas de
 * cada ronda superada (T-020) y si vuelven los recaderos del Refugio al empezar la preparacion siguiente (T-077).
 */
export function stepRound(state: MatchState, dtMs: number, spawnX: number, random: () => number = Math.random): RoundStep {
  if (isDefeated(state) || isWon(state)) return { state, spawned: [], events: [] };
  const events: RoundEvent[] = [];
  const spawned: Enemy[] = [];
  let round = state.round;
  let current = state;
  let dt = dtMs;
  /** Lo que llevaba el ataque antes de este paso; si empieza en este paso, antes de su comienzo (para los gritos que se adelantan). */
  let before = round.elapsedMs;
  if (round.phase === 'prep') {
    before = -1;
    // T-056 (MI-06): la casilla a la que saltara la estatua se marca en cuanto empieza la preparacion.
    if (round.landing === null && hasStatue(state.outbreak)) {
      round = { ...round, landing: chooseLanding(state, round.index, random) };
      if (round.landing) events.push({ type: 'landingMarked', cell: round.landing });
    }
    // T-093: las puertas de la ronda se marcan a la vez. Su casilla sale del tablero de cada momento (`doorCell`).
    const plan = roundScript(state.outbreak, round.index).doors;
    if (plan && round.doors.length === 0) {
      round = { ...round, doors: drawDoors(plan, random) };
      events.push({ type: 'doorsMarked', cells: doorCells({ ...state, round }) });
    }
    const prepMs = round.prepMs - dt;
    if (prepMs > 0) return { state: { ...state, round: { ...round, prepMs } }, spawned, events };
    dt = -prepMs;
    events.push({ type: 'attackStarted', index: round.index });
    // Al empezar el ataque, la estatua cae en su casilla: aparece o salta, y aplasta lo que haya (MI-01, MI-07 y MI-08).
    if (round.landing) {
      const landed = landStatue(current, round.landing);
      current = landed.state;
      if (!landed.from) spawned.push(landed.statue);
      events.push({ type: 'statueLanded', enemyId: landed.statue.id, from: landed.from, to: landed.to, crushed: landed.crushed ? landed.to : null, ...(landed.bounced && { bounced: landed.bounced }) });
    }
    // Las de Nimda (T-094) siguen marcadas hasta que sale el.
    round = { ...round, phase: 'attack', prepMs: 0, elapsedMs: 0, landing: null, doors: plan?.byBoss ? round.doors : openDoors(current, round.doors) };
    if (round.doors.length > 0 && !plan?.byBoss) events.push({ type: 'doorsRaised', cells: doorCells({ ...current, round }) });
  }

  const { outbreak } = state;
  const script = roundScript(outbreak, round.index);
  const { groups, levels } = script;
  /** Nivel al azar de una tropa, sin pasar del tope del brote (T-082): los grupos con nivel fijo y las copias, aparte. */
  const rollLevel = () => Math.min(outbreakScript(outbreak).troopLevelCap ?? Infinity, rollEnemyLevel(levels, random));
  const elapsedMs = round.elapsedMs + dt;
  const haste = roundHaste(outbreak, round.index);
  let released = round.released;
  let brood = round.brood;
  /** Lo que corre este paso el reloj de los gusanos de Morris: todo el paso o, si acaba de salir, desde su hora. */
  let broodMs = dt;
  /** La marea de Code Red (T-089), con su reloj, que corre como el de los gusanos de Morris. */
  let tide = round.tide;
  let tideMs = dt;
  /** Lo que corre la pelea de Nimda (T-094), la de Sasser (T-101) o la de Blaster (T-110). */
  let fightMs = dt;
  const waiting = [...round.waiting];
  const index = round.index;
  /**
   * Sale por el agujero de su carril, o por su puerta (T-093), si cabe (T-042, `CROWD`); si no, espera fuera. El jefe sale siempre. Michelangelo (T-056)
   * no sale: la estatua despierta donde esta (MI-05); solo si no estuviera, aparece ya despierta donde le tocaria.
   */
  const release = (next: Waiting) => {
    if (sleepsOnBoard(next.kind)) {
      const woken = wakeStatue(current);
      if (woken.statue) {
        current = woken.state;
        events.push({ type: 'statueWoke', enemyId: woken.statue.id });
      } else if (!findStatue(current)) {
        current = spawnEnemy(current, next.kind, next.lane, statueColumnAt(next.kind, index) + 0.5);
        spawned.push(current.enemies[current.enemies.length - 1]);
      }
      return;
    }
    // Nimda (T-094) no sale por la derecha: abre sus puertas y se asoma por una.
    if (fightsAtDoors(next.kind)) {
      current = enterByDoors({ ...current, round }, random);
      round = { ...round, doors: current.round.doors };
      spawned.push(current.enemies[current.enemies.length - 1]);
      events.push({ type: 'doorsOpened', cells: doorCells({ ...current, round }) });
      return;
    }
    // Blaster (T-110) tampoco: sale escondido en las azoteas.
    if (fightsFromRoofs(next.kind)) {
      current = enterRoof(current);
      spawned.push(current.enemies[current.enemies.length - 1]);
      return;
    }
    if (!isBoss(next.kind) && current.enemies.length >= CROWD.max) {
      waiting.push(next);
      return;
    }
    // Chernobyl (T-080) sale con su guardia de Bricks delante (CH-05): el primero de la fila, por el agujero.
    const count = current.enemies.length;
    const exit = next.door ? doorExit(round.doors, next.lane) : null;
    const x = exit ? exit.col + 0.5 : spawnX;
    current = smelts(next.kind) ? spawnSmelter(current, next.lane, spawnX) : spawnEnemy(current, next.kind, next.lane, x, undefined, next.haste, next.level);
    spawned.push(...current.enemies.slice(count));
    if (exit) events.push({ type: 'doorUsed', cell: exit, enemyId: current.enemies[count].id });
  };
  // T-026: en la ronda del jefe, cuando el jefe ya salio y cayo, los grupos que faltan (sus refuerzos) ya no salen, ni lo que
  // esperaba fuera (T-042), ni mas gusanos de Morris ni mas marea de Code Red. Con Sasser (T-101) se va su cuenta: nadie se levanta. Sin
  // Blaster (T-110) se despiertan las plantas.
  if (bossFallen(outbreak, script, released, current.enemies)) {
    released = groups.length;
    waiting.length = 0;
    brood = null;
    tide = null;
    round = { ...round, reboot: null, rebootFight: null };
    current = wakeAll(current);
  }
  // T-065 (ML-08): un grito que se adelanta a su grupo (la corneta de Melissa) suena en cuanto llega su hora, aunque el grupo aun
  // no salga. Los de la escolta suenan al salir su grupo, abajo.
  for (const group of groups.slice(released)) {
    const at = group.shout ? group.atMs - shoutLeadMs(group.shout) : null;
    if (group.shout && at !== null && at < group.atMs && at > before && at <= elapsedMs) events.push({ type: 'shout', shout: group.shout });
  }
  // T-093: las puertas se abren de par en par un poco antes de su primera tropa.
  const opensAt = round.doors.length > 0 ? doorsOpenAt(groups) : null;
  if (opensAt !== null && opensAt > before && opensAt <= elapsedMs) events.push({ type: 'doorsOpened', cells: doorCells({ ...current, round }) });
  // Lo que esperaba fuera sale antes que lo nuevo, en orden, mientras quepa. Con la marea baja (T-089) no sale nadie.
  while (waiting.length > 0 && current.enemies.length < CROWD.max && !isLowTide(tide)) {
    const next = waiting.shift() as Waiting;
    release(next);
  }
  while (released < groups.length && groups[released].atMs <= elapsedMs) {
    const group = groups[released];
    if (group.shout && shoutLeadMs(group.shout) === 0) events.push({ type: 'shout', shout: group.shout });
    for (const lane of groupLanes(group, round.doors)) {
      const level = group.level ?? rollLevel();
      release({ kind: group.kind, lane, level, haste: group.haste ?? haste, door: group.via === 'door' });
    }
    // T-042: Morris empieza a soltar gusanos en cuanto sale. Lo que tarda el primero cuenta desde su hora en el guion.
    if (broods(group.kind)) {
      brood = newBrood();
      broodMs = elapsedMs - group.atMs;
    }
    if (hasTide(group.kind)) {
      tide = newTide();
      tideMs = elapsedMs - group.atMs;
    }
    if (fightsByRebooting(group.kind)) round = { ...round, rebootFight: newRebootFight() };
    if (fightsAtDoors(group.kind) || fightsByRebooting(group.kind) || fightsFromRoofs(group.kind)) fightMs = elapsedMs - group.atMs;
    released++;
  }
  // La derrota obligada (T-124): en el primer intento, el jefe entra antes de su ronda, ademas de lo del guion.
  const ambushed = springAmbush(current, index, elapsedMs, spawnX);
  if (ambushed) {
    current = ambushed;
    spawned.push(current.enemies[current.enemies.length - 1]);
  }
  // Los gusanos de Morris (MR-07): mientras vive, uno cada poco por turnos en los cinco carriles, con los niveles de la ronda.
  if (brood) {
    const step = stepBrood(brood, broodMs);
    brood = step.brood;
    for (const lane of step.lanes) {
      events.push({ type: 'brooded', lane });
      release({ kind: MORRIS.brood.kind, lane, level: rollLevel(), haste, door: false });
    }
  }
  // La marea de Code Red (T-089): en la pleamar, una oleada cada poco por los cinco carriles, acelerada como la ronda.
  if (tide) {
    const step = stepTide(tide, tideMs, current.enemies.some(isTideEnraged));
    tide = step.tide;
    for (const event of step.events) {
      events.push(event);
      if (event.type !== 'tideWave') continue;
      for (let lane = 0; lane < BOARD.lanes; lane++) release({ kind: event.kind, lane, level: CODE_RED.level, haste, door: false });
    }
  }
  // La pelea de Nimda (T-094): sus puertas sueltan una tropa cada poco. La que no cabe no sale: no espera fuera.
  const fight = stepDoorFight({ ...current, round }, Math.min(dt, fightMs), random);
  [current, round] = [fight.state, { ...round, doors: fight.state.round.doors }];
  events.push(...fight.events);
  for (const { kind, lane } of fight.troops) {
    if (current.enemies.length < CROWD.max) release({ kind, lane, level: rollLevel(), haste, door: true });
  }
  // El reinicio de Sasser (T-100): corre su cuenta y, a cero, se levantan las siluetas. En su combate (T-101), la lleva su pelea.
  const rebooting = round.rebootFight ? stepRebootFight({ ...current, round }, Math.min(dt, fightMs), spawnX) : stepReboot({ ...current, round }, script.reboots ?? [], before, elapsedMs, spawnX);
  [current, round] = [rebooting.state, rebooting.state.round];
  events.push(...rebooting.events);
  // Los refuerzos de Sasser (0.44.6): no paran mientras siga en pie. El que no cabe no sale.
  if (script.reinforcements && !bossFallen(outbreak, script, released, current.enemies)) {
    for (const group of dueReinforcements(script.reinforcements, before, elapsedMs)) {
      for (const lane of group.lanes) if (current.enemies.length < CROWD.max) release({ kind: group.kind, lane, level: group.level ?? rollLevel(), haste, door: false });
    }
  }
  // Blaster (T-110): su turno en las azoteas. La escuadra que no cabe espera fuera; el refuerzo que no cabe no sale.
  const roofs = stepRoof({ ...current, round }, Math.min(dt, fightMs), script.roofShots ?? [], elapsedMs, random);
  [current, round] = [roofs.state, roofs.state.round];
  events.push(...roofs.events);
  for (const { kind, lane } of roofs.squad) release({ kind, lane, level: rollLevel(), haste, door: false });
  for (const { kind, lane } of roofs.troops) if (current.enemies.length < CROWD.max) release({ kind, lane, level: rollLevel(), haste, door: false });
  round = { ...round, elapsedMs, released, waiting, brood, tide };

  // La estatua dormida (T-056) no cuenta: se queda en el tablero de una ronda a la siguiente. Las siluetas (T-100), si: faltan por levantarse.
  if (released === groups.length && current.enemies.every(isAsleep) && waiting.length === 0 && !awaitsReboot(round)) {
    const standing = doorCells({ ...current, round });
    if (standing.length > 0) events.push({ type: 'doorsClosed', cells: standing });
    if (round.index + 1 < roundCount(outbreak)) {
      // T-020: la ronda superada suma sus semillas a la partida; la ultima no, que da las del jefe al cobrar.
      const credit = creditRound(current, random);
      current = credit.state;
      events.push({ type: 'roundCleared', index: round.index, seeds: credit.seeds, bonus: credit.bonus });
      round = createRound(outbreak, round.index + 1);
      current = wakeAll(current);
      // T-077: al empezar la preparacion, quiza vuelven los recaderos del Refugio (sin ellos no se gasta azar).
      current = rollRunners(current, round.index, random);
      events.push({ type: 'roundStarted', index: round.index });
    } else {
      events.push({ type: 'roundCleared', index: round.index, seeds: 0, bonus: 0 });
      round = { ...round, phase: 'won', brood: null, tide: null, doors: [], reboot: null, rebootFight: null, roof: null };
      events.push({ type: 'won' });
    }
    // T-042: la sobrecarga no pasa a la preparacion siguiente.
    current = { ...current, overload: false };
  }
  return { state: { ...current, round }, spawned, events };
}
