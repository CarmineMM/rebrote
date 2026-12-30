/**
 * Lo que cae de arriba, en la escena del tablero (T-117): `FlyerStage` lleva las cargas de Dropper en el aire (`PayloadView`), con la
 * sombra de su casilla, desde el estado (`MatchState.payloads`), tambien al cargar la partida. Anima ademas que las suelta y que se
 * va. No decide nada: donde caen y a que le dan son reglas de `core/flyers.ts`.
 */
import type * as Phaser from 'phaser';
import { ENEMIES } from '../../config/balance';
import type { Cell } from '../../core/board';
import { isDefeated, type CombatEvent } from '../../core/combat';
import type { Payload } from '../../core/flyers';
import type { MatchState } from '../../core/match';
import type { Effects } from '../../view/effects';
import type { EnemyView } from '../../view/enemyView';
import { FLYER_KIND_DESIGN } from '../../view/flyers/catalog';
import { PayloadView } from '../../view/flyers/payloadView';

export class FlyerStage {
  private readonly falling = new Map<number, PayloadView>();

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    /** Las vistas de los enemigos: la que se va deja de estar. */
    private readonly views: () => Map<number, EnemyView>,
    match: MatchState,
    /** Lo sembrado en una casilla se encoge por el golpe. */
    private readonly hurt: (cell: Cell) => void,
  ) {
    this.sync(match);
  }

  /** En cada fotograma: cada carga, donde diga el estado. Las de una partida acabada se apagan. */
  sync(match: MatchState): void {
    const over = isDefeated(match) || match.round.phase === 'won';
    const alive = new Set<number>();
    for (const payload of over ? [] : match.payloads) {
      alive.add(payload.id);
      (this.falling.get(payload.id) ?? this.add(payload)).sync(payload);
    }
    for (const [id, view] of this.falling) {
      if (alive.has(id)) continue;
      view.release();
      this.falling.delete(id);
    }
  }

  /** Anima un evento de las que vuelan; true si era suyo. */
  combatEvent(event: CombatEvent): boolean {
    if (event.type === 'payloadDropped') {
      const view = this.views().get(event.enemyId);
      this.add(event.payload, view?.muzzle?.());
      view?.spat();
      return true;
    }
    if (event.type === 'payloadLanded') {
      this.falling.get(event.payloadId)?.land(event.hit || event.sheltered === true, event.sheltered);
      this.falling.delete(event.payloadId);
      if (event.hit) this.hurt(event.cell);
      return true;
    }
    if (event.type !== 'flewOff') return false;
    this.views().get(event.enemyId)?.escape();
    this.views().delete(event.enemyId);
    return true;
  }

  private add(payload: Payload, from?: { x: number; y: number }): PayloadView {
    const view = new PayloadView(this.scene, this.fx, payload, ENEMIES.dropper.fallMs, FLYER_KIND_DESIGN.dropper, from);
    this.falling.set(payload.id, view);
    return view;
  }
}
