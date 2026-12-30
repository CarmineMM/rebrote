/**
 * La escena "Movimientos" del catalogo de jefes (`/catalog/jefes.html`, T-040): un jefe sobre el tablero de verdad, con algo
 * sembrado delante y un boton por cada cosa que hace. Usa las vistas del juego (`CreeperView`, `ElkClonerView`, `BrainView`,
 * `MorrisView`, `MichelangeloView`, `MelissaView`, sus versos y el jefe que se prepara) sin partida alrededor: lo que dura (el aviso
 * del poema, el salto de Creeper, los saltos de Brain y de Melissa, la quemadura) se lleva aqui a mano, como lo llevaria el estado.
 * Lo comun con la de las propuestas (`bossLooksScene.ts`) esta en `bossLabKit.ts`. Solo con `npm run dev`; sus textos van en
 * espanol sin `src/i18n/` (salvo lo que dicen los jefes, que es lo del juego).
 */
import * as Phaser from 'phaser';
import { BRAIN, CHERNOBYL, CODE_RED, CREEPER, ELK_CLONER, ENEMIES, MELISSA, VERSE } from '../game/config/balance';
import { enemyMaxHp, hopGait, statueSleepHp, type BossKind, type Enemy, type Verse } from '../game/core/combat';
import { advanceRetreat, isRetreating } from '../game/core/morrisRetreat';
import { isAtDoor } from '../game/core/doorFight';
import { createWall } from '../game/core/match';
import { createShooter } from '../game/core/plants';
import type { Ambience } from '../game/view/ambience';
import { BossOmen, bossShouts, createBossOmen } from '../game/view/bossView';
import { BRAIN_DESIGN, type BrainDesign } from '../game/view/brainArt';
import { BrainOmen, BrainView } from '../game/view/brainView';
import type { Cell } from '../game/core/board';
import { ChernobylView } from '../game/view/chernobylView';
import { CodeRedView } from '../game/view/codeRedView';
import { TideShore } from '../game/view/tideView';
import { newTide } from '../game/core/tide';
import { SpitPuddle } from '../game/view/moltenSpitView';
import { SlagField } from '../game/view/slagView';
import { CreeperView, OMEN_LEAP_MS } from '../game/view/creeperView';
import type { Effects } from '../game/view/effects';
import { ELK_HUB, type ElkHub } from '../game/view/elkClonerArt';
import { ElkClonerView } from '../game/view/elkClonerView';
import { SCENERY, perspective } from '../game/view/layout';
import { MELISSA_LOOK, MelissaView, melissaMarkLook } from '../game/view/melissaView';
import { MichelangeloView, STATUE_LOOK } from '../game/view/michelangeloView';
import { MORRIS_DESIGN, type MorrisDesign } from '../game/view/morrisArt';
import { MorrisOmen, MorrisView } from '../game/view/morrisView';
import { NimdaView } from '../game/view/nimdaView';
import { PlantView } from '../game/view/plantView';
import { BlasterView } from '../game/view/blasterView';
import { SasserView } from '../game/view/sasserView';
import { QUALITY_PROFILES, type QualityProfile } from '../game/view/quality';
import { SleeperMark } from '../game/view/sleeperMark';
import { VerseView } from '../game/view/verseView';
import { WallView } from '../game/view/wallView';
import { WORM_LOOK } from '../game/view/wormView';
import { text } from '../i18n';
import { NimdaMoves } from './nimdaMoves';
import { BlasterMoves } from './blasterMoves';
import { SasserMoves } from './sasserMoves';
import { BOSS_LAB_SCENES, DEMO, bossView, hopInPlace, makeBoss, prepare, type BossAction, type BossLabData, type LabBossView } from './bossLabKit';

export { BOSS_ACTIONS, BOSS_LAB_SCENES, type BossAction } from './bossLabKit';

// ---------------------------------------------------------------------------
// Movimientos

interface MovesData extends BossLabData {
  boss: BossKind;
  hub: ElkHub;
  /** Propuesta de Brain (T-039, BR-01). */
  design: BrainDesign;
  /** Propuesta de Morris (T-042, MR-08). */
  morrisDesign: MorrisDesign;
}

/** Carril y columna del jefe en "Movimientos", y lo sembrado delante para ver como le dan sus versos. */
const STAGE = { lane: 2, x: 6.6, shooters: [0, 1], wallCol: 3, wallLanes: [0, 2, 4] } as const;

/** Un verso en vuelo de la galeria: su estado y su vista. */
interface FlyingVerse {
  verse: Verse;
  view: VerseView;
}

/**
 * Un jefe en el tablero con algo sembrado delante (disparadoras en las dos primeras columnas y muros en tres carriles)
 * y botones para cada cosa que hace: andar, morder, recibir golpes, quemarse o congelarse, sus ataques (el salto de
 * Creeper, los versos y el poema entero de Elk Cloner), prepararse a la derecha, caer, escaparse y celebrar. Lo que dura
 * se lleva aqui como lo llevaria el estado, asi que se ve igual que en una partida.
 */
