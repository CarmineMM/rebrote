/**
 * Las propuestas de Slammer, el Relampago (T-123, SM-11), en la galeria `/proposals/jefes.html`: `SlammerLooks`. Una por carril (0, 2 y 4), y las tres
 * hacen a la vez lo mismo de `STEPS`, con las vistas del juego: dan vueltas en su sitio, aplastan una disparadora y dejan una copia, rebotan en el
 * paraguas de una dionea y se quedan mareadas, encajan golpes, se enfurecen y hablan; la copia se rompe contra el paraguas. Al acabar, vuelta a empezar.
 * Un Brick a la derecha, para ver lo pequeno que es. Lo usa `bossLooksScene.ts`; solo con `npm run dev`.
 */
import type * as Phaser from 'phaser';
import { ANTIAIR, SLAMMER } from '../game/config/balance';
import { createAntiair } from '../game/core/antiair';
import { enemyMaxHp, spawnEnemy, type Enemy } from '../game/core/combat';
import { divePoint, groundX, type Dive, type DiveSpot } from '../game/core/diveFight';
import { createMatch } from '../game/core/match';
import { createShooter } from '../game/core/plants';
import { AntiairView } from '../game/view/antiair/antiairView';
import { registerAntiairTextures } from '../game/view/antiair/textures';
import { BrickView } from '../game/view/brickView';
import type { Effects } from '../game/view/effects';
import { DEPTH, perspective } from '../game/view/layout';
import { PlantView } from '../game/view/plantView';
import { SLAMMER_DESIGN, SLAMMER_DESIGNS } from '../game/view/slammer/catalog';
import { DiveMark } from '../game/view/slammer/diveFx';
import type { SlammerDesign } from '../game/view/slammer/design';
import { SLAMMER_LOOK, SlammerView } from '../game/view/slammer/slammerView';
import { registerSlammerTextures } from '../game/view/slammer/textures';
import { UMBRELLA_SPOTS } from '../game/view/umbrella/spots';
import { registerUmbrellaTextures } from '../game/view/umbrella/textures';
import { UmbrellaView } from '../game/view/umbrella/umbrellaView';
import { text } from '../i18n';
import { LABEL_STYLE, makeBoss } from './bossLabKit';

/** `x`, donde da vueltas; `copyX`, su copia; `cover`, la columna de la dionea con paraguas; `plant`, la de la disparadora sin el. */
export const SLAMMER_LOOKS = { lanes: [0, 2, 4], x: 5.9, copyX: 4.7, cover: 0, plant: 3, labelX: 7.1, brick: { lane: 4, x: 8.3 } } as const;

type Step = 'crush' | 'crushed' | 'rise' | 'bounce' | 'bounced' | 'hit' | 'copyDive' | 'copyBreaks' | 'rage' | 'talk' | 'again';
/** Lo que hacen las tres a la vez y en que momento (ms). */
const STEPS: ReadonlyArray<readonly [number, Step]> = [
  [1_400, 'crush'],
  [1_400 + SLAMMER.warnMs, 'crushed'],
  [2_100 + SLAMMER.downMs.crushed, 'rise'],
  [5_200, 'bounce'],
  [5_200 + SLAMMER.warnMs, 'bounced'],
  [7_400, 'hit'],
  [7_900, 'hit'],
  [5_900 + SLAMMER.downMs.bounced, 'rise'],
  [12_300, 'copyDive'],
  [12_300 + SLAMMER.warnMs, 'copyBreaks'],
  [13_900, 'rage'],
  [17_000, 'talk'],
  [19_600, 'again'],
];

const HOLD = 1_000_000;

/** Uno de los que vuelan, con su turno puesto a mano. */
class Flyer {
  readonly view: SlammerView;

