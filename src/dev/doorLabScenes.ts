/**
 * Escena de las puertas en el cesped (T-093, PU-06) en la galeria `/proposals/bichos.html`: solo con `npm run dev`. Pone las tres
 * propuestas, una por carril, en sus cuatro momentos: marcada (la preparacion), levantada, abierta y con gente saliendo, y con una
 * planta sembrada delante. Los botones las hacen vivir: levantarse, abrirse, salir alguien, empujarlas y cerrarse.
 * No la ve el jugador: sus textos van en espanol sin `src/i18n/`.
 */
import * as Phaser from 'phaser';
import { ENEMIES } from '../game/config/balance';
import { spawnEnemy, type Enemy, type EnemyKind } from '../game/core/combat';
import { createMatch } from '../game/core/match';
import { createShooter } from '../game/core/plants';
import { applyPostFx, fitCamera } from '../game/scenes/sceneKit';
import { createAmbience, type Ambience } from '../game/view/ambience';
import { createEnemyView } from '../game/view/bossView';
import { DOOR_DESIGNS, type DoorDesign } from '../game/view/doorArt';
import { registerDoorTextures } from '../game/view/doorTextures';
import { DoorView, type DoorPose } from '../game/view/doorView';
import { Effects } from '../game/view/effects';
import type { EnemyView } from '../game/view/enemyView';
import { DEPTH, perspective } from '../game/view/layout';
import { PlantView } from '../game/view/plantView';
import { QUALITY_PROFILES, type QualityLevel, type QualityProfile } from '../game/view/quality';
import { registerTextures } from '../game/view/textures';

export const DOOR_LAB_SCENE = 'buglab-doors';

export type DoorAction = 'cycle' | 'use' | 'push' | 'shut';

export const DOOR_ACTIONS: ReadonlyArray<readonly [DoorAction, string]> = [
  ['cycle', 'Marcar, levantar y abrir'],
  ['use', 'Sale alguien'],
  ['push', 'Empujar la marcada'],
  ['shut', 'Portazo'],
];

/** El carril de cada propuesta: las dos de pie, con un carril detras, para ver lo que tapan; la trampilla, al fondo. */
const LANES: Readonly<Record<DoorDesign, number>> = { hatch: 0, door: 2, car: 4 };
/** Cada columna, un momento. La de la gente suelta una tropa cada `everyMs`; las del Brick y los Skipper no salen por puertas. */
const COLUMNS: ReadonlyArray<{ readonly col: number; readonly title: string; readonly pose: DoorPose; readonly busy?: boolean }> = [
  { col: 1, title: 'Marcada', pose: 'marked' },
  { col: 3, title: 'Levantada', pose: 'raised' },
  { col: 5, title: 'Abierta', pose: 'ajar' },
  { col: 8, title: 'Con gente', pose: 'ajar', busy: true },
];
const TROOPS: readonly EnemyKind[] = ['copycat', 'worm', 'spitter', 'copycatSpitter'];
const EVERY_MS = 2_600;
const WALK_MS = 7_000;

const LABEL = { fontFamily: 'ui-rounded, "Nunito", system-ui, sans-serif', fontStyle: '900', color: '#ffffff', stroke: '#1d2b1f', strokeThickness: 7 };

interface Slot {
  readonly lane: number;
  readonly design: DoorDesign;
  readonly col: number;
  readonly pose: DoorPose;
  readonly busy: boolean;
  view: DoorView | null;
  /** Lo que ensena ahora: los botones lo cambian y vuelve solo. */
  now: { col: number; pose: DoorPose };
}

interface Walker {
  enemy: Enemy;
  view: EnemyView;
  leftMs: number;
}

export class DoorLabScene extends Phaser.Scene {
  private quality: QualityProfile = QUALITY_PROFILES.high;
  private ambience?: Ambience;
  private fx!: Effects;
  private slots: Slot[] = [];
  private walkers: Walker[] = [];
  private nextMs = 900;
  private count = 0;

  constructor() {
    super(DOOR_LAB_SCENE);
  }

  init(data: { quality?: QualityLevel }): void {
    this.quality = QUALITY_PROFILES[data.quality ?? 'high'];
    this.slots = [];
    this.walkers = [];
    this.nextMs = 900;
    this.count = 0;
  }

