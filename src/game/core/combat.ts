import { BOARD, BRAIN, CLONE, CREEPER, ELK_CLONER, ENEMIES, ENEMY_LEVELS, ENEMY_POWER, FIRE, HOP, ICE, MICHELANGELO, MINE, MORRIS, OVERLOAD, SHIELD, SHOOTER, STEALTH, VERSE } from '../config/balance';
import type { BoardPoint, Cell } from './board';
import type { MatchState, Mine, Sown } from './match';
import { damageMultiplier, fireRateMultiplier, plantMaxHp, type MineElement, type Shooter } from './plants';
import { compoundGrowth } from './levels';
import { hasOverload, type OutbreakId } from './outbreaks';
import { troopVariant } from './variants';

/**
 * Combate como simulacion pura por pasos (ADR-0008). `stepCombat` avanza la partida un trozo de tiempo
 * y cuenta lo que paso; la escena solo pinta el estado y anima los eventos. Todo en casillas y milisegundos.
 */

export type EnemyKind = keyof typeof ENEMIES;

/**
 * Jefes (T-008, T-026, T-039, T-042 y T-056): el de cada brote (`boss` en `OUTBREAKS`). No tienen nivel, si cruzan el jardin se
 * pierde la partida y, al caer, caen con ellos todos los demas, sin copias, y sus versos en vuelo se deshacen.
 */
export type BossKind = 'creeper' | 'elkCloner' | 'brain' | 'morris' | 'michelangelo';

export const BOSS_KINDS: readonly BossKind[] = ['creeper', 'elkCloner', 'brain', 'morris', 'michelangelo'];

/** ¿Es el jefe de un brote? */
export function isBoss(kind: EnemyKind): kind is BossKind {
  return (BOSS_KINDS as readonly EnemyKind[]).includes(kind);
}

/** Quemadura (T-004): dano por segundo mientras le quede tiempo. */
export interface Burn {
  readonly dps: number;
  /** En una bala, lo que dura al impactar; en un enemigo, lo que le queda. */
  readonly ms: number;
}

/** Ralentizacion (T-005): parte de la velocidad que pierde mientras le quede tiempo. */
export interface Slow {
  /** De 0 a 1: 0,7 es un 70 % mas lento. */
  readonly amount: number;
  /** En una bala o una mina, lo que dura al alcanzar; en un enemigo, lo que le queda. */
  readonly ms: number;
}

/**
 * Salto de carril del Creeper (T-008). Primero se agacha en su carril (`crouch`: el aviso, con el destino marcado) y
 * luego vuela al carril de destino (`air`: ya esta en `to`, pero no le dan las balas ni las minas).
 */
export interface Jump {
  readonly stage: 'crouch' | 'air';
  readonly from: number;
  readonly to: number;
  /** Lo que le queda a la etapa. */
  readonly ms: number;
  /** Lo que dura la etapa entera: con `ms`, la vista sabe por donde va (agacharse, la curva del vuelo). */
  readonly stageMs: number;
}

/**
 * Salto del Skipper (T-038) y de Brain (T-039): en tierra descansa (`rest`) y luego vuela (`air`) de `from` hacia `to`, por
 * encima de lo sembrado. `to` ya cuenta el escudo que lo para (`hopLanding`). En el aire no le dan las balas ni las minas.
 * Lo que salta, descansa y vuela cada uno es su paso (`hopGait`).
 */
export interface Hop {
  readonly stage: 'rest' | 'air';
  /**
   * En tierra, lo que le queda de descanso (`hopGait`; corre mas despacio si va frenado, y no corre mientras muerde un
   * escudo). En el aire no cuenta: avanza hasta `to`.
   */
  readonly ms: number;
  /** Del salto en curso (o del ultimo, en tierra): de donde salio y donde cae, en casillas. */
  readonly from: number;
  readonly to: number;
}

/**
 * Retirada de Morris (T-051, `MORRIS.retreat`), una sola vez, al quedarle poca vida. Primero se da la vuelta (`turn`, quieto),
 * luego retrocede de `from` a `to` (`back`), se mete bajo tierra y sale en `toLane` (`burrow`: ya esta en ese carril, como
 * Creeper en el aire, y no le dan las balas, las minas ni la granada), y al salir queda hecha (`done`): desde entonces va con
 * prisa (`Enemy.haste`). Mientras no esta hecha no muerde.
 */
export interface Retreat {
  readonly stage: 'turn' | 'back' | 'burrow' | 'done';
  /** Lo que le queda a la etapa: al darse la vuelta y bajo tierra. Al retroceder (acaba al llegar a `to`) y hecha, 0. */
  readonly ms: number;
  /** Donde empezo a retroceder y hasta donde llega, en casillas. */
  readonly from: number;
  readonly to: number;
  /** Carril en el que se retiro y al que sale bajo tierra. */
  readonly fromLane: number;
  readonly toLane: number;
}

/**
 * Recital de Elk Cloner (T-026): su reloj de versos, cuantos lleva desde el ultimo poema entero y, si esta anunciando el
 * poema entero (L-03), lo que le queda al aviso.
 */
export interface Recital {
  /** Lo que falta para su siguiente verso (o para empezar a anunciar el poema). Solo corre mientras pisa el cesped. */
  readonly ms: number;
  /** Versos de su carril desde el ultimo poema entero: con `ELK_CLONER.poemEvery`, lo siguiente es el poema. */
  readonly sung: number;
  /** Aviso del poema entero en curso: lo que le queda, o null si no lo esta anunciando. Mientras dura no avanza ni muerde. */
  readonly poemMs: number | null;
}

/**
 * La estatua de Michelangelo (T-056, `MICHELANGELO`): dormida desde que aparece en la ronda 1 hasta que su guion la despierta en
 * la ronda del combate. Dormida no anda ni ataca, las minas no la detectan y, al vaciarse, recupera la vida entera y crece
 * (`maxHp`, MI-03). Despierta, es un jefe mas: su vida entera es la de `ENEMIES.michelangelo` y ya no se recupera.
 */
export interface Statue {
  readonly awake: boolean;
  /** Su vida entera ahora: dormida, la que tenia al aparecer, mas lo que crecio cada vez que se vacio; despierta, la suya. */
  readonly maxHp: number;
  /** Las veces que se vacio dormida. */
  readonly refills: number;
}

export interface Enemy {
  readonly id: number;
  readonly kind: EnemyKind;
  /** Carril en el que esta. Al despegar de un salto (Creeper), ya es el de destino. */
  readonly lane: number;
  /** Centro del cuerpo, en casillas. Avanza hacia la izquierda, hacia x = 0. */
  readonly x: number;
  readonly hp: number;
  /**
   * Mientras ataca (muerde lo que toca o, el escupidor, escupe a distancia): milisegundos hasta el siguiente
   * mordisco o escupitajo. Null si avanza.
   */
  readonly attackMs: number | null;
  /** Quemadura activa, o null si no arde. */
  readonly burn: Burn | null;
  /** Ralentizacion activa, o null si va a su velocidad. Convive con la quemadura. */
  readonly slow: Slow | null;
  /**
   * Velocidad respecto a la de su tipo: mas de 1 si lo acelero Creeper (T-008, rondas 8 y 9 y sus copias), o Morris tras su
   * retirada (T-051, `MORRIS.retreat.rush`).
   */
  readonly haste: number;
  /**
   * Nivel (T-009): su vida y su dano crecen en compuesto con cada nivel, y mas en los que tienen premio (T-035,
   * `enemyPower`). Los jefes no tienen nivel (siempre 1: su vida y su dano son los suyos, con la fuerza de todos).
   */
  readonly level: number;
  /** Salto de carril en curso (solo el Creeper, T-008), o null. */
  readonly jump: Jump | null;
  /** Umbrales de vida de `CREEPER.jumpAt` ya gastados en saltos (solo cuenta en el Creeper). */
  readonly jumpsUsed: number;
  /**
   * Copia que dejo un copion al caer (T-025, F-01): con `CLONE.hp` de la vida y `CLONE.damage` del dano de su tipo y nivel,
   * mas pequena (`CLONE.size`), da `CLONE.reward` y no deja otra copia.
   */
  readonly clone: boolean;
  /** Recital de Elk Cloner (T-026), o null en los demas. */
  readonly recital: Recital | null;
  /** Salto del Skipper (T-038, `HOP`), o null en los que andan. */
  readonly hop: Hop | null;
  /**
   * Sigilo de las tropas del brote 3 (T-038, `STEALTH`): lo que le queda descubierta. 0, oculta: las plantas no le apuntan
   * (`isHidden`). Null en las que no se ocultan.
   */
  readonly revealMs: number | null;
  /**
   * Variante de color (T-041): el brote que la recluto, si es una tropa de un brote anterior que vuelve con otro color
   * (`troopVariant`); null en su brote de origen. Solo cambia como se ve: sus reglas y sus numeros son los de su tipo. La
   * copia de un Copycat la hereda.
   */
  readonly variant: OutbreakId | null;
  /** Retirada de Morris (T-051): null hasta que empieza, y en los demas. */
  readonly retreat: Retreat | null;
  /** La estatua de Michelangelo (T-056): dormida o despierta. Null en los demas. */
  readonly statue: Statue | null;
}

/** Lo que deja una bala infundida al impactar, ademas de su dano: la de fuego quema y la de hielo frena. */
export type BulletEffect = { readonly element: 'fire'; readonly burn: Burn } | { readonly element: 'ice'; readonly slow: Slow };

export interface Bullet {
  readonly id: number;
  readonly lane: number;
  /** Punta de la bala, en casillas. Avanza hacia la derecha. */
  readonly x: number;
  readonly damage: number;
  /** Efecto del elemento de la planta que la disparo, o null si es normal. */
  readonly effect: BulletEffect | null;
}

/**
 * Escupitajo de un escupidor (T-007). Sale del centro del escupidor y vuela hacia la izquierda por su carril hasta
 * lo primero sembrado (planta o mina) que encuentra, o hasta salir del tablero.
 */
export interface Spit {
  readonly id: number;
  readonly lane: number;
  /** En casillas. Avanza hacia la izquierda, hacia x = 0. */
  readonly x: number;
  readonly damage: number;
}

/**
 * Verso de un juglar (T-025) o de Elk Cloner (T-026): una onda que nace en el centro de quien recita y recorre su carril
 * hacia la izquierda por encima de las plantas (`VERSE.speed`). Quita `damage` a todo lo sembrado que cruza hasta el primer
 * escudo, que lo recibe y lo para (`waveReach`), o hasta salir del tablero.
 */