export class BossMovesScene extends Phaser.Scene {
  private quality: QualityProfile = QUALITY_PROFILES.high;
  private zoom = false;
  private kind: BossKind = 'elkCloner';
  private hub: ElkHub = ELK_HUB;
  private design: BrainDesign = BRAIN_DESIGN;
  private morrisDesign: MorrisDesign = MORRIS_DESIGN;
  /** Morris: si la sobrecarga esta encendida ("Sobrecarga"). */
  private overload = false;
  private ambience?: Ambience;
  private fx?: Effects;
  private enemy: Enemy | null = null;
  private view: LabBossView | null = null;
  /** Brain: si bota sin parar ("Andar"). */
  private bouncing = false;
  private omen: BossOmen | null = null;
  private walking = false;
  private stride = 0;
  private verses: FlyingVerse[] = [];
  private nextVerseId = 1000;
  private biteMs: number | null = null;
  private shooters = new Map<number, PlantView>();
  private walls = new Map<number, WallView>();
  private demo?: Phaser.Time.TimerEvent;
  /** Melissa (T-065): su sombra en la casilla a la que salta en la pelea. */
  private mark: SleeperMark | null = null;
  /** Chernobyl (T-080): la escoria que deja y la casilla que brilla mientras funde, como en la partida. */
  private slagField: SlagField | null = null;
  private slag: Cell[] = [];
  private hotCell: Cell | null = null;
  /** Chernobyl (T-085, CH-11): el metal que escupio y aun no funde, y su charco. */
  private spit: { cell: Cell; ms: number } | null = null;
  private puddle: SpitPuddle | null = null;
  /** Code Red (T-089): la orilla y si la marea esta baja; el cambio llega un segundo despues de su aviso. */
  private shore: TideShore | null = null;
  private ebbed = false;
  private turning = false;
  /** Nimda (T-094): sus puertas y su pelea, con las reglas del juego. */
  private nimda: NimdaMoves | null = null;
  /** Sasser (T-101): su cuenta, con las reglas del juego. */
  private sasser: SasserMoves | null = null;
  /** Blaster (T-110): sus azoteas, con las reglas del juego. */
  private blaster: BlasterMoves | null = null;

  constructor() {
    super(BOSS_LAB_SCENES.moves);
  }

  init(data: Partial<MovesData>): void {
    this.quality = QUALITY_PROFILES[data.quality ?? 'high'];
    this.zoom = data.zoom ?? false;
    this.kind = data.boss ?? 'elkCloner';
    this.hub = data.hub ?? ELK_HUB;
    this.design = data.design ?? BRAIN_DESIGN;
    this.morrisDesign = data.morrisDesign ?? MORRIS_DESIGN;
    this.overload = false;
    this.bouncing = false;
    this.enemy = null;
    this.view = null;
    this.omen = null;
    this.verses = [];
    this.walking = false;
    this.biteMs = null;
    this.shooters = new Map();
    this.walls = new Map();
    this.mark = null;
    this.slagField = null;
    this.slag = [];
    this.hotCell = null;
    this.spit = null;
    this.puddle = null;
    this.shore = null;
    this.ebbed = false;
    this.turning = false;
    this.nimda = null;
    this.sasser = null;
    this.blaster = null;
  }

  create(): void {
    // Acercada, mira al jefe y a donde se prepara, a la derecha.
    const focus = perspective.toScreen({ x: 7.6, y: STAGE.lane - 0.6 });
    const { ambience, fx } = prepare(this, this.quality, this.zoom ? { ...focus, factor: 1.35 } : null);
    this.ambience = ambience;
    this.fx = fx;
    for (let lane = 0; lane < 5; lane++) {
      for (const col of STAGE.shooters) {
        if (col === 0 || lane % 2 === 1) this.shooters.set(lane * 10 + col, new PlantView(this, fx, { lane, col }, createShooter(), 1, true));
      }
    }
    for (const lane of STAGE.wallLanes) this.walls.set(lane, new WallView(this, fx, { lane, col: STAGE.wallCol }, createWall(), true));
    if (this.kind === 'melissa') this.mark = new SleeperMark(this, fx, melissaMarkLook());
    if (this.kind === 'chernobyl') {
      this.slagField = new SlagField(this, fx);
      this.puddle = new SpitPuddle(this, fx);
    }
    if (this.kind === 'codeRed') this.shore = new TideShore(this, fx);
    if (this.kind === 'nimda') this.nimda = new NimdaMoves(this, fx, () => this.view, { lanes: STAGE.wallLanes, col: STAGE.wallCol });
    if (this.kind === 'sasser') this.sasser = new SasserMoves(this, fx, () => this.view, () => this.omen);
    if (this.kind === 'blaster') {
      const growWall = (lane: number) => new WallView(this, fx, { lane, col: STAGE.wallCol }, createWall(), true);
      this.blaster = new BlasterMoves(this, fx, () => this.view, { shooters: this.shooters, shooterKey: ({ lane, col }) => lane * 10 + col, walls: this.walls, wallCol: STAGE.wallCol, growWall });
    }
    this.spawnBoss(true);
  }

