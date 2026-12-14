/**
 * Vistas de tablero de la galeria de los injertos (T-071, `/proposals/injertos.html`): minas y muros, el tablero y la
 * familia. Son el cesped de verdad con la camara inclinada y las vistas del juego (`MineView`, `WallView`, `CrossbowView`,
 * `BoltView` y la batalla de la portada, `TitleCover`), con las texturas de cada propuesta. Solo desarrollo: sus textos van
 * en español sin `src/i18n/`.
 */
import * as Phaser from 'phaser';
import { BOARD, CROSSBOW, MINE, SHIELD } from '../game/config/balance';
import type { Cell } from '../game/core/board';
import { createBolt, type Bolt, type Crossbow } from '../game/core/gadgets';
import { createMine, type Mine } from '../game/core/match';
import type { CannonCount, ElementType, MineElement } from '../game/core/plants';
import { applyPostFx } from '../game/scenes/sceneKit';
import { createAmbience, type Ambience } from '../game/view/ambience';
import { BoltView } from '../game/view/boltView';
import { CrossbowView } from '../game/view/crossbowView';
import { Effects } from '../game/view/effects';
import { DEPTH, perspective } from '../game/view/layout';
import { MineView } from '../game/view/mineView';
import { PLANT_LOOK } from '../game/view/plantView';
import { QUALITY_PROFILES, type QualityProfile } from '../game/view/quality';
import { GARDEN_SCENERY, OUTSIDE_SCENERY } from '../game/view/scenery';
import { GRAFT_SHOOTERS } from '../game/view/shooters/catalog';
import { TitleCover, type CoverCast, type EnemySpot, type PlantSpot } from '../game/view/titleCover';
import type { WallWear } from '../game/view/wallArt';
import { WallView } from '../game/view/wallView';
import { GRAFT_ROWS, GRAFT_SCENES, LABEL_STYLE, LAB_ROWS, TODAY_ROW, keepFitted, paintLab, rowOf, type LabRow } from './graftLabArt';
import type { GraftSceneData } from './graftLabShowcase';

const qualityOf = (data: Partial<GraftSceneData>): QualityProfile => QUALITY_PROFILES[data.quality ?? 'high'];

/** Vida del muro para enseñar cada desgaste (`wallWear`): entero, mordido y casi roto. */
const WEAR_HP: Record<WallWear, number> = { 0: SHIELD.wallHp, 1: SHIELD.wallHp * 0.5, 2: SHIELD.wallHp * 0.2 };

/** Pies de lo sembrado en `cell`, en pantalla, y su ancho de casilla. */
function footOf(cell: Cell): { x: number; y: number; cellWidth: number } {
  const foot = { x: cell.col + 0.5, y: cell.lane + PLANT_LOOK.footY };
  return { ...perspective.toScreen(foot), cellWidth: perspective.cellWidthAt(foot) };
}

/** Nombre de cada carril, a la izquierda del cesped. */
function laneLabels(scene: Phaser.Scene, quality: QualityProfile, names: readonly string[]): void {
  names.forEach((name, lane) => {
    const at = perspective.toScreen({ x: -0.15, y: lane + 0.55 });
    scene.add
      .text(at.x, at.y, name, { ...LABEL_STYLE, fontSize: '22px', align: 'right', resolution: quality.renderScale })
      .setOrigin(1, 0.5)
      .setDepth(DEPTH.floatText);
  });
}

/** Rotulo de cada columna, sobre el cesped. */
function columnLabels(scene: Phaser.Scene, quality: QualityProfile, labels: ReadonlyArray<readonly [number, string]>): void {
  for (const [col, label] of labels) {
    const at = perspective.toScreen({ x: col + 0.5, y: -0.95 });
    scene.add
      .text(at.x, at.y, label, { ...LABEL_STYLE, fontSize: '19px', align: 'center', resolution: quality.renderScale })
      .setOrigin(0.5, 1)
      .setDepth(DEPTH.floatText);
  }
}

/** Escenario y tablero comunes: el cesped y lo que se mueve en el, con los filtros del nivel grafico. */
function setUpBoard(scene: Phaser.Scene, quality: QualityProfile, outside = false): { ambience: Ambience; fx: Effects } {
  paintLab(scene, quality);
  keepFitted(scene, quality);
  const ambience = createAmbience(scene, quality, { scenery: outside ? OUTSIDE_SCENERY : GARDEN_SCENERY });
  applyPostFx(scene, quality);
  scene.input.setDefaultCursor('default');
  return { ambience, fx: new Effects(scene, quality) };
}

