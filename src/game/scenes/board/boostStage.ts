/**
 * El impulso de recolocar y lo que se cura, en la escena del tablero (T-105). `BoostStage` pinta desde el estado lo impulsado
 * (`FiringPiece.boost`), tambien al recrear la escena: un halo a los pies, un arco en el suelo que se vacia con lo
 * que le queda y chispas que suben; dorado si solo da cadencia y naranja si tambien da dano. Al llegar, un fogonazo y
 * "¡Impulsada!"; al acabarse, se apaga. `showHealed` sube en verde lo que cura recolocar, fusionar o infundir.
 *
 * Lleva tambien A toda marcha (T-106, `ThrottleStage`), que da lo mismo a todo el jardin: `aim`, `use` y su parte de `sync`.
 *
 * No decide nada: las reglas son de `core/boost.ts` y `core/match.ts`.
 */
import * as Phaser from 'phaser';
import { RELOCATE } from '../../config/balance';
import type { Cell } from '../../core/board';
import type { Boost } from '../../core/boost';
import { isFiringPiece } from '../../core/gadgets';
import { infusableAt, infusedPiece, type Infusable, type MatchState } from '../../core/match';
import { sownMaxHp } from '../../core/sownHp';
import type { ElementType } from '../../core/plants';
import { text } from '../../../i18n';
import type { Effects } from '../../view/effects';
import { entityDepth } from '../../view/layout';
import { plantPlacement } from '../../view/plantView';
import { TEX } from '../../view/textures';
import { LOOK } from './look';
import type { BoardLabel } from '../../view/boardMarks';
import { cellKey, keyCell } from './state';
import { ThrottleStage } from './throttleStage';

/** Aspecto del impulso. Medidas en anchos de casilla. */
const BOOST_LOOK = {
  /** Cadencia sola (nivel 5) y cadencia con dano (nivel 10). */
  rate: 0xffe36b,
  power: 0xff9a3d,
  /** El halo de los pies y lo que late. */
  halo: { width: 1.15, height: 0.42, alpha: 0.55, pulseMs: 620 },
  /** El arco del suelo: sus radios, su grosor y en cuantos tramos se vacia. */
  arc: { rx: 0.5, ry: 0.18, thickness: 0.055, steps: 60 },
  /** Cada cuanto suelta chispas (ms en Alto). */
  sparkEveryMs: 700,
  /** "¡Impulsada!" sale tras "¡Recolocada!" y lo que se cura. */
  textDelayMs: 1100,
  text: { color: '#fff3b0', stroke: '#6a3a00' },
} as const;

/** Sube en verde lo que se curo en `cell`, poco despues del rotulo de lo que se hizo, con unos destellos. Sin cura, nada. */
export function showHealed(scene: Phaser.Scene, fx: Effects, cell: Cell, hp: number): void {
  const healed = Math.round(hp);
  if (healed <= 0) return;
  const { screen, cellWidth } = plantPlacement(cell);
  scene.time.delayedCall(LOOK.healTextDelayMs, () => {
    fx.floatText(text().board.healed(healed), screen.x, screen.y - cellWidth * 0.72, LOOK.healText);
    fx.sparkles(screen.x, screen.y - cellWidth * 0.45, 6);
  });
}

/** La vista de lo que se infunde: la disparadora o el Tirachinas (T-111). `hpRatio`, la vida con que queda. */
export interface InfusableView {
  infuse(element: ElementType, hpRatio: number): void;
}

/**
 * La pieza de `cell`, que era `before`, recien infundida con `element` en `match`: su animacion y, con la pasiva de la mesa,
 * lo que se curo. Dice si se curo algo, para que suene.
 */
export function showInfused(scene: Phaser.Scene, fx: Effects, view: InfusableView | undefined, match: MatchState, cell: Cell, before: Infusable, element: ElementType): boolean {
  const after = infusableAt(match, cell);
  if (!after) return false;
  const healed = after.hp - infusedPiece(before, element).hp;
  view?.infuse(element, after.hp / sownMaxHp(after));
  showHealed(scene, fx, cell, healed);
  return healed > 0;
}

