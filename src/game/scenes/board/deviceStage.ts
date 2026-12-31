/**
 * Los ingenios de Ada en la escena del tablero (T-081): apuntarlos, usarlos y llevar sus vistas. `DeviceStage` pinta desde el
 * estado las ruedas que ruedan, los abrojos del suelo y las tracas encendidas (`GearWheelView`, `CaltropsView` y `FirecrackerView`, T-120, tambien
 * al recrear la escena), anima lo que cuentan sus eventos y dice que pasara al tocar con uno elegido: el carril entero de la rueda con la rueda
 * fantasma, las tres casillas de los abrojos con sus estrellas fantasma (las ocupadas, en rojo) o el cuadro de la traca, en el suelo y en alto.
 * Separado de `BoardScene.ts`.
 */
import type * as Phaser from 'phaser';
import { BOARD } from '../../config/balance';
import type { Cell } from '../../core/board';
import type { CombatEvent } from '../../core/combat';
import { caltropsBlocker, caltropsCells, caltropsTaken, launchWheel, scatterCaltrops, wheelBlocker } from '../../core/devices';
import { firecrackerBlocker, firecrackerCells, lightFirecracker } from '../../core/firecracker';
import { flies } from '../../core/flyers';
import type { MatchState } from '../../core/match';
import type { DeviceId } from '../../core/powers';
import { isMolten } from '../../core/smelter';
import { text } from '../../../i18n';
import { drawCell, type BoardLabel } from '../../view/boardMarks';
import { CALTROP_SIZE, caltropTexture, wheelTexture } from '../../view/deviceArt';
import { CaltropsView, DEVICE_LOOK, GearWheelView, caltropScale, wheelFoot, wheelScale } from '../../view/deviceView';
import type { Effects } from '../../view/effects';
import type { EnemyView } from '../../view/enemyView';
import { FirecrackerAim, FirecrackerView } from '../../view/firecracker/firecrackerView';
import { registerFirecrackerTextures } from '../../view/firecracker/textures';
import { entityDepth, perspective } from '../../view/layout';
import { plantPlacement } from '../../view/plantView';
import { LOOK } from './look';

const keyOf = (cell: { lane: number; col: number }): string => `${cell.lane}:${cell.col}`;

export class DeviceStage {
  private readonly wheels = new Map<number, GearWheelView>();
  private readonly patches = new Map<string, CaltropsView>();
  private readonly wheelGhost: Phaser.GameObjects.Image;
  private readonly starGhosts: Phaser.GameObjects.Image[];
  private readonly firecrackers = new Map<number, FirecrackerView>();
  private readonly firecrackerAim: FirecrackerAim;

