/**
 * Vitrina y prueba de silueta de la galeria de los injertos (T-071, `/proposals/injertos.html`). La vitrina pone una fila
 * por propuesta y otra con lo de hoy, con las disparadoras de la vista de verdad (`PlantView`: brotan, respiran, disparan,
 * se fusionan, suben de nivel y se marchitan) y su mina y su muro. La silueta las pone en negro sobre blanco, barajadas.
 * Solo desarrollo: sus textos van en español sin `src/i18n/`.
 */
import * as Phaser from 'phaser';
import type { CannonCount, ElementType, Shooter } from '../game/core/plants';
import { Effects } from '../game/view/effects';
import { DEPTH, WORLD } from '../game/view/layout';
import { mineScale } from '../game/view/mineView';
import { PLANT_LOOK, PlantView } from '../game/view/plantView';
import { QUALITY_PROFILES, type QualityLevel, type QualityProfile } from '../game/view/quality';
import { SHOOTER_CANNONS, type ShooterDesign } from '../game/view/shooters/design';
import { MINE_SIZE, SEED_SIZE, WALL_SIZE, artInv, seedTexture, shooterTexture } from '../game/view/textures';
import { wallScale } from '../game/view/wallView';
import { BOARD_CELL, GRAFT_SCENES, LABEL_STYLE, LAB_ROWS, keepFitted, paintLab, type LabRow } from './graftLabArt';

export interface GraftSceneData {
  quality: QualityLevel;
}

const qualityOf = (data: Partial<GraftSceneData>): QualityProfile => QUALITY_PROFILES[data.quality ?? 'high'];

/** Nivel grafico que lleva la escena (para volver a empezarla igual). */
function levelOf(profile: QualityProfile): QualityLevel {
  return (Object.keys(QUALITY_PROFILES) as QualityLevel[]).find((key) => QUALITY_PROFILES[key] === profile) ?? 'high';
}

// ---------------------------------------------------------------------------
// Vitrina

/** Como estan las piezas: para ver que se leen marchitas (y el muro gastado), oscurecidas y medio transparentes. */
export type ShowcaseLook = 'normal' | 'wilted' | 'dimmed' | 'lifted';

interface ShowcaseData extends GraftSceneData {
  /** `grow`: todas empiezan con 1 cañon y se fusionan hasta los suyos (para ver crecer la forma). */
  start?: 'sprout' | 'grow';
}

const SHOWCASE = {
  top: 74,
  rowHeight: 204,
  labelWidth: 150,
  spacing: 95,
  groupGap: 16,
  /** Separacion de la mina y el muro, que van al final de cada fila. */
  pieceSpacing: 112,
  /** Cada cuanto dispara cada planta (con desfase entre ellas). */
  shotEveryMs: 1700,
  /** La mina de la vitrina pasa de dormida a cuenta atras y vuelve, cada tanto. */
  mineCycleMs: 2600,
  levels: [1, 2, 5, 10, 15, 20],
} as const;

/** Las cuatro variantes de la disparadora (IJ-03). */
const GROUPS: Array<{ title: string; element: ElementType | null }> = [
  { title: 'Normal', element: null },
  { title: 'Fuego', element: 'fire' },
  { title: 'Hielo', element: 'ice' },
  { title: 'Escudo', element: 'shield' },
];

interface ShowcasePlant {
  view: PlantView;
  /** Cañones de su columna, y los que tiene ahora (al crecer van subiendo hasta los de su columna). */
  cannons: CannonCount;
  current: CannonCount;
  element: ElementType | null;
}

interface ShowcasePieces {
  row: LabRow;
  mine: Phaser.GameObjects.Image;
  wall: Phaser.GameObjects.Image;
}

/**
 * Vitrina: una fila por propuesta y otra con lo de hoy. En cada una, 1, 2 y 3 cañones en normal, fuego, hielo y escudo, a
 * tamaño de tablero, respirando y disparando; al final, su mina (dormida y en cuenta atras, por turnos) y su muro.
 */
export class GraftShowcaseScene extends Phaser.Scene {
  private quality: QualityProfile = QUALITY_PROFILES.high;
  private fx!: Effects;
  private plants: ShowcasePlant[] = [];
  private pieces: ShowcasePieces[] = [];
  private firing = true;
  private look: ShowcaseLook = 'normal';
  private level = 0;
  private start: 'sprout' | 'grow' = 'sprout';

  constructor() {
    super(GRAFT_SCENES.showcase);
  }

  init(data: Partial<ShowcaseData>): void {
    this.quality = qualityOf(data);
    this.start = data.start ?? 'sprout';
    this.plants = [];
    this.pieces = [];
    this.level = 0;
    this.look = 'normal';
    this.firing = true;
  }

