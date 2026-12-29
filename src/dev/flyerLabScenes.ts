/**
 * Escenas de Dropper (T-117, DR-03) en la galeria `/proposals/bichos.html`: solo con `npm run dev`. "Dropper" pone las tres
 * propuestas lado a lado, con tres, dos y una carga y con su aura de nivel, volando sin moverse de su sitio. "Dropper en el tablero"
 * las suelta con las reglas de verdad (`stepCombat`) sobre tres disparadoras, que no le apuntan, y sobre un carril con una sola.
 * No las ve el jugador: sus textos van en espanol sin `src/i18n/`.
 */
import * as Phaser from 'phaser';
import { BOARD, ENEMIES } from '../game/config/balance';
import { spawnEnemy, stepCombat, type Enemy } from '../game/core/combat';
import { createMatch, type MatchState, type Sown } from '../game/core/match';
import { createShooter } from '../game/core/plants';
import { applyPostFx, fitCamera } from '../game/scenes/sceneKit';
import { createAmbience, type Ambience } from '../game/view/ambience';
import { Effects } from '../game/view/effects';
import { FLYER_DESIGNS } from '../game/view/flyers/catalog';
import type { FlyerDesign } from '../game/view/flyers/design';
import { FlyerView } from '../game/view/flyers/flyerView';
import { PayloadView } from '../game/view/flyers/payloadView';
import { registerFlyerTextures } from '../game/view/flyers/textures';
import { DEPTH, perspective } from '../game/view/layout';
import { PlantView } from '../game/view/plantView';
import { QUALITY_PROFILES, type QualityLevel, type QualityProfile } from '../game/view/quality';
import { registerTextures } from '../game/view/textures';

export const FLYER_LAB_SCENES = { flyers: 'buglab-flyers', flyerBoard: 'buglab-flyer-board' } as const;

/** Lo que se les puede pedir en "Dropper" a todas a la vez. */
export type FlyerAction = 'drop' | 'hit' | 'die' | 'leave' | 'enter';

export const FLYER_ACTIONS: ReadonlyArray<readonly [FlyerAction, string]> = [
  ['drop', 'Soltar'],
  ['hit', 'Golpe'],
  ['die', 'Derribada'],
  ['leave', 'Irse'],
  ['enter', 'Entrar'],
];

const LABEL_STYLE = { fontFamily: 'ui-rounded, "Nunito", system-ui, sans-serif', fontStyle: '900', color: '#ffffff', stroke: '#1d2b1f', strokeThickness: 7 };

interface FlyerLabData {
  quality: QualityLevel;
}

