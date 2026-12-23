/**
 * El reinicio en la escena del tablero (T-100): `RebootStage` lleva la cuenta de Sasser del estado a la pantalla. Va en `BossStages`.
 *
 * Sale del estado (`RoundState.reboot`, `Enemy.risen`), asi que una partida cargada a medias se ve igual: la sombra de Sasser en las rondas
 * con reinicios, sus farolillos, las siluetas (donde se levantaran, `riseX`) y la senal de quien ya se levanto. De los eventos solo salen
 * el rotulo de cuando empieza a contar y las tropas al levantarse. El apagon empieza un poco antes del cero, para que se levanten con todo a oscuras, y
 * solo si hay alguien que levantar.
 */
import type * as Phaser from 'phaser';
import { rebootTicks } from '../../audio/cues';
import { sfx } from '../../audio/sfx';
import { BOARD } from '../../config/balance';
import type { Enemy } from '../../core/combat';
import type { MatchState } from '../../core/match';
import { outbreakScript } from '../../core/outbreaks';
import { isDark, rebootLights, riseX, type Reboot } from '../../core/reboot';
import { roundScript, type RoundEvent } from '../../core/rounds';
import { reducedMotion } from '../../reducedMotion';
import type { Effects } from '../../view/effects';
import type { EnemyView } from '../../view/enemyView';
import { SCENERY, perspective } from '../../view/layout';
import { Blackout, FallenView, RisenMark, SasserShade } from '../../view/rebootView';
import { registerRebootTextures } from '../../view/rebootTextures';
import { text } from '../../../i18n';
import type { Touched } from './info';

export class RebootStage {
  private readonly active: boolean;
  private readonly fallen = new Map<number, FallenView>();
  private readonly marks = new Map<number, RisenMark>();
  private readonly blackout: Blackout;
  private shade: SasserShade | null = null;
  /** La cuenta del fotograma anterior: de lo que cambia sale lo que suena. */
  private seen: Reboot | null = null;

  /** Las texturas, solo en un brote con reinicios. */
  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    private readonly enemies: () => ReadonlyMap<number, EnemyView>,
    match: MatchState,
    private readonly spawn: (enemy: Enemy, emerge: boolean) => void,
  ) {
    const { rounds } = outbreakScript(match.outbreak);
    this.active = rounds.some((round) => round.reboots);
    this.blackout = new Blackout(scene);
    if (this.active) registerRebootTextures(scene, rounds.flatMap((round) => round.groups.map((group) => group.kind)));
    this.sync(match, false);
  }

  /** En cada fotograma. Al cargar una partida (`animate` en falso), todo sale ya como estaba. */
  sync(match: MatchState, animate = true): void {
    if (!this.active) return;
    const { reboot } = match.round;
    this.syncShade(match, animate);
    const down = new Set<number>();
    for (const silhouette of reboot?.fallen ?? []) {
      down.add(silhouette.id);
      const x = riseX(match, silhouette, SCENERY.holeX);
      const view = this.fallen.get(silhouette.id);
      if (view) view.sync(x, reboot?.ms ?? 0);
      else this.fallen.set(silhouette.id, new FallenView(this.scene, this.fx, silhouette, x, animate, reducedMotion()));
    }
    for (const [id, view] of this.fallen) {
      if (down.has(id)) continue;
      view.leave(animate);
      this.fallen.delete(id);
    }
    if (isDark(reboot)) this.blackout.run(reducedMotion());
    if (animate) sfx.playCues(rebootTicks(this.seen, reboot));
    this.seen = reboot;
    this.syncMarks(match, animate);
  }

  /** Sasser, asomado en las rondas con reinicios: agachado, o erguido mientras cuenta. */
  private syncShade(match: MatchState, animate: boolean): void {
    const here = match.round.phase !== 'won' && !!roundScript(match.outbreak, match.round.index).reboots;
    if (here && !this.shade) this.shade = new SasserShade(this.scene, this.fx, animate, reducedMotion());
    if (!here && this.shade) {
      this.shade.leave(animate);
      this.shade = null;
    }
    const { reboot } = match.round;
    this.shade?.sync(reboot ? rebootLights(reboot) : null, animate);
  }

  /** La senal de quien ya se levanto una vez, mientras siga en el tablero. */
  private syncMarks(match: MatchState, animate: boolean): void {
    const standing = new Set<number>();
    for (const enemy of match.enemies) {
      const view = enemy.risen ? this.enemies().get(enemy.id) : undefined;
      if (!view) continue;
      standing.add(enemy.id);
      let mark = this.marks.get(enemy.id);
      if (!mark) {
        mark = new RisenMark(this.scene, animate, reducedMotion());
        this.marks.set(enemy.id, mark);
      }
      mark.sync(view, enemy.lane);
    }
    for (const [id, mark] of this.marks) {
      if (standing.has(id)) continue;
      mark.leave();
      this.marks.delete(id);
    }
  }

  /** Anima un evento del reinicio. Devuelve si era suyo. */
  roundEvent(event: RoundEvent): boolean {
    if (event.type === 'rebootStarted') {
      this.announce(text().board.rebootCounting, 44);
      return true;
    }
    if (event.type !== 'rebooted') return false;
    for (const { enemy } of event.risen) {
      this.spawn(enemy, false);
      if (!reducedMotion()) this.enemies().get(enemy.id)?.getUp?.();
    }
    this.announce(text().board.rebooted, 56);
    return true;
  }

  /** Un rotulo en el centro del cesped, en el ambar de los farolillos. */
  private announce(label: string, fontSize: number): void {
    const { x, y } = perspective.toScreen({ x: BOARD.columns / 2, y: 2 });
    this.fx.floatText(label, x, y, { color: '#ffd98a', stroke: '#2a1a06', fontSize });
  }

  /** Las siluetas bajo un punto de la pantalla, para abrir su ficha. */
  touched(x: number, y: number): Touched[] {
    return [...this.fallen.values()].filter((view) => view.contains(x, y)).map((view) => ({ target: { kind: 'fallen', id: view.silhouette.id }, footY: view.footScreenY() }));
  }
}
