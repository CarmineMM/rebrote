/**
 * El final de la partida en la escena del tablero (`MatchEnd`; T-116, antes en `BoardScene.ts`): derrota, victoria y retirada.
 *
 * Al acabar (`defeat`, `victory`), la partida se detiene (`over`), se cobra una sola vez (`settle`), se suelta lo que hubiera en la
 * mano y, tras la celebracion, se avisa a React para que saque su pantalla. La retirada de la derrota obligada (`retreat`, T-124) no se cobra: solo se
 * apunta que ya paso. La escena pone lo que es suyo por `MatchEndHooks`.
 */
import * as Phaser from 'phaser';
import { sfx } from '../../audio/sfx';
import { BOARD } from '../../config/balance';
import type { MatchState } from '../../core/match';
import { outbreakScript } from '../../core/outbreaks';
import { isBossRound } from '../../core/rounds';
import type { SeedPayout } from '../../core/seeds';
import { EventBus, GameEvents, type LossInfo, type SeedSummary, type WinInfo } from '../../EventBus';
import { playerProgress } from '../../progress';
import { clearSave } from '../../save';
import type { Effects } from '../../view/effects';
import { perspective } from '../../view/layout';
import type { EnemyView } from '../../view/wormView';
import { text } from '../../../i18n';
import { bossKindOf, lostToBossOf } from './hud';

/** Lo que el final necesita de la escena. */
export interface MatchEndHooks {
  /** Los efectos de la escena (se crean despues que esto). */
  fx(): Effects;
  match(): MatchState;
  /** La partida, ya con lo cobrado apuntado. */
  settled(match: MatchState): void;
  /** Suelta lo que el jugador lleve en la mano o tenga elegido y apaga lo que va por el aire. */
  letGo(): void;
  enemies(): ReadonlyMap<number, EnemyView>;
  /** Lo que cambia en el tablero al ganar, aparte de la fiesta: la calle, el jefe que se preparaba y el HUD. */
  cleared(): void;
  /** Las plantas saltan y sale `label` en el centro. */
  celebrate(label: string): void;
}

export class MatchEnd {
  /** Sin vidas: el combate se detiene y React muestra la derrota. */
  private defeated = false;
  /** Superada la ultima ronda (T-007): el combate se detiene y React muestra la victoria. */
  private won = false;
  /** La derrota obligada (T-124): Boxer mando retirarse. */
  private retreated = false;
  /** La partida se perdio porque el jefe cruzo el jardin (T-008). */
  lostToBoss = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly hooks: MatchEndHooks,
  ) {}

  /** ¿Acabo la partida? Ya no avanza ni atiende al jugador. */
  get over(): boolean {
    return this.defeated || this.won || this.retreated;
  }

  /**
   * Sin vidas: el combate y el goteo se detienen al momento, las balas se apagan y los gusanos celebran.
   * Al cabo de `delayMs` React muestra la pantalla de derrota.
   */
  defeat(delayMs: number): void {
    if (this.defeated) return;
    this.defeated = true;
    this.hooks.letGo();
    this.hooks.enemies().forEach((enemy) => enemy.cheer());
    // Se cobra lo poco que dan las rondas al perder (T-020) y despues se borra la guardada: perder obliga a empezar desde la
    // ronda 1 (I-04).
    const seeds = this.settle();
    // Una partida perdida que se recrea (al cambiar la calidad) no vuelve a sonar.
    if (delayMs > 0) sfx.play('defeat');
    const loss: LossInfo = { byBoss: lostToBossOf(this.hooks.match(), this.lostToBoss), seeds };
    this.scene.time.delayedCall(delayMs, () => EventBus.emit(GameEvents.matchLost, loss));
  }

  /**
   * Superada la ultima ronda (T-007): el combate y el goteo se detienen, las plantas celebran en oleada con hojas y
   * destellos por el cesped, y al cabo de `delayMs` React muestra la victoria (provisional hasta el jefe, T-008).
   */
  victory(delayMs: number): void {
    if (this.won) return;
    this.won = true;
    // El jefe del brote queda vencido para siempre (T-017) y se cobran las semillas (T-020); despues se borra la guardada.
    const seeds = this.settle();
    this.hooks.letGo();
    this.hooks.cleared();
    if (delayMs > 0) this.party();
    const win: WinInfo = { seeds };
    this.scene.time.delayedCall(delayMs, () => EventBus.emit(GameEvents.matchWon, win));
  }

  /**
   * La derrota obligada (T-124): Boxer manda retirarse. Ni se cobra ni cuenta como derrota, asi que no pasa por `settle`: se apunta que ya la vivio
   * (DO-03), antes de borrar la guardada, y desde ahi el brote es la revancha. Si la pestana se cierra justo ahora, no se repite. `fresh` es false si
   * la partida ya cortada se recrea (al cambiar la calidad): no vuelve a sonar.
   */
  retreat(fresh: boolean): void {
    if (this.over) return;
    this.retreated = true;
    this.hooks.letGo();
    this.hooks.enemies().forEach((enemy) => enemy.cheer());
    const { trial } = outbreakScript(this.hooks.match().outbreak);
    if (trial) playerProgress.recordStory(trial.after);
    clearSave();
    if (fresh) sfx.play('retreat');
    EventBus.emit(GameEvents.matchRetreated);
  }

  private party(): void {
    const { outbreak, round } = this.hooks.match();
    sfx.play('victory');
    this.hooks.celebrate(isBossRound(outbreak, round.index) ? text().board.bossDown[bossKindOf(outbreak)] : text().board.gardenSafe);
    for (let i = 0; i < 6; i++) {
      this.scene.time.delayedCall(180 + i * 190, () => {
        const at = perspective.toScreen({ x: Phaser.Math.FloatBetween(1, BOARD.columns - 1), y: Phaser.Math.FloatBetween(0.5, BOARD.lanes - 0.5) });
        this.hooks.fx().sparkles(at.x, at.y, 10);
        this.hooks.fx().leaves(at.x, at.y, 6);
      });
    }
  }

  /**
   * La partida acabo (T-020): apunta en ella lo que se cobra y, si aun no estaba cobrada, lo pasa al progreso permanente en
   * una sola escritura, con el jefe vencido si gano. Todo antes de borrar la partida guardada (I-04): si la pestana se cierra
   * justo ahora, no se pierde lo ganado, y no queda partida que cargar para cobrar dos veces. Una partida acabada que se
   * recrea (al cambiar la calidad o el idioma) ya trae su cobro: no paga otra vez, ni gasta otro regalo de consuelo (T-066).
   */
  private settle(): SeedSummary {
    const { match, progress } = playerProgress.settleMatch(this.hooks.match());
    this.hooks.settled(match);
    clearSave();
    return { payout: match.seeds.payout as SeedPayout, balance: progress.seeds, gears: progress.gears };
  }
}
