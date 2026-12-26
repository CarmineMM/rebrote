/**
 * Las azoteas de Blaster en la escena del tablero (T-110). `RoofStage` pone una por carril y lleva a la pantalla su turno, desde el estado
 * (`Enemy.roof` o, antes de su combate, `RoundState.roof`), tambien al cargar la partida: la linea de luz de cada blanco (`AimLineView`),
 * su disparo y lo que duerme (`NapStage`). Va en `BossStages`.
 *
 * Hasta que sale no es un enemigo: aqui se le pinta paseando por las azoteas (`roofStroll`) y en los disparos de las rondas 6 y 7. No
 * decide nada: a quien apunta, en que acaba el disparo y quien se despierta son reglas de `core/roofFight.ts` y `core/nap.ts`.
 */
import type * as Phaser from 'phaser';
import { sfx } from '../../audio/sfx';
import { roofRage } from '../../audio/cuesBlaster';
import { BOARD } from '../../config/balance';
import type { Cell } from '../../core/board';
import { isDefeated, type Enemy } from '../../core/combat';
import type { MatchState } from '../../core/match';
import { outbreakScript } from '../../core/outbreaks';
import { fightsFromRoofs, roofAimProgress, roofStroll, type Perch, type RoofShot } from '../../core/roofFight';
import type { RoundEvent } from '../../core/rounds';
import { snipeEnd } from '../../core/snipe';
import { AimLineView } from '../../view/aimLineView';
import { BlasterView, type BlasterPost } from '../../view/blasterView';
import type { Effects } from '../../view/effects';
import type { EnemyView } from '../../view/enemyView';
import { RoofView, roofFoot } from '../../view/roofView';
import { text } from '../../../i18n';
import type { Touched } from './info';
import { NapStage, type Sleepy } from './napStage';

const ROOF_STAGE = {
  /** La linea, mas gorda que la de un Spotter. */
  thickness: 1.6,
  /** Paseando, lo que tarda en asomarse y lo que se esconde antes de irse. */
  strollEdgeMs: 600,
  /** Las azoteas suben una tras otra al empezar el brote. */
  riseStepMs: 110,
} as const;

