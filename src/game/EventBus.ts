/**
 * Canal unico entre React y Phaser: el `EventBus`, los nombres de sus eventos (`GameEvents`) y los datos que viajan por
 * el (partida, cartas, paneles, rondas, jefes, fichas, tours, ruta, derrota y victoria).
 */
import * as Phaser from 'phaser';
import type { BossKind } from './core/combat';
import type { CardId, MatchState } from './core/match';
import type { DoorFight } from './core/doorFight';
import type { StatusEffect } from './core/immunity';
import type { OutbreakId } from './core/outbreaks';
import type { ElementType } from './core/plants';
import type { SideKind } from './core/gadgets';
import type { CarriedPower, PowerBlocker, PowerId } from './core/powers';
import type { DiveStage } from './core/diveFight';
import type { RebootFightStage } from './core/rebootFight';
import type { PerchStage } from './core/roofFight';
import type { RoundPhase } from './core/rounds';
import type { RunnerGift } from './core/runners';
import type { SeedPayout } from './core/seeds';
import type { TideStage } from './core/tide';
import type { Upgrades } from './core/workshop';
import type { Jobs } from './core/refuge';
import type { HealingAct, HpTrack, ResearchId } from './core/research';
import type { GreenhouseSite } from './view/greenhouseArt';

/** Canal unico entre React (interfaz) y Phaser (juego). */
export const EventBus = new Phaser.Events.EventEmitter();