  /** Pide una accion (los botones de la galeria). */
  act(action: BossAction): void {
    if (action === 'demo') {
      this.runDemo();
      return;
    }
    if (action === 'omen') {
      this.prepareBoss();
      return;
    }
    const enemy = this.enemy;
    const view = this.view;
    if (!enemy || !view) return;
    switch (action) {
      case 'walk':
        if (enemy.kind === 'brain') {
          this.bouncing = !this.bouncing;
          if (this.bouncing && enemy.hop?.stage === 'rest') this.enemy = { ...enemy, hop: { ...enemy.hop, ms: hopGait(enemy).crouchMs } };
        } else {
          this.walking = !this.walking;
        }
        break;
      case 'hop':
        // Un salto: se agacha (el aviso) y salta en su sitio.
        if (enemy.hop?.stage === 'rest') this.enemy = { ...enemy, hop: { ...enemy.hop, ms: hopGait(enemy).crouchMs } };
        break;
      case 'hide':
        this.enemy = { ...enemy, revealMs: enemy.revealMs === 0 ? Infinity : 0 };
        if (view instanceof BrainView) {
          if (enemy.revealMs === 0) view.revealed('blast');
          else view.concealed();
        }
        break;
      case 'slip':
      case 'slam':
      case 'afoot':
        if (this.nimda) this.enemy = this.nimda.act(action, enemy);
        break;
      case 'count':
      case 'cancel':
        if (this.sasser) this.enemy = this.sasser.act(action, enemy);
        break;
      case 'peek':
      case 'snipe':
      case 'roof':
        if (this.blaster) this.enemy = this.blaster.act(action, enemy);
        break;
      case 'bite':
        if (!(view instanceof CodeRedView && this.ebbed) && !isAtDoor(enemy) && !this.sasser?.halted(enemy)) this.biteMs = ENEMIES[this.kind].firstBiteMs;
        break;
      case 'hit':
        view.hit();
        break;
      case 'blast':
        view.blasted();
        break;
      case 'freeze':
        this.enemy = { ...enemy, slow: { amount: 0.7, ms: 4000 } };
        view.frosted();
        break;
      case 'burn':
        this.enemy = { ...enemy, burn: { dps: 8, ms: 3000 } };
        break;
      case 'verse':
        if (enemy.recital && enemy.recital.poemMs === null) this.enemy = { ...enemy, recital: { ...enemy.recital, ms: ENEMIES.elkCloner.warnMs } };
        if (view instanceof ElkClonerView) view.inhale();
        break;
      case 'poem':
        if (enemy.recital && view instanceof ElkClonerView) {
          this.enemy = { ...enemy, recital: { ms: Infinity, sung: ELK_CLONER.poemEvery, poemMs: ELK_CLONER.poemWarnMs } };
          view.poemWarn();
        }
        break;
      case 'jump':
        if (view instanceof CreeperView && !enemy.jump) {
          const to = enemy.lane === STAGE.lane ? 0 : STAGE.lane;
          const warnMs = CREEPER.warnMs.calm;
          this.enemy = { ...enemy, jump: { stage: 'crouch', from: enemy.lane, to, ms: warnMs, stageMs: warnMs } };
          view.warn();
        }
        break;
      case 'rage': {
        if (this.sasser ?? this.blaster) {
          this.enemy = (this.sasser ?? this.blaster)!.act(action, enemy);
          break;
        }
        // Chernobyl (CH-06) se enfurece una vez y no vuelve atras en la partida; aqui, para repetirlo, si.
        if (view instanceof ChernobylView && enemy.smelter) {
          const enraged = !enemy.smelter.enraged;
          this.enemy = { ...enemy, hp: enemyMaxHp('chernobyl') * (enraged ? CHERNOBYL.enragedBelow * 0.8 : 1), smelter: { ...enemy.smelter, enraged } };
          if (enraged) {
            view.enraged();
            this.cameras.main.shake(360, 0.006);
          }
          break;
        }
        const full = enemyMaxHp(enemy.kind);
        const below = enemy.kind === 'brain' ? BRAIN.enragedBelow : enemy.kind === 'codeRed' ? CODE_RED.enragedBelow : CREEPER.enragedBelow;
        const raging = enemy.hp > full * below;
        this.enemy = { ...enemy, hp: raging ? full * 0.4 : full };
        if (raging && view instanceof CodeRedView) {
          view.enraged();
          this.cameras.main.shake(360, 0.006);
        }
        break;
      }
      case 'brood':
        // Suelta un gusano (MR-07): se le desprende uno; en la partida, el de verdad sale por el agujero de otro carril.
        if (view instanceof MorrisView) view.brooded(Math.floor(Math.random() * 5));
        break;
      case 'retreat':
        // La retirada (T-051), con las reglas de `combat.ts`. Si ya se retiro, vuelve a su sitio para repetirla.
        if (view instanceof MorrisView && !isRetreating(enemy)) {
          const ready: Enemy = enemy.retreat ? { ...enemy, lane: STAGE.lane, x: STAGE.x, haste: 1, retreat: null } : enemy;
          this.stride = 0;
          this.walking = false;
          this.enemy = advanceRetreat(ready, 0).enemy;
          view.retreat();
        }
        break;
      case 'leap':
        // Salta al carril de al lado sin cambiar de columna (en la partida, una columna mas cerca de la salida, MI-07).
        if (view instanceof MichelangeloView && enemy.statue && !enemy.statue.awake) {
          const to = enemy.lane === STAGE.lane ? STAGE.lane - 1 : STAGE.lane;
          this.enemy = { ...enemy, lane: to };
          view.leap({ lane: enemy.lane, col: Math.floor(enemy.x) });
          this.time.delayedCall(STATUE_LOOK.leap.ms, () => this.cameras.main.shake(260, 0.006));
        }
        // Melissa (ML-03) vuela a otro carril cualquiera, sin cambiar de columna.
        if (view instanceof MelissaView && enemy.statue && !enemy.statue.awake) {
          const others = [0, 1, 2, 3, 4].filter((lane) => lane !== enemy.lane);
          this.enemy = { ...enemy, lane: others[Math.floor(Math.random() * others.length)] };
          view.leap({ lane: enemy.lane, col: Math.floor(enemy.x) });
          this.time.delayedCall(MELISSA_LOOK.leap.ms, () => this.cameras.main.shake(260, 0.004));
        }
        break;
      case 'refill':
      case 'topple':
        if ((view instanceof MichelangeloView || view instanceof MelissaView) && enemy.statue && !enemy.statue.awake) view.refilled(action === 'topple');
        break;
      case 'horn':
        if (view instanceof MelissaView) view.horn(text().melissa.shouts.mail, MELISSA.send.hornMs);
        break;
      case 'hopFight':
        this.startHop(enemy, view);
        break;
      case 'wake':
        if (view instanceof MichelangeloView && enemy.statue) {
          const awake = !enemy.statue.awake;
          this.enemy = { ...enemy, statue: { ...enemy.statue, awake }, hp: awake ? enemyMaxHp('michelangelo') : statueSleepHp() };
          if (awake) {
            view.woke();
            this.cameras.main.shake(420, 0.007);
          } else {
            this.walking = false;
            view.sleep();
          }
        }
        if (view instanceof MelissaView && enemy.statue && !enemy.statue.flight) {
          const awake = !enemy.statue.awake;
          this.enemy = { ...enemy, statue: { ...enemy.statue, awake }, hp: awake ? enemyMaxHp('melissa') : statueSleepHp('melissa') };
          if (awake) view.woke();
          else view.shieldUp();
        }
        break;
      case 'melt':
        // Chernobyl (CH-09): su fila se para y funde lo que tiene delante (aqui, el muro de su carril, si lo hay), con la casilla
        // al rojo; al acabar, la deja fundida (CH-07). Aqui no lleva su guardia: esa, en la partida.
        if (view instanceof ChernobylView && enemy.smelter && !enemy.smelter.melting) {
          const cell = { lane: enemy.lane, col: STAGE.wallCol };
          this.walking = false;
          this.hotCell = cell;
          this.enemy = { ...enemy, smelter: { ...enemy.smelter, melting: cell } };
          view.meltStarted();
          this.time.delayedCall(2800, () => {
            if (this.view !== view || !this.enemy?.smelter) return;
            this.enemy = { ...this.enemy, smelter: { ...this.enemy.smelter, melting: null } };
            this.hotCell = null;
            const wall = this.walls.get(cell.lane);
            if (wall) {
              wall.die();
              this.walls.delete(cell.lane);
            }
            if (!this.slag.some((c) => c.lane === cell.lane && c.col === cell.col)) this.slag = [...this.slag, cell];
            view.cellMolten(wall !== undefined);
          });
        }
        break;
      case 'serpent':
        // Chernobyl (CH-04) pasa en diagonal al carril de al lado: en la partida, al entrar en otra columna.
        if (view instanceof ChernobylView && !enemy.smelter?.melting) this.enemy = { ...enemy, lane: enemy.lane === STAGE.lane ? STAGE.lane + 1 : STAGE.lane };
        break;
      case 'spit':
        // Chernobyl (T-085, CH-11) escupe metal a dos o tres columnas por delante: aqui, a un muro si hay alguno a tiro.
        if (view instanceof ChernobylView && !this.spit) {
          const cell = this.spitCell(enemy.lane);
          if (cell) {
            this.spit = { cell, ms: CHERNOBYL.spit.warnMs };
            view.spitMetal(cell);
          }
        }
        break;
      case 'rush':
        // Al rojo vivo (T-085, CH-10): una vez en la partida; aqui se enciende y se apaga para repetirlo.
        if (view instanceof ChernobylView && enemy.smelter) {
          const rushing = !enemy.smelter.rushing;
          const hp = enemyMaxHp('chernobyl') * (rushing ? CHERNOBYL.rush.below * 0.8 : 1);
          this.enemy = { ...enemy, hp, smelter: { ...enemy.smelter, rushing, enraged: rushing || enemy.smelter.enraged } };
          if (rushing) {
            view.rushing();
            this.cameras.main.shake(280, 0.004);
          }
        }
        break;
      case 'forge':
        if (view instanceof ChernobylView) {
          view.forged();
          this.cameras.main.shake(200, 0.003);
        }
        break;
      case 'tide':
        // Code Red (CE-04): avisa un segundo antes y cambia la marea. Con ella baja duerme en su sitio.
        if (view instanceof CodeRedView && !this.turning) {
          this.turning = true;
          view.warned();
          this.shore?.warn();
          this.time.delayedCall(CODE_RED.warnMs, () => {
            this.turning = false;
            this.ebbed = !this.ebbed;
            if (this.view instanceof CodeRedView) this.view.turn(this.ebbed ? 'low' : 'high');
          });
        }
        break;
      case 'wave':
        if (view instanceof CodeRedView && !this.ebbed) {
          view.called();
          this.shore?.surge();
        }
        break;
      case 'overload':
        if (view instanceof MorrisView) {
          this.overload = !this.overload;
          view.overloaded(this.overload);
        }
        break;
      case 'talk':
        if (view instanceof MorrisView) {
          const lines = [text().morris.entrance, ...text().morris.brood, ...text().morris.chew, text().morris.overload, text().morris.escape];
          view.taunt(lines[Math.floor(Math.random() * lines.length)]);
        }
        if (view instanceof CreeperView) view.taunt(text().cover.creeperLines[Math.floor(Math.random() * text().cover.creeperLines.length)]);
        if (view instanceof BrainView) {
          const lines = [text().brain.entrance, ...text().brain.concealed, ...text().brain.bite, text().brain.escape];
          view.taunt(lines[Math.floor(Math.random() * lines.length)]);
        }
        if (view instanceof MichelangeloView) {
          const lines = [text().michelangelo.crush, text().michelangelo.wake, text().michelangelo.escape, text().michelangelo.cheer];
          view.taunt(lines[Math.floor(Math.random() * lines.length)]);
        }
        if (view instanceof ChernobylView) {
          const { entrance, melt, forge, escape, cheer, preparing, spit, rush } = text().chernobyl;
          const lines = [entrance, melt, forge, escape, cheer, preparing, spit, rush];
          view.taunt(lines[Math.floor(Math.random() * lines.length)]);
        }
        if (view instanceof CodeRedView) {
          const { entrance, highTide, sleep, rage, escape, cheer, preparing } = text().codeRed;
          const lines = [entrance, highTide, sleep, rage, escape, cheer, preparing];
          view.taunt(lines[Math.floor(Math.random() * lines.length)]);
        }
        if (view instanceof NimdaView) {
          const { entrance, slip, slam, afoot, escape, cheer, preparing } = text().nimda;
          const lines = [entrance, slip, slam, afoot, escape, cheer, preparing];
          view.taunt(lines[Math.floor(Math.random() * lines.length)]);
        }
        if (view instanceof BlasterView) {
          const { entrance, nap, miss, rage, escape, cheer, preparing } = text().blaster;
          const lines = [entrance, nap, miss, rage, escape, cheer, preparing];
          view.taunt(lines[Math.floor(Math.random() * lines.length)]);
        }
        if (view instanceof SasserView) {
          const { entrance, count, reboot, cancelled, escape, cheer, preparing } = text().sasser;
          const lines = [entrance, count, reboot, cancelled, escape, cheer, preparing];
          view.taunt(lines[Math.floor(Math.random() * lines.length)]);
        }
        if (view instanceof MelissaView) {
          const { land, toppled, wake, escape, cheer, shouts } = text().melissa;
          const lines = [land, toppled, wake, escape, cheer, shouts.mail];
          view.taunt(lines[Math.floor(Math.random() * lines.length)]);
        }
        break;
      case 'die':
        view.die();
        this.dropBoss();
        this.time.delayedCall(1800, () => this.spawnBoss(true));
        break;
      case 'escape':
        view.escape();
        this.dropBoss();
        this.time.delayedCall(1800, () => this.spawnBoss(true));
        break;
      case 'cheer':
        view.cheer();
        this.time.delayedCall(2600, () => {
          if (this.view !== view) return;
          view.die();
          this.dropBoss();
          this.spawnBoss(true);
        });
        break;
    }
  }

