/**
 * Lo que Chernobyl deja en el suelo (T-080), en pantalla: `SlagField` pinta la escoria de cada casilla fundida (CH-07) y la
 * casilla siguiente de su camino, que brilla al rojo (CH-04). Sale del estado (`MatchState.slag` y `glowingCell`), asi que
 * una partida cargada en mitad de la pelea se ve igual. Va en el suelo, por debajo de plantas y enemigos.
 *
 * Sobre la casilla al rojo flota un aviso, una gota con la punta hacia abajo, unida a su centro por un haz, por encima de todo:
 * la plancha del Brick de delante tapa la casilla justo cuando importa, y lo que se esta fundiendo tambien. Cada casilla al
 * rojo es un `HotMark`: la de su camino y, desde T-085, la del metal que escupio (CH-11), que brilla siempre a tope hasta que
 * funde (el charco que burbujea encima va en `moltenSpitView.ts`).
 *
 * La escoria recien hecha sale al rojo y se enfria en unos segundos; despues le laten las grietas (solo con los brillos del
 * nivel grafico: en Bajo se ve la costra con sus grietas pintadas, que ya se distingue del suelo). La casilla al rojo late
 * despacio y, los ultimos segundos antes de que llegue (`CHERNOBYL.glowStrongMs`), mas fuerte y deprisa, con chispas.
 */
import * as Phaser from 'phaser';
import type { Cell } from '../core/board';
import { CHERNOBYL_TEX } from './chernobylTextures';
import type { Effects } from './effects';
import { DEPTH, perspective } from './layout';
import { SLAG_SIZE } from './slagArt';

export const SLAG_LOOK = {
  /** Lo que tarda la escoria recien hecha en enfriarse, y su brillo de reposo (minimo y maximo del latido). */
  coolMs: 2600,
  rest: { min: 0.12, max: 0.34, periodMs: 1700 },
  /** La casilla al rojo: lo que se ve en calma y avisando (minimo y maximo), y lo que dura cada latido. */
  hot: { calm: [0.35, 0.7], strong: [0.65, 1], calmMs: 900, strongMs: 260, sparkEveryMs: 420 },
  /** Lo que tarda en deshacerse la de una casilla reparada (0.30.17), en ms. */
  repairMs: 420,
  /** Lo que ocupa cada una respecto a la casilla. */
  fill: 1.02,
  /**
   * El aviso que flota encima: su ancho y su altura sobre el suelo, en casillas (justo por encima de la plancha de un Brick), lo
   * que sube y baja y su latido; en calma, mas tenue. Su haz baja hasta el centro de la casilla, con `beamAlpha` de su brillo;
   * sin sumarse a lo de debajo, que sobre el cesped claro no se veria. Al salir en otra casilla, crece con un rebote (`popMs`).
   */
  marker: { width: 0.28, lift: 1, bob: 0.04, bobMs: 900, calmAlpha: 0.7, strongScale: 1.15, beamWidth: 0.12, beamAlpha: 0.8, popMs: 280 },
} as const;

interface Patch {
  readonly cell: Cell;
  readonly base: Phaser.GameObjects.Image;
  readonly glow: Phaser.GameObjects.Image | null;
  /** Lo que le queda de calor de recien hecha (1 al rojo, 0 fria). */
  heat: { v: number };
}

const keyOf = (cell: Cell): string => `${cell.lane}:${cell.col}`;

const sameCell = (a: Cell | null, b: Cell | null): boolean => a !== null && b !== null && a.lane === b.lane && a.col === b.col;

/** Centro de la casilla en pantalla y lo que mide ahi de ancho y de alto, con la perspectiva. */
export function cellBox(cell: Cell): { x: number; y: number; width: number; height: number } {
  const x = cell.col + 0.5;
  const center = perspective.toScreen({ x, y: cell.lane + 0.5 });
  const back = perspective.toScreen({ x, y: cell.lane });
  const front = perspective.toScreen({ x, y: cell.lane + 1 });
  return { x: center.x, y: center.y, width: perspective.cellWidthAt({ x, y: cell.lane + 0.5 }), height: Math.abs(front.y - back.y) };
}

