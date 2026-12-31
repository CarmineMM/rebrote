/**
 * La traca de Ada en el tablero (T-120): `FirecrackerView` la sube desde su casilla con la mecha encendida, la revienta a la altura de lo que vuela y
 * suelta las chispas que caen sobre cada casilla. `FirecrackerAim` marca donde caera antes de lanzarla.
 *
 * Donde va sale siempre del estado (`Firecracker.ms`), asi que la pausa la para y una partida cargada a medias la pinta donde iba. Se lee sin color
 * que alcanza arriba y que abajo: una flor de papel y su onda en alto, y una marca en el suelo de cada casilla. No hay destellos de pantalla. Con
 * "reducir movimiento" sube recta, revienta con una sola onda y las marcas del suelo solo aparecen y se van. No decide nada (ADR-0008).
 */
import type * as Phaser from 'phaser';
import { FIRECRACKER } from '../../config/balance';
import type { BoardPoint, Cell } from '../../core/board';
import { firecrackerCells, type Firecracker } from '../../core/firecracker';
import { reducedMotion } from '../../reducedMotion';
import { drawCell } from '../boardMarks';
import type { Effects } from '../effects';
import { FLYER_LOOK } from '../flyers/flyerView';
import { DEPTH, entityDepth, perspective } from '../layout';
import { TEX, artInv } from '../textures';
import { FIRECRACKER_DESIGN, KNOT_SIZE, LANTERN_SIZE, LINKS, LINK_SIZE, STICK_SIZE, WHEEL_ART, WHOLE_SIZE, popOrder, type FirecrackerDesign, type PieceArt } from './designs';
import { CONFETTI_SIZE, PAPER_TINTS, POP_SIZE, SPARK_SIZE } from './kit';
import { FIRECRACKER_TEX, FUSE_SIZE } from './textures';

export const FIRECRACKER_LOOK = {
  unitsPerCell: 160,
  /** Se pinta mas grande que su medida: entre plantas y tropas tiene que verse subir. */
  size: 1.3,
  /** Donde apoya en su casilla y por donde caen las chispas. */
  footY: 0.6,
  /** A que altura revienta, en casillas: por el centro de lo que vuela. */
  altitude: FLYER_LOOK.altitude,
  /** La ristra: lo que se menea de lado, en unidades, y cuantas eses hace al subir. */
  wiggle: { units: 20, waves: 1.3 },
  /** La girandula: vueltas que da al subir. */
  turns: 2.6,
  /** El farolillo: grados que se mece y cuantas veces. */
  sway: { degrees: 9, times: 2.5 },
  /** Cada cuanto suelta chispas la mecha, en ms (en Alto). */
  fuseEveryMs: 45,
  /** El reventon de cada casilla: ancho en casillas, lo que dura y lo que tarda la ultima en empezar. */
  pop: { width: 1.05, ms: 280, spreadMs: 180 },
  wave: { ms: 420, tint: 0xfff3c4 },
  /** Las chispas: cuantas por casilla (en Alto), cuanto se abren y lo que se retrasan. */
  sparks: { perCell: 5, spread: 0.34, lagMs: 90, width: 0.13 },
  /** La marca del suelo de cada casilla al caer las chispas. */
  floor: { ms: 460, tint: 0xffc247 },
  confetti: 5,
} as const;

const L = FIRECRACKER_LOOK;

/** Un punto del tablero en pantalla, levantado `cells` casillas del suelo. */
export function aloft(point: BoardPoint, cells: number): { x: number; y: number; cellWidth: number } {
  const at = perspective.toScreen(point);
  const cellWidth = perspective.cellWidthAt(point);
  return { x: at.x, y: at.y - cells * cellWidth, cellWidth };
}

const centerOf = (cell: Cell): BoardPoint => ({ x: cell.col + 0.5, y: cell.lane + L.footY });

const originOf = (art: PieceArt): [number, number] => [art.cx / art.width, art.cy / art.height];

/** Las cuatro esquinas del cuadro de `cells`, en el tablero: las de `firecrackerCells`, de la primera a la ultima. */
function cornersOf(cells: readonly Cell[]): BoardPoint[] {
  const [first, last] = [cells[0], cells[cells.length - 1]];
  return [
    { x: first.col, y: first.lane },
    { x: last.col + 1, y: first.lane },
    { x: last.col + 1, y: last.lane + 1 },
    { x: first.col, y: last.lane + 1 },
  ];
}

