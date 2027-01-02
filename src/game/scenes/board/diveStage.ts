/**
 * Los picados de Slammer y de sus copias en la escena del tablero (T-123): `DiveStage`, que va en `BossStages`.
 *
 * Pone la sombra de cada casilla a la que se lanzan y les dice a que altura los para el paraguas, desde el estado (`Enemy.dive`), tambien al cargar
 * la partida. Anima en que acaba cada uno, pone en el tablero la copia que sale y, en la ronda en que se prepara, lo ensena cruzando el cielo
 * (`slammerPass`).
 *
 * No decide nada: a quien se lanza, que pasa al caer y cuanto se queda en el suelo son reglas de `core/diveFight.ts`.
 */
import type * as Phaser from 'phaser';
import { sfx } from '../../audio/sfx';
import { slammerFlies, slammerRage } from '../../audio/cuesSlammer';
import { isCutShort } from '../../core/ambush';
import type { Cell } from '../../core/board';
import { isDefeated, type CombatEvent, type Enemy } from '../../core/combat';
import { diveProgress, slammerPass, type SlammerPass } from '../../core/diveFight';
import { isFiringPiece } from '../../core/gadgets';
import type { MatchState } from '../../core/match';
import { mountOf } from '../../core/mounts';
import type { Effects } from '../../view/effects';
import type { EnemyView } from '../../view/enemyView';
import { DiveMark } from '../../view/slammer/diveFx';
import { SlammerFlyby } from '../../view/slammer/slammerFlyby';
import { SLAMMER_LOOK, SlammerView } from '../../view/slammer/slammerView';
import { umbrellaSpot } from '../../view/umbrella/spots';

/** Lo que sube la copa por encima de su borde, donde rebota: en unidades del dibujo, 160 por casilla. */
const CANOPY_TOP = 30;

export class DiveStage {
  private readonly marks = new Map<number, DiveMark>();
  private passing: SlammerPass | null = null;
  private before: Enemy | null = null;
  private flyby: { readonly index: number; readonly view: SlammerFlyby } | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    private readonly views: () => ReadonlyMap<number, EnemyView>,
    match: MatchState,
    private readonly spawn: (enemy: Enemy, emerge?: boolean) => void,
    /** Lo sembrado en una casilla se encoge por el golpe. */
    private readonly hurt: (cell: Cell) => void,
  ) {
    this.passing = slammerPass(match);
    this.sync(match);
  }

  /** En cada fotograma: una sombra por cada uno que cae. Las de una partida acabada se apagan. */
  sync(match: MatchState): void {
    const boss = match.enemies.find((enemy) => enemy.kind === 'slammer') ?? null;
    sfx.playCues(slammerRage(this.before, boss));
    this.before = boss;
    const over = isDefeated(match) || isCutShort(match) || match.round.phase === 'won';
    const falling = new Set<number>();
    for (const { id, kind, dive } of over ? [] : match.enemies) {
      if (dive?.stage !== 'diving' || !dive.target) continue;
      falling.add(id);
      let mark = this.marks.get(id);
      if (!mark) this.marks.set(id, (mark = new DiveMark(this.scene, dive.target, kind === 'slammerCopy')));
      mark.sync(diveProgress(dive));
      const view = this.views().get(id);
      if (view instanceof SlammerView) view.setFloor(shelterHeight(match, dive.target));
    }
    for (const [id, mark] of this.marks) {
      if (falling.has(id)) continue;
      mark.release();
      this.marks.delete(id);
    }
    this.syncFlyby(match);
  }

  private syncFlyby(match: MatchState): void {
    const pass = slammerPass(match);
    sfx.playCues(slammerFlies(this.passing, pass));
    this.passing = pass;
    if (this.flyby && this.flyby.index !== pass?.index) {
      this.flyby.view.release();
      this.flyby = null;
    }
    if (!pass) return;
    this.flyby ??= { index: pass.index, view: new SlammerFlyby(this.scene, this.fx, pass) };
    this.flyby.view.sync(pass);
  }

  /** Anima un evento de sus picados; true si era suyo. */
  combatEvent(event: CombatEvent): boolean {
    switch (event.type) {
      case 'diveWarned':
        return true;
      case 'dived': {
        this.viewOf(event.enemyId)?.struck(event.hit);
        if (event.hit === 'hurt') this.hurt(event.cell);
        if (event.hit === 'crushed') this.scene.cameras.main.shake(160, 0.0035);
        if (event.copy) this.spawn(event.copy);
        return true;
      }
      case 'diveDowned':
        this.viewOf(event.enemyId)?.knocked();
        return true;
      case 'diveRose':
        this.viewOf(event.enemyId)?.rose();
        return true;
      default:
        return false;
    }
  }

  private viewOf(id: number): SlammerView | null {
    const view = this.views().get(id);
    return view instanceof SlammerView ? view : null;
  }
}

/** A que altura, en casillas, lo para el paraguas de `cell`. Sin el, el suelo. */
function shelterHeight(match: MatchState, { lane, col }: Cell): number {
  const sown = match.plants[lane][col];
  return isFiringPiece(sown) && mountOf(sown) ? (umbrellaSpot(sown).up + CANOPY_TOP) / SLAMMER_LOOK.unitsPerCell : 0;
}