  constructor(
    scene: Phaser.Scene,
    fx: Effects,
    private enemy: Enemy,
    design: SlammerDesign,
    private readonly home: DiveSpot,
    from: DiveSpot | null,
  ) {
    this.enemy = { ...enemy, dive: circling(from ?? home, from ? 0 : SLAMMER.riseMs) };
    this.view = new SlammerView(scene, fx, this.enemy, false, design, (dive) => divePoint(dive, this.loops));
    this.view.voiced = false;
  }

  /** Vueltas pequenas en su sitio. */
  private readonly loops = (flownMs: number): DiveSpot => {
    const a = (flownMs / 2_600) * Math.PI * 2;
    return { x: this.home.x + Math.cos(a) * 0.42, lane: this.home.lane + Math.sin(a * 2) * 0.05 };
  };

  private get dive(): Dive {
    return this.enemy.dive as Dive;
  }

  set(dive: Partial<Dive>): void {
    this.enemy = { ...this.enemy, dive: { ...this.dive, ...dive } };
  }

  plunge(lane: number, col: number): void {
    const { x, lane: from } = divePoint(this.dive, this.loops);
    this.set({ stage: 'diving', ms: SLAMMER.warnMs, stageMs: SLAMMER.warnMs, from: { x, lane: from }, target: { lane, col }, ground: null, dazed: false });
  }

  fall(lane: number, col: number, dazed: boolean): void {
    const ms = dazed ? SLAMMER.downMs.bounced : SLAMMER.downMs.crushed;
    const from = { x: col + 0.5, lane };
    this.set({ stage: 'down', ms, stageMs: ms, from, ground: dazed ? { x: groundX(createMatch().plants, lane, col), lane } : from, dazed });
  }

  rise(): void {
    this.set(circling(this.dive.ground ?? this.home, 0, this.dive.flownMs));
  }

  rage(on: boolean): void {
    this.enemy = { ...this.enemy, hp: enemyMaxHp('slammer') * (on ? SLAMMER.enragedBelow * 0.9 : 1) };
  }

  update(delta: number): void {
    const { stage, ms, flownMs } = this.dive;
    this.set({ ms: Math.max(0, ms - delta), flownMs: stage === 'circling' ? flownMs + delta : flownMs });
    this.view.sync(this.enemy);
  }
}

const circling = (from: DiveSpot, spentMs: number, flownMs = 0): Dive => ({ stage: 'circling', ms: HOLD - spentMs, stageMs: HOLD, from, flownMs, target: null, ground: null, dazed: false, ambush: false });

interface Actor {
  readonly design: SlammerDesign;
  readonly lane: number;
  readonly boss: Flyer;
  readonly cover: UmbrellaView;
  copy: Flyer | null;
  plant: PlantView;
  mark: DiveMark | null;
}