export const GameEvents = {
  /** Phaser -> React. Payload: donde esta en la pagina el bocadillo de un jefe, o null al irse (`PageRect | null`): su barra se aclara si lo tapa. */
  bossBubble: 'boss-bubble',
  /** Phaser -> React. Payload: clave de la escena lista (`SCENES`: la portada del menu de inicio o el tablero, T-011). */
  sceneReady: 'scene-ready',
  /** Phaser -> React. Payload: saldo actual (number). */
  balanceChanged: 'balance-changed',
  /** Phaser -> React. Payload: fotogramas por segundo medidos en el ultimo segundo (number). */
  fpsSampled: 'fps-sampled',
  /** Phaser -> React. Payload: carta seleccionada (CardId | null). */
  selectionChanged: 'selection-changed',
  /** Phaser -> React. Payload: vidas que quedan (number). */
  livesChanged: 'lives-changed',
  /**
   * Phaser -> React. Payload: CardPreview | null. Con una carta de elemento sobre una disparadora que se puede
   * infundir, lo que costaria (D-04: la carta muestra "x3 = 225" y se pone en rojo si no alcanza). Null al salir.
   */
  cardPreview: 'card-preview',
  /** Phaser -> React. Payload: LossInfo. La partida se perdio; React muestra la pantalla de derrota. */
  matchLost: 'match-lost',
  /** Phaser -> React. Payload: WinInfo. Superada la ultima ronda, la del jefe (T-008); React muestra la victoria. */
  matchWon: 'match-won',
  /**
   * Phaser -> React. Sin payload. La derrota obligada (T-124): Boxer manda retirarse. No es una derrota ni se cobra; React saca el grito, funde a
   * negro y va al Invernadero.
   */
  matchRetreated: 'match-retreated',
  /**
   * Phaser -> React. Payload: BossInfo | null. Vida y fase del Creeper (T-008) para su barra. Solo se manda si cambia.
   * Al derrotarlo llega con la vida a 0; null cuando no hay jefe.
   */
  bossChanged: 'boss-changed',
  /**
   * Phaser -> React. Payload: OverloadInfo | null. La barra de sobrecarga del brote 4 (T-042): lo llena que esta y si esta
   * encendida. Null en un brote sin sobrecarga. Solo se manda si cambia (la barra, en pasos de un enemigo).
   */
  overloadChanged: 'overload-changed',
  /**
   * Phaser -> React. Payload: RoundInfo. Ronda en curso (T-007): numero, fase, cuenta atras de la preparacion, cartas
   * de la bandeja y aviso. Solo se manda si algo cambia (en la preparacion, cada segundo).
   */
  roundChanged: 'round-changed',
  /**
   * Phaser -> React. Payload: PlantPanel | null. Disparadora seleccionada con un clic (T-003): su nivel, lo que cuesta
   * el siguiente y donde esta en la pagina, para pintar el panel de subir de nivel junto a ella. Desde T-046, tambien lo
   * que devuelve arrancarla, y un muro seleccionado para arrancarlo. Null al cerrarlo.
   */
  plantPanel: 'plant-panel',
  /**
   * Phaser -> React. Payload: UnlockInfo. Empieza una ronda con algo nuevo (T-009, tambien la 1): React muestra el aviso
   * "¡YA LO TIENES!" y deja el juego en pausa hasta que el jugador lo acepta. Se repite al pedir el estado mientras no
   * se acepte.
   */
  unlocked: 'unlocked',
  /**
   * Phaser -> React. Payload: EntityInfo. Doble clic (o doble toque) sobre una planta, una mina o un enemigo (T-010):
   * React muestra su ficha y deja el juego en pausa hasta que el jugador la cierra.
   */
  entityInfo: 'entity-info',
  /** React -> Phaser. Payload: carta que el jugador toma del HUD (CardId). */
  cardPicked: 'card-picked',
  /** React -> Phaser. Payload: posicion del puntero mientras arrastra la carta o el poder (T-021) desde el HUD (PagePoint). */
  cardDragged: 'card-dragged',
  /** React -> Phaser. Payload: posicion donde suelta la carta o el poder (T-021) (PagePoint). */
  cardDropped: 'card-dropped',
  /**
   * Phaser -> React. Payload: PowerInfo[]. Poderes que lleva la partida (T-021), con sus cargas y si ahora se pueden usar,
   * para el panel izquierdo. Vacio: sin panel. Solo se manda si cambia.
   */
  powersChanged: 'powers-changed',
  /** Phaser -> React. Payload: poder elegido para apuntarlo en el tablero (PowerId | null). */
  powerSelected: 'power-selected',
  /**
   * React -> Phaser. Payload: poder que el jugador toma del panel (PowerId). Tomar el que ya estaba elegido lo suelta sin
   * gastarlo. Se lanza arrastrandolo al tablero o tocando despues una casilla, como una carta.
   */
  powerPicked: 'power-picked',
  /** React -> Phaser. Sin payload: soltar la carta elegida o cerrar el panel de la planta seleccionada (Esc). */
  selectionCancelled: 'selection-cancelled',
  /** React -> Phaser. Sin payload: subir un nivel la disparadora seleccionada (boton del panel). */
  levelUpRequested: 'level-up-requested',
  /**
   * React -> Phaser. Sin payload: arrancar la disparadora o el muro seleccionados (T-046). El panel lo manda al segundo
   * toque del boton, el que confirma.
   */
  uprootRequested: 'uproot-requested',
  /**
   * React -> Phaser. Sin payload: el regalo de los recaderos (T-077) ya se vio y sus monedas llegaron al marcador; la escena
   * las suma al saldo (`claimRunnerGift`). Sin regalo esperando, no hace nada.
   */
  runnerGiftClaimed: 'runner-gift-claimed',
  /**
   * React -> Phaser. Sin payload: el bocadillo de Boxer contra Brain ya se vio y sus monedas llegaron al marcador; la escena
   * las suma al saldo (`claimBoxerHelp`). Sin ayuda esperando, no hace nada.
   */
  boxerHelpClaimed: 'boxer-help-claimed',
  /** React -> Phaser. Sin payload: adelantar el ataque de la ronda en preparacion (boton "¡Que vengan!"). */
  attackRequested: 'attack-requested',
  /** React -> Phaser. Payload: si el juego queda en pausa (boolean). El menu de pausa lo controla. */
  pauseChanged: 'pause-changed',
  /** React -> Phaser. Payload: ronda (desde 1) del aviso de desbloqueo que el jugador acepto (T-009). */
  unlockAccepted: 'unlock-accepted',
  /** React -> Phaser. Sin payload: el HUD se monto y pide el estado actual. */
  stateRequested: 'state-requested',
  /** React -> Phaser. Sin payload: empezar una partida nueva desde cero (pantalla de derrota). */
  restartRequested: 'restart-requested',
  /**
   * React -> Phaser. Payload: MatchRequest. Desde el menu de inicio (T-011): la portada deja paso al tablero con una
   * partida nueva o con la guardada.
   */
  matchRequested: 'match-requested',
  /** React -> Phaser. Sin payload: guardar la partida ya (la pestana se oculta o se cierra, T-011). */
  saveRequested: 'save-requested',
  /**
   * React -> Phaser. Payload: MenuPlace (sin el, la portada). Volver al menu de inicio (T-011): el tablero guarda la
   * partida y deja paso a la escena de portada, que arranca ya en la portada o en el Invernadero (T-019).
   */
  exitRequested: 'exit-requested',
  /**
   * React -> Phaser. Payload: MenuPlace. Fuera de la partida, el jugador pasa de la portada al Invernadero o al reves
   * (T-019): la escena de portada cambia la batalla por el jardin de sus plantas, o al reves. Si ya esta ahi, no hace nada.
   */
  menuPlaceChanged: 'menu-place-changed',
  /**
   * React -> Phaser. Sin payload: en la portada se cambio, creo o borro un jugador (T-034). La portada ensena el escenario
   * del acto al que llego el jugador activo (T-054, ES5-03): si cambia, se funde y vuelve a empezar con el suyo.
   */
  playerChanged: 'player-changed',
  /**
   * React -> Phaser. Payload: boolean. Hay un tour de ayuda en pantalla (T-013, ADR-0012): la preparacion no descuenta,
   * pero el juego sigue vivo para que el jugador pueda hacer el gesto que se le ensena.
   */
  tourHold: 'tour-hold',
  /**
   * React -> Phaser. Payload: GameSpeed. Velocidad del juego (T-048): la del boton del HUD o la V. React la guarda (toda
   * partida empieza a ×1, VJ-05) y la repite al arrancar la escena (`sceneReady`), asi sobrevive al cambio de calidad.
   */
  speedChanged: 'speed-changed',
  /**
   * Phaser -> React. Payload: TourBoard. Mientras dura un tour: lo que se puede senalar en el tablero, ya en coordenadas
   * de la pagina. Solo se manda si cambia (tambien si cambia la ventana).
   */
  tourBoard: 'tour-board',
  /** Phaser -> React. Payload: TourArt. Dibujos de los bocadillos del tour, compuestos con las texturas del tablero. */
  tourArt: 'tour-art',
  /**
   * Phaser -> React. Payload: RouteArt. El jefe de cada brote recortado sobre transparente, compuesto con sus texturas,
   * para los lugares de la ruta de brotes (T-019). Lo manda la portada al arrancar y al pedirle el estado.
   */
  routeArt: 'route-art',
  /**
   * Phaser -> React. Payload: NurseryArt. La disparadora de cada nivel base (T-023), compuesta con sus texturas, para la
   * pantalla de las plantas del Invernadero. Lo manda la portada con `routeArt`.
   */
  nurseryArt: 'nursery-art',
  /**
   * React -> Phaser. Sin payload. El Taller de Ada (T-073) pide la foto de la ballesta con las mejoras que tiene el jugador:
   * al abrirse, al arrancar la escena y tras cada mejora.
   */
  workshopArtRequested: 'workshop-art-requested',
  /**
   * Phaser -> React. Payload: string (data URL). La ballesta con las mejoras del Taller del jugador (T-073), compuesta con
   * sus texturas, recortada sobre transparente. La manda la portada al pedirsela (`workshopArtRequested`).
   */
  workshopArt: 'workshop-art',
  /** React -> Phaser. Sin payload. La mesa de investigacion pide las fotos de sus hojas (T-105): al abrirse y al arrancar la escena. */
  researchArtRequested: 'research-art-requested',
  /** Phaser -> React. Payload: ResearchArt. Las fotos de las pasivas de la mesa y del Tirachinas, recortadas sobre transparente. La manda la portada. */
  researchArt: 'research-art',
  /**
   * React -> Phaser. Payload: GreenhouseVisit. Ir a un sitio del Invernadero (T-074, IV-03) o volver al plano (`site`
   * null): la camara de la escena se acerca a el o se aleja.
   */
  greenhouseVisit: 'greenhouse-visit',
  /**
   * React -> Phaser. Payload: GreenhouseLook. Lo que se ve del jugador en el plano del Invernadero (T-074): la disparadora
   * del vivero y la ballesta del banco. Al entrar y tras subir el nivel base o comprar una mejora.
   */
  greenhouseLook: 'greenhouse-look',
  /**
   * Phaser -> React. Payload: CinematicCutouts (`view/portrait.ts`). Creeper, el gusano y la disparadora recortados con sus
   * texturas, para los planos de la cinematica de la rebelion (T-049). Lo mandan la portada y el tablero al arrancar.
   */
  cinematicArt: 'cinematic-art',
  /** Phaser -> React. Payload: PlayerAction. El jugador acaba de hacer algo que un tour puede estar ensenando (T-013). */
  playerAction: 'player-action',
  /**
   * Phaser -> React. Payload: DroppedCoin. Una moneda en el suelo ya se puede recoger (T-013: la pista de la moneda). Se
   * repite con la misma `id` si cambia la ventana.
   */
  coinDropped: 'coin-dropped',
  /** Phaser -> React. Payload: CoinGone. La moneda del suelo se recogio o se perdio. */
  coinGone: 'coin-gone',
} as const;

