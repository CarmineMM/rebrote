/**
 * Lo que comparten las escenas de las tropas de la ciudad (T-091) en la galeria `/proposals/bichos.html`. Prepara la ciudad
 * (`prepareCity`), su luz (`addCityLight`), los rotulos (`cityLabel`) y los enemigos de mentira (`cityEnemy`), con lo que se
 * elige en la barra (`CityLabOptions`). Solo con `npm run dev`; sus textos van en espanol sin `src/i18n/`.
 */
import * as Phaser from 'phaser';
import { enemyMaxHp, spawnEnemy, type Enemy, type EnemyKind } from '../game/core/combat';
import { createMatch } from '../game/core/match';
import { applyPostFx, fitCamera } from '../game/scenes/sceneKit';
import { createAmbience, type Ambience } from '../game/view/ambience';
import { BRICK_DESIGN } from '../game/view/brickArt';
import { registerBrickTextures } from '../game/view/brickTextures';
import { CITY_DESIGNS, CITY_TROOPS } from '../game/view/cityTroops/catalog';
import type { CityDesignId, CityRole } from '../game/view/cityTroops/design';
import { registerCityTextures } from '../game/view/cityTroops/textures';
import { Effects } from '../game/view/effects';
import { DEPTH, SCENERY, WORLD, perspective } from '../game/view/layout';
import type { QualityLevel, QualityProfile } from '../game/view/quality';
import { CITY_SCENERY, type Scenery } from '../game/view/scenery';
import { TEX, artInv, registerTextures } from '../game/view/textures';

export const CITY_LAB_SCENES = { cityShow: 'citylab-show', citySilhouette: 'citylab-silhouette', cityBoard: 'citylab-board' } as const;

/** Las luces de la ciudad (LC-02): el amanecer, que es la del juego (T-097), y dos de prueba, la lluvia y la noche. */
export type CityLight = 'dawn' | 'rain' | 'night';
export const CITY_LIGHTS: ReadonlyArray<readonly [CityLight, string]> = [
  ['dawn', 'Amanecer'],
  ['rain', 'Lluvia'],
  ['night', 'Noche'],
];

export type CityPicks = Readonly<Record<CityRole, CityDesignId>>;

/** Lo que se elige en la barra. Las escenas lo reciben al empezar. */
export interface CityLabOptions {
  readonly light: CityLight;
  /** Nivel de las tropas de la vitrina: el 5 estrena medallita y aura. */
  readonly level: number;
  /** La propuesta de cada tropa que sale en el tablero. */
  readonly picks: CityPicks;
  /** Tablero: la oleada de cada familia o 30 comunes juntas. */
  readonly crowd: boolean;
  /** Silueta: los nombres. */
  readonly names: boolean;
}

/** Las que eligio Carmine: con ellas se abre el tablero. */
export const CITY_CHOSEN: CityPicks = {
  common: CITY_TROOPS.common.chosen,
  armored: CITY_TROOPS.armored.chosen,
  sprayer: CITY_TROOPS.sprayer.chosen,
  spotter: CITY_TROOPS.spotter.chosen,
};

export const CITY_LAB_DEFAULTS: CityLabOptions = {
  light: 'dawn',
  level: 1,
  picks: CITY_CHOSEN,
  crowd: false,
  names: false,
};

export interface CityLabData {
  quality: QualityLevel;
  city: CityLabOptions;
}

/** Con que reglas se mueve cada tropa: las suyas (T-098) o, la que dispara de lejos, las del escupidor: aqui se ensenan sus tres propuestas, cada una con su aviso. */
export const STAND_IN: Readonly<Record<CityRole, EnemyKind>> = { common: 'capper', armored: 'lid', sprayer: 'sprayer', spotter: 'spitter' };

/** La ciudad con el cielo de siempre, sin amanecer: la que tinen la lluvia y la noche. */
const GREY_CITY: Scenery = { ...CITY_SCENERY, landscape: { ...CITY_SCENERY.landscape, sky: undefined } };

/**
 * Prepara texturas, camara y ciudad con su luz (`null`, sin decorado). `onFit` se llama cada vez que se coloca la camara,
 * para acercarla; `fit` la vuelve a colocar.
 */
export function prepareCity(scene: Phaser.Scene, quality: QualityProfile, onFit?: () => void, light: CityLight | null = 'dawn'): { ambience: Ambience | undefined; fx: Effects; fit: () => void } {
  registerTextures(scene, quality.renderScale);
  registerBrickTextures(scene, [BRICK_DESIGN]);
  registerCityTextures(scene, CITY_DESIGNS);
  const fit = () => {
    if (fitCamera(scene, quality.renderScale)) onFit?.();
  };
  fit();
  scene.scale.on(Phaser.Scale.Events.RESIZE, fit);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.scale.off(Phaser.Scale.Events.RESIZE, fit));
  const ambience = light ? createAmbience(scene, quality, { scenery: light === 'dawn' ? CITY_SCENERY : GREY_CITY }) : undefined;
  if (light) applyPostFx(scene, quality);
  return { ambience, fx: new Effects(scene, quality), fit };
}

