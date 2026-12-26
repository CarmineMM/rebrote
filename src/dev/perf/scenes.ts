/**
 * Como se monta y se mide cada escena fija de la prueba de rendimiento (T-060) sobre la partida de verdad. Siembra,
 * enemigos, minas, granada y velocidad con las mismas reglas y vistas del juego (`BoardScene`), y la portada y el refugio
 * tal como salen del menu. Cada una devuelve las cuentas de su medida (`FrameMeter`).
 */
import type * as Phaser from 'phaser';
import { BOARD } from '../../game/config/balance';
import { enemyMaxHp, spawnEnemy, type Enemy, type EnemyKind } from '../../game/core/combat';
import type { Cell } from '../../game/core/board';
import { cardCost, earn, mineAt, plantAt, playCard, sownAt, type MatchState, type Mine, type Plant } from '../../game/core/match';
import { roundCount, type OutbreakId } from '../../game/core/outbreaks';
import { createRound, roundScript } from '../../game/core/rounds';
import { EventBus, GameEvents } from '../../game/EventBus';
import { STRESS } from '../../game/scenes/board/look';
import type { SceneStats } from './stats';

/** Lo que la prueba usa de la escena del tablero (metodos privados incluidos: es una prueba de desarrollo). */
export interface BoardRig extends Phaser.Scene {
  match: MatchState;
  stressTest(): void;
  addWormView(enemy: Enemy, emerge: boolean): void;
  addPlantView(cell: Cell, plant: Plant, sprout: boolean): void;
  addMineView(cell: Cell, mine: Mine, sprout: boolean): void;
  tryGrenade(cell: Cell): void;
  refreshHighlight(): void;
}

export interface PerfRig {
  /** La escena del tablero, si la escena de la prueba juega en el. */
  readonly board: BoardRig | null;
  /** Espera en tiempo real. */
  wait(ms: number): Promise<void>;
  /** Mide `ms` en tiempo real; `at` hace cosas a mitad de la medida (ms desde que empieza). */
  measure(ms: number, at?: ReadonlyArray<readonly [number, () => void]>): Promise<SceneStats>;
  /** Notas de la pasada (lo que habia en pantalla al medir). */
  note(text: string): void;
}

/** La preparacion de la ronda no acaba mientras se mide: no salen enemigos del guion. */
function freezePrep(board: BoardRig): void {
  board.match = { ...board.match, round: { ...board.match.round, phase: 'prep', prepMs: 3_600_000 } };
}

/** Ataque sin guion: ya salio todo lo de la ronda `index`, solo hay lo que siembra la prueba (la granada pide ataque). */
function attackWithoutScript(board: BoardRig, outbreak: OutbreakId, index: number): void {
  const groups = roundScript(outbreak, index).groups.length;
  board.match = { ...board.match, round: { ...createRound(outbreak, index), phase: 'attack', prepMs: 0, released: groups } };
}

/** Las cuatro primeras columnas de disparadoras, gratis, como la prueba H. */
function sowShooters(board: BoardRig): void {
  for (let lane = 0; lane < BOARD.lanes; lane++) {
    for (let col = 0; col < STRESS.plantColumns; col++) {
      const cell = { lane, col };
      if (sownAt(board.match, cell)) continue;
      board.match = playCard(earn(board.match, cardCost('shooter', board.match.upgrades)), 'shooter', cell);
      board.addPlantView(cell, plantAt(board.match, cell) as Plant, true);
    }
  }
}

/** Saca `count` enemigos de `kinds` por turnos, repartidos por los carriles desde `fromX`. */
function spawnTroops(board: BoardRig, kinds: readonly EnemyKind[], count: number, options: { fromX: number; gap: number; level: number; hpFactor: number }): void {
  for (let i = 0; i < count; i++) {
    const kind = kinds[i % kinds.length];
    const lane = i % BOARD.lanes;
    const x = options.fromX + Math.floor(i / BOARD.lanes) * options.gap;
    board.match = spawnEnemy(board.match, kind, lane, x, enemyMaxHp(kind, options.level) * options.hpFactor, 1, options.level);
    board.addWormView(board.match.enemies[board.match.enemies.length - 1], true);
  }
  board.refreshHighlight();
}

/** Las tropas de los brotes 1 a 3 que reclutan Morris y Michelangelo. */
const TROOPS: readonly EnemyKind[] = ['worm', 'spitter', 'armored', 'copycat', 'copycatArmored', 'copycatSpitter', 'lurker', 'lurkerArmored', 'lurkerSpitter', 'minstrel', 'skipper'];
const BOOT_TROOPS: readonly EnemyKind[] = ['copycat', 'copycatArmored', 'copycatSpitter', 'lurker', 'lurkerArmored', 'lurkerSpitter', 'minstrel', 'skipper'];

/** Espera tras montar la escena antes de medir: que acaben de salir del suelo. */
const SETTLE_MS = 2000;

type Setup = (rig: PerfRig, ms: number) => Promise<SceneStats>;