let boltIds = 1;

/**
 * La ballesta de Ada en la galeria: se tensa con la recarga de verdad (`CROSSBOW.fireIntervalMs`), dispara y su virote
 * cruza el carril atravesando a los enemigos que haya en `targets` (sus x, en casillas). No hace daño: es para verla.
 */
class LabCrossbow {
  private readonly view: CrossbowView;
  private readonly bolts: Array<{ bolt: Bolt; view: BoltView; pierced: number }> = [];
  private reloadMs: number;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    private readonly cell: Cell,
    offsetMs: number,
    private readonly targets: readonly number[],
  ) {
    this.reloadMs = offsetMs;
    this.view = new CrossbowView(scene, fx, cell, this.state(), true);
  }

  update(deltaMs: number): void {
    this.reloadMs -= deltaMs;
    if (this.reloadMs <= 0) {
      this.reloadMs = CROSSBOW.fireIntervalMs;
      this.view.shoot();
      const bolt = createBolt(boltIds++, this.cell);
      this.bolts.push({ bolt, view: new BoltView(this.scene, this.fx, bolt, true), pierced: 0 });
    }
    this.view.sync(this.state());
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const flying = this.bolts[i];
      const from = flying.bolt.x;
      const to = from + (CROSSBOW.boltSpeed * deltaMs) / 1000;
      for (const x of this.targets) if (x > from && x <= to) flying.view.pierce({ x, y: this.cell.lane + PLANT_LOOK.footY }, flying.pierced++);
      flying.bolt = { ...flying.bolt, x: to };
      flying.view.sync(flying.bolt);
      if (to > BOARD.columns + 0.3) {
        flying.view.vanish();
        this.bolts.splice(i, 1);
      }
    }
  }

  private state(): Crossbow {
    return { kind: 'crossbow', hp: CROSSBOW.hp, reloadMs: Math.max(0, this.reloadMs) };
  }
}

/** Enemigos que vienen por cada carril (como en la portada, andan en su sitio): lejos de las minas, que no se armen solas. */
function comingEnemies(lanes: readonly number[]): EnemySpot[] {
  const kinds = ['worm', 'armored', 'worm', 'worm', 'armored'] as const;
  return lanes.map((lane, i) => ({ kind: kinds[i % kinds.length], lane, x: 6.8 + (i % 2) * 0.55, level: [2, 5, 3, 10, 1][i % 5], haste: i === 3 ? 1.25 : 1 }));
}

// ---------------------------------------------------------------------------
// Minas y muros

interface LabMine {
  row: LabRow;
  element: MineElement;
  cell: Cell;
  view: MineView | null;
  mine: Mine;
}

interface LabWall {
  view: WallView;
  wear: WallWear;
}

/** Columnas de la vista "Minas y muros": las dos minas, un hueco y los tres desgastes del muro. */
const ARSENAL = {
  mines: [
    [0, 'fire'],
    [1, 'ice'],
  ] as const,
  walls: [
    [3, 0],
    [4, 1],
    [5, 2],
  ] as const,
  /** Lo que tarda en volver a brotar una mina que exploto, y en armarse sola al abrir la vista. */
  regrowMs: 1400,
  firstArmMs: 1600,
} as const;

/**
 * Minas y muros (IJ-04 e IJ-05): un carril por propuesta y otro con lo de hoy. Las minas de fuego y de hielo se arman todas
 * a la vez ("Armar minas"), cuentan y explotan con la vista de verdad, y vuelven a brotar. Los muros, entero, mordido y casi
 * roto; "Gastar muros" los pasa al siguiente desgaste, soltando lo suyo como en el juego.
 */
export class GraftArsenalScene extends Phaser.Scene {
  private quality: QualityProfile = QUALITY_PROFILES.high;
  private ambience!: Ambience;
  private fx!: Effects;
  private mines: LabMine[] = [];
  private walls: LabWall[] = [];

  constructor() {
    super(GRAFT_SCENES.arsenal);
  }

  init(data: Partial<GraftSceneData>): void {
    this.quality = qualityOf(data);
    this.mines = [];
    this.walls = [];
  }