/** Una casilla al rojo (CH-04, CH-11): el resplandor en el suelo y el aviso que flota encima, con su haz. */
class HotMark {
  private readonly hot: Phaser.GameObjects.Image;
  private readonly marker: Phaser.GameObjects.Image;
  private readonly beam: Phaser.GameObjects.Image;
  private cell: Cell | null = null;
  private nextSpark = 0;
  /** Lo que ha salido al cambiar de casilla: 0 recien puesta, 1 del todo. */
  private readonly pop = { v: 1 };

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
  ) {
    this.hot = scene.add.image(0, 0, CHERNOBYL_TEX.hot).setDepth(DEPTH.groundFx + 0.8).setVisible(false);
    // Por encima de enemigos, matas y del primer plano, y por debajo de las monedas y los textos.
    this.marker = scene.add
      .image(0, 0, CHERNOBYL_TEX.marker)
      .setOrigin(0.5, 1)
      .setDepth(DEPTH.droppedCoins - 1)
      .setVisible(false);
    this.beam = scene.add
      .image(0, 0, CHERNOBYL_TEX.beam)
      .setOrigin(0.5, 1)
      .setDepth(DEPTH.droppedCoins - 1.5)
      .setVisible(false);
  }

  /** En cada fotograma: la casilla que brilla (o ninguna), `strong` si avisa ya. Con `animate`, la nueva sale con un rebote. */
  sync(cell: Cell | null, strong: boolean, now: number, animate: boolean): void {
    if (!sameCell(cell, this.cell)) {
      this.cell = cell;
      this.hot.setVisible(cell !== null);
      this.marker.setVisible(cell !== null);
      this.beam.setVisible(cell !== null);
      if (cell) {
        const box = cellBox(cell);
        this.hot.setPosition(box.x, box.y).setDisplaySize(box.width * SLAG_LOOK.fill, box.height * SLAG_LOOK.fill);
        this.scene.tweens.killTweensOf(this.pop);
        this.pop.v = animate ? 0 : 1;
        if (animate) this.scene.tweens.add({ targets: this.pop, v: 1, duration: SLAG_LOOK.marker.popMs, ease: 'Back.Out' });
      }
    }
    if (!cell) return;
    const { hot, marker } = SLAG_LOOK;
    const [min, max] = strong ? hot.strong : hot.calm;
    const period = strong ? hot.strongMs : hot.calmMs;
    const beat = 0.5 + 0.5 * Math.sin((now / period) * Math.PI * 2);
    const pop = Math.max(0, this.pop.v);
    this.hot.setAlpha((min + (max - min) * beat) * Math.min(1, pop));
    const box = cellBox(cell);
    const width = box.width * marker.width * (strong ? 1 + (marker.strongScale - 1) * beat : 1) * pop;
    const bob = Math.sin((now / marker.bobMs) * Math.PI * 2) * marker.bob * box.width;
    const alpha = strong ? 1 : marker.calmAlpha;
    const tipY = box.y - box.width * marker.lift + bob;
    this.marker
      .setPosition(box.x, tipY)
      .setDisplaySize(Math.max(1, width), Math.max(1, (width * SLAG_SIZE.marker.height) / SLAG_SIZE.marker.width))
      .setAlpha(alpha);
    this.beam
      .setPosition(box.x, box.y)
      .setDisplaySize(box.width * marker.beamWidth, Math.max(1, (box.y - tipY) * Math.min(1, pop)))
      .setAlpha(alpha * marker.beamAlpha * (strong ? 0.7 + 0.3 * beat : 1));
    if (strong && now >= this.nextSpark) {
      this.nextSpark = now + hot.sparkEveryMs;
      this.fx.embers(box.x, box.y, 2);
    }
  }
}