export interface Verse {
  readonly id: number;
  readonly lane: number;
  /** Frente de la onda, en casillas. Avanza hacia la izquierda, hacia x = 0. */
  readonly x: number;
  readonly damage: number;
  /** Quien lo recita: el Minstrel o Elk Cloner, que los suelta mas grandes. */
  readonly by: EnemyKind;
  /**
   * Un trozo del poema entero de Elk Cloner (T-026, L-03): uno por carril a la vez. No mata lo que tenia la vida entera
   * (L-04, `poemHit`).
   */
  readonly poem: boolean;
}

/**
 * Granada del poder (T-021, O-04): vuela `flightMs` hasta el centro de su casilla y, al caer, cuenta `fuseMs` y explota
 * (`GRENADE`). No ocupa la casilla ni tiene vida: los enemigos no la atacan. Lleva el dano y el alcance del nivel con que
 * se lanzo (`grenadeAt`, T-022).
 */
export interface Grenade {
  readonly id: number;
  readonly cell: Cell;
  /** Lo que le queda de vuelo; 0 en cuanto cae. */
  readonly flightMs: number;
  /** Lo que le queda para explotar desde que cae. */
  readonly fuseMs: number;
  /** Lo que quita a cada enemigo alcanzado. */
  readonly damage: number;
  /** Hasta donde alcanza, en casillas desde el centro de su casilla. */
  readonly radius: number;
}

/** Lo que paso durante un paso. La vista lo anima; la regla ya esta aplicada en el estado. */
export type CombatEvent =
  /** Una planta de N canones dispara N balas a la vez, un evento por bala. `cannon` es el canon (0 es el de arriba). */
  | { readonly type: 'shot'; readonly cell: Cell; readonly bullet: Bullet; readonly cannon: number }
  | { readonly type: 'hit'; readonly bulletId: number; readonly enemyId: number; readonly at: BoardPoint }
  | { readonly type: 'bulletGone'; readonly bulletId: number }
  | { readonly type: 'bite'; readonly enemyId: number; readonly cell: Cell }
  /** Un escupidor escupe (T-007): el escupitajo nace en su centro. */
  | { readonly type: 'spat'; readonly enemyId: number; readonly spit: Spit }
  /** Un escupitajo dio a lo sembrado en `cell` (planta o mina) y le quito vida. */
  | { readonly type: 'spitHit'; readonly spitId: number; readonly cell: Cell }
  /** Un escupitajo salio del tablero por la izquierda sin dar a nada. */
  | { readonly type: 'spitGone'; readonly spitId: number }
  /** Una disparadora o una mina se quedo sin vida (a mordiscos o a escupitajos). Una mina destruida asi no explota. */
  | { readonly type: 'plantDestroyed'; readonly cell: Cell }
  /**
   * Un enemigo se quedo sin vida. Al caer un jefe (T-008, T-026) caen tambien los demas: sus copias se desconectan.
   * `kind` dice cuanta moneda da (`ENEMIES[kind].reward`, T-009); una copia (`clone`, T-025) da `CLONE.reward`
   * (`enemyReward`).
   */
  | { readonly type: 'enemyKilled'; readonly enemyId: number; readonly kind: EnemyKind; readonly clone: boolean; readonly at: BoardPoint }
  /** Un copion cayo y dejo su copia (T-025, F-01), ya en el estado, donde estaba el. Va despues de su `enemyKilled`. */
  | { readonly type: 'cloned'; readonly parentId: number; readonly clone: Enemy }
  /** El juglar toma aire (T-025, F-04): se hincha y suelta su verso dentro de `ENEMIES.minstrel.warnMs`. */
  | { readonly type: 'verseWarned'; readonly enemyId: number }
  /** El juglar (o Elk Cloner, T-026) suelta un verso: nace en su centro. */
  | { readonly type: 'sang'; readonly enemyId: number; readonly verse: Verse }
  /** Elk Cloner (T-026, L-03) empieza a anunciar el poema entero: lo suelta dentro de `warnMs`, quieto. */
  | { readonly type: 'poemWarned'; readonly enemyId: number; readonly warnMs: number }
  /** Elk Cloner recita el poema entero: una onda por cada carril (`verses`, ya en el estado), todas desde su centro. */
  | { readonly type: 'poemRecited'; readonly enemyId: number; readonly verses: readonly Verse[] }
  /**
   * Un verso cruzo lo sembrado en `cell` y le quito vida (si lo destruyo, sigue `plantDestroyed`). Si era un escudo,
   * `blocked`: el verso se acaba ahi.
   */
  | { readonly type: 'verseHit'; readonly verseId: number; readonly cell: Cell; readonly blocked: boolean }
  /** Un verso salio del tablero por la izquierda, o se deshizo porque cayo el jefe (T-026). */
  | { readonly type: 'verseGone'; readonly verseId: number }
  /** Cruzo el borde izquierdo: resta una vida. Si es un jefe (T-008, T-026), se pierde la partida. */
  | { readonly type: 'enemyEscaped'; readonly enemyId: number; readonly lane: number; readonly kind: EnemyKind }
  /** El Creeper (T-008) cruzo un umbral de vida: se agacha para saltar y marca el carril de destino durante `warnMs`. */
  | { readonly type: 'jumpWarned'; readonly enemyId: number; readonly from: number; readonly to: number; readonly warnMs: number }
  /** El Creeper despega hacia `to` y deja sus copias (ya en el estado) en el carril que abandona. */
  | { readonly type: 'jumped'; readonly enemyId: number; readonly from: number; readonly to: number; readonly copies: readonly Enemy[] }
  /** El Creeper aterriza en `lane`. Si golpeo algo sembrado, `cell` dice donde (y si lo destruyo, sigue `plantDestroyed`). */
  | { readonly type: 'landed'; readonly enemyId: number; readonly lane: number; readonly cell: Cell | null }
  /** Un enemigo entro en el radio de la mina: empieza su conteo. */
  | { readonly type: 'mineArmed'; readonly cell: Cell }
  /** La mina exploto y dejo su casilla. `enemyIds` son los enemigos alcanzados; los que mueren llevan su `enemyKilled`. */
  | { readonly type: 'mineExploded'; readonly cell: Cell; readonly element: MineElement; readonly enemyIds: readonly number[] }
  /** La granada del poder (T-021) acabo su vuelo y cayo en su casilla: empieza a contar. */
  | { readonly type: 'grenadeLanded'; readonly grenadeId: number; readonly cell: Cell }
  /** La granada exploto. `enemyIds` son los alcanzados; los que mueren llevan su `enemyKilled`. Las plantas no reciben nada. */
  | { readonly type: 'grenadeExploded'; readonly grenadeId: number; readonly cell: Cell; readonly enemyIds: readonly number[] }
  /** Un bloque del muro de hielo (T-021) acabo su tiempo y se derritio: deja la casilla libre. */
  | { readonly type: 'iceMelted'; readonly cell: Cell }
  /** El Skipper (T-038) despega de `from` y caera en `to` (ya en `Enemy.hop`). */
  | { readonly type: 'hopped'; readonly enemyId: number; readonly from: number; readonly to: number }
  /** El Skipper cae en `x`. Si cayo delante de un escudo, empieza a morderlo. */
  | { readonly type: 'hopLanded'; readonly enemyId: number; readonly x: number }
  /**
   * Una tropa oculta (T-038) se descubre: desde ahora las plantas le apuntan. De Brain (T-039), `cause` dice que lo descubrio:
   * el escudo que lo para o la explosion de una mina o de la granada.
   */
  | { readonly type: 'revealed'; readonly enemyId: number; readonly cause?: RevealCause }
  /** Una tropa descubierta vuelve a ocultarse (LK-03): lejos de lo sembrado y sin dano, hielo ni fuego desde `STEALTH.holdMs`. */
  | { readonly type: 'concealed'; readonly enemyId: number }
  /**
   * La sobrecarga (T-042) se enciende (`active`: la barra se lleno y todos, menos el jefe, aceleran) o se apaga (bajo de
   * `OVERLOAD.offBelow`). Ya en `MatchState.overload`.
   */
  | { readonly type: 'overloaded'; readonly active: boolean }
  /**
   * Morris (T-051) llego a `MORRIS.retreat.below` de su vida: pide perdon, se da la vuelta y retrocedera de `from` a `to`.
   * Ya en `Enemy.retreat`.
   */
  | { readonly type: 'retreatStarted'; readonly enemyId: number; readonly from: number; readonly to: number }
  /** Morris acabo de retroceder y se mete bajo tierra: sale en `toLane` (ya en el estado). */
  | { readonly type: 'burrowed'; readonly enemyId: number; readonly fromLane: number; readonly toLane: number }
  /** Morris sale de la tierra en `lane`, con prisa y con `healed` de vida mas (RT-06): la retirada esta hecha. */
  | { readonly type: 'surfaced'; readonly enemyId: number; readonly lane: number; readonly healed: number }
  /**
   * La estatua dormida de Michelangelo (T-056, MI-03) se vacio: ya tiene la vida entera otra vez, `maxHp`, mas que antes, y
   * suelta `reward` monedas en `at`, como un enemigo al caer.
   */
  | { readonly type: 'statueRefilled'; readonly enemyId: number; readonly maxHp: number; readonly reward: number; readonly at: BoardPoint };

/** Lo que descubre a Brain (T-039): chocar con un escudo o la explosion de una mina o de la granada (`blast`). */
export type RevealCause = 'shield' | 'blast';

export interface CombatStep {
  readonly state: MatchState;
  readonly events: readonly CombatEvent[];
}

/** Un fotograma lento se simula en pasos de como mucho este tamano, para que nada se salte una regla. */
export const MAX_STEP_MS = 50;

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

/**
 * Dano de cada bala. El disparo entero (una bala por canon) hace el dano base de la disparadora por lo que
 * suman canones y nivel (`damageMultiplier`), repartido a partes iguales entre sus balas.
 */
export function bulletDamage(shooter: Shooter): number {
  return (SHOOTER.damage * damageMultiplier(shooter)) / shooter.cannons;
}

/**
 * Lo que deja cada bala al impactar segun el elemento de la planta. Cada semilla lleva la quemadura del disparo
 * entero (`damageMultiplier`): asi una de 3 canones, que costo 3 fuegos, quema en proporcion. Como no se acumula,
 * que las tres semillas la lleven solo importa si la primera mata y la siguiente da a otro enemigo.
 * La de hielo frena segun los canones (`ICE.bulletSlowByCannons`), siempre menos que la mina.
 */
export function bulletEffect(shooter: Shooter): BulletEffect | null {
  if (shooter.element === 'fire') {
    return { element: 'fire', burn: { dps: FIRE.burnDps * damageMultiplier(shooter), ms: FIRE.burnMs } };
  }
  if (shooter.element === 'ice') {
    return { element: 'ice', slow: { amount: ICE.bulletSlowByCannons[shooter.cannons], ms: ICE.bulletSlowMs } };
  }
  return null;
}