  update(_time: number, delta: number): void {
    this.ambience?.update(delta);
    this.stepVerses(delta);
    this.stepSpit(delta);
    this.slagField?.sync(this.slag, this.hotCell, true, this.spit?.cell ?? null);
    this.puddle?.sync(this.spit ? { cell: this.spit.cell, left: this.spit.ms / CHERNOBYL.spit.warnMs } : null);
    this.shore?.sync({ ...newTide(), stage: this.ebbed ? 'low' : 'high' }, true);
    const enemy = this.enemy;
    if (!enemy || !this.view) {
      this.nimda?.idle(delta);
      this.sasser?.idle();
      this.blaster?.idle(delta);
      return;
    }
    let next: Enemy = this.nimda?.step(enemy, delta) ?? this.sasser?.step(enemy, delta) ?? this.blaster?.step(enemy, delta) ?? enemy;
    // La estatua dormida (T-056) no anda, ni Code Red con la marea baja (T-089), ni Nimda en sus puertas (T-094), ni Sasser contando (T-101).
    const still = (enemy.statue !== null && !enemy.statue.awake) || (enemy.kind === 'codeRed' && this.ebbed) || isAtDoor(enemy) || !!this.sasser?.halted(enemy);
    // Al rojo vivo (T-085), Chernobyl anda mas deprisa.
    const pace = enemy.haste * (enemy.smelter?.rushing ? CHERNOBYL.rush.pace : 1);
    if (this.walking && !still && !enemy.jump && !isRetreating(enemy) && next.recital?.poemMs == null) this.stride += (ENEMIES[enemy.kind].speed * pace * delta) / 1000;
    // Mordisco: se echa atras mientras carga (`attackMs`) y se lanza al acabar.
    if (this.biteMs !== null) {
      this.biteMs -= delta;
      next = { ...next, attackMs: Math.max(1, this.biteMs) };
      if (this.biteMs <= 0) {
        this.biteMs = null;
        next = { ...next, attackMs: null };
        this.view.chomp();
      }
    }
    if (next.slow) next = { ...next, slow: next.slow.ms > delta ? { ...next.slow, ms: next.slow.ms - delta } : null };
    if (next.burn) next = { ...next, burn: next.burn.ms > delta ? { ...next.burn, ms: next.burn.ms - delta } : null };
    next = this.stepRecital(next, delta);
    next = this.stepJump(next, delta);
    next = this.stepRetreat(next, delta);
    next = this.stepHop(next, delta);
    let stride = this.stride;
    if (next.kind === 'brain') {
      const view = this.view;
      const step = hopInPlace(next, STAGE.x, delta, this.bouncing, () => view instanceof BrainView && view.hopped());
      next = step.enemy;
      stride = step.stride;
    }
    this.enemy = next;
    this.view.sync(next, stride);
  }

