/**
 * La pelea de Slammer en la escena "Movimientos" del catalogo de jefes (T-123): `SlammerMoves`.
 *
 * Lleva sus vueltas, sus picados y sus copias con las reglas de verdad (`stepDive`, `knockDown`) y con lo que los pinta en la partida (`DiveStage`), sin
 * partida alrededor. Por su cuenta no se lanza: da vueltas hasta que un boton le dice a que. La disparadora que aplasta vuelve a crecer, su copia se
 * lanza a los pocos segundos contra el paraguas y se rompe, y "Prepararse" ensena las tres pasadas de la ronda 4. Lo usa `bossLabScenes.ts`.
 */
import type * as Phaser from 'phaser';
import { ANTIAIR, SLAMMER } from '../game/config/balance';
import { createAntiair } from '../game/core/antiair';
import type { Cell } from '../game/core/board';
import { enemyMaxHp, type CombatEvent, type Enemy } from '../game/core/combat';
import { divePoint, isDiveEnraged, knockDown, stepDive, type Dive } from '../game/core/diveFight';
import { createMatch, createPlant, createWall, type MatchState, type Sown } from '../game/core/match';
import { withUmbrella } from '../game/core/mounts';
import { roundCount } from '../game/core/outbreaks';
import { roundScript } from '../game/core/rounds';
import { DiveStage } from '../game/scenes/board/diveStage';
import { AntiairView } from '../game/view/antiair/antiairView';
import { registerAntiairTextures } from '../game/view/antiair/textures';
import type { Effects } from '../game/view/effects';
import type { PlantView } from '../game/view/plantView';
import { SlammerView } from '../game/view/slammer/slammerView';
import { UMBRELLA_SPOTS } from '../game/view/umbrella/spots';
import { registerUmbrellaTextures } from '../game/view/umbrella/textures';
import { UmbrellaView } from '../game/view/umbrella/umbrellaView';
import { makeBoss, type BossAction, type LabBossView } from './bossLabKit';

const LAST = roundCount('slammer') - 1;
/** La dionea con su paraguas. */
const COVER: Cell = { lane: 1, col: 4 };
/** Las disparadoras que aplasta, por turno. */
const PREY: readonly Cell[] = [
  { lane: 3, col: 1 },
  { lane: 1, col: 1 },
];
const REGROW_MS = 2_600;
/** Lo que tarda una copia en lanzarse contra el paraguas. */
const COPY_MS = 3_800;
/** Mientras da vueltas le queda siempre, al menos, esto (ms). */
const KEEP_MS = 2_000;

/** Lo sembrado en la escena, con las claves de sus vistas. */
export interface SlammerYard {
  readonly shooters: Map<number, PlantView>;
  readonly shooterKey: (cell: Cell) => number;
  readonly walls: ReadonlyMap<number, unknown>;
  readonly wallCol: number;
  readonly growShooter: (cell: Cell) => PlantView;
}

interface Copy {
  enemy: Enemy;
  readonly view: SlammerView;
  leftMs: number;
}

