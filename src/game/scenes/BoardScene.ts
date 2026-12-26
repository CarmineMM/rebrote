/**
 * Escena del tablero (`BoardScene`, T-001, ADR-0008): avanza la partida, la pinta, anima lo que pasa y atiende al jugador.
 *
 * Escena del tablero (`BoardScene`, T-001; ADR-0008): avanza la partida con las reglas de `core/` (`stepRound`,
 * `stepIncome`, `stepCombat`), pinta lo que hay, anima los eventos y atiende al jugador (cartas, arrastrar y fusionar,
 * inventos, subir de nivel, ficha), con pausa, derrota, victoria y partida guardada.
 *
 * Lo que no depende del bucle esta en `board/` (T-059): aspecto y ritmo (`look.ts`), piezas del estado (`state.ts`), lo
 * que se cuenta al HUD (`hud.ts`), la ficha (`info.ts`), lo que senalan los tours (`tourBoard.ts`) y las monedas
 * (`coins.ts`).
 */
import * as Phaser from 'phaser';
import { actionBonusCue, actionCue, brickSteps, chernobylSteps, combatCues, grenadeTicks, meltCrackles, mineTicks, roundCues, throttleCues } from '../audio/cues';
import { sfx } from '../audio/sfx';
import { BOARD, LIMITS, MINE, SHIELD } from '../config/balance';
import { cellAt, cellCenter, type BoardPoint, type Cell } from '../core/board';
import { enemyMaxHp, enemyReward, isBoss, isDefeated, spawnEnemy, stepCombat, type BossKind, type CombatEvent, type Enemy, type EnemyKind } from '../core/combat';
import { coveredIds } from '../core/cover';
import { rollKillReward, stepIncome } from '../core/economy';
import {
  cardElement,
  cardPlay,
  cardTap,
  createMatch,
  crossbowAt,
  earn,
  fusePlants,
  fusedPlant,
  fusionBlocker,
  fusionTargets,
  iceAt,
  infuseWithElement,
  levelUpOffer,
  levelUpPlant,
  mineAt,
  elementDragBlocker,
  elementInfusion,
  elementInfusionTargets,
  plantAt,
  playCard,
  sownAt,
  uprootRefund,
  uprootSown,
  sownElement,
  sownMaxHp,
  wallAt,
  type CardId,
  type MatchState,
  type Mine,
  type Plant,
  type Wall,
} from '../core/match';
import { isFiringPiece, type Crossbow } from '../core/gadgets';
import type { Upgrades } from '../core/workshop';
import {
  ICE_WALL_MAX_SPAN,
  grenadeBlocker,
  iceWallBlocker,
  placeIceWall,
  powerBlocker,
  relocateBlocker,
  relocateSourceBlocker,
  relocatePlant,
  throwGrenade,
  isDeviceId,
  type CarriedPower,
  type DeviceId,
  type PowerId,
} from '../core/powers';
import { FIRST_OUTBREAK, outbreakScript, roundCount, type OutbreakId } from '../core/outbreaks';
import { plantMaxHp } from '../core/plants';
import type { SeedPayout } from '../core/seeds';
import { NORMAL_SPEED, gameDelta, validSpeed, type GameSpeed } from '../core/speed';
import {
  availableCards,
  carriedFeatures,
  createRound,
  infuseFeature,
  isBossPreparing,
  isBossRound,
  isUnlocked,
  isWon,
  matchUnlocks,
  startAttack,
  stepRound,
  unlockRound,
  type RoundEvent,
} from '../core/rounds';
import { claimRunnerGift, rollRunners } from '../core/runners';
import { claimBoxerHelp, stepBoxerHelp } from '../core/boxerHelp';
import {
  EventBus,
  GameEvents,
  type BossInfo,
  type CardPreview,
  type LossInfo,
  type MenuPlace,
  type PagePoint,
  type PlayerAction,
  type SeedSummary,
  type UnlockInfo,
  type UnlockItem,
  type WinInfo,
} from '../EventBus';
import type { TitleSceneData } from './TitleScene';
import { createAmbience, type Ambience } from '../view/ambience';
import { BoardLabel, drawArea, drawCell, type LabelLine } from '../view/boardMarks';
import { BulletView } from '../view/bulletView';
import { BoltView } from '../view/boltView';
import { bossShouts, createBossOmen, createEnemyView, type BossOmen } from '../view/bossView';
import { BrainView } from '../view/brainView';
import { MorrisView } from '../view/morrisView';
import { BugView } from '../view/bugView';
import { CreeperView, OMEN_LEAP_MS, OMEN_SPOT, bossLoadProgress } from '../view/creeperView';
import { CrossbowView, carriedCrossbow, crossbowLook } from '../view/crossbowView';
import { ElkClonerView } from '../view/elkClonerView';
import { Effects, type FloatTextOptions } from '../view/effects';
import { DRAG_LOOK, FusionDragView, carriedMine, carriedShooter, carriedWall, dragGround } from '../view/fusionDragView';
import { GrenadeView } from '../view/grenadeView';
import { ICE_LOOK, IceBlockView } from '../view/iceWallView';
import { DEPTH, SCENERY, entityDepth, perspective } from '../view/layout';
import { MineView, mineAreaColor, mineScale } from '../view/mineView';
import { WallView, wallScale } from '../view/wallView';
import { PlantView, plantPlacement } from '../view/plantView';
import { cinematicCutouts, portraitUrl } from '../view/portrait';
import { sceneryOf, streetAwake } from '../view/scenery';
import { QUALITY_PROFILES, type QualityLevel, type QualityProfile } from '../view/quality';
import { createSpitView, type SpitSprite } from '../view/spitView';
import { VerseView } from '../view/verseView';
import {
  CROSSBOW_SIZE,
  ICE_BLOCK_SIZE,
  MINE_SIZE,
  SHOOTER_SIZE,
  WALL_SIZE,
  iceBlockTexture,
  registerTextures,
  shooterTexture,
  mineTexture,
  wallTexture,
} from '../view/textures';
import { wallWear } from '../view/wallArt';
import { WORM_LOOK, WormView, type EnemyView } from '../view/wormView';
import { formatAmount, text } from '../../i18n';
import { isOutbreakDefeated, playerProgress } from '../progress';
import { clearSave, writeSave } from '../save';
import { SCENES } from './keys';
import { FpsMeter, applyPostFx, emitIfChanged, fitCamera } from './sceneKit';
import { pretintOutbreak } from '../view/troopPretint';
import { warmBatchShaders } from '../view/shaderWarmup';
import { CoinDrops } from './board/coins';
import { tourArtOf, tourBoardOf } from './board/tourBoard';
import { frontmost, groundTarget, infoOf, type Touched } from './board/info';
import { plantPanelOf } from './board/plantPanel';
import { bossInfo, lostToBossOf, overloadInfo, powersInfo, roundInfo } from './board/hud';
import { DEBUG, LOOK } from './board/look';
import { stressMatch } from './board/stress';
import { BossStages } from './board/bossStages';
import { relocateTexts, showBlocked } from './board/cellTexts';
import { BoostStage, showHealed, showInfused } from './board/boostStage';
import { DeviceStage } from './board/deviceStage';
import { immunitiesOf } from '../core/immunity';
import { showResisted } from '../view/resistView';
import { aimGrenade, aimIceWall } from './board/powerAim';
import { SleeperStage } from './board/sleepers';
import { cellKey, infoKey, keyCell, sameCell, type InfoTarget, type PlantDrag, type PlantPress, type Relocation, type SownInfoKind } from './board/state';

/** Datos con los que arranca la escena (ver createGame); en una partida nueva, el reparto del Refugio (T-075) y lo investigado (T-083) de ahora. */
export interface BoardSceneData extends Partial<Pick<MatchState, 'jobs' | 'research'>> {
  quality: QualityLevel;
  /** Partida a continuar: al cambiar el nivel grafico o el idioma, que recrean el juego, o al cargar la guardada (T-011). */
  resume?: MatchState;
  /** Brote de la partida nueva (T-018), si no se continua otra. Sin el, el primero. */
  outbreak?: OutbreakId;
  /** Aviso de lo desbloqueado que el jugador no habia aceptado en la partida guardada (T-011): vuelve a salir. */
  pendingUnlock?: UnlockInfo | null;
  /** Arrancar en pausa (por ejemplo, si se cambia la calidad desde el menu de pausa). */
  paused?: boolean;
  /** Poderes de la partida nueva (T-021) con su nivel (T-022): los elegidos antes del brote. Una que se continua lleva los suyos. */
  loadout?: CarriedPower[];
  /** Nivel base de la partida nueva (T-023): el comprado en el Invernadero; sin el, el 1. Una que se continua lleva el suyo. */
  baseLevel?: number;
  /** Mejoras del Taller de Ada de la partida nueva (T-073): las compradas; sin ellas, ninguna. Una que se continua lleva las suyas. */
  upgrades?: Upgrades;
}

/**
 * Tablero, siembra, moneda y combate. Las reglas viven en src/game/core/: aqui se avanza la partida,
 * se pinta lo que hay y se anima lo que paso (ADR-0008).
 */
export class BoardScene extends Phaser.Scene {
  private match!: MatchState;
  private selected: CardId | null = null;
  /** Casilla bajo el puntero (o bajo la carta arrastrada), si cae en el tablero. */
  private hoverCell: Cell | null = null;
  private highlight!: Phaser.GameObjects.Graphics;
  private ghost!: Phaser.GameObjects.Image;
  private fx!: Effects;
  private ambience!: Ambience;
  private level: QualityLevel = 'medium';
  private quality: QualityProfile = QUALITY_PROFILES.medium;
  private resume: MatchState | undefined;
  /** Brote de la partida nueva, si no se continua otra (T-018). */
  private outbreak: OutbreakId = FIRST_OUTBREAK;
  private plantViews = new Map<string, PlantView>();
  /** Vistas de los enemigos por id: gusanos (`WormView`) y los jefes (`CreeperView`, T-008; `ElkClonerView`, T-026). */
  private wormViews = new Map<number, EnemyView>();
  /** Creeper preparandose a la derecha (T-008), mientras toca verlo. */
  private omen: BossOmen | null = null;
  /** Lo que pago tumbar a Michelangelo (T-061): sale bajo "¡Ronda N superada!" en cuanto la ronda acaba, en el paso siguiente. */
  private speedBonus = 0;
  /** La casilla agrietada a la que saltara la estatua de Michelangelo (T-056, MI-06): solo en su brote. */
  private sleepers: SleeperStage | null = null;
  private bossStages: BossStages | null = null;
  /** Los ingenios de Ada (T-081): la rueda dentada y los abrojos. */
  private devices: DeviceStage | null = null;
  private boosts: BoostStage | null = null;
  /** La partida se perdio porque el Creeper cruzo el jardin (T-008). */
  private lostToBoss = false;
  /** Ultima barra del jefe enviada al HUD, para avisar solo cuando cambia. */
  private bossKey = '';
  /** Ultima barra de sobrecarga mandada al HUD (T-042). */
  private overloadKey = '';
  private lastBoss: BossInfo | null = null;
  private bulletViews = new Map<number, BulletView>();
  private mineViews = new Map<string, MineView>();
  /** Muros (T-024): el escudo sembrado solo. */
  private wallViews = new Map<string, WallView>();
  /** La ballesta de Ada (T-064), por casilla, y sus virotes en vuelo, por id. */
  private crossbowViews = new Map<string, CrossbowView>();
  private boltViews = new Map<number, BoltView>();
  private spitViews = new Map<number, SpitSprite>();
  /** Versos de los juglares en vuelo (T-025). */
  private verseViews = new Map<number, VerseView>();
  /** Granadas del poder en vuelo o contando (T-021), por id. */
  private grenadeViews = new Map<number, GrenadeView>();
  /** Bloques del muro de hielo del poder (T-021), por casilla. */
  private iceViews = new Map<string, IceBlockView>();
  /** Poder elegido en el panel para apuntarlo en el tablero (T-021), o null. */
  private power: PowerId | null = null;
  /** Disparadora en la mano para recolocarla (T-021), o null. */
  private relocation: Relocation | null = null;
  /** Bloques fantasma del muro de hielo mientras se apunta (T-021). */
  private iceGhosts: Phaser.GameObjects.Image[] = [];
  /** Ultimo panel de poderes enviado al HUD, para avisar solo cuando cambia. */
  private powersKey = '';
  /** Lo que trae la partida nueva del Invernadero: poderes (T-021), nivel base (T-023), mejoras del Taller (T-073) y reparto (T-075). */
  private kit: Pick<BoardSceneData, 'loadout' | 'baseLevel' | 'upgrades' | 'jobs' | 'research'> = {};
  /** Siguiente copion que suelta la tecla K en desarrollo (T-025). */
  private debugCopycat = 0;
  /** Que Lurker suelta la tecla L la proxima vez (T-038). */
  private debugLurker = 0;
  /** Rotulo sobre la disparadora a la que apunta una carta de elemento: lo que costaria infundirla o por que no se puede. */
  private cardLabel!: BoardLabel;
  /** Ultimo precio de infusion enviado al HUD, para avisar solo cuando cambia. */
  private previewKey = '';
  private press: PlantPress | null = null;
  private drag: PlantDrag | null = null;
  /** Ultimo toque sobre algo con ficha, para reconocer el doble clic (T-010). */
  private lastTap: { key: string; time: number; x: number; y: number } | null = null;
  /** Disparadora seleccionada con un clic para subirla de nivel (T-003), y su marca en el suelo. */
  private picked: Cell | null = null;
  private pickedMark!: Phaser.GameObjects.Graphics;
  /** Ultimo panel enviado al HUD, para avisar solo cuando cambia. */
  private panelKey = '';
  private cursor = 'default';
  /** Sin vidas: el combate se detiene y React muestra la derrota. */
  private defeated = false;
  /** Superada la ultima ronda (T-007): el combate se detiene y React muestra la victoria. */
  private won = false;
  /** Ultima ronda enviada al HUD, para avisar solo cuando cambia. */
  private roundKey = '';
  /** Medicion de fps en tiempo real (el reloj del juego se frena cuando va lento, no sirve para esto). */
  private readonly fps = new FpsMeter();
  /** Aviso sin aceptar de la partida cargada (T-011), para volver a sacarlo al crear la escena. */
  private restoredUnlock: UnlockInfo | null = null;
  /** Aviso de desbloqueo (T-009) que el jugador aun no acepto: se repite si el HUD pide el estado. */
  private pendingUnlock: UnlockInfo | null = null;
  /** Pausa pedida por el HUD. Phaser marca la escena como activa al terminar create(): se aplica despues. */
  private wantPaused = false;
  /**
   * Hay un tour de ayuda en pantalla (T-013, ADR-0012): la preparacion no descuenta y se le manda a React lo que puede
   * senalar. Lo dice React con `tourHold`, tambien al arrancar la escena (responde a `sceneReady`).
   */
  private tourHold = false;
  /**
   * Velocidad del juego (T-048): cuanto tiempo de juego trae cada fotograma a la ronda, al goteo y al combate. La guarda
   * React y la manda con `speedChanged`, tambien al arrancar la escena (responde a `sceneReady`), como `tourHold`.
   */
  private speed: GameSpeed = NORMAL_SPEED;
  /** Ultimo `tourBoard` enviado, para avisar solo cuando cambia. */
  private tourBoardKey = '';
  /** Monedas del suelo y las que vuelan al saldo (`board/coins.ts`). */
  private coins!: CoinDrops;
  private created = false;

  constructor() {
    super('BoardScene');
  }