  /**
   * Donde escupe Chernobyl en la galeria (CH-11): en las columnas de los muros y la de delante, en su carril o en los de al lado,
   * sin fundir; mejor donde haya un muro. En la partida, en su camino (`spitTarget`).
   */
  private spitCell(lane: number): Cell | null {
    const cells = [STAGE.wallCol, STAGE.wallCol + 1]
      .flatMap((col) => [lane, lane - 1, lane + 1].filter((l) => l >= 0 && l < 5).map((l) => ({ lane: l, col })))
      .filter((cell) => !this.slag.some((c) => c.lane === cell.lane && c.col === cell.col));
    return cells.find((cell) => cell.col === STAGE.wallCol && this.walls.has(cell.lane)) ?? cells[0] ?? null;
  }

  /** El metal que escupio Chernobyl (CH-11): brilla `warnMs` y funde la casilla, con el muro que hubiera, como en `stepSmelter`. */
  private stepSpit(delta: number): void {
    const spit = this.spit;
    if (!spit) return;
    const ms = spit.ms - delta;
    if (ms > 0) {
      this.spit = { ...spit, ms };
      return;
    }
    this.spit = null;
    const { cell } = spit;
    const wall = cell.col === STAGE.wallCol ? this.walls.get(cell.lane) : undefined;
    if (wall) {
      wall.die();
      this.walls.delete(cell.lane);
    }
    if (!this.slag.some((c) => c.lane === cell.lane && c.col === cell.col)) this.slag = [...this.slag, cell];
    if (this.view instanceof ChernobylView) this.view.spitLanded(wall !== undefined);
    this.cameras.main.shake(160, 0.003);
  }