export class SlammerLooks {
  private readonly actors: Actor[];
  private readonly brick: { readonly enemy: Enemy; readonly view: BrickView };
  private ms = 0;
  private next = 0;
  private markMs = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    resolution: number,
  ) {
    registerSlammerTextures(scene, SLAMMER_DESIGNS);
    registerAntiairTextures(scene);
    registerUmbrellaTextures(scene);
    this.actors = SLAMMER_DESIGNS.map((design, i) => {
      const lane = SLAMMER_LOOKS.lanes[i];
      const cell = { lane, col: SLAMMER_LOOKS.cover };
      new AntiairView(scene, fx, cell, createAntiair(), false, { intervalMs: ANTIAIR.fireIntervalMs, aim: null });
      // A la altura a la que vuela el suyo.
      const foot = perspective.toScreen({ x: SLAMMER_LOOKS.labelX, y: lane + SLAMMER_LOOK.footY });
      const at = { x: foot.x, y: foot.y - (SLAMMER_LOOK.altitude + 0.15) * perspective.cellWidthAt({ x: SLAMMER_LOOKS.labelX, y: lane + SLAMMER_LOOK.footY }) };
      const chosen = design === SLAMMER_DESIGN;
      scene.add
        .text(at.x, at.y, chosen ? `★ Slammer ${design.letter} · ${design.short}\nen el juego` : `Slammer ${design.letter} · ${design.short}`, {
          ...LABEL_STYLE,
          color: chosen ? '#ffe27a' : '#ffffff',
          fontSize: '20px',
          resolution,
        })
        .setOrigin(0, 0.5)
        .setDepth(DEPTH.floatText);
      return {
        design,
        lane,
        boss: new Flyer(scene, fx, makeBoss('slammer', lane, SLAMMER_LOOKS.x), design, { x: SLAMMER_LOOKS.x, lane }, null),
        cover: new UmbrellaView(scene, fx, cell, UMBRELLA_SPOTS.antiair, 5, false),
        copy: null,
        plant: this.sow(lane, false),
        mark: null,
      };
    });
    const match = spawnEnemy(createMatch(), 'brick', SLAMMER_LOOKS.brick.lane, SLAMMER_LOOKS.brick.x);
    const enemy = match.enemies[match.enemies.length - 1];
    this.brick = { enemy, view: new BrickView(scene, fx, enemy, false, 0) };
  }

  private sow(lane: number, sprout: boolean): PlantView {
    return new PlantView(this.scene, this.fx, { lane, col: SLAMMER_LOOKS.plant }, createShooter(), 1, sprout);
  }

  update(delta: number): void {
    this.ms += delta;
    while (this.next < STEPS.length && this.ms >= STEPS[this.next][0]) this.run(STEPS[this.next++][1]);
    this.markMs += delta;
    for (const { boss, copy, mark } of this.actors) {
      boss.update(delta);
      copy?.update(delta);
      mark?.sync(Math.min(1, this.markMs / SLAMMER.warnMs));
    }
    this.brick.view.sync(this.brick.enemy);
  }

  private aim(actor: Actor, col: number, copy: boolean): void {
    actor.mark = new DiveMark(this.scene, { lane: actor.lane, col }, copy);
    this.markMs = 0;
  }

  private landed(actor: Actor): void {
    actor.mark?.release();
    actor.mark = null;
  }

  private run(step: Step): void {
    const { cover, plant, copyX } = SLAMMER_LOOKS;
    const top = (UMBRELLA_SPOTS.antiair.up + 30) / SLAMMER_LOOK.unitsPerCell;
    for (const actor of this.actors) {
      const { boss, lane, design } = actor;
      if (step === 'crush' || step === 'bounce') {
        boss.plunge(lane, step === 'crush' ? plant : cover);
        this.aim(actor, step === 'crush' ? plant : cover, false);
        boss.update(0);
        boss.view.setFloor(step === 'crush' ? 0 : top);
      } else if (step === 'crushed') {
        boss.fall(lane, plant, false);
        this.landed(actor);
        actor.plant.die();
        boss.view.struck('crushed');
        const from = { x: plant + 0.5, lane };
        actor.copy = new Flyer(this.scene, this.fx, { ...makeBoss('slammer', lane, from.x), kind: 'slammerCopy' }, design, { x: copyX, lane }, from);
      } else if (step === 'bounced') {
        boss.fall(lane, cover, true);
        this.landed(actor);
        boss.view.struck('bounced');
        actor.cover.hit();
      } else if (step === 'copyDive' && actor.copy) {
        actor.copy.plunge(lane, cover);
        this.aim(actor, cover, true);
        actor.copy.update(0);
        actor.copy.view.setFloor(top);
      } else if (step === 'copyBreaks' && actor.copy) {
        this.landed(actor);
        actor.copy.view.struck('broken');
        actor.copy.view.die();
        actor.copy = null;
        actor.cover.hit();
      } else if (step === 'rise') {
        boss.rise();
        boss.view.rose();
      } else if (step === 'hit') boss.view.hit();
      else if (step === 'rage') boss.rage(true);
      else if (step === 'talk') boss.view.taunt(text().slammer.entrance);
      else if (step === 'again') {
        boss.rage(false);
        actor.plant = this.sow(lane, true);
      }
    }
    if (step === 'again') [this.ms, this.next] = [0, 0];
  }
}
