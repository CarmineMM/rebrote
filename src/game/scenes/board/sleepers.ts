/**
 * El jefe que espera en el tablero, en la escena del tablero (T-065, antes en `BoardScene.ts`): Michelangelo (T-056) o Melissa.
 * Lleva su casilla marcada (`SleeperMark`), anima en su vista lo que pasa con las rondas (aparecer, volar o saltar a su casilla,
 * despertar) y con el combate (vaciarse, la pelea a saltos de Melissa), con su corneta, y hace sonar su golpe cuando cae en
 * pantalla. La escena lo crea en los brotes que lo tienen y le pasa los eventos.
 */
import type * as Phaser from 'phaser';
import { sfx } from '../../audio/sfx';
import { roundCues } from '../../audio/cues';
import { BOARD, MELISSA } from '../../config/balance';
import type { Cell } from '../../core/board';
import type { CombatEvent } from '../../core/combat';
import type { MatchState } from '../../core/match';
import { hopTarget } from '../../core/melissaFight';
import type { RoundEvent } from '../../core/rounds';
import type { SleeperKind } from '../../core/sleepers';
import { sleeperOf } from '../../core/statue';
import type { Effects } from '../../view/effects';
import { perspective } from '../../view/layout';
import { MELISSA_LOOK, MelissaView, melissaMarkLook } from '../../view/melissaView';
import { MichelangeloView, STATUE_LOOK, statueMarkLook } from '../../view/michelangeloView';
import { SleeperMark } from '../../view/sleeperMark';
import type { EnemyView } from '../../view/wormView';
import { text } from '../../../i18n';
import { LOOK } from './look';

/** Lo que tarda cada uno en caer en su casilla entre rondas (`leap`) o al aparecer (`drop`): lo aplastado se va y suena entonces. */
const LANDING_MS: Readonly<Record<SleeperKind, { readonly leap: number; readonly drop: number }>> = {
  michelangelo: { leap: STATUE_LOOK.leap.ms, drop: STATUE_LOOK.drop.ms },
  melissa: { leap: MELISSA_LOOK.leap.ms, drop: MELISSA_LOOK.drop.ms },
};

type SleeperView = MichelangeloView | MelissaView;

export class SleeperStage {
  private readonly mark: SleeperMark;

  private constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    private readonly kind: SleeperKind,
    private readonly views: () => ReadonlyMap<number, EnemyView>,
    match: MatchState,
  ) {
    this.mark = new SleeperMark(scene, fx, kind === 'melissa' ? melissaMarkLook() : statueMarkLook());
    this.mark.sync(this.markedCell(match), false);
  }

  /** El del brote de la partida, o null si su brote no tiene (si se carga en la preparacion, su casilla ya sale marcada). */
  static create(scene: Phaser.Scene, fx: Effects, views: () => ReadonlyMap<number, EnemyView>, match: MatchState): SleeperStage | null {
    const kind = sleeperOf(match.outbreak);
    return kind ? new SleeperStage(scene, fx, kind, views, match) : null;
  }

  /** En cada fotograma: la casilla marcada sigue al estado (la de la preparacion o, en la pelea de Melissa, la de su salto). */
  sync(match: MatchState): void {
    this.mark.sync(this.markedCell(match));
  }

  private markedCell(match: MatchState): Cell | null {
    return match.round.landing ?? hopTarget(match);
  }

  /**
   * Lo que suena con las rondas: todo al momento salvo su golpe al posarse, que suena cuando cae en pantalla, al acabar el vuelo
   * (o la caida del cielo). Con el estado de antes, lo que aplasta suena segun lo que era.
   */
  playRoundCues(events: readonly RoundEvent[], rounds: number, before: MatchState): void {
    sfx.playCues(roundCues(events.filter((event) => event.type !== 'statueLanded'), rounds, before));
    for (const event of events) {
      if (event.type !== 'statueLanded') continue;
      this.scene.time.delayedCall(this.landMs(event.from), () => sfx.playCues(roundCues([event], rounds, before)));
    }
  }

  private landMs(from: Cell | null): number {
    return from ? LANDING_MS[this.kind].leap : LANDING_MS[this.kind].drop;
  }

  /**
   * Lo que pasa con las rondas: se posa en su casilla (lo aplastado se va como lo destruido a mordiscos, cuando cae, no antes) o
   * despierta, con su rotulo en el centro del cesped. `showEvent` es el de la escena, para lo aplastado.
   */
  roundEvent(event: RoundEvent, showEvent: (event: CombatEvent) => void): void {
    if (event.type === 'statueLanded') {
      const view = this.view(event.enemyId);
      const { bounced } = event;
      if (bounced) view?.bounce(event.from, bounced.cell);
      else if (event.from) view?.leap(event.from);
      else view?.appear();
      const landMs = this.landMs(event.from);
      // El paraguas (T-119) recibe el golpe cuando cae en pantalla, como lo aplastado.
      if (bounced) this.scene.time.delayedCall(landMs, () => showEvent({ type: 'mountHit', ...bounced }));
      const crushed = event.crushed;
      if (crushed) this.scene.time.delayedCall(landMs, () => showEvent({ type: 'plantDestroyed', cell: crushed }));
      this.scene.time.delayedCall(landMs, () => this.scene.cameras.main.shake(260, this.kind === 'melissa' ? 0.004 : 0.006));
    } else if (event.type === 'statueWoke') {
      this.view(event.enemyId)?.woke();
      const at = perspective.toScreen({ x: BOARD.columns / 2, y: BOARD.lanes / 2 - 0.4 });
      this.fx.floatText(text().board.statueWoke[this.kind], at.x, at.y, LOOK.poemText);
      this.scene.cameras.main.shake(420, this.kind === 'melissa' ? 0.004 : 0.007);
    }
  }

  /**
   * El grito de un grupo del guion (`line`), dicho en su bocadillo: el de la escolta, o el del envio masivo de Melissa (ML-08), que
   * toca la corneta `MELISSA.send.hornMs` de juego (a mas velocidad, menos tiempo real: `speed`). El sonido de la corneta va entero.
   */
  shout(shout: 'escort' | 'mail', line: string | undefined, speed: number): void {
    if (!line) return;
    const view = this.sleeperView();
    if (shout === 'mail' && view instanceof MelissaView) view.horn(line, MELISSA.send.hornMs / speed);
    else view?.taunt(line);
  }

  /** Lo que pasa en el combate: el escudo o la estatua que se vacia (T-056 y ML-05) y la pelea a saltos de Melissa (ML-10). */
  combatEvent(event: CombatEvent): void {
    switch (event.type) {
      case 'statueRefilled':
        this.view(event.enemyId)?.refilled(event.toppled);
        break;
      case 'flightWarned':
        this.melissa(event.enemyId)?.warned();
        break;
      case 'flew':
        this.melissa(event.enemyId)?.flew();
        break;
      case 'flightLanded':
        this.melissa(event.enemyId)?.flightLanded(event.cell, event.bounced);
        this.scene.cameras.main.shake(200, 0.004);
        break;
    }
  }

  private view(id: number): SleeperView | null {
    const view = this.views().get(id);
    return view instanceof MichelangeloView || view instanceof MelissaView ? view : null;
  }

  private melissa(id: number): MelissaView | null {
    const view = this.views().get(id);
    return view instanceof MelissaView ? view : null;
  }

  /** La vista del jefe que espera, este donde este. */
  private sleeperView(): SleeperView | null {
    for (const view of this.views().values()) if (view instanceof MichelangeloView || view instanceof MelissaView) return view;
    return null;
  }
}