  /** Verso y poema de Elk Cloner, como en `recite` de `combat.ts`. */
  private stepRecital(enemy: Enemy, delta: number): Enemy {
    const recital = enemy.recital;
    const view = this.view;
    if (!recital || !(view instanceof ElkClonerView)) return enemy;
    if (recital.poemMs !== null) {
      const poemMs = recital.poemMs - delta;
      if (poemMs > 0) return { ...enemy, recital: { ...recital, poemMs } };
      view.recite();
      for (let lane = 0; lane < 5; lane++) this.launch({ id: this.nextVerseId++, lane, x: enemy.x, damage: 0, by: enemy.kind, poem: true });
      return { ...enemy, recital: { ms: Infinity, sung: 0, poemMs: null } };
    }
    if (!Number.isFinite(recital.ms)) return enemy;
    const ms = recital.ms - delta;
    if (ms > 0) return { ...enemy, recital: { ...recital, ms } };
    view.sang();
    this.launch({ id: this.nextVerseId++, lane: enemy.lane, x: enemy.x, damage: 0, by: enemy.kind, poem: false });
    return { ...enemy, recital: { ...recital, ms: Infinity } };
  }

  /** Salto de carril de Creeper, como en `stepJump` de `combat.ts`. */
  private stepJump(enemy: Enemy, delta: number): Enemy {
    const jump = enemy.jump;
    const view = this.view;
    if (!jump || !(view instanceof CreeperView)) return enemy;
    const ms = jump.ms - delta;
    if (ms > 0) return { ...enemy, jump: { ...jump, ms } };
    if (jump.stage === 'crouch') {
      view.takeoff();
      return { ...enemy, lane: jump.to, jump: { ...jump, stage: 'air', ms: CREEPER.airMs, stageMs: CREEPER.airMs } };
    }
    view.land();
    this.cameras.main.shake(200, 0.005);
    return { ...enemy, jump: null };
  }

