/**
 * Slammer cruzando el cielo en la ronda en que se prepara (T-123, SM-13): `SlammerFlyby`. Pasa de derecha a izquierda como una exhalacion, con su raya
 * detras; lo que dice se queda donde lo dijo, que el ya no esta. Ni ataca ni se le puede dar. Por donde va lo dice el estado (`slammerPass`).
 */
import * as Phaser from 'phaser';
import { sfx } from '../../audio/sfx';
import { panAt } from '../../audio/voices';
import { BOARD } from '../../config/balance';
import type { SlammerPass } from '../../core/diveFight';
import { text } from '../../../i18n';
import { BossBubble } from '../bossBubble';
import type { Effects } from '../effects';
import { DEPTH, entityDepth, perspective } from '../layout';
import { TEX } from '../textures';
import { SLAMMER_DESIGN } from './catalog';
import { DiveStreak } from './diveFx';
import { SlammerFigure, aimAt } from './slammerFigure';
import { SLAMMER_LOOK } from './slammerView';

const FLYBY = {
  /** De donde sale y por donde se va, en casillas. */
  from: BOARD.columns + 2.6,
  to: -3.4,
  altitude: 1.9,
  /** Donde se queda lo que dice, y lo que dura. */
  bubble: { x: 4.6, up: 2.1, ms: 1_700 },
  /** En que pasadas habla. */
  speaks: [0, 2] as readonly number[],
} as const;

export class SlammerFlyby {
  private readonly figure: SlammerFigure;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly streak: DiveStreak;
  private spoke = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    private readonly pass: SlammerPass,
  ) {
    this.figure = new SlammerFigure(scene, SLAMMER_DESIGN, 'boss');
    this.figure.setFace('talk');
    this.shadow = scene.add.image(0, 0, TEX.shadow).setDepth(DEPTH.groundFx + 1).setAlpha(0.5);
    this.streak = new DiveStreak(scene, this.at(FLYBY.from));
    this.sync(pass);
  }

  private at(x: number): { x: number; y: number; cellWidth: number; groundY: number } {
    const foot = { x, y: this.pass.lane + SLAMMER_LOOK.footY };
    const ground = perspective.toScreen(foot);
    const cellWidth = perspective.cellWidthAt(foot);
    return { x: ground.x, y: ground.y - FLYBY.altitude * cellWidth, cellWidth, groundY: ground.y };
  }

  sync({ t }: SlammerPass): void {
    const { design, holder } = this.figure;
    const x = Phaser.Math.Linear(FLYBY.from, FLYBY.to, t);
    const at = this.at(x);
    const { angle, facing } = aimAt(design.lead, 180);
    holder.setPosition(at.x, at.y).setDepth(entityDepth(at.groundY) + 60);
    this.figure.pose({ fold: 1, beat: 0, angle, facing, stretch: 1, slump: 0 }, (at.cellWidth / SLAMMER_LOOK.unitsPerCell) * design.size * 1.15);
    this.streak.sync(at.x, at.y, at.cellWidth);
    this.shadow.setPosition(at.x, at.groundY).setDisplaySize(at.cellWidth * 0.42, at.cellWidth * 0.12);
    if (!this.spoke && x < FLYBY.bubble.x && FLYBY.speaks.includes(this.pass.index)) this.speak();
  }

  private speak(): void {
    this.spoke = true;
    const at = this.at(FLYBY.bubble.x);
    sfx.play('slammerTalk', panAt(FLYBY.bubble.x, BOARD.columns));
    new BossBubble(this.scene, this.fx, text().slammer.preparing, SLAMMER_LOOK.bubble, FLYBY.bubble.ms).follow(at.x, at.y);
  }

  release(): void {
    this.streak.fade();
    this.figure.destroy();
    this.shadow.destroy();
  }
}