/**
 * Tinte de cada luz: multiplica todo lo que hay debajo, tropas y plantas incluidas. Va por encima del decorado y por debajo
 * de los avisos de la que dispara de lejos y de los rotulos. Es una prueba para mirar los bichos: el
 * amanecer, la del juego, va en el cielo del paisaje (`LandscapeSky`, T-097) y no tine nada.
 */
const LIGHT_TINT: Record<Exclude<CityLight, 'dawn'>, number> = { rain: 0x93a5bd, night: 0x6f7cc0 };
const LIGHT_DEPTH = 1180;

/** Ventanas y farolas encendidas de noche, en pixeles de diseno. */
const NIGHT_LAMPS = [
  { x: 96, y: 300, size: 260 },
  { x: 560, y: 250, size: 190 },
  { x: 940, y: 262, size: 200 },
  { x: 1500, y: 360, size: 280 },
] as const;

export function addCityLight(scene: Phaser.Scene, quality: QualityProfile, light: CityLight): void {
  if (light === 'dawn') return;
  scene.add
    .rectangle(WORLD.left, WORLD.top, WORLD.width, WORLD.height, LIGHT_TINT[light])
    .setOrigin(0)
    .setBlendMode(Phaser.BlendModes.MULTIPLY)
    .setDepth(LIGHT_DEPTH);
  // Con lluvia y de noche no hay sol; de noche, una luna en su sitio.
  for (const child of scene.children.list) if (child instanceof Phaser.GameObjects.Image && child.depth >= DEPTH.sun && child.depth < DEPTH.tower) child.setVisible(false);
  if (light === 'night') {
    scene.add.circle(SCENERY.sun.x, SCENERY.sun.y, 46, 0xfff6d8).setDepth(DEPTH.sun);
    for (const lamp of NIGHT_LAMPS) {
      scene.add
        .image(lamp.x, lamp.y, TEX.glow)
        .setTint(0xffc869)
        .setBlendMode(quality.glows ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL)
        .setDisplaySize(lamp.size, lamp.size)
        .setAlpha(quality.glows ? 0.5 : 0.25)
        .setDepth(LIGHT_DEPTH + 1);
    }
  }
  if (light === 'rain') {
    scene.add
      .particles(0, 0, TEX.pixel, {
        x: { min: WORLD.left, max: WORLD.right + 200 },
        y: WORLD.top,
        speedX: -170,
        speedY: { min: 1150, max: 1400 },
        lifespan: 1100,
        scaleX: 0.24 * artInv(),
        scaleY: { min: 2.4 * artInv(), max: 4.4 * artInv() },
        rotate: 8,
        alpha: { min: 0.3, max: 0.6 },
        tint: 0xd7e6f7,
        frequency: 9 / quality.particles,
        quantity: 2,
        advance: 1200,
      })
      .setDepth(LIGHT_DEPTH + 2);
  }
}

const LABEL_STYLE = { fontFamily: 'ui-rounded, "Nunito", system-ui, sans-serif', fontStyle: '900', color: '#ffffff', stroke: '#1d2b1f', strokeThickness: 6 };

export interface CityLabelLook {
  size: number;
  origin: [number, number];
  color?: string;
  wrap?: number;
  align?: 'left' | 'center' | 'right';
}

export function cityLabel(scene: Phaser.Scene, quality: QualityProfile, x: number, y: number, value: string, look: CityLabelLook): Phaser.GameObjects.Text {
  return scene.add
    .text(x, y, value, {
      ...LABEL_STYLE,
      fontSize: `${look.size}px`,
      resolution: quality.renderScale,
      align: look.align ?? 'center',
      ...(look.color ? { color: look.color } : {}),
      ...(look.wrap ? { wordWrap: { width: look.wrap } } : {}),
    })
    .setOrigin(...look.origin)
    .setDepth(DEPTH.floatText);
}

/** Un enemigo sin partida alrededor, solo para pintarlo. El carril puede tener decimales: las filas de la vitrina no van en carriles. */
export function cityEnemy(kind: EnemyKind, lane: number, x: number, level: number, hp = 1): Enemy {
  const state = spawnEnemy(createMatch(), kind, 0, x, undefined, 1, level);
  const enemy = state.enemies[state.enemies.length - 1];
  return { ...enemy, lane, hp: enemyMaxHp(kind, level) * hp };
}

/** Lo que falta de un estado (hielo o fuego) despues de `delta` milisegundos. */
export function fadeState<T extends { readonly ms: number }>(state: T | null, delta: number): T | null {
  return state && state.ms > delta ? { ...state, ms: state.ms - delta } : null;
}

/** Centro en pantalla de lo sembrado en la casilla (`x` es su centro), a la altura del cuerpo de la planta. */
export function plantCentre(x: number, lane: number): { x: number; y: number; cellWidth: number } {
  const foot = { x, y: lane + 0.55 };
  const at = perspective.toScreen(foot);
  const cellWidth = perspective.cellWidthAt(foot);
  return { x: at.x, y: at.y - cellWidth * 0.36, cellWidth };
}
