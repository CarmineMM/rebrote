/**
 * Las monturas en la escena del tablero (T-119): `MountStage` lleva la vista del paraguas de cada pieza cubierta y, con su carta en la mano, marca
 * lo que se puede cubrir y ensena el paraguas fantasma donde quedara.
 *
 * Lo pinta desde el estado (`Mount`), tambien al cargar la partida: lo que recoloca, fusiona, arranca o destruye la pieza no tiene que
 * avisarle. Del golpe si se le avisa (`mountHit`), para animarlo. No decide nada: las reglas son de `core/mounts.ts`.
 */
import type * as Phaser from 'phaser';
import { BOARD, UMBRELLA } from '../../config/balance';
import type { Cell } from '../../core/board';
import type { CombatEvent } from '../../core/combatEvents';
import { isFiringPiece } from '../../core/gadgets';
import { cardPlay, sownAt, type CardId, type MatchState } from '../../core/match';
import { isMountKind, mountMaxHp, mountOf, ribsLeft } from '../../core/mounts';
import type { RoundEvent } from '../../core/rounds';
import { isUnlocked } from '../../core/unlocks';
import { drawCell } from '../../view/boardMarks';
import type { Effects } from '../../view/effects';
import { DEPTH } from '../../view/layout';
import { umbrellaSpot } from '../../view/umbrella/spots';
import { UMBRELLA_TEX, registerUmbrellaTextures } from '../../view/umbrella/textures';
import { UmbrellaView, placeCanopy } from '../../view/umbrella/umbrellaView';
import { cellKey, keyCell, sameCell } from './state';

/** Lo que se marca que se puede cubrir: el azul claro de la chapa, que no es el verde de "aqui cabe". */
const TARGET = { color: 0xcfe6f7, fill: 0.2, line: 3 } as const;

/** Lo que el jugador tiene entre manos, que la vista de los paraguas sigue. */
export interface MountHand {
  /** La carta elegida y la casilla a la que apunta. */
  readonly card: CardId | null;
  readonly over: Cell | null;
  /** La casilla de la pieza que se arrastra o se recoloca. */
  readonly lifted: Cell | null;
}

export class MountStage {
  private readonly views = new Map<string, UmbrellaView>();
  /** Los que estan por recibir el golpe de un jefe que aun vuela: el estado ya lo cuenta, y la vista espera. */
  private readonly waiting = new Set<string>();
  private readonly marks: Phaser.GameObjects.Graphics | null = null;
  private readonly ghost: Phaser.GameObjects.Image | null = null;
  private marked = '';

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    match: MatchState,
  ) {
    if (!isUnlocked(match, 'umbrella')) return;
    registerUmbrellaTextures(scene);
    this.marks = scene.add.graphics().setDepth(DEPTH.highlight - 0.1);
    this.ghost = scene.add.image(0, 0, UMBRELLA_TEX.canopy(UMBRELLA.ribs)).setVisible(false);
    scene.tweens.add({ targets: this.marks, alpha: 0.5, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.sync(match, { card: null, over: null, lifted: null }, false);
  }

  /** En cada fotograma: cada paraguas sigue al suyo; los nuevos se abren y los que ya no estan se van. */
  sync(match: MatchState, hand: MountHand, animate = true): void {
    if (!this.marks) return;
    const max = mountMaxHp(match);
    const worn = new Set<string>();
    match.plants.forEach((row, lane) =>
      row.forEach((sown, col) => {
        const mount = mountOf(sown);
        if (!mount || !isFiringPiece(sown)) return;
        const key = cellKey({ lane, col });
        worn.add(key);
        if (this.waiting.has(key)) return;
        const left = ribsLeft(mount.hp, max);
        const spot = umbrellaSpot(sown);
        let view = this.views.get(key);
        if (!view) this.views.set(key, (view = new UmbrellaView(this.scene, this.fx, { lane, col }, spot, left, animate)));
        view.sync(left, spot, sameCell(hand.lifted, { lane, col }));
      }),
    );
    for (const [key, view] of this.views) {
      if (worn.has(key) || this.waiting.has(key)) continue;
      view.vanish();
      this.views.delete(key);
    }
    this.aim(match, hand);
  }

  /** Anima lo que paro. Dice si el evento era suyo. */
  combatEvent(event: CombatEvent): boolean {
    if (event.type !== 'mountHit') return false;
    const key = cellKey(event.cell);
    this.waiting.delete(key);
    const view = this.views.get(key);
    if (event.hp > 0) {
      view?.hit();
      return true;
    }
    view?.shatter();
    this.views.delete(key);
    this.scene.cameras.main.shake(140, 0.003);
    return true;
  }

  /** Un jefe rebotara en uno cuando caiga en pantalla: hasta su `mountHit`, ese espera. */
  roundEvent(event: RoundEvent): void {
    if (event.type === 'statueLanded' && event.bounced) this.waiting.add(cellKey(event.bounced.cell));
  }

  /** Con la carta en la mano: lo que se puede cubrir, marcado, y el paraguas fantasma sobre lo que apunta. */
  private aim(match: MatchState, { card, over }: MountHand): void {
    const mount = card && isMountKind(card) ? card : null;
    const fits = (cell: Cell) => mount !== null && cardPlay(match, mount, cell).blocker === null;
    const cells: Cell[] = [];
    for (let lane = 0; mount && lane < BOARD.lanes; lane++) for (let col = 0; col < BOARD.columns; col++) if (fits({ lane, col })) cells.push({ lane, col });
    const key = cells.map(cellKey).join();
    if (key !== this.marked) {
      this.marked = key;
      this.marks?.clear();
      for (const cell of key ? key.split(',').map(keyCell) : []) if (this.marks) drawCell(this.marks, cell, TARGET.color, TARGET.fill, TARGET.line);
    }
    const piece = over && sownAt(match, over);
    const shown = over !== null && isFiringPiece(piece) && fits(over);
    this.ghost?.setVisible(shown);
    if (shown && this.ghost) {
      placeCanopy(this.ghost, over, umbrellaSpot(piece), UMBRELLA.ribs);
      this.ghost.setAlpha(0.5 + 0.12 * Math.sin(this.scene.time.now / 210));
    }
  }
}
