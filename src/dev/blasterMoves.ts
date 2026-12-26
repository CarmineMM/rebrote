/**
 * La pelea de Blaster en la escena "Movimientos" del catalogo de jefes (T-110). `BlasterMoves` lleva sus azoteas, sus disparos y lo que se
 * duerme con las reglas de verdad (`stepRoof`) y con lo que las pinta en la partida (`RoofStage`), sin partida alrededor. Quieto, se queda
 * asomado para probarle golpes y efectos; los botones lo esconden, lo cambian de azotea, le hacen dar un turno entero o lo pasean como en la
 * ronda 6. El muro que se rompe vuelve a los pocos segundos. Lo usa `bossLabScenes.ts`.
 */
import type * as Phaser from 'phaser';
import { BLASTER, BOARD } from '../game/config/balance';
import type { Cell } from '../game/core/board';
import { enemyMaxHp, type Enemy } from '../game/core/combat';
import { createPlant, createWall, type MatchState, createMatch } from '../game/core/match';
import { canNap, wearNap } from '../game/core/nap';
import { roundCount } from '../game/core/outbreaks';
import { enterRoof, isRoofEnraged, stepRoof, type PerchStage } from '../game/core/roofFight';
import { roundScript } from '../game/core/rounds';
import { RoofStage } from '../game/scenes/board/roofStage';
import { BlasterView } from '../game/view/blasterView';
import type { Effects } from '../game/view/effects';
import type { PlantView } from '../game/view/plantView';
import type { WallView } from '../game/view/wallView';
import type { BossAction, LabBossView } from './bossLabKit';

const LAST = roundCount('blaster') - 1;
/** La ronda 6: pasea por dos azoteas y dispara a los 30 s. */
const OMEN = { round: LAST - 2, fromMs: 20_500, toMs: 36_000 } as const;
/** Lo que tarda en volver a crecer un muro roto. */
const REGROW_MS = 2_600;

/** Lo sembrado en la escena, con las claves de sus vistas. */
export interface BlasterYard {
  readonly shooters: ReadonlyMap<number, PlantView>;
  readonly shooterKey: (cell: Cell) => number;
  readonly walls: Map<number, WallView>;
  readonly wallCol: number;
  readonly growWall: (lane: number) => WallView;
}