  /** Retirada de Morris (T-051): la avanza `advanceRetreat` y la vista anima lo que pasa. */
  private stepRetreat(enemy: Enemy, delta: number): Enemy {
    const view = this.view;
    if (!isRetreating(enemy) || !(view instanceof MorrisView)) return enemy;
    const step = advanceRetreat(enemy, delta);
    for (const event of step.events) {
      if (event.type === 'burrowed') view.burrow();
      if (event.type === 'surfaced') {
        view.surface(event.healed / enemyMaxHp('morris'));
        this.cameras.main.shake(220, 0.004);
      }
    }
    return step.enemy;
  }

  /**
   * Melissa sin escudo (ML-10) avisa con su sombra en la casilla a la que va: una columna mas cerca (al llegar a la tercera vuelve a
   * la suya) y otro carril.
   */
  private startHop(enemy: Enemy, view: LabBossView): void {
    if (!(view instanceof MelissaView) || !enemy.statue?.awake || enemy.statue.flight) return;
    const from = { lane: enemy.lane, col: Math.floor(enemy.x) };
    const others = [0, 1, 2, 3, 4].filter((lane) => lane !== enemy.lane);
    const to = { lane: others[Math.floor(Math.random() * others.length)], col: from.col - 1 < STAGE.wallCol ? Math.floor(STAGE.x) : from.col - 1 };
    this.enemy = { ...enemy, statue: { ...enemy.statue, flight: { stage: 'warn', ms: MELISSA.fight.warnMs, from, to } } };
    this.mark?.sync(to);
    view.warned();
  }

  /** El salto de Melissa, como en `stepFlight` de `melissaFight.ts`: avisa, vuela y se posa. */
  private stepHop(enemy: Enemy, delta: number): Enemy {
    const flight = enemy.statue?.flight;
    const view = this.view;
    if (!flight || !enemy.statue || !(view instanceof MelissaView)) return enemy;
    this.mark?.sync(flight.to);
    const ms = flight.ms - delta;
    if (ms > 0) return { ...enemy, statue: { ...enemy.statue, flight: { ...flight, ms } } };
    if (flight.stage === 'warn' && flight.to) {
      view.flew();
      return { ...enemy, lane: flight.to.lane, x: flight.to.col + 0.5, statue: { ...enemy.statue, flight: { ...flight, stage: 'air', ms: MELISSA.fight.airMs } } };
    }
    view.flightLanded({ lane: enemy.lane, col: Math.floor(enemy.x) });
    this.cameras.main.shake(200, 0.004);
    this.mark?.sync(null);
    return { ...enemy, statue: { ...enemy.statue, flight: null } };
  }

  private launch(verse: Verse): void {
    if (!this.fx) return;
    this.verses.push({ verse, view: new VerseView(this, this.fx, verse, true) });
  }

