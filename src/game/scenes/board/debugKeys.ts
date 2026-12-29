/**
 * Atajos de teclado del tablero, solo en desarrollo (T-116, antes en `BoardScene.ts`): prueba de rendimiento, saltar de ronda, moneda y
 * soltar tropas (`bindDebugKeys`). Lo que da cada tecla, en `DEBUG` (`look.ts`).
 */
import type * as Phaser from 'phaser';
import { BOARD } from '../../config/balance';
import type { Cell } from '../../core/board';
import { spawnEnemy, type Enemy, type EnemyKind } from '../../core/combat';
import { plantAt, type MatchState, type Plant } from '../../core/match';
import { roundCount } from '../../core/outbreaks';
import { createRound } from '../../core/rounds';
import { rollRunners } from '../../core/runners';
import { SCENERY } from '../../view/layout';
import { DEBUG } from './look';
import { stressMatch } from './stress';

/** Lo que los atajos necesitan de la escena. */
export interface DebugHooks {
  match(): MatchState;
  setMatch(match: MatchState): void;
  /** Con la partida acabada no hacen nada. */
  over(): boolean;
  credit(amount: number): void;
  cellAt(x: number, y: number): Cell | null;
  addEnemy(enemy: Enemy): void;
  addPlant(cell: Cell, plant: Plant): void;
  cancelDrag(): void;
  refreshHighlight(): void;
  /** Ya se esta en la ronda `index`: avisa de lo que trae y manda la ronda al HUD. */
  roundSkipped(index: number): void;
}

export function bindDebugKeys(scene: Phaser.Scene, hooks: DebugHooks): void {
  const on = (key: string, act: () => void) => scene.input.keyboard?.on(`keydown-${key}`, () => !hooks.over() && act());
  /** Suelta uno de `kinds` cada vez, por turnos, por el agujero del carril del puntero (el del centro si no esta sobre el tablero). */
  const spawner = (kinds: readonly EnemyKind[]) => {
    let next = 0;
    return () => {
      const pointer = scene.input.activePointer;
      const lane = hooks.cellAt(pointer.worldX, pointer.worldY)?.lane ?? Math.floor(BOARD.lanes / 2);
      const match = spawnEnemy(hooks.match(), kinds[next], lane, SCENERY.holeX);
      hooks.setMatch(match);
      hooks.addEnemy(match.enemies[match.enemies.length - 1]);
      next = (next + 1) % kinds.length;
    };
  };

  // H: prueba de rendimiento de T-002 (medir con "Mostrar FPS" en Ajustes).
  on('H', () => stressTest(hooks));
  // N: salta a la preparacion de la ronda siguiente; M: da moneda (T-007, para probar las rondas).
  on('N', () => skipRound(hooks));
  on('M', () => hooks.credit(DEBUG.coins));
  // J: suelta un juglar; K: un copion (gusano, acorazado y escupidor, por turnos), en el carril del puntero (T-025).
  on('J', spawner([DEBUG.minstrel]));
  on('K', spawner(DEBUG.copycats));
  // L: suelta un Lurker (base, escupidor y acorazado, por turnos); S: un Skipper, en el carril del puntero (T-038).
  on('L', spawner(DEBUG.lurkers));
  on('S', spawner([DEBUG.skipper]));
  // D: suelta una Dropper (T-117), que cruza el carril del puntero por arriba.
  on('D', spawner([DEBUG.dropper]));
}

/** Pasa a la preparacion de la ronda siguiente sin esperar; los enemigos que hubiera siguen ahi. */
function skipRound(hooks: DebugHooks): void {
  const match = hooks.match();
  const next = match.round.index + 1;
  if (next >= roundCount(match.outbreak)) return;
  hooks.setMatch(rollRunners({ ...match, round: createRound(match.outbreak, next) }, next));
  hooks.cancelDrag();
  hooks.roundSkipped(next);
  hooks.refreshHighlight();
}

/** Siembra gratis las 4 primeras columnas (20 plantas) y suelta 60 gusanos con mucha vida (`stressMatch`). */
function stressTest(hooks: DebugHooks): void {
  // Siembra en casillas que un arrastre a medias daria por vacias.
  hooks.cancelDrag();
  const stress = stressMatch(hooks.match());
  hooks.setMatch(stress.match);
  stress.sown.forEach((cell) => hooks.addPlant(cell, plantAt(stress.match, cell) as Plant));
  stress.spawned.forEach((enemy) => hooks.addEnemy(enemy));
  hooks.refreshHighlight();
}
