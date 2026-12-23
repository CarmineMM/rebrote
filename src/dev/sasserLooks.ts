/**
 * Las propuestas de Sasser, el Reinicio (T-101, SS-10), en la galeria `/proposals/jefes.html`: `SasserLooks`. Una por carril (0, 2 y 4), y
 * las tres hacen a la vez lo mismo de `STEPS`: andar, morder, contar hasta que se la cancelan, quedarse biscas, contar otra vez hasta el
 * final y enfurecerse. Creeper, en el carril 3, para ver el tamano. Al acabar, vuelta a empezar. Lo usa `bossLooksScene.ts`; solo con
 * `npm run dev`.
 */
import type * as Phaser from 'phaser';
import { ENEMIES, SASSER } from '../game/config/balance';
import { enemyMaxHp, type Enemy } from '../game/core/combat';
import type { RebootFightStage } from '../game/core/rebootFight';
import { CreeperView } from '../game/view/creeperView';
import type { Effects } from '../game/view/effects';
import { DEPTH, perspective } from '../game/view/layout';
import { SASSER_DESIGN, SASSER_DESIGNS, SASSER_LIGHTS } from '../game/view/sasserArt';
import { SasserView } from '../game/view/sasserView';
import { LABEL_STYLE, makeBoss } from './bossLabKit';

export const SASSER_LOOKS = {
  spots: [
    { x: 4.1, lane: 0, label: { x: 3.15, y: 0.62 } },
    { x: 7.5, lane: 2, label: { x: 6.85, y: 1.45 } },
    { x: 5.2, lane: 4, label: { x: 4.25, y: 4.62 } },
  ],
  creeperLane: 3,
  creeperX: 1.6,
} as const;

type Step = 'walk' | 'bite' | 'count' | 'hit' | 'cancel' | 'reboot' | 'rage' | 'again';
/** Lo que hacen las tres a la vez y en que momento (ms). La primera cuenta se cancela con tres luces; la segunda llega al final. */
const STEPS: ReadonlyArray<readonly [number, Step]> = [
  [2200, 'bite'],
  [3600, 'count'],
  [5200, 'hit'],
  [6700, 'hit'],
  [8700, 'cancel'],
  [12_700, 'walk'],
  [15_000, 'count'],
  [23_000, 'reboot'],
  [25_600, 'rage'],
  [28_000, 'bite'],
  [30_000, 'again'],
];

interface Actor {
  enemy: Enemy;
  readonly view: SasserView;
}

export class SasserLooks {
  private readonly actors: Actor[];
  private readonly creeper: { enemy: Enemy; view: CreeperView };
  private ms = 0;
  private next = 0;
  private stride = 0;
  private stage: RebootFightStage = 'walk';
  /** Desde cuando cuentan, en el reloj de la galeria. */
  private countAt = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    fx: Effects,
    private readonly resolution: number,
  ) {
    this.actors = SASSER_DESIGNS.map((proposal, i) => {
      const { x, lane, label } = SASSER_LOOKS.spots[i];
      const enemy = makeBoss('sasser', lane, x);
      const view = new SasserView(scene, fx, enemy, false, 0, proposal.id);
      view.voiced = false;
      const chosen = proposal.id === SASSER_DESIGN;
      const title = `Sasser ${proposal.letter} · ${proposal.short}`;
      this.label(label.x, label.y, chosen ? `★ ${title}\nen el juego` : title, chosen, 1);
      return { enemy, view };
    });
    const enemy = makeBoss('creeper', SASSER_LOOKS.creeperLane, SASSER_LOOKS.creeperX);
    const view = new CreeperView(scene, fx, enemy, false);
    view.voiced = false;
    this.creeper = { enemy, view };
    this.label(SASSER_LOOKS.creeperX, SASSER_LOOKS.creeperLane + 1.1, 'Creeper, para comparar', false, 0.5);
  }

  update(delta: number): void {
    this.ms += delta;
    while (this.next < STEPS.length && this.ms >= STEPS[this.next][0]) this.run(STEPS[this.next++][1]);
    if (this.stage === 'walk') this.stride += (ENEMIES.sasser.speed * 4 * delta) / 1000;
    const lights = this.stage === 'count' ? Math.max(0, SASSER_LIGHTS - Math.floor((this.ms - this.countAt) / 1000)) : 0;
    for (const { enemy, view } of this.actors) {
      view.setFight(this.stage, lights, true);
      view.sync(enemy, this.stride);
    }
    this.creeper.view.sync(this.creeper.enemy, this.stride);
  }

  private run(step: Step): void {
    for (const { view } of this.actors) {
      if (step === 'bite') view.chomp();
      else if (step === 'hit') view.hit();
      else if (step === 'count') view.counted();
      else if (step === 'cancel') view.cancelled(SASSER_LIGHTS - Math.floor((this.ms - this.countAt) / 1000));
      else if (step === 'reboot') view.rebooted();
    }
    if (step === 'count') this.countAt = this.ms;
    if (step === 'count' || step === 'cancel') this.stage = step === 'count' ? 'count' : 'stun';
    else if (step === 'walk' || step === 'reboot') this.stage = 'walk';
    const full = enemyMaxHp('sasser');
    if (step === 'rage' || step === 'again') for (const actor of this.actors) actor.enemy = { ...actor.enemy, hp: step === 'rage' ? full * SASSER.enragedBelow * 0.8 : full };
    if (step === 'again') [this.ms, this.next] = [0, 0];
  }

  private label(x: number, y: number, title: string, chosen: boolean, originX: number): void {
    const at = perspective.toScreen({ x, y });
    this.scene.add
      .text(at.x, at.y, title, { ...LABEL_STYLE, color: chosen ? '#ffe27a' : '#ffffff', fontSize: '20px', align: 'right', resolution: this.resolution })
      .setOrigin(originX, 0.5)
      .setDepth(DEPTH.floatText);
  }
}
