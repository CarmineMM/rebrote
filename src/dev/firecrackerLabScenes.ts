/**
 * Escena de la traca de Ada (T-120) en la galeria `/proposals/traca.html`: solo con `npm run dev`. Una propuesta en el tablero con las reglas de verdad
 * (`stepCombat`): dos Dropper encima, tropas debajo y plantas en medio, que no se tocan. Se enciende sola y se repite.
 *
 * Se le puede pedir que se quede apuntando o parada en un milisegundo de la traca (para capturas). No la ve el jugador: sin textos.
 */
import * as Phaser from 'phaser';
import { BOARD } from '../game/config/balance';
import { spawnEnemy, stepCombat, type Enemy } from '../game/core/combat';
import { firecrackerCells, lightFirecracker } from '../game/core/firecracker';
import { flies } from '../game/core/flyers';
import { createMatch, type MatchState, type Sown } from '../game/core/match';
import { createShooter } from '../game/core/plants';
import { applyPostFx, fitCamera } from '../game/scenes/sceneKit';
import { createAmbience, type Ambience } from '../game/view/ambience';
import { Effects } from '../game/view/effects';
import type { EnemyView } from '../game/view/enemyView';
import type { FirecrackerDesign } from '../game/view/firecracker/designs';
import { FirecrackerAim, FirecrackerView } from '../game/view/firecracker/firecrackerView';
import { registerFirecrackerTextures } from '../game/view/firecracker/textures';
import { GAME_FLYERS } from '../game/view/flyers/catalog';
import { FlyerView } from '../game/view/flyers/flyerView';
import { DEPTH } from '../game/view/layout';
import { PlantView } from '../game/view/plantView';
import { QUALITY_PROFILES, type QualityLevel, type QualityProfile } from '../game/view/quality';
import { registerTextures } from '../game/view/textures';
import { WormView } from '../game/view/wormView';

export const FIRECRACKER_SCENE = 'firecracker-lab';

export interface FirecrackerLabData {
  quality: QualityLevel;
  design: FirecrackerDesign;
  level: number;
  /** Solo apunta. */
  aim: boolean;
  /** Quieta en este milisegundo de la traca, o null. */
  freezeAt: number | null;
  cell: { lane: number; col: number };
}

/** Lo que hay en cada carril: las plantas y las tropas. */
const STAGE = {
  plants: [
    { lane: 1, col: 3 },
    { lane: 2, col: 4 },
    { lane: 3, col: 3 },
    { lane: 2, col: 1 },
  ],
  troops: [
    { kind: 'dropper', lane: 1, x: 6.9 },
    { kind: 'dropper', lane: 3, x: 6.2 },
    { kind: 'worm', lane: 2, x: 6.1 },
    { kind: 'worm', lane: 3, x: 5.9 },
    { kind: 'worm', lane: 1, x: 4.9 },
  ],
  waitMs: 900,
  loopMs: 4200,
} as const;

export class FirecrackerLabScene extends Phaser.Scene {
  private options!: FirecrackerLabData;
  private quality: QualityProfile = QUALITY_PROFILES.high;
  private ambience?: Ambience;
  private fx?: Effects;
  private state: MatchState = createMatch();
  private views = new Map<number, EnemyView>();
  private traca: FirecrackerView | null = null;
  private clock = 0;
  private burning = 0;

  constructor() {
    super(FIRECRACKER_SCENE);
  }

  init(data: FirecrackerLabData): void {
    this.options = data;
    this.quality = QUALITY_PROFILES[data.quality];
    this.views = new Map();
    this.traca = null;
    this.clock = 0;
    this.burning = 0;
  }

  create(): void {
    const { quality, options } = this;
    registerTextures(this, quality.renderScale);
    registerFirecrackerTextures(this, [options.design]);
    const fit = () => fitCamera(this, quality.renderScale);
    fit();
    this.scale.on(Phaser.Scale.Events.RESIZE, fit);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off(Phaser.Scale.Events.RESIZE, fit));
    this.ambience = createAmbience(this, quality);
    applyPostFx(this, quality);
    const fx = new Effects(this, quality);
    this.fx = fx;

    const plants: Array<Array<Sown | null>> = Array.from({ length: BOARD.lanes }, () => Array.from({ length: BOARD.columns }, () => null));
    for (const { lane, col } of STAGE.plants) {
      const shooter = { ...createShooter(), level: 5 };
      plants[lane][col] = { kind: 'shooter', shooter, hp: 4000, reloadMs: 1e9, spent: 0 };
      new PlantView(this, fx, { lane, col }, shooter, 1, true);
    }
    const match = createMatch(0, 0, 'creeper', false, [{ id: 'firecracker', level: options.level }]);
    let state: MatchState = { ...match, plants, enemies: [], round: { ...match.round, phase: 'attack', prepMs: 0, elapsedMs: 0, released: 0 } };
    for (const { kind, lane, x } of STAGE.troops) state = spawnEnemy(state, kind, lane, x, undefined, 1, 5);
    this.state = state;
    for (const enemy of state.enemies) this.views.set(enemy.id, this.viewOf(enemy, fx));

    if (!options.aim) return;
    const highlight = this.add.graphics().setDepth(DEPTH.highlight);
    const under = firecrackerCells(options.cell);
    const flyers = state.enemies.filter((e) => flies(e.kind) && under.some((c) => c.lane === e.lane && c.col === Math.floor(e.x)));
    new FirecrackerAim(this, 0.75, options.design).show(options.cell, highlight, 0xffd27a, flyers);
  }

  private viewOf(enemy: Enemy, fx: Effects): EnemyView {
    return flies(enemy.kind) ? new FlyerView(this, fx, enemy, false, 0, GAME_FLYERS[0]) : new WormView(this, fx, enemy, false, 0);
  }

  update(_time: number, delta: number): void {
    this.ambience?.update(delta);
    const { options } = this;
    if (options.aim) {
      for (const enemy of this.state.enemies) this.views.get(enemy.id)?.sync(enemy);
      return;
    }
    this.clock += delta;
    if (this.clock > STAGE.loopMs && options.freezeAt === null) {
      this.scene.restart(options);
      return;
    }
    if (!this.traca && this.burning === 0 && this.clock > STAGE.waitMs) {
      this.state = lightFirecracker(this.state, options.cell);
      this.traca = new FirecrackerView(this, this.fx as Effects, this.state.firecrackers[0], options.design);
    }
    const step = Math.min(delta, 50);
    if (this.traca || this.burning > 0) this.burning += step;
    const { state, events } = stepCombat(this.state, step);
    this.state = state;
    for (const event of events) {
      if (event.type === 'firecrackerBurst') this.traca?.burst();
      if (event.type === 'firecrackerSparks') {
        this.traca?.sparks();
        this.traca = null;
      }
      if (event.type === 'firecrackerBurst' || event.type === 'firecrackerSparks') for (const id of event.enemyIds) this.views.get(id)?.blasted();
      if (event.type === 'flewOff') {
        this.views.get(event.enemyId)?.escape();
        this.views.delete(event.enemyId);
      }
      if (event.type === 'enemyKilled') {
        this.views.get(event.enemyId)?.die();
        this.views.delete(event.enemyId);
      }
    }
    for (const enemy of state.enemies) this.views.get(enemy.id)?.sync(enemy);
    for (const firecracker of state.firecrackers) this.traca?.sync(firecracker);
    if (options.freezeAt !== null && this.burning >= options.freezeAt) {
      (window as unknown as { __frozen?: boolean }).__frozen = true;
      this.scene.pause();
    }
  }
}
