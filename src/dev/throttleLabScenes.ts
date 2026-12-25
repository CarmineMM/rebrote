/**
 * Escenas de la galeria del aura de A toda marcha (T-106): solo con `npm run dev`, en `/proposals/marcha.html`. La vitrina pone
 * cada propuesta en una fila con sus cinco niveles; el tablero, una de ellas en un jardin lleno, frente a tropas con su propia
 * aura de nivel, para ver que no se confunden. Usan `PlantView`, la batalla de la portada y el aura del juego (`ThrottleAura`).
 */
import * as Phaser from 'phaser';
import { BOARD, FULL_THROTTLE, SHOOTER as SHOOTER_BALANCE } from '../game/config/balance';
import type { CannonCount, ElementType } from '../game/core/plants';
import { fullThrottleAt } from '../game/core/throttle';
import { applyPostFx, fitCamera } from '../game/scenes/sceneKit';
import { createAmbience, type Ambience } from '../game/view/ambience';
import { Effects } from '../game/view/effects';
import { DEPTH, WORLD, entityDepth, perspective } from '../game/view/layout';
import { PLANT_LOOK, PlantView, plantPlacement } from '../game/view/plantView';
import { QUALITY_PROFILES, type QualityLevel, type QualityProfile } from '../game/view/quality';
import { SHOOTER } from '../game/view/shooterShape';
import { artInv, registerTextures } from '../game/view/textures';
import { THROTTLE_DESIGNS, registerThrottleTextures, type ThrottleDesign } from '../game/view/throttleArt';
import { ThrottleAura } from '../game/view/throttleAura';
import { TitleCover, engagedX, type CoverCast, type PlantSpot } from '../game/view/titleCover';

export const THROTTLE_SCENES = { showcase: 'throttle-showcase', board: 'throttle-board' } as const;
export type ThrottleView = keyof typeof THROTTLE_SCENES;

export const DESIGN_NAMES: Readonly<Record<ThrottleDesign, string>> = {
  sunflower: 'a) Girasol de luz',
  petals: 'b) Remolino de pétalos',
  gears: 'c) Engranajes de savia',
};

const LABEL_STYLE = { fontFamily: 'ui-rounded, "Nunito", system-ui, sans-serif', fontStyle: '900', color: '#ffffff', stroke: '#1d2b1f', strokeThickness: 6 };
const LEVELS = Array.from({ length: FULL_THROTTLE.maxLevel }, (_, i) => i + 1);

export interface ThrottleLabData {
  quality: QualityLevel;
  design: ThrottleDesign;
  level: number;
}

/** Lo comun: texturas de todas las propuestas, camara a la medida y las auras encendidas, que se apagan y se vuelven a encender. */
abstract class ThrottleLabScene extends Phaser.Scene {
  protected quality: QualityProfile = QUALITY_PROFILES.high;
  protected design: ThrottleDesign = 'sunflower';
  protected level = 1;
  protected fx!: Effects;
  protected auras: ThrottleAura[] = [];

  init(data: Partial<ThrottleLabData>): void {
    this.quality = QUALITY_PROFILES[data.quality ?? 'high'];
    this.design = data.design ?? 'sunflower';
    this.level = data.level ?? 1;
    this.auras = [];
  }

  protected prepare(): void {
    registerTextures(this, this.quality.renderScale);
    registerThrottleTextures((key, width, height, painter) => {
      if (this.textures.exists(key)) return;
      const scale = 1 / artInv();
      const texture = this.textures.createCanvas(key, Math.ceil(width * scale), Math.ceil(height * scale));
      if (!texture) return;
      const ctx = texture.getContext();
      ctx.scale(scale, scale);
      painter(ctx);
      texture.refresh();
    }, THROTTLE_DESIGNS);
    const fit = () => fitCamera(this, this.quality.renderScale);
    fit();
    this.scale.on(Phaser.Scale.Events.RESIZE, fit);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off(Phaser.Scale.Events.RESIZE, fit));
    this.fx = new Effects(this, this.quality);
  }

  /** Los ultimos cuatro segundos: parpadean y se apagan; luego se vuelven a encender. */
  wearOut(): void {
    const left = { ms: 4000 };
    const going = this.auras;
    this.tweens.add({
      targets: left,
      ms: 0,
      duration: 4000,
      onUpdate: () => going.forEach((aura) => aura.sync(left.ms)),
      onComplete: () => {
        going.forEach((aura) => aura.leave());
        this.time.delayedCall(900, () => this.light());
      },
    });
  }

  /** Enciende las auras de nuevo. */
  abstract light(): void;
}

// ---------------------------------------------------------------------------
// Vitrina

const SHOWCASE = { top: 76, rowHeight: 268, labelWidth: 250 } as const;
/** Ancho de casilla del carril del centro del tablero, algo ampliado. */
const CELL = perspective.cellWidthAt({ x: BOARD.columns / 2, y: 2 + PLANT_LOOK.footY }) * 1.18;

interface ShowPlant {
  view: PlantView;
  cannons: CannonCount;
  x: number;
  y: number;
  design: ThrottleDesign;
  level: number;
  nextShotMs: number;
}

export class ThrottleShowcase extends ThrottleLabScene {
  private plants: ShowPlant[] = [];

  constructor() {
    super(THROTTLE_SCENES.showcase);
  }