/**
 * Donde se esta fuera de la partida (T-019): la portada, con la batalla de Creeper, o el Invernadero, con el jardin de
 * las plantas que el jugador ya tiene y sin enemigos.
 */
export type MenuPlace = 'cover' | 'greenhouse';

/** Partida que se pide desde el menu de inicio (T-011): nueva (sin `resume`) o la guardada, con su aviso sin aceptar. */
export interface MatchRequest {
  resume?: MatchState;
  /** Brote de la partida nueva (T-018); sin el, el primero. Una guardada ya lleva el suyo. */
  outbreak?: OutbreakId;
  /**
   * Poderes de la partida nueva (T-021) con su nivel (T-022): los comprados que se eligieron antes del brote; sin ellos,
   * ninguno. En desarrollo, `?poderes=`.
   */
  loadout?: CarriedPower[];
  /**
   * Nivel con el que nacen las disparadoras de la partida nueva (T-023): el nivel base comprado en el Invernadero; sin el,
   * el 1. En desarrollo, `?nivelbase=`. Una partida que se continua ya lleva el suyo.
   */
  baseLevel?: number;
  /** Mejoras del Taller de Ada de la partida nueva (T-073): las compradas; sin ellas, ninguna. En desarrollo, `?taller=`. */
  upgrades?: Upgrades;
  /** Lleva el Tirachinas (T-111): lo tiene quien lo hizo en la mesa de investigacion (T-113). En desarrollo, `?tirachinas=`. */
  slingshot?: boolean;
  /** Lleva la antiaerea aunque ningun brote vencido la ensene aun (T-118): solo en desarrollo, con `?antiaerea=`. */
  antiair?: boolean;
  /** Lleva el paraguas (T-119): igual, solo con `?paraguas=`. */
  umbrella?: boolean;
  /** Es el primer intento de un brote con derrota obligada (T-124). Una que se continua ya lo dice. */
  firstTry?: boolean;
  /** Las cartas que lleva la partida nueva (T-112, `matchCards`); sin ellas, todas. Una que se continua lleva las suyas. */
  cards?: readonly CardId[];
  /** Reparto del Refugio de la partida nueva (T-075): el de ahora; sin el, nadie trabaja. */
  jobs?: Jobs;
  /** Lo investigado en la mesa para la partida nueva (T-083): lo de ahora; sin ello, nada. */
  research?: readonly ResearchId[];
  pendingUnlock?: UnlockInfo | null;
}