export class SlammerMoves {
  private match: MatchState;
  private readonly stage: DiveStage;
  private readonly cover: UmbrellaView;
  private readonly copies = new Map<number, Copy>();
  private nextId = 2_000;
  private prey = 0;
  private omenEnds: (() => void) | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    fx: Effects,
    private readonly view: () => LabBossView | null,
    private readonly yard: SlammerYard,
  ) {
    registerAntiairTextures(scene);
    registerUmbrellaTextures(scene);
    const start = createMatch(0, LAST, 'slammer');
    const plants = start.plants.map((row, lane) =>
      row.map((sown, col) => (col === yard.wallCol && yard.walls.has(lane) ? createWall() : yard.shooters.has(yard.shooterKey({ lane, col })) ? createPlant() : sown)),
    );
    plants[COVER.lane][COVER.col] = this.covered(start);
    new AntiairView(scene, fx, COVER, createAntiair(), false, { intervalMs: ANTIAIR.fireIntervalMs, aim: null });
    this.cover = new UmbrellaView(scene, fx, COVER, UMBRELLA_SPOTS.antiair, 5, false);
    this.match = { ...start, plants, round: { ...start.round, index: 0, phase: 'attack' } };
    this.stage = new DiveStage(
      scene,
      fx,
      () => {
        const views = new Map([...this.copies].map(([id, { view: copy }]) => [id, copy]));
        const boss = this.view();
        if (boss instanceof SlammerView) views.set(this.bossId, boss);
        return views;
      },
      this.match,
      (enemy) => void this.copies.set(enemy.id, { enemy, view: new SlammerView(scene, fx, enemy, false), leftMs: COPY_MS }),
      () => {},
    );
  }

  private get bossId(): number {
    return this.match.enemies.find((enemy) => enemy.kind === 'slammer')?.id ?? 0;
  }

  /** El paraguas, siempre entero. */
  private covered(kit: MatchState) {
    return withUmbrella(createAntiair(), kit);
  }

  enter(lane: number, x: number): Enemy {
    this.match = { ...this.match, round: { ...this.match.round, index: 0, elapsedMs: 0 } };
    return makeBoss('slammer', lane, x);
  }

  /** Ya no esta: sus copias se quedan y caen igual. */
  leave(): void {
    this.match = { ...this.match, enemies: this.match.enemies.filter((enemy) => enemy.kind !== 'slammer') };
  }

  /** Como en la ronda 4: cruza el cielo tres veces. Al acabar, `then`. */
  omen(then: () => void): void {
    const index = Array.from({ length: LAST + 1 }, (_, i) => i).find((i) => roundScript('slammer', i).bossPreparing) ?? 0;
    this.match = { ...this.match, round: { ...this.match.round, index, elapsedMs: SLAMMER.passes.atMs[0] - 400 } };
    this.omenEnds = then;
  }

  /** En cada fotograma sin el en el tablero: sus copias y, si toca, la ronda 4, sin lo que hay entre pasadas. */
  idle(delta: number): void {
    this.stepCopies(delta);
    if (this.omenEnds) {
      const { atMs, crossMs } = SLAMMER.passes;
      let elapsedMs = this.match.round.elapsedMs + delta;
      const next = atMs.find((at) => at + crossMs > elapsedMs);
      if (next === undefined) {
        const then = this.omenEnds;
        this.omenEnds = null;
        then();
        return;
      }
      elapsedMs = Math.max(elapsedMs, next - 1_500);
      this.match = { ...this.match, round: { ...this.match.round, elapsedMs } };
    }
    this.stage.sync(this.match);
  }

  /** Avanza su turno con las reglas del juego y anima lo que pasa. */
  step(enemy: Enemy, delta: number): Enemy {
    const next = this.advance(enemy, delta).enemy;
    this.stepCopies(delta);
    this.match = { ...this.match, enemies: [next, ...[...this.copies.values()].map((copy) => copy.enemy)] };
    this.stage.sync(this.match);
    return next;
  }

  private advance(enemy: Enemy, dtMs: number): { enemy: Enemy; alive: boolean } {
    const next = { ...enemy };
    const dive = enemy.dive as Dive;
    // Da vueltas sin fin: cada vez que va a lanzarse, se le alarga el turno.
    if (dive.stage === 'circling' && dive.ms < KEEP_MS) next.dive = { ...dive, ms: dive.ms + 60_000, stageMs: dive.stageMs + 60_000 };
    const plants = this.match.plants.map((row) => [...row]);
    const events: CombatEvent[] = [];
    const alive = stepDive(next, { plants, upgrades: this.match.upgrades, copies: this.copies.size, born: [], dtMs, events, newId: () => this.nextId++, random: () => 0 });
    this.match = { ...this.match, plants };
    for (const event of events) this.animate(event);
    return { enemy: next, alive };
  }

  private sow({ lane, col }: Cell, sown: Sown): void {
    this.match = { ...this.match, plants: this.match.plants.map((row, l) => (l === lane ? row.map((was, c) => (c === col ? sown : was)) : row)) };
  }

  private animate(event: CombatEvent): void {
    if (this.stage.combatEvent(event)) return;
    if (event.type === 'mountHit') {
      this.cover.hit();
      this.sow(COVER, this.covered(this.match));
    }
    if (event.type !== 'plantDestroyed') return;
    const { cell } = event;
    const key = this.yard.shooterKey(cell);
    this.yard.shooters.get(key)?.die();
    this.yard.shooters.delete(key);
    this.scene.time.delayedCall(REGROW_MS, () => {
      this.yard.shooters.set(key, this.yard.growShooter(cell));
      this.sow(cell, createPlant());
    });
  }

  private stepCopies(delta: number): void {
    for (const [id, copy] of this.copies) {
      copy.leftMs -= delta;
      if (copy.leftMs <= 0 && copy.enemy.dive?.stage === 'circling') copy.enemy = plunge(copy.enemy, COVER);
      const { enemy, alive } = this.advance(copy.enemy, delta);
      copy.enemy = enemy;
      copy.view.sync(enemy);
      if (alive) continue;
      copy.view.die();
      this.copies.delete(id);
    }
  }

  /** Los botones: a que se lanza, la traca y su fase 2 (ida y vuelta). En el suelo o cayendo, no hace caso. */
  act(action: BossAction, enemy: Enemy): Enemy {
    if (action === 'rage') return { ...enemy, hp: enemyMaxHp('slammer') * (isDiveEnraged(enemy) ? 1 : SLAMMER.enragedBelow * 0.9) };
    if (enemy.dive?.stage !== 'circling') return enemy;
    if (action === 'bounce') return plunge(enemy, COVER);
    if (action === 'crush') {
      const prey = PREY.find((cell, i) => (i === this.prey % PREY.length || i === (this.prey + 1) % PREY.length) && this.match.plants[cell.lane][cell.col]);
      this.prey++;
      return prey ? plunge(enemy, prey) : enemy;
    }
    if (action === 'knock') {
      const next = { ...enemy };
      const events: CombatEvent[] = [];
      knockDown(next, this.match.plants, events);
      for (const event of events) this.animate(event);
      return next;
    }
    return enemy;
  }
}

/** Se lanza ya a `target`, como cuando le toca. */
function plunge(enemy: Enemy, target: Cell): Enemy {
  const dive = enemy.dive as Dive;
  const { x, lane } = divePoint(dive);
  return { ...enemy, dive: { ...dive, stage: 'diving', ms: SLAMMER.warnMs, stageMs: SLAMMER.warnMs, from: { x, lane }, target } };
}
