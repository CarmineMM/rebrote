/**
 * Los jefes que ponen algo suyo en el tablero (T-089): `BossStages` los junta para que la escena les pase el estado y los eventos.
 * Son la escoria de Chernobyl (`SmelterStage`), la marea de Code Red (`TideStage`) y las puertas de Nimda, con su pelea (`DoorStage`,
 * T-093 y T-094). Los que duermen en el tablero (Michelangelo y Melissa) van aparte, en `sleepers.ts`.
 */
import type * as Phaser from 'phaser';
import type { CombatEvent, Enemy } from '../../core/combat';
import type { MatchState } from '../../core/match';
import type { RoundEvent } from '../../core/rounds';
import type { Effects } from '../../view/effects';
import type { EnemyView } from '../../view/enemyView';
import { DoorStage } from './doorStage';
import type { Touched } from './info';
import { SmelterStage } from './smelterStage';
import { TideStage } from './tideStage';

export class BossStages {
  private constructor(
    private readonly smelter: SmelterStage,
    private readonly tide: TideStage,
    private readonly doors: DoorStage,
  ) {}

  /** Siempre: lo suyo solo sale con cada jefe, pero no cuesta nada si no esta. Al cargar en mitad de la pelea, sale ya puesto. */
  static create(scene: Phaser.Scene, fx: Effects, views: () => ReadonlyMap<number, EnemyView>, match: MatchState, spawn: (enemy: Enemy) => void): BossStages {
    return new BossStages(SmelterStage.create(scene, fx, views, match, spawn), new TideStage(scene, fx, views, match), new DoorStage(scene, fx, views, match));
  }

  sync(match: MatchState): void {
    this.smelter.sync(match);
    this.tide.sync(match);
    this.doors.sync(match);
  }

  /** Anima un evento del combate si es de uno de ellos. */
  combatEvent(event: CombatEvent): boolean {
    return this.smelter.combatEvent(event);
  }

  /** Anima un evento de la ronda si es de uno de ellos. */
  roundEvent(event: RoundEvent): boolean {
    return this.tide.roundEvent(event) || this.doors.roundEvent(event);
  }

  /** Lo suyo que tiene ficha bajo un punto de la pantalla: las puertas y Nimda cuando se asoma en la ronda 7. */
  touched(x: number, y: number): Touched[] {
    return this.doors.touched(x, y);
  }
}
