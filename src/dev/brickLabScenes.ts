/**
 * Escenas del Brick (T-079, BK-02) en la galeria `/proposals/bichos.html`: solo con `npm run dev`. "Brick" pone las tres
 * propuestas lado a lado (nuevo, abollado, molido y con su columna a cubierto detras), andando sin moverse de su sitio; las
 * semillas de "Golpe al escudo" rebotan de verdad (`BulletView`). "Brick en el tablero" las suelta con las reglas de verdad
 * (`stepCombat`): las disparadoras le disparan, las semillas rebotan, las tropas se ponen a cubierto y el escudo se abolla.
 * No las ve el jugador: sus textos van en espanol sin `src/i18n/`.
 */
import * as Phaser from 'phaser';
import { BOARD, ENEMIES, SHOOTER } from '../game/config/balance';
import { spawnEnemy, stepCombat, enemyMaxHp, type Bullet, type Enemy, type EnemyKind } from '../game/core/combat';
import { coveredIds, coverGap } from '../game/core/cover';
import { createMatch, type MatchState, type Sown } from '../game/core/match';
import { createShooter } from '../game/core/plants';
import { applyPostFx, fitCamera } from '../game/scenes/sceneKit';
import { createAmbience, type Ambience } from '../game/view/ambience';
import { BRICK_DESIGNS, type BrickDesign } from '../game/view/brickArt';
import { registerBrickTextures } from '../game/view/brickTextures';
import { BrickView } from '../game/view/brickView';
import { createEnemyView } from '../game/view/bossView';
import { BulletView } from '../game/view/bulletView';
import { Effects } from '../game/view/effects';
import type { EnemyView } from '../game/view/enemyView';
import { DEPTH, perspective } from '../game/view/layout';
import { PlantView } from '../game/view/plantView';
import { QUALITY_PROFILES, type QualityLevel, type QualityProfile } from '../game/view/quality';
import { registerTextures } from '../game/view/textures';

export const BRICK_LAB_SCENES = { brick: 'buglab-brick', brickBoard: 'buglab-brick-board' } as const;

/** Lo que se les puede pedir en "Brick" a todos a la vez. */
export type BrickAction = 'walk' | 'attack' | 'block' | 'blast' | 'freeze' | 'burn' | 'die';

export const BRICK_ACTIONS: ReadonlyArray<readonly [BrickAction, string]> = [
  ['walk', 'Andar'],
  ['attack', 'Morder'],
  ['block', 'Golpe al escudo'],
  ['blast', 'Explosión'],
  ['freeze', 'Hielo'],
  ['burn', 'Fuego'],
  ['die', 'Caer'],
];

const LABEL_STYLE = { fontFamily: 'ui-rounded, "Nunito", system-ui, sans-serif', fontStyle: '900', color: '#ffffff', stroke: '#1d2b1f', strokeThickness: 7 };

interface BrickLabData {
  quality: QualityLevel;
}

function prepare(scene: Phaser.Scene, quality: QualityProfile): { ambience: Ambience; fx: Effects } {
  registerTextures(scene, quality.renderScale);
  registerBrickTextures(
    scene,
    BRICK_DESIGNS.map((d) => d.id),
  );
  const fit = () => fitCamera(scene, quality.renderScale);
  fit();
  scene.scale.on(Phaser.Scale.Events.RESIZE, fit);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.scale.off(Phaser.Scale.Events.RESIZE, fit));
  const ambience = createAmbience(scene, quality);
  applyPostFx(scene, quality);
  return { ambience, fx: new Effects(scene, quality) };
}

function label(scene: Phaser.Scene, quality: QualityProfile, x: number, y: number, value: string, size: number, origin: [number, number], wrap?: number) {
  return scene.add
    .text(x, y, value, { ...LABEL_STYLE, fontSize: `${size}px`, resolution: quality.renderScale, align: 'center', ...(wrap ? { wordWrap: { width: wrap } } : {}) })
    .setOrigin(...origin)
    .setDepth(DEPTH.floatText);
}

/** Un enemigo del estado de combate, sin partida alrededor: solo para pintarlo. Las que vuelven, con el Hierro del brote 7. */
function makeEnemy(kind: EnemyKind, lane: number, x: number, level: number, hp = 1): Enemy {
  const state = spawnEnemy(createMatch(), kind, lane, x, undefined, 1, level);
  const enemy = state.enemies[state.enemies.length - 1];
  return { ...enemy, hp: enemyMaxHp(kind, level) * hp, variant: kind === 'brick' ? null : 'chernobyl' };
}

