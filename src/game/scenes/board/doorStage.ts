/**
 * Las puertas en el cesped en la escena del tablero (T-093): `DoorStage` las lleva del estado a la pantalla, una vista por carril.
 * Marcadas, se mueven solas al sembrar o arrancar (`doorCell`); en el ataque se levantan, se abren un segundo antes de
 * su primera tropa y tiemblan al salir alguien; al acabar la ronda o al recolocar encima, dan un portazo. Va en `BossStages`.
 *
 * Tambien anima la pelea de Nimda (T-094): la puerta tiembla antes de que se asome y, cuando la pierde, se cierra con dos tablas; lo que
 * hace el, en su vista (`NimdaView`). En la ronda 7 aun no es un enemigo (`doorOmen`): aqui se le pinta asomado un momento.
 */
import type * as Phaser from 'phaser';
import { sfx } from '../../audio/sfx';
import { doorSlams } from '../../audio/cues';
import { panAt } from '../../audio/voices';
import { BOARD, NIMDA } from '../../config/balance';
import type { Cell } from '../../core/board';
import { enemyMaxHp, newEnemy, type Enemy } from '../../core/combat';
import { doorOmen, isAtDoor, type DoorFight, type DoorOmen } from '../../core/doorFight';
import { doorCell, doorsOpenAt, type Door } from '../../core/doors';
import type { MatchState } from '../../core/match';
import { outbreakScript } from '../../core/outbreaks';
import { roundScript, type RoundEvent } from '../../core/rounds';
import { BossBubble } from '../../view/bossBubble';
import { registerDoorTextures } from '../../view/doorTextures';
import { DoorView, type DoorPose } from '../../view/doorView';
import type { Effects } from '../../view/effects';
import type { EnemyView } from '../../view/enemyView';
import { NIMDA_LOOK, NimdaView } from '../../view/nimdaView';
import { text } from '../../../i18n';
import type { Touched } from './info';

export class DoorStage {
  private readonly views = new Map<number, DoorView>();
  private seen: readonly Door[] = [];
  private readonly active: boolean;
  /** Nimda asomado un momento en la ronda 7, y si ya se le vio salir (para que hable una vez cada vez). */
  private omen: NimdaView | null = null;
  private omenOut = false;
  private omenAt: Cell = { lane: 0, col: 0 };

