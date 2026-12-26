/**
 * Las propuestas de Blaster, el Francotirador (T-110, BL-09), en la galeria `/proposals/jefes.html`: `BlasterLooks`. Una por carril (0, 2 y
 * 4), cada una en su azotea, y las tres hacen a la vez lo mismo de `STEPS`: brilla el catalejo, se asoma, apunta con su linea de luz,
 * dispara, se queda a la vista, se esconde, encaja golpes, se enfurece y habla. Al acabar, vuelta a empezar. Creeper en el carril 3, para
 * ver el tamano. Lo usa `bossLooksScene.ts`; solo con `npm run dev`.
 */
import type * as Phaser from 'phaser';
import { BLASTER } from '../game/config/balance';
import type { Cell } from '../game/core/board';
import type { Enemy } from '../game/core/combat';
import { AimLineView } from '../game/view/aimLineView';
import { BLASTER_DESIGN, BLASTER_DESIGNS, BLASTER_DESIGN_IDS } from '../game/view/blasterArt';
import { registerBlasterTextures } from '../game/view/blasterTextures';
import { BlasterView } from '../game/view/blasterView';
import { BRAIN_DESIGN } from '../game/view/brainArt';
import type { Effects } from '../game/view/effects';
import { ELK_HUB } from '../game/view/elkClonerArt';
import { DEPTH, perspective } from '../game/view/layout';
import { RoofView, roofFoot } from '../game/view/roofView';
import { text } from '../i18n';
import { LABEL_STYLE, bossView, makeBoss, type LabBossView } from './bossLabKit';

/** `x`, la azotea; `targets`, la casilla a la que apunta cada una. */
export const BLASTER_LOOKS = { lanes: [0, 2, 4], x: 5.7, footY: 0.82, labelX: 6.45, targets: [{ lane: 1, col: 1 }, { lane: 2, col: 1 }, { lane: 3, col: 1 }], creeper: { lane: 3, x: 8.95 }, line: 1.5 } as const;

type Step = 'glint' | 'aim' | 'fire' | 'hide' | 'rage' | 'hit' | 'talk' | 'again';
/** Lo que hacen las tres a la vez y en que momento (ms). */
const STEPS: ReadonlyArray<readonly [number, Step]> = [
  [700, 'glint'],
  [700 + BLASTER.glintMs, 'aim'],
  [1200 + BLASTER.aimMs, 'fire'],
  [1200 + BLASTER.aimMs + BLASTER.spentMs, 'hide'],
  [8000, 'glint'],
  [8500, 'rage'],
  [9600, 'hit'],
  [10_000, 'hit'],
  [12_500, 'fire'],
  [13_300, 'talk'],
  [16_200, 'hide'],
  [17_600, 'again'],
];

interface Actor {
  readonly view: BlasterView;
  readonly lane: number;
  readonly target: Cell;
  line: AimLineView | null;
}

export class BlasterLooks {
  private readonly actors: Actor[];
  private readonly creeper: { readonly enemy: Enemy; readonly view: LabBossView };
  private ms = 0;
  private next = 0;
  private aimMs = 0;
  private state = { out: false, aiming: false, rage: false };

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    resolution: number,
  ) {
    registerBlasterTextures(scene, BLASTER_DESIGN_IDS);
    this.actors = BLASTER_DESIGNS.map((proposal, i) => {
      const lane = BLASTER_LOOKS.lanes[i];
      const footOf = (at: number) => roofFoot(at, BLASTER_LOOKS.x, BLASTER_LOOKS.footY);
      new RoofView(scene, fx, footOf(lane), false, proposal.id);
      const view = new BlasterView(scene, fx, { lane, out: false, aim: null, rage: false }, proposal.id, footOf);
      view.voiced = false;
      const at = perspective.toScreen({ x: BLASTER_LOOKS.labelX, y: lane + 0.4 });
      const chosen = proposal.id === BLASTER_DESIGN;
      scene.add
        .text(at.x, at.y, chosen ? `★ Blaster ${proposal.letter} · ${proposal.short}\nen el juego` : `Blaster ${proposal.letter} · ${proposal.short}`, {
          ...LABEL_STYLE,
          color: chosen ? '#ffe27a' : '#ffffff',
          fontSize: '20px',
          resolution,
        })
        .setOrigin(0, 0.5)
        .setDepth(DEPTH.floatText);
      return { view, lane, target: BLASTER_LOOKS.targets[i], line: null };
    });
    const enemy = makeBoss('creeper', BLASTER_LOOKS.creeper.lane, BLASTER_LOOKS.creeper.x);
    this.creeper = { enemy, view: bossView(scene, fx, enemy, ELK_HUB, BRAIN_DESIGN, false) };
    this.creeper.view.voiced = false;
  }

  update(delta: number): void {
    this.ms += delta;
    while (this.next < STEPS.length && this.ms >= STEPS[this.next][0]) this.run(STEPS[this.next++][1]);
    if (this.state.aiming) this.aimMs += delta;
    for (const actor of this.actors) {
      const aim = this.state.aiming ? actor.target : null;
      actor.view.show({ lane: actor.lane, out: this.state.out, aim, rage: this.state.rage });
      actor.line?.sync(Math.min(1, this.aimMs / BLASTER.aimMs), actor.view.muzzle(), actor.target, false);
    }
    this.creeper.view.sync(this.creeper.enemy, 0);
  }

  private run(step: Step): void {
    const { actors, state } = this;
    if (step === 'glint') for (const { view, lane } of actors) view.glinted(lane);
    else if (step === 'aim' || step === 'rage') {
      this.state = { out: true, aiming: true, rage: step === 'rage' };
      this.aimMs = 0;
      for (const actor of actors) actor.line = new AimLineView(this.scene, this.fx, true, BLASTER_LOOKS.line);
    } else if (step === 'fire') {
      this.state = { ...state, aiming: false };
      for (const actor of actors) {
        actor.line?.fire(actor.view.muzzle(), actor.target, false, false);
        actor.line = null;
        actor.view.fired();
      }
    } else if (step === 'hit') for (const { view } of actors) view.hit();
    else if (step === 'talk') for (const { view } of actors) view.taunt(text().blaster.preparing);
    else if (step === 'hide') this.state = { out: false, aiming: false, rage: false };
    else [this.ms, this.next] = [0, 0];
  }
}