// ---------------------------------------------------------------------------
// Brick: las tres propuestas lado a lado

/**
 * Un carril por propuesta, con uno libre entre medias (el Brick es mas alto que un carril), y una columna por estado: nuevo,
 * abollado, molido y con su columna detras.
 */
const LOOKS = {
  lanes: [0, 2, 4],
  states: [
    { title: 'Nuevo · 4', x: 1.3, level: 4, hp: 1, column: false },
    { title: 'Abollado · 6', x: 3.3, level: 6, hp: 0.55, column: false },
    { title: 'Molido · 8', x: 5.3, level: 8, hp: 0.2, column: false },
    { title: 'Con columna · 5', x: 7.2, level: 5, hp: 1, column: true },
  ],
  /** Tropas a cubierto detras del de "Con columna": un Copycat y un escupidor, agachados. */
  followers: ['copycat', 'copycatSpitter'] as const,
} as const;

type LookState = (typeof LOOKS.states)[number];

interface Walker {
  enemy: Enemy;
  view: EnemyView;
  anchor: number;
  design: BrickDesign;
  state: LookState;
  attackMs: number | null;
  respawnMs: number | null;
  followers: { enemy: Enemy; view: EnemyView }[];
}

/** Una semilla de "Golpe al escudo": vuela hasta el escudo de su Brick y rebota. */
interface Shot {
  bullet: Bullet;
  view: BulletView;
  walker: Walker;
}

export class BrickLooksScene extends Phaser.Scene {
  private quality: QualityProfile = QUALITY_PROFILES.high;
  private ambience?: Ambience;
  private fx?: Effects;
  private walkers: Walker[] = [];
  private shots: Shot[] = [];
  private walking = true;
  private stride = 0;
  private nextBullet = 1;

  constructor() {
    super(BRICK_LAB_SCENES.brick);
  }

  init(data: Partial<BrickLabData>): void {
    this.quality = QUALITY_PROFILES[data.quality ?? 'high'];
    this.walkers = [];
    this.shots = [];
    this.walking = true;
    this.stride = 0;
  }

  create(): void {
    const { ambience, fx } = prepare(this, this.quality);
    this.ambience = ambience;
    this.fx = fx;
    LOOKS.states.forEach((state) => {
      const top = perspective.toScreen({ x: state.x, y: -0.95 });
      label(this, this.quality, top.x, top.y, state.title, 24, [0.5, 1]);
    });
    BRICK_DESIGNS.forEach((design, row) => {
      const lane = LOOKS.lanes[row];
      const at = perspective.toScreen({ x: -0.12, y: lane + 0.55 });
      label(this, this.quality, at.x, at.y, `${design.letter} · ${design.name}`, 24, [1, 0.5], 230);
      LOOKS.states.forEach((state, column) => this.walkers.push(this.spawn(lane, state, design.id, column * 200 + row * 120)));
    });
    const bottom = perspective.toScreen({ x: BOARD.columns / 2, y: BOARD.lanes + 0.3 });
    label(this, this.quality, bottom.x, bottom.y, 'Las semillas de «Golpe al escudo» rebotan con su chispa y su «½»; el escudo se abolla con la vida', 20, [0.5, 0.5], 1300);
  }

  private spawn(lane: number, state: LookState, design: BrickDesign, delayMs: number): Walker {
    const x = state.x;
    const enemy = makeEnemy('brick', lane, x, state.level, state.hp);
    const view = new BrickView(this, this.fx as Effects, enemy, true, delayMs, design);
    const followers = state.column
      ? LOOKS.followers.map((kind, i) => {
          const behind = x + coverGap(enemy, makeEnemy(kind, lane, x, 6)) * (i + 1);
          const follower = makeEnemy(kind, lane, behind, 6);
          const followerView = createEnemyView(this, this.fx as Effects, follower, true, delayMs + 200 * (i + 1));
          followerView.cover?.(true);
          return { enemy: follower, view: followerView };
        })
      : [];
    return { enemy, view, anchor: x, design, state, attackMs: null, respawnMs: null, followers };
  }

  update(_time: number, delta: number): void {
    this.ambience?.update(delta);
    if (this.walking) this.stride += (ENEMIES.brick.speed * delta) / 1000;
    for (const walker of this.walkers) {
      if (walker.respawnMs !== null) {
        walker.respawnMs -= delta;
        if (walker.respawnMs <= 0) Object.assign(walker, this.spawn(walker.enemy.lane, walker.state, walker.design, 0));
        continue;
      }
      walker.enemy = this.tick(walker, delta);
      walker.view.sync(walker.enemy, this.stride);
      for (const f of walker.followers) f.view.sync({ ...f.enemy, attackMs: walker.enemy.attackMs }, this.stride);
    }
    this.flyShots(delta);
  }

