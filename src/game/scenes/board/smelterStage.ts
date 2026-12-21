/**
 * Chernobyl en la escena del tablero (T-080): pinta la escoria y la casilla que brilla, y anima en su vista lo que cuentan sus
 * eventos. `SmelterStage` lleva lo del suelo (`SlagField`, y el charco del metal que escupio, `SpitPuddle`) desde el estado y,
 * en su vista, empezar a fundir, dejar una casilla fundida, forjar un Brick (saca su vista con lo que le pasa la escena),
 * enfurecerse y, desde T-085, escupir metal, que funda donde cayo y ponerse al rojo vivo. Separado de `BoardScene.ts`.
 */
import type * as Phaser from 'phaser';
import { CHERNOBYL } from '../../config/balance';
import type { Cell } from '../../core/board';
import type { CombatEvent, Enemy } from '../../core/combat';
import type { MatchState } from '../../core/match';
import { glowEtaMs, glowingCell, isMolten, smelts } from '../../core/smelter';
import { text } from '../../../i18n';
import { ChernobylView } from '../../view/chernobylView';
import type { Effects } from '../../view/effects';
import type { EnemyView } from '../../view/enemyView';
import { entityDepth, perspective } from '../../view/layout';
import { SpitPuddle, type MoltenSpit } from '../../view/moltenSpitView';
import { SlagField } from '../../view/slagView';

/** Donde va el rotulo "Casilla fundida" de una casilla: encima de su centro. Argumentos de `BoardLabel.show` tras las lineas. */
export function moltenLabelAt(cell: Cell): [number, number, number] {
  const foot = { x: cell.col + 0.5, y: cell.lane + 0.6 };
  const at = perspective.toScreen(foot);
  const cellWidth = perspective.cellWidthAt(foot);
  return [at.x, at.y - cellWidth * 0.7, cellWidth];
}

/** Lo que se dice al recolocar en `to`: con la disparadora encima y al soltarla. Una casilla fundida, ademas, se repara (0.30.17). */
export function relocateTexts(match: MatchState, to: Cell): { here: string; done: string } {
  const { board } = text();
  return isMolten(match, to) ? { here: board.repairHere, done: board.repaired } : { here: board.relocateHere, done: board.relocated };
}

export class SmelterStage {
  private readonly field: SlagField;
  private readonly puddle: SpitPuddle;

  private constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    private readonly views: () => ReadonlyMap<number, EnemyView>,
    private readonly spawn: (enemy: Enemy) => void,
    match: MatchState,
  ) {
    this.field = new SlagField(scene, fx);
    this.puddle = new SpitPuddle(scene, fx);
    this.sync(match, false);
  }

  /**
   * Siempre: la escoria solo sale con Chernobyl, pero no cuesta nada si no hay. `spawn` pone la vista de un enemigo nuevo
   * (el Brick que forja). Si se carga en mitad de la pelea, la escoria y la casilla que brilla ya salen pintadas.
   */
  static create(scene: Phaser.Scene, fx: Effects, views: () => ReadonlyMap<number, EnemyView>, match: MatchState, spawn: (enemy: Enemy) => void): SmelterStage {
    return new SmelterStage(scene, fx, views, spawn, match);
  }

  /** En cada fotograma: la escoria, la casilla que brilla y el metal que escupio (T-085) siguen al estado. */
  sync(match: MatchState, animate = true): void {
    const boss = match.enemies.find((e) => smelts(e.kind) && e.hp > 0);
    const glowing = boss ? glowingCell(boss, match.enemies, boss.id) : null;
    const eta = boss && glowing ? glowEtaMs(boss, match.enemies) : null;
    const pending = boss?.smelter?.spit ?? null;
    const spit: MoltenSpit | null = pending ? { cell: pending.cell, left: pending.ms / CHERNOBYL.spit.warnMs } : null;
    this.field.sync(match.slag, glowing, eta !== null && eta <= CHERNOBYL.glowStrongMs, spit?.cell ?? null, animate);
    this.puddle.sync(spit, animate);
  }

  /** Anima un evento de Chernobyl. Devuelve si era suyo: si no, lo anima la escena. */
  combatEvent(event: CombatEvent): boolean {
    switch (event.type) {
      case 'meltStarted':
        this.view(event.enemyId)?.meltStarted();
        return true;
      case 'cellMolten':
        this.view(event.enemyId)?.cellMolten(event.lost);
        return true;
      case 'guardForged': {
        // El Brick nuevo sale del suelo delante de el, entre chispas, y el lo dice con un martillazo.
        this.spawn(event.guard);
        this.view(event.enemyId)?.forged();
        const foot = { x: event.guard.x, y: event.guard.lane + 0.64 };
        const at = perspective.toScreen(foot);
        const width = perspective.cellWidthAt(foot);
        this.fx.glow(at.x, at.y - width * 0.3, width * 1.4, 0xff7a1a, entityDepth(at.y) + 1, 460);
        this.fx.ring(at.x, at.y - width * 0.3, width * 1.1, 0xffc24a, entityDepth(at.y) + 1, 340);
        this.fx.embers(at.x, at.y - width * 0.3, 8);
        return true;
      }
      case 'smelterEnraged':
        this.view(event.enemyId)?.enraged();
        this.scene.cameras.main.shake(320, 0.005);
        return true;
      // T-085: el metal escupido vuela (la casilla al rojo y el charco salen del estado) y funde donde cayo, como `cellMolten`;
      // lo que se pierda llega aparte (`plantDestroyed`).
      case 'spitThrown':
        this.view(event.enemyId)?.spitMetal(event.cell);
        return true;
      case 'spitLanded':
        this.view(event.enemyId)?.spitLanded(event.lost);
        this.scene.cameras.main.shake(160, 0.003);
        return true;
      case 'smelterRushing':
        this.view(event.enemyId)?.rushing();
        this.scene.cameras.main.shake(280, 0.004);
        return true;
      default:
        return false;
    }
  }

  private view(id: number): ChernobylView | null {
    const view = this.views().get(id);
    return view instanceof ChernobylView ? view : null;
  }
}