export class SlagField {
  private readonly patches = new Map<string, Patch>();
  /** La casilla siguiente de su camino (CH-04) y la del metal que escupio (CH-11). */
  private readonly path: HotMark;
  private readonly spit: HotMark;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
  ) {
    this.path = new HotMark(scene, fx);
    this.spit = new HotMark(scene, fx);
  }

  /**
   * En cada fotograma: la escoria de `slag` (las nuevas, al rojo si `animate`), la casilla que brilla, `strong` si llega ya, y la
   * del metal que escupio (`spit`, T-085), siempre a tope. Si las dos son la misma, se ve una.
   */
  sync(slag: readonly Cell[], glowing: Cell | null, strong: boolean, spit: Cell | null = null, animate = true): void {
    // La que ya no esta fundida se quita: la reparo recolocar (0.30.17) o empezo una partida nueva.
    for (const patch of [...this.patches.values()]) if (!slag.some((cell) => sameCell(cell, patch.cell))) this.remove(patch, animate);
    for (const cell of slag) if (!this.patches.has(keyOf(cell))) this.add(cell, animate);
    const now = this.scene.time.now;
    const { rest } = SLAG_LOOK;
    const beat = 0.5 + 0.5 * Math.sin((now / rest.periodMs) * Math.PI * 2);
    for (const patch of this.patches.values()) {
      if (!patch.glow) continue;
      patch.glow.setAlpha(Math.max(patch.heat.v, rest.min + (rest.max - rest.min) * beat));
    }
    this.path.sync(sameCell(glowing, spit) ? null : glowing, strong, now, false);
    this.spit.sync(spit, true, now, animate);
  }

  /** Una casilla recien fundida: la escoria sale al rojo con un golpe de chispas y humo, y se enfria. */
  private add(cell: Cell, animate: boolean): void {
    const box = cellBox(cell);
    const base = this.scene.add
      .image(box.x, box.y, CHERNOBYL_TEX.slag)
      .setDisplaySize(box.width * SLAG_LOOK.fill, box.height * SLAG_LOOK.fill)
      .setDepth(DEPTH.groundFx + 0.5);
    const glow = this.fx.quality.glows
      ? this.scene.add
          .image(box.x, box.y, CHERNOBYL_TEX.slagGlow)
          .setDisplaySize(box.width * SLAG_LOOK.fill, box.height * SLAG_LOOK.fill)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(DEPTH.groundFx + 0.6)
      : null;
    const patch: Patch = { cell, base, glow, heat: { v: animate ? 1 : 0 } };
    this.patches.set(keyOf(cell), patch);
    if (!animate) return;
    const { scaleX, scaleY } = base;
    base.setScale(scaleX * 0.4, scaleY * 0.4);
    this.scene.tweens.add({ targets: base, scaleX, scaleY, duration: 380, ease: 'Back.Out' });
    this.scene.tweens.add({ targets: patch.heat, v: 0, duration: SLAG_LOOK.coolMs, ease: 'Quad.In' });
    this.fx.ring(box.x, box.y, box.width * 1.1, 0xff7a1a, DEPTH.groundFx + 1, 420);
    this.fx.embers(box.x, box.y, 8);
    this.fx.smoke(box.x, box.y - box.height * 0.3, 3);
  }

  /** Una casilla reparada: la costra se encoge y se deshace en humo, y vuelve a verse el suelo. */
  private remove(patch: Patch, animate: boolean): void {
    this.patches.delete(keyOf(patch.cell));
    const pieces = patch.glow ? [patch.base, patch.glow] : [patch.base];
    this.scene.tweens.killTweensOf([patch.heat, patch.base]);
    if (!animate) {
      for (const piece of pieces) piece.destroy();
      return;
    }
    for (const piece of pieces) {
      const { scaleX, scaleY } = piece;
      this.scene.tweens.add({ targets: piece, scaleX: scaleX * 0.6, scaleY: scaleY * 0.6, alpha: 0, duration: SLAG_LOOK.repairMs, ease: 'Quad.In', onComplete: () => piece.destroy() });
    }
    const box = cellBox(patch.cell);
    this.fx.smoke(box.x, box.y - box.height * 0.2, 4);
    this.fx.sparkles(box.x, box.y, 6);
  }
}