  /** Lo que pasa en un fotograma: muerde y se le pasan el hielo y el fuego. */
  private tick(walker: Walker, delta: number): Enemy {
    let enemy = walker.enemy;
    if (enemy.slow) enemy = { ...enemy, slow: enemy.slow.ms > delta ? { ...enemy.slow, ms: enemy.slow.ms - delta } : null };
    if (enemy.burn) enemy = { ...enemy, burn: enemy.burn.ms > delta ? { ...enemy.burn, ms: enemy.burn.ms - delta } : null };
    if (walker.attackMs !== null) {
      walker.attackMs -= delta;
      if (walker.attackMs <= 0) {
        walker.attackMs = null;
        walker.view.chomp();
      }
    }
    return { ...enemy, attackMs: walker.attackMs };
  }

  /** Las semillas de "Golpe al escudo": vuelan hasta el escudo y rebotan; el Brick se echa atras con su chispa. */
  private flyShots(delta: number): void {
    this.shots = this.shots.filter((shot) => {
      const x = shot.bullet.x + (SHOOTER.bulletSpeed * delta) / 1000;
      shot.bullet = { ...shot.bullet, x };
      if (x < shot.walker.anchor - ENEMIES.brick.halfLength) {
        shot.view.sync(shot.bullet);
        return true;
      }
      shot.view.impact(true);
      if (shot.walker.respawnMs === null) shot.walker.view.hit(true);
      return false;
    });
  }