/** Precio de infundir la disparadora bajo la carta elegida (ver `cardPreview`). Sale de `cardPlay` en core. */
export interface CardPreview {
  card: CardId;
  /** Elementos que se gastan: uno por canon. */
  multiplier: number;
  cost: number;
  /** Si el saldo alcanza. Si no, la carta se pone en rojo y soltarla no hace nada. */
  affordable: boolean;
}

/** Lo de subir de nivel en el panel (T-003). Sale de `levelUpOffer` en core. */
export interface LevelUpPanel {
  /** Tope de nivel de la ronda (T-009). */
  cap: number;
  /** En el tope: ronda (desde 1) en la que sube, o null si ya no sube. */
  capRaisedAt: number | null;
  /** Lo que cuesta subir un nivel; null en el tope (el boton dice "Maximo"). */
  cost: number | null;
  /** Por cuanto se multiplica el costo de un canon: sus canones ("x3 = 225"). */
  multiplier: number;
  /** Si el saldo alcanza para subir. */
  affordable: boolean;
}

/**
 * Panel de lo seleccionado (T-003): una disparadora o, desde T-046, un muro, que solo se puede arrancar (AR-08). Sale de
 * `levelUpOffer` y `uprootRefund` en core; la escena solo anade donde esta.
 */
export interface PlantPanel {
  /** Casilla de la planta ("carril:columna"): cambia al seleccionar otra. */
  id: string;
  /** Disparadora, muro (T-024), un artilugio (T-064, T-111), que no sube de nivel y se desmonta en vez de arrancarse, o la antiaerea (T-118), que se arranca. */
  subject: 'shooter' | 'wall' | SideKind;
  /** Nivel de la disparadora o de la antiaerea, que en la partida no sube; 1 en un muro o un artilugio. */
  level: number;
  /** Tramo de color de la medallita (cambia cada 5 niveles), para pintar la misma en el panel; null en nivel 1, que no lleva. */
  medalTier: number | null;
  /**
   * Subir de nivel, o null si aqui no se puede: en un muro, o rejugando un brote con arrancar traido de uno posterior antes
   * de la ronda que deja subir (T-046, AR-10). Entonces el panel solo trae "Arrancar".
   */
  levelUp: LevelUpPanel | null;
  /** Lo que devuelve arrancarlo (T-046) o desmontarla, o null si en esta partida aun no se puede arrancar. */
  uproot: number | null;
  /**
   * Artilugio: el nivel de sus dos mejoras (T-073), la cuerda y el virote o la horquilla y la liana; 1 sin mejorar (0.31.6). Null en
   * lo demas.
   */
  upgradeLevels: readonly [number, number] | null;
  /** El paraguas que la cubre (T-119): su nivel, del Taller de Ada, y la vida que le queda. Null sin el. */
  mount: { readonly level: number; readonly hp: number; readonly maxHp: number } | null;
  /** Dormida por Blaster (T-110): los segundos de ataque que le quedan, hacia arriba. Null si esta despierta. */
  napSeconds: number | null;
  /**
   * Donde se apoya el panel: sobre la cabeza de la planta, o bajo sus pies si arriba no cabe; si tampoco (un movil en
   * horizontal, en las filas de abajo), a la altura de su cuerpo, a su derecha o a su izquierda.
   */
  above: PagePoint;
  below: PagePoint;
  right: PagePoint;
  left: PagePoint;
}