/** El mismo cuadro en pantalla, a la altura de lo que vuela. */
const roofOf = (cells: readonly Cell[]) => cornersOf(cells).map((corner) => aloft(corner, L.altitude));

/** Deja en `graphics` el camino cerrado que pasa por `points`, sin pintarlo. */
function polygon(graphics: Phaser.GameObjects.Graphics, points: ReadonlyArray<{ x: number; y: number }>): Phaser.GameObjects.Graphics {
  graphics.beginPath().moveTo(points[0].x, points[0].y);
  for (const p of points.slice(1)) graphics.lineTo(p.x, p.y);
  return graphics.closePath();
}

/** Lo que ha subido, de 0 a 1: sale deprisa y llega frenando. */
const climb = (ms: number): number => 1 - (1 - Math.min(1, Math.max(0, ms / FIRECRACKER.burstMs))) ** 1.7;

export class FirecrackerView {
  private readonly body: Phaser.GameObjects.Container;
  private readonly pieces: Phaser.GameObjects.Image[];
  private readonly fuse: Phaser.GameObjects.Image;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly still = reducedMotion();
  private readonly ground: { x: number; y: number; cellWidth: number };
  private readonly unit: number;
  private readonly center: BoardPoint;
  private nextFuseMs = 0;
  private burstDone = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    private readonly firecracker: Firecracker,
    readonly design: FirecrackerDesign = FIRECRACKER_DESIGN,
  ) {
    this.center = centerOf(firecracker.cell);
    this.ground = aloft(this.center, 0);
    this.unit = (this.ground.cellWidth / L.unitsPerCell) * L.size;
    const inv = artInv();
    const piece = (key: string, art: PieceArt) =>
      scene.add
        .image(0, 0, key)
        .setOrigin(...originOf(art))
        .setScale(inv);
    this.pieces =
      design === 'string'
        ? [...Array.from({ length: LINKS }, (_, i) => piece(FIRECRACKER_TEX.link(i), LINK_SIZE)).reverse(), piece(FIRECRACKER_TEX.knot, KNOT_SIZE)]
        : design === 'pinwheel'
          ? [piece(FIRECRACKER_TEX.stick, STICK_SIZE), piece(FIRECRACKER_TEX.wheel, WHEEL_ART)]
          : [piece(FIRECRACKER_TEX.lantern, LANTERN_SIZE)];
    this.fuse = scene.add.image(0, 0, FIRECRACKER_TEX.fuse).setScale(inv * (34 / FUSE_SIZE.width));
    this.shadow = scene.add.image(this.ground.x, this.ground.y, TEX.shadow).setDepth(DEPTH.groundFx + 1);
    this.body = scene.add
      .container(this.ground.x, this.ground.y, [this.fuse, ...this.pieces])
      .setScale(this.unit)
      .setDepth(entityDepth(this.ground.y) + 61);
    // Cargada a medias, ya reventada: solo quedan las chispas, que caen al llegar su evento.
    if (firecracker.ms >= FIRECRACKER.burstMs) this.hideBody();
    this.sync(firecracker);
  }

  /** La sube como dice el estado: `ms` desde que se encendio. */
  sync({ ms }: Pick<Firecracker, 'ms'>): void {
    if (this.burstDone) return;
    const up = climb(ms);
    const rise = (up * L.altitude * L.unitsPerCell) / L.size;
    const fuse = this.pose(ms / FIRECRACKER.burstMs, rise);
    this.fuse.setPosition(fuse.x, fuse.y).setAngle(this.still ? 0 : ms * 1.4);
    if (!this.still) this.fuse.setScale(artInv() * (34 / FUSE_SIZE.width) * (1 + 0.22 * Math.sin(ms / 28)));
    this.shadow
      .setDisplaySize(this.ground.cellWidth * (0.62 - up * 0.2), this.ground.cellWidth * (0.2 - up * 0.07))
      .setAlpha(0.75 - up * 0.35);
    if (ms < this.nextFuseMs || this.still) return;
    this.nextFuseMs = ms + this.fx.ambientDelay(L.fuseEveryMs);
    this.fx.ember(this.body.x + fuse.x * this.unit, this.body.y + fuse.y * this.unit);
  }

  /** Coloca las piezas a `rise` unidades del suelo, con `t` de 0 a 1; devuelve donde arde la mecha. */
  private pose(t: number, rise: number): { x: number; y: number } {
    if (this.design === 'string') return this.poseString(t, rise);
    if (this.design === 'pinwheel') {
      const [stick, wheel] = this.pieces;
      const lean = this.still ? 0 : Math.sin(t * Math.PI * 2) * 5;
      const y = -rise - 40 * (1 - t);
      stick.setPosition(0, y).setAngle(lean);
      wheel.setPosition(0, y).setAngle(this.still ? 0 : t * L.turns * 360);
      return { x: -Math.sin((lean * Math.PI) / 180) * STICK_SIZE.height * 0.9, y: y + STICK_SIZE.height * 0.9 };
    }
    const [lantern] = this.pieces;
    const sway = this.still ? 0 : Math.sin(t * Math.PI * 2 * L.sway.times) * L.sway.degrees;
    const y = -rise - 60 * (1 - t);
    lantern.setPosition(sway * 1.4, y).setAngle(-sway);
    return { x: sway * 2.6, y: y + LANTERN_SIZE.height - LANTERN_SIZE.cy - 6 };
  }

  /**
   * La ristra: el lazo tira y cada eslabon sigue el mismo camino, un poco despues. Lo que aun no ha despegado espera enroscado en el suelo.
   */
  private poseString(t: number, rise: number): { x: number; y: number } {
    const length = LINKS * LINK_SIZE.step;
    // Al llegar arriba, la mitad queda por encima de lo que vuela y la mitad por debajo.
    const head = rise + (length / 2) * Math.min(1, t * 1.4);
    const amount = this.still ? 0 : L.wiggle.units;
    const place = (behind: number): { x: number; y: number } => {
      const height = head - behind * LINK_SIZE.step;
      if (height > 0) return { x: Math.sin((height / 150) * L.wiggle.waves * Math.PI * 2 - t * 7) * amount * Math.min(1, height / 40), y: -height };
      return { x: Math.sin(behind * 1.9) * Math.min(30, -height * 0.7), y: Math.cos(behind * 1.9) * 7 };
    };
    const tilt = (from: { x: number; y: number }, to: { x: number; y: number }) => (Math.atan2(to.x - from.x, Math.max(4, to.y - from.y)) * -180) / Math.PI;
    for (let i = 0; i < LINKS; i++) {
      const at = place(i + 1);
      // `pieces` lleva la cola primero, para que cada eslabon tape al de debajo.
      this.pieces[LINKS - 1 - i].setPosition(at.x, at.y).setAngle(tilt(place(i), place(i + 2)));
    }
    const knot = place(0);
    this.pieces[LINKS].setPosition(knot.x, knot.y).setAngle(tilt(knot, place(1)));
    return place(LINKS + 0.75);
  }

  /** Revienta arriba: una flor de papel en alto por cada casilla que alcanza, con su onda, y las chispas empiezan a caer. */
  burst(): void {
    if (this.burstDone) return;
    this.hideBody();
    this.wave();
    const cells = firecrackerCells(this.firecracker.cell);
    if (this.still) return this.quietBurst(cells);
    for (const { cell, turn } of popOrder(this.design, this.firecracker.cell, cells)) this.scene.time.delayedCall(turn * L.pop.spreadMs, () => this.pop(cell));
    for (const cell of cells) this.rain(cell);
  }

  /** Las chispas llegan al suelo: cada casilla se marca con su cuadro. */
  sparks(): void {
    this.hideBody();
    const marks = this.scene.add.graphics().setDepth(DEPTH.groundFx + 2);
    const cells = firecrackerCells(this.firecracker.cell);
    for (const cell of cells) {
      drawCell(marks, cell, L.floor.tint, 0.3, 4);
      if (this.still) continue;
      const at = aloft(centerOf(cell), 0);
      this.fx.groundRing(at.x, at.y, at.cellWidth * 0.95, at.cellWidth * 0.36, 0xfff3c4, DEPTH.groundFx + 3, 320, 0.95);
      this.fx.embers(at.x, at.y - at.cellWidth * 0.05, 3);
    }
    this.scene.tweens.add({ targets: marks, alpha: 0, duration: L.floor.ms, ease: 'Quad.In', onComplete: () => marks.destroy() });
    this.destroy();
  }

  destroy(): void {
    this.burstDone = true;
    this.body.destroy();
    this.shadow.destroy();
  }

  private hideBody(): void {
    this.burstDone = true;
    this.body.setVisible(false);
    this.shadow.setVisible(false);
  }

  private wave(): void {
    const at = aloft(this.center, L.altitude);
    const side = at.cellWidth * FIRECRACKER.span;
    this.fx.groundRing(at.x, at.y, side * 1.08, side * 0.62, L.wave.tint, entityDepth(this.ground.y) + 62, L.wave.ms, 1);
  }

  /** Con "reducir movimiento": en vez de flores y chispas, el cuadro que alcanza, quieto en alto, que se apaga. */
  private quietBurst(cells: readonly Cell[]): void {
    const roof = this.scene.add.graphics().setDepth(entityDepth(this.ground.y) + 61);
    polygon(roof.fillStyle(L.wave.tint, 0.35).lineStyle(5, L.floor.tint, 1), roofOf(cells)).fillPath().strokePath();
    this.scene.tweens.add({ targets: roof, alpha: 0, duration: L.floor.ms, ease: 'Quad.In', onComplete: () => roof.destroy() });
  }

  /** El petardo de una casilla: se abre en flor, gira un poco y se cae a trozos. */
  private pop(cell: Cell): void {
    const { scene } = this;
    const at = aloft(centerOf(cell), L.altitude);
    const depth = entityDepth(aloft(centerOf(cell), 0).y) + 63;
    const size = (at.cellWidth * L.pop.width) / POP_SIZE.width;
    const flower = scene.add
      .image(at.x, at.y, FIRECRACKER_TEX.pop)
      .setScale(size * 0.3 * artInv())
      .setAngle((cell.col * 47 + cell.lane * 31) % 90)
      .setDepth(depth);
    scene.tweens.add({ targets: flower, scale: size * artInv(), angle: flower.angle + 24, duration: L.pop.ms * 0.45, ease: 'Back.Out' });
    scene.tweens.add({ targets: flower, alpha: 0, scale: size * 1.12 * artInv(), delay: L.pop.ms * 0.45, duration: L.pop.ms * 0.55, ease: 'Quad.In', onComplete: () => flower.destroy() });
    const bits = this.fx.count(L.confetti);
    for (let i = 0; i < bits; i++) this.confetti(at, depth, i);
  }

  /** Un papelito que salta y cae meciendose. */
  private confetti(from: { x: number; y: number; cellWidth: number }, depth: number, order: number): void {
    const { scene } = this;
    const { cellWidth } = from;
    const side = (Math.random() - 0.5) * 2;
    const bit = scene.add
      .image(from.x, from.y, FIRECRACKER_TEX.confetti)
      .setTint(PAPER_TINTS[(order + this.firecracker.id) % PAPER_TINTS.length])
      .setScale(((cellWidth * 0.11) / CONFETTI_SIZE.width) * artInv())
      .setAngle(Math.random() * 180)
      .setDepth(depth + 1);
    const ms = 620 + Math.random() * 380;
    scene.tweens.add({ targets: bit, x: from.x + side * cellWidth * 0.75, angle: bit.angle + side * 420, duration: ms, ease: 'Quad.Out' });
    scene.tweens.add({ targets: bit, y: from.y + cellWidth * (0.7 + Math.random() * 0.7), duration: ms, ease: 'Back.In' });
    scene.tweens.add({ targets: bit, alpha: 0, delay: ms * 0.7, duration: ms * 0.3, onComplete: () => bit.destroy() });
  }

  /** Las chispas de una casilla: caen rectas desde lo alto y llegan al suelo cuando la regla da el golpe de abajo. */
  private rain(cell: Cell): void {
    const { scene, fx } = this;
    const { perCell, spread, lagMs, width } = L.sparks;
    const fallMs = FIRECRACKER.sparksMs - FIRECRACKER.burstMs;
    const count = Math.max(2, fx.count(perCell));
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + cell.col + cell.lane * 2;
      const foot = { x: cell.col + 0.5 + Math.cos(angle) * spread, y: cell.lane + L.footY + Math.sin(angle) * spread * 0.8 };
      const from = aloft(foot, L.altitude);
      const to = aloft(foot, 0);
      const spark = scene.add
        .image(from.x, from.y, FIRECRACKER_TEX.spark)
        .setOrigin(0.5, SPARK_SIZE.tipY / SPARK_SIZE.height)
        .setScale(((to.cellWidth * width) / SPARK_SIZE.width) * artInv())
        .setAlpha(0)
        .setDepth(entityDepth(to.y) + 1);
      const lag = Math.random() * lagMs;
      scene.tweens.add({ targets: spark, alpha: 1, delay: lag, duration: 70 });
      scene.tweens.add({ targets: spark, y: to.y, delay: lag, duration: fallMs - lag, ease: 'Quad.In', onComplete: () => spark.destroy() });
    }
  }
}