  /** Los versos vuelan hacia la izquierda: destellan al pasar por una disparadora y se aplastan contra los muros. */
  private stepVerses(delta: number): void {
    for (const flying of [...this.verses]) {
      const from = flying.verse.x;
      const to = from - (VERSE.speed * delta) / 1000;
      const wallCenter = STAGE.wallCol + 0.5;
      const wall = this.walls.get(flying.verse.lane);
      if (wall && from >= wallCenter && to < wallCenter) {
        flying.view.blocked();
        wall.bitten();
        this.verses.splice(this.verses.indexOf(flying), 1);
        continue;
      }
      for (const col of STAGE.shooters) {
        const plant = this.shooters.get(flying.verse.lane * 10 + col);
        if (plant && from >= col + 0.5 && to < col + 0.5) {
          flying.view.crossed();
          plant.bitten(1);
        }
      }
      if (to < 0) {
        flying.view.vanish();
        this.verses.splice(this.verses.indexOf(flying), 1);
        continue;
      }
      flying.verse = { ...flying.verse, x: to };
      flying.view.sync(flying.verse);
    }
  }

  private spawnBoss(emerge: boolean, delayMs = 0): void {
    if (!this.fx) return;
    this.enemy = this.labBoss(STAGE.x);
    this.stride = 0;
    this.overload = false;
    this.sasser?.reset(true);
    this.view = bossView(this, this.fx, this.enemy, this.hub, this.design, emerge, delayMs, this.morrisDesign);
    // La estatua (T-056) no sale por el agujero: cae del cielo en su casilla, como en la ronda 1; Melissa (T-065) llega volando.
    this.mark?.sync(null);
    if (this.view instanceof CodeRedView) this.view.setTide(this.ebbed);
    if (emerge && (this.view instanceof MichelangeloView || this.view instanceof MelissaView)) this.view.appear();
  }

  /** El jefe de la galeria en `x`: Brain, descubierto y quieto hasta que se le pida saltar. */
  private labBoss(x: number): Enemy {
    if (this.nimda) return this.nimda.enter();
    if (this.blaster) return this.blaster.enter();
    const boss = makeBoss(this.kind, STAGE.lane, x);
    if (boss.kind !== 'brain' || !boss.hop) return boss;
    return { ...boss, revealMs: Infinity, hop: { ...boss.hop, ms: this.bouncing ? boss.hop.ms : Infinity } };
  }

  private dropBoss(): void {
    this.enemy = null;
    this.view = null;
    this.biteMs = null;
    this.nimda?.leave();
    this.sasser?.reset(false);
    this.blaster?.leave();
  }

  /**
   * Se prepara a la derecha (como en las rondas de antes de su combate): lo que lleva va de 0 a 1, manda un chispazo o una
   * nota a cada agujero, grita al mandar a su escolta y salta a su carril.
   */
  private prepareBoss(): void {
    if (this.omen || !this.fx) return;
    if (this.view) {
      this.view.die();
      this.dropBoss();
    }
    const peeks = this.nimda ?? this.blaster;
    if (peeks) {
      peeks.omen(() => this.spawnBoss(true));
      return;
    }
    const omen =
      this.kind === 'brain'
        ? new BrainOmen(this, this.fx, 0, true, this.design)
        : this.kind === 'morris'
          ? new MorrisOmen(this, this.fx, 0, true, this.morrisDesign)
          : createBossOmen(this.kind, this, this.fx, 0, true);
    this.omen = omen;
    const progress = { v: 0 };
    this.tweens.add({ targets: progress, v: 1, duration: 7000, onUpdate: () => omen.setProgress(progress.v) });
    for (let i = 0; i < 4; i++) this.time.delayedCall(1500 + i * 1100, () => omen.zap(i % 5));
    const shout = bossShouts(this.kind).escort ?? '';
    this.time.delayedCall(6200, () => omen.command(shout));
    this.time.delayedCall(9000, () => {
      omen.leapTo({ x: SCENERY.holeX, y: STAGE.lane + WORM_LOOK.footY });
      this.omen = null;
      if (!this.fx) return;
      // Brain no anda: sale del suelo en su sitio al caer el salto.
      if (this.kind === 'brain') {
        this.time.delayedCall(OMEN_LEAP_MS, () => this.spawnBoss(true));
        return;
      }
      this.enemy = this.labBoss(SCENERY.holeX);
      this.stride = 0;
      this.sasser?.reset(true);
      this.view = bossView(this, this.fx, this.enemy, this.hub, this.design, true, OMEN_LEAP_MS, this.morrisDesign);
      // Sale andando hasta su sitio.
      const walk = { x: SCENERY.holeX };
      this.tweens.add({
        targets: walk,
        x: STAGE.x,
        delay: OMEN_LEAP_MS + 400,
        duration: 2400,
        onUpdate: () => {
          if (this.enemy) this.enemy = { ...this.enemy, x: walk.x };
        },
      });
    });
  }

  /** Todas sus acciones, una tras otra. */
  private runDemo(): void {
    this.demo?.remove();
    const steps = DEMO[this.kind];
    let i = 0;
    const next = () => {
      if (i >= steps.length) return;
      const [action, waitMs] = steps[i++];
      this.act(action);
      this.demo = this.time.delayedCall(waitMs, next);
    };
    next();
  }
}