/** Un rectangulo en pixeles de la pagina. */
export interface PageRect {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

/** Como se perdio la partida. */
/** Semillas de una partida acabada (T-020): lo que se cobro, de donde sale, y el saldo del jugador ya con ello. */
export interface SeedSummary {
  payout: SeedPayout;
  balance: number;
  /** Saldo de engranajes tras cobrar (T-073): lo cobrado va en `payout.gears`. */
  gears: number;
}

export interface LossInfo {
  /** Se perdio por el jefe: cruzo el jardin (T-008), y entonces se pierde aunque queden vidas, o es Blaster, que no cruza (T-110, `lostToBossOf`). */
  byBoss: boolean;
  seeds: SeedSummary;
}

export interface WinInfo {
  seeds: SeedSummary;
}

/** Barra del jefe (T-008). Sale del jefe del estado y de lo suyo en balance (`CREEPER`, `ELK_CLONER`). */
export interface BossInfo {
  /** Que jefe es (T-026): de el salen la cara de la barra y sus rotulos. */
  kind: BossKind;
  name: string;
  hp: number;
  maxHp: number;
  /** Fase 2 (Creeper): con la mitad de la vida o menos. */
  enraged: boolean;
  /** Umbrales de vida (fracciones) en los que salta de carril (Creeper): la barra los marca. Vacio si no salta. */
  jumpAt: number[];
  /**
   * Elk Cloner (T-026): versos que lleva desde el ultimo poema entero, cuantos hacen falta para el siguiente y si lo esta
   * anunciando. Null si el jefe no recita.
   */
  poem: { sung: number; every: number; warning: boolean } | null;
  /** Brain (T-039): si esta oculto (las plantas no le apuntan) o descubierto. Null si el jefe no se oculta. */
  hidden: boolean | null;
  /**
   * Morris (T-042): cada cuanto suelta ahora un gusano (MR-07) y si esta mordiendo algo, a media marcha (MR-06). Su retirada
   * (T-051): `retreat` mientras se da la vuelta y retrocede (`back`) o esta bajo tierra (`buried`), y desde que sale, `rush`, lo
   * que multiplica su paso (null antes). Null si el jefe no suelta gusanos.
   */
  brood: { everyMs: number; chewing: boolean; retreat: 'back' | 'buried' | null; rush: number | null } | null;
  /**
   * Michelangelo (T-056): si la estatua duerme (no se le puede vencer: al vaciarse vuelve llena, MI-03) o esta despierta, y
   * despierta, si muerde algo sin pararse (MI-10). Null si el jefe no es una estatua.
   */
  statue: { awake: boolean; chewing: boolean; flying: boolean } | null;
  /**
   * Chernobyl (T-080): si esta fundiendo lo que paro a su fila (CH-09) y si esta forjando un Brick para su guardia (CH-05); y
   * (T-085) si brilla el metal que escupio (CH-11) y, al rojo vivo (CH-10), lo que acelera (1,5 es un 50 % mas; null si no).
   * Null si el jefe no funde.
   */
  smelter: { melting: boolean; forging: boolean; spitting: boolean; rush: number | null } | null;
  /**
   * Code Red (T-089): si la marea esta alta o baja, lo que le queda (de 1 a 0, a saltos: `TIDE_STEPS` de `hud.ts`), lo que dura cada
   * salto, para que la barra lo llene seguido, y si esta a punto de cambiar (`CODE_RED.warnMs`). Null si el jefe no tiene marea.
   */
  tide: { stage: TideStage; left: number; stepMs: number; turning: boolean } | null;
  /**
   * Nimda (T-094): donde esta (asomado, entre puerta y puerta o a pie), cuantas puertas perdio ya para siempre y donde cae cada una en su
   * barra, de la primera a la ultima (la fraccion de vida a la que se cierra). Null si el jefe no pelea desde sus puertas.
   */
  doors: { stage: DoorFight['stage']; closed: number; at: readonly number[] } | null;
  /**
   * Sasser (T-101): si anda, cuenta o esta aturdido, y contando, lo que lleva cancelado el reinicio (de 0 a 1, a saltos: `CANCEL_STEPS` de
   * `hud.ts`; fuera de la cuenta, 0). Null si el jefe no reinicia.
   */
  reboot: { stage: RebootFightStage; cancel: number } | null;
  /** Blaster (T-110): escondido, apuntando o recien disparado, y a cuantas piezas apunta. Null si el jefe no pelea desde las azoteas. */
  roof: { stage: PerchStage; targets: number } | null;
  /**
   * Slammer (T-123): si da vueltas, cae o esta en el suelo; ahi, si lo tumbaron, lo que le queda para levantarse (de 1 a 0, a saltos: `DIZZY_STEPS`
   * de `hud.ts`) y lo que dura cada salto. Null si el jefe no se lanza en picado.
   */
  dive: { stage: DiveStage; dazed: boolean; left: number; stepMs: number } | null;
}

/**
 * La barra de sobrecarga (T-042) del brote 4: lo llena que esta (de 0 a 1, `overloadFill`) y si esta encendida
 * (`MatchState.overload`). Null en un brote sin sobrecarga: no hay barra.
 */
export interface OverloadInfo {
  fill: number;
  active: boolean;
  /** Donde se apaga (MR-04), para marcarlo en la barra. */
  offBelow: number;
}

/** Ronda en curso (T-007). Sale de `round` en el estado y de `rounds.ts` en core. */
export interface RoundInfo {
  /** Brote de la partida (T-018): de el salen su nombre ("Brote 1: Creeper") y sus tours. */
  outbreak: OutbreakId;
  /** Ronda en curso, desde 1 ("Ronda 3 de 10"). */
  number: number;
  /** Rondas del brote. */
  total: number;
  /** Ronda del combate contra el jefe (T-008), desde 1, o null si el brote no tiene. */
  bossRound: number | null;
  phase: RoundPhase;
  /** En la preparacion, segundos que faltan para el ataque (redondeados hacia arriba); null en otra fase. */
  prepSeconds: number | null;
  /** Cartas de la bandeja: las desbloqueadas. Las bloqueadas no se ven. */
  cards: CardId[];
  /** Los efectos que ahora no le hacen nada a los enemigos (T-088); con la marea de Code Red baja (T-089), ninguno. */
  immune: readonly StatusEffect[];
  /** Las mejoras del Taller con que se juega: de ellas sale lo que cuesta la carta de la ballesta (`cardCost`, 0.37.8). */
  upgrades: Upgrades;
  /** Elementos que ya se pueden infundir (el fuego se siembra solo una ronda antes de poder infundirlo). */
  infusable: ElementType[];
  /** Aviso de una linea con el concepto nuevo de la ronda. */
  notice: string;
  /** Semillas que llevan las rondas superadas de la partida, sin cobrar (T-020): el menu de pausa las ensena. */
  seeds: number;
  /** Poderes que lleva la partida (T-021), con o sin cargas: de ellos salen sus tours. */
  powers: PowerId[];
  /** El regalo de los recaderos del Refugio que espera a salir (T-077), o null: lo pone `useRunnerGift` (`useBoardGift.ts`). */
  runnerGift: RunnerGift | null;
  /** La ayuda de Boxer, contra Brain o al empezar el brote 12, espera a salir (`core/boxerHelp.ts`): la pone `useBoxerHelp`, tambien en el ataque. */
  boxerHelp: boolean;
}

/**
 * Algo nuevo que se puede usar desde esta ronda (T-009). Infundir fuego y hielo llegan juntos y se cuentan como uno.
 * `levelCap` es el tope de nivel nuevo de las disparadoras; `crossbow`, la ballesta de Ada (T-064); `antiair`, la dionea de Patty, y `umbrella`,
 * el paraguas de Ada (T-121).
 */
export type UnlockItem =
  | { id: 'shooter' | 'levelUp' | 'fireMine' | 'iceMine' | 'infuse' | 'fuse' | 'shield' | 'shieldInfuse' | 'uproot' | 'crossbow' | 'antiair' | 'umbrella' }
  | { id: 'levelCap'; level: number };

/** Aviso de lo desbloqueado al empezar una ronda (T-009). Sale de `roundUnlocks` en core. */
export interface UnlockInfo {
  /** Ronda, desde 1. */
  round: number;
  items: UnlockItem[];
}

/** Un poder del panel izquierdo (T-021): sus cargas y por que no se puede usar ahora (null si se puede). Sale de `powerBlocker`. */
export interface PowerInfo {
  id: PowerId;
  /** Su nivel (T-022): de el salen lo que hace y las cargas con que empezo. */
  level: number;
  charges: number;
  blocker: PowerBlocker | null;
  /** En marcha (A toda marcha, T-106): los segundos de ataque que le quedan. Null si no. */
  secondsLeft: number | null;
}

/** Color de la ficha de informacion (T-010): el de la planta, su elemento o el enemigo. */
export type InfoTone =
  // Una puerta en el cesped (T-093) y la silueta de quien se levantara con el reinicio (T-100)
  | 'door'
  | 'fallen'
  | 'plant'
  | 'fire'
  | 'ice'
  | 'shield'
  | 'worm'
  | 'armored'
  | 'spitter'
  | 'creeper'
  // Tropas del brote 2 (T-025): las copias van con el tono de su copion.
  | 'copycat'
  | 'copycatArmored'
  | 'copycatSpitter'
  | 'minstrel'
  // Elk Cloner (T-026): el oro de su cornamenta y su poema.
  | 'elkCloner'
  // Tropas del brote 3 (T-038).
  | 'lurker'
  | 'lurkerSpitter'
  | 'lurkerArmored'
  | 'skipper'
  // El Brick (T-079): el hierro de su plancha.
  | 'brick'
  // Tropas de la ciudad (T-098 y T-108): el color de cada bicho.
  | 'capper'
  | 'lid'
  | 'sprayer'
  | 'spotter'
  // Dropper (T-117): el verde de la libelula.
  | 'dropper'
  // Brain, jefe del brote 3 (T-039).
  | 'brain'
  // Morris, jefe del brote 4 (T-042).
  | 'morris'
  // Michelangelo, jefe del brote 5 (T-056): el marmol y el oro verdoso de sus grietas.
  | 'michelangelo'
  // Melissa, jefa del brote 6 (T-065): el amarillo de abeja y el lacre rojo de su sobre.
  | 'melissa'
  // Chernobyl, jefe del brote 7 (T-080): el metal al rojo sobre el carbon.
  | 'chernobyl'
  // Code Red (T-089): el rosa de su espuma sobre granate.
  | 'codeRed'
  | 'nimda'
  // Sasser (T-101): el ambar de sus farolillos sobre la noche.
  | 'sasser'
  // Blaster (T-110): el rojo de su linea de luz sobre la teja.
  | 'blaster'
  // Slammer y sus copias (T-123): el amarillo de su piel y el morado de la de ellas.
  | 'slammer'
  | 'slammerCopy'
  // Muro de hielo del poder (T-021).
  | 'iceWall'
  // Los abrojos de Ada (T-081): la chapa de sus estrellas.
  | 'caltrops';

/** Una fila de datos de la ficha: "Mordisco 57,5 (cada 1 s)". */
export interface InfoStat {
  label: string;
  value: string;
  /** Aclaracion en pequeno, o nada. */
  note?: string;
}

/** Estado del momento en la ficha (quemado, frenado, acelerado, contando...). */
export interface InfoTag {
  text: string;
  /**
   * `nursery`: lo que viene del Invernadero, como el nivel base (T-023) o las mejoras del Taller de Ada (T-073). `recruit`: una tropa que vuelve en otro brote con su
   * color (T-041, "Reclutado por Morris").
   */
  tone: 'fire' | 'ice' | 'haste' | 'alert' | 'calm' | 'nursery' | 'recruit';
}

/**
 * Ficha de informacion de una planta, una mina o un enemigo (T-010). La arma la escena con los datos del estado
 * (`view/entityInfo.ts`) y la foto sale de sus texturas (`view/portrait.ts`); React solo la pinta.
 */
export interface EntityInfo {
  /** Quien es ("planta:2:3", "enemigo:17"): cambia al abrir otra. */
  id: string;
  tone: InfoTone;
  title: string;
  /** Bajo el nombre: "2 cañones fusionados", "Jefe del mundo 1"... */
  subtitle: string;
  /** Nivel, con el tramo de su medallita (null en nivel 1) y una nota ("Tope 5"); null si no tiene (minas y Creeper). */
  level: { value: number; medalTier: number | null; note: string | null } | null;
  /** Vida que le queda y la llena, en enteros; null en lo que no tiene vida, como los abrojos de Ada (T-081). */
  hp: { current: number; max: number } | null;
  stats: InfoStat[];
  tags: InfoTag[];
  /** Como funciona, en una o dos frases. */
  about: string;
  /** Lo que cuenta Boxer del virus de verdad (T-032, VT-04): solo los jefes; null en lo demas. */
  lore: string | null;
  /** Foto (data URL de una imagen PNG). */
  portrait: string;
}

/** Coordenadas DOM de pagina; la escena las traduce a coordenadas del juego. */
export interface PagePoint {
  pageX: number;
  pageY: number;
}

/** Lo que un tour puede iluminar en el tablero (T-013), con forma de elipse: casillas, plantas, minas y su alcance. */
export type TourSpotId =
  | 'sowCell'
  | 'mineCell'
  | 'shooter'
  | 'infusable'
  | 'mine'
  | 'mineTarget'
  | 'fuseFrom'
  | 'fuseTo'
  | 'fireMine'
  | 'fireBlast'
  | 'iceMine'
  | 'iceBlast'
  // Escudo (T-024): donde sembrar el muro, el muro sembrado y la disparadora que se puede infundir con escudo
  | 'wallCell'
  | 'wall'
  | 'shieldInfusable'
  // Infundir el escudo arrastrando un muro (T-037): el muro y la disparadora a la que se puede llevar
  | 'wallSource'
  | 'wallTarget'
  // Poderes (T-021): adonde llevar la disparadora al recolocarla, donde lanzar la granada (con su alcance) y donde poner el
  // muro de hielo (sus tres casillas)
  | 'relocateTo'
  | 'grenadeCell'
  | 'grenadeBlast'
  | 'iceWallCells'
  // Los ingenios de Ada (T-081): una casilla del carril de la rueda, las tres casillas de los abrojos y la del centro de la traca (T-120)
  | 'wheelCell'
  | 'caltropsCells'
  | 'firecrackerCell'
  // La ballesta montada (T-064)
  | 'crossbow'
  // El Tirachinas (T-111): donde montarlo, detras de algo, y el montado.
  | 'slingshotCell'
  | 'slingshot'
  // La antiaerea sembrada (T-118).
  | 'antiair'
  // El paraguas (T-119): la pieza que cubrir y la que ya lo lleva.
  | 'coverable'
  | 'covered';

/**
 * Zonas del tablero que un tour ilumina con su contorno (T-013): el carril de una disparadora, el de la ballesta (T-064), el
 * de la rueda dentada (T-081), el cuadro de la traca (T-120), los tres de la antiaerea (T-118) y el borde por donde se cuelan.
 */
export type TourAreaId = 'shooterLane' | 'crossbowLane' | 'slingshotLane' | 'wheelLane' | 'firecrackerArea' | 'antiairLanes' | 'exit';

/** Elipse en coordenadas de la pagina: centro y radios. */
export interface TourSpot {
  x: number;
  y: number;
  rx: number;
  ry: number;
}

/**
 * Lo que se puede senalar ahora mismo en el tablero (T-013). Lo elige `tourCells` (`view/tourSpots.ts`) con las reglas;
 * la escena solo lo pasa a la pagina. Lo que no hay (sin planta, sin par para fusionar...) no viene.
 */
export interface TourBoard {
  spots: Partial<Record<TourSpotId, TourSpot>>;
  /** Contornos (las esquinas, en orden). */
  areas: Partial<Record<TourAreaId, PagePoint[]>>;
}

/** Dibujos de los bocadillos del tour (T-013): plantas, minas y el gusano, recortados (data URL de una imagen PNG). */
export type TourArtKey =
  | 'shooter'
  | 'shooter2'
  | 'shooterFire'
  | 'shooterIce'
  | 'shooterShield'
  | 'fireMine'
  | 'fireMineArmed'
  | 'iceMine'
  | 'iceMineArmed'
  | 'wall'
  | 'spitter'
  | 'worm'
  // Poderes (T-021): la granada encendida y un bloque del muro de hielo.
  | 'grenade'
  | 'iceBlock'
  // La ballesta de Ada (T-064), con la cuerda tensa y el virote cargado.
  | 'crossbow'
  // Los ingenios de Ada (T-081): la rueda dentada y una estrella de los abrojos.
  | 'gearWheel'
  | 'caltrops';
/**
 * Los dibujos y, con un escenario de otro suelo (T-054), la franja del suelo de esos dibujos (`tourGroundUrl`): sin ella,
 * la del jardin, que pinta el CSS. `dropper`, solo si la partida puede llevar la antiaerea (T-118) o lleva la traca (T-120).
 */
export type TourArt = Record<TourArtKey, string> & { ground?: string; dropper?: string };

/** Jefe de cada brote recortado (data URL), por el nombre del brote (ver `routeArt`). Uno sin jefe aun (T-024) no viene. */
export type RouteArt = Readonly<Partial<Record<OutbreakId, string>>>;

/** Foto de la disparadora recien sembrada (data URL) por nivel base, del 1 al maximo (T-023; ver `nurseryArt`). */
export type NurseryArt = Readonly<Record<number, string>>;

/** Foto (data URL) de la planta que queda con cada pasiva de la mesa (T-105), una fusionada y una infundida, las de vida (T-128), del Tirachinas con sus mejoras (T-113) y de la antiaerea (T-118), para su ficha del Laboratorio. */
export type ResearchArt = Readonly<Record<HealingAct | HpTrack | 'slingshot' | 'antiair' | 'umbrella', string>>;

/** Ir a un sitio del Invernadero o volver al plano (T-074; ver `greenhouseVisit`). */
export interface GreenhouseVisit {
  readonly site: GreenhouseSite | null;
  /** Con el viaje de la camara; sin el (movimiento reducido), la sala solo se oscurece. */
  readonly motion: boolean;
}

/** Lo del jugador que se ve en el plano del Invernadero (T-074; ver `greenhouseLook`). */
export interface GreenhouseLook {
  readonly baseLevel: number;
  readonly upgrades: Upgrades;
}

/** Algo que acaba de hacer el jugador y que un tour puede estar ensenando (T-013). */
export type PlayerAction =
  | { type: 'sow'; card: CardId }
  // Cubrir una pieza con una montura (T-119).
  | { type: 'cover' }
  /** `dragged`: infundio arrastrando una mina o un muro (T-024) sembrados, no con la carta. */
  | { type: 'infuse'; element: ElementType; dragged: boolean; /** Ademas la curo: la pasiva de la mesa (T-105). */ healed?: boolean }
  | { type: 'pick' }
  /** `level`: el nivel al que llega (en los que dan premio suena distinto). */
  | { type: 'levelUp'; level: number }
  | { type: 'fuse'; /** Ademas la curo (T-105). */ healed?: boolean }
  /** Arranco una disparadora o un muro (T-046). */
  | { type: 'uproot' }
  /** Desmonto un artilugio (T-064): la ballesta. */
  | { type: 'dismantle' }
  /** Tomo un poder del panel (T-021). */
  | { type: 'powerPicked'; power: PowerId }
  /** Uso un poder (T-021): recoloco una disparadora, lanzo la granada o puso el muro de hielo. */
  | { type: 'power'; power: PowerId; /** Lo recolocado llego impulsado (T-105). */ boosted?: boolean };

/** Moneda en el suelo que ya se puede recoger (T-013): donde esta en la pagina y cuanto mide. */
export interface DroppedCoin {
  id: number;
  at: PagePoint;
  /** Diametro en pixeles de la pagina. */
  size: number;
}

export interface CoinGone {
  id: number;
  /** Se recogio (si no, se perdio en el suelo). */
  collected: boolean;
}