  create(): void {
    registerTextures(this, this.quality.renderScale);
    registerDoorTextures(
      this,
      DOOR_DESIGNS.map((design) => design.id),
    );
    const fit = () => fitCamera(this, this.quality.renderScale);
    fit();
    this.scale.on(Phaser.Scale.Events.RESIZE, fit);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off(Phaser.Scale.Events.RESIZE, fit));
    this.ambience = createAmbience(this, this.quality);
    applyPostFx(this, this.quality);
    this.fx = new Effects(this, this.quality);
    for (const { col, title } of COLUMNS) {
      const top = perspective.toScreen({ x: col + 0.5, y: -0.75 });
      this.label(top.x, top.y, title, 24, 0.5);
    }
    DOOR_DESIGNS.forEach((design) => {
      const lane = LANES[design.id];
      const at = perspective.toScreen({ x: -0.12, y: lane + 0.55 });
      this.label(at.x, at.y, `${design.letter} · ${design.name}`, 24, 1);
      for (const { col, pose, busy } of COLUMNS) {
        const slot: Slot = { lane, design: design.id, col, pose, busy: busy ?? false, view: null, now: { col, pose } };
        slot.view = new DoorView(this, this.fx, { lane, col }, pose, false, design.id);
        this.slots.push(slot);
      }
      // Una planta en el carril de atras y otra al lado: se ve lo que la puerta tapa.
      for (const cell of [{ lane, col: 4 }, ...(lane > 0 ? [{ lane: lane - 1, col: 5 }, { lane: lane - 1, col: 3 }] : [])]) {
        new PlantView(this, this.fx, cell, { ...createShooter(), cannons: 3, level: 5 }, 1, false);
      }
    });
  }

  private label(x: number, y: number, value: string, size: number, originX: number): void {
    this.add
      .text(x, y, value, { ...LABEL, fontSize: `${size}px`, resolution: this.quality.renderScale, align: 'center', wordWrap: { width: 230 } })
      .setOrigin(originX, 0.5)
      .setDepth(DEPTH.floatText);
  }

  update(_time: number, delta: number): void {
    this.ambience?.update(delta);
    for (const slot of this.slots) slot.view?.sync({ lane: slot.lane, col: slot.now.col }, slot.now.pose);
    this.nextMs -= delta;
    if (this.nextMs <= 0) {
      this.nextMs = EVERY_MS;
      this.send();
    }
    this.walkers = this.walkers.filter((walker) => {
      walker.leftMs -= delta;
      walker.enemy = { ...walker.enemy, x: walker.enemy.x - (ENEMIES[walker.enemy.kind].speed * delta) / 1000 };
      walker.view.sync(walker.enemy);
      if (walker.leftMs > 0) return true;
      walker.view.die();
      return false;
    });
  }

  /** Sale una tropa por cada puerta de "Con gente", con el color de Nimda. */
  private send(): void {
    const kind = TROOPS[this.count++ % TROOPS.length];
    for (const slot of this.slots) {
      if (!slot.busy || !slot.view) continue;
      const state = spawnEnemy(createMatch(undefined, 0, 'nimda'), kind, slot.lane, slot.col + 0.5, undefined, 1, 5);
      const enemy = { ...state.enemies[0], id: this.count * 10 + slot.lane };
      this.walkers.push({ enemy, view: createEnemyView(this, this.fx, enemy, true), leftMs: WALK_MS });
      slot.view.used();
    }
  }

  act(action: DoorAction): void {
    if (action === 'use') {
      this.nextMs = EVERY_MS;
      this.send();
      return;
    }
    for (const slot of this.slots) {
      if (slot.busy) continue;
      if (action === 'push' && slot.pose === 'marked') {
        slot.now = { col: slot.now.col === slot.col ? slot.col + 1 : slot.col, pose: 'marked' };
      } else if (action === 'shut' && slot.pose !== 'marked') {
        slot.view?.leave();
        slot.view = null;
        this.time.delayedCall(1_300, () => this.revive(slot, slot.pose));
      } else if (action === 'cycle') {
        slot.view?.leave(false);
        this.revive(slot, 'marked');
        this.time.delayedCall(1_600, () => (slot.now = { col: slot.col, pose: 'raised' }));
        this.time.delayedCall(2_800, () => (slot.now = { col: slot.col, pose: 'ajar' }));
        this.time.delayedCall(5_500, () => {
          slot.view?.leave(false);
          this.revive(slot, slot.pose);
        });
      }
    }
  }

  private revive(slot: Slot, pose: DoorPose): void {
    slot.now = { col: slot.col, pose };
    slot.view = new DoorView(this, this.fx, { lane: slot.lane, col: slot.col }, pose, true, slot.design);
  }
}