  /** Las texturas, solo en un brote con puertas. Al cargar una partida a medias, salen ya como estaban. */
  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    private readonly enemies: () => ReadonlyMap<number, EnemyView>,
    match: MatchState,
  ) {
    this.active = outbreakScript(match.outbreak).rounds.some((round) => round.doors);
    if (this.active) registerDoorTextures(scene);
    this.sync(match, false);
  }

  /** En cada fotograma: cada puerta, en su casilla y como esta. La que ya no esta, se cierra. */
  sync(match: MatchState, animate = true): void {
    if (!this.active) return;
    const { doors } = match.round;
    // El portazo de una de Nimda ya lo piden sus eventos (`roundCues`).
    if (animate && doors !== this.seen && !match.enemies.some((enemy) => enemy.doorFight)) sfx.playCues(doorSlams(this.seen, doors));
    this.seen = doors;
    const standing = new Set<number>();
    for (const door of doors) {
      const cell = doorCell(match, door);
      if (!cell) continue;
      const pose = poseOf(match, door);
      standing.add(door.lane);
      const view = this.views.get(door.lane);
      // Una puerta ya levantada no vuelve a ser una marca: es la de la ronda siguiente, en el mismo carril.
      if (view && (pose !== 'marked' || view.isMarked())) {
        view.sync(cell, pose);
        continue;
      }
      view?.leave(animate);
      this.views.set(door.lane, new DoorView(this.scene, this.fx, cell, pose, animate));
    }
    for (const [lane, view] of this.views) {
      if (standing.has(lane)) continue;
      view.leave(animate);
      this.views.delete(lane);
    }
    this.syncOmen(match, animate);
  }

  /**
   * Nimda en la ronda 7: la puerta tiembla con sus ojos dentro, se asoma, lo dice y se mete. Su vista es la de siempre, con un enemigo que no
   * esta en la partida: ni recibe dano ni estorba.
   */
  private syncOmen(match: MatchState, animate: boolean): void {
    const now = doorOmen(match);
    const soon = now ?? doorOmen({ ...match, round: { ...match.round, elapsedMs: match.round.elapsedMs + NIMDA.warnMs } });
    if (soon && !this.omen) {
      this.omen = new NimdaView(this.scene, this.fx, omenEnemy(soon.cell, omenFight(now, soon)), false);
      this.omenOut = now !== null;
      if (!now && animate) this.knock(soon.cell);
    }
    if (!this.omen) return;
    if (soon) this.omenAt = soon.cell;
    this.omen.sync(omenEnemy(this.omenAt, omenFight(now, soon)));
    if (now && !this.omenOut) {
      this.omenOut = true;
      this.omen.taunt(text().nimda.preparing);
      this.views.get(now.cell.lane)?.used();
      if (animate) sfx.play('nimdaPeek', panAt(now.cell.col + 0.5, BOARD.columns));
    }
    if (!soon && this.omen.isInside()) {
      this.omen.vanish();
      this.omen = null;
    }
  }

  private knock(cell: Cell): void {
    this.views.get(cell.lane)?.knock(NIMDA.warnMs);
    sfx.play('nimdaKnock', panAt(cell.col + 0.5, BOARD.columns));
  }

  /** Anima un evento de las puertas o de la pelea en ellas; true si era suyo. Lo demas (marcarse, abrirse, moverse) sale del estado. */
  roundEvent(event: RoundEvent): boolean {
    switch (event.type) {
      case 'doorUsed':
        this.views.get(event.cell.lane)?.used();
        return true;
      case 'doorsMarked':
      case 'doorsRaised':
      case 'doorsOpened':
      case 'doorsClosed':
      case 'doorsMoved':
        return true;
      case 'doorKnocked':
        this.views.get(event.cell.lane)?.knock(NIMDA.warnMs);
        return true;
      case 'bossPeeked':
        this.views.get(event.cell.lane)?.used();
        return true;
      case 'bossSlipped':
        this.boss()?.slipped();
        return true;
      case 'doorSlammed':
        this.views.get(event.cell.lane)?.boardUp();
        this.views.delete(event.cell.lane);
        this.boss()?.slammed(event.left === 0);
        this.scene.cameras.main.shake(240, 0.005);
        return true;
      case 'bossAfoot':
        this.boss()?.cameOut();
        this.scene.cameras.main.shake(360, 0.006);
        return true;
      case 'shout':
        // Nimda manda a su escolta (T-009) desde detras de la puerta del centro: aun no se le ve.
        return this.active && this.shout(text().nimda.shouts[event.shout as 'escort']);
      default:
        return false;
    }
  }

  private shout(line: string | undefined): boolean {
    const door = this.views.get(Math.floor(BOARD.lanes / 2)) ?? [...this.views.values()][0];
    if (!door || !line) return false;
    door.knock(NIMDA.warnMs);
    const top = door.top();
    new BossBubble(this.scene, this.fx, line, NIMDA_LOOK.bubble, 2_400).follow(top.x, top.y);
    sfx.play('nimdaTalk', panAt(door.at().col + 0.5, BOARD.columns));
    return true;
  }

  private boss(): NimdaView | null {
    for (const view of this.enemies().values()) if (view instanceof NimdaView) return view;
    return null;
  }

  /** Las puertas bajo un punto de la pantalla, para abrir su ficha, y Nimda si se asoma en la ronda 7. */
  touched(x: number, y: number): Touched[] {
    const hits: Touched[] = [];
    if (this.omen && !this.omen.isInside() && this.omen.contains(x, y)) hits.push({ target: { kind: 'omen' }, footY: this.omen.ground().y });
    for (const view of this.views.values()) if (view.contains(x, y)) hits.push({ target: { kind: 'door', cell: view.at() }, footY: view.footScreenY() });
    return hits;
  }
}

/**
 * Marcada en la preparacion; en el ataque, levantada y, desde un segundo antes de su primera tropa, abierta de par en par. Las de Nimda
 * en su pelea se abren todas al salir el.
 */
function poseOf(match: MatchState, door: Door): DoorPose {
  if (door.stage === 'marked') return 'marked';
  const { groups, doors } = roundScript(match.outbreak, match.round.index);
  if (doors?.byBoss || match.enemies.some(isAtDoor)) return 'ajar';
  const at = doorsOpenAt(groups);
  return at !== null && match.round.elapsedMs >= at ? 'ajar' : 'raised';
}

/** Lo que le toca a Nimda en la ronda 7: asomado, a punto de asomarse (con los ojos en el hueco) o dentro. */
function omenFight(now: DoorOmen | null, soon: DoorOmen | null): DoorFight {
  const rest = { closed: 0, troopMs: 0, turns: 0 };
  if (now) return { ...rest, stage: 'peek', ms: now.totalMs - now.ms, stageMs: now.totalMs };
  return { ...rest, stage: 'away', ms: soon ? NIMDA.warnMs - soon.ms : NIMDA.awayMs, stageMs: NIMDA.awayMs };
}

/** El Nimda que solo se pinta: su id no es de nadie. */
function omenEnemy(cell: Cell, doorFight: DoorFight): Enemy {
  return { ...newEnemy(-1, 'nimda', cell.lane, cell.col + 0.5, enemyMaxHp('nimda'), 1, 1, null), doorFight };
}
