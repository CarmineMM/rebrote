/**
 * Las puertas en el cesped en la escena del tablero (T-093): `DoorStage` las lleva del estado a la pantalla, una vista por carril.
 * Marcadas, se mueven solas al sembrar o arrancar (`doorCell`); en el ataque se levantan, se abren un segundo antes de
 * su primera tropa y tiemblan al salir alguien; al acabar la ronda o al recolocar encima, dan un portazo. Va en `BossStages`.
 */
import type * as Phaser from 'phaser';
import { sfx } from '../../audio/sfx';
import { doorSlams } from '../../audio/cues';
import { doorCell, doorsOpenAt, type Door } from '../../core/doors';
import type { MatchState } from '../../core/match';
import { outbreakScript } from '../../core/outbreaks';
import { roundScript, type RoundEvent } from '../../core/rounds';
import { registerDoorTextures } from '../../view/doorTextures';
import { DoorView, type DoorPose } from '../../view/doorView';
import type { Effects } from '../../view/effects';
import type { Touched } from './info';

export class DoorStage {
  private readonly views = new Map<number, DoorView>();
  private seen: readonly Door[] = [];
  private readonly active: boolean;

  /** Las texturas, solo en un brote con puertas. Al cargar una partida a medias, salen ya como estaban. */
  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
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
    if (animate && doors !== this.seen) sfx.playCues(doorSlams(this.seen, doors));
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
  }

  /** Anima un evento de las puertas; true si era suyo. Lo demas (marcarse, levantarse, abrirse, cerrarse) sale del estado. */
  roundEvent(event: RoundEvent): boolean {
    switch (event.type) {
      case 'doorUsed':
        this.views.get(event.cell.lane)?.used();
        return true;
      case 'doorsMarked':
      case 'doorsRaised':
      case 'doorsOpened':
      case 'doorsClosed':
        return true;
      default:
        return false;
    }
  }

  /** Las puertas bajo un punto de la pantalla, para abrir su ficha. */
  touched(x: number, y: number): Touched[] {
    const hits: Touched[] = [];
    for (const view of this.views.values()) if (view.contains(x, y)) hits.push({ target: { kind: 'door', cell: view.at() }, footY: view.footScreenY() });
    return hits;
  }
}

/** Marcada en la preparacion; en el ataque, levantada y, desde un segundo antes de su primera tropa, abierta de par en par. */
function poseOf(match: MatchState, door: Door): DoorPose {
  if (door.stage === 'marked') return 'marked';
  const at = doorsOpenAt(roundScript(match.outbreak, match.round.index).groups);
  return at !== null && match.round.elapsedMs >= at ? 'ajar' : 'raised';
}