  create(): void {
    paintLab(this, this.quality);
    keepFitted(this, this.quality);
    this.fx = new Effects(this, this.quality);
    this.paintBackdrop();
    LAB_ROWS.forEach((row, index) => this.addRow(row, index));
    this.time.addEvent({ delay: 120, loop: true, callback: () => this.shootSome() });
    this.time.addEvent({ delay: SHOWCASE.mineCycleMs, loop: true, callback: () => this.toggleMines() });
    if (this.start === 'grow') this.grow();
  }

  /** Dispara o deja de disparar. */
  setFiring(firing: boolean): void {
    this.firing = firing;
  }

  /** Vuelve a sembrar todo, o lo siembra con 1 cañon y lo fusiona hasta sus cañones. */
  replay(start: 'sprout' | 'grow'): void {
    this.scene.restart({ quality: levelOf(this.quality), start });
  }

  /** Sube a todas al siguiente nivel de la lista (y del 20 vuelve al 1). */
  nextLevel(): number {
    this.level = (this.level + 1) % SHOWCASE.levels.length;
    const level = SHOWCASE.levels[this.level];
    for (const plant of this.plants) plant.view.levelUp(level);
    return level;
  }

  setLook(look: ShowcaseLook): void {
    if (look === this.look) return;
    const was = this.look;
    this.look = look;
    for (const { view } of this.plants) {
      if (was === 'wilted') view.bitten(1);
      if (was === 'dimmed') view.setDimmed(false);
      if (was === 'lifted') view.setLifted(false);
      if (look === 'wilted') view.bitten(0.15);
      if (look === 'dimmed') view.setDimmed(true);
      if (look === 'lifted') view.setLifted(true);
    }
    // El muro se gasta con la vida, como la planta se marchita: "marchita" lo enseña casi roto.
    for (const { row, wall } of this.pieces) {
      wall.setTexture(row.wall.texture(look === 'wilted' ? 2 : 0)).setAlpha(look === 'lifted' ? PLANT_LOOK.liftedAlpha : 1);
    }
  }

  /** Fondo: una tarjeta de cesped por grupo y una franja de tierra por fila. */
  private paintBackdrop(): void {
    const g = this.add.graphics().setDepth(DEPTH.land);
    g.fillStyle(0x1d2b1f).fillRect(WORLD.left, WORLD.top, WORLD.width, WORLD.height);
    const cards = this.cards();
    LAB_ROWS.forEach((row, index) => {
      const top = SHOWCASE.top + index * SHOWCASE.rowHeight;
      const today = row.id === 'today';
      for (const { x, width } of cards) {
        g.fillStyle(today ? 0x9ccf74 : 0x8fcf5a).fillRoundedRect(x, top + 6, width, SHOWCASE.rowHeight - 12, 18);
        g.fillStyle(today ? 0x8dc366 : 0x7cc14b).fillRoundedRect(x, top + 6, width, (SHOWCASE.rowHeight - 12) * 0.45, { tl: 18, tr: 18, bl: 0, br: 0 });
        g.fillStyle(0x6b4a2b, 0.55).fillEllipse(x + width / 2, this.footY(index) + 4, width - 22, 18);
      }
    });
    const titles = [...GROUPS.map((group) => group.title), 'Mina · muro'];
    cards.forEach(({ x, width }, i) => {
      this.add
        .text(x + width / 2, SHOWCASE.top - 20, titles[i], { ...LABEL_STYLE, fontSize: '24px', resolution: this.quality.renderScale })
        .setOrigin(0.5)
        .setDepth(DEPTH.floatText);
    });
  }

  /** Centro de cada disparadora de un grupo (`group` de 0 a 3) y de la mina y el muro del final. */
  private plantX(group: number, index: number): number {
    const first = SHOWCASE.labelWidth + SHOWCASE.spacing / 2;
    return first + group * (SHOWCASE.spacing * 3 + SHOWCASE.groupGap) + index * SHOWCASE.spacing;
  }

  private pieceX(index: 0 | 1): number {
    const last = this.plantX(GROUPS.length - 1, 2);
    return last + SHOWCASE.spacing / 2 + SHOWCASE.groupGap + SHOWCASE.pieceSpacing * (index + 0.5);
  }

  /** Tarjetas de fondo: una por variante y otra para la mina y el muro. */
  private cards(): Array<{ x: number; width: number }> {
    const pad = SHOWCASE.groupGap * 0.4;
    const plants = GROUPS.map((_group, i) => ({ x: this.plantX(i, 0) - SHOWCASE.spacing / 2 - pad, width: SHOWCASE.spacing * 3 + pad * 2 }));
    const x = this.pieceX(0) - SHOWCASE.pieceSpacing / 2 - pad;
    return [...plants, { x, width: SHOWCASE.pieceSpacing * 2 + pad * 2 }];
  }