export class BlasterMoves {
  private match: MatchState;
  private readonly stage: RoofStage;
  private omenEnds: (() => void) | null = null;
  /** Quieto en su etapa: los turnos no corren. */
  private held = true;
  /** Donde se asoma en cuanto pase un momento escondido. */
  private pending: { readonly lane: number; readonly at: number } | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    fx: Effects,
    private readonly view: () => LabBossView | null,
    private readonly yard: BlasterYard,
  ) {
    const start = createMatch(0, LAST, 'blaster');
    const plants = start.plants.map((row, lane) =>
      row.map((sown, col) => (col === yard.wallCol && yard.walls.has(lane) ? createWall() : yard.shooters.has(yard.shooterKey({ lane, col })) ? createPlant() : sown)),
    );
    this.match = { ...start, plants, round: { ...start.round, phase: 'attack' } };
    this.stage = new RoofStage(
      scene,
      fx,
      () => {
        const boss = this.view();
        return new Map(boss instanceof BlasterView ? [[0, boss]] : []);
      },
      this.match,
      (cell) => yard.shooters.get(yard.shooterKey(cell)),
      (cell) => this.breakWall(cell),
    );
  }

  private breakWall({ lane }: Cell): void {
    this.yard.walls.get(lane)?.die();
    this.yard.walls.delete(lane);
    this.scene.time.delayedCall(REGROW_MS, () => {
      this.yard.walls.set(lane, this.yard.growWall(lane));
      this.match = { ...this.match, plants: this.match.plants.map((row, l) => (l === lane ? row.map((sown, col) => (col === this.yard.wallCol ? createWall() : sown)) : row)) };
    });
  }

  private put(index: number, elapsedMs: number): void {
    this.match = { ...this.match, enemies: [], round: { ...this.match.round, index, elapsedMs, roof: null } };
  }

  /** Empieza la pelea, asomado y quieto en la azotea del centro. */
  enter(): Enemy {
    this.put(LAST, 0);
    this.match = enterRoof(this.match);
    this.held = true;
    return this.at(this.match.enemies[0], 'spent', this.match.enemies[0].lane);
  }

  /** Ya no esta: cayo, se escapo o va a empezar otra cosa. */
  leave(): void {
    // La ultima ronda con el jefe ya fuera del guion: si no, se le veria pasear.
    this.match = { ...this.match, enemies: [], round: { ...this.match.round, index: 0, roof: null } };
  }

  /** Como en la ronda 6: pasea por las azoteas y dispara una vez, sin que se le pueda dar. Al acabar, `then`. */
  omen(then: () => void): void {
    this.put(OMEN.round, OMEN.fromMs);
    this.omenEnds = then;
  }

  /** En cada fotograma sin el en el tablero: las azoteas, lo que duerme y, si toca, la ronda 6. */
  idle(delta: number): void {
    this.wear(delta);
    if (this.omenEnds) {
      const { round } = this.match;
      const elapsedMs = round.elapsedMs + delta;
      const step = stepRoof({ ...this.match, round: { ...round, elapsedMs } }, delta, roundScript('blaster', OMEN.round).roofShots ?? [], elapsedMs);
      this.match = step.state;
      for (const event of step.events) this.stage.roundEvent(event);
      if (elapsedMs > OMEN.toMs) {
        const then = this.omenEnds;
        this.omenEnds = null;
        then();
        return;
      }
    }
    this.stage.sync(this.match);
  }

  /** Avanza su turno con las reglas del juego y anima lo que pasa. Al esconderse, vuelve a asomarse y se queda quieto. */
  step(enemy: Enemy, delta: number): Enemy {
    this.wear(delta);
    let next = this.settle(enemy);
    if (!this.held) {
      const step = stepRoof({ ...this.match, enemies: [enemy] }, delta, [], 0);
      this.match = step.state;
      for (const event of step.events) this.stage.roundEvent(event);
      next = this.match.enemies[0];
      if (step.events.some((event) => event.type === 'roofHid')) this.moveTo(next.lane);
    }
    this.match = { ...this.match, enemies: [next] };
    this.stage.sync(this.match);
    return next;
  }

  /** Lo dormido se despierta solo, como en el ataque. */
  private wear(delta: number): void {
    this.match = { ...this.match, plants: this.match.plants.map((row) => row.map((sown) => (canNap(sown) ? wearNap(sown, delta) : sown))) };
  }

  private at(enemy: Enemy, stage: PerchStage, lane: number, ms: number = BLASTER.hiddenMs): Enemy {
    return enemy.roof ? { ...enemy, lane, roof: { ...enemy.roof, stage, lane, ms, stageMs: BLASTER.hiddenMs, targets: [] } } : enemy;
  }

  /** Escondido un momento y asomado, quieto, en la azotea de `lane`. */
  private moveTo(lane: number): void {
    this.held = true;
    this.pending = { lane, at: this.scene.time.now + BLASTER.glintMs };
  }

  /** Aplica lo que estaba pendiente: se asoma donde toca. */
  private settle(enemy: Enemy): Enemy {
    if (!this.pending || this.scene.time.now < this.pending.at) return enemy;
    const { lane } = this.pending;
    this.pending = null;
    return this.at(enemy, 'spent', lane);
  }

  /** Los botones: esconderse o asomarse, un turno entero, otra azotea y su fase 2 (ida y vuelta). */
  act(action: BossAction, enemy: Enemy): Enemy {
    if (action === 'rage') return { ...enemy, hp: enemyMaxHp('blaster') * (isRoofEnraged(enemy) ? 1 : BLASTER.enragedBelow * 0.95) };
    if (!enemy.roof || !this.held) return enemy;
    if (action === 'peek') return this.at(enemy, enemy.roof.stage === 'hidden' ? 'spent' : 'hidden', enemy.lane);
    if (action === 'roof') {
      this.moveTo((enemy.lane + 2) % BOARD.lanes);
      return this.at(enemy, 'hidden', enemy.lane);
    }
    if (action === 'snipe') {
      this.pending = null;
      this.held = false;
      return this.at(enemy, 'hidden', enemy.lane, BLASTER.glintMs + 300);
    }
    return enemy;
  }
}