export class RoofStage {
  private readonly active: boolean;
  private readonly naps: NapStage | null = null;
  private readonly lines: Array<AimLineView | null> = [null, null];
  /** El que se ve antes de su combate, y la ronda en la que ya hablo. */
  private omen: BlasterView | null = null;
  private post: BlasterPost = { lane: 0, out: false, aim: null, rage: false };
  private spokeIn = -1;
  private before: Enemy | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    private readonly enemies: () => ReadonlyMap<number, EnemyView>,
    match: MatchState,
    sown: (cell: Cell) => Sleepy | undefined,
    /** Anima el muro o el bloque de hielo que se rompe. */
    private readonly broken: (cell: Cell) => void,
  ) {
    this.active = fightsFromRoofs(outbreakScript(match.outbreak).boss);
    if (!this.active) return;
    this.naps = new NapStage(scene, fx, sown);
    const fresh = match.round.index === 0 && match.round.phase === 'prep';
    for (let lane = 0; lane < BOARD.lanes; lane++) new RoofView(scene, fx, roofFoot(lane), fresh, undefined, 300 + lane * ROOF_STAGE.riseStepMs);
    this.sync(match, false);
  }

  /** En cada fotograma. */
  sync(match: MatchState, animate = true): void {
    if (!this.active) return;
    this.naps?.sync(match, animate);
    const boss = match.enemies.find((enemy) => enemy.roof) ?? null;
    if (animate) sfx.playCues(roofRage(this.before, boss));
    this.before = boss;
    this.syncOmen(match, boss !== null || match.round.phase === 'won');
    this.syncLines(match, isDefeated(match) || match.round.phase === 'won' ? null : (boss?.roof ?? match.round.roof), animate);
  }

  private syncOmen(match: MatchState, over: boolean): void {
    if (over) {
      this.omen?.vanish();
      this.omen = null;
      return;
    }
    const post = omenPost(match);
    if (!post && !this.omen) return;
    this.post = post ?? { ...this.post, out: false, aim: null };
    this.omen ??= new BlasterView(this.scene, this.fx, this.post);
    this.omen.show(this.post);
    if (this.post.out && !this.post.aim && this.spokeIn !== match.round.index && this.omen.isUp()) {
      this.spokeIn = match.round.index;
      this.omen.remark(text().blaster.preparing);
    }
  }

  /** Una linea por blanco mientras apunta. La que un escudo tapa acaba en el, con la misma regla que el disparo. */
  private syncLines(match: MatchState, perch: Perch | null, animate: boolean): void {
    const from = this.shooter()?.muzzle();
    this.lines.forEach((line, i) => {
      const target = perch?.stage === 'aiming' ? perch.targets[i] : undefined;
      if (!perch || !target || !from) {
        line?.release();
        this.lines[i] = null;
        return;
      }
      const col = snipeEnd(match.plants[target.lane], BOARD.columns, target.col);
      this.lineOf(i, animate).sync(roofAimProgress(perch), from, { lane: target.lane, col }, col !== target.col);
    });
  }

  private lineOf(index: number, animate: boolean): AimLineView {
    return (this.lines[index] ??= new AimLineView(this.scene, this.fx, animate, ROOF_STAGE.thickness));
  }

  /** Anima un evento de las azoteas; true si era suyo. Asomarse y esconderse salen del estado. */
  roundEvent(event: RoundEvent): boolean {
    switch (event.type) {
      case 'roofGlinted':
        this.shooter()?.glinted(event.lane);
        return true;
      case 'roofFired':
        this.fired(event.shots);
        return true;
      case 'roofAimed':
      case 'roofHid':
        return true;
      case 'shout': {
        // Manda a su escolta (T-009) desde la azotea en la que este.
        const line = text().blaster.shouts[event.shout as 'escort'];
        if (!this.active || !line) return false;
        this.shooter()?.taunt(line);
        return true;
      }
      default:
        return false;
    }
  }

  private fired(shots: readonly RoofShot[]): void {
    const view = this.shooter();
    const from = view?.muzzle();
    shots.forEach(({ cell, hit }, i) => {
      if (from) this.lineOf(i, false).fire(from, cell, hit !== 'missed', hit === 'broken');
      this.lines[i] = null;
      if (hit === 'broken') this.broken(cell);
    });
    view?.fired();
    if (shots.length > 0) view?.remark(shots.some(({ hit }) => hit === 'napped') ? text().blaster.nap : text().blaster.miss);
  }

  /** La vista de Blaster: la de su combate o, antes, la que se pasea. */
  private shooter(): BlasterView | null {
    for (const view of this.enemies().values()) if (view instanceof BlasterView) return view;
    return this.omen;
  }

  /** Blaster antes de su combate, bajo un punto de la pantalla, para abrir su ficha. */
  touched(x: number, y: number): Touched[] {
    return this.omen?.contains(x, y) ? [{ target: { kind: 'omen' }, footY: this.omen.ground().y }] : [];
  }
}

/** Donde esta antes de su combate: apuntando, paseando o, si no toca, null. */
function omenPost(match: MatchState): BlasterPost | null {
  const { roof } = match.round;
  if (roof && roof.stage !== 'hidden') return { lane: roof.lane, out: true, aim: roof.stage === 'aiming' ? (roof.targets[0] ?? null) : null, rage: false };
  const stroll = roofStroll(match);
  if (!stroll) return null;
  const { strollEdgeMs } = ROOF_STAGE;
  return { lane: stroll.lane, out: stroll.ms > strollEdgeMs && stroll.ms < stroll.totalMs - strollEdgeMs, aim: null, rage: false };
}