/** Lo que hace la explosion de la mina de cada elemento a cada enemigo alcanzado: la de fuego dana y la de hielo frena. */
export function mineBlast(element: MineElement): { readonly damage: number; readonly slow: Slow | null } {
  return element === 'fire'
    ? { damage: FIRE.blastDamage, slow: null }
    : { damage: ICE.blastDamage, slow: { amount: ICE.blastSlow, ms: ICE.blastSlowMs } };
}

/**
 * Quemadura que queda tras un impacto que quema con `incoming`. No se acumula: se queda la mas fuerte
 * y la duracion vuelve a empezar.
 */
export function refreshBurn(current: Burn | null, incoming: Burn): Burn {
  return { dps: Math.max(current?.dps ?? 0, incoming.dps), ms: incoming.ms };
}

/**
 * Ralentizacion que queda tras recibir `incoming` (de una semilla o de una mina). No se acumula: se queda la mas
 * fuerte. Si la que llega es igual o mas fuerte, la duracion vuelve a empezar; si es mas debil, la que habia sigue
 * como estaba. Asi una semilla no acorta lo que frena una mina, ni la alarga sin fin disparando sin parar.
 */
export function refreshSlow(current: Slow | null, incoming: Slow): Slow {
  return current && current.amount > incoming.amount ? current : incoming;
}

/** Aplica a un enemigo lo que deja una bala infundida al impactar. */
function applyBulletEffect(enemy: Mutable<Enemy>, effect: BulletEffect | null): void {
  if (effect?.element === 'fire') enemy.burn = refreshBurn(enemy.burn, effect.burn);
  else if (effect?.element === 'ice') enemy.slow = refreshSlow(enemy.slow, effect.slow);
}