  create(): void {
    ({ ambience: this.ambience, fx: this.fx } = setUpBoard(this, this.quality));
    laneLabels(this, this.quality, LAB_ROWS.map((row) => row.short));
    columnLabels(this, this.quality, [
      [0, 'Mina\nde fuego'],
      [1, 'Mina\nde hielo'],
      [3, 'Muro\nentero'],
      [4, 'Muro\nmordido'],
      [5, 'Muro\ncasi roto'],
    ]);
    LAB_ROWS.forEach((row, lane) => {
      ARSENAL.mines.forEach(([col, element], i) => {
        const cell = { lane, col };
        const mine = createMine(element);
        this.time.delayedCall(lane * 90 + i * 40, () => {
          this.mines.push({ row, element, cell, mine, view: new MineView(this, this.fx, element, cell, mine, true, row.mine) });
        });
      });
      ARSENAL.walls.forEach(([col, wear], i) => {
        this.time.delayedCall(lane * 90 + 120 + i * 40, () => {
          this.walls.push({ wear, view: new WallView(this, this.fx, { lane, col }, { kind: 'wall', hp: WEAR_HP[wear] }, true, row.wall) });
        });
      });
    });
    this.time.delayedCall(ARSENAL.firstArmMs, () => this.armAll());
    this.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) => {
      for (const wall of this.walls) if (wall.view.contains(pointer.worldX, pointer.worldY)) wall.view.bitten();
      for (const mine of this.mines) if (mine.view?.contains(pointer.worldX, pointer.worldY)) this.arm(mine);
    });
  }

  /** Arma a la vez todas las minas que esperan: la de cada propuesta al lado de la de hoy. */
  armAll(): void {
    for (const mine of this.mines) this.arm(mine);
  }

  /** Cada muro pasa al siguiente desgaste (del casi roto vuelve a entero). */
  wearWalls(): void {
    for (const wall of this.walls) {
      wall.wear = ((wall.wear + 1) % 3) as WallWear;
      wall.view.bitten();
      wall.view.sync({ kind: 'wall', hp: WEAR_HP[wall.wear] });
    }
  }

  update(_time: number, delta: number): void {
    this.ambience.update(delta);
    for (const mine of this.mines) {
      const { view } = mine;
      if (!view) continue;
      if (mine.mine.fuseMs !== null) {
        const fuseMs = mine.mine.fuseMs - delta;
        mine.mine = { ...mine.mine, fuseMs: Math.max(0, fuseMs) };
        if (fuseMs <= 0) {
          view.explode();
          mine.view = null;
          this.time.delayedCall(ARSENAL.regrowMs, () => this.regrow(mine));
          continue;
        }
      }
      view.sync(mine.mine);
    }
  }

  private arm(mine: LabMine): void {
    if (!mine.view || mine.mine.fuseMs !== null) return;
    mine.mine = { ...mine.mine, fuseMs: MINE.countdownMs };
    mine.view.arm();
  }

  private regrow(mine: LabMine): void {
    mine.mine = createMine(mine.element);
    mine.view = new MineView(this, this.fx, mine.element, mine.cell, mine.mine, true, mine.row.mine);
  }
}

// ---------------------------------------------------------------------------
// Tablero

export type BoardScenery = 'garden' | 'outside';

interface BoardData extends GraftSceneData {
  scenery: BoardScenery;
}

/** Variantes de las cuatro primeras casillas de cada carril: cañones, elemento y nivel. */
const BOARD_PLANTS: ReadonlyArray<readonly [CannonCount, ElementType | null, number]> = [
  [1, null, 1],
  [2, 'fire', 5],
  [3, 'ice', 10],
  [2, 'shield', 2],
];

/** Desgaste del muro de cada carril: se ven los tres. */
const BOARD_WEAR: readonly WallWear[] = [0, 1, 2, 1];

/** Carril de delante: ballestas de Ada entre las de 3 cañones de cada propuesta. */
const FRONT_LANE = 4;

/**
 * Tablero: la camara inclinada sobre el cesped del refugio o sobre el escenario de afuera. Un carril por propuesta y otro
 * con lo de hoy, cada uno con sus cuatro variantes, su mina y su muro; delante, la ballesta de Ada con las propuestas. Las
 * tropas vienen (andan en su sitio, como en la portada). Clic en una disparadora: dispara; en una mina: se arma.
 */
export class GraftBoardScene extends Phaser.Scene {
  private quality: QualityProfile = QUALITY_PROFILES.high;
  private scenery: BoardScenery = 'garden';
  private ambience!: Ambience;
  private cover!: TitleCover;
  private crossbows: LabCrossbow[] = [];
  private walls: WallView[] = [];
  private mineCells: Cell[] = [];

  constructor() {
    super(GRAFT_SCENES.board);
  }