  init(data: Partial<BoardSceneData>): void {
    this.level = data.quality ?? 'medium';
    this.quality = QUALITY_PROFILES[this.level];
    this.resume = data.resume;
    this.outbreak = data.outbreak ?? FIRST_OUTBREAK;
    this.restoredUnlock = data.pendingUnlock ?? null;
    this.wantPaused = data.paused ?? false;
    this.kit = { loadout: data.loadout, baseLevel: data.baseLevel, upgrades: data.upgrades, jobs: data.jobs, research: data.research };
    this.created = false;
  }

  create(): void {
    // B-02 (T-018): una partida nueva empieza con el tablero vacio y el saldo inicial de su brote. Si su jefe ya estaba
    // vencido, sus semillas dan menos (T-020, C-03). Sus disparadoras nacen en el nivel base (T-023). Trae lo desbloqueado
    // en brotes posteriores ya vencidos (T-037, norma ES-03).
    if (this.resume) {
      this.match = this.resume;
    } else {
      const progress = playerProgress.read();
      const replay = isOutbreakDefeated(progress, this.outbreak);
      const carried = carriedFeatures(this.outbreak, progress.defeated);
      this.match = createMatch(undefined, 0, this.outbreak, replay, this.kit.loadout, this.kit.baseLevel, carried, this.kit.upgrades, this.kit.jobs, this.kit.research, progress.replayed.includes(this.outbreak));
    }
    this.selected = null;
    this.hoverCell = null;
    this.defeated = false;
    this.won = false;
    this.roundKey = '';
    this.press = null;
    this.drag = null;
    this.lastTap = null;
    this.picked = null;
    this.panelKey = '';
    this.cursor = 'default';
    // Reiniciar la partida vuelve a pasar por aqui: nada de la anterior debe sobrevivir.
    this.plantViews = new Map();
    this.wormViews = new Map();
    this.bulletViews = new Map();
    this.mineViews = new Map();
    this.wallViews = new Map();
    this.crossbowViews = new Map();
    this.boltViews = new Map();
    this.spitViews = new Map();
    this.verseViews = new Map();
    this.grenadeViews = new Map();
    this.iceViews = new Map();
    this.power = null;
    this.relocation = null;
    this.powersKey = '';
    this.previewKey = '';
    this.omen = null;
    this.lostToBoss = false;
    this.bossKey = '';
    this.lastBoss = null;
    this.pendingUnlock = null;
    this.tourHold = false;
    this.speed = NORMAL_SPEED;
    this.tourBoardKey = '';
    this.coins = new CoinDrops(this, this.quality, { fx: () => this.fx, collect: (amount) => this.credit(amount), toPage: (x, y) => this.worldToPage(x, y) });

    registerTextures(this, this.quality.renderScale, crossbowLook(this.match.upgrades));
    // T-060: las tropas que vuelven, tenidas, y los shaders del lote, compilados ya: no en mitad del ataque.
    pretintOutbreak(this, this.match.outbreak);
    warmBatchShaders(this.game);
    this.fitView();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.fitView, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off(Phaser.Scale.Events.RESIZE, this.fitView, this));
    // Salir al menu o empezar otra partida: lo que sonaba en el jardin se calla (T-014).
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => sfx.stopWorld());
    // El escenario de su brote (T-054): el jardin del refugio en la defensa y afuera en el viaje. Su terreno se pinta aqui.
    this.ambience = createAmbience(this, this.quality, { scenery: sceneryOf(this.match.outbreak), awake: streetAwake(playerProgress.read().defeated) });
    applyPostFx(this, this.quality);
    this.createCursorFeedback();
    this.fx = new Effects(this, this.quality);
    this.cardLabel = new BoardLabel(this, this.fx);
    this.restoreEntities();
    this.syncOmen(false);
    // T-056 y T-065: el jefe que espera en el tablero y su casilla marcada (si se carga en la preparacion, ya esta).
    this.sleepers = SleeperStage.create(this, this.fx, () => this.wormViews, this.match);
    this.bossStages = BossStages.create(this, this.fx, () => this.wormViews, this.match, (enemy, emerge = true) => this.addWormView(enemy, emerge), () => this.omen, (cell) => this.sownHurt(cell), (cell) => this.plantViews.get(cellKey(cell)) ?? this.crossbowViews.get(cellKey(cell)), (cell) => this.showEvent({ type: 'plantDestroyed', cell }));
    this.devices = DeviceStage.create(this, this.fx, this.match);
    this.boosts = new BoostStage(this, this.fx, this.match);

    this.bindPointer();
    this.bindHud();
    if (import.meta.env.DEV) this.bindDebugKeys();
    this.fps.reset();

    this.events.once(Phaser.Scenes.Events.CREATE, () => {
      this.created = true;
      this.applyPause(this.wantPaused);
    });

    // Lo que sale en la cinematica de la rebelion, al vencer a Creeper (T-049): recortado con las texturas del tablero.
    EventBus.emit(GameEvents.cinematicArt, cinematicCutouts(this));
    EventBus.emit(GameEvents.sceneReady, this.scene.key);
    // Partida nueva: aviso de lo que trae la ronda 1 (T-009). Una partida que se continua ya lo dio; una cargada (T-011)
    // vuelve a sacar el que no se habia aceptado.
    if (!this.resume) this.announceUnlocks(this.match.round.index);
    else this.pendingUnlock = this.restoredUnlock;
    this.emitState();
    // Una partida perdida (o ganada) que se recrea (por ejemplo, al cambiar la calidad) sigue igual.
    if (isDefeated(this.match)) this.enterDefeat(0);
    else if (isWon(this.match)) this.enterVictory(0);
    // Se guarda al empezar (T-011): una partida nueva sustituye a la guardada.
    else this.saveGame();
  }

  /** Lienzo y camara a la medida de la pantalla (ADR-0007, `fitCamera`). Las monedas del suelo cambian de sitio en la pagina. */
  private fitView(): void {
    fitCamera(this, this.quality.renderScale);
    this.coins.refit();
  }

  /**
   * Congela la escena entera (temporizadores, tweens, particulas, input); se sigue viendo detras del menu.
   * Se aplica en el acto (`sys`), no en cola como `this.scene.pause()`: si la pausa se quita y se vuelve a poner
   * enseguida (aceptar un aviso de desbloqueo y que salga el siguiente, T-009), la cola leia un estado viejo y la escena
   * se quedaba en pausa sin nada abierto.
   */
  private applyPause(paused: boolean): void {
    this.wantPaused = paused;
    if (!this.created) return;
    // Un arrastre a medias no sobrevive a la pausa: la planta vuelve a su casilla (tambien la que se recoloca, T-021).
    if (paused) {
      this.cancelDrag();
      this.cancelRelocation();
    }
    if (paused && this.sys.isActive()) {
      this.sys.pause();
    } else if (!paused && this.sys.isPaused()) {
      this.sys.resume();
      // La pausa no cuenta como fotogramas lentos.
      this.fps.reset();
    }
  }

  /** Estado de la partida para continuarla en un juego nuevo (al cambiar el nivel grafico o el idioma). */
  snapshot(): MatchState {
    return this.match;
  }

  /**
   * Guarda la partida tal como esta (T-011, I-02), con el aviso de lo desbloqueado si aun no se acepto. Una partida
   * acabada no se guarda: al perder o ganar se borra (I-04).
   */
  private saveGame(): void {
    if (this.defeated || this.won) return;
    writeSave(this.match, this.pendingUnlock);
  }

  update(_time: number, delta: number): void {
    this.ambience.update(delta);
    this.drag?.view.update(delta);
    this.relocation?.view.update(delta);
    if (!this.defeated && !this.won) this.advance(delta);
    // El panel sigue a la planta aunque cambie la ventana (pantalla completa, giro del movil...).
    if (this.picked) this.emitPlantPanel();
    // Lo que senala un tour sigue a lo sembrado y a la ventana (T-013).
    if (this.tourHold) this.emitTourBoard();
    this.fps.tick();
  }

  /**
   * Recompensa por un enemigo eliminado en `at` (punto del tablero): la de su tipo (`ENEMIES[kind].reward`, T-009), o la de
   * una copia (T-025, `enemyReward`). La mayoria de las veces se cobra sola; a veces la moneda queda en el suelo. El que no
   * da nada (Creeper), nada.
   */
  rewardKill(at: BoardPoint, enemy: Pick<Enemy, 'kind' | 'clone'>, random?: () => number): void {
    this.rewardCoins(at, enemyReward(enemy), random);
  }

  /**
   * Suelta `base` monedas en `at`, como un enemigo al caer: casi siempre se cobran solas y a veces quedan en el suelo para
   * recogerlas (T-010). La estatua de Michelangelo, al vaciarse (T-056, MI-03), tambien.
   */
  rewardCoins(at: BoardPoint, base: number, random?: () => number): void {
    if (base <= 0) return;
    const reward = rollKillReward(base, random);
    if (reward.kind === 'auto') {
      this.credit(reward.amount, at);
    } else {
      this.coins.drop(at, reward.amount);
    }
  }

  // -------------------------------------------------------------------------
  // Preparacion

  /** Al continuar una partida, vuelve a pintar plantas, minas, gusanos y balas donde estaban. */
  private restoreEntities(): void {
    this.match.plants.forEach((lane, laneIndex) =>
      lane.forEach((sown, col) => {
        if (sown?.kind === 'shooter') this.addPlantView({ lane: laneIndex, col }, sown, false);
        if (sown?.kind === 'mine') this.addMineView({ lane: laneIndex, col }, sown, false);
        if (sown?.kind === 'wall') this.addWallView({ lane: laneIndex, col }, sown, false);
        if (sown?.kind === 'crossbow') this.addCrossbowView({ lane: laneIndex, col }, sown, false);
        if (sown?.kind === 'ice') this.iceViews.set(cellKey({ lane: laneIndex, col }), new IceBlockView(this, this.fx, { lane: laneIndex, col }, sown, false));
      }),
    );
    this.match.grenades.forEach((grenade) => this.grenadeViews.set(grenade.id, new GrenadeView(this, this.fx, grenade, false)));
    this.match.enemies.forEach((enemy) => this.addWormView(enemy, false));
    this.match.bullets.forEach((bullet) => this.bulletViews.set(bullet.id, new BulletView(this, this.fx, bullet, false)));
    this.match.bolts.forEach((bolt) => this.boltViews.set(bolt.id, new BoltView(this, this.fx, bolt, false, this.match.upgrades)));
    this.match.spits.forEach((spit) => this.spitViews.set(spit.id, createSpitView(this, this.fx, spit, false)));
    this.match.verses.forEach((verse) => this.verseViews.set(verse.id, new VerseView(this, this.fx, verse, false)));
  }

  private createCursorFeedback(): void {
    this.highlight = this.add.graphics().setDepth(DEPTH.highlight).setVisible(false);
    this.tweens.add({ targets: this.highlight, alpha: 0.55, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.pickedMark = this.add.graphics().setDepth(DEPTH.highlight).setVisible(false);
    this.tweens.add({ targets: this.pickedMark, alpha: 0.5, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    // Planta fantasma: muestra donde quedara la disparadora antes de soltarla.
    this.ghost = this.add
      .image(0, 0, shooterTexture(1))
      .setOrigin(0.5, SHOOTER_SIZE.footY / SHOOTER_SIZE.height)
      .setAlpha(0.55)
      .setVisible(false);
    this.tweens.add({ targets: this.ghost, alpha: 0.3, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    // Muro de hielo fantasma (T-021): un bloque por casilla, tantos como el muro mas largo (T-022).
    this.iceGhosts = Array.from({ length: ICE_WALL_MAX_SPAN }, () =>
      this.add
        .image(0, 0, iceBlockTexture(0))
        .setOrigin(ICE_BLOCK_SIZE.footX / ICE_BLOCK_SIZE.width, ICE_BLOCK_SIZE.footY / ICE_BLOCK_SIZE.height)
        .setAlpha(LOOK.iceGhostAlpha)
        .setVisible(false),
    );
  }

  private bindPointer(): void {
    this.input.mouse?.disableContextMenu();

    this.input.on(Phaser.Input.Events.POINTER_MOVE, (pointer: Phaser.Input.Pointer) => {
      if (this.drag) {
        if (pointer.id === this.drag.pointerId) this.moveDrag(pointer);
        return;
      }
      // Poderes (T-021): la planta que se recoloca sigue al puntero; la granada y el muro apuntan a la casilla del suelo.
      if (this.relocation) {
        this.moveRelocation(pointer);
        return;
      }
      if (this.power) {
        this.hover(this.cellAtScreen(pointer.worldX, pointer.worldY));
        this.setCursor(this.power === 'relocate' && this.plantCellAtScreen(pointer.worldX, pointer.worldY) ? 'grab' : 'pointer');
        return;
      }
      const press = this.press;
      if (press && pointer.id === press.pointerId) {
        if (!pointer.isDown) {
          this.press = null;
        } else if (
          (press.kind === 'element' || this.canDragPlants()) &&
          Phaser.Math.Distance.Between(press.x, press.y, pointer.worldX, pointer.worldY) >= DRAG_LOOK.startDistance
        ) {
          this.startDrag(pointer);
          return;
        }
      }
      this.hover(this.cardCellAt(pointer.worldX, pointer.worldY));
      this.setCursor(this.plantCursor(pointer.worldX, pointer.worldY));
    });
    this.input.on(Phaser.Input.Events.GAME_OUT, () => {
      if (!this.drag && !this.relocation) this.hover(null);
    });

    this.input.on(
      Phaser.Input.Events.POINTER_DOWN,
      (pointer: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
        if (pointer.rightButtonDown()) {
          this.cancelDrag();
          this.cancelPower();
          this.select(null);
          this.pickPlant(null);
          return;
        }
        // Un clic sobre una moneda la recoge; no debe sembrar en la casilla de debajo.
        if (over.length > 0 || this.drag) return;
        // Con un poder elegido (T-021), el toque es para el: elegir la planta a recolocar, su destino o donde lanzarlo.
        if (this.power) {
          this.powerDown(pointer);
          return;
        }
        // Doble clic sobre una planta, una mina o un enemigo: su ficha (T-010). Con una carta elegida el clic la juega.
        if (this.checkDoubleTap(pointer)) return;
        // Sin carta elegida, pulsar una planta la prepara para arrastrarla (T-006) o, si se suelta sin moverla,
        // para seleccionarla (T-003). Pulsar una mina que espera la prepara para arrastrarla e infundir (T-009). Cada
        // gesto, solo si su ronda ya lo desbloqueo (T-007).
        const plantCell =
          this.canDragPlants() || this.canPickPlants() ? this.plantCellAtScreen(pointer.worldX, pointer.worldY) : null;
        if (plantCell) {
          this.press = { kind: 'plant', cell: plantCell, pointerId: pointer.id, x: pointer.worldX, y: pointer.worldY };
          return;
        }
        const elementCell = this.draggableElementAtScreen(pointer.worldX, pointer.worldY);
        if (elementCell) {
          this.press = { kind: 'element', cell: elementCell, pointerId: pointer.id, x: pointer.worldX, y: pointer.worldY };
          return;
        }
        // Un clic fuera de las plantas cierra el panel de nivel.
        this.pickPlant(null);
        this.tryPlay(this.cardCellAt(pointer.worldX, pointer.worldY));
      },
    );

    // Soltar dentro del lienzo o fuera de el (sobre el HUD, por ejemplo).
    const onUp = (pointer: Phaser.Input.Pointer, inside: boolean) => {
      const press = this.press;
      if (press?.pointerId === pointer.id) {
        this.press = null;
        // Pulsar y soltar una planta sin arrastrarla la selecciona (otra vez, la deselecciona). Un muro, igual, desde que se
        // puede arrancar (T-046, AR-08): su panel solo trae "Arrancar".
        const pickable =
          press.kind === 'plant'
            ? (this.canPickPlants() && plantAt(this.match, press.cell) !== null) || crossbowAt(this.match, press.cell) !== null
            : this.canPickWalls() && wallAt(this.match, press.cell) !== null;
        if (inside && pickable) this.pickPlant(sameCell(this.picked, press.cell) ? null : press.cell);
      }
      if (this.drag?.pointerId === pointer.id) this.dropDrag(pointer);
      if (this.relocation?.pointerId === pointer.id) this.releaseRelocation(pointer);
    };
    this.input.on(Phaser.Input.Events.POINTER_UP, (pointer: Phaser.Input.Pointer) => onUp(pointer, true));
    this.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, (pointer: Phaser.Input.Pointer) => onUp(pointer, false));

    // Esc lo gestiona el HUD: cancela la carta elegida o abre el menu de pausa (que devuelve a su casilla una planta arrastrada).
  }

  private bindHud(): void {
    // En pausa o con la partida acabada la escena no atiende ordenes del HUD (los menus las tapan, pero por si acaso).
    const running = () => this.sys.isActive() && !this.defeated && !this.won;
    const onPicked = (card: CardId) => {
      // Una carta bloqueada no se ve en la bandeja (T-007), pero por si acaso.
      if (!running() || !availableCards(this.match).includes(card)) return;
      this.cancelDrag();
      // Tomar otra vez la elegida la suelta, como los inventos del panel izquierdo (T-045, SC-03).
      this.select(this.selected === card ? null : card);
    };
    const onCancelled = () => {
      this.cancelPower();
      this.select(null);
      this.pickPlant(null);
    };
    // Poderes (T-021): tomar uno del panel lo elige; tomar otra vez el elegido lo suelta sin gastarlo.
    const onPowerPicked = (power: PowerId) => {
      if (!running()) return;
      if (this.power === power) this.cancelPower();
      else this.selectPower(power);
    };
    const onLevelUp = () => running() && this.tryLevelUp();
    const onUproot = () => running() && this.tryUproot();
    const onAttack = () => {
      if (!running()) return;
      this.match = startAttack(this.match);
      this.emitRound();
    };
    const onDragged = (point: PagePoint) => {
      if (!running()) return;
      // Un poder arrastrado desde el panel (T-021) apunta a la casilla del suelo, como al moverlo sobre el tablero.
      if (this.power) this.hover(this.cellAtPage(point));
      else this.hover(this.cardCellAtPage(point));
    };
    const onDropped = (point: PagePoint) => {
      if (!running()) return;
      if (this.power) {
        this.powerDropped(point);
        return;
      }
      // Soltar la carta arrastrada donde se puede la juega; fuera del tablero o donde no se puede, la suelta (T-045,
      // SC-04). Un simple toque en la carta no llega aqui (`Card.tsx`).
      this.tryPlay(this.cardCellAtPage(point));
    };
    const onStateRequested = () => this.emitState();
    const onUnlockAccepted = (round: number) => {
      if (this.pendingUnlock?.round === round) this.pendingUnlock = null;
    };
    const onPause = (paused: boolean) => this.applyPause(paused);
    const onTourHold = (hold: boolean) => this.setTourHold(hold);
    const onSpeed = (speed: unknown) => (this.speed = validSpeed(speed));
    // Partida nueva desde cero, del mismo brote: no continua la anterior (sin `resume`) y arranca sin pausa. Repite su reparto (T-075).
    const onRestart = () =>
      this.scene.restart({ quality: this.level, outbreak: this.match.outbreak, loadout: this.kit.loadout, baseLevel: this.match.baseLevel, upgrades: this.match.upgrades, jobs: this.match.jobs, research: this.match.research } satisfies BoardSceneData);
    // T-011: se guarda al ocultar o cerrar la pestana, y al salir al menu de inicio, que pasa a la portada.
    const onSave = () => this.saveGame();
    // T-019: la escena de portada arranca ya en el sitio al que se vuelve (la portada o, desde la victoria, el Invernadero).
    const onExit = (place?: MenuPlace) => {
      this.saveGame();
      this.scene.start(SCENES.title, { quality: this.level, place } satisfies TitleSceneData);
    };

    // T-077: el regalo de los recaderos (o la ayuda de Boxer contra Brain) ya se vio; sus monedas llegan al saldo y se guarda.
    const onGift = (claim: (match: MatchState) => MatchState) => () => {
      const claimed = claim(this.match);
      if (claimed === this.match || this.defeated || this.won) return;
      this.match = claimed;
      this.emitBalance();
      this.emitRound();
      this.saveGame();
    };

    const handlers: ReadonlyArray<readonly [string, (...args: never[]) => void]> = [
      [GameEvents.cardPicked, onPicked],
      [GameEvents.powerPicked, onPowerPicked],
      [GameEvents.selectionCancelled, onCancelled],
      [GameEvents.levelUpRequested, onLevelUp],
      [GameEvents.uprootRequested, onUproot],
      [GameEvents.attackRequested, onAttack],
      [GameEvents.runnerGiftClaimed, onGift(claimRunnerGift)],
      [GameEvents.boxerHelpClaimed, onGift(claimBoxerHelp)],
      [GameEvents.cardDragged, onDragged],
      [GameEvents.cardDropped, onDropped],
      [GameEvents.stateRequested, onStateRequested],
      [GameEvents.unlockAccepted, onUnlockAccepted],
      [GameEvents.pauseChanged, onPause],
      [GameEvents.tourHold, onTourHold],
      [GameEvents.speedChanged, onSpeed],
      [GameEvents.restartRequested, onRestart],
      [GameEvents.saveRequested, onSave],
      [GameEvents.exitRequested, onExit],
    ];
    for (const [event, handler] of handlers) EventBus.on(event, handler);
    const unbind = () => {
      for (const [event, handler] of handlers) EventBus.off(event, handler);
    };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, unbind);
    this.events.once(Phaser.Scenes.Events.DESTROY, unbind);
  }

  /** Atajos solo en desarrollo. */
  private bindDebugKeys(): void {
    // H: prueba de rendimiento de T-002 (medir con "Mostrar FPS" en Ajustes).
    this.input.keyboard?.on('keydown-H', () => this.stressTest());
    // N: salta a la preparacion de la ronda siguiente; M: da moneda (T-007, para probar las rondas).
    this.input.keyboard?.on('keydown-N', () => this.skipRound());
    this.input.keyboard?.on('keydown-M', () => !this.defeated && !this.won && this.credit(DEBUG.coins));
    // J: suelta un juglar; K: un copion (gusano, acorazado y escupidor, por turnos), en el carril del puntero (T-025).
    this.input.keyboard?.on('keydown-J', () => this.debugSpawn(DEBUG.minstrel));
    this.input.keyboard?.on('keydown-K', () => {
      this.debugSpawn(DEBUG.copycats[this.debugCopycat]);
      this.debugCopycat = (this.debugCopycat + 1) % DEBUG.copycats.length;
    });
    // L: suelta un Lurker (base, escupidor y acorazado, por turnos); S: un Skipper, en el carril del puntero (T-038).
    this.input.keyboard?.on('keydown-L', () => {
      this.debugSpawn(DEBUG.lurkers[this.debugLurker]);
      this.debugLurker = (this.debugLurker + 1) % DEBUG.lurkers.length;
    });
    this.input.keyboard?.on('keydown-S', () => this.debugSpawn(DEBUG.skipper));
  }

  /** Saca un enemigo de `kind` por el agujero del carril del puntero (el del centro si no esta sobre el tablero). */
  private debugSpawn(kind: EnemyKind): void {
    if (this.defeated || this.won) return;
    const pointer = this.input.activePointer;
    const lane = this.cellAtScreen(pointer.worldX, pointer.worldY)?.lane ?? Math.floor(BOARD.lanes / 2);
    this.match = spawnEnemy(this.match, kind, lane, SCENERY.holeX);
    this.addWormView(this.match.enemies[this.match.enemies.length - 1], true);
  }

  /** Pasa a la preparacion de la ronda siguiente sin esperar; los enemigos que hubiera siguen ahi. */
  private skipRound(): void {
    const next = this.match.round.index + 1;
    if (this.defeated || this.won || next >= roundCount(this.match.outbreak)) return;
    this.match = rollRunners({ ...this.match, round: createRound(this.match.outbreak, next) }, next);
    this.cancelDrag();
    this.announceUnlocks(next);
    this.emitRound();
    this.refreshHighlight();
  }

  /** Siembra gratis las 4 primeras columnas (20 plantas) y suelta 60 gusanos con mucha vida (`stressMatch`). */
  private stressTest(): void {
    if (this.defeated || this.won) return;
    // Siembra en casillas que un arrastre a medias daria por vacias.
    this.cancelDrag();
    const stress = stressMatch(this.match);
    this.match = stress.match;
    stress.sown.forEach((cell) => this.addPlantView(cell, plantAt(this.match, cell) as Plant, true));
    stress.spawned.forEach((enemy) => this.addWormView(enemy, true));
    this.refreshHighlight();
  }

  // -------------------------------------------------------------------------
  // Combate

  /**
   * Avanza la partida: la ronda cuenta su preparacion y saca sus enemigos (T-007), cae el goteo de moneda (solo durante el
   * ataque, T-010), se mueve el combate, se animan los eventos y se recolocan las vistas.
   */
  private advance(realDelta: number): void {
    // A la velocidad elegida (T-048), cada fotograma trae mas tiempo de juego. Solo a las reglas (VJ-01): la preparacion
    // tambien (VJ-02), pero las animaciones de cada evento, el decorado y las monedas del suelo siguen en tiempo real.
    const delta = gameDelta(realDelta, this.speed);
    // Con un tour de ayuda en pantalla (T-013) la preparacion no descuenta: en ella no hay enemigos, asi que no hay nada
    // mas que parar. "¡Que vengan!" sigue adelantando el ataque.
    const holding = this.tourHold && this.match.round.phase === 'prep';
    const beforeRound = this.match;
    const round = stepRound(this.match, holding ? 0 : delta, SCENERY.holeX);
    this.match = round.state;
    this.showSpawned(round.spawned);
    round.events.forEach((event) => this.showRoundEvent(event));
    // T-056 y T-065: la casilla marcada sigue al estado. Con el estado de antes, lo que aplasta suena segun lo que era, y el golpe
    // del jefe que espera, cuando cae en pantalla (`SleeperStage`).
    if (this.sleepers) this.sleepers.playRoundCues(round.events, roundCount(this.match.outbreak), beforeRound);
    else sfx.playCues(roundCues(round.events, roundCount(this.match.outbreak), beforeRound));

    const income = stepIncome(this.match, delta);
    this.match = income.state;
    if (income.earned > 0) this.balanceGained();

    const livesBefore = this.match.lives;
    const before = this.match;
    const { state, events } = stepBoxerHelp(stepCombat(this.match, delta));
    this.match = state;
    events.forEach((event) => this.showEvent(event));
    // Lo que suena (T-014) lo deciden las reglas de `cues.ts`: un disparo por planta, sin repetir lo que ya suena.
    sfx.playCues([...combatCues(events, before), ...mineTicks(before, this.match), ...grenadeTicks(before, this.match), ...brickSteps(before, this.match), ...chernobylSteps(before, this.match), ...meltCrackles(before, this.match), ...throttleCues(before, this.match)]);

    // Los que van a cubierto detras de un Brick (T-079) se pintan agachados.
    const covered = coveredIds(this.match.enemies);
    for (const enemy of this.match.enemies) {
      const view = this.wormViews.get(enemy.id);
      view?.sync(enemy);
      view?.cover?.(covered.has(enemy.id));
      // La sobrecarga (T-042): mientras dura, las tropas llevan las rayas del acelerado.
      view?.rush?.(this.match.overload);
    }
    for (const bullet of this.match.bullets) this.bulletViews.get(bullet.id)?.sync(bullet);
    for (const bolt of this.match.bolts) this.boltViews.get(bolt.id)?.sync(bolt);
    this.crossbowViews.forEach((view, key) => view.sync(crossbowAt(this.match, keyCell(key))));
    for (const spit of this.match.spits) this.spitViews.get(spit.id)?.sync(spit);
    for (const verse of this.match.verses) this.verseViews.get(verse.id)?.sync(verse);
    this.mineViews.forEach((view, key) => {
      const mine = mineAt(this.match, keyCell(key));
      if (mine) view.sync(mine);
    });
    this.wallViews.forEach((view, key) => {
      const wall = wallAt(this.match, keyCell(key));
      if (wall) view.sync(wall);
    });
    // Poderes (T-021): las granadas en vuelo o contando y los bloques del muro de hielo que se gastan y se derriten.
    for (const grenade of this.match.grenades) this.grenadeViews.get(grenade.id)?.sync(grenade);
    this.iceViews.forEach((view, key) => {
      const block = iceAt(this.match, keyCell(key));
      if (block) view.sync(block);
    });
    // El poder elegido puede dejar de poderse usar (acaba el ataque: la granada y el muro, solo en el, O-07).
    if (this.power && powerBlocker(this.match, this.power)) this.cancelPower();
    this.emitPowers();
    if (this.match.lives !== livesBefore) this.emitLives();
    this.sleepers?.sync(this.match);
    this.bossStages?.sync(this.match);
    this.devices?.sync(this.match);
    this.boosts?.sync(this.match);
    this.syncOmen(true);
    this.emitRound();
    this.emitBoss();
    this.emitOverload();
    if (isDefeated(this.match)) this.enterDefeat(LOOK.defeatDelayMs);
  }

  /**
   * Enemigos que acaban de salir por su agujero. El Creeper (T-008) salta desde donde se preparaba y sale del suelo al
   * caer; a los acelerados de las rondas 8 y 9 les llega un chispazo suyo.
   */
  private showSpawned(spawned: readonly Enemy[]): void {
    for (const enemy of spawned) {
      if (isBoss(enemy.kind) && this.omen) {
        // El salto dura lo mismo en tiempo de juego (T-048): a mas velocidad, el jefe anda mas deprisa y tiene que caer antes.
        const leapMs = OMEN_LEAP_MS / this.speed;
        this.omen.leapTo({ x: enemy.x, y: enemy.lane + 0.64 }, leapMs);
        this.omen = null;
        this.addWormView(enemy, true, leapMs);
      } else {
        this.addWormView(enemy, true);
      }
    }
    if (this.omen) {
      const lanes = new Set(spawned.filter((enemy) => enemy.haste > 1).map((enemy) => enemy.lane));
      lanes.forEach((lane) => this.omen?.zap(lane));
    }
  }

  /**
   * Creeper preparandose (T-008): aparece cuando la ronda lo dice (con su entrada si `animate`), llena su barra y se va
   * si deja de tocar sin combate (por ejemplo, con el atajo de saltar de ronda).
   */
  private syncOmen(animate: boolean): void {
    const wanted = isBossPreparing(this.match);
    const boss = outbreakScript(this.match.outbreak).boss;
    if (wanted && !this.omen && boss) this.omen = createBossOmen(boss, this, this.fx, bossLoadProgress(this.match), animate);
    if (!wanted && this.omen) {
      this.omen.vanish();
      this.omen = null;
    }
    this.omen?.setProgress(bossLoadProgress(this.match));
  }

  /** Lo que pasa con las rondas (T-007). El aviso del concepto nuevo y la cuenta atras los pinta React. */
  private showRoundEvent(event: RoundEvent): void {
    if (this.bossStages?.roundEvent(event)) return;
    switch (event.type) {
      case 'attackStarted':
        this.announceAttack();
        break;
      case 'roundCleared': {
        // Un premio aparte, en otra linea: el de estreno (T-047) o el de rapidez, si acabo al tumbar a Michelangelo (T-061).
        const bonus = event.bonus > 0 ? { text: text().board.openingBonus(formatAmount(event.bonus)), style: LOOK.seedsText } : null;
        const extra = bonus ?? (this.speedBonus > 0 ? { text: text().board.speedBonus(this.speedBonus), style: LOOK.speedBonusText } : null);
        this.speedBonus = 0;
        if (event.index + 1 < roundCount(this.match.outbreak)) this.celebrate(text().board.roundCleared(event.index + 1), event.seeds, extra);
        break;
      }
      case 'won':
        this.enterVictory(LOOK.victoryDelayMs);
        break;
      case 'roundStarted':
        // Lo recien desbloqueado puede cambiar lo que pasa al soltar la carta elegida (infundir).
        this.refreshHighlight();
        this.announceUnlocks(event.index);
        // Cada ronda que empieza queda guardada (T-011), con su aviso sin aceptar.
        this.saveGame();
        break;
      case 'shout': {
        // El jefe manda a su escolta (T-009): lo grita desde donde se prepara (Creeper, ademas, la acelera). El que espera en el
        // tablero lo dice en su bocadillo; Melissa toca la corneta del envio masivo (T-065, ML-08).
        const line = bossShouts(this.bossKind())[event.shout];
        if (this.omen && line) this.omen.command(line);
        else this.sleepers?.shout(event.shout, line, this.speed);
        break;
      }
      case 'brooded':
        // Morris suelta un gusano (T-042, MR-07): se le desprende uno; el de verdad sale por el agujero (`showSpawned`).
        this.morrisView()?.brooded(event.lane);
        break;
      // El jefe que espera en el tablero (T-056 y T-065): se posa en su casilla y despierta. La marca la sigue `SleeperStage`.
      case 'landingMarked':
        break;
      case 'statueLanded':
      case 'statueWoke':
        this.sleepers?.roundEvent(event, (shown) => this.showEvent(shown));
        break;
    }
  }

  /**
   * Avisa al HUD de lo nuevo de la ronda `index` (T-009): React lo muestra en un aviso que hay que aceptar y deja el
   * juego en pausa mientras tanto. Una ronda sin nada nuevo no avisa.
   */
  private announceUnlocks(index: number): void {
    const items: UnlockItem[] = [];
    for (const unlock of matchUnlocks(this.match, index)) {
      if (unlock.kind === 'levelCap') {
        items.push({ id: 'levelCap', level: unlock.level });
        continue;
      }
      const { feature } = unlock;
      const id = feature === 'fireInfuse' || feature === 'iceInfuse' ? 'infuse' : feature;
      if (!items.some((item) => item.id === id)) items.push({ id });
    }
    if (items.length === 0) return;
    // Un arrastre, una carta o un poder a medias no sobreviven al aviso, que pausa el juego.
    this.cancelDrag();
    this.cancelPower();
    this.select(null);
    this.pickPlant(null);
    this.pendingUnlock = { round: index + 1, items };
    EventBus.emit(GameEvents.unlocked, this.pendingUnlock);
  }

  /** Empieza el ataque: los agujeros brillan y salta "¡Ahí vienen!" junto a ellos. */
  private announceAttack(): void {
    for (let lane = 0; lane < BOARD.lanes; lane++) {
      const hole = perspective.toScreen({ x: SCENERY.holeX, y: lane + 0.6 });
      const width = perspective.cellWidthAt({ x: SCENERY.holeX, y: lane + 0.6 });
      this.fx.glow(hole.x, hole.y, width * 1.2, 0x39ff88, DEPTH.highlight + 1, 520);
      this.fx.bits(hole.x, hole.y - width * 0.1, 4);
    }
    const at = perspective.toScreen({ x: BOARD.columns - 1.6, y: BOARD.lanes / 2 });
    this.fx.floatText(text().board.attack, at.x, at.y, LOOK.attackText);
  }

  /** Ronda superada: las plantas dan un saltito una tras otra, con destellos, y sale el texto en el centro. */
  private celebrate(label: string, seeds = 0, extra: { readonly text: string; readonly style: FloatTextOptions } | null = null): void {
    this.plantViews.forEach((view, key) => {
      const { col } = keyCell(key);
      // Si muere antes de su turno, ya no salta.
      this.time.delayedCall(col * 70, () => this.plantViews.get(key) === view && view.beckon());
    });
    const center = perspective.toScreen({ x: BOARD.columns / 2, y: BOARD.lanes / 2 });
    this.fx.floatText(label, center.x, center.y, LOOK.clearedText);
    this.fx.sparkles(center.x, center.y, 18);
    // Lo que la ronda sumo a la partida (T-020), debajo y un poco despues, en el color de las semillas.
    if (seeds > 0) {
      this.time.delayedCall(LOOK.seedsDelayMs, () => this.fx.floatText(text().board.seedsEarned(formatAmount(seeds), seeds), center.x, center.y + LOOK.seedsBelow, LOOK.seedsText));
    }
    // El premio de estreno (T-047) o el de rapidez (T-061), en otra linea: se ve que es aparte de lo de la ronda.
    if (extra) {
      this.time.delayedCall(LOOK.bonusDelayMs, () => {
        const y = center.y + LOOK.bonusBelow;
        this.fx.floatText(extra.text, center.x, y, extra.style);
        this.fx.sparkles(center.x, y, LOOK.bonusSparkles);
      });
    }
  }

  /** La regla ya esta aplicada en el estado; aqui solo se anima. */
  private showEvent(event: CombatEvent): void {
    // Lo de Chernobyl (T-080), con el Brick que forja, y el disparo de Spotter (T-108) los anima `BossStages`; los ingenios (T-081), `DeviceStage`.
    if (this.bossStages?.combatEvent(event) || this.devices?.combatEvent(event) || showResisted(this, this.fx, event)) return;
    switch (event.type) {
      case 'shot': {
        const plant = this.plantViews.get(cellKey(event.cell));
        plant?.recoil(event.cannon);
        this.bulletViews.set(event.bullet.id, new BulletView(this, this.fx, event.bullet, true, plant?.muzzleOffset(event.cannon)));
        break;
      }
      case 'hit':
        this.bulletViews.get(event.bulletId)?.impact(event.shielded, this.wormViews.get(event.enemyId)?.reach?.());
        this.bulletViews.delete(event.bulletId);
        this.wormViews.get(event.enemyId)?.hit(event.shielded);
        break;
      case 'bulletGone':
        this.bulletViews.get(event.bulletId)?.vanish();
        this.bulletViews.delete(event.bulletId);
        break;
      // La ballesta de Ada (T-064): suelta la cuerda, el virote deja un destello en cada uno que atraviesa y se apaga.
      case 'boltShot':
        this.crossbowViews.get(cellKey(event.cell))?.shoot();
        this.boltViews.set(event.bolt.id, new BoltView(this, this.fx, event.bolt, true, this.match.upgrades));
        break;
      case 'boltHit':
        this.boltViews.get(event.boltId)?.pierce(event.at, event.order);
        this.wormViews.get(event.enemyId)?.hit();
        break;
      case 'boltGone':
        this.boltViews.get(event.boltId)?.vanish();
        this.boltViews.delete(event.boltId);
        break;
      case 'bite':
        this.wormViews.get(event.enemyId)?.chomp();
        this.sownHurt(event.cell);
        break;
      case 'spat':
        this.wormViews.get(event.enemyId)?.spat();
        this.spitViews.set(event.spit.id, createSpitView(this, this.fx, event.spit, true, this.wormViews.get(event.enemyId)?.muzzle?.()));
        break;
      case 'spitHit':
        this.spitViews.get(event.spitId)?.impact();
        this.spitViews.delete(event.spitId);
        this.sownHurt(event.cell);
        break;
      case 'spitGone':
        this.spitViews.get(event.spitId)?.vanish();
        this.spitViews.delete(event.spitId);
        break;
      case 'verseWarned':
        this.wormViews.get(event.enemyId)?.inhale();
        break;
      case 'sang':
        this.wormViews.get(event.enemyId)?.sang();
        this.verseViews.set(event.verse.id, new VerseView(this, this.fx, event.verse, true));
        break;
      case 'verseHit':
        // Lo que cruza reacciona como a un escupitajo; el escudo que lo para (F-05), ademas, deshace el verso.
        if (event.blocked) {
          this.verseViews.get(event.verseId)?.blocked();
          this.verseViews.delete(event.verseId);
        } else {
          this.verseViews.get(event.verseId)?.crossed();
        }
        this.sownHurt(event.cell);
        break;
      case 'verseGone':
        this.verseViews.get(event.verseId)?.vanish();
        this.verseViews.delete(event.verseId);
        break;
      case 'cloned':
        this.showClone(event.clone);
        break;
      case 'plantDestroyed': {
        const key = cellKey(event.cell);
        // Una disparadora, una mina (que asi no explota) o un muro (T-024).
        this.plantViews.get(key)?.die();
        this.plantViews.delete(key);
        this.mineViews.get(key)?.die();
        this.mineViews.delete(key);
        this.wallViews.get(key)?.die();
        this.wallViews.delete(key);
        this.crossbowViews.get(key)?.die();
        this.crossbowViews.delete(key);
        // Un bloque del muro de hielo (T-021) roto a mordiscos o a disparos.
        this.iceViews.get(key)?.die();
        this.iceViews.delete(key);
        // La casilla vuelve a estar libre: si hay una carta elegida, el resaltado cambia.
        this.refreshHighlight();
        this.plantLostDuringDrag(event.cell);
        // La disparadora que se recolocaba ya no esta (T-021): la de la mano se deshace en hojas; el poder sigue elegido.
        if (this.relocation && sameCell(this.relocation.from, event.cell)) {
          this.relocation.view.poof();
          this.relocation = null;
        }
        // Si era la seleccionada, su panel se cierra.
        if (sameCell(this.picked, event.cell)) this.pickPlant(null);
        break;
      }
      case 'mineArmed':
        this.mineViews.get(cellKey(event.cell))?.arm();
        // Una mina que empieza a contar ya no se puede llevar a una disparadora (T-009): vuelve a su casilla.
        if (this.drag?.kind === 'element' && sameCell(this.drag.from, event.cell)) this.cancelDrag();
        break;
      case 'mineExploded': {
        const key = cellKey(event.cell);
        this.mineViews.get(key)?.explode();
        this.mineViews.delete(key);
        this.plantLostDuringDrag(event.cell);
        // La de fuego sacude a los alcanzados; la de hielo los deja tiesos y tiritando (T-088: a los inmunes, nada), con un temblor mas corto.
        const fire = event.element === 'fire';
        if (fire || !immunitiesOf(this.match).includes('slow')) event.enemyIds.forEach((id) => this.wormViews.get(id)?.[fire ? 'blasted' : 'frosted']());
        this.cameras.main.shake(fire ? 180 : 120, fire ? 0.0035 : 0.002);
        this.refreshHighlight();
        break;
      }
      case 'enemyKilled': {
        const view = this.wormViews.get(event.enemyId);
        view?.die();
        this.wormViews.delete(event.enemyId);
        if (isBoss(event.kind)) this.cameras.main.shake(380, 0.008);
        this.rewardKill(event.at, event);
        break;
      }
      case 'enemyEscaped':
        this.wormViews.get(event.enemyId)?.escape();
        this.wormViews.delete(event.enemyId);
        if (isBoss(event.kind)) this.showBossEscaped(event.lane);
        else this.showLifeLost(event.lane);
        break;
      case 'jumpWarned':
        this.creeperView(event.enemyId)?.warn();
        break;
      case 'jumped':
        this.creeperView(event.enemyId)?.takeoff();
        event.copies.forEach((copy) => this.showCopy(copy));
        break;
      case 'landed':
        this.creeperView(event.enemyId)?.land();
        if (event.cell) this.sownHurt(event.cell);
        this.cameras.main.shake(200, 0.005);
        break;
      case 'poemWarned':
        // Elk Cloner anuncia el poema entero (T-026, L-03): lo dice el, y sale el aviso en el centro del cesped.
        // El bocadillo dura lo que el aviso en tiempo de juego (T-048), a la velocidad de cuando empieza.
        this.elkView(event.enemyId)?.poemWarn(event.warnMs / this.speed);
        this.announcePoem();
        break;
      case 'poemRecited':
        this.elkView(event.enemyId)?.recite();
        event.verses.forEach((verse) => this.verseViews.set(verse.id, new VerseView(this, this.fx, verse, true)));
        this.cameras.main.shake(260, 0.006);
        break;
      // Poderes (T-021): la granada cae y explota (sacude a los alcanzados), y un bloque de hielo se derrite.
      case 'grenadeLanded':
        this.grenadeViews.get(event.grenadeId)?.land();
        break;
      case 'grenadeExploded':
        this.grenadeViews.get(event.grenadeId)?.explode();
        this.grenadeViews.delete(event.grenadeId);
        event.enemyIds.forEach((id) => this.wormViews.get(id)?.blasted());
        this.cameras.main.shake(LOOK.grenadeShake.ms, LOOK.grenadeShake.intensity);
        break;
      case 'iceMelted': {
        const key = cellKey(event.cell);
        this.iceViews.get(key)?.melt();
        this.iceViews.delete(key);
        this.refreshHighlight();
        this.refreshDragTargets();
        break;
      }
      // Tropas del brote 3 (T-038): el Skipper despega levantando tierra. Agacharse, el vuelo, caer y lo oculto salen del
      // estado en `BugView.sync`; aqui solo suenan (`combatCues`). Brain (T-039), ademas, hace temblar el suelo al caer y dice
      // algo al descubrirlo una mina y al volver a ocultarse.
      case 'hopped': {
        const view = this.wormViews.get(event.enemyId);
        if (view instanceof BugView || view instanceof BrainView) view.hopped();
        break;
      }
      case 'hopLanded':
        if (this.wormViews.get(event.enemyId) instanceof BrainView) this.cameras.main.shake(140, 0.003);
        break;
      case 'revealed': {
        const view = this.wormViews.get(event.enemyId);
        if (view instanceof BrainView) view.revealed(event.cause);
        break;
      }
      // Morris se retira (T-051): pide perdon y se da la vuelta, se mete bajo tierra y sale en otro carril con prisa.
      case 'retreatStarted':
        this.morrisView()?.retreat();
        break;
      case 'burrowed':
        this.morrisView()?.burrow();
        break;
      case 'surfaced':
        this.morrisView()?.surface(event.healed / enemyMaxHp('morris'));
        this.cameras.main.shake(220, 0.004);
        break;
      case 'statueRefilled':
        // La estatua dormida o el escudo de Melissa se vacio (T-056, MI-03; T-065, ML-05): destella, vuelve lleno y suelta su moneda,
        // como un enemigo al caer. Si lo tumbo antes de la ronda final (T-061), el premio por rapidez: lo que faltaba por salir,
        // cobrado solo, nunca al suelo.
        this.sleepers?.combatEvent(event);
        if (!event.toppled) this.rewardCoins(event.at, event.reward);
        else if (event.reward > 0) this.credit(event.reward, event.at);
        if (event.toppled) this.speedBonus += event.reward;
        break;
      // La pelea a saltos de Melissa (T-065, ML-10): avisa, despega y se posa. Lo aplastado llega aparte (`plantDestroyed`).
      case 'flightWarned':
      case 'flew':
      case 'flightLanded':
        this.sleepers?.combatEvent(event);
        break;
      case 'overloaded':
        // La sobrecarga (T-042): al encenderse, su rotulo en el centro del cesped y un temblor; a Morris, si esta, le entra el
        // apuro. Las rayas de las tropas salen del estado (`rush`).
        if (event.active) {
          const at = perspective.toScreen({ x: BOARD.columns / 2, y: BOARD.lanes / 2 - 0.4 });
          this.fx.floatText(text().board.overload, at.x, at.y, LOOK.overloadText);
          this.cameras.main.shake(LOOK.overloadShake.ms, LOOK.overloadShake.intensity);
        }
        this.morrisView()?.overloaded(event.active);
        break;
      case 'concealed': {
        const view = this.wormViews.get(event.enemyId);
        if (view instanceof BrainView) view.concealed();
        break;
      }
    }
  }

  /** La vista de Morris (T-042), si esta en el tablero. */
  private morrisView(): MorrisView | null {
    const morris = this.match.enemies.find((enemy) => enemy.kind === 'morris');
    const view = morris ? this.wormViews.get(morris.id) : undefined;
    return view instanceof MorrisView ? view : null;
  }

  private elkView(id: number): ElkClonerView | null {
    const view = this.wormViews.get(id);
    return view instanceof ElkClonerView ? view : null;
  }

  /** Jefe del brote de la partida (el de Creeper si el brote aun no tuviera). */
  private bossKind(): BossKind {
    return outbreakScript(this.match.outbreak).boss ?? 'creeper';
  }

  /** Aviso del poema entero de Elk Cloner (T-026): un rotulo dorado en el centro del cesped, como el de la ronda. */
  private announcePoem(): void {
    const at = perspective.toScreen({ x: BOARD.columns / 2, y: BOARD.lanes / 2 - 0.4 });
    this.fx.floatText(text().board.poem, at.x, at.y, LOOK.poemText);
  }

  private creeperView(id: number): CreeperView | null {
    const view = this.wormViews.get(id);
    return view instanceof CreeperView ? view : null;
  }

  /** Copia que deja el Creeper al saltar (J-03): sale del suelo donde estaba el, con un destello verde de "copiarse". */
  private showCopy(copy: Enemy): void {
    this.addWormView(copy, true);
    const foot = { x: copy.x, y: copy.lane + 0.64 };
    const at = perspective.toScreen(foot);
    const width = perspective.cellWidthAt(foot);
    this.fx.glow(at.x, at.y - width * 0.3, width * 1.4, LOOK.copyGlow, entityDepth(at.y) + 1, 420);
    this.fx.ring(at.x, at.y - width * 0.3, width * 1.1, LOOK.copyGlow, entityDepth(at.y) + 1, 320);
    this.fx.bits(at.x, at.y - width * 0.3, 8);
  }

  /**
   * Copia que deja un copion al caer (T-025, F-01): sale de su disquete, del tamano del copion, y encoge al suyo con un
   * destello y un anillo verdes de "copiarse", como las del Creeper.
   */
  private showClone(clone: Enemy): void {
    this.addWormView(clone, false);
    const view = this.wormViews.get(clone.id);
    if (view instanceof WormView) view.popOut();
    const foot = { x: clone.x, y: clone.lane + WORM_LOOK.footY };
    const at = perspective.toScreen(foot);
    const width = perspective.cellWidthAt(foot);
    this.fx.glow(at.x, at.y - width * 0.25, width * 1.1, LOOK.copyGlow, entityDepth(at.y) + 1, 380);
    this.fx.ring(at.x, at.y - width * 0.25, width * 0.85, LOOK.copyGlow, entityDepth(at.y) + 1, 300);
    this.fx.bits(at.x, at.y - width * 0.25, 6);
  }

  /** El Creeper cruzo el jardin (T-008): la partida se pierde en el acto, con un temblor fuerte. */
  private showBossEscaped(lane: number): void {
    this.lostToBoss = true;
    const at = perspective.toScreen({ x: LOOK.lifeLostX, y: lane + 0.5 });
    this.fx.floatText(text().board.bossEscaped, at.x + 40, at.y - perspective.cellWidthAt({ x: LOOK.lifeLostX, y: lane + 0.5 }) * 0.8, LOOK.bossEscapedText);
    this.cameras.main.shake(420, 0.008);
  }

  /** Una planta, una mina o un muro pierde vida (mordisco o escupitajo): se encoge y destella; la planta amarillea. */
  private sownHurt(cell: Cell): void {
    const sown = sownAt(this.match, cell);
    this.plantViews.get(cellKey(cell))?.bitten(sown ? sown.hp / sownMaxHp(sown) : 0);
    this.mineViews.get(cellKey(cell))?.bitten();
    this.wallViews.get(cellKey(cell))?.bitten();
    this.crossbowViews.get(cellKey(cell))?.bitten();
    this.iceViews.get(cellKey(cell))?.bitten();
  }

  private addWormView(enemy: Enemy, emerge: boolean, emergeDelayMs = 0): void {
    this.wormViews.set(enemy.id, createEnemyView(this, this.fx, enemy, emerge, emergeDelayMs));
  }

  private addPlantView(cell: Cell, plant: Plant, sprout: boolean): void {
    // Con nivel base comprado (T-023), la medallita lleva el brote del Invernadero.
    const view = new PlantView(this, this.fx, cell, plant.shooter, plant.hp / plantMaxHp(plant.shooter), sprout).setBaseLevel(this.match.baseLevel, sprout);
    this.plantViews.set(cellKey(cell), view);
  }

  private addMineView(cell: Cell, mine: Mine, sprout: boolean): void {
    this.mineViews.set(cellKey(cell), new MineView(this, this.fx, mine.element, cell, mine, sprout));
  }

  private addWallView(cell: Cell, wall: Wall, sprout: boolean): void {
    this.wallViews.set(cellKey(cell), new WallView(this, this.fx, cell, wall, sprout));
  }

  private addCrossbowView(cell: Cell, crossbow: Crossbow, sprout: boolean): void {
    this.crossbowViews.set(cellKey(cell), new CrossbowView(this, this.fx, cell, crossbow, sprout, this.match.upgrades));
  }

  /** Un gusano se colo: aviso en el camino y un temblor corto. React quita el corazon. */
  private showLifeLost(lane: number): void {
    const at = perspective.toScreen({ x: LOOK.lifeLostX, y: lane + 0.5 });
    this.fx.floatText(text().board.lifeLost, at.x, at.y - perspective.cellWidthAt({ x: LOOK.lifeLostX, y: lane + 0.5 }) * 0.6, LOOK.lifeLostText);
    this.cameras.main.shake(220, 0.004);
  }

  /**
   * Sin vidas: el combate y el goteo se detienen al momento, las balas se apagan y los gusanos celebran.
   * Al cabo de `delayMs` React muestra la pantalla de derrota.
   */
  private enterDefeat(delayMs: number): void {
    if (this.defeated) return;
    this.defeated = true;
    this.cancelDrag();
    this.cancelPower();
    this.press = null;
    this.setCursor('default');
    this.select(null);
    this.pickPlant(null);
    this.clearProjectiles();
    this.wormViews.forEach((worm) => worm.cheer());
    // Se cobra lo poco que dan las rondas al perder (T-020) y despues se borra la guardada: perder obliga a empezar desde la
    // ronda 1 (I-04).
    const seeds = this.settle();
    // Una partida perdida que se recrea (al cambiar la calidad) no vuelve a sonar.
    if (delayMs > 0) sfx.play('defeat');
    const loss: LossInfo = { byBoss: lostToBossOf(this.match, this.lostToBoss), seeds };
    this.time.delayedCall(delayMs, () => EventBus.emit(GameEvents.matchLost, loss));
  }

  /**
   * Superada la ultima ronda (T-007): el combate y el goteo se detienen, las plantas celebran en oleada con hojas y
   * destellos por el cesped, y al cabo de `delayMs` React muestra la victoria (provisional hasta el jefe, T-008).
   */
  private enterVictory(delayMs: number): void {
    if (this.won) return;
    this.won = true;
    // El jefe del brote queda vencido para siempre (T-017) y se cobran las semillas (T-020); despues se borra la guardada.
    const seeds = this.settle();
    if (streetAwake([this.match.outbreak])) this.ambience.wakeStreet();
    this.cancelDrag();
    this.cancelPower();
    this.press = null;
    this.setCursor('default');
    this.select(null);
    this.pickPlant(null);
    this.clearProjectiles();
    this.omen?.vanish();
    this.omen = null;
    this.emitRound();
    this.emitBoss();
    if (delayMs > 0) {
      sfx.play('victory');
      this.celebrate(isBossRound(this.match.outbreak, this.match.round.index) ? text().board.bossDown[this.bossKind()] : text().board.gardenSafe);
      for (let i = 0; i < 6; i++) {
        this.time.delayedCall(180 + i * 190, () => {
          const at = perspective.toScreen({ x: Phaser.Math.FloatBetween(1, BOARD.columns - 1), y: Phaser.Math.FloatBetween(0.5, BOARD.lanes - 0.5) });
          this.fx.sparkles(at.x, at.y, 10);
          this.fx.leaves(at.x, at.y, 6);
        });
      }
    }
    const win: WinInfo = { seeds };
    this.time.delayedCall(delayMs, () => EventBus.emit(GameEvents.matchWon, win));
  }

  /**
   * La partida acabo (T-020): apunta en ella lo que se cobra y, si aun no estaba cobrada, lo pasa al progreso permanente en
   * una sola escritura, con el jefe vencido si gano. Todo antes de borrar la partida guardada (I-04): si la pestana se cierra
   * justo ahora, no se pierde lo ganado, y no queda partida que cargar para cobrar dos veces. Una partida acabada que se
   * recrea (al cambiar la calidad o el idioma) ya trae su cobro: no paga otra vez, ni gasta otro regalo de consuelo (T-066).
   */
  private settle(): SeedSummary {
    const settled = playerProgress.settleMatch(this.match);
    this.match = settled.match;
    clearSave();
    return { payout: this.match.seeds.payout as SeedPayout, balance: settled.progress.seeds, gears: settled.progress.gears };
  }

  /** Balas, escupitajos, versos y granadas (T-021) en vuelo se apagan (la partida acabo y ya no se mueven). */
  private clearProjectiles(): void {
    this.devices?.clear();
    this.grenadeViews.forEach((grenade) => grenade.vanish());
    this.grenadeViews.clear();
    this.bulletViews.forEach((bullet) => bullet.vanish());
    this.bulletViews.clear();
    this.spitViews.forEach((spit) => spit.vanish());
    this.spitViews.clear();
    this.verseViews.forEach((verse) => verse.vanish());
    this.verseViews.clear();
  }

  // -------------------------------------------------------------------------
  // Puntero y casillas

  private cellAtScreen(x: number, y: number): Cell | null {
    const point = perspective.toBoard({ x, y });
    return point ? cellAt(point) : null;
  }

  /**
   * Casilla a la que apunta la carta elegida. Con un elemento, primero la disparadora que se ve bajo el puntero
   * (para infundirla aunque se apunte a su cabeza, que asoma sobre la casilla de detras); si no, la del suelo.
   */
  private cardCellAt(x: number, y: number): Cell | null {
    const element = this.selected ? cardElement(this.selected) : null;
    return (element && this.plantCellAtScreen(x, y)) || this.cellAtScreen(x, y);
  }

  /**
   * El canvas se escala con Scale.FIT y la camara amplia segun el nivel grafico:
   * coordenadas DOM -> pixeles del lienzo -> coordenadas de diseno (mundo).
   */
  private cardCellAtPage(point: PagePoint): Cell | null {
    this.scale.updateBounds();
    const world = this.cameras.main.getWorldPoint(this.scale.transformX(point.pageX), this.scale.transformY(point.pageY));
    return this.cardCellAt(world.x, world.y);
  }

  private select(card: CardId | null): void {
    // Tomar una carta suelta el poder elegido (T-021): los dos gestos no se mezclan.
    if (card) this.cancelPower();
    this.selected = card;
    // Tomar una carta cierra el panel de nivel: o se juega la carta o se sube la planta.
    if (card) this.pickPlant(null);
    this.refreshHighlight();
    EventBus.emit(GameEvents.selectionChanged, card);
  }

  private hover(cell: Cell | null): void {
    this.hoverCell = cell;
    this.refreshHighlight();
  }

  /**
   * Con una carta elegida, resalta la casilla a la que apunta y cuenta que pasara al soltar (las reglas son de
   * `cardPlay`):
   * - Sembrar: casilla clara con la planta, la mina o el muro fantasma (la mina, con el alcance de su explosion).
   * - Infundir: casilla del color del elemento y rotulo con el precio ("Infundir: x3 = 225"); el HUD muestra el mismo precio (D-04).
   * - No se puede: casilla roja, y sobre una disparadora, el motivo.
   */
  private refreshHighlight(): void {
    const card = this.selected;
    const cell = this.hoverCell;
    this.highlight.clear();
    for (const ghost of this.iceGhosts) ghost.setVisible(false);
    this.devices?.hideAim();
    if (this.power) {
      this.refreshPowerHighlight();
      return;
    }
    if (!card || !cell) {
      this.highlight.setVisible(false);
      this.ghost.setVisible(false);
      this.cardLabel.hide();
      this.emitPreview(null);
      return;
    }
    const play = cardPlay(this.match, card, cell);
    const blocked = play.blocker !== null;
    const element = cardElement(card);
    const color = blocked
      ? LOOK.highlightBlocked
      : play.action === 'infuse' && element
        ? LOOK.highlightInfuse[element]
        : LOOK.highlightOk;
    drawCell(this.highlight, cell, color, 0.25, 4);
    this.highlight.setVisible(true);

    if (play.action === 'sow' && !blocked) {
      if (element && element !== 'shield') drawArea(this.highlight, cellCenter(cell), MINE.blastRadius, mineAreaColor(element), 0.1, 2);
      this.showGhost(cell, card);
    } else {
      this.ghost.setVisible(false);
    }

    const plant = play.action === 'infuse' ? plantAt(this.match, cell) : null;
    const view = plant ? this.plantViews.get(cellKey(cell)) : undefined;
    if (!plant || !view) {
      // En una casilla fundida (T-080) o con una puerta abierta (T-093) no se siembra, y lo dice.
      showBlocked(this.cardLabel, play.blocker, cell);
      this.emitPreview(null);
      return;
    }
    const price = play.multiplier > 1 ? `×${play.multiplier} = ${play.cost}` : `${play.cost}`;
    const unlocksAt = element ? unlockRound(this.match.outbreak, infuseFeature(element)) : null;
    const labels = text().board;
    const lines: LabelLine[] =
      play.blocker === 'locked'
        ? [{ text: unlocksAt === null ? labels.infuseLater : labels.infuseFrom(unlocksAt + 1), tone: 'blocked' }]
        : play.blocker === 'has-element'
          ? [{ text: labels.hasElement[plant.shooter.element ?? 'fire'], tone: 'blocked' }]
          : play.blocker === 'insufficient-funds'
            ? [
                { text: labels.infuse(price), tone: 'blocked' },
                { text: labels.noFunds, tone: 'blocked' },
              ]
            : [{ text: labels.infuse(price), tone: 'ok' }];
    const foot = view.foot();
    const { cellWidth } = plantPlacement(cell);
    this.cardLabel.show(`${cellKey(cell)}:${lines.map((l) => l.text).join('|')}`, lines, foot.x, foot.y - cellWidth * 1.12, cellWidth);
    this.emitPreview(
      play.blocker === 'has-element' || play.blocker === 'locked'
        ? null
        : { card, multiplier: play.multiplier, cost: play.cost, affordable: play.blocker !== 'insufficient-funds' },
    );
  }

  /** Planta, mina o muro fantasma: donde quedara lo que se siembra con `card`. */
  private showGhost(cell: Cell, card: CardId): void {
    const { screen, scale, cellWidth } = plantPlacement(cell);
    const element = cardElement(card);
    if (card === 'crossbow') {
      const look = carriedCrossbow(this.match.upgrades);
      this.ghost.setTexture(look.texture).setOrigin(CROSSBOW_SIZE.footX / CROSSBOW_SIZE.width, look.footY).setScale(look.scaleFor(cellWidth));
    } else if (element === 'shield') {
      this.ghost.setTexture(wallTexture(0)).setOrigin(WALL_SIZE.footX / WALL_SIZE.width, WALL_SIZE.footY / WALL_SIZE.height).setScale(wallScale(cellWidth));
    } else if (element) {
      this.ghost.setTexture(mineTexture(element, false)).setOrigin(0.5, MINE_SIZE.footY / MINE_SIZE.height).setScale(mineScale(cellWidth));
    } else {
      this.ghost.setTexture(shooterTexture(1)).setOrigin(0.5, SHOOTER_SIZE.footY / SHOOTER_SIZE.height).setScale(scale);
    }
    this.ghost.setPosition(screen.x, screen.y).setDepth(entityDepth(screen.y)).setVisible(true);
  }

  /** Avisa al HUD del precio de infundir bajo la carta (D-04), solo si cambia. */
  private emitPreview(preview: CardPreview | null): void {
    const key = preview ? `${preview.card}:${preview.multiplier}:${preview.cost}:${preview.affordable}` : '';
    if (key === this.previewKey) return;
    this.previewKey = key;
    EventBus.emit(GameEvents.cardPreview, preview);
  }

  /**
   * Juega la carta elegida en la casilla si se puede (sembrar o infundir), cobra y suelta la carta. Fuera del tablero o
   * donde no se puede, la suelta sin cobrar (T-045, `cardTap`): en el movil no hay Esc ni boton derecho.
   */
  private tryPlay(cell: Cell | null): void {
    const card = this.selected;
    if (this.defeated || this.won || !card) return;
    if (!cell || cardTap(this.match, card, cell) === 'release') {
      this.select(null);
      return;
    }
    const { action } = cardPlay(this.match, card, cell);
    const before = plantAt(this.match, cell);
    this.match = playCard(this.match, card, cell);
    const element = cardElement(card);
    const sown = sownAt(this.match, cell);
    let healed = false;
    if (action === 'infuse' && element && before) {
      healed = showInfused(this, this.fx, this.plantViews.get(cellKey(cell)), this.match, cell, before, element);
    } else if (sown?.kind === 'mine') {
      this.addMineView(cell, sown, true);
    } else if (sown?.kind === 'wall') {
      this.addWallView(cell, sown, true);
    } else if (sown?.kind === 'crossbow') {
      this.addCrossbowView(cell, sown, true);
    } else if (sown?.kind === 'shooter') {
      this.addPlantView(cell, sown, true);
    }
    this.select(null);
    this.emitBalance();
    this.emitAction(action === 'infuse' && element ? { type: 'infuse', element, dragged: false, healed } : { type: 'sow', card }, cell);
  }

  // -------------------------------------------------------------------------
  // Fusionar por arrastre (T-006). Las reglas son de core (fusionBlocker, fusionTargets, fusePlants);
  // aqui se lleva el puntero y se anima.

  /** Las plantas se tocan (para arrastrarlas o seleccionarlas) sin carta ni poder elegido y con la partida en juego. */
  private canTouchPlants(): boolean {
    return !this.selected && !this.power && !this.defeated && !this.won && this.sys.isActive();
  }

  /** Arrastrar para fusionar, desde la ronda que lo desbloquea (T-007). */
  private canDragPlants(): boolean {
    return this.canTouchPlants() && isUnlocked(this.match, 'fuse');
  }

  /** Seleccionar para subir de nivel, desde la ronda que lo desbloquea (T-007). */
  private canPickPlants(): boolean {
    return this.canTouchPlants() && (isUnlocked(this.match, 'levelUp') || isUnlocked(this.match, 'uproot'));
  }

  /** Seleccionar un muro, para arrancarlo (T-046, AR-08). */
  private canPickWalls(): boolean {
    return this.canTouchPlants() && isUnlocked(this.match, 'uproot');
  }

  /**
   * Cursor sobre una planta: mano para arrastrarla, o dedo si solo se puede seleccionar. Sobre una mina (T-009) o un muro
   * (T-024) que se puede arrastrar, mano.
   */
  private plantCursor(x: number, y: number): string {
    const canDrag = this.canDragPlants();
    const cell = canDrag || this.canPickPlants() ? this.plantCellAtScreen(x, y) : null;
    if (cell) return canDrag && plantAt(this.match, cell) ? 'grab' : 'pointer';
    return this.draggableElementAtScreen(x, y) ? 'grab' : 'default';
  }

  /**
   * Mina o muro bajo un punto de pantalla que se puede arrastrar ahora para infundir (T-009, T-024): sin carta elegida,
   * desde la ronda que desbloquea infundir su elemento y, la mina, mientras aun espera (no cuenta). Primero lo que se ve
   * ahi; si no, lo de la casilla bajo el punto.
   */
  private draggableElementAtScreen(x: number, y: number): Cell | null {
    if (!this.canTouchPlants()) return null;
    let found: Cell | null = null;
    let bestFootY = -Infinity;
    const views: Array<[string, MineView | WallView]> = [...this.mineViews, ...this.wallViews];
    for (const [key, view] of views) {
      const footY = view.foot().y;
      if (footY > bestFootY && view.contains(x, y)) {
        found = keyCell(key);
        bestFootY = footY;
      }
    }
    const cell = found ?? this.cellAtScreen(x, y);
    return cell && elementDragBlocker(this.match, cell) === null ? cell : null;
  }

  /**
   * Planta bajo un punto de pantalla. Primero la que se ve ahi (las de delante tapan a las de atras,
   * y la cabeza asoma sobre la casilla de detras); si no, la de la casilla bajo el punto.
   */
  private plantCellAtScreen(x: number, y: number): Cell | null {
    let best: string | null = null;
    let bestFootY = -Infinity;
    for (const [key, view] of [...this.plantViews, ...this.crossbowViews]) {
      const footY = view.foot().y;
      if (footY > bestFootY && view.contains(x, y)) {
        best = key;
        bestFootY = footY;
      }
    }
    if (best) return keyCell(best);
    const cell = this.cellAtScreen(x, y);
    return cell && (plantAt(this.match, cell) || crossbowAt(this.match, cell)) ? cell : null;
  }

  private setCursor(cursor: string): void {
    if (cursor === this.cursor) return;
    this.cursor = cursor;
    this.input.setDefaultCursor(cursor);
  }

  /** Lo que se arrastra, en su casilla: la planta (T-006), la mina (T-009) o el muro (T-024). */
  private dragSource(drag: Pick<PlantDrag, 'kind' | 'from'>): PlantView | MineView | WallView | undefined {
    const key = cellKey(drag.from);
    return drag.kind === 'plant' ? this.plantViews.get(key) : (this.mineViews.get(key) ?? this.wallViews.get(key));
  }

  /** Destinos del arrastre ahora mismo: plantas con las que fusionar, o disparadoras que infundir con la mina o el muro. */
  private dragTargets(drag: Pick<PlantDrag, 'kind' | 'from'>): Cell[] {
    return drag.kind === 'plant' ? fusionTargets(this.match, drag.from) : elementInfusionTargets(this.match, drag.from);
  }

  /** Empieza el arrastre: la planta (o la mina) sale a la mano, sus destinos se marcan en verde y el resto se atenua. */
  private startDrag(pointer: Phaser.Input.Pointer): void {
    const press = this.press;
    this.press = null;
    if (!press) return;
    const kind = press.kind;
    const plant = kind === 'plant' ? plantAt(this.match, press.cell) : null;
    const carried = kind === 'element' && elementDragBlocker(this.match, press.cell) === null ? sownAt(this.match, press.cell) : null;
    const view = this.dragSource({ kind, from: press.cell });
    if ((!plant && !carried) || !view) return;
    // Arrastrar cierra el panel de nivel (de esta o de otra planta).
    this.pickPlant(null);

    const { cellWidth } = plantPlacement(press.cell);
    const foot = view.foot();
    const grab = { x: (foot.x - press.x) / cellWidth, y: (foot.y - press.y) / cellWidth };
    const targets = this.dragTargets({ kind, from: press.cell });
    const look = plant
      ? carriedShooter(plant.shooter)
      : carried?.kind === 'mine'
        ? carriedMine(carried.element)
        : carriedWall(wallWear((carried?.hp ?? SHIELD.wallHp) / SHIELD.wallHp));
    const dragView = new FusionDragView(this, this.fx, look, foot, cellWidth);
    this.drag = { kind, from: press.cell, pointerId: pointer.id, grab, view: dragView, targets, over: null, cellWidth };
    view.setLifted(true);
    this.markTargets(true);
    this.plantViews.forEach((other, key) => {
      if (targets.some((t) => cellKey(t) === key)) other.beckon();
    });
    this.hover(null);
    this.setCursor('grabbing');
    this.moveDrag(pointer);
  }

  /** Marca los destinos validos y atenua el resto de plantas (o lo deshace con `on` a false). */
  private markTargets(on: boolean): void {
    const drag = this.drag;
    if (on && drag) drag.view.showTargets(drag.targets);
    const from = drag ? cellKey(drag.from) : '';
    this.plantViews.forEach((view, key) => {
      view.setDimmed(on && key !== from && !drag?.targets.some((t) => cellKey(t) === key));
    });
  }

  private moveDrag(pointer: Phaser.Input.Pointer): void {
    const drag = this.drag;
    if (!drag) return;
    const ground = dragGround({ x: pointer.worldX, y: pointer.worldY }, drag.grab, drag.cellWidth);
    drag.cellWidth = ground.cellWidth;
    drag.view.moveTo(ground);
    const over = ground.board ? cellAt(ground.board) : null;
    if (!sameCell(over, drag.over)) {
      drag.over = over;
      this.refreshDragHover();
    }
  }

  /** Marca la casilla bajo la planta arrastrada y cuenta que pasara al soltar (o por que no se puede). */
  private refreshDragHover(): void {
    const drag = this.drag;
    if (!drag) return;
    const to = drag.over;
    const toView = to ? this.plantViews.get(cellKey(to)) : undefined;
    if (!to || !toView) {
      // Casilla vacia o fuera del tablero: soltar ahi no hace nada.
      drag.view.hover(null, null);
      return;
    }
    if (drag.kind === 'element') {
      this.refreshElementDragHover(drag, to, toView.foot());
      return;
    }
    const blocker = fusionBlocker(this.match, drag.from, to);
    if (blocker === null) {
      const source = plantAt(this.match, drag.from) as Plant;
      const target = plantAt(this.match, to) as Plant;
      const result = fusedPlant(source, target).shooter;
      const lines: LabelLine[] = [{ text: text().board.fuse(result.cannons), tone: 'ok' }];
      // Aviso de perdida de nivel: el resultado se queda con el nivel mas bajo de las dos.
      if (source.shooter.level !== target.shooter.level) lines.push({ text: text().board.willBeLevel(result.level), tone: 'warn' });
      drag.view.hover(to, 'ok', lines, toView.foot());
    } else if (blocker === 'variant') {
      drag.view.hover(to, 'blocked', [{ text: text().board.otherVariant, tone: 'blocked' }], toView.foot());
    } else if (blocker === 'max-cannons') {
      drag.view.hover(to, 'blocked', [{ text: text().board.maxCannons(LIMITS.maxCannons), tone: 'blocked' }], toView.foot());
    } else {
      // Su propia casilla: soltar ahi no hace nada.
      drag.view.hover(null, null);
    }
  }

  /**
   * Con una mina (T-009) o un muro (T-024) en la mano, sobre una disparadora: "Infundir con la mina" (o "con el muro"),
   * con lo que se paga aparte si es una fusionada ("+ ×2 = 150"), o por que no se puede.
   */
  private refreshElementDragHover(drag: PlantDrag, to: Cell, labelAt: { x: number; y: number }): void {
    const play = elementInfusion(this.match, drag.from, to);
    const plant = plantAt(this.match, to);
    const extra = play.multiplier > 1 ? `×${play.multiplier} = ${play.cost}` : `${play.cost}`;
    const labels = text().board;
    const wall = wallAt(this.match, drag.from) !== null;
    const pay =
      play.cost > 0 ? (wall ? labels.infuseWallPlus(extra) : labels.infuseMinePlus(extra)) : wall ? labels.infuseWithWall : labels.infuseWithMine;
    if (play.blocker === null) {
      drag.view.hover(to, 'ok', [{ text: pay, tone: 'ok' }], labelAt);
    } else if (play.blocker === 'locked') {
      // T-037 (ES-02): un muro antes de poder infundir el escudo. Desde que ronda, o "aun no" si no es en este brote.
      const element = sownAt(this.match, drag.from);
      const unlocksAt = element ? unlockRound(this.match.outbreak, infuseFeature(sownElement(element) ?? 'shield')) : null;
      const reason = unlocksAt === null ? labels.infuseLater : labels.infuseFrom(unlocksAt + 1);
      drag.view.hover(to, 'blocked', [{ text: reason, tone: 'blocked' }], labelAt);
    } else if (play.blocker === 'has-element') {
      drag.view.hover(to, 'blocked', [{ text: labels.hasElement[plant?.shooter.element ?? 'fire'], tone: 'blocked' }], labelAt);
    } else if (play.blocker === 'insufficient-funds') {
      drag.view.hover(
        to,
        'blocked',
        [
          { text: pay, tone: 'blocked' },
          { text: labels.noFunds, tone: 'blocked' },
        ],
        labelAt,
      );
    } else {
      drag.view.hover(null, null);
    }
  }

  /** Suelta la planta: si cae sobre un destino valido se fusionan; si no, vuelve a su casilla sin cambios. */
  private dropDrag(pointer: Phaser.Input.Pointer): void {
    const drag = this.drag;
    if (!drag) return;
    this.moveDrag(pointer);
    this.endDrag();
    const to = drag.over;
    if (drag.kind === 'element') {
      this.dropElement(drag, to);
      return;
    }
    if (!to || fusionBlocker(this.match, drag.from, to) !== null) {
      this.returnDrag(drag);
      return;
    }

    // La regla se aplica en el acto; la animacion acompana.
    const plain = fusedPlant(plantAt(this.match, drag.from) as Plant, plantAt(this.match, to) as Plant);
    this.match = fusePlants(this.match, drag.from, to);
    const fused = plantAt(this.match, to) as Plant;
    const fromView = this.plantViews.get(cellKey(drag.from));
    this.plantViews.delete(cellKey(drag.from));
    fromView?.uproot();
    const toView = this.plantViews.get(cellKey(to));
    if (!toView) return;
    const foot = toView.foot();
    const { cellWidth } = plantPlacement(to);
    drag.view.dropInto(foot, cellWidth);
    toView.fuse(fused.shooter.cannons, fused.hp / plantMaxHp(fused.shooter), fused.shooter.level);
    this.fx.floatText(text().board.fused, foot.x, foot.y - cellWidth * 1.05, LOOK.fusedText);
    this.refreshHighlight();
    showHealed(this, this.fx, to, fused.hp - plain.hp);
    this.emitAction({ type: 'fuse', healed: fused.hp > plain.hp }, to);
  }

  /**
   * Suelta la mina (T-009) o el muro (T-024): sobre una disparadora que se puede infundir, la regla se aplica en el acto,
   * lo de la mano se mete en la planta, lo de la casilla se hunde y la planta se infunde con su animacion de siempre. Si
   * no, vuelve.
   */
  private dropElement(drag: PlantDrag, to: Cell | null): void {
    const carried = sownAt(this.match, drag.from);
    const element = carried ? sownElement(carried) : null;
    if (!to || !element || elementInfusion(this.match, drag.from, to).blocker !== null) {
      this.returnDrag(drag);
      return;
    }
    const before = plantAt(this.match, to) as Plant;
    this.match = infuseWithElement(this.match, drag.from, to);
    const fromKey = cellKey(drag.from);
    this.mineViews.get(fromKey)?.consume();
    this.mineViews.delete(fromKey);
    this.wallViews.get(fromKey)?.consume();
    this.wallViews.delete(fromKey);
    const toView = this.plantViews.get(cellKey(to));
    if (toView) drag.view.dropInto(toView.foot(), plantPlacement(to).cellWidth);
    else drag.view.poof();
    const healed = showInfused(this, this.fx, toView, this.match, to, before, element);
    this.emitBalance();
    this.refreshHighlight();
    this.emitAction({ type: 'infuse', element, dragged: true, healed }, to);
  }

  /** Corta el arrastre sin fusionar: la planta vuelve a su casilla. */
  private cancelDrag(): void {
    this.press = null;
    const drag = this.drag;
    if (!drag) return;
    this.endDrag();
    this.returnDrag(drag);
  }

  /** Quita marcas y atenuado y deja de seguir al puntero. */
  private endDrag(): void {
    this.markTargets(false);
    this.drag = null;
    this.setCursor('default');
  }

  /** La planta (o la mina) de la mano vuelve volando a su casilla y la de la casilla recupera su aspecto. */
  private returnDrag(drag: PlantDrag): void {
    const view = this.dragSource(drag);
    if (!view) {
      drag.view.poof();
      return;
    }
    drag.view.returnTo(view.foot(), plantPlacement(drag.from).cellWidth, () => {
      // Si mientras volaba murio o se empezo a arrastrar otra vez, no hay nada que devolver.
      if (this.dragSource(drag) === view && !sameCell(this.drag?.from ?? null, drag.from)) view.setLifted(false);
    });
  }

  /** Vuelve a calcular a que se puede soltar lo que se lleva en la mano (cambio el saldo o murio una planta). */
  private refreshDragTargets(): void {
    const drag = this.drag;
    if (!drag) return;
    drag.targets = this.dragTargets(drag);
    drag.view.showTargets(drag.targets);
    this.markTargets(true);
    this.refreshDragHover();
  }

  /**
   * Una planta murio en mitad de un arrastre. Si era la arrastrada, el arrastre se cancela.
   * Si era un destino, deja de serlo: soltar ahi ya no fusiona.
   */
  private plantLostDuringDrag(cell: Cell): void {
    const drag = this.drag;
    if (!drag) return;
    if (sameCell(cell, drag.from)) {
      this.endDrag();
      drag.view.poof();
      return;
    }
    this.refreshDragTargets();
  }

  // -------------------------------------------------------------------------
  // Poderes (T-021, ADR-0020). Las reglas son de core (`powers.ts`); aqui se elige el poder, se apunta, se aplica en el
  // acto y se anima. Se toma del panel izquierdo (React) y se lanza tocando el tablero o arrastrandolo, como una carta.

  /** Elige el poder `id` para apuntarlo: suelta la carta, el arrastre y el panel de nivel. Uno que no se puede usar, no. */
  private selectPower(id: PowerId): void {
    if (this.defeated || this.won || powerBlocker(this.match, id)) return;
    this.cancelDrag();
    this.press = null;
    if (this.selected) this.select(null);
    this.pickPlant(null);
    this.cancelRelocation();
    this.power = id;
    this.refreshHighlight();
    EventBus.emit(GameEvents.powerSelected, id);
    this.emitAction({ type: 'powerPicked', power: id });
  }

  /** Suelta el poder elegido sin gastarlo (Esc, clic derecho, tocar fuera del tablero o volver a tocarlo en el panel). */
  private cancelPower(): void {
    this.cancelRelocation();
    if (!this.power) return;
    this.power = null;
    this.setCursor('default');
    this.refreshHighlight();
    EventBus.emit(GameEvents.powerSelected, null);
  }

  /** Coordenadas del mundo de un punto de la pagina (ver `cardCellAtPage`). */
  private pageToWorld(point: PagePoint): { x: number; y: number } {
    this.scale.updateBounds();
    const world = this.cameras.main.getWorldPoint(this.scale.transformX(point.pageX), this.scale.transformY(point.pageY));
    return { x: world.x, y: world.y };
  }

  /** Casilla del suelo bajo un punto de la pagina, para el poder que se arrastra desde el panel. */
  private cellAtPage(point: PagePoint): Cell | null {
    const world = this.pageToWorld(point);
    return this.cellAtScreen(world.x, world.y);
  }

  /**
   * Toque en el tablero con un poder elegido. Fuera del tablero, lo suelta sin gastarlo. La granada y el muro se lanzan
   * en la casilla tocada si se puede. Recolocar: el primer toque elige la disparadora (o empieza a arrastrarla); con una
   * en la mano, el siguiente toque la lleva a la casilla vacia tocada, la deja en su sitio (si se toca ella) o cambia a otra.
   */
  private powerDown(pointer: Phaser.Input.Pointer): void {
    const x = pointer.worldX;
    const y = pointer.worldY;
    const cell = this.cellAtScreen(x, y);
    if (this.power && this.power !== 'relocate') {
      if (!cell) this.cancelPower();
      else this.tryAimed(cell);
      return;
    }
    const plantCell = this.plantCellAtScreen(x, y);
    const carried = this.relocation;
    if (carried) {
      if (carried.pointerId !== null) return;
      if (plantCell && sameCell(plantCell, carried.from)) {
        this.cancelRelocation();
        return;
      }
      if (plantCell && relocateSourceBlocker(this.match, plantCell) === null) {
        this.cancelRelocation();
        this.startRelocation(plantCell, { x, y }, pointer.id);
        return;
      }
      if (!cell) this.cancelPower();
      else if (relocateBlocker(this.match, carried.from, cell) === null) this.finishRelocation(cell);
      return;
    }
    if (plantCell && relocateSourceBlocker(this.match, plantCell) === null) this.startRelocation(plantCell, { x, y }, pointer.id);
    else if (!cell) this.cancelPower();
  }

  /**
   * El poder se solto sobre el tablero arrastrandolo desde el panel: la granada y el muro se lanzan ahi; recolocar coge la
   * disparadora de ahi, que espera el toque en su destino. Soltarlo fuera (o un simple toque en el panel) no lo gasta y lo
   * deja elegido.
   */
  private powerDropped(point: PagePoint): void {
    const world = this.pageToWorld(point);
    const cell = this.cellAtScreen(world.x, world.y);
    if (!cell) return;
    if (this.power && this.power !== 'relocate') this.tryAimed(cell);
    else if (this.power === 'relocate' && !this.relocation) {
      const plantCell = this.plantCellAtScreen(world.x, world.y);
      if (plantCell && relocateSourceBlocker(this.match, plantCell) === null) this.startRelocation(plantCell, world, null);
    }
  }

  /**
   * Con un poder elegido, lo que pasara al tocar la casilla bajo el puntero:
   * - Granada: la casilla y su alcance en el suelo (mayor que el de la mina) y la granada fantasma. Puede caer junto a una planta.
   * - Muro de hielo: sus tres casillas en azul helado con los bloques fantasma; las ocupadas, en rojo, y "Hay algo en medio".
   * - Los ingenios de Ada (T-081, `DeviceStage.aim`): el carril de la rueda o las tres casillas de los abrojos. A toda marcha (T-106, `BoostStage.aim`): todo lo que dispara.
   * - Recolocar: la disparadora bajo el puntero en dorado (con una en la mano, lo marca su vista).
   */
  private refreshPowerHighlight(): void {
    const cell = this.hoverCell;
    this.ghost.setVisible(false);
    this.cardLabel.hide();
    this.emitPreview(null);
    if (!cell || !this.power || this.relocation) {
      this.highlight.setVisible(false);
      return;
    }
    const marks = { highlight: this.highlight, ghost: this.ghost, iceGhosts: this.iceGhosts, label: this.cardLabel };
    if (this.power === 'grenade') aimGrenade(marks, this.match, cell);
    else if (this.power === 'iceWall') aimIceWall(marks, this.match, cell);
    else if (isDeviceId(this.power)) this.devices?.aim(this.match, this.power, cell, this.highlight, this.cardLabel);
    else if (this.power === 'fullThrottle') this.boosts?.aim(this.match, cell, this.highlight, this.cardLabel);
    else {
      if (relocateSourceBlocker(this.match, cell) !== null) {
        this.highlight.setVisible(false);
        return;
      }
      drawCell(this.highlight, cell, LOOK.powerColors.relocate, 0.22, 4);
    }
    this.highlight.setVisible(true);
  }

  /** El poder elegido que se lanza a una casilla: la granada, el muro de hielo, un ingenio de Ada (T-081) o A toda marcha (T-106). */
  private tryAimed(cell: Cell): void {
    if (this.power === 'grenade') this.tryGrenade(cell);
    else if (this.power === 'iceWall') this.tryIceWall(cell);
    else if (this.power && this.power !== 'relocate') this.tryDevice(this.power, cell);
  }

  /** Usa el ingenio `id` apuntando a `cell` si se puede (`DeviceStage.use`): la rueda echa a rodar o caen los abrojos. O A toda marcha, que no apunta. La rueda suena desde donde sale, a la izquierda; lo demas, donde se toca. */
  private tryDevice(id: DeviceId | 'fullThrottle', cell: Cell): void {
    const used = this.defeated || this.won ? null : id === 'fullThrottle' ? this.boosts?.use(this.match) : this.devices?.use(this.match, id, cell);
    if (!used) return;
    this.match = used;
    this.cancelPower();
    this.emitPowers();
    this.emitAction({ type: 'power', power: id }, id === 'gearWheel' ? { lane: cell.lane, col: 0 } : cell);
  }

  /** Lanza la granada a `cell` si se puede: sale volando desde detras de las plantas y el poder queda gastado. */
  private tryGrenade(cell: Cell): void {
    if (this.defeated || this.won || grenadeBlocker(this.match, cell)) return;
    this.match = throwGrenade(this.match, cell);
    const grenade = this.match.grenades[this.match.grenades.length - 1];
    this.grenadeViews.set(grenade.id, new GrenadeView(this, this.fx, grenade, true));
    this.cancelPower();
    this.emitPowers();
    // Suena desde donde la lanzan: a la izquierda, detras de las plantas.
    this.emitAction({ type: 'power', power: 'grenade' }, { lane: cell.lane, col: 0 });
  }

  /** Pone el muro de hielo apuntando a `cell` si se puede: brotan los tres bloques y salen de sus casillas los que estaban. */
  private tryIceWall(cell: Cell): void {
    if (this.defeated || this.won || iceWallBlocker(this.match, cell)) return;
    const placed = placeIceWall(this.match, cell);
    this.match = placed.state;
    placed.cells.forEach((c, i) => {
      const block = iceAt(this.match, c);
      if (block) this.iceViews.set(cellKey(c), new IceBlockView(this, this.fx, c, block, true, i * ICE_LOOK.staggerMs));
    });
    for (const push of placed.pushed) this.wormViews.get(push.enemyId)?.shoved(push.fromX, push.toX);
    this.cancelPower();
    this.emitPowers();
    this.emitAction({ type: 'power', power: 'iceWall' }, cell);
  }

  /**
   * Coge la disparadora de `cell` para recolocarla: sale a la mano (como al fusionar) y la de la casilla se queda medio
   * transparente. Con `pointerId`, se agarra por donde se pulso y puede arrastrarse; sin el (soltada desde el panel), espera
   * el toque en su destino.
   */
  private startRelocation(cell: Cell, at: { x: number; y: number }, pointerId: number | null): void {
    const plant = plantAt(this.match, cell);
    const view = this.plantViews.get(cellKey(cell)) ?? this.crossbowViews.get(cellKey(cell));
    if (!view || relocateSourceBlocker(this.match, cell) !== null) return;
    const { cellWidth } = plantPlacement(cell);
    const foot = view.foot();
    const grab = pointerId === null ? { x: 0, y: 0 } : { x: (foot.x - at.x) / cellWidth, y: (foot.y - at.y) / cellWidth };
    const carried = new FusionDragView(this, this.fx, plant ? carriedShooter(plant.shooter) : carriedCrossbow(this.match.upgrades), foot, cellWidth);
    view.setLifted(true);
    this.relocation = { from: cell, view: carried, grab, cellWidth, over: null, pointerId, press: { ...at }, dragging: false };
    this.highlight.setVisible(false);
    this.setCursor('grabbing');
  }

  /** El puntero se movio con una disparadora en la mano: la sigue y marca si se puede soltar en la casilla de debajo. */
  private moveRelocation(pointer: Phaser.Input.Pointer): void {
    const r = this.relocation;
    if (!r) return;
    const pressed = r.pointerId === pointer.id && pointer.isDown;
    if (pressed && !r.dragging && Phaser.Math.Distance.Between(r.press.x, r.press.y, pointer.worldX, pointer.worldY) >= DRAG_LOOK.startDistance) {
      r.dragging = true;
    }
    // Recien pulsada y sin moverla aun: se queda donde esta.
    if (pressed && !r.dragging) return;
    const ground = dragGround({ x: pointer.worldX, y: pointer.worldY }, r.grab, r.cellWidth);
    r.cellWidth = ground.cellWidth;
    r.view.moveTo(ground);
    const over = ground.board ? cellAt(ground.board) : null;
    if (!sameCell(over, r.over)) {
      r.over = over;
      this.refreshRelocationHover();
    }
  }

  /**
   * Se suelta el boton con una disparadora en la mano. Si se arrastro, se lleva a la casilla de debajo si esta vacia (si
   * no, vuelve a la suya y el poder sigue elegido). Si fue un toque, se queda en la mano esperando el toque en su destino.
   */
  private releaseRelocation(pointer: Phaser.Input.Pointer): void {
    const r = this.relocation;
    if (!r || r.pointerId !== pointer.id) return;
    r.pointerId = null;
    if (!r.dragging) {
      r.grab = { x: 0, y: 0 };
      return;
    }
    this.moveRelocation(pointer);
    const to = r.over;
    if (to && relocateBlocker(this.match, r.from, to) === null) this.finishRelocation(to);
    else this.cancelRelocation();
  }

  /** Casilla bajo la disparadora que se recoloca: verde y "Recolocar aqui" (o "Reparar") si esta vacia; roja y "Casilla ocupada" si no. */
  private refreshRelocationHover(): void {
    const r = this.relocation;
    if (!r) return;
    const to = r.over;
    if (!to || sameCell(to, r.from)) {
      r.view.hover(null, null);
      return;
    }
    const blocker = relocateBlocker(this.match, r.from, to);
    const foot = plantPlacement(to).screen;
    const labels = text().board;
    if (blocker === null) r.view.hover(to, 'ok', [{ text: relocateTexts(this.match, to).here, tone: 'ok' }], foot);
    else if (blocker === 'occupied' || blocker === 'molten') r.view.hover(to, 'blocked', [{ text: blocker === 'molten' ? labels.molten : labels.occupied, tone: 'blocked' }], foot);
    else r.view.hover(null, null);
  }

  /**
   * Lleva la disparadora de la mano a `to`: la regla se aplica en el acto (gasta la carga). La de su casilla se arranca
   * dejando tierra, la de la mano se mete en la casilla nueva y alli brota tal como estaba, con un anillo dorado.
   */
  private finishRelocation(to: Cell): void {
    const r = this.relocation;
    if (!r || relocateBlocker(this.match, r.from, to) !== null) return;
    this.relocation = null;
    const before = this.match;
    this.match = relocatePlant(this.match, r.from, to);
    const fromKey = cellKey(r.from);
    const fromView = this.plantViews.get(fromKey) ?? this.crossbowViews.get(fromKey);
    this.plantViews.delete(fromKey);
    this.crossbowViews.delete(fromKey);
    fromView?.uproot();
    const moved = sownAt(this.match, to);
    const { screen, cellWidth } = plantPlacement(to);
    r.view.dropInto(screen, cellWidth);
    if (moved?.kind === 'crossbow') this.addCrossbowView(to, moved, true);
    else if (moved?.kind === 'shooter') this.addPlantView(to, moved, true);
    this.fx.groundRing(screen.x, screen.y, cellWidth, cellWidth * 0.32, LOOK.powerColors.relocate, entityDepth(screen.y) - 0.4, 380, 0.85);
    this.fx.leaves(screen.x, screen.y - cellWidth * 0.4, 6);
    this.fx.floatText(relocateTexts(before, to).done, screen.x, screen.y - cellWidth * 1.05, LOOK.fusedText);
    // Llega curada (T-022): lo que gano sube un poco despues, en verde.
    showHealed(this, this.fx, to, (moved?.hp ?? 0) - (sownAt(before, r.from)?.hp ?? 0));
    this.cancelPower();
    this.emitPowers();
    this.refreshHighlight();
    this.emitAction({ type: 'power', power: 'relocate', boosted: isFiringPiece(moved) && moved.boost !== undefined }, to);
  }

  /** Suelta la disparadora de la mano sin recolocarla: vuelve volando a su casilla. El poder sigue elegido. */
  private cancelRelocation(): void {
    const r = this.relocation;
    if (!r) return;
    this.relocation = null;
    this.setCursor('default');
    const key = cellKey(r.from);
    const view = this.plantViews.get(key) ?? this.crossbowViews.get(key);
    if (!view) {
      r.view.poof();
      return;
    }
    r.view.returnTo(view.foot(), plantPlacement(r.from).cellWidth, () => {
      // Si mientras volvia se murio o se volvio a coger, no hay nada que devolver.
      if ((this.plantViews.get(key) ?? this.crossbowViews.get(key)) === view && !sameCell(this.relocation?.from ?? null, r.from)) view.setLifted(false);
    });
  }

  private emitPowers(): void {
    this.powersKey = emitIfChanged(GameEvents.powersChanged, powersInfo(this.match), this.powersKey);
  }

  // -------------------------------------------------------------------------
  // Ficha de informacion (T-010). Los datos salen de las reglas (`view/entityInfo.ts`) y la foto, de las texturas
  // (`view/portrait.ts`); la pinta React, que deja el juego en pausa mientras se ve.

  /**
   * ¿Es este toque el segundo de un doble clic sobre lo mismo? Si lo es, abre su ficha. Solo sin carta elegida y con
   * la partida en juego. El primer toque hace lo de siempre (seleccionar una planta, por ejemplo).
   */
  private checkDoubleTap(pointer: Phaser.Input.Pointer): boolean {
    if (this.selected || this.power || this.defeated || this.won) {
      this.lastTap = null;
      return false;
    }
    const target = this.infoTargetAt(pointer.worldX, pointer.worldY);
    const key = target ? infoKey(target) : null;
    const last = this.lastTap;
    const double =
      target !== null &&
      last !== null &&
      last.key === key &&
      pointer.downTime - last.time <= LOOK.doubleTap.ms &&
      Phaser.Math.Distance.Between(last.x, last.y, pointer.worldX, pointer.worldY) <= LOOK.doubleTap.distance;
    this.lastTap = double || key === null ? null : { key, time: pointer.downTime, x: pointer.worldX, y: pointer.worldY };
    if (double) this.openInfo(target);
    return double;
  }

  /**
   * Lo que tiene ficha bajo un punto de pantalla: lo que se ve ahi (lo de delante tapa a lo de atras, sea planta, mina, enemigo
   * o el jefe que se prepara a la derecha); si no hay nada, lo sembrado en la casilla bajo el punto.
   */
  private infoTargetAt(x: number, y: number): InfoTarget | null {
    const hits: Touched[] = [];
    const sown = (kind: SownInfoKind, views: ReadonlyMap<string, { foot(): BoardPoint; contains(x: number, y: number): boolean }>) => {
      for (const [key, view] of views) if (view.contains(x, y)) hits.push({ target: { kind, cell: keyCell(key) }, footY: view.foot().y });
    };
    sown('plant', this.plantViews);
    sown('mine', this.mineViews);
    sown('wall', this.wallViews);
    sown('crossbow', this.crossbowViews);
    sown('ice', this.iceViews);
    for (const [id, view] of this.wormViews) if (view.contains(x, y)) hits.push({ target: { kind: 'enemy', id }, footY: view.ground().y });
    if (this.omen?.contains(x, y)) hits.push({ target: { kind: 'omen' }, footY: perspective.toScreen(OMEN_SPOT).y });
    // Las puertas en el cesped (T-093), marcadas o abiertas.
    hits.push(...(this.bossStages?.touched(x, y) ?? []));
    return frontmost(hits) ?? groundTarget(this.match, this.cellAtScreen(x, y));
  }

  /** Arma la ficha de lo inspeccionado con el estado de ahora (`infoOf`) y se la manda a React, que pausa el juego. */
  private openInfo(target: InfoTarget): void {
    const info = infoOf(this.match, target);
    if (!info) return;
    // Un arrastre a medias no sobrevive a la pausa de la ficha.
    this.cancelDrag();
    EventBus.emit(GameEvents.entityInfo, { ...info.data, portrait: portraitUrl(this, info.subject, { floor: sceneryOf(this.match.outbreak).floor }) });
  }

  // -------------------------------------------------------------------------
  // Subir de nivel (T-003). Las reglas son de core (levelUpOffer, levelUpPlant); aqui se selecciona y se anima.
  // El panel (nivel, costo y boton) lo pinta React junto a la planta.

  /** Selecciona la disparadora de `cell` (o ninguna): marca su casilla y abre o cierra el panel de nivel. */
  private pickPlant(cell: Cell | null): void {
    if (sameCell(this.picked, cell) || (this.picked === null && cell === null)) return;
    this.picked = cell;
    this.pickedMark.clear().setVisible(cell !== null);
    if (cell) {
      drawCell(this.pickedMark, cell, LOOK.pickedColor, 0.22, 4);
      this.plantViews.get(cellKey(cell))?.beckon();
      this.wallViews.get(cellKey(cell))?.beckon();
      this.crossbowViews.get(cellKey(cell))?.beckon();
    }
    this.emitPlantPanel();
    if (cell) this.emitAction({ type: 'pick' });
  }

  /** Sube un nivel la planta seleccionada si se puede: cobra en el acto y la planta lo celebra. */
  private tryLevelUp(): void {
    const cell = this.picked;
    if (this.defeated || this.won || !cell) return;
    const offer = levelUpOffer(this.match, cell);
    if (!offer || offer.blocker) return;
    this.match = levelUpPlant(this.match, cell);
    const plant = plantAt(this.match, cell) as Plant;
    this.plantViews.get(cellKey(cell))?.levelUp(plant.shooter.level);
    this.emitBalance();
    this.emitAction({ type: 'levelUp', level: plant.shooter.level }, cell);
  }

  /**
   * Arranca lo seleccionado si se puede (T-046): la regla se aplica en el acto (la casilla queda libre y la moneda vuelve
   * al saldo), la planta o el muro salen de la tierra de un tiron y la moneda salta al marcador.
   */
  private tryUproot(): void {
    const cell = this.picked;
    if (this.defeated || this.won || !cell) return;
    const refund = uprootRefund(this.match, cell);
    if (refund === null) return;
    // La ballesta (T-064) no se arranca: se desmonta, con su sonido; la regla es la misma (BA-04).
    const gadget = crossbowAt(this.match, cell) !== null;
    this.match = uprootSown(this.match, cell);
    const key = cellKey(cell);
    this.plantViews.get(key)?.pullOut();
    this.plantViews.delete(key);
    this.wallViews.get(key)?.pullOut();
    this.wallViews.delete(key);
    this.crossbowViews.get(key)?.pullOut();
    this.crossbowViews.delete(key);
    this.pickPlant(null);
    this.balanceGained();
    this.coinsFrom(refund, { x: cell.col + 0.5, y: cell.lane + 0.5 }, LOOK.uprootCoinDelayMs);
    this.emitAction({ type: gadget ? 'dismantle' : 'uproot' }, cell);
  }

  /** Avisa al HUD de como esta el panel de lo seleccionado (`plantPanelOf`) o de que se cerro, solo si cambia. */
  private emitPlantPanel(): void {
    const cell = this.picked;
    const key = cell ? cellKey(cell) : '';
    const view = this.plantViews.get(key) ?? this.wallViews.get(key) ?? this.crossbowViews.get(key);
    const panel = cell && view ? plantPanelOf(this.match, cell, view.foot(), (x, y) => this.worldToPage(x, y)) : null;
    const shown = panel ? JSON.stringify(panel) : '';
    if (shown === this.panelKey) return;
    this.panelKey = shown;
    EventBus.emit(GameEvents.plantPanel, panel);
  }

  /** Inverso de `cardCellAtPage`: coordenadas de diseno (mundo) -> pixeles del lienzo -> coordenadas DOM. */
  private worldToPage(x: number, y: number): PagePoint {
    const canvas = this.cameras.main.matrixCombined.transformPoint(x, y, { x: 0, y: 0 });
    const bounds = this.scale.canvasBounds;
    return {
      pageX: Math.round(bounds.left + canvas.x / this.scale.displayScale.x),
      pageY: Math.round(bounds.top + canvas.y / this.scale.displayScale.y),
    };
  }

  // -------------------------------------------------------------------------
  // Tours de ayuda (T-013, ADR-0012). Los pinta React; aqui se para la preparacion mientras se ven, se le dice que
  // senalar (lo elige `tourCells` con las reglas) y se le cuenta lo que hace el jugador.

  /** Empieza o acaba un tour: con el, React recibe los dibujos de los bocadillos y lo que puede senalar. */
  private setTourHold(hold: boolean): void {
    this.tourHold = hold;
    if (!hold) return;
    this.emitTourArt();
    this.tourBoardKey = '';
    this.emitTourBoard();
  }

  /** Dibujos de los bocadillos (`tourArtOf`): las mismas texturas del tablero, recortadas. */
  private emitTourArt(): void {
    EventBus.emit(GameEvents.tourArt, tourArtOf(this, this.match));
  }

  /** Lo que el tour puede senalar ahora mismo (`tourBoardOf`), en la pagina. Solo avisa si cambia. */
  private emitTourBoard(): void {
    const board = tourBoardOf(this.match, {
      toPage: (x, y) => this.worldToPage(x, y),
      mineFoot: (cell) => this.mineViews.get(cellKey(cell))?.foot(),
      wallFoot: (cell) => this.wallViews.get(cellKey(cell))?.foot(),
    });
    const key = JSON.stringify(board);
    if (key === this.tourBoardKey) return;
    this.tourBoardKey = key;
    EventBus.emit(GameEvents.tourBoard, board);
  }

  /** El jugador acaba de hacer algo que un tour puede estar ensenando. Si se oye (T-014), suena desde su casilla. */
  private emitAction(action: PlayerAction, cell: Cell | null = null): void {
    EventBus.emit(GameEvents.playerAction, action);
    const cue = cell ? actionCue(action, cell.col + 0.5) : null;
    if (cue) sfx.play(cue.id, cue.pan);
    const bonus = cell ? actionBonusCue(action, cell.col + 0.5) : null;
    if (bonus) this.time.delayedCall(LOOK.healTextDelayMs, () => sfx.playCues([bonus]));
  }

  // -------------------------------------------------------------------------
  // Monedas

  private credit(amount: number, at?: BoardPoint): void {
    this.match = earn(this.match, amount);
    this.balanceGained();
    if (at) this.coinsFrom(amount, at);
  }

  /** "+N" sobre `at` y una moneda que sale de ahi y vuela al marcador (lo cobrado ya esta en el saldo). */
  private coinsFrom(amount: number, at: BoardPoint, delayMs = 0): void {
    const show = () => {
      const ground = perspective.toScreen(at);
      this.fx.floatText(`+${amount}`, ground.x, ground.y - perspective.cellWidthAt(at) * 0.8);
      this.coins.auto(at);
    };
    if (delayMs > 0) this.time.delayedCall(delayMs, show);
    else show();
  }

  /** El saldo subio (una moneda o el goteo): el HUD y lo que depende del saldo se ponen al dia. */
  private balanceGained(): void {
    this.emitBalance();
    // Si hay una carta elegida, el saldo nuevo puede cambiar el color del resaltado.
    this.refreshHighlight();
    // Con una mina en la mano, el saldo nuevo puede alcanzar para infundir una fusionada (T-009).
    if (this.drag?.kind === 'element') this.refreshDragTargets();
  }

  private emitBalance(): void {
    EventBus.emit(GameEvents.balanceChanged, this.match.balance);
    // Con el saldo nuevo el boton de subir de nivel puede pasar a alcanzar (o dejar de hacerlo).
    this.emitPlantPanel();
  }

  private emitLives(): void {
    EventBus.emit(GameEvents.livesChanged, this.match.lives);
  }

  /** Avisa al HUD de la ronda en curso (T-007), solo si cambia: en la preparacion, la cuenta atras cambia cada segundo. */
  private emitRound(): void {
    this.roundKey = emitIfChanged(GameEvents.roundChanged, roundInfo(this.match), this.roundKey);
  }

  /** Avisa al HUD de la vida del jefe (`bossInfo`), solo si cambia. */
  private emitBoss(): void {
    this.lastBoss = bossInfo(this.match, this.lastBoss, this.lostToBoss);
    this.bossKey = emitIfChanged(GameEvents.bossChanged, this.lastBoss, this.bossKey);
  }

  /** Avisa al HUD de la barra de sobrecarga (T-042, `overloadInfo`), solo si cambia. */
  private emitOverload(): void {
    this.overloadKey = emitIfChanged(GameEvents.overloadChanged, overloadInfo(this.match), this.overloadKey);
  }

  private emitState(): void {
    this.emitBalance();
    this.emitLives();
    this.roundKey = '';
    this.emitRound();
    this.bossKey = '';
    this.emitBoss();
    this.overloadKey = '';
    this.emitOverload();
    EventBus.emit(GameEvents.selectionChanged, this.selected);
    // El precio de infusion que tuviera el HUD era de la escena anterior (por ejemplo, al cambiar la calidad).
    this.previewKey = '';
    EventBus.emit(GameEvents.cardPreview, null);
    this.panelKey = 'stale';
    this.emitPlantPanel();
    // El panel de poderes (T-021) y el que estaba elegido.
    this.powersKey = '';
    this.emitPowers();
    EventBus.emit(GameEvents.powerSelected, this.power);
    if (this.pendingUnlock) EventBus.emit(GameEvents.unlocked, this.pendingUnlock);
  }
}