/** Lo impulsado de una casilla. */
class BoostAura {
  private readonly halo: Phaser.GameObjects.Image;
  private readonly arc: Phaser.GameObjects.Graphics;
  private readonly sparks: Phaser.Time.TimerEvent;
  private readonly tint: number;
  private readonly at: { x: number; y: number };
  private readonly cellWidth: number;
  private step = -1;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    cell: Cell,
    boost: Boost,
    arriving: boolean,
    /** Es el Tirachinas (T-111): el rotulo, en masculino. */
    private readonly he: boolean,
  ) {
    const { screen, cellWidth } = plantPlacement(cell);
    this.at = screen;
    this.cellWidth = cellWidth;
    this.tint = boost.damage > 0 ? BOOST_LOOK.power : BOOST_LOOK.rate;
    const { width, height, alpha, pulseMs } = BOOST_LOOK.halo;
    const depth = entityDepth(screen.y);
    this.halo = scene.add
      .image(screen.x, screen.y, TEX.glow)
      .setDisplaySize(cellWidth * width, cellWidth * height)
      .setTint(this.tint)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(alpha)
      .setDepth(depth - 0.45);
    scene.tweens.add({ targets: this.halo, alpha: alpha * 0.45, duration: pulseMs, ease: 'Sine.InOut', yoyo: true, repeat: -1 });
    this.arc = scene.add.graphics().setPosition(screen.x, screen.y).setDepth(depth - 0.4);
    this.sparks = scene.time.addEvent({
      delay: fx.ambientDelay(BOOST_LOOK.sparkEveryMs),
      startAt: Math.random() * BOOST_LOOK.sparkEveryMs * 0.5,
      loop: true,
      callback: () => fx.sparkles(screen.x + (Math.random() - 0.5) * cellWidth * 0.6, screen.y - cellWidth * (0.15 + Math.random() * 0.5), 1),
    });
    this.sync(boost);
    if (arriving) this.arrive(depth);
  }

  /** El arco sigue a lo que le queda; solo se vuelve a pintar cuando se nota. */
  sync(boost: Boost): void {
    const { rx, ry, thickness, steps } = BOOST_LOOK.arc;
    const step = Math.ceil((boost.ms / RELOCATE.boost.ms) * steps);
    if (step === this.step) return;
    this.step = step;
    const w = this.cellWidth;
    const points = Array.from({ length: step + 1 }, (_, i) => {
      const angle = -Math.PI / 2 + (i / steps) * Math.PI * 2;
      return new Phaser.Math.Vector2(Math.cos(angle) * rx * w, Math.sin(angle) * ry * w);
    });
    this.arc.clear().lineStyle(thickness * w, this.tint, 0.95).strokePoints(points, false, false);
  }

  /** Se acabo, o la pieza ya no esta en su casilla: se apaga. */
  leave(): void {
    this.sparks.remove();
    this.scene.tweens.killTweensOf(this.halo);
    this.scene.tweens.add({
      targets: [this.halo, this.arc],
      alpha: 0,
      duration: 260,
      onComplete: () => {
        this.halo.destroy();
        this.arc.destroy();
      },
    });
  }

  private arrive(depth: number): void {
    const { x, y } = this.at;
    const w = this.cellWidth;
    this.halo.setScale(0);
    this.scene.tweens.add({ targets: this.halo, displayWidth: w * BOOST_LOOK.halo.width, displayHeight: w * BOOST_LOOK.halo.height, duration: 420, ease: 'Back.Out' });
    this.scene.time.delayedCall(BOOST_LOOK.textDelayMs, () => {
      this.fx.floatText(text().board.boosted(this.he), x, y - w * 1.05, BOOST_LOOK.text);
      this.fx.groundRing(x, y, w * 1.3, w * 0.42, this.tint, depth - 0.4, 460, 0.9);
      this.fx.glow(x, y - w * 0.45, w * 1.2, this.tint, depth + 0.7, 380);
      this.fx.sparkles(x, y - w * 0.45, 8);
    });
  }
}

export class BoostStage {
  private readonly auras = new Map<string, BoostAura>();
  private readonly throttle: ThrottleStage;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    match: MatchState,
  ) {
    this.throttle = new ThrottleStage(scene, fx, match);
    this.sync(match, false);
  }

  /** A toda marcha: lo que pasara al tocar `cell` con ella elegida. */
  aim(match: MatchState, cell: Cell, highlight: Phaser.GameObjects.Graphics, label: BoardLabel): void {
    this.throttle.aim(match, cell, highlight, label);
  }

  /** A toda marcha: la partida con ella en marcha, o null si no se pudo. */
  use(match: MatchState): MatchState | null {
    return this.throttle.use(match);
  }

  /** En cada fotograma: lo impulsado se ve y su arco se vacia; lo que ya no lo esta, se apaga. */
  sync(match: MatchState, arriving = true): void {
    this.throttle.sync(match);
    const lit = new Set<string>();
    match.plants.forEach((row, lane) =>
      row.forEach((sown, col) => {
        const boost = isFiringPiece(sown) ? sown.boost : undefined;
        if (!boost) return;
        const key = cellKey({ lane, col });
        lit.add(key);
        const aura = this.auras.get(key);
        if (aura) aura.sync(boost);
        else this.auras.set(key, new BoostAura(this.scene, this.fx, keyCell(key), boost, arriving, sown?.kind === 'slingshot' || sown?.kind === 'antiair'));
      }),
    );
    for (const [key, aura] of this.auras) {
      if (lit.has(key)) continue;
      aura.leave();
      this.auras.delete(key);
    }
  }
}