  init(data: Partial<BoardData>): void {
    this.quality = qualityOf(data);
    this.scenery = data.scenery ?? 'garden';
    this.crossbows = [];
    this.walls = [];
    this.mineCells = [];
  }

  create(): void {
    const { ambience, fx } = setUpBoard(this, this.quality, this.scenery === 'outside');
    this.ambience = ambience;
    const plants: PlantSpot[] = [];
    const mines: CoverCast['mines'] = [];
    LAB_ROWS.forEach((row, lane) => {
      BOARD_PLANTS.forEach(([cannons, element, level], col) => plants.push({ cell: { lane, col }, cannons, element, level, design: row.design }));
      const cell = { lane, col: 4 };
      mines.push({ cell, element: lane % 2 === 0 ? 'fire' : 'ice', look: row.mine });
      this.mineCells.push(cell);
    });
    GRAFT_SHOOTERS.forEach((design, i) => plants.push({ cell: { lane: FRONT_LANE, col: i + 1 }, cannons: 3, element: null, level: [20, 7, 15][i], design }));
    const enemies = comingEnemies([0, 1, 2, 3, FRONT_LANE]);
    this.cover = new TitleCover(this, fx, { plants, mines, enemies });
    LAB_ROWS.forEach((row, lane) => {
      this.time.delayedCall(300 + lane * 80, () => {
        this.walls.push(new WallView(this, fx, { lane, col: 5 }, { kind: 'wall', hp: WEAR_HP[BOARD_WEAR[lane]] }, true, row.wall));
      });
    });
    const front = enemies.filter((enemy) => enemy.lane === FRONT_LANE).map((enemy) => enemy.x);
    this.crossbows = [0, 4].map((col, i) => new LabCrossbow(this, fx, { lane: FRONT_LANE, col }, 1200 + i * 1700, front));
    laneLabels(this, this.quality, [...LAB_ROWS.map((row) => row.short), 'Ada y\nlas tres']);

    this.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) => {
      if (pointer.button !== 0) return;
      this.cover.press(pointer.worldX, pointer.worldY);
      for (const wall of this.walls) if (wall.contains(pointer.worldX, pointer.worldY)) wall.bitten();
    });
    this.input.on(Phaser.Input.Events.POINTER_MOVE, (pointer: Phaser.Input.Pointer) => this.cover.hover(pointer.worldX, pointer.worldY));
  }

  /** Arma todas las minas a la vez (como un clic en cada una). */
  armAll(): void {
    for (const cell of this.mineCells) {
      const foot = footOf(cell);
      this.cover.press(foot.x, foot.y - foot.cellWidth * 0.3);
    }
  }

  update(_time: number, delta: number): void {
    this.ambience.update(delta);
    this.cover.update(delta);
    for (const crossbow of this.crossbows) crossbow.update(delta);
  }
}

// ---------------------------------------------------------------------------
// Familia

interface FamilyData extends GraftSceneData {
  /** Propuesta (o lo de hoy) cuyas piezas se mezclan con las ballestas. */
  row: string;
  /** Rotulo de quien es cada pieza: Patty o Ada. */
  owners: boolean;
}

type FamilyPiece =
  | { kind: 'shooter'; cell: Cell; cannons: CannonCount; element: ElementType | null; level: number }
  | { kind: 'mine'; cell: Cell; element: MineElement }
  | { kind: 'wall'; cell: Cell; wear: WallWear }
  | { kind: 'crossbow'; cell: Cell };

/** Las piezas mezcladas por el cesped, sin orden: las de Patty (disparadoras, minas y muros) y las ballestas de Ada. */
const FAMILY: readonly FamilyPiece[] = [
  { kind: 'shooter', cell: { lane: 0, col: 0 }, cannons: 2, element: null, level: 1 },
  { kind: 'crossbow', cell: { lane: 0, col: 2 } },
  { kind: 'mine', cell: { lane: 0, col: 4 }, element: 'fire' },
  { kind: 'crossbow', cell: { lane: 1, col: 0 } },
  { kind: 'shooter', cell: { lane: 1, col: 1 }, cannons: 1, element: 'fire', level: 5 },
  { kind: 'wall', cell: { lane: 1, col: 3 }, wear: 0 },
  { kind: 'wall', cell: { lane: 2, col: 0 }, wear: 1 },
  { kind: 'shooter', cell: { lane: 2, col: 2 }, cannons: 3, element: 'ice', level: 10 },
  { kind: 'crossbow', cell: { lane: 2, col: 3 } },
  { kind: 'shooter', cell: { lane: 3, col: 0 }, cannons: 2, element: 'shield', level: 2 },
  { kind: 'crossbow', cell: { lane: 3, col: 1 } },
  { kind: 'mine', cell: { lane: 3, col: 3 }, element: 'ice' },
  { kind: 'crossbow', cell: { lane: 4, col: 0 } },
  { kind: 'shooter', cell: { lane: 4, col: 2 }, cannons: 3, element: 'fire', level: 15 },
  { kind: 'wall', cell: { lane: 4, col: 4 }, wear: 2 },
];

