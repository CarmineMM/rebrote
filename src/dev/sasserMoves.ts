/**
 * La pelea de Sasser en la escena "Movimientos" del catalogo de jefes (T-101): `SasserMoves` lleva su cuenta con las reglas de verdad
 * (`stepRebootFight`) y con lo que la pinta en la partida (`RebootStage`), sin partida alrededor. Anda hasta que se le pide contar; "Cancelarle
 * la cuenta" le quita de golpe la vida que cuesta (si no estaba contando, empieza y se la quita a los pocos segundos). Lo usa
 * `bossLabScenes.ts`.
 */
import type * as Phaser from 'phaser';
import { SASSER } from '../game/config/balance';
import { enemyMaxHp, type Enemy } from '../game/core/combat';
import { createMatch, type MatchState } from '../game/core/match';
import { roundCount } from '../game/core/outbreaks';
import { cancelCost, isHalted, isRebootEnraged, newRebootFight, stepRebootFight } from '../game/core/rebootFight';
import { RebootStage } from '../game/scenes/board/rebootStage';
import type { BossOmen } from '../game/view/bossView';
import type { Effects } from '../game/view/effects';
import { SCENERY } from '../game/view/layout';
import type { BossAction, LabBossView } from './bossLabKit';

/** Las luces que le quedan cuando se le cancela una cuenta recien empezada: a los tres segundos. */
const CANCEL_AFTER_MS = 3_000;

export class SasserMoves {
  private match: MatchState;
  private readonly stage: RebootStage;
  /** Lo que falta para quitarle la vida que cuesta cancelar, o null. */
  private cancelIn: number | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    fx: Effects,
    view: () => LabBossView | null,
    omen: () => BossOmen | null,
  ) {
    this.match = createMatch(0, roundCount('sasser') - 1, 'sasser');
    const views = () => {
      const boss = view();
      return new Map(boss ? [[0, boss]] : []);
    };
    this.stage = new RebootStage(scene, fx, views, this.match, () => undefined, omen);
  }

  /** Empieza la pelea, o deja de haberla (cayo, se escapo o va a asomarse). */
  reset(fighting: boolean): void {
    this.cancelIn = null;
    this.match = { ...this.match, enemies: [], round: { ...this.match.round, reboot: null, rebootFight: fighting ? newRebootFight() : null } };
  }

  /** ¿Esta parado, contando o aturdido? */
  halted(enemy: Enemy): boolean {
    return isHalted(enemy, this.match.round.rebootFight);
  }

  /** En cada fotograma sin el en el tablero. */
  idle(): void {
    this.stage.sync(this.match);
  }

  /** Avanza la cuenta con las reglas del juego y anima lo que pasa. Andando, el reloj espera al boton. */
  step(enemy: Enemy, delta: number): Enemy {
    const fight = this.match.round.rebootFight;
    if (!fight) return enemy;
    let boss = enemy;
    if (this.cancelIn !== null && fight.stage === 'count') {
      this.cancelIn -= delta;
      if (this.cancelIn <= 0) {
        this.cancelIn = null;
        boss = { ...enemy, hp: fight.hpAtCount - cancelCost(fight.cancels) };
      }
    }
    const waiting = fight.stage === 'walk' && fight.ms > 0;
    const step = stepRebootFight({ ...this.match, enemies: [boss] }, waiting ? 0 : Math.max(1, delta), SCENERY.holeX);
    this.match = step.state;
    for (const event of step.events) {
      this.stage.roundEvent(event);
      // Cancelada, vuelve a estar entero: aqui se le cancela las veces que haga falta.
      if (event.type === 'rebootCancelled') {
        const hp = isRebootEnraged(enemy) ? enemy.hp : enemyMaxHp('sasser');
        this.match = { ...this.match, enemies: [{ ...boss, hp }] };
        this.scene.cameras.main.shake(260, 0.005);
      }
    }
    this.stage.sync(this.match);
    return this.match.enemies[0];
  }

  /** Los botones de su cuenta. "Fase 2" lo deja con un tercio de su vida, o entero. */
  act(action: BossAction, enemy: Enemy): Enemy {
    const { round } = this.match;
    const fight = round.rebootFight;
    if (action === 'rage') return { ...enemy, hp: enemyMaxHp('sasser') * (isRebootEnraged(enemy) ? 1 : SASSER.enragedBelow * 0.98) };
    if (!fight) return enemy;
    if (action === 'cancel') this.cancelIn = fight.stage === 'count' ? 0 : CANCEL_AFTER_MS;
    if (fight.stage !== 'count') this.match = { ...this.match, round: { ...round, rebootFight: { ...fight, stage: 'walk', ms: 0, cancels: 0 } } };
    return enemy;
  }
}