/**
 * Donde caera la traca (T-120): sus casillas en el suelo y, a la altura de lo que vuela, el mismo cuadro levantado sobre cuatro postes de puntos. Asi
 * se ve que da en los dos sitios sin mirar el color. En medio, la traca fantasma. A lo que vuela dentro le sale una flecha hacia arriba: se ira.
 */
export class FirecrackerAim {
  private readonly box: Phaser.GameObjects.Graphics;
  private readonly ghost: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, alpha: number, design: FirecrackerDesign = FIRECRACKER_DESIGN) {
    this.box = scene.add.graphics().setVisible(false);
    this.ghost = scene.add
      .image(0, 0, FIRECRACKER_TEX.whole(design))
      .setOrigin(WHOLE_SIZE.cx / WHOLE_SIZE.width, WHOLE_SIZE.footY / WHOLE_SIZE.height)
      .setAlpha(alpha)
      .setVisible(false);
  }

  hide(): void {
    this.box.clear().setVisible(false);
    this.ghost.setVisible(false);
  }

  show(cell: Cell, highlight: Phaser.GameObjects.Graphics, color: number, flyers: ReadonlyArray<{ readonly x: number; readonly lane: number }>): void {
    const cells = firecrackerCells(cell);
    for (const c of cells) drawCell(highlight, c, color, 0.25, 4);
    const corners = cornersOf(cells);
    const roof = roofOf(cells);
    const box = this.box.clear().setVisible(true).setDepth(DEPTH.foreground - 3);
    // El contorno oscuro de debajo hace que el cuadro se lea tambien sobre el cielo y los edificios.
    for (const [width, tint, alpha] of [[8, 0x3a2408, 0.45], [4, color, 0.95]] as const) {
      polygon(box.lineStyle(width, tint, alpha), roof).strokePath();
    }
    polygon(box.fillStyle(color, 0.1), roof).fillPath();
    corners.forEach((corner, i) => {
      const foot = aloft(corner, 0);
      const dots = 9;
      for (let k = 1; k < dots; k++) {
        const y = foot.y + ((roof[i].y - foot.y) * k) / dots;
        const r = foot.cellWidth * 0.032;
        box.fillStyle(0x3a2408, 0.55).fillCircle(foot.x, y, r + 2).fillStyle(color, 1).fillCircle(foot.x, y, r);
      }
    });
    for (const flyer of flyers) this.arrow({ x: flyer.x, y: flyer.lane + L.footY });
    const at = aloft(centerOf(cell), 0);
    this.ghost
      .setPosition(at.x, at.y)
      .setScale(((at.cellWidth * 1.1) / WHOLE_SIZE.height) * artInv())
      .setDepth(entityDepth(at.y) + 1)
      .setVisible(true);
  }

  /** La flecha hacia arriba, encima de lo que vuela en `point`. */
  private arrow(point: BoardPoint): void {
    const at = aloft(point, L.altitude + 0.62);
    const s = at.cellWidth * 0.17;
    const arrow = [
      { x: at.x, y: at.y - s * 1.3 },
      { x: at.x + s, y: at.y - s * 0.1 },
      { x: at.x + s * 0.42, y: at.y - s * 0.1 },
      { x: at.x + s * 0.42, y: at.y + s * 1.1 },
      { x: at.x - s * 0.42, y: at.y + s * 1.1 },
      { x: at.x - s * 0.42, y: at.y - s * 0.1 },
      { x: at.x - s, y: at.y - s * 0.1 },
    ];
    polygon(this.box.fillStyle(0xfff8e0, 1).lineStyle(3, 0x5a3806, 1), arrow).fillPath().strokePath();
  }
}
