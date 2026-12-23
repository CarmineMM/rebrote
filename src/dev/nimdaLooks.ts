/**
 * Las propuestas de Nimda, el de las Mil Puertas (T-094, NI-10), en la galeria `/proposals/jefes.html`: `NimdaLooks`. Una por carril (0,
 * 2 y 4) con dos puertas abiertas, y las tres hacen a la vez lo mismo de `STEPS`: asomarse, encajar golpes, irse a la otra puerta, perderla
 * de un portazo y salir a pie. Al acabar, vuelta a empezar. Lo usa `bossLooksScene.ts`; solo con `npm run dev`.
 */
import type * as Phaser from 'phaser';
import { ENEMIES, NIMDA } from '../game/config/balance';
import type { Enemy } from '../game/core/combat';
import type { DoorFight } from '../game/core/doorFight';
import { registerDoorTextures } from '../game/view/doorTextures';
import { DoorView } from '../game/view/doorView';
import type { Effects } from '../game/view/effects';
import { DEPTH, perspective } from '../game/view/layout';
import { NIMDA_DESIGN, NIMDA_DESIGNS } from '../game/view/nimdaArt';
import { NimdaView } from '../game/view/nimdaView';
import { LABEL_STYLE, makeBoss } from './bossLabKit';

export const NIMDA_LOOKS = { lanes: [0, 2, 4], cols: [6, 5], labelX: 4.1, x: 6 } as const;

type Step = 'peek' | 'hit' | 'slip' | 'last' | 'slam' | 'bite' | 'again';
/** Lo que hacen las tres a la vez y en que momento (ms). */
const STEPS: ReadonlyArray<readonly [number, Step]> = [
  [600, 'peek'],
  [2200, 'hit'],
  [2500, 'hit'],
  [3600, 'slip'],
  [5100, 'last'],
  [6600, 'hit'],
  [6900, 'slam'],
  [9400, 'bite'],
  [10200, 'bite'],
  [11300, 'hit'],
  [13000, 'again'],
];

interface Actor {
  enemy: Enemy;
  readonly view: NimdaView;
  readonly lane: number;
  doors: Array<DoorView | null>;
  stride: number;
}

const stage = (name: DoorFight['stage'], closed: number): DoorFight => {
  const ms = name === 'peek' ? NIMDA.peekMs : name === 'away' ? NIMDA.awayMs : 0;
  return { stage: name, ms, stageMs: ms, closed, troopMs: 0, turns: 0 };
};

export class NimdaLooks {
  private readonly actors: Actor[];
  private ms = 0;
  private next = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    resolution: number,
  ) {
    registerDoorTextures(scene);
    this.actors = NIMDA_DESIGNS.map((proposal, i) => {
      const lane = NIMDA_LOOKS.lanes[i];
      const enemy: Enemy = { ...makeBoss('nimda', lane, NIMDA_LOOKS.cols[0] + 0.5), doorFight: stage('away', 0) };
      const view = new NimdaView(scene, fx, enemy, false, 0, proposal.id);
      view.voiced = false;
      const at = perspective.toScreen({ x: NIMDA_LOOKS.labelX, y: lane + 0.4 });
      const chosen = proposal.id === NIMDA_DESIGN;
      scene.add
        .text(at.x, at.y, chosen ? `★ Nimda ${proposal.letter} · ${proposal.short}\nen el juego` : `Nimda ${proposal.letter} · ${proposal.short}`, {
          ...LABEL_STYLE,
          color: chosen ? '#ffe27a' : '#ffffff',
          fontSize: '20px',
          align: 'right',
          resolution,
        })
        .setOrigin(1, 0.5)
        .setDepth(DEPTH.floatText);
      return { enemy, view, lane, doors: this.openDoors(lane), stride: 0 };
    });
  }

  update(delta: number): void {
    this.ms += delta;
    while (this.next < STEPS.length && this.ms >= STEPS[this.next][0]) {
      const step = STEPS[this.next++][1];
      for (const actor of this.actors) this.run(actor, step);
      if (step === 'again') [this.ms, this.next] = [0, 0];
    }
    for (const actor of this.actors) {
      const fight = actor.enemy.doorFight;
      if (fight && fight.ms > 0) actor.enemy = { ...actor.enemy, doorFight: { ...fight, ms: Math.max(1, fight.ms - delta) } };
      if (fight?.stage === 'afoot') actor.stride += (ENEMIES.nimda.speed * 2 * delta) / 1000;
      actor.doors.forEach((door, i) => door?.sync({ lane: actor.lane, col: NIMDA_LOOKS.cols[i] }, 'ajar'));
      actor.view.sync(actor.enemy, actor.stride);
    }
  }

  private run(actor: Actor, step: Step): void {
    const { view } = actor;
    const put = (doorFight: DoorFight, col: number) => (actor.enemy = { ...actor.enemy, x: col + 0.5, doorFight });
    const [first, second] = NIMDA_LOOKS.cols;
    if (step === 'peek') put(stage('peek', 0), first);
    else if (step === 'hit') view.hit();
    else if (step === 'bite') view.chomp();
    else if (step === 'slip') {
      put(stage('away', 0), second);
      view.slipped();
    } else if (step === 'last') put(stage('peek', 4), second);
    else if (step === 'slam') {
      put(stage('afoot', 5), second);
      for (const door of actor.doors) door?.leave();
      actor.doors = [];
      view.slammed(true);
      view.cameOut();
    } else {
      put(stage('away', 0), first);
      actor.doors = this.openDoors(actor.lane);
      actor.stride = 0;
    }
  }

  private openDoors(lane: number): DoorView[] {
    return NIMDA_LOOKS.cols.map((col) => new DoorView(this.scene, this.fx, { lane, col }, 'ajar', false));
  }
}