function prepare(scene: Phaser.Scene, quality: QualityProfile): { ambience: Ambience; fx: Effects } {
  registerTextures(scene, quality.renderScale);
  registerFlyerTextures(scene, FLYER_DESIGNS);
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

const shooterRow = (cols: readonly number[]): Array<Sown | null> =>
  Array.from({ length: BOARD.columns }, (_, col) => (cols.includes(col) ? { kind: 'shooter', shooter: { ...createShooter(), level: 5 }, hp: 4000, reloadMs: 0, spent: 0 } : null));

// ---------------------------------------------------------------------------
// Dropper: las tres propuestas lado a lado

const LOOKS = {
  lanes: [0, 2, 4],
  states: [
    { title: 'Con tres · 1', x: 1.6, level: 1, load: 3 },
    { title: 'Con dos · 5', x: 3.7, level: 5, load: 2 },
    { title: 'Con una · 10', x: 5.8, level: 10, load: 1 },
    { title: 'Con tres · 15', x: 7.9, level: 15, load: 3 },
  ],
  /** Lo que tardan en volver las que cayeron o se fueron. */
  respawnMs: 2200,
} as const;

type LookState = (typeof LOOKS.states)[number];

interface Hover {
  enemy: Enemy;
  view: FlyerView;
  readonly design: FlyerDesign;
  readonly state: LookState;
  respawnMs: number | null;
}

/** Una carga soltada a mano: cae en el sitio de quien la solto. */
interface Fall {
  readonly view: PayloadView;
  readonly payload: { id: number; cell: { lane: number; col: number }; ms: number; damage: number };
}

export class FlyerLooksScene extends Phaser.Scene {
  private quality: QualityProfile = QUALITY_PROFILES.high;
  private ambience?: Ambience;
  private fx?: Effects;
  private hovers: Hover[] = [];
  private falls: Fall[] = [];

  constructor() {
    super(FLYER_LAB_SCENES.flyers);
  }

  init(data: Partial<FlyerLabData>): void {
    this.quality = QUALITY_PROFILES[data.quality ?? 'high'];
    this.hovers = [];
    this.falls = [];
  }

  create(): void {
    const { ambience, fx } = prepare(this, this.quality);
    this.ambience = ambience;
    this.fx = fx;
    const bottom = perspective.toScreen({ x: BOARD.columns / 2, y: BOARD.lanes + 0.3 });
    label(this, this.quality, bottom.x, bottom.y, LOOKS.states.map((state) => state.title).join('      ·      '), 20, [0.5, 0.5], 1300);
    FLYER_DESIGNS.forEach((design, row) => {
      const lane = LOOKS.lanes[row];
      const at = perspective.toScreen({ x: -0.12, y: lane - 0.3 });
      label(this, this.quality, at.x, at.y, `${design.letter} · ${design.name}`, 24, [1, 0.5], 230);
      LOOKS.states.forEach((state, column) => {
        const enemy = this.hovering(lane, state);
        this.hovers.push({ enemy, view: this.show(enemy, design, column * 160 + row * 120), design, state, respawnMs: null });
      });
    });
  }

  private hovering(lane: number, state: LookState): Enemy {
    const { enemies } = spawnEnemy(createMatch(), 'dropper', lane, state.x, undefined, 1, state.level);
    return { ...enemies[enemies.length - 1], load: state.load };
  }

  private show(enemy: Enemy, design: FlyerDesign, delayMs: number): FlyerView {
    return new FlyerView(this, this.fx as Effects, enemy, true, delayMs, design);
  }

  update(_time: number, delta: number): void {
    this.ambience?.update(delta);
    for (const hover of this.hovers) {
      if (hover.respawnMs === null) {
        hover.view.sync(hover.enemy);
        continue;
      }
      hover.respawnMs -= delta;
      if (hover.respawnMs <= 0) this.respawn(hover);
    }
    this.falls = this.falls.filter(({ view, payload }) => {
      payload.ms -= delta;
      if (payload.ms > 0) view.sync(payload);
      else view.land(false);
      return payload.ms > 0;
    });
  }

  private respawn(hover: Hover): void {
    hover.enemy = this.hovering(hover.enemy.lane, hover.state);
    hover.view = this.show(hover.enemy, hover.design, 0);
    hover.respawnMs = null;
  }

  act(action: FlyerAction): void {
    for (const hover of this.hovers) {
      if (hover.respawnMs !== null) continue;
      const { enemy, view, design } = hover;
      if (action === 'hit') view.hit();
      if (action === 'drop') this.drop(hover);
      if (action === 'die' || action === 'leave') {
        if (action === 'die') view.die();
        else view.escape();
        hover.respawnMs = LOOKS.respawnMs;
      }
      if (action === 'enter') {
        view.destroy();
        hover.view = this.show(enemy, design, 0);
      }
    }
  }

  /** Suelta una carga; sin ninguna, recarga las suyas. */
  private drop(hover: Hover): void {
    const load = hover.enemy.load ?? 0;
    if (load === 0) {
      hover.enemy = { ...hover.enemy, load: hover.state.load };
      return;
    }
    const payload = { id: 0, cell: { lane: hover.enemy.lane, col: Math.floor(hover.enemy.x) }, ms: ENEMIES.dropper.fallMs as number, damage: 1 };
    this.falls.push({ payload, view: new PayloadView(this, this.fx as Effects, payload, ENEMIES.dropper.fallMs, hover.design, hover.view.muzzle()) });
    hover.view.spat();
    hover.enemy = { ...hover.enemy, load: load - 1 };
  }
}

// ---------------------------------------------------------------------------
// Dropper en el tablero, con las reglas de verdad

/** Un carril por propuesta con tres disparadoras y, en medio, uno con una sola y otro sin nada que dispare. Se repite cada `loopMs`. */
const BOARD_STAGE = {
  lanes: [
    { lane: 0, design: 0, shooters: [1, 3, 5] },
    { lane: 1, design: 2, shooters: [2] },
    { lane: 2, design: 1, shooters: [1, 3, 5] },
    { lane: 3, design: 2, shooters: [] },
    { lane: 4, design: 2, shooters: [1, 3, 5] },
  ],
  startX: 8.6,
  level: 5,
  loopMs: 19_000,
} as const;

export class FlyerBoardScene extends Phaser.Scene {
  private level: QualityLevel = 'high';
  private quality: QualityProfile = QUALITY_PROFILES.high;
  private ambience?: Ambience;
  private fx?: Effects;
  private state: MatchState = createMatch();
  private views = new Map<number, FlyerView>();
  private falling = new Map<number, PayloadView>();
  private plants = new Map<string, PlantView>();
  private clock = 0;

  constructor() {
    super(FLYER_LAB_SCENES.flyerBoard);
  }

  init(data: Partial<FlyerLabData>): void {
    this.level = data.quality ?? 'high';
    this.quality = QUALITY_PROFILES[this.level];
    this.views = new Map();
    this.falling = new Map();
    this.plants = new Map();
    this.clock = 0;
  }

  create(): void {
    const { ambience, fx } = prepare(this, this.quality);
    this.ambience = ambience;
    this.fx = fx;
    const plants = BOARD_STAGE.lanes.map(({ shooters }) => shooterRow(shooters));
    this.state = { ...createMatch(), plants };
    plants.forEach((row, lane) =>
      row.forEach((sown, col) => {
        if (sown?.kind === 'shooter') this.plants.set(`${lane}:${col}`, new PlantView(this, fx, { lane, col }, sown.shooter, 1, true));
      }),
    );
    for (const { lane, design } of BOARD_STAGE.lanes) {
      this.state = spawnEnemy(this.state, 'dropper', lane, BOARD_STAGE.startX + lane * 0.25, undefined, 1, BOARD_STAGE.level);
      const enemy = this.state.enemies[this.state.enemies.length - 1];
      this.views.set(enemy.id, new FlyerView(this, fx, enemy, true, lane * 120, FLYER_DESIGNS[design]));
    }
  }

  update(_time: number, delta: number): void {
    this.ambience?.update(delta);
    this.clock += delta;
    if (this.clock > BOARD_STAGE.loopMs) {
      this.scene.restart({ quality: this.level });
      return;
    }
    const { state, events } = stepCombat(this.state, Math.min(delta, 100));
    this.state = state;
    for (const event of events) {
      if (event.type === 'payloadDropped') {
        const view = this.views.get(event.enemyId) as FlyerView;
        this.falling.set(event.payload.id, new PayloadView(this, this.fx as Effects, event.payload, ENEMIES.dropper.fallMs, view.design, view.muzzle()));
        view.spat();
      } else if (event.type === 'payloadLanded') {
        this.falling.get(event.payloadId)?.land(event.hit);
        this.falling.delete(event.payloadId);
        if (event.hit) this.plants.get(`${event.cell.lane}:${event.cell.col}`)?.bitten(1);
      } else if (event.type === 'flewOff') {
        this.views.get(event.enemyId)?.escape();
        this.views.delete(event.enemyId);
      }
    }
    for (const enemy of state.enemies) this.views.get(enemy.id)?.sync(enemy);
    for (const payload of state.payloads) this.falling.get(payload.id)?.sync(payload);
  }
}
