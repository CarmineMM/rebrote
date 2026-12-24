/**
 * El reinicio en la escena del tablero (T-100): `RebootStage` lleva la cuenta de Sasser del estado a la pantalla. Va en `BossStages`.
 *
 * Sale del estado (`RoundState.reboot`, `RoundState.rebootFight`, `Enemy.risen`), asi que una partida cargada a medias se ve igual: las luces
 * de Sasser, asomado a la derecha en las rondas 5 a 7 (`SasserOmen`) o en el tablero en su pelea (`SasserView`, T-101), las siluetas (donde
 * se levantaran, `riseX`) y la senal de quien ya se levanto. De los eventos salen los rotulos, lo que dice, las tropas al levantarse y, si le
 * cancelan la cuenta, las siluetas que se deshacen. El apagon empieza un poco antes del cero, para que se levanten con todo a oscuras, y
 * solo si hay alguien que levantar.
 */
import type * as Phaser from 'phaser';
import { rebootRage, rebootTicks } from '../../audio/cues';
import { sfx } from '../../audio/sfx';
import { BOARD } from '../../config/balance';
import type { Enemy } from '../../core/combat';
import type { MatchState } from '../../core/match';
import { outbreakScript } from '../../core/outbreaks';
import { isDark, rebootLights, riseX, type Reboot } from '../../core/reboot';
import { fightsByRebooting } from '../../core/rebootFight';
import type { RoundEvent } from '../../core/rounds';
import { reducedMotion } from '../../reducedMotion';
import type { BossOmen } from '../../view/bossView';
import type { Effects } from '../../view/effects';
import type { EnemyView } from '../../view/enemyView';
import { SCENERY, perspective } from '../../view/layout';
import { Blackout, FallenView, RisenMark } from '../../view/rebootView';
import { registerRebootTextures } from '../../view/rebootTextures';
import { SasserOmen } from '../../view/sasserOmen';
import { SasserView } from '../../view/sasserView';
import { text } from '../../../i18n';
import type { Touched } from './info';

export class RebootStage {
  private readonly active: boolean;
  private readonly fallen = new Map<number, FallenView>();
  private readonly marks = new Map<number, RisenMark>();
  private readonly blackout: Blackout;
  /** El Sasser del fotograma anterior: uno que acaba de salir aparece ya en su postura. */
  private body: SasserOmen | SasserView | null = null;
  /** La cuenta y el jefe del fotograma anterior: de lo que cambia sale lo que suena. */
  private seen: Reboot | null = null;
  private seenBoss: Enemy | null = null;

  /** Las texturas, solo en un brote con reinicios. */
  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    private readonly enemies: () => ReadonlyMap<number, EnemyView>,
    match: MatchState,
    private readonly spawn: (enemy: Enemy, emerge: boolean) => void,
    private readonly omen: () => BossOmen | null,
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
    this.syncSasser(match, animate);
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
    const boss = match.enemies.find((enemy) => fightsByRebooting(enemy.kind)) ?? null;
    if (animate) sfx.playCues([...rebootTicks(this.seen, reboot, boss?.x), ...rebootRage(this.seenBoss, boss)]);
    this.seen = reboot;
    this.seenBoss = boss;
    this.syncMarks(match, animate);
  }

  /** Sasser en su pelea, o null. */
  private boss(): SasserView | null {
    for (const view of this.enemies().values()) if (view instanceof SasserView) return view;
    return null;
  }

  /** Sasser, en el tablero o asomado: que hace y cuantas luces le quedan. */
  private syncSasser(match: MatchState, animate: boolean): void {
    const omen = this.omen();
    const body = this.boss() ?? (omen instanceof SasserOmen ? omen : null);
    const { reboot, rebootFight } = match.round;
    body?.setFight(rebootFight?.stage ?? (reboot ? 'count' : 'walk'), reboot ? rebootLights(reboot) : 0, animate && body === this.body);
    this.body = body;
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
      this.boss()?.counted();
      this.announce(text().board.rebootCounting, 44);
      return true;
    }
    if (event.type === 'rebootCancelled') {
      this.boss()?.cancelled(this.seen ? rebootLights(this.seen) : 1);
      for (const { id } of event.lost) {
        this.fallen.get(id)?.crumble(this.fx);
        this.fallen.delete(id);
      }
      this.blackout.lift();
      this.announce(text().board.rebootCancelled, 56);
      return true;
    }
    if (event.type !== 'rebooted') return false;
    this.boss()?.rebooted();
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