/**
 * El tablero de la prueba, con vidas de sobra: si los enemigos llegan a la casa y se pierde, la pantalla de derrota tapa el
 * tablero y el combate se para a mitad de la medida (pasaba en E2). Los corazones del HUD se ven igual: llenos.
 */
const need = (rig: PerfRig): BoardRig => {
  if (!rig.board) throw new Error('La escena necesita el tablero');
  rig.board.match = { ...rig.board.match, lives: 1_000_000 };
  return rig.board;
};

const stress: Setup = async (rig, ms) => {
  const board = need(rig);
  freezePrep(board);
  board.stressTest();
  await rig.wait(SETTLE_MS);
  return rig.measure(ms);
};

/** Cuarenta de `kind` frente a veinte disparadoras: la misma escena para comparar lo que cuesta pintar una tropa u otra. */
const forty =
  (kind: EnemyKind): Setup =>
  async (rig, ms) => {
    const board = need(rig);
    freezePrep(board);
    sowShooters(board);
    spawnTroops(board, [kind], 40, { fromX: STRESS.fromX, gap: STRESS.gap, level: 1, hpFactor: STRESS.hpFactor });
    await rig.wait(SETTLE_MS);
    const stats = await rig.measure(ms);
    rig.note(`${board.match.enemies.length} enemigos al acabar`);
    return stats;
  };

export const SETUPS: Record<string, Setup> = {
  E1: stress,

  E2: async (rig, ms) => {
    const board = need(rig);
    // La ronda de Morris en el ataque, justo antes de que salga el (MR-01): su escolta ya no sale, el si, y luego sus gusanos.
    const last = roundCount('morris') - 1;
    const bossGroup = roundScript('morris', last).groups.findIndex((group) => group.kind === 'morris');
    const bossAt = roundScript('morris', last).groups[bossGroup].atMs;
    board.match = { ...board.match, round: { ...createRound('morris', last), phase: 'attack', prepMs: 0, elapsedMs: bossAt - 500, released: bossGroup } };
    sowShooters(board);
    spawnTroops(board, TROOPS, 59, { fromX: 4, gap: 0.45, level: 5, hpFactor: STRESS.hpFactor });
    await rig.wait(SETTLE_MS + 1000);
    rig.note(`sobrecarga ${board.match.overload ? 'encendida' : 'apagada'}, ${board.match.enemies.length} enemigos`);
    return rig.measure(ms);
  },

  E3: async (rig, ms) => {
    const board = need(rig);
    freezePrep(board);
    sowShooters(board);
    await rig.wait(SETTLE_MS);
    // Las tropas salen a mitad de la medida: la primera vez de cada una es cuando se tine (`variantTexture`).
    const stats = await rig.measure(ms, [[1000, () => spawnTroops(board, BOOT_TROOPS, 40, { fromX: 6, gap: 0.4, level: 3, hpFactor: STRESS.hpFactor })]]);
    rig.note(`${board.match.enemies.filter((enemy) => enemy.variant).length} tropas teñidas`);
    return stats;
  },

  E4: async (rig, ms) => {
    const board = need(rig);
    // En la preparacion hasta medir: un ataque sin nadie acabaria la ronda antes de que salga el grupo.
    freezePrep(board);
    const mines: Cell[] = [0, 1, 2, 3, 4].map((lane) => ({ lane, col: 5 })).concat([{ lane: 2, col: 6 }]);
    for (const cell of mines) {
      board.match = playCard(earn(board.match, cardCost('fire', board.match.upgrades)), 'fire', cell);
      board.addMineView(cell, mineAt(board.match, cell) as Mine, true);
    }
    await rig.wait(SETTLE_MS);
    // El grupo sale encima de las minas y la granada cae en medio: todo explota seguido dentro de la medida.
    const stats = await rig.measure(ms, [
      [
        0,
        () => {
          attackWithoutScript(board, 'morris', 0);
          spawnTroops(board, ['worm'], 40, { fromX: 6.1, gap: 0.2, level: 1, hpFactor: 1 });
        },
      ],
      [400, () => board.tryGrenade({ lane: 2, col: 7 })],
    ]);
    rig.note(`${board.match.enemies.length} enemigos al acabar`);
    return stats;
  },

  E5: async (rig, ms) => {
    const board = need(rig);
    freezePrep(board);
    sowShooters(board);
    spawnTroops(board, ['worm'], STRESS.enemies, { fromX: STRESS.fromX, gap: STRESS.gap, level: 10, hpFactor: STRESS.hpFactor });
    await rig.wait(SETTLE_MS);
    return rig.measure(ms);
  },

  E6: async (rig, ms) => {
    EventBus.emit(GameEvents.speedChanged, 2);
    return stress(rig, ms);
  },

  E7a: async (rig, ms) => rig.measure(ms),
  E7b: async (rig, ms) => rig.measure(ms),

  E8: forty('worm'),
  E9: forty('capper'),
};
