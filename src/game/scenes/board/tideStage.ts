/**
 * Code Red en la escena del tablero (T-089): `TideStage` lleva la marea del estado a la pantalla. Pone la orilla (`TideShore`), les
 * quita y les devuelve el color a las tropas al paso de su frente (`EnemyView.ebb`) y anima en la vista del jefe lo que cuentan los
 * eventos de la ronda: el aviso, el cambio, cada oleada y enfurecerse. Separado de `BoardScene.ts`, como `SmelterStage`.
 */
import type * as Phaser from 'phaser';
import type { MatchState } from '../../core/match';
import type { RoundEvent } from '../../core/rounds';
import { hasTide } from '../../core/tide';
import { CodeRedView } from '../../view/codeRedView';
import type { Effects } from '../../view/effects';
import type { EnemyView } from '../../view/enemyView';
import { TideShore } from '../../view/tideView';

export class TideStage {
  private readonly shore: TideShore;
  /** Las tropas que ahora se ven sin el color de la marea. */
  private readonly ebbed = new Set<number>();

  constructor(
    private readonly scene: Phaser.Scene,
    fx: Effects,
    private readonly views: () => ReadonlyMap<number, EnemyView>,
    match: MatchState,
  ) {
    this.shore = new TideShore(scene, fx);
    this.sync(match, false);
  }

  /** En cada fotograma. Al cargar una partida (`animate` en falso), todo sale ya como estaba. */
  sync(match: MatchState, animate = true): void {
    const { tide } = match.round;
    this.shore.sync(tide, animate);
    if (!tide) return;
    for (const enemy of match.enemies) {
      const view = this.views().get(enemy.id);
      if (!view) continue;
      if (hasTide(enemy.kind)) {
        if (!animate) this.boss()?.setTide(tide.stage === 'low');
        continue;
      }
      const low = this.shore.stageAt(enemy.x) === 'low';
      if (low === this.ebbed.has(enemy.id)) continue;
      view.ebb?.(low, animate);
      if (low) this.ebbed.add(enemy.id);
      else this.ebbed.delete(enemy.id);
    }
  }

  /** Anima un evento de la marea. Devuelve si era suyo: si no, lo anima la escena. */
  roundEvent(event: RoundEvent): boolean {
    switch (event.type) {
      case 'tideWarned':
        this.boss()?.warned();
        this.shore.warn();
        return true;
      case 'tideTurned':
        this.boss()?.turn(event.stage);
        if (event.stage === 'high') this.scene.cameras.main.shake(260, 0.003);
        return true;
      case 'tideWave':
        this.boss()?.called();
        this.shore.surge();
        return true;
      case 'tideEnraged':
        this.boss()?.enraged();
        this.scene.cameras.main.shake(320, 0.005);
        return true;
      default:
        return false;
    }
  }

  private boss(): CodeRedView | null {
    for (const view of this.views().values()) if (view instanceof CodeRedView) return view;
    return null;
  }
}
