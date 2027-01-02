/**
 * Lo que cuenta un paso del combate (ADR-0008): cada `CombatEvent` dice algo que ya paso en el estado, para que la vista lo
 * anime y suene (`cues.ts`). Separado de `combat.ts` en T-065 para que este no pase de su tope (regla 18).
 */
import type { Jet } from './antiair';
import type { BoardPoint, Cell } from './board';
import type { Bullet, Enemy, EnemyKind, Spit, Verse } from './combat';
import type { DiveHit } from './diveFight';
import type { Payload } from './flyers';
import type { Bolt } from './gadgets';
import type { StatusEffect } from './immunity';
import type { MountHit } from './mounts';
import type { MineElement } from './plants';
import type { Pod, PodHit } from './pods';

/** Lo que paso durante un paso. La vista lo anima; la regla ya esta aplicada en el estado. */
export type CombatEvent =
  /** Una planta de N canones dispara N balas a la vez, un evento por bala. `cannon` es el canon (0 es el de arriba). */
  | { readonly type: 'shot'; readonly cell: Cell; readonly bullet: Bullet; readonly cannon: number }
  /**
   * Una semilla da a un enemigo: `damage`, lo que le quito; `shielded`, si dio en el escudo del Brick (T-079), que para la mitad
   * del golpe: la vista la hace rebotar.
   */
  | { readonly type: 'hit'; readonly bulletId: number; readonly enemyId: number; readonly damage: number; readonly shielded: boolean; readonly at: BoardPoint }
  /**
   * Un enemigo resiste por primera vez un efecto al que es inmune (T-088): una semilla o una mina no lo quema o no lo frena. Una vez
   * por enemigo y efecto (`Enemy.resisted`); el dano le llega igual, con su `hit`. `at`, el centro de su cuerpo.
   */
  | { readonly type: 'resisted'; readonly enemyId: number; readonly effect: StatusEffect; readonly at: BoardPoint }
  | { readonly type: 'bulletGone'; readonly bulletId: number }
  /** La ballesta (T-064) dispara un virote; ya en `MatchState.bolts`. */
  | { readonly type: 'boltShot'; readonly cell: Cell; readonly bolt: Bolt }
  /** El virote atraviesa a un enemigo: `order` es su puesto en la fila (0, el primero, con el dano entero; BA-01). */
  | { readonly type: 'boltHit'; readonly boltId: number; readonly enemyId: number; readonly damage: number; readonly order: number; readonly at: BoardPoint }
  /** El virote desaparece: atraveso a todos los que podia o salio del tablero. */
  | { readonly type: 'boltGone'; readonly boltId: number }
  /** El Tirachinas (T-111) lanza una vaina; ya en `MatchState.pods`. */
  | { readonly type: 'podLaunched'; readonly cell: Cell; readonly pod: Pod }
  /** La vaina revienta en `at`. `hits`, a quien alcanzo y lo que le quito, su blanco el primero; si el primero volaba (`aloft`), revienta arriba; vacio si ahi ya no habia nadie. */
  | { readonly type: 'podBurst'; readonly podId: number; readonly at: BoardPoint; readonly element: MineElement | null; readonly hits: readonly PodHit[] }
  | { readonly type: 'bite'; readonly enemyId: number; readonly cell: Cell }
  /** Un escupidor escupe (T-007): el escupitajo nace en su centro. */
  | { readonly type: 'spat'; readonly enemyId: number; readonly spit: Spit }
  /** Un escupitajo dio a lo sembrado en `cell` (planta o mina) y le quito vida. */
  | { readonly type: 'spitHit'; readonly spitId: number; readonly cell: Cell }
  /** Un escupitajo salio del tablero por la izquierda sin dar a nada. */
  | { readonly type: 'spitGone'; readonly spitId: number }
  /** Spotter (T-108) empieza a apuntar a `target`: dispara ahi dentro de `aimMs`, aunque lo que hay se mueva. */
  | { readonly type: 'aimed'; readonly enemyId: number; readonly target: Cell; readonly aimMs: number }
  /**
   * Spotter disparo a `target`. `cell`, donde acabo: ahi, o en el primer escudo del camino (`blocked`). `hit`, si habia algo a lo
   * que dar: le quito vida, y si lo destruyo sigue `plantDestroyed`.
   */
  | { readonly type: 'sniped'; readonly enemyId: number; readonly target: Cell; readonly cell: Cell; readonly hit: boolean; readonly blocked: boolean }
  /** Dropper (T-117) suelta una carga sobre la casilla de `payload`; ya en `MatchState.payloads`. */
  | { readonly type: 'payloadDropped'; readonly enemyId: number; readonly payload: Payload }
  /**
   * La carga cae en `cell`. `hit`, si habia algo a lo que dar: le quito vida, y si lo destruyo sigue `plantDestroyed`. `sheltered`, si la paro un
   * paraguas (T-119): va antes su `mountHit`.
   */
  | { readonly type: 'payloadLanded'; readonly payloadId: number; readonly cell: Cell; readonly hit: boolean; readonly sheltered?: boolean }
  /** El paraguas de `cell` (T-119) paro algo que caia: `hp`, la vida que le queda; 0, si se rompio. Lo de debajo no recibe nada. */
  | ({ readonly type: 'mountHit' } & MountHit)
  /** Una que vuela (T-117) se va por arriba: solto la ultima carga, llego al final o, `scared`, la espanto la traca (T-120). Ni quita vidas ni da monedas. */
  | { readonly type: 'flewOff'; readonly enemyId: number; readonly kind: EnemyKind; readonly at: BoardPoint; readonly scared?: boolean }
  /** Slammer o una copia (T-123) empieza a caer sobre `target`: sale su sombra y llega dentro de `warnMs`. */
  | { readonly type: 'diveWarned'; readonly enemyId: number; readonly kind: EnemyKind; readonly target: Cell; readonly warnMs: number }
  /**
   * Slammer o una copia llego a `cell` (T-123): `hit` dice en que acabo. Si lo paro un paraguas va antes su `mountHit`; si destruyo algo, sigue su
   * `plantDestroyed`; y una copia rota, su `enemyKilled`. `copy`, la que dejo Slammer al aplastar, que entra ahora en el estado.
   */
  | { readonly type: 'dived'; readonly enemyId: number; readonly kind: EnemyKind; readonly cell: Cell; readonly hit: DiveHit; readonly copy: Enemy | null }
  /** La traca (T-120) tumba a Slammer: se queda en `at`, mareado. */
  | { readonly type: 'diveDowned'; readonly enemyId: number; readonly at: BoardPoint }
  /** Slammer se levanta del suelo y vuelve arriba. */
  | { readonly type: 'diveRose'; readonly enemyId: number; readonly at: BoardPoint }
  /** Una disparadora o una mina se quedo sin vida (a mordiscos o a escupitajos). Una mina destruida asi no explota. */
  | { readonly type: 'plantDestroyed'; readonly cell: Cell }
  /**
   * Un enemigo se quedo sin vida. Al caer un jefe (T-008, T-026) caen tambien los demas: sus copias se desconectan.
   * `kind` dice cuanta moneda da (`ENEMIES[kind].reward`, T-009); una copia (`clone`, T-025) da `CLONE.reward`
   * (`enemyReward`). `risen`, si ya se habia levantado en un reinicio (T-100): no da nada.
   */
  | { readonly type: 'enemyKilled'; readonly enemyId: number; readonly kind: EnemyKind; readonly clone: boolean; readonly risen?: boolean; readonly at: BoardPoint }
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
  /** El Creeper aterriza en `lane`. Si golpeo algo sembrado, `cell` dice donde (y si lo destruyo, sigue `plantDestroyed`). `sheltered`, si lo paro su paraguas (T-119). */
  | { readonly type: 'landed'; readonly enemyId: number; readonly lane: number; readonly cell: Cell | null; readonly sheltered?: boolean }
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
  /** Una antiaerea (T-118) lanza su tiro, ya en el estado. */
  | { readonly type: 'jetShot'; readonly cell: Cell; readonly jet: Jet }
  /** El tiro llego a su blanco y le quito `damage` (si cae, sigue su `enemyKilled`). */
  | { readonly type: 'jetHit'; readonly jetId: number; readonly enemyId: number; readonly damage: number; readonly at: BoardPoint }
  /** El tiro se quedo sin blanco: otro lo tumbo o se fue del jardin. */
  | { readonly type: 'jetLost'; readonly jetId: number }
  /** La rueda dentada de Ada (T-081) paso por encima de un enemigo y le quito `damage` (si cae, sigue su `enemyKilled`). */
  | { readonly type: 'wheelHit'; readonly wheelId: number; readonly enemyId: number; readonly damage: number; readonly at: BoardPoint }
  /** La rueda dentada salio del jardin por la derecha: se acabo. */
  | { readonly type: 'wheelGone'; readonly wheelId: number }
  /** Un enemigo empieza a pisar los abrojos de `cell` (T-081). */
  | { readonly type: 'caltropsStepped'; readonly enemyId: number; readonly cell: Cell }
  /** Los abrojos de `cell` se gastaron o, `molten`, se fundieron con su casilla (Chernobyl, T-080): la casilla queda libre. */
  | { readonly type: 'caltropsGone'; readonly cell: Cell; readonly molten: boolean }
  /**
   * La traca de Ada (T-120) revento sobre `cell`: `enemyIds`, a quien dio arriba (lo que vuela y lo que salta). El que cae lleva su `enemyKilled`; la
   * que se espanta, su `flewOff`.
   */
  | { readonly type: 'firecrackerBurst'; readonly firecrackerId: number; readonly cell: Cell; readonly enemyIds: readonly number[] }
  /** Las chispas de la traca llegaron abajo y se acabo: `enemyIds`, a quien dieron. */
  | { readonly type: 'firecrackerSparks'; readonly firecrackerId: number; readonly cell: Cell; readonly enemyIds: readonly number[] }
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
   * Melissa (T-065, ML-10) avisa de su siguiente salto: su sombra marca `to` durante `warnMs`. Si `to` es null, salta desde la
   * columna de la salida: se va del jardin y se pierde la partida.
   */
  | { readonly type: 'flightWarned'; readonly enemyId: number; readonly from: Cell; readonly to: Cell | null; readonly warnMs: number }
  /** Melissa despega de `from` hacia `to` (ya en el estado; null, fuera del jardin). En el aire no le dan las balas ni las minas. */
  | { readonly type: 'flew'; readonly enemyId: number; readonly from: Cell; readonly to: Cell | null }
  /**
   * Melissa se posa en `cell`. Si aplasto lo que habia (ML-04: la columna estaba llena), le sigue `plantDestroyed`. `bounced`, la casilla del
   * paraguas en el que reboto antes de acabar ahi (T-119); va antes su `mountHit`.
   */
  | { readonly type: 'flightLanded'; readonly enemyId: number; readonly cell: Cell; readonly crushed: boolean; readonly bounced?: Cell }
  /**
   * Un jefe dormido en el tablero (T-056, MI-03: la estatua de Michelangelo; T-065, ML-05: el escudo de Melissa) se vacio: ya
   * tiene la vida entera otra vez, `maxHp`, y paga `reward` monedas en `at`. Si `toppled` (T-061), la tumbo antes de la ronda
   * final: la ronda se acaba y `reward` es lo que faltaba por salir con su extra, cobrado solo; si no, suelta su moneda como un
   * enemigo al caer.
   */
  | { readonly type: 'statueRefilled'; readonly enemyId: number; readonly maxHp: number; readonly reward: number; readonly toppled: boolean; readonly at: BoardPoint }
  /** Chernobyl (T-080, CH-09) empieza a fundir lo sembrado en `cell`: su fila se paro delante. Ya en `Enemy.smelter.melting`. */
  | { readonly type: 'meltStarted'; readonly enemyId: number; readonly cell: Cell }
  /**
   * Chernobyl entro en `cell` y la dejo fundida hasta el final de la partida (CH-07): ya en `MatchState.slag`. `lost`, si habia
   * algo sembrado y se perdio sin devolver nada (le sigue `plantDestroyed`).
   */
  | { readonly type: 'cellMolten'; readonly enemyId: number; readonly cell: Cell; readonly lost: boolean }
  /** Chernobyl forjo un Brick de su guardia (CH-05): `guard`, ya en el estado, en su sitio de la fila. */
  | { readonly type: 'guardForged'; readonly enemyId: number; readonly guard: Enemy }
  /** Chernobyl se enfurecio (CH-06): desde ahora cambia de carril en cada columna y forja antes. */
  | { readonly type: 'smelterEnraged'; readonly enemyId: number }
  /** Chernobyl esta al rojo vivo (T-085, CH-10): desde ahora anda mas deprisa. */
  | { readonly type: 'smelterRushing'; readonly enemyId: number }
  /** Chernobyl escupio metal fundido a `cell` (T-085, CH-11): ya en `Enemy.smelter.spit`, que brilla hasta que funda. */
  | { readonly type: 'spitThrown'; readonly enemyId: number; readonly cell: Cell }
  /**
   * El metal que escupio Chernobyl fundio `cell` (CH-11): ya en `MatchState.slag`. `lost`, si habia algo sembrado y se perdio
   * sin devolver nada (le sigue `plantDestroyed`). `sheltered`, si lo paro un paraguas (T-119): la casilla no se funde.
   */
  | { readonly type: 'spitLanded'; readonly enemyId: number; readonly cell: Cell; readonly lost: boolean; readonly sheltered?: boolean };

/** Lo que descubre a Brain (T-039): chocar con un escudo o la explosion de una mina o de la granada (`blast`). */
export type RevealCause = 'shield' | 'blast';