  private footY(index: number): number {
    return SHOWCASE.top + index * SHOWCASE.rowHeight + SHOWCASE.rowHeight - 22;
  }

  private addRow(row: LabRow, index: number): void {
    const footY = this.footY(index);
    this.add
      .text(SHOWCASE.labelWidth - 14, footY - 80, row.name.replace(' (', '\n('), {
        ...LABEL_STYLE,
        fontSize: '24px',
        align: 'right',
        resolution: this.quality.renderScale,
      })
      .setOrigin(1, 0.5)
      .setDepth(DEPTH.floatText);
    GROUPS.forEach((group, g) => {
      SHOOTER_CANNONS.forEach((cannons, i) => this.addPlant(row.design, cannons, group.element, this.plantX(g, i), footY, index * 14 + g * 3 + i));
    });
    this.addPieces(row, footY, index * 14 + 12);
  }

  private addPlant(design: ShooterDesign, cannons: CannonCount, element: ElementType | null, x: number, footY: number, order: number): void {
    const cellWidth = BOARD_CELL;
    const placement = { screen: { x, y: footY }, cellWidth, scale: ((cellWidth * PLANT_LOOK.width) / design.size.width) * artInv() };
    const startCannons = this.start === 'grow' ? 1 : cannons;
    const shooter: Shooter = { cannons: startCannons, element, level: 1 };
    this.time.delayedCall(order * 24, () => {
      const view = new PlantView(this, this.fx, { lane: 2, col: 4 }, shooter, 1, true, design, placement);
      this.plants.push({ view, cannons, current: startCannons, element });
    });
  }