const OWNER_STYLE = {
  patty: { color: '#d9ffb5', stroke: '#24531a' },
  ada: { color: '#ffe3b8', stroke: '#6a3812' },
} as const;

/**
 * Familia: las piezas de Patty de una propuesta y las ballestas de Ada mezcladas por el cesped, para comprobar que se sabe
 * de un vistazo de quien es cada una (lo de Patty siempre lleva algo verde y vivo; lo de Ada, nunca). "¿De quién?" lo dice.
 */
export class GraftFamilyScene extends Phaser.Scene {
  private quality: QualityProfile = QUALITY_PROFILES.high;
  private row: LabRow = GRAFT_ROWS[0];
  private owners = false;
  private ambience!: Ambience;
  private cover!: TitleCover;
  private crossbows: LabCrossbow[] = [];

  constructor() {
    super(GRAFT_SCENES.family);
  }

  init(data: Partial<FamilyData>): void {
    this.quality = qualityOf(data);
    this.row = data.row ? rowOf(data.row) : GRAFT_ROWS[0];
    this.owners = data.owners ?? false;
    this.crossbows = [];
  }

  create(): void {
    const { ambience, fx } = setUpBoard(this, this.quality);
    this.ambience = ambience;
    const row = this.row;
    const plants: PlantSpot[] = [];
    const mines: CoverCast['mines'] = [];
    const enemies = comingEnemies([0, 1, 2, 3, 4]);
    for (const piece of FAMILY) {
      if (piece.kind === 'shooter') plants.push({ cell: piece.cell, cannons: piece.cannons, element: piece.element, level: piece.level, design: row.design });
      if (piece.kind === 'mine') mines.push({ cell: piece.cell, element: piece.element, look: row.mine });
    }
    this.cover = new TitleCover(this, fx, { plants, mines, enemies });
    FAMILY.forEach((piece, i) => {
      if (piece.kind === 'wall') {
        this.time.delayedCall(200 + i * 40, () => new WallView(this, fx, piece.cell, { kind: 'wall', hp: WEAR_HP[piece.wear] }, true, row.wall));
      } else if (piece.kind === 'crossbow') {
        const targets = enemies.filter((enemy) => enemy.lane === piece.cell.lane).map((enemy) => enemy.x);
        this.crossbows.push(new LabCrossbow(this, fx, piece.cell, 900 + i * 430, targets));
      }
      if (this.owners) this.tag(piece);
    });
    const title = row === TODAY_ROW ? 'Hoy (Brote) y la ballesta' : `${row.name} y la ballesta`;
    const at = perspective.toScreen({ x: BOARD.columns / 2, y: -0.95 });
    this.add
      .text(at.x, at.y, title, { ...LABEL_STYLE, fontSize: '26px', resolution: this.quality.renderScale })
      .setOrigin(0.5, 1)
      .setDepth(DEPTH.floatText);

    this.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) => {
      if (pointer.button === 0) this.cover.press(pointer.worldX, pointer.worldY);
    });
    this.input.on(Phaser.Input.Events.POINTER_MOVE, (pointer: Phaser.Input.Pointer) => this.cover.hover(pointer.worldX, pointer.worldY));
  }

  update(_time: number, delta: number): void {
    this.ambience.update(delta);
    this.cover.update(delta);
    for (const crossbow of this.crossbows) crossbow.update(delta);
  }

  /** Rotulo de quien es la pieza, en sus pies: por encima taparia a la del carril de detras. */
  private tag(piece: FamilyPiece): void {
    const ada = piece.kind === 'crossbow';
    const foot = footOf(piece.cell);
    this.add
      .text(foot.x, foot.y - foot.cellWidth * 0.08, ada ? 'Ada' : 'Patty', {
        ...LABEL_STYLE,
        ...OWNER_STYLE[ada ? 'ada' : 'patty'],
        fontSize: '19px',
        resolution: this.quality.renderScale,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.floatText);
  }
}