/** Tiempo entre disparos: el base de la disparadora, mas corto con cada nivel. */
export function fireIntervalMs(shooter: Shooter): number {
  return SHOOTER.fireIntervalMs / fireRateMultiplier(shooter);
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

/** Moneda que da al caer (T-009, P-03): la de su tipo, o la de una copia (T-025). */
export function enemyReward(enemy: Pick<Enemy, 'kind' | 'clone'>): number {
  return enemy.clone ? CLONE.reward : ENEMIES[enemy.kind].reward;
}

/** Se pierde al quedarse sin vidas (D-07, provisional). Sin vidas, el combate no avanza. */
export function isDefeated(state: MatchState): boolean {
  return state.lives <= 0;
}

/** Evento de un enemigo que se quedo sin vida. */
function killed(e: Enemy): CombatEvent {
  return { type: 'enemyKilled', enemyId: e.id, kind: e.kind, clone: e.clone, at: { x: e.x, y: e.lane + 0.5 } };
}

/**
 * Lo que multiplica el nivel a la vida y al dano de nivel 1 (T-035): compuesto, un 18,5 % sobre el nivel anterior en
 * cada nivel y un 27 % en los que tienen premio (`ENEMY_LEVELS`). Nivel 1, por 1; nivel 5, por 2,11; nivel 10, por 5,29.
 * Sin la fuerza de todos (ver `enemyPower`).
 */
export function enemyLevelFactor(level: number): number {
  return compoundGrowth(level, ENEMY_LEVELS.perLevel, ENEMY_LEVELS.perMilestone);
}

/**
 * Lo que multiplica la vida y el dano de la base de su tipo un enemigo de nivel `level`: lo que da el nivel y la fuerza de
 * todos (T-010). Nivel 1, por 1,1; nivel 5, por 2,33; nivel 9, por 4,58; nivel 10, por 5,82.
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

/**
 * Dano de cada mordisco (los que muerden, tambien los jefes), escupitajo (el escupidor) o verso (el juglar, T-025), con
 * su fuerza. Una copia (T-025) quita `CLONE.damage` de lo de su tipo y nivel. De Elk Cloner (T-026), su mordisco: sus
 * versos, en `verseDamage`, y su poema, en `poemDamage`.
 */
export function enemyDamage(enemy: Pick<Enemy, 'kind' | 'level'> & { readonly clone?: boolean }): number {
  const stats = ENEMIES[enemy.kind];
  const base = stats.attack === 'spit' ? stats.spitDamage : stats.attack === 'verse' ? stats.verseDamage : stats.biteDamage;
  return base * enemyPower(powerLevel(enemy.kind, enemy.level)) * (enemy.clone ? CLONE.damage : 1);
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

/** Vida entera de lo sembrado: la de la disparadora con sus canones y su variante, la de la mina, el muro o el hielo (T-021). */
function sownFullHp(sown: Sown): number {
  if (sown.kind === 'shooter') return plantMaxHp(sown.shooter);
  if (sown.kind === 'ice') return sown.maxHp;
  return sown.kind === 'mine' ? MINE.hp : SHIELD.wallHp;
}

/**
 * Lo que quita un trozo del poema entero (T-026, L-04) a lo sembrado que cruza: su dano, salvo a lo que tenia la vida
 * entera, que se queda como poco con `ELK_CLONER.spareFraction` de ella. Castiga lo ya danado, pero no borra el tablero de
 * golpe.
 */
export function poemHit(sown: Sown, damage: number): number {
  const full = sownFullHp(sown);
  if (sown.hp < full - 1e-6) return damage;
  return Math.max(0, Math.min(damage, sown.hp - full * ELK_CLONER.spareFraction));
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

/**
 * Enemigo recien salido: avanza, sin efectos ni salto. Elk Cloner (T-026) trae su recital, con el primer verso por llegar;
 * el Skipper (T-038) y Brain (T-039), su descanso antes del primer salto; y las tropas del brote 3, su sigilo: salen
 * ocultas.
 */
function newEnemy(
  id: number,
  kind: EnemyKind,
  lane: number,
  x: number,
  hp: number,
  haste: number,
  level: number,
  variant: OutbreakId | null,
  clone = false,
): Enemy {
  const recital = kind === 'elkCloner' ? { ms: ENEMIES.elkCloner.firstVerseMs, sung: 0, poemMs: null } : null;
  const hop: Hop | null = hops(kind) ? { stage: 'rest', ms: hopGait({ kind, hp, level, clone }).restMs, from: x, to: x } : null;
  const revealMs = sneaks(kind) ? 0 : null;
  // Michelangelo que sale sin pasar por la estatua (en pruebas, o si su ronda llega sin ella) sale ya despierto.
  const statue: Statue | null = kind === 'michelangelo' ? { awake: true, maxHp: enemyMaxHp(kind), refills: 0 } : null;
  return { id, kind, lane, x, hp, attackMs: null, burn: null, slow: null, haste, level, jump: null, jumpsUsed: 0, clone, recital, hop, revealMs, variant, retreat: null, statue };
}

/** ¿Avanza a saltos (T-038, `HOP.kinds`)? El Skipper y Brain (T-039). */
export function hops(kind: EnemyKind): boolean {
  return (HOP.kinds as readonly EnemyKind[]).includes(kind);
}

/** Paso de quien avanza a saltos: casillas por salto, descanso en tierra, vuelo y el final del descanso en que se agacha. */
export interface HopGait {
  readonly length: number;
  readonly restMs: number;
  readonly airMs: number;
  readonly crouchMs: number;
}

/**
 * Paso de quien salta: el del Skipper (`HOP`, T-038) o el de Brain (`BRAIN`, T-039), que salta igual de lejos pero descansa
 * mucho mas, y en su fase 2 (BR-06) algo menos.
 */
export function hopGait(enemy: Pick<Enemy, 'kind' | 'hp' | 'level' | 'clone'>): HopGait {
  if (enemy.kind !== 'brain') return HOP;
  const phase = isEnraged(enemy) ? BRAIN.enraged : BRAIN.calm;
  return { length: BRAIN.hopLength, airMs: BRAIN.airMs, restMs: phase.restMs, crouchMs: phase.crouchMs };
}

/** ¿Llega oculto (T-038, `STEALTH.kinds`)? Las tropas del brote 3, menos el Skipper, y su jefe, Brain (T-039). */
export function sneaks(kind: EnemyKind): boolean {
  return (STEALTH.kinds as readonly EnemyKind[]).includes(kind);
}

/** ¿Esta oculto (T-038)? Las plantas no le apuntan, aunque una bala que ya va por el carril le da (LK-04). */
export function isHidden(enemy: Pick<Enemy, 'revealMs'>): boolean {
  return enemy.revealMs !== null && enemy.revealMs <= 0;
}

/**
 * Copia que deja un copion al caer (T-025, F-01): de su tipo, nivel y paso, en su sitio, con la vida llena de una copia.
 * No hereda la quemadura ni el frio: es otra. Si la tiene, hereda su variante de color (T-041).
 */
function cloneOf(parent: Enemy, id: number): Enemy {
  return newEnemy(id, parent.kind, parent.lane, parent.x, enemyMaxHp(parent.kind, parent.level, true), parent.haste, parent.level, parent.variant, true);
}

/**
 * Pone un enemigo con la vida llena en `x` de su carril. Queda el ultimo de `enemies`.
 * `hp` solo cambia en pruebas (por ejemplo, la prueba de rendimiento en desarrollo); sin ella, la vida llena de su
 * nivel. `haste` es su velocidad respecto a la de su tipo (las rondas 8 y 9 sacan enemigos acelerados, T-008),
 * `level`, su nivel (T-009; un jefe no tiene: siempre 1), y `variant`, su variante de color (T-041): sin ella, la que le toca
 * en el brote de la partida (`troopVariant`).
 */
export function spawnEnemy(
  state: MatchState,
  kind: EnemyKind,
  lane: number,
  x: number,
  hp?: number,
  haste = 1,
  level = 1,
  variant: OutbreakId | null = troopVariant(kind, state.outbreak),
): MatchState {
  if (!Number.isInteger(lane) || lane < 0 || lane >= BOARD.lanes) {
    throw new Error(`Carril invalido: ${lane}`);
  }
  if (!Number.isInteger(level) || level < 1) {
    throw new Error(`Nivel invalido: ${level}`);
  }
  const ownLevel = isBoss(kind) ? 1 : level;
  const enemy = newEnemy(state.nextId, kind, lane, x, hp ?? enemyMaxHp(kind, ownLevel), haste, ownLevel, variant);
  return { ...state, enemies: [...state.enemies, enemy], nextId: state.nextId + 1 };
}

/**
 * En el aire, a mitad de un salto (Creeper, T-008, o el Skipper, T-038): no le dan las balas ni las minas, y las plantas no
 * le apuntan.
 */
export function isAirborne(enemy: Pick<Enemy, 'jump' | 'hop'>): boolean {
  return enemy.jump?.stage === 'air' || enemy.hop?.stage === 'air';
}

/** Bajo tierra, a mitad de su retirada (Morris, T-051): pasa de un carril a otro. */
export function isBuried(enemy: Pick<Enemy, 'retreat'>): boolean {
  return enemy.retreat?.stage === 'burrow';
}

/**
 * Fuera de alcance: en el aire (`isAirborne`) o bajo tierra (`isBuried`). No le dan las balas, no lo detectan ni le alcanzan
 * las minas ni la granada, las plantas no le apuntan y el muro de hielo no lo mueve.
 */
export function isOutOfReach(enemy: Pick<Enemy, 'jump' | 'hop' | 'retreat'>): boolean {
  return isAirborne(enemy) || isBuried(enemy);
}

/**
 * ¿Le alcanza la explosion de la granada (T-021)? Si esta vivo, en el suelo (a Creeper en el aire no, como a las minas, ni a
 * Morris bajo tierra) y a su alcance (`radius`, el de su nivel) o menos del centro de su casilla, en cualquier carril.
 */
export function grenadeReaches(grenade: Pick<Grenade, 'cell' | 'radius'>, enemy: Enemy): boolean {
  return enemy.hp > 0 && !isOutOfReach(enemy) && distanceToCell(enemy, grenade.cell) <= grenade.radius;
}

/**
 * Su vida llena: la de su tipo y nivel, y si es una copia; la estatua de Michelangelo (T-056), la suya de ahora, que crece cada
 * vez que se vacia dormida.
 */
export function enemyFullHp(enemy: Pick<Enemy, 'kind' | 'level' | 'clone'> & { readonly statue?: Statue | null }): number {
  return enemy.statue?.maxHp ?? enemyMaxHp(enemy.kind, enemy.level, enemy.clone);
}

/** Fraccion de su vida llena (`enemyFullHp`) que le queda. */
export function hpFraction(enemy: Pick<Enemy, 'kind' | 'hp' | 'level' | 'clone'> & { readonly statue?: Statue | null }): number {
  return enemy.hp / enemyFullHp(enemy);
}

/**
 * ¿Es la estatua dormida de Michelangelo (T-056)? No anda ni ataca, las minas no la detectan (MI-13), al vaciarse recupera la
 * vida (MI-03), no cuenta para acabar la ronda y solo es blanco de las plantas durante el ataque.
 */
export function isAsleep(enemy: Pick<Enemy, 'statue'>): boolean {
  return enemy.statue != null && !enemy.statue.awake;
}

/**
 * Vida entera de la estatua dormida al vaciarse con `shooters` disparadoras sembradas (MI-03): la que tenia, `maxHp`, con un
 * `MICHELANGELO.sleep.growthPerPlant` mas por cada una.
 */
export function refilledMaxHp(maxHp: number, shooters: number): number {
  return maxHp * (1 + MICHELANGELO.sleep.growthPerPlant * shooters);
}

/** Vida de la estatua de Michelangelo al aparecer, con la fuerza de todos (T-010). */
export function statueSleepHp(): number {
  return MICHELANGELO.sleep.hp * enemyPower(1);
}

/**
 * Fase 2 de un jefe. Creeper (T-008): con la mitad de la vida o menos salta mas a menudo, avisa menos y deja mas copias.
 * Brain (T-039, BR-06): con la mitad o menos descansa menos entre saltos.
 */
export function isEnraged(enemy: Pick<Enemy, 'kind' | 'hp' | 'level' | 'clone'>): boolean {
  if (enemy.kind === 'creeper') return hpFraction(enemy) <= CREEPER.enragedBelow;
  if (enemy.kind === 'brain') return hpFraction(enemy) <= BRAIN.enragedBelow;
  return false;
}

/** Umbrales de salto (`CREEPER.jumpAt`) que ya cruzo con la vida que le queda. */
export function jumpsCrossed(enemy: Enemy): number {
  const fraction = hpFraction(enemy);
  return CREEPER.jumpAt.filter((threshold) => fraction <= threshold).length;
}

/**
 * ¿Tiene la planta de la casilla a quien disparar? Un enemigo vivo de su carril, por delante de ella
 * y que ya pisa el tablero. A los que ya la pasaron no les dispara, ni a los que estan en el aire o bajo tierra (T-051) ni a
 * los ocultos (T-038). La estatua dormida de Michelangelo (T-056), solo durante el ataque (`attacking`): en la preparacion no
 * hay a quien disparar.
 */
export function hasTarget(enemies: readonly Enemy[], cell: Cell, attacking = true): boolean {
  const plantX = cell.col + 0.5;
  return enemies.some(
    (e) => e.lane === cell.lane && e.hp > 0 && e.x > plantX && onLawn(e) && !isOutOfReach(e) && !isHidden(e) && (attacking || !isAsleep(e)),
  );
}

/** Ya pisa el cesped: las plantas le pueden disparar (y el escupidor y el juglar pueden pararse a atacar). */
export function onLawn(enemy: Enemy): boolean {
  return enemyFront(enemy) <= BOARD.columns;
}

/**
 * Lo que llena la barra de sobrecarga (T-042, MR-05): los enemigos vivos que pisan el cesped, tambien las copias y los ocultos.
 * El jefe no cuenta. Los que esperan fuera por el tope (`CROWD`) tampoco: aun no estan.
 */
export function overloadCount(enemies: readonly Enemy[]): number {
  return enemies.filter((e) => e.hp > 0 && !isBoss(e.kind) && onLawn(e)).length;
}

/** Lo llena que esta la barra de sobrecarga (T-042), de 0 a 1: llena con `OVERLOAD.fullAt`. Siempre 0 en un brote sin ella. */
export function overloadFill(state: Pick<MatchState, 'outbreak' | 'enemies'>): number {
  if (!hasOverload(state.outbreak)) return 0;
  return Math.min(1, overloadCount(state.enemies) / OVERLOAD.fullAt);
}

/**
 * ¿Esta encendida la sobrecarga tras un paso con la barra en `fill`? Se enciende al llenarse y, encendida, se apaga al bajar
 * de `OVERLOAD.offBelow` (MR-04: con ese margen no parpadea).
 */
export function nextOverload(active: boolean, fill: number): boolean {
  return active ? fill >= OVERLOAD.offBelow : fill >= 1;
}

/**
 * Lo que la sobrecarga (T-042) multiplica lo que avanza un enemigo de `kind`: `OVERLOAD.haste` si esta encendida (MR-03), salvo
 * al jefe (MR-05); si no, 1. Se suma a su acelerado (`Enemy.haste`) multiplicando, y el hielo lo frena sobre eso.
 */
export function overloadHaste(overload: boolean, kind: EnemyKind): number {
  return overload && !isBoss(kind) ? OVERLOAD.haste : 1;
}

/**
 * Avanza el combate `dtMs` milisegundos. No modifica el estado recibido. `random` (en [0, 1), como Math.random) elige
 * el carril al que salta el Creeper (T-008); se inyecta para poder testearlo.
 */
export function stepCombat(state: MatchState, dtMs: number, random: () => number = Math.random): CombatStep {
  const events: CombatEvent[] = [];
  let current = state;
  let remaining = dtMs;
  while (remaining > 0 && !isDefeated(current)) {
    const dt = Math.min(remaining, MAX_STEP_MS);
    current = substep(current, dt, events, random);
    remaining -= dt;
  }
  return { state: current, events };
}

/**
 * Un paso: primero arden, se mueven y atacan los enemigos (muerden, escupen o recitan, mas despacio si estan ralentizados;
 * el Creeper, ademas, salta de carril, y Elk Cloner recita sus versos y su poema entero); luego vuelan los escupitajos y los
 * versos; despues cuentan y explotan las minas, vuelan las balas, los copiones caidos dejan su copia y al final disparan
 * las plantas. Si cae un jefe, caen con el los demas enemigos, sin copias, y los versos en vuelo se deshacen (T-026).
 */
function substep(state: MatchState, dtMs: number, events: CombatEvent[], random: () => number): MatchState {
  const plants = state.plants.map((lane) => [...lane]);
  // Muro de hielo (T-021): cada bloque se derrite al acabar su tiempo y deja la casilla libre antes de que nadie lo muerda.
  meltIce(plants, dtMs, events);
  let lives = state.lives;
  let nextId = state.nextId;
  const newId = () => nextId++;
  /** Copias que deja el Creeper al despegar: entran en juego despues de mover a los demas. */
  const copies: Enemy[] = [];
  let bossDown = false;
  /** Copiones que cayeron en este paso (T-025): dejan su copia al final, si el jefe no cayo con ellos. */
  const fallen: Enemy[] = [];
  /** A quien alcanzo la explosion de una mina o de la granada, y lo que lo descubre (Brain, T-039, BR-04). */
  const blasted = new Map<number, number>();
  /**
   * La estatua dormida de Michelangelo (T-056) se vacio: vuelve llena, con un poco mas por cada disparadora sembrada ahora
   * mismo, y suelta su moneda (MI-03).
   */
  const refill = (e: Mutable<Enemy>) => {
    const statue = e.statue as Statue;
    const shooters = plants.reduce((sum, lane) => sum + lane.filter((sown) => sown?.kind === 'shooter').length, 0);
    const maxHp = refilledMaxHp(statue.maxHp, shooters);
    e.hp = maxHp;
    e.statue = { ...statue, maxHp, refills: statue.refills + 1 };
    events.push({ type: 'statueRefilled', enemyId: e.id, maxHp, reward: MICHELANGELO.sleep.reward, at: { x: e.x, y: e.lane + 0.5 } });
  };
  /**
   * Un enemigo se queda sin vida. `mayClone`: si es un copion, deja su copia (en una explosion, solo los primeros). La estatua
   * dormida no cae: vuelve llena (`refill`).
   */
  const fall = (e: Mutable<Enemy>, mayClone = true) => {
    if (isAsleep(e)) {
      refill(e);
      return;
    }
    events.push(killed(e));
    if (isBoss(e.kind)) bossDown = true;
    if (mayClone && leavesClone(e)) fallen.push(e);
  };

  // Enemigos: arden si tienen una quemadura, y atacan o avanzan, mas despacio si estan ralentizados. Los que muerden
  // atacan lo que tocan (planta o mina); el escupidor, lo primero sembrado en su carril a su distancia. Los que
  // cruzan el borde izquierdo restan una vida.
  const enemies: Array<Mutable<Enemy>> = [];
  const launched: Spit[] = [];
  const sung: Verse[] = [];
  for (const enemy of state.enemies) {
    const stats = ENEMIES[enemy.kind];
    const e: Mutable<Enemy> = { ...enemy };
    if (e.burn) {
      // Solo arde el tiempo que le queda a la quemadura, aunque el paso sea mas largo.
      e.hp -= (e.burn.dps * Math.min(dtMs, e.burn.ms)) / 1000;
      e.burn = e.burn.ms > dtMs ? { ...e.burn, ms: e.burn.ms - dtMs } : null;
      if (e.hp <= 0) {
        fall(e);
        // La estatua dormida (T-056) vuelve llena y sigue ahi.
        if (e.hp <= 0) continue;
      }
    }
    // Ralentizado, su reloj de avanzar (y de atacar) va mas despacio, solo el tiempo que le queda al hielo.
    const walkMs = e.slow ? dtMs - e.slow.amount * Math.min(dtMs, e.slow.ms) : dtMs;
    if (e.slow) e.slow = e.slow.ms > dtMs ? { ...e.slow, ms: e.slow.ms - dtMs } : null;
    const attackClockMs = ICE.slowsAttacks ? walkMs : dtMs;
    // La estatua dormida de Michelangelo (T-056): ni anda ni ataca. Solo salta, al empezar el ataque de cada ronda (`stepRound`).
    if (isAsleep(e)) {
      e.attackMs = null;
      enemies.push(e);
      continue;
    }
    // Lo que avanza respecto a su tipo: su acelerado y, encendida, la sobrecarga (T-042). Muerde y escupe igual.
    const pace = e.haste * overloadHaste(state.overload, e.kind);
    // Creeper (T-008): al cruzar un umbral de vida se agacha para saltar y luego vuela a otro carril. Mientras tanto
    // no avanza ni muerde. El aviso y el vuelo no van mas lentos aunque este ralentizado: el aviso es una promesa.
    if (e.kind === 'creeper') {
      if (e.jump) {
        stepJump(e, dtMs, plants, copies, events, newId, random);
        enemies.push(e);
        continue;
      }
      if (e.jumpsUsed < CREEPER.jumpAt.length && hpFraction(e) <= CREEPER.jumpAt[e.jumpsUsed]) {
        startJump(e, random, events);
        enemies.push(e);
        continue;
      }
    }
    // Morris (T-051): con poca vida se retira, una sola vez. Mientras se da la vuelta, retrocede y cambia de carril bajo tierra
    // no muerde, y va a tiempo fijo, aunque este frenado. Al salir, ya con prisa, sigue como siempre.
    if (e.kind === 'morris') {
      if (e.retreat === null && hpFraction(e) <= MORRIS.retreat.below) {
        startRetreat(e, random, events);
        enemies.push(e);
        continue;
      }
      if (e.retreat !== null && e.retreat.stage !== 'done') {
        stepRetreat(e, dtMs, events);
        enemies.push(e);
        continue;
      }
    }
    // Elk Cloner (T-026): recita mientras anda y muerde. Mientras anuncia el poema entero (L-03) se queda quieto.
    if (e.recital && recite(e, dtMs, attackClockMs, sung, events, newId)) {
      enemies.push(e);
      continue;
    }
    const lane = plants[e.lane];
    // Skipper (T-038): salta por encima de lo sembrado y solo se para a morder un escudo. Si cruza el borde en el aire,
    // resta una vida como cualquiera.
    if (e.hop) {
      if (!stepHop(e, lane, dtMs, walkMs, attackClockMs, pace, plants, events) && e.x < 0) {
        lives = isBoss(e.kind) ? 0 : Math.max(0, lives - 1);
        events.push({ type: 'enemyEscaped', enemyId: e.id, lane: e.lane, kind: e.kind });
        continue;
      }
      enemies.push(e);
      continue;
    }
    if (stats.attack === 'spit') {
      const col = rangedColumn(lane, e, stats.range);
      if (col !== null) {
        e.attackMs = (e.attackMs ?? stats.firstSpitMs) - attackClockMs;
        if (e.attackMs <= 0) {
          e.attackMs += stats.spitIntervalMs;
          const spit: Spit = { id: nextId++, lane: e.lane, x: e.x, damage: enemyDamage(e) };
          launched.push(spit);
          events.push({ type: 'spat', enemyId: e.id, spit });
        }
        enemies.push(e);
        continue;
      }
    } else if (stats.attack === 'verse') {
      // Juglar (T-025): se para a su distancia de lo primero sembrado, toma aire (el aviso, F-04) y suelta su verso.
      const col = rangedColumn(lane, e, stats.range);
      if (col !== null) {
        const before = e.attackMs ?? stats.firstVerseMs;
        e.attackMs = before - attackClockMs;
        if (before > stats.warnMs && e.attackMs <= stats.warnMs) events.push({ type: 'verseWarned', enemyId: e.id });
        if (e.attackMs <= 0) {
          e.attackMs += stats.verseIntervalMs;
          const verse: Verse = { id: nextId++, lane: e.lane, x: e.x, damage: verseDamage(e), by: e.kind, poem: false };
          sung.push(verse);
          events.push({ type: 'sang', enemyId: e.id, verse });
        }
        enemies.push(e);
        continue;
      }
    } else {
      const col = bittenColumn(lane, e.x, enemyReach(e));
      if (col !== null) {
        e.attackMs = (e.attackMs ?? stats.firstBiteMs) - attackClockMs;
        if (e.attackMs <= 0) {
          e.attackMs += stats.biteIntervalMs;
          const cell = { lane: e.lane, col };
          events.push({ type: 'bite', enemyId: e.id, cell });
          damageSown(plants, cell, enemyDamage(e), events);
        }
        // Morris (T-042, MR-06) y Michelangelo despierto (T-056, MI-10): nada los para. Mientras muerden, avanzan a lo suyo.
        const chew = chewPace(e.kind);
        if (chew !== null) {
          e.x -= (stats.speed * pace * chew * walkMs) / 1000;
          if (e.x < 0) {
            lives = 0;
            events.push({ type: 'enemyEscaped', enemyId: e.id, lane: e.lane, kind: e.kind });
            continue;
          }
        }
        enemies.push(e);
        continue;
      }
    }
    e.attackMs = null;
    e.x -= (stats.speed * pace * walkMs) / 1000;
    if (e.x < 0) {
      // Un jefe que cruza gana la partida el solo.
      lives = isBoss(e.kind) ? 0 : Math.max(0, lives - 1);
      events.push({ type: 'enemyEscaped', enemyId: e.id, lane: e.lane, kind: e.kind });
      continue;
    }
    enemies.push(e);
  }
  enemies.push(...copies.map((copy) => ({ ...copy })));

  // Escupitajos: dan a lo primero sembrado que encuentran en su carril (planta o mina) o desaparecen al salir
  // del tablero. Los que acaban de salir esperan al siguiente paso. Una mina destruida asi ya no explota.
  const spits: Spit[] = [];
  for (const spit of state.spits) {
    const from = spit.x;
    const to = from - (ENEMIES.spitter.spitSpeed * dtMs) / 1000;
    const col = firstSownInPath(plants[spit.lane], from, to);
    if (col !== null) {
      const cell = { lane: spit.lane, col };
      events.push({ type: 'spitHit', spitId: spit.id, cell });
      damageSown(plants, cell, spit.damage, events);
    } else if (to < 0) {
      events.push({ type: 'spitGone', spitId: spit.id });
    } else {
      spits.push({ ...spit, x: to });
    }
  }

  // Versos (T-025): cruzan el carril por encima de las plantas y quitan vida a todo lo sembrado que pasan, minas incluidas
  // (F-06), hasta el primer escudo, que lo recibe y los para (F-05). Una planta que muere al paso no los para. Los que
  // acaban de salir esperan al siguiente paso. Los del poema entero de Elk Cloner (T-026, L-04) no matan lo que tenia la
  // vida entera.
  const verses: Verse[] = [];
  for (const verse of state.verses) {
    const from = verse.x;
    const to = from - (VERSE.speed * dtMs) / 1000;
    const reach = waveReach(plants[verse.lane], from, to);
    for (const col of reach.cols) {
      const cell = { lane: verse.lane, col };
      events.push({ type: 'verseHit', verseId: verse.id, cell, blocked: col === reach.blockedAt });
      const sown = plants[cell.lane][cell.col] as Sown;
      damageSown(plants, cell, verse.poem ? poemHit(sown, verse.damage) : verse.damage, events);
    }
    if (reach.blockedAt !== null) continue;
    if (to < 0) events.push({ type: 'verseGone', verseId: verse.id });
    else verses.push({ ...verse, x: to });
  }

  // Minas: la que detecta a un enemigo empieza a contar; la que acaba el conteo explota y deja su casilla,
  // haya o no enemigos en su radio. Una mina destruida a mordiscos en este paso ya no esta.
  plants.forEach((lane, laneIndex) =>
    lane.forEach((sown, col) => {
      if (sown?.kind !== 'mine') return;
      const cell = { lane: laneIndex, col };
      if (sown.fuseMs === null) {
        // La estatua dormida de Michelangelo no la arma (T-056, MI-13): se comeria las minas sin que sirvieran de nada.
        if (enemies.some((e) => e.hp > 0 && !isOutOfReach(e) && !isAsleep(e) && distanceToCell(e, cell) <= MINE.detectRadius)) {
          lane[col] = { ...sown, fuseMs: MINE.countdownMs };
          events.push({ type: 'mineArmed', cell });
        }
        return;
      }
      const fuseMs = sown.fuseMs - dtMs;
      if (fuseMs > 0) {
        lane[col] = { ...sown, fuseMs };
        return;
      }
      lane[col] = null;
      explode(sown, cell, enemies, events, fall, blasted);
    }),
  );

  // Granadas (T-021): vuelan, caen, cuentan y explotan. El tiempo que sobra del vuelo cuenta para la mecha.
  const grenades: Grenade[] = [];
  for (const grenade of state.grenades) {
    let left = dtMs;
    if (grenade.flightMs > 0) {
      const flightMs = grenade.flightMs - left;
      if (flightMs > 0) {
        grenades.push({ ...grenade, flightMs });
        continue;
      }
      left = -flightMs;
      events.push({ type: 'grenadeLanded', grenadeId: grenade.id, cell: grenade.cell });
    }
    const fuseMs = grenade.fuseMs - left;
    if (fuseMs > 0) {
      grenades.push({ ...grenade, flightMs: 0, fuseMs });
      continue;
    }
    blastGrenade(grenade, enemies, events, fall, blasted);
  }

  // Balas: dan al primer enemigo que encuentran en su carril o desaparecen al salir del tablero.
  const bullets: Bullet[] = [];
  for (const bullet of state.bullets) {
    const from = bullet.x;
    const to = from + (SHOOTER.bulletSpeed * dtMs) / 1000;
    const target = firstInPath(enemies, bullet.lane, from, to);
    if (target) {
      target.hp -= bullet.damage;
      applyBulletEffect(target, bullet.effect);
      events.push({
        type: 'hit',
        bulletId: bullet.id,
        enemyId: target.id,
        at: { x: Math.max(from, enemyFront(target)), y: bullet.lane + 0.5 },
      });
      if (target.hp <= 0) fall(target);
    } else if (to > BOARD.columns) {
      events.push({ type: 'bulletGone', bulletId: bullet.id });
    } else {
      bullets.push({ ...bullet, x: to });
    }
  }
  // Sin su jefe (T-008, T-026), sus copias y los demas se desconectan: la partida esta ganada. Nadie deja copia, y los
  // versos en vuelo se deshacen.
  let flying: Verse[] = [...verses, ...sung];
  if (bossDown) {
    for (const e of enemies) {
      if (e.hp <= 0) continue;
      e.hp = 0;
      events.push(killed(e));
    }
    for (const verse of flying) events.push({ type: 'verseGone', verseId: verse.id });
    flying = [];
  }
  const alive: Enemy[] = enemies.filter((e) => e.hp > 0);
  // Sigilo (T-038): se descubren cerca de lo sembrado, al recibir dano o con hielo o fuego, y se vuelven a ocultar despues.
  // Brain (T-039), solo con un escudo delante o la explosion de una mina o de la granada.
  const hpBefore = new Map(state.enemies.map((e) => [e.id, e.hp]));
  for (const e of alive as Array<Mutable<Enemy>>) {
    if (e.revealMs === null) continue;
    if (e.kind === 'brain') stepBrainStealth(e, plants[e.lane], dtMs, blasted.get(e.id) ?? 0, events);
    else stepStealth(e, plants[e.lane], dtMs, e.hp < (hpBefore.get(e.id) ?? e.hp), events);
  }
  // Los copiones caidos dejan su copia donde estaban (T-025, F-01).
  if (!bossDown) {
    for (const parent of fallen) {
      const clone = cloneOf(parent, nextId++);
      alive.push(clone);
      events.push({ type: 'cloned', parentId: parent.id, clone });
    }
  }

  // Sobrecarga (T-042): la barra se mide con los que quedan; se enciende llena y se apaga al bajar de `OVERLOAD.offBelow`.
  const overload = hasOverload(state.outbreak) && nextOverload(state.overload, overloadFill({ outbreak: state.outbreak, enemies: alive }));
  if (overload !== state.overload) events.push({ type: 'overloaded', active: overload });

  // Plantas: recargan y disparan si tienen a quien, una bala por canon. Si la recarga acaba a mitad de paso,
  // lo que sobra cuenta para el siguiente disparo; una planta que esperaba lista no acumula nada.
  plants.forEach((lane, laneIndex) =>
    lane.forEach((plant, col) => {
      if (plant?.kind !== 'shooter') return;
      const cell = { lane: laneIndex, col };
      let reloadMs = plant.reloadMs - dtMs;
      if (reloadMs <= 0) {
        if (hasTarget(alive, cell, state.round.phase === 'attack')) {
          const damage = bulletDamage(plant.shooter);
          const effect = bulletEffect(plant.shooter);
          for (let cannon = 0; cannon < plant.shooter.cannons; cannon++) {
            const bullet: Bullet = { id: nextId++, lane: laneIndex, x: col + 0.5, damage, effect };
            bullets.push(bullet);
            events.push({ type: 'shot', cell, bullet, cannon });
          }
          reloadMs = (plant.reloadMs > 0 ? reloadMs : 0) + fireIntervalMs(plant.shooter);
        } else {
          reloadMs = 0;
        }
      }
      if (reloadMs !== plant.reloadMs) lane[col] = { ...plant, reloadMs };
    }),
  );

  return { ...state, lives, plants, enemies: alive, bullets, spits: [...spits, ...launched], verses: flying, grenades, overload, nextId };
}

/**
 * Lo que avanza, respecto a su paso, mientras muerde algo sin pararse: Morris (T-042, MR-06) y Michelangelo despierto (T-056,
 * MI-10). Null en los que se paran a morder.
 */
export function chewPace(kind: EnemyKind): number | null {
  if (kind === 'morris') return MORRIS.chewPace;
  return kind === 'michelangelo' ? MICHELANGELO.chewPace : null;
}

/** Los bloques del muro de hielo (T-021) pierden `dtMs` de su tiempo; el que lo acaba se derrite y deja su casilla. */
function meltIce(plants: Array<Array<Sown | null>>, dtMs: number, events: CombatEvent[]): void {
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

/**
 * Lo que una explosion descubre a Brain (T-039, BR-04): una mina de fuego o la granada (`null`), `BRAIN.revealMinMs`; la de
 * hielo, lo que lo frena (`ICE.blastSlowMs`), y nunca menos.
 */
export function blastRevealMs(element: MineElement | null): number {
  return element === 'ice' ? Math.max(BRAIN.revealMinMs, ICE.blastSlowMs) : BRAIN.revealMinMs;
}

/** Apunta que la explosion alcanzo a `e` y lo que lo descubre (`blastRevealMs`), quedandose con lo mas largo del paso. */
function markBlasted(blasted: Map<number, number>, e: Enemy, ms: number): void {
  blasted.set(e.id, Math.max(blasted.get(e.id) ?? 0, ms));
}

/**
 * La granada (T-021) explota: alcanza a todos los enemigos vivos de su radio (`grenadeReaches`), en cualquier carril y
 * tambien a los jefes (O-06), con el dano de su nivel (en el 1, el de la mina de fuego). Las plantas no reciben nada. De los copiones que tumba,
 * solo los primeros `CLONE.maxPerBlast` dejan copia, como con una mina. A Brain oculto lo descubre (T-039).
 */
function blastGrenade(
  grenade: Grenade,
  enemies: Array<Mutable<Enemy>>,
  events: CombatEvent[],
  fall: (e: Enemy, mayClone: boolean) => void,
  blasted: Map<number, number>,
): void {
  const hit = enemies.filter((e) => grenadeReaches(grenade, e));
  events.push({ type: 'grenadeExploded', grenadeId: grenade.id, cell: grenade.cell, enemyIds: hit.map((e) => e.id) });
  let clones = 0;
  for (const e of hit) {
    markBlasted(blasted, e, blastRevealMs(null));
    e.hp -= grenade.damage;
    if (e.hp > 0) continue;
    const mayClone = leavesClone(e) && clones < CLONE.maxPerBlast;
    if (mayClone) clones++;
    fall(e, mayClone);
  }
}

/** Distancia del centro del enemigo al centro de la casilla, en casillas. Cuenta tambien en otros carriles. */
export function distanceToCell(enemy: Enemy, cell: Cell): number {
  return Math.hypot(enemy.x - (cell.col + 0.5), enemy.lane - cell.lane);
}

/**
 * La mina explota: alcanza a todos los enemigos vivos de su radio, en cualquier carril, con lo que hace la de su
 * elemento (`mineBlast`): la de fuego dana y la de hielo frena. De los copiones que tumba, solo los primeros
 * `CLONE.maxPerBlast` dejan copia (T-025): una mina no llena el carril de copias. A Brain oculto lo descubre (T-039).
 */
function explode(
  mine: Mine,
  cell: Cell,
  enemies: Array<Mutable<Enemy>>,
  events: CombatEvent[],
  fall: (e: Enemy, mayClone: boolean) => void,
  blasted: Map<number, number>,
): void {
  const hit = enemies.filter((e) => e.hp > 0 && !isOutOfReach(e) && distanceToCell(e, cell) <= MINE.blastRadius);
  const { damage, slow } = mineBlast(mine.element);
  events.push({ type: 'mineExploded', cell, element: mine.element, enemyIds: hit.map((e) => e.id) });
  let clones = 0;
  for (const e of hit) {
    markBlasted(blasted, e, blastRevealMs(mine.element));
    e.hp -= damage;
    if (slow) e.slow = refreshSlow(e.slow, slow);
    if (e.hp > 0) continue;
    const mayClone = leavesClone(e) && clones < CLONE.maxPerBlast;
    if (mayClone) clones++;
    fall(e, mayClone);
  }
}

/**
 * Recital de Elk Cloner (T-026). Mientras anuncia el poema entero (L-03) no avanza ni muerde, y el aviso no va mas lento
 * aunque este frenado: es una promesa, como el salto de Creeper. Al acabarlo suelta una onda por cada carril, desde su
 * centro, y vuelve a sus versos. Si no lo anuncia y pisa el cesped, su reloj de versos corre (`clockMs`: mas despacio si
 * esta frenado): toma aire como el Minstrel (`verseWarned`) y suelta un verso por su carril; tras `ELK_CLONER.poemEvery`
 * versos, lo siguiente es el poema entero. Devuelve si se queda quieto este paso (anunciando o soltando el poema).
 */
function recite(e: Mutable<Enemy>, dtMs: number, clockMs: number, sung: Verse[], events: CombatEvent[], newId: () => number): boolean {
  const recital = e.recital as Recital;
  const stats = ENEMIES.elkCloner;
  if (recital.poemMs !== null) {
    const poemMs = recital.poemMs - dtMs;
    if (poemMs > 0) {
      e.recital = { ...recital, poemMs };
      return true;
    }
    const damage = poemDamage();
    const waves = Array.from({ length: BOARD.lanes }, (_, lane): Verse => ({ id: newId(), lane, x: e.x, damage, by: e.kind, poem: true }));
    sung.push(...waves);
    events.push({ type: 'poemRecited', enemyId: e.id, verses: waves });
    e.recital = { ms: stats.verseIntervalMs, sung: 0, poemMs: null };
    return true;
  }
  if (!onLawn(e)) return false;
  const poemNext = recital.sung >= ELK_CLONER.poemEvery;
  const ms = recital.ms - clockMs;
  if (!poemNext && recital.ms > stats.warnMs && ms <= stats.warnMs) events.push({ type: 'verseWarned', enemyId: e.id });
  if (ms > 0) {
    e.recital = { ...recital, ms };
    return false;
  }
  if (poemNext) {
    e.attackMs = null;
    e.recital = { ms: 0, sung: recital.sung, poemMs: ELK_CLONER.poemWarnMs };
    events.push({ type: 'poemWarned', enemyId: e.id, warnMs: ELK_CLONER.poemWarnMs });
    return true;
  }
  const verse: Verse = { id: newId(), lane: e.lane, x: e.x, damage: verseDamage(e), by: e.kind, poem: false };
  sung.push(verse);
  events.push({ type: 'sang', enemyId: e.id, verse });
  e.recital = { ms: ms + stats.verseIntervalMs, sung: recital.sung + 1, poemMs: null };
  return false;
}

/** ¿Esta Elk Cloner (T-026) anunciando el poema entero? Lo que le queda, de 0 a 1 (1 al empezar), o null si no. */
export function poemWarning(enemy: Enemy): number | null {
  const poemMs = enemy.recital?.poemMs;
  return poemMs === null || poemMs === undefined ? null : Math.max(0, Math.min(1, poemMs / ELK_CLONER.poemWarnMs));
}

/**
 * El Creeper (T-008) cruzo un umbral de vida: se agacha y marca el carril de destino, uno al azar que no es el suyo.
 * Gasta los umbrales que ya cruzo (un golpe fuerte que cruza dos da un solo salto).
 */
function startJump(e: Mutable<Enemy>, random: () => number, events: CombatEvent[]): void {
  const others = Array.from({ length: BOARD.lanes }, (_, lane) => lane).filter((lane) => lane !== e.lane);
  const to = others[Math.min(others.length - 1, Math.floor(random() * others.length))];
  const warnMs = isEnraged(e) ? CREEPER.warnMs.enraged : CREEPER.warnMs.calm;
  e.jumpsUsed = jumpsCrossed(e);
  e.attackMs = null;
  e.jump = { stage: 'crouch', from: e.lane, to, ms: warnMs, stageMs: warnMs };
  events.push({ type: 'jumpWarned', enemyId: e.id, from: e.lane, to, warnMs });
}

/**
 * Morris (T-051) llego a `MORRIS.retreat.below` de su vida: deja de morder, pide perdon y se da la vuelta. Retrocedera
 * `MORRIS.retreat.cells` casillas o hasta el borde derecho del cesped (RT-04), y saldra en un carril al azar distinto del suyo
 * (RT-01): se elige ya, para que el estado lo diga todo.
 */
function startRetreat(e: Mutable<Enemy>, random: () => number, events: CombatEvent[]): void {
  const others = Array.from({ length: BOARD.lanes }, (_, lane) => lane).filter((lane) => lane !== e.lane);
  const toLane = others[Math.min(others.length - 1, Math.floor(random() * others.length))];
  const to = Math.max(e.x, Math.min(e.x + MORRIS.retreat.cells, BOARD.columns));
  e.attackMs = null;
  e.retreat = { stage: 'turn', ms: MORRIS.retreat.turnMs, from: e.x, to, fromLane: e.lane, toLane };
  events.push({ type: 'retreatStarted', enemyId: e.id, from: e.x, to });
}

/**
 * Un paso de la retirada de Morris (T-051), a tiempo fijo. Al acabar de darse la vuelta, retrocede a `MORRIS.retreat.backSpeed`
 * hasta `to`, por encima de lo sembrado (si un muro de hielo lo echo mas alla, no vuelve). Al llegar se mete bajo tierra y pasa
 * a su carril nuevo; al acabar `MORRIS.retreat.burrowMs` sale con prisa (su paso por `MORRIS.retreat.rush`) y recupera
 * `MORRIS.retreat.heal` de su vida entera, sin pasarse de ella (RT-06).
 */
function stepRetreat(e: Mutable<Enemy>, dtMs: number, events: CombatEvent[]): void {
  const retreat = e.retreat as Retreat;
  if (retreat.stage === 'turn') {
    const ms = retreat.ms - dtMs;
    e.retreat = ms > 0 ? { ...retreat, ms } : { ...retreat, stage: 'back', ms: 0 };
    return;
  }
  if (retreat.stage === 'back') {
    if (e.x < retreat.to) e.x = Math.min(retreat.to, e.x + (MORRIS.retreat.backSpeed * dtMs) / 1000);
    if (e.x < retreat.to) return;
    e.lane = retreat.toLane;
    e.retreat = { ...retreat, stage: 'burrow', ms: MORRIS.retreat.burrowMs };
    events.push({ type: 'burrowed', enemyId: e.id, fromLane: retreat.fromLane, toLane: retreat.toLane });
    return;
  }
  const ms = retreat.ms - dtMs;
  if (ms > 0) {
    e.retreat = { ...retreat, ms };
    return;
  }
  const full = enemyMaxHp(e.kind, e.level, e.clone);
  const healed = Math.min(full, e.hp + full * MORRIS.retreat.heal) - e.hp;
  e.hp += healed;
  e.retreat = { ...retreat, stage: 'done', ms: 0 };
  e.haste *= MORRIS.retreat.rush;
  events.push({ type: 'surfaced', enemyId: e.id, lane: e.lane, healed });
}

/**
 * La retirada de Morris (T-051) fuera de una partida, para el catalogo: la empieza (`random` elige el carril, como en
 * `stepCombat`) o la avanza `dtMs`, con las mismas reglas que en el combate. Devuelve como queda y lo que paso.
 */
export function advanceRetreat(enemy: Enemy, dtMs: number, random: () => number = Math.random): { readonly enemy: Enemy; readonly events: CombatEvent[] } {
  const e: Mutable<Enemy> = { ...enemy };
  const events: CombatEvent[] = [];
  if (e.retreat === null) startRetreat(e, random, events);
  else if (e.retreat.stage !== 'done') stepRetreat(e, dtMs, events);
  return { enemy: e, events };
}

/** ¿Esta Morris (T-051) a mitad de su retirada? Dandose la vuelta, retrocediendo o bajo tierra. */
export function isRetreating(enemy: Pick<Enemy, 'retreat'>): boolean {
  return enemy.retreat !== null && enemy.retreat.stage !== 'done';
}

/**
 * Tipo de una copia del Creeper (T-009, P-08): en la fase 1 un gusano; en la 2, al azar con los pesos de
 * `CREEPER.copyKinds.enraged`.
 */
export function rollCopyKind(enraged: boolean, random: () => number = Math.random): EnemyKind {
  const table: Readonly<Partial<Record<EnemyKind, number>>> = enraged ? CREEPER.copyKinds.enraged : CREEPER.copyKinds.calm;
  const entries = Object.entries(table) as Array<[EnemyKind, number]>;
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  let roll = random() * total;
  for (const [kind, weight] of entries) {
    roll -= weight;
    if (roll < 0) return kind;
  }
  return entries[entries.length - 1][0];
}

/**
 * Avanza el salto del Creeper. Al acabar el aviso despega: pasa al carril de destino y deja sus copias (aceleradas y
 * de nivel `CREEPER.copyLevel`; en la fase 2 pueden ser acorazados o escupidores) en el que abandona. Al acabar el
 * vuelo aterriza y golpea lo primero sembrado que tiene delante; los umbrales que cruzo mientras saltaba se gastan,
 * asi que no encadena dos saltos seguidos.
 */
function stepJump(
  e: Mutable<Enemy>,
  dtMs: number,
  plants: Array<Array<Sown | null>>,
  copies: Enemy[],
  events: CombatEvent[],
  newId: () => number,
  random: () => number,
): void {
  const jump = e.jump as Jump;
  const ms = jump.ms - dtMs;
  if (ms > 0) {
    e.jump = { ...jump, ms };
    return;
  }
  if (jump.stage === 'crouch') {
    const enraged = isEnraged(e);
    const count = enraged ? CREEPER.copies.enraged : CREEPER.copies.calm;
    const level = CREEPER.copyLevel;
    const left = Array.from({ length: count }, (_, i) => {
      const kind = rollCopyKind(enraged, random);
      // Sin variante (T-041): Creeper solo sale en el brote 1, el de origen de sus copias.
      return newEnemy(newId(), kind, jump.from, e.x + i * CREEPER.copyGap, enemyMaxHp(kind, level), CREEPER.copyHaste, level, null);
    });
    copies.push(...left);
    e.lane = jump.to;
    e.jump = { ...jump, stage: 'air', ms: CREEPER.airMs + ms, stageMs: CREEPER.airMs };
    events.push({ type: 'jumped', enemyId: e.id, from: jump.from, to: jump.to, copies: left });
    return;
  }
  e.jump = null;
  e.attackMs = null;
  e.jumpsUsed = jumpsCrossed(e);
  const col = slamColumn(plants[e.lane], e.x, ENEMIES.creeper.halfLength);
  const cell = col === null ? null : { lane: e.lane, col };
  events.push({ type: 'landed', enemyId: e.id, lane: e.lane, cell });
  if (cell) damageSown(plants, cell, slamDamage(), events);
}

/**
 * Columna de lo que golpea el Creeper al aterrizar en `x`: lo primero sembrado que tiene delante, contando lo que
 * queda bajo su cuerpo (hasta `behind` casillas por detras de su centro). Null si no tiene nada delante.
 */
function slamColumn(lane: ReadonlyArray<Sown | null>, x: number, behind: number): number | null {
  for (let col = lane.length - 1; col >= 0; col--) {
    if (lane[col] && col + 0.5 <= x + behind) return col;
  }
  return null;
}

/** Quita vida a lo sembrado en `cell` (planta, mina o muro). Si se queda sin vida, deja la casilla libre. */
function damageSown(plants: Array<Array<Sown | null>>, cell: Cell, damage: number, events: CombatEvent[]): void {
  const sown = plants[cell.lane][cell.col] as Sown;
  const hp = sown.hp - damage;
  if (hp > 0) {
    plants[cell.lane][cell.col] = { ...sown, hp };
  } else {
    plants[cell.lane][cell.col] = null;
    events.push({ type: 'plantDestroyed', cell });
  }
}

/**
 * Columna de lo sembrado (planta, mina o muro) a la que ataca desde lejos el escupidor (T-007) o el juglar (T-025): lo
 * primero que tiene delante en su carril, a `range` casillas o menos de su centro. Null si no hay nada a su alcance o aun
 * no pisa el cesped.
 */
function rangedColumn(lane: ReadonlyArray<Sown | null>, enemy: Enemy, range: number): number | null {
  if (!onLawn(enemy)) return null;
  for (let col = lane.length - 1; col >= 0; col--) {
    const gap = enemy.x - (col + 0.5);
    if (!lane[col] || gap < 0) continue;
    return gap <= range ? col : null;
  }
  return null;
}

/**
 * Un paso del Skipper (T-038) o de Brain (T-039), cada uno con su paso (`hopGait`). En el aire avanza hacia donde cae
 * (`hop.to`, que se recalcula por si se sembro un escudo mientras volaba) y, al llegar, aterriza. En tierra, si tiene un
 * escudo a su alcance lo muerde, y su descanso no corre: si el escudo cae, descansa antes de seguir saltando (LK-07). Si
 * no, descansa (mas despacio si va frenado: el hielo le alarga la pausa) y despega hacia las casillas de su salto, o hasta
 * delante del primer escudo (`hopLanding`). `pace` es lo que lo acelera (su acelerado y la sobrecarga, T-042): descansa
 * menos y vuela mas deprisa. Devuelve si se queda donde esta este paso (mordiendo, descansando o despegando); si no, avanzo
 * por el aire y puede haber cruzado el borde.
 */
function stepHop(
  e: Mutable<Enemy>,
  lane: ReadonlyArray<Sown | null>,
  dtMs: number,
  walkMs: number,
  attackClockMs: number,
  pace: number,
  plants: Array<Array<Sown | null>>,
  events: CombatEvent[],
): boolean {
  const hop = e.hop as Hop;
  const reach = enemyReach(e);
  const gait = hopGait(e);
  if (hop.stage === 'air') {
    const to = hopStop(lane, e.x, hop.to, reach);
    const next = e.x - (gait.length / gait.airMs) * dtMs * pace;
    if (next > to) {
      e.x = next;
      e.hop = to === hop.to ? hop : { ...hop, to };
      return false;
    }
    e.x = to;
    if (to < 0) return false;
    e.hop = { stage: 'rest', ms: gait.restMs, from: hop.from, to };
    events.push({ type: 'hopLanded', enemyId: e.id, x: to });
    return true;
  }
  const stats = ENEMIES[e.kind];
  const col = stats.attack === 'bite' ? shieldColumn(lane, e.x, reach) : null;
  if (col !== null && stats.attack === 'bite') {
    e.attackMs = (e.attackMs ?? stats.firstBiteMs) - attackClockMs;
    if (e.attackMs <= 0) {
      e.attackMs += stats.biteIntervalMs;
      const cell = { lane: e.lane, col };
      events.push({ type: 'bite', enemyId: e.id, cell });
      damageSown(plants, cell, enemyDamage(e), events);
    }
    return true;
  }
  e.attackMs = null;
  const ms = hop.ms - walkMs * pace;
  if (ms > 0) {
    e.hop = { ...hop, ms };
    return true;
  }
  const to = hopStop(lane, e.x, e.x - gait.length, reach);
  if (to >= e.x) {
    e.hop = { ...hop, ms: 0 };
    return true;
  }
  e.hop = { stage: 'air', ms: 0, from: e.x, to };
  events.push({ type: 'hopped', enemyId: e.id, from: e.x, to });
  return true;
}

/**
 * Donde cae el Skipper (T-038) que salta de `from` hacia `to`: en `to` o, si hay un escudo entre medias o a menos de su
 * alcance de donde caeria, delante de el, a `reach` de su centro, para morderlo (`hopLanding`). Asi nunca cae encima de un
 * escudo ni detras.
 */
function hopStop(lane: ReadonlyArray<Sown | null>, from: number, to: number, reach: number): number {
  const stop = hopLanding(lane, from, to - reach, reach);
  return stop === to - reach ? to : Math.max(to, stop);
}

/** Holgura al comparar distancias que salen de sumas (caer a `reach` de un escudo y medir otra vez lo que hay). */
const NEAR = 1e-6;

/** Columna del escudo que el enemigo en `x` tiene justo delante, a su alcance para morderlo (T-038); null si no hay. */
function shieldColumn(lane: ReadonlyArray<Sown | null>, x: number, reach: number): number | null {
  for (let col = lane.length - 1; col >= 0; col--) {
    const gap = x - (col + 0.5);
    if (isShield(lane[col]) && gap >= -NEAR && gap <= reach + NEAR) return col;
  }
  return null;
}

/**
 * ¿Tiene algo sembrado delante en su carril (centro a centro) a `STEALTH.revealRadius` casillas o menos? Entonces lo ven
 * las plantas: una tropa oculta se descubre (T-038). Lo que ya dejo atras no cuenta.
 */
export function nearSown(lane: ReadonlyArray<Sown | null>, x: number): boolean {
  return lane.some((sown, col) => sown !== null && x - (col + 0.5) >= 0 && x - (col + 0.5) <= STEALTH.revealRadius);
}

/**
 * Sigilo de una tropa del brote 3 (T-038). Cerca de lo sembrado (`nearSown`), con dano este paso (`damaged`, LK-03),
 * quemada o frenada, se descubre, y lo sigue `STEALTH.holdMs` despues de la ultima de esas cosas; luego vuelve a
 * ocultarse. Cuenta los cambios con `revealed` y `concealed`.
 */
function stepStealth(e: Mutable<Enemy>, lane: ReadonlyArray<Sown | null>, dtMs: number, damaged: boolean, events: CombatEvent[]): void {
  const before = e.revealMs as number;
  const exposed = damaged || e.burn !== null || e.slow !== null || nearSown(lane, e.x);
  e.revealMs = exposed ? STEALTH.holdMs : Math.max(0, before - dtMs);
  if (before <= 0 && e.revealMs > 0) events.push({ type: 'revealed', enemyId: e.id });
  else if (before > 0 && e.revealMs <= 0) events.push({ type: 'concealed', enemyId: e.id });
}

/**
 * Sigilo de Brain (T-039). Solo lo descubren chocar con un escudo (lo tiene delante, a su alcance, y esta en tierra) y la
 * explosion de una mina o de la granada que lo alcanzo este paso (`blastMs`, lo que lo descubre: `blastRevealMs`). Ni la
 * cercania de lo sembrado ni el dano de las balas. Con el escudo delante sigue descubierto, y `BRAIN.shieldRevealMs` despues
 * de que caiga (BR-03); tras una explosion, lo que dure lo suyo (BR-04). Lo que descubre a la vez se queda con lo mas largo.
 * Cuenta los cambios con `revealed` (con lo que lo descubrio) y `concealed`.
 */
function stepBrainStealth(e: Mutable<Enemy>, lane: ReadonlyArray<Sown | null>, dtMs: number, blastMs: number, events: CombatEvent[]): void {
  const before = e.revealMs as number;
  const shielded = !isAirborne(e) && shieldColumn(lane, e.x, enemyReach(e)) !== null;
  const exposure = Math.max(shielded ? BRAIN.shieldRevealMs : 0, blastMs);
  e.revealMs = Math.max(before - dtMs, exposure, 0);
  if (before <= 0 && e.revealMs > 0) events.push({ type: 'revealed', enemyId: e.id, cause: shielded ? 'shield' : 'blast' });
  else if (before > 0 && e.revealMs <= 0) events.push({ type: 'concealed', enemyId: e.id });
}

/**
 * ¿Para lo sembrado lo que va por su carril hacia lo de detras (T-024)? El muro y la disparadora con escudo (E-02): ningun
 * disparo enemigo ni salto pasa por encima de ellos, y lo que paran les quita vida (E-01). Las demas plantas y las minas,
 * no: el escupitajo da a lo primero que encuentra, pero los ataques que cruzan el carril por encima de las plantas (los
 * versos del juglar, T-025, y de Elk Cloner, T-026) atraviesan todo lo que no es escudo.
 */
export function isShield(sown: Sown | null | undefined): boolean {
  if (!sown) return false;
  // El muro de hielo del poder (T-021, O-11) es un muro: para lo de detras como el escudo.
  return sown.kind === 'wall' || sown.kind === 'ice' || (sown.kind === 'shooter' && sown.shooter.element === 'shield');
}

/**
 * Lo que alcanza un ataque que cruza el carril por encima de las plantas al ir de `from` a `to` (hacia la izquierda), como
 * una onda (T-024; la usan los versos del juglar, T-025, y los de Elk Cloner, T-026): las columnas de todo lo sembrado cuyo
 * centro cruza, de derecha a izquierda, hasta el primer escudo, que lo recibe y lo para. Lo que hay detras de un escudo no
 * recibe nada. `blockedAt` es la columna del escudo que lo paro, o null si sigue. Cruza el centro que queda en (`to`,
 * `from`]: paso a paso, una onda nunca da dos veces a lo mismo.
 */
export function waveReach(lane: ReadonlyArray<Sown | null>, from: number, to: number): { readonly cols: number[]; readonly blockedAt: number | null } {
  const cols: number[] = [];
  for (let col = lane.length - 1; col >= 0; col--) {
    const center = col + 0.5;
    if (!lane[col] || center > from || center <= to) continue;
    cols.push(col);
    if (isShield(lane[col])) return { cols, blockedAt: col };
  }
  return { cols, blockedAt: null };
}

/**
 * Donde cae una unidad que salta por su carril por encima de lo sembrado, de `from` hacia `to` (hacia la izquierda; T-024,
 * para las que salten en el futuro): no puede pasar por encima de un escudo. Si hay uno entre medias (o justo donde iba a
 * caer), se queda delante de el, a `reach` de su centro, para morderlo; si ya estaba ahi, no se mueve. Las demas plantas
 * y las minas no la paran.
 */
export function hopLanding(lane: ReadonlyArray<Sown | null>, from: number, to: number, reach: number): number {
  for (let col = lane.length - 1; col >= 0; col--) {
    const center = col + 0.5;
    if (center >= from) continue;
    if (center < to) break;
    if (isShield(lane[col])) return Math.min(from, center + reach);
  }
  return to;
}

/** Columna de lo primero sembrado cuyo centro alcanza un escupitajo al ir de `from` a `to` (hacia la izquierda). */
function firstSownInPath(lane: ReadonlyArray<Sown | null>, from: number, to: number): number | null {
  for (let col = lane.length - 1; col >= 0; col--) {
    const center = col + 0.5;
    if (lane[col] && center <= from && center >= to) return col;
  }
  return null;
}

/** Columna de lo sembrado (planta o mina) que el enemigo en `x` tiene justo delante, a su alcance; null si no toca nada. */
function bittenColumn(lane: ReadonlyArray<Sown | null>, x: number, reach: number): number | null {
  for (let col = lane.length - 1; col >= 0; col--) {
    const gap = x - (col + 0.5);
    if (lane[col] && gap >= 0 && gap <= reach) return col;
  }
  return null;
}

/** Primer enemigo vivo del carril que la bala alcanza al ir de `from` a `to`. Los que ya quedaron atras no cuentan. */
function firstInPath(enemies: Array<Mutable<Enemy>>, lane: number, from: number, to: number): Mutable<Enemy> | null {
  let first: Mutable<Enemy> | null = null;
  for (const e of enemies) {
    if (e.lane !== lane || e.hp <= 0 || isOutOfReach(e) || e.x < from || enemyFront(e) > to) continue;
    if (!first || enemyFront(e) < enemyFront(first)) first = e;
  }
  return first;
}
