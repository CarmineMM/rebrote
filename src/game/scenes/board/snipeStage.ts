/**
 * Los que apuntan de lejos, en la escena del tablero (T-108): `SnipeStage` lleva la linea de luz (`AimLineView`) de cada Spotter que
 * apunta, desde el estado (`Enemy.aim`), tambien al cargar la partida, y anima su disparo. No decide nada: a que casilla apunta y
 * quien para el disparo son reglas de `core/snipe.ts`.
 */
import type * as Phaser from 'phaser';
import { ENEMIES } from '../../config/balance';
import type { Cell } from '../../core/board';
import { isDefeated, type CombatEvent } from '../../core/combat';
import type { MatchState } from '../../core/match';
import { aimProgress, snipeEnd } from '../../core/snipe';
import { AimLineView } from '../../view/aimLineView';
import type { Effects } from '../../view/effects';
import type { EnemyView } from '../../view/enemyView';

export class SnipeStage {
  private readonly lines = new Map<number, AimLineView>();

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    private readonly views: () => ReadonlyMap<number, EnemyView>,
    match: MatchState,
    /** Lo sembrado en una casilla se encoge por el golpe. */
    private readonly hurt: (cell: Cell) => void,
  ) {
    this.sync(match, false);
  }

  /** En cada fotograma: una linea por cada uno que apunta. La del que cayo, o la de una partida perdida, se apaga. */
  sync(match: MatchState, animate = true): void {
    const aiming = new Set<number>();
    for (const enemy of isDefeated(match) ? [] : match.enemies) {
      const stats = ENEMIES[enemy.kind];
      const from = this.views().get(enemy.id)?.muzzle?.();
      if (enemy.aim === null || stats.attack !== 'snipe' || !from) continue;
      aiming.add(enemy.id);
      const col = snipeEnd(match.plants[enemy.lane], enemy.x, enemy.aim.col);
      this.lineOf(enemy.id, animate).sync(aimProgress(enemy, stats.aimMs), from, { lane: enemy.lane, col }, col !== enemy.aim.col);
    }
    for (const [id, line] of this.lines) {
      if (aiming.has(id)) continue;
      line.release();
      this.lines.delete(id);
    }
  }

  /** Anima un evento de los que apuntan; true si era suyo. */
  combatEvent(event: CombatEvent): boolean {
    // Al empezar a apuntar no hace falta nada: la linea sale del estado.
    if (event.type === 'aimed') return true;
    if (event.type !== 'sniped') return false;
    const view = this.views().get(event.enemyId);
    const from = view?.muzzle?.();
    if (from) this.lineOf(event.enemyId, false).fire(from, event.cell, event.hit, event.blocked);
    this.lines.delete(event.enemyId);
    view?.spat();
    if (event.hit) this.hurt(event.cell);
    return true;
  }

  private lineOf(id: number, animate: boolean): AimLineView {
    const known = this.lines.get(id);
    if (known) return known;
    const line = new AimLineView(this.scene, this.fx, animate);
    this.lines.set(id, line);
    return line;
  }
}