  /** La mina (de fuego) y el muro de la fila, como imagenes que respiran: lo que hacen en el tablero, en "Minas y muros". */
  private addPieces(row: LabRow, footY: number, order: number): void {
    const mineAt = mineScale(BOARD_CELL);
    const mine = this.add
      .image(this.pieceX(0), footY, row.mine.texture('fire', false))
      .setOrigin(MINE_SIZE.footX / MINE_SIZE.width, MINE_SIZE.footY / MINE_SIZE.height)
      .setScale(mineAt)
      .setDepth(DEPTH.entities + footY)
      .setAlpha(0);
    const wallAt = wallScale(BOARD_CELL);
    const wall = this.add
      .image(this.pieceX(1), footY, row.wall.texture(0))
      .setOrigin(WALL_SIZE.footX / WALL_SIZE.width, WALL_SIZE.footY / WALL_SIZE.height)
      .setScale(wallAt)
      .setDepth(DEPTH.entities + footY)
      .setAlpha(0);
    [mine, wall].forEach((image, i) => {
      const scale = i === 0 ? mineAt : wallAt;
      this.tweens.add({ targets: image, alpha: 1, delay: (order + i) * 24, duration: 260 });
      this.tweens.add({ targets: image, scaleX: scale * 1.04, scaleY: scale * 0.95, duration: 1100 + i * 260, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    });
    this.pieces.push({ row, mine, wall });
  }

  /** Las minas pasan a la vez de dormidas a cuenta atras (con su saltito) y vuelven. */
  private toggleMines(): void {
    for (const { row, mine } of this.pieces) {
      const armed = mine.texture.key === row.mine.texture('fire', false);
      mine.setTexture(row.mine.texture('fire', armed));
      if (armed) this.tweens.add({ targets: mine, y: mine.y - BOARD_CELL * 0.12, duration: 150, yoyo: true, ease: 'Sine.Out' });
    }
  }

  /** Cada planta dispara por todos sus cañones cada `shotEveryMs`, con desfase: retroceso, fogonazo y semillas. */
  private shootSome(): void {
    if (!this.firing) return;
    const now = this.time.now;
    this.plants.forEach((plant, i) => {
      const phase = (now + i * 397) % SHOWCASE.shotEveryMs;
      if (phase >= 120) return;
      for (let cannon = 0; cannon < plant.current; cannon++) {
        plant.view.recoil(cannon);
        this.flySeed(plant, cannon);
      }
    });
  }

  private flySeed(plant: ShowcasePlant, cannon: number): void {
    const muzzle = plant.view.muzzle(cannon);
    const scale = (BOARD_CELL / 160) * 1.2 * artInv();
    const seed = this.add
      .image(muzzle.x, muzzle.y, seedTexture(plant.element))
      .setOrigin(SEED_SIZE.cx / SEED_SIZE.width, 0.5)
      .setScale(scale * 0.3)
      .setDepth(plant.view.foot().y + DEPTH.entities + 0.5);
    this.tweens.add({ targets: seed, scale, duration: 120, ease: 'Back.Out' });
    // Vuelo corto: en la vitrina las plantas estan juntas y la semilla no debe llegar a la de al lado.
    this.tweens.add({
      targets: seed,
      x: muzzle.x + BOARD_CELL * 0.26,
      duration: 130,
      onComplete: () => this.tweens.add({ targets: seed, x: `+=${BOARD_CELL * 0.12}`, alpha: 0, duration: 110, onComplete: () => seed.destroy() }),
    });
  }

  /** Empiezan con 1 cañon y se fusionan, una vez las de 2 y dos veces las de 3. */
  private grow(): void {
    for (const step of [2, 3] as const) {
      this.time.delayedCall(2000 + (step - 2) * 1400, () => {
        for (const plant of this.plants) {
          if (plant.cannons < step) continue;
          plant.current = step;
          plant.view.fuse(step, 1, SHOWCASE.levels[this.level]);
        }
      });
    }
  }
}

// ---------------------------------------------------------------------------
// Prueba de silueta

interface SilhouetteData extends GraftSceneData {
  names: boolean;
  /** Orden de las cuatro filas en las columnas A, B, C y D. */
  order: number[];
}

const SILHOUETTE = {
  /** Tamaño respecto al tablero. */
  size: 1.25,
  /** Pies de las tres filas de piezas y separacion de las dos columnas de cada letra. */
  rows: [300, 545, 800],
  half: 92,
} as const;

/**
 * Prueba de silueta (riesgo de T-071): las tres propuestas y "Brote" en negro sobre blanco, grandes y sin nombre (A, B,
 * C y D en el orden que toque), para enseñarselas a alguien ajeno al proyecto y preguntarle a que le recuerdan. Cada
 * letra lleva sus 1, 2 y 3 cañones, su muro y su mina dormida y en cuenta atras.
 */
export class GraftSilhouetteScene extends Phaser.Scene {
  private quality: QualityProfile = QUALITY_PROFILES.high;
  private names = false;
  private order: number[] = LAB_ROWS.map((_row, i) => i);

  constructor() {
    super(GRAFT_SCENES.silhouette);
  }

  init(data: Partial<SilhouetteData>): void {
    this.quality = qualityOf(data);
    this.names = data.names ?? false;
    this.order = data.order ?? LAB_ROWS.map((_row, i) => i);
  }

  create(): void {
    paintLab(this, this.quality);
    keepFitted(this, this.quality);
    this.add.graphics().fillStyle(0xffffff).fillRect(WORLD.left, WORLD.top, WORLD.width, WORLD.height);
    const columnWidth = 1600 / this.order.length;
    const cell = SILHOUETTE.size * BOARD_CELL;
    this.order.forEach((index, slot) => {
      const row = LAB_ROWS[index] ?? LAB_ROWS[0];
      const cx = columnWidth * (slot + 0.5);
      const letter = 'ABCD'[slot];
      this.add
        .text(cx, 64, this.names ? `${letter} · ${row.name}` : letter, {
          ...LABEL_STYLE,
          color: '#1d2b1f',
          stroke: '#ffffff',
          fontSize: this.names ? '34px' : '42px',
          resolution: this.quality.renderScale,
        })
        .setOrigin(0.5);
      const { size } = row.design;
      const shooterScale = ((cell * PLANT_LOOK.width) / size.width) * artInv();
      const shooterOrigin = [size.footX / size.width, size.footY / size.height] as const;
      const [top, middle, bottom] = SILHOUETTE.rows;
      const left = cx - SILHOUETTE.half;
      const right = cx + SILHOUETTE.half;
      this.shadow(left, top, shooterTexture(1, null, row.design), shooterOrigin, shooterScale, 0);
      this.shadow(right, top, shooterTexture(2, null, row.design), shooterOrigin, shooterScale, 1);
      this.shadow(left, middle, shooterTexture(3, null, row.design), shooterOrigin, shooterScale, 2);
      this.shadow(right, middle, row.wall.texture(0), [WALL_SIZE.footX / WALL_SIZE.width, WALL_SIZE.footY / WALL_SIZE.height], wallScale(cell), 3);
      const mineOrigin = [MINE_SIZE.footX / MINE_SIZE.width, MINE_SIZE.footY / MINE_SIZE.height] as const;
      this.shadow(left, bottom, row.mine.texture('fire', false), mineOrigin, mineScale(cell), 4);
      this.shadow(right, bottom, row.mine.texture('fire', true), mineOrigin, mineScale(cell), 5);
    });
  }

  /** Una pieza en negro que respira. */
  private shadow(x: number, footY: number, key: string, origin: readonly [number, number], scale: number, i: number): void {
    const image = this.add.image(x, footY, key).setOrigin(origin[0], origin[1]).setScale(scale).setTint(0x000000).setTintMode(Phaser.TintModes.FILL);
    this.tweens.add({ targets: image, scaleX: scale * 1.03, scaleY: scale * 0.95, duration: 1000 + i * 110, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }
}