  create(): void {
    this.prepare();
    this.plants = [];
    const spacing = (1600 - SHOWCASE.labelWidth - 20) / LEVELS.length;
    const g = this.add.graphics().setDepth(DEPTH.land);
    g.fillStyle(0x1d2b1f).fillRect(WORLD.left, WORLD.top, WORLD.width, WORLD.height);
    const label = (x: number, y: number, words: string, size: number, wrap = 0) =>
      this.add
        .text(x, y, words, { ...LABEL_STYLE, fontSize: `${size}px`, align: 'center', resolution: this.quality.renderScale, wordWrap: wrap ? { width: wrap } : undefined })
        .setOrigin(0.5)
        .setDepth(DEPTH.floatText);
    LEVELS.forEach((level, i) => {
      const { damage, fireRate, ms } = fullThrottleAt(level);
      const x = SHOWCASE.labelWidth + spacing * (i + 0.5);
      label(x, SHOWCASE.top - 50, `Nivel ${level}`, 28);
      label(x, SHOWCASE.top - 18, `+${Math.round(damage * 100)} % daño · +${Math.round(fireRate * 100)} % ritmo · ${ms / 1000} s`, 14);
    });
    const kinds: Array<[CannonCount, ElementType | null]> = [[1, null], [2, null], [1, 'fire'], [2, 'ice'], [3, null]];
    THROTTLE_DESIGNS.forEach((design, row) => {
      const top = SHOWCASE.top + row * SHOWCASE.rowHeight;
      const footY = top + SHOWCASE.rowHeight - 70;
      const left = SHOWCASE.labelWidth - 10;
      g.fillStyle(0x8fcf5a).fillRoundedRect(left, top + 6, 1600 - left - 10, SHOWCASE.rowHeight - 12, 18);
      g.fillStyle(0x7cc14b).fillRoundedRect(left, top + 6, 1600 - left - 10, (SHOWCASE.rowHeight - 12) * 0.45, { tl: 18, tr: 18, bl: 0, br: 0 });
      label(SHOWCASE.labelWidth / 2 - 4, top + SHOWCASE.rowHeight / 2, DESIGN_NAMES[design], 30, SHOWCASE.labelWidth - 30);
      LEVELS.forEach((level, i) => {
        const x = SHOWCASE.labelWidth + spacing * (i + 0.5);
        const [cannons, element] = kinds[i];
        const placement = { screen: { x, y: footY }, cellWidth: CELL, scale: ((CELL * PLANT_LOOK.width) / SHOOTER.size.width) * artInv() };
        const view = new PlantView(this, this.fx, { lane: 2, col: 4 }, { cannons, element, level: 5 }, 1, true, SHOOTER, placement);
        this.plants.push({ view, cannons, x, y: footY, design, level, nextShotMs: 1200 + Math.random() * 900 });
      });
    });
    this.time.delayedCall(700, () => this.light());
  }

  light(): void {
    this.auras = this.plants.map(({ x, y, design, level }) => new ThrottleAura(this, this.fx, level, { x, y, cellWidth: CELL, depth: entityDepth(y) }, 0, design));
  }

  /** Cada planta dispara al ritmo que le da su nivel del poder: asi se ve tambien la cadencia. */
  update(_time: number, delta: number): void {
    for (const plant of this.plants) {
      plant.nextShotMs -= delta;
      if (plant.nextShotMs > 0) continue;
      plant.nextShotMs += SHOOTER_BALANCE.fireIntervalMs / (1 + fullThrottleAt(plant.level).fireRate);
      for (let cannon = 0; cannon < plant.cannons; cannon++) plant.view.recoil(cannon);
    }
  }
}

// ---------------------------------------------------------------------------
// Tablero

/** Un jardin lleno (cuatro columnas) y, enfrente, tropas con su aura de nivel: plata, oro, rubi y cristal. */
function boardCast(): CoverCast {
  const elements = [null, 'fire', 'ice', null, 'shield'] as const;
  const plants: PlantSpot[] = [];
  for (let lane = 0; lane < BOARD.lanes; lane++) {
    for (let col = 0; col < 4; col++) {
      plants.push({ cell: { lane, col }, cannons: (1 + ((lane + col) % 3)) as CannonCount, element: elements[(lane + col * 2) % 5], level: [1, 5, 8, 10][col] });
    }
  }
  const levels = [5, 10, 15, 20, 1];
  return { plants, mines: [], enemies: levels.map((level, lane) => ({ kind: lane === 3 ? 'armored' : 'worm', lane, x: lane === 1 ? engagedX('worm', 3) : 5.6 + (lane % 2) * 0.6, level })) };
}

export class ThrottleBoard extends ThrottleLabScene {
  private ambience!: Ambience;
  private cover!: TitleCover;
  private readonly cast = boardCast();

  constructor() {
    super(THROTTLE_SCENES.board);
  }

  create(): void {
    this.prepare();
    this.ambience = createAmbience(this, this.quality);
    applyPostFx(this, this.quality);
    this.cover = new TitleCover(this, this.fx, this.cast);
    this.time.delayedCall(900, () => this.light());
  }

  light(): void {
    this.auras = this.cast.plants.map(({ cell }) => {
      const { screen, cellWidth } = plantPlacement(cell);
      return new ThrottleAura(this, this.fx, this.level, { ...screen, cellWidth, depth: entityDepth(screen.y) }, cell.col * 90 + cell.lane * 40, this.design);
    });
  }

  update(_time: number, delta: number): void {
    this.ambience.update(delta);
    this.cover.update(delta);
  }
}
