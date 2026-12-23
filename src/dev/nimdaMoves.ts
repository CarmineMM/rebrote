/**
 * La pelea de Nimda en la escena "Movimientos" del catalogo de jefes (T-094): `NimdaMoves` lleva sus cinco puertas con las reglas de verdad
 * (`stepDoorFight`) y con lo que las pinta en la partida (`DoorStage`), sin partida alrededor. Cambia solo de puerta, como en el juego; los
 * botones le adelantan el cambio, le cierran una, lo sacan a pie o lo asoman como en la ronda 7. Lo usa `bossLabScenes.ts`.
 */
import type * as Phaser from 'phaser';
import { BOARD, NIMDA } from '../game/config/balance';
import type { Enemy } from '../game/core/combat';
import { doorCloseHp, enterByDoors, isAfoot, stepDoorFight } from '../game/core/doorFight';
import type { Door } from '../game/core/doors';
import { createMatch, createWall, type MatchState } from '../game/core/match';
import { roundCount } from '../game/core/outbreaks';
import { DoorStage } from '../game/scenes/board/doorStage';
import type { Effects } from '../game/view/effects';
import { NimdaView } from '../game/view/nimdaView';
import type { BossAction, LabBossView } from './bossLabKit';

const LAST = roundCount('nimda') - 1;
/** Lo que se adelanta el reloj de la ronda 7 a su primera aparicion. */
const OMEN_LEAD_MS = 1_200;

const doorsAt = (stage: Door['stage']): Door[] => Array.from({ length: BOARD.lanes }, (_, lane) => ({ lane, col: NIMDA.columns[0], stage }));

export class NimdaMoves {
  private match: MatchState;
  private readonly stage: DoorStage;
  private omenEnds: (() => void) | null = null;

  /** `walls`: los carriles con un muro en la columna `wallCol`, para que las puertas no se le echen encima. */
  constructor(
    scene: Phaser.Scene,
    fx: Effects,
    private readonly view: () => LabBossView | null,
    walls: { readonly lanes: readonly number[]; readonly col: number },
  ) {
    const start = createMatch(0, LAST, 'nimda');
    const plants = start.plants.map((row, lane) => row.map((sown, col) => (col === walls.col && walls.lanes.includes(lane) ? createWall() : sown)));
    this.match = { ...start, plants, round: { ...start.round, phase: 'attack' } };
    this.stage = new DoorStage(
      scene,
      fx,
      () => {
        const boss = this.view();
        return new Map(boss instanceof NimdaView ? [[0, boss]] : []);
      },
      this.match,
    );
  }

  private put(index: number, elapsedMs: number, doors: Door[]): void {
    this.match = { ...this.match, enemies: [], round: { ...this.match.round, index, elapsedMs, doors } };
  }

  /** Empieza la pelea: se abren las cinco puertas y va a asomarse por una. */
  enter(): Enemy {
    this.put(LAST, 0, doorsAt('marked'));
    this.match = enterByDoors(this.match);
    return this.match.enemies[0];
  }

  /** Se cierran las puertas que queden: cayo, se escapo o va a empezar otra cosa. */
  leave(): void {
    this.put(LAST, 0, []);
  }

  /** Como en la ronda 7: se asoma un momento por una puerta y luego por otra. Al acabar, `then`. */
  omen(then: () => void): void {
    this.put(LAST - 1, NIMDA.omen.shows[0].atMs - OMEN_LEAD_MS, doorsAt('open'));
    this.omenEnds = then;
  }

  /** En cada fotograma sin el en el tablero: las puertas y, si toca, la ronda 7. */
  idle(delta: number): void {
    const { round } = this.match;
    if (this.omenEnds) {
      const elapsedMs = round.elapsedMs + delta;
      this.match = { ...this.match, round: { ...round, elapsedMs } };
      if (elapsedMs > NIMDA.omen.shows[1].atMs + NIMDA.omen.peekMs + OMEN_LEAD_MS) {
        const then = this.omenEnds;
        this.omenEnds = null;
        then();
        return;
      }
    }
    this.stage.sync(this.match);
  }

  /** Avanza su pelea con las reglas del juego y anima lo que pasa. */
  step(enemy: Enemy, delta: number): Enemy {
    const step = stepDoorFight({ ...this.match, enemies: [enemy] }, delta);
    this.match = step.state;
    for (const event of step.events) this.stage.roundEvent(event);
    for (const { lane } of step.troops) this.stage.roundEvent({ type: 'doorUsed', cell: { lane, col: 0 }, enemyId: -1 });
    this.stage.sync(this.match);
    return this.match.enemies[0];
  }

  /** Los botones: irse a otra puerta, perder la suya (si esta entre dos, en cuanto se asome) y salir a pie, o volver a sus puertas. */
  act(action: BossAction, enemy: Enemy): Enemy {
    const fight = enemy.doorFight;
    if (!fight) return enemy;
    if (action === 'afoot') {
      if (isAfoot(enemy)) return this.enter();
      const doors = this.match.round.doors.map((door): Door => (door.lane === enemy.lane ? door : { ...door, stage: 'shut' }));
      this.match = { ...this.match, round: { ...this.match.round, doors } };
      const closed = BOARD.lanes - 1;
      const shown = { stage: 'peek' as const, ms: NIMDA.peekMs - NIMDA.slamMs, stageMs: NIMDA.peekMs };
      return { ...enemy, hp: doorCloseHp(enemy, closed + 1), doorFight: { ...fight, ...shown, closed } };
    }
    if (isAfoot(enemy)) return enemy;
    if (action === 'slam') return { ...enemy, hp: Math.min(enemy.hp, doorCloseHp(enemy, fight.closed + 1)) };
    if (action === 'slip') return { ...enemy, doorFight: { ...fight, ms: 1 } };
    return enemy;
  }
}