  private constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    match: MatchState,
    /** Las vistas de los enemigos: a quien le da la traca, se encoge. */
    private readonly enemies: () => ReadonlyMap<number, EnemyView>,
  ) {
    registerFirecrackerTextures(scene);
    this.firecrackerAim = new FirecrackerAim(scene, LOOK.firecrackerGhostAlpha);
    this.wheelGhost = scene.add.image(0, 0, wheelTexture()).setAlpha(LOOK.iceGhostAlpha).setVisible(false);
    this.starGhosts = Array.from({ length: 3 }, () =>
      scene.add
        .image(0, 0, caltropTexture())
        .setOrigin(0.5, CALTROP_SIZE.footY / CALTROP_SIZE.height)
        .setAlpha(LOOK.iceGhostAlpha)
        .setVisible(false),
    );
    this.sync(match, false);
  }

  /** Siempre: sin ingenios no hay nada que pintar. Si se carga en mitad de la pelea, salen donde iban, sin animar. */
  static create(scene: Phaser.Scene, fx: Effects, match: MatchState, enemies: () => ReadonlyMap<number, EnemyView>): DeviceStage {
    return new DeviceStage(scene, fx, match, enemies);
  }

  /** En cada fotograma: las ruedas ruedan, los abrojos se gastan y las tracas suben como dice el estado. Lo que ya no esta, se quita. */
  sync(match: MatchState, animate = true): void {
    const rolling = new Set<number>();
    for (const wheel of match.wheels) {
      rolling.add(wheel.id);
      const view = this.wheels.get(wheel.id);
      if (view) view.sync(wheel);
      else this.wheels.set(wheel.id, new GearWheelView(this.scene, this.fx, wheel, animate));
    }
    for (const [id, view] of this.wheels) {
      if (rolling.has(id)) continue;
      view.leave();
      this.wheels.delete(id);
    }
    const lying = new Set<string>();
    for (const patch of match.caltrops) {
      const key = keyOf(patch);
      lying.add(key);
      let view = this.patches.get(key);
      if (!view) {
        view = new CaltropsView(this.scene, this.fx, patch, animate);
        this.patches.set(key, view);
      }
      view.sync(patch);
    }
    for (const [key, view] of this.patches) {
      if (lying.has(key)) continue;
      view.leave(false);
      this.patches.delete(key);
    }
    for (const firecracker of match.firecrackers) {
      const view = this.firecrackers.get(firecracker.id);
      if (view) view.sync(firecracker);
      else this.firecrackers.set(firecracker.id, new FirecrackerView(this.scene, this.fx, firecracker));
    }
  }

  /** Anima un evento de los ingenios; true si era suyo. */
  combatEvent(event: CombatEvent): boolean {
    switch (event.type) {
      case 'wheelHit':
        this.wheels.get(event.wheelId)?.hit(event.at);
        return true;
      case 'wheelGone':
        this.wheels.get(event.wheelId)?.leave();
        this.wheels.delete(event.wheelId);
        return true;
      case 'caltropsStepped':
        this.patches.get(keyOf(event.cell))?.stepped();
        return true;
      case 'caltropsGone':
        this.patches.get(keyOf(event.cell))?.leave(event.molten);
        this.patches.delete(keyOf(event.cell));
        return true;
      case 'firecrackerBurst':
        this.firecrackers.get(event.firecrackerId)?.burst();
        for (const id of event.enemyIds) this.enemies().get(id)?.blasted();
        return true;
      case 'firecrackerSparks':
        this.firecrackers.get(event.firecrackerId)?.sparks();
        this.firecrackers.delete(event.firecrackerId);
        for (const id of event.enemyIds) this.enemies().get(id)?.blasted();
        return true;
      default:
        return false;
    }
  }

  /**
   * Usa el ingenio `id` apuntando a `cell`, si se puede: la rueda echa a rodar por su carril; los abrojos caen en sus tres
   * casillas, uno tras otro; la traca se enciende en la suya. Devuelve la partida nueva, o null si no se pudo (no gasta nada).
   */
  use(match: MatchState, id: DeviceId, cell: Cell): MatchState | null {
    if (id === 'gearWheel') {
      if (wheelBlocker(match, cell.lane) !== null) return null;
      const next = launchWheel(match, cell.lane);
      const wheel = next.wheels[next.wheels.length - 1];
      this.wheels.set(wheel.id, new GearWheelView(this.scene, this.fx, wheel, true));
      return next;
    }
    if (id === 'firecracker') return firecrackerBlocker(match, cell) === null ? lightFirecracker(match, cell) : null;
    if (caltropsBlocker(match, cell) !== null) return null;
    const scattered = scatterCaltrops(match, cell);
    scattered.cells.forEach((c, i) => this.patches.set(keyOf(c), new CaltropsView(this.scene, this.fx, c, true, i * DEVICE_LOOK.caltrops.staggerMs * 3)));
    return scattered.state;
  }

  /** Esconde lo fantasma del apuntado (al soltar el ingenio o apuntar otra cosa). */
  hideAim(): void {
    this.wheelGhost.setVisible(false);
    this.firecrackerAim.hide();
    for (const ghost of this.starGhosts) ghost.setVisible(false);
  }

  /**
   * Lo que pasara al tocar `cell` con el ingenio `id`: la rueda marca su carril entero en laton, con la rueda fantasma a la
   * entrada; los abrojos, sus tres casillas en chapa con una estrella fantasma en cada una; las que no dejan, en rojo, con
   * "Hay algo en medio" o "Casilla fundida". La traca (T-120), su cuadro en el suelo y otra vez a la altura de lo que vuela.
   */
  aim(match: MatchState, id: DeviceId, cell: Cell, highlight: Phaser.GameObjects.Graphics, label: BoardLabel): void {
    this.hideAim();
    if (id === 'gearWheel') {
      const blocked = wheelBlocker(match, cell.lane) !== null;
      for (let col = 0; col < BOARD.columns; col++) drawCell(highlight, { lane: cell.lane, col }, blocked ? LOOK.highlightBlocked : LOOK.powerColors.gearWheel, 0.18, 3);
      if (blocked) return;
      const foot = wheelFoot(cell.lane, 0.3);
      const at = perspective.toScreen(foot);
      const cellWidth = perspective.cellWidthAt(foot);
      const radius = (cellWidth * DEVICE_LOOK.wheel.diameter) / 2;
      this.wheelGhost.setPosition(at.x, at.y - radius).setScale(wheelScale(cellWidth)).setDepth(entityDepth(at.y) + 1).setVisible(true);
      return;
    }
    if (id === 'firecracker') {
      const under = new Set(firecrackerCells(cell).map(keyOf));
      const flyers = match.enemies.filter((e) => e.hp > 0 && flies(e.kind) && under.has(keyOf({ lane: e.lane, col: Math.floor(e.x) })));
      this.firecrackerAim.show(cell, highlight, LOOK.powerColors.firecracker, flyers);
      return;
    }
    const cells = caltropsCells(cell);
    const blocker = caltropsBlocker(match, cell);
    const taken = (c: Cell) => caltropsTaken(match, c) || isMolten(match, c);
    cells.forEach((c, i) => {
      drawCell(highlight, c, taken(c) ? LOOK.highlightBlocked : LOOK.powerColors.caltrops, 0.25, 4);
      if (blocker !== null) return;
      const foot = { x: c.col + 0.5, y: c.lane + 0.62 };
      const at = perspective.toScreen(foot);
      this.starGhosts[i]?.setPosition(at.x, at.y).setScale(caltropScale(perspective.cellWidthAt(foot)) * 1.3).setDepth(entityDepth(at.y)).setVisible(true);
    });
    const first = blocker === 'occupied' || blocker === 'molten' ? cells.find(taken) : undefined;
    if (!first) return;
    const { screen, cellWidth } = plantPlacement(first);
    const why = [{ text: isMolten(match, first) ? text().board.molten : text().board.iceBlocked, tone: 'blocked' as const }];
    label.show(`caltrops:${keyOf(first)}`, why, screen.x, screen.y - cellWidth * 1.12, cellWidth);
  }

  /** La partida acabo: las ruedas que rodaban se funden y las tracas se apagan. */
  clear(): void {
    for (const view of this.wheels.values()) view.leave();
    this.wheels.clear();
    for (const view of this.firecrackers.values()) view.destroy();
    this.firecrackers.clear();
  }
}