  act(action: BrickAction): void {
    if (action === 'walk') {
      this.walking = !this.walking;
      return;
    }
    for (const walker of this.walkers) {
      if (walker.respawnMs !== null) continue;
      const { enemy, view } = walker;
      switch (action) {
        case 'attack':
          walker.attackMs = ENEMIES.brick.firstBiteMs;
          break;
        case 'block': {
          const bullet: Bullet = { id: this.nextBullet++, lane: enemy.lane, x: walker.anchor - 1.6, damage: 20, effect: null };
          this.shots.push({ bullet, view: new BulletView(this, this.fx as Effects, bullet, false), walker });
          break;
        }
        case 'blast':
          view.blasted();
          break;
        case 'freeze':
          walker.enemy = { ...enemy, slow: { amount: 0.5, ms: 4000 } };
          view.frosted();
          break;
        case 'burn':
          walker.enemy = { ...enemy, burn: { dps: 8, ms: 3000 } };
          break;
        case 'die':
          view.die();
          for (const f of walker.followers) f.view.die();
          walker.followers = [];
          walker.respawnMs = 1800;
          break;
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Brick en el tablero, con las reglas de verdad

/**
 * Un carril por propuesta, con uno libre entre medias: un Brick de nivel 6 que viene con un Copycat y un Copycat escupidor
 * detras, hacia dos disparadoras de tres canones que le disparan de verdad (en el carril de `fireLane`, la de delante es de
 * fuego, para ver la quemadura sobre el escudo). Las semillas rebotan, los de detras se ponen a cubierto y el escudo se
 * abolla. Se repite cada `loopMs`.
 */
const BOARD_STAGE = {
  lanes: [0, 2, 4],
  fireLane: 4,
  shooterCols: [0, 1],
  brickX: 6.2,
  followers: [
    { kind: 'copycat', x: 7.6 },
    { kind: 'copycatSpitter', x: 9 },
  ],
  level: 6,
  loopMs: 45_000,
} as const;

export class BrickBoardScene extends Phaser.Scene {
  private level: QualityLevel = 'high';
  private quality: QualityProfile = QUALITY_PROFILES.high;
  private ambience?: Ambience;
  private fx?: Effects;
  private state: MatchState = createMatch();
  private views = new Map<number, EnemyView>();
  private bullets = new Map<number, BulletView>();
  private plants = new Map<string, PlantView>();
  private clock = 0;

  constructor() {
    super(BRICK_LAB_SCENES.brickBoard);
  }

  init(data: Partial<BrickLabData>): void {
    this.level = data.quality ?? 'high';
    this.quality = QUALITY_PROFILES[this.level];
    this.views = new Map();
    this.bullets = new Map();
    this.plants = new Map();
    this.clock = 0;
  }

  create(): void {
    const { ambience, fx } = prepare(this, this.quality);
    this.ambience = ambience;
    this.fx = fx;
    const plants: Array<Array<Sown | null>> = Array.from({ length: BOARD.lanes }, () => Array.from({ length: BOARD.columns }, () => null));
    for (const lane of BOARD_STAGE.lanes) {
      for (const col of BOARD_STAGE.shooterCols) {
        const shooter = { ...createShooter(), cannons: 3 as const, level: 5, element: col === 1 && lane === BOARD_STAGE.fireLane ? ('fire' as const) : null };
        plants[lane][col] = { kind: 'shooter', shooter, hp: 4000, reloadMs: 400 * col, spent: 0 };
      }
    }
    let state: MatchState = { ...createMatch(), plants };
    for (const lane of BOARD_STAGE.lanes) {
      state = spawnEnemy(state, 'brick', lane, BOARD_STAGE.brickX, undefined, 1, BOARD_STAGE.level);
      for (const f of BOARD_STAGE.followers) state = spawnEnemy(state, f.kind, lane, f.x, undefined, 1, 5);
    }
    this.state = { ...state, enemies: state.enemies.map((e) => (e.kind === 'brick' ? e : { ...e, variant: 'chernobyl' })) };
    plants.forEach((row, lane) =>
      row.forEach((sown, col) => {
        if (sown?.kind === 'shooter') this.plants.set(`${lane}:${col}`, new PlantView(this, fx, { lane, col }, sown.shooter, 1, true));
      }),
    );
    for (const enemy of this.state.enemies) {
      const design = BRICK_DESIGNS[BOARD_STAGE.lanes.indexOf(enemy.lane as 0 | 2 | 4)].id;
      const view = enemy.kind === 'brick' ? new BrickView(this, fx, enemy, true, enemy.lane * 100, design) : createEnemyView(this, fx, enemy, true, 300);
      this.views.set(enemy.id, view);
    }
    BOARD_STAGE.lanes.forEach((lane, row) => {
      const at = perspective.toScreen({ x: -0.12, y: lane + 0.55 });
      label(this, this.quality, at.x, at.y, `Brick ${BRICK_DESIGNS[row].letter}${lane === BOARD_STAGE.fireLane ? ' · fuego' : ''}`, 22, [1, 0.5]);
    });
    const top = perspective.toScreen({ x: BOARD.columns / 2, y: -0.42 });
    label(this, this.quality, top.x, top.y - 34, 'Con las reglas de verdad: las semillas rebotan en el escudo, los de detrás van a cubierto y el escudo se abolla', 20, [0.5, 1], 1300);
  }

  update(_time: number, delta: number): void {
    this.ambience?.update(delta);
    this.clock += delta;
    if (this.clock > BOARD_STAGE.loopMs) {
      this.scene.restart({ quality: this.level });
      return;
    }
    const fx = this.fx as Effects;
    const step = stepCombat(this.state, Math.min(delta, 100));
    this.state = step.state;
    for (const event of step.events) {
      if (event.type === 'shot') {
        const plant = this.plants.get(`${event.cell.lane}:${event.cell.col}`);
        plant?.recoil(event.cannon);
        this.bullets.set(event.bullet.id, new BulletView(this, fx, event.bullet, true, plant?.muzzleOffset(event.cannon)));
      } else if (event.type === 'hit') {
        this.bullets.get(event.bulletId)?.impact(event.shielded);
        this.bullets.delete(event.bulletId);
        this.views.get(event.enemyId)?.hit(event.shielded);
      } else if (event.type === 'bulletGone') {
        this.bullets.get(event.bulletId)?.vanish();
        this.bullets.delete(event.bulletId);
      } else if (event.type === 'bite') {
        this.views.get(event.enemyId)?.chomp();
        this.plants.get(`${event.cell.lane}:${event.cell.col}`)?.bitten(1);
      } else if (event.type === 'enemyKilled') {
        this.views.get(event.enemyId)?.die();
        this.views.delete(event.enemyId);
      } else if (event.type === 'cloned') {
        this.views.set(event.clone.id, createEnemyView(this, fx, event.clone, false));
      } else if (event.type === 'enemyEscaped') {
        this.views.get(event.enemyId)?.escape();
        this.views.delete(event.enemyId);
      }
    }
    const covered = coveredIds(this.state.enemies);
    for (const enemy of this.state.enemies) {
      const view = this.views.get(enemy.id);
      view?.sync(enemy);
      view?.cover?.(covered.has(enemy.id));
    }
    for (const bullet of this.state.bullets) this.bullets.get(bullet.id)?.sync(bullet);
  }
}
