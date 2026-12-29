/**
 * Registro de todas las texturas del juego (`TEX`, `registerTextures`, T-002; T-059). Cada pieza se pinta una vez al
 * crear la escena, a la resolucion del nivel grafico (`artInv`, `artInvOf`), con las variantes de color de las tropas que
 * vuelven (`variantTexture`, T-041) y el terreno del escenario que toque (`registerLand`, T-054).
 *
 * Los pintores no estan aqui: van sin Phaser en los `*Art.ts` (escenario en `sceneryArt.ts`, plantas en `plantArt.ts`,
 * gusanos en `wormArt.ts`, Creeper en `creeperArt.ts`, y uno por tropa o jefe). Este archivo reexporta sus medidas.
 */
import * as Phaser from 'phaser';
import { LIMITS } from '../config/balance';
import type { ElementType, MineElement } from '../core/plants';
import { WORLD } from './layout';
import { FLOOR, FLOOR_GRID } from './boardFloor';
import type { FloorDesign, FloorGrid } from './floors/design';
import type { LandscapeDesign } from './landscapes/design';
import { GARDEN_LANDSCAPE } from './landscapes/garden';
import { CORRUPTION_GLOW_AREA, LAND_TOP, SKY_HEIGHT, paintCorruptionGlow } from './landscapes/landKit';
import { TOWER_LOOK, paintTower, paintTowerEye } from './landscapes/towerArt';
import { GARDEN, GARDEN_PARTS, GARDEN_TIERS, paintGardenPiece, type GardenPart } from './gardenArt';
import { MEDAL, MEDAL_SPROUT } from './levelMedal';
import { AURA_LOOK, AURA_TIERS, paintAuraVeil } from './wormAuraArt';
import {
  REFUGE,
  paintRefugeBit,
  paintRefugeBulb,
  paintRefugeCircuits,
  paintRefugeLamp,
  paintRefugeLampGlow,
  paintRefugeOutside,
  paintRefugeRoom,
  paintRefugeStar,
} from './refugeArt';
import type { Ctx } from './canvasKit';
import { SHOOTER, type ShooterCannons, type ShooterDesign, type ShooterVariant } from './shooterShape';
import { SHOOTER_CANNONS, SHOOTER_VARIANTS } from './shooters/design';
import { WALL_SIZE, WALL_WEARS, paintWall, type WallWear } from './wallArt';
import { BOLT_SIZE, CROSSBOW_DESIGN, CROSSBOW_DRAW_FRAMES, CROSSBOW_SIZE, PIERCE_FLASH_SIZE, PLAIN_LOOK, paintBolt, paintCrossbow, paintPierceFlash } from './crossbowArt';
import type { CrossbowDesign, CrossbowLook } from './crossbowArt';
import { registerDeviceTextures } from './deviceArt';
import { registerThrottleTextures } from './throttleArt';
import { ARIL_SIZE, GRENADE_SIZE, ICE_BLOCK_SIZE, ICE_WEARS, paintAril, paintGrenade, paintIceBlock, type IceWear } from './powerArt';
import { FLOPPY_SIZE, HAT_SIZE, NOTE_SIZE, VERSE_SIZE, paintFloppy, paintMinstrelHat, paintNote, paintVerse } from './troopArt';
import { tintPixels, variantKey, variantTint, type TroopTint } from './troopTint';
import type { OutbreakId } from '../core/outbreaks';
import {
  CANOPY,
  paintBeam,
  paintBird,
  paintButterfly,
  paintCanopy,
  paintCloud,
  paintDirt,
  paintDot,
  paintFlower,
  paintGlow,
  paintLeafParticle,
  paintPixel,
  paintRing,
  paintShadow,
  paintSky,
  paintSparkle,
  paintSunCore,
  paintSunRays,
  paintTuft,
} from './sceneryArt';
import {
  FLAME_SIZE,
  FROST_SIZE,
  MINE_PALETTES,
  MINE_SIZE,
  SEED_SIZE,
  paintBarkChip,
  paintCoin,
  paintFireSeed,
  paintFlame,
  paintFrost,
  paintIceSeed,
  paintMedal,
  paintMedalSprout,
  paintMine,
  paintSeed,
  paintSnowflake,
} from './plantArt';
import { FLOPPY_ARMOR, SPIT_SIZE, WORM_PALETTES, WORM_SIZE, paintArmorHelmet, paintArmorPlate, paintSpit, paintWormHead, paintWormSegment } from './wormArt';
import { CREEPER_SCREEN, CREEPER_SCREENS, paintCreeperHead, paintCreeperSegment, paintHasteStreak, type CreeperMood, type CreeperScreenPalette } from './creeperArt';
import {
  BUG_SIZE,
  LURKER_DESIGN,
  LURKER_MOODS,
  SKIPPER_DESIGN,
  SKIPPER_MOODS,
  paintEyeGlow,
  paintLurkerBody,
  paintLurkerHead,
  paintLurkerHelmet,
  paintLurkerLeg,
  paintLurkerPlate,
  paintSkipperBody,
  paintSkipperFrontLeg,
  paintSkipperHead,
  paintSkipperShin,
  paintSkipperThigh,
  type LurkerDesign,
  type LurkerMood,
  type LurkerVariant,
  type SkipperDesign,
  type SkipperMood,
} from './bugArt';
import {
  FEET_SIZE,
  POEM_INK,
  QUILL_SIZE,
  RUFF_SIZE,
  SCROLL_SIZE,
  paintElkAntlers,
  paintElkFeet,
  paintElkHead,
  paintElkQuill,
  paintElkRuff,
  paintElkScroll,
  paintElkSegment,
  ELK_HUBS,
  ELK_MOODS,
  type ElkHub,
  type ElkMood,
} from './elkClonerArt';
import {
  BRAIN_DESIGN,
  BRAIN_MOODS,
  BRAIN_SIZE,
  SECTOR_MAP,
  brainLimbSize,
  paintBadSector,
  paintBrainBody,
  paintBrainFace,
  paintBrainGlass,
  paintBrainLimb,
  paintSectorMap,
  type BrainDesign,
  type BrainMood,
} from './brainArt';
import {
  MORRIS_DESIGN,
  MORRIS_MOODS,
  MORRIS_SIZE,
  MORRIS_TALLY,
  paintMorrisHead,
  paintMorrisSegment,
  paintMorrisTally,
  paintMorrisTallyMark,
  paintMorrisMound,
  paintMorrisWormlet,
  type MorrisDesign,
  type MorrisMood,
} from './morrisArt';
import { registerStatueTextures } from './sleeperTextures';
import { registerBrickTextures } from './brickTextures';
import { registerResistTextures } from './resistArt';
import { registerBossTextures } from './bossTextures';
import { registerCityTextures } from './cityTroops/textures';
import { GAME_FLYERS } from './flyers/catalog';
import { registerFlyerTextures } from './flyers/textures';
import { registerAimTextures } from './aimLineArt';
import { GAME_CITY_DESIGNS } from './cityTroops/kinds';

/**
 * Arte hecho por codigo (ADR-0004): todo se pinta con Canvas 2D una sola vez al arrancar
 * y queda como textura de Phaser. Lo que se mueve se anima en ambience.ts y en la escena.
 */
export const TEX = {
  sky: 'scene-sky',
  land: 'scene-land',
  /** Velo del aura de los gusanos de nivel alto (T-030), uno por tramo (plata, oro, rubi y cristal); el 0 no se usa. */
  auraVeils: ['', 'fx-aura-veil-1', 'fx-aura-veil-2', 'fx-aura-veil-3', 'fx-aura-veil-4'],
  corruptionGlow: 'scene-corruption-glow',
  /** Refugio del Invernadero (T-036): fuera, circuitos y sala; y sus piezas sueltas (`registerRefugeTextures`). */
  refugeOutside: 'scene-refuge-outside',
  refugeCircuits: 'scene-refuge-circuits',
  refugeRoom: 'scene-refuge-room',
  refugeStar: 'fx-refuge-star',
  refugeBits: ['fx-refuge-bit-0', 'fx-refuge-bit-1'],
  refugeBulb: 'fx-refuge-bulb',
  refugeLamp: 'fx-refuge-lamp',
  refugeLampGlow: 'fx-refuge-lamp-glow',
  canopy: 'scene-canopy',
  /** La torre de la IA a lo lejos y su ojo (T-054, paisajes de afuera; `registerTowerTextures`). */
  tower: 'scene-tower',
  towerEye: 'fx-tower-eye',
  sunCore: 'fx-sun-core',
  sunRays: 'fx-sun-rays',
  glow: 'fx-glow',
  shadow: 'fx-shadow',
  clouds: ['fx-cloud-0', 'fx-cloud-1', 'fx-cloud-2'],
  leaf: 'fx-leaf',
  dot: 'fx-dot',
  pixel: 'fx-pixel',
  dirt: 'fx-dirt',
  bird: 'fx-bird',
  butterfly: 'fx-butterfly',
  tufts: ['fx-tuft-0', 'fx-tuft-1', 'fx-tuft-2'],
  flowers: ['fx-flower-0', 'fx-flower-1', 'fx-flower-2'],
  sparkle: 'fx-sparkle',
  beam: 'fx-beam',
  ring: 'fx-ring',
  /** Llama suelta: arde sobre un enemigo quemado y sale en las explosiones (T-004). */
  flame: 'fx-flame',
  /** Copo de nieve de seis brazos: particula del hielo (T-005). */
  snowflake: 'fx-snowflake',
  /** Cristales de escarcha: sobre un enemigo ralentizado y al estallar la mina de hielo (T-005). */
  frost: 'fx-frost',
  /** Disparadora con 1, 2 y 3 canones, normal, de fuego y de hielo, de cada forma (usar `shooterTexture`). */
  shooter: 'unit-shooter',
  /** Muro (T-024): el escudo sembrado solo, entero, mordido y casi roto (usar `wallTexture`, `wallArt.ts`). */
  wall: 'unit-wall',
  /** La ballesta de Ada (T-064): un fotograma por tension de la cuerda (usar `crossbowTexture`), el virote y su destello. */
  crossbow: 'unit-crossbow',
  bolt: 'unit-bolt',
  pierceFlash: 'fx-pierce-flash',
  /** Astilla de corteza: salta del muro al morderlo, al perder placas y al romperse (T-024). */
  barkChip: 'fx-bark-chip',
  /** Granada del poder (T-021): en vuelo (o de fantasma) y encendida, contando para explotar (`powerArt.ts`). */
  grenade: { idle: 'unit-grenade', lit: 'unit-grenade-lit' },
  /** Grano de granada: sale despedido en la explosion (T-021). */
  aril: 'fx-aril',
  /** Bloque del muro de hielo (T-021), entero, mordido y casi roto (usar `iceBlockTexture`, `powerArt.ts`). */
  iceBlock: 'unit-ice-block',
  /** Mina de cada elemento, dormida y en cuenta atras (usar `mineTexture`). */
  mine: {
    fire: { idle: 'unit-mine-fire', armed: 'unit-mine-fire-armed' },
    ice: { idle: 'unit-mine-ice', armed: 'unit-mine-ice-armed' },
  },
  coin: 'unit-coin',
  /** Jardincito de los niveles con premio: un trozo por tramo y sitio (usar `levelGardenTexture`, `gardenArt.ts`). */
  levelGarden: 'unit-level-garden',
  /** Medallita de nivel de la disparadora (T-003), una por nivel con su numero (usar `medalTexture`). */
  medal: 'ui-medal',
  /** Brote del Invernadero en el borde de la medallita (T-023): la planta nacio con el nivel base comprado. */
  medalSprout: 'ui-medal-sprout',
  /** Semilla normal, de fuego y de hielo (usar `seedTexture`). */
  seed: 'unit-seed',
  fireSeed: 'unit-seed-fire',
  iceSeed: 'unit-seed-ice',
  wormHead: 'unit-worm-head',
  wormHeadBite: 'unit-worm-head-bite',
  wormHeadHurt: 'unit-worm-head-hurt',
  wormSegment: 'unit-worm-segment',
  /** Escupidor (T-007): cabeza tranquila, cargando el escupitajo (mofletes hinchados) y dolorida, y su anillo. */
  spitterHead: 'unit-spitter-head',
  spitterHeadCharge: 'unit-spitter-head-charge',
  spitterHeadHurt: 'unit-spitter-head-hurt',
  spitterSegment: 'unit-spitter-segment',
  /** Acorazado (T-007): casco que va sobre la cabeza del gusano y placa que va sobre cada anillo. */
  armorHelmet: 'unit-armor-helmet',
  armorPlate: 'unit-armor-plate',
  /** Escupitajo del escupidor (T-007). */
  spit: 'unit-spit',
  /**
   * Tropas del brote 2 (T-025). Copion: el gusano en aguamarina con las luces moradas, como una copia en negativo, y un
   * disquete a la espalda (`floppy`). Escupidor copion: lo mismo en amarillo limon. Acorazado copion: el copion con casco y
   * placas de disquete. Juglar: rojo amapola, con gorro de pluma (`minstrelHat`), cara de tomar aire y de recitar.
   */
  copycatHead: 'unit-copycat-head',
  copycatHeadBite: 'unit-copycat-head-bite',
  copycatHeadHurt: 'unit-copycat-head-hurt',
  copycatSegment: 'unit-copycat-segment',
  copycatSpitterHead: 'unit-copycat-spitter-head',
  copycatSpitterHeadCharge: 'unit-copycat-spitter-head-charge',
  copycatSpitterHeadHurt: 'unit-copycat-spitter-head-hurt',
  copycatSpitterSegment: 'unit-copycat-spitter-segment',
  floppy: 'unit-floppy',
  floppyHelmet: 'unit-floppy-helmet',
  floppyPlate: 'unit-floppy-plate',
  minstrelHead: 'unit-minstrel-head',
  minstrelHeadInhale: 'unit-minstrel-head-inhale',
  minstrelHeadSing: 'unit-minstrel-head-sing',
  minstrelHeadHurt: 'unit-minstrel-head-hurt',
  minstrelSegment: 'unit-minstrel-segment',
  minstrelHat: 'unit-minstrel-hat',
  /** Verso del juglar en vuelo (T-025) y la nota musical de sus particulas. */
  verse: 'unit-verse',
  note: 'fx-note',
  /**
   * Creeper (T-008): cabeza de monitor antiguo con la cara en la pantalla (tranquila, mordiendo y dolorida; en la
   * fase 2, en rojo y enfadada), la de "cargando" mientras se prepara, y su anillo de carcasa con rejilla y luz.
   */
  creeperHead: 'unit-creeper-head',
  creeperHeadBite: 'unit-creeper-head-bite',
  creeperHeadHurt: 'unit-creeper-head-hurt',
  creeperHeadAngry: 'unit-creeper-head-angry',
  creeperHeadAngryBite: 'unit-creeper-head-angry-bite',
  creeperHeadAngryHurt: 'unit-creeper-head-angry-hurt',
  creeperHeadLoading: 'unit-creeper-head-loading',
  creeperSegment: 'unit-creeper-segment',
  /**
   * Elk Cloner (T-026, `elkClonerArt.ts`): cabeza de disquete con la cara en la etiqueta (tranquila, mordiendo, dolorida,
   * tomando aire, recitando y anunciando el poema entero), sus cuentas granate, la gorguera, los pies y la cornamenta con
   * la pluma; el verso dorado de su poema entero; y el pergamino y la pluma con los que escribe mientras se prepara.
   */
  elkHead: 'unit-elk-head',
  elkHeadBite: 'unit-elk-head-bite',
  elkHeadHurt: 'unit-elk-head-hurt',
  elkHeadInhale: 'unit-elk-head-inhale',
  elkHeadRecite: 'unit-elk-head-recite',
  elkHeadPoem: 'unit-elk-head-poem',
  elkSegment: 'unit-elk-segment',
  elkRuff: 'unit-elk-ruff',
  elkFeet: 'unit-elk-feet',
  elkAntlers: 'unit-elk-antlers',
  poemVerse: 'unit-poem-verse',
  elkScroll: 'fx-elk-scroll',
  elkQuill: 'fx-elk-quill',
  /** Rayas de velocidad del gusano acelerado por Creeper (T-008), detras de la cola. */
  hasteStreak: 'fx-haste-streak',
} as const;

// La forma de la disparadora (pies, canones, marcas, medallita, ojo y su pintor) vive en `shooters/`, sin Phaser, y la
// que usa el juego se elige en shooterShape.ts (T-016).
export { SHOOTER_BARRELS, SHOOTER_SIZE, type ShooterCannons, type ShooterVariant } from './shooterShape';

/** Variante de textura de una planta segun su elemento: la normal si no tiene. Se distinguen por el color, no por la forma. */
export function shooterVariant(element: ElementType | null): ShooterVariant {
  return element ?? 'normal';
}

/** Textura de la disparadora de forma `design` (la del juego si no se dice) con `cannons` canones y el elemento `element`. */
export const shooterTexture = (cannons: ShooterCannons, element: ElementType | null = null, design: ShooterDesign = SHOOTER): string =>
  `${TEX.shooter}-${design.id}-${shooterVariant(element)}-${cannons}`;

/**
 * Cabeza de Elk Cloner con la cara `mood` y el aro `hub` (T-026): para comparar los aros en `/proposals/jefes.html`. El juego usa las
 * de `TEX.elkHead*`, pintadas con el elegido (`ELK_HUB`); estas se pintan con `registerElkHubTextures`.
 */
export const elkHeadTexture = (mood: ElkMood, hub: ElkHub): string => `${TEX.elkHead}-${hub}-${mood}`;

/** Pinta las cabezas de Elk Cloner con cada aro (solo la galeria `/proposals/jefes.html`). Antes, `registerTextures`. */
export function registerElkHubTextures(scene: Phaser.Scene): void {
  const { head } = WORM_SIZE;
  for (const { id } of ELK_HUBS) {
    for (const mood of ELK_MOODS) {
      paintTexture(scene, artScale, elkHeadTexture(mood, id), head.width, head.height, (ctx, _w, _h, scale) => paintElkHead(ctx, mood, scale, id));
    }
  }
}

/**
 * Texturas de las tropas del brote 3 (T-038, `bugArt.ts`) en la propuesta `design`. El acorazado lleva el cuerpo, la cabeza y
 * las patas de la base, con su armadura encima.
 */
const paletteKey = (variant: LurkerVariant): string => (variant === 'spitter' ? 'spitter' : 'base');
export const BUG_TEX = {
  lurkerBody: (design: LurkerDesign, variant: LurkerVariant) => `lurker-${design}-${paletteKey(variant)}-body`,
  lurkerHead: (design: LurkerDesign, variant: LurkerVariant, mood: LurkerMood) => `lurker-${design}-${paletteKey(variant)}-head-${mood}`,
  lurkerLeg: (design: LurkerDesign, variant: LurkerVariant) => `lurker-${design}-${paletteKey(variant)}-leg`,
  lurkerHelmet: (design: LurkerDesign) => `lurker-${design}-helmet`,
  lurkerPlate: (design: LurkerDesign, part: 0 | 1) => `lurker-${design}-plate-${part}`,
  skipperBody: (design: SkipperDesign) => `skipper-${design}-body`,
  skipperHead: (design: SkipperDesign, mood: SkipperMood) => `skipper-${design}-head-${mood}`,
  skipperThigh: (design: SkipperDesign) => `skipper-${design}-thigh`,
  skipperShin: (design: SkipperDesign) => `skipper-${design}-shin`,
  skipperLeg: (design: SkipperDesign) => `skipper-${design}-leg`,
  eyeGlow: 'bug-eye-glow',
} as const;

/**
 * Pinta las tropas del brote 3 (T-038) de las propuestas `lurkers` y `skippers`. `registerTextures` pinta las del juego
 * (`LURKER_DESIGN`, `SKIPPER_DESIGN`); la galeria `/proposals/bichos.html`, todas. Llamar despues de `registerTextures`.
 */
export function registerBugTextures(
  scene: Phaser.Scene,
  lurkers: readonly LurkerDesign[] = [LURKER_DESIGN],
  skippers: readonly SkipperDesign[] = [SKIPPER_DESIGN],
): void {
  const paint = (key: string, width: number, height: number, painter: Painter) => paintTexture(scene, artScale, key, width, height, painter);
  const { body, head, leg, thigh, shin, glow } = BUG_SIZE;
  paint(BUG_TEX.eyeGlow, glow.size, glow.size, paintEyeGlow);
  for (const design of lurkers) {
    for (const variant of ['base', 'spitter'] as const) {
      paint(BUG_TEX.lurkerBody(design, variant), body.width, body.height, (ctx) => paintLurkerBody(ctx, design, variant));
      paint(BUG_TEX.lurkerLeg(design, variant), leg.width, leg.height, (ctx) => paintLurkerLeg(ctx, design, variant));
      for (const mood of LURKER_MOODS) {
        paint(BUG_TEX.lurkerHead(design, variant, mood), head.width, head.height, (ctx) => paintLurkerHead(ctx, design, variant, mood));
      }
    }
    paint(BUG_TEX.lurkerHelmet(design), head.width, head.height, (ctx) => paintLurkerHelmet(ctx, design));
    for (const part of [0, 1] as const) paint(BUG_TEX.lurkerPlate(design, part), body.width, body.height, (ctx) => paintLurkerPlate(ctx, design, part));
  }
  for (const design of skippers) {
    paint(BUG_TEX.skipperBody(design), body.width, body.height, (ctx) => paintSkipperBody(ctx, design));
    paint(BUG_TEX.skipperThigh(design), thigh.width, thigh.height, (ctx) => paintSkipperThigh(ctx, design));
    paint(BUG_TEX.skipperShin(design), shin.width, shin.height, (ctx) => paintSkipperShin(ctx, design));
    paint(BUG_TEX.skipperLeg(design), leg.width, leg.height, (ctx) => paintSkipperFrontLeg(ctx, design));
    for (const mood of SKIPPER_MOODS) paint(BUG_TEX.skipperHead(design, mood), head.width, head.height, (ctx) => paintSkipperHead(ctx, design, mood));
  }
}

/** Texturas de Brain (T-039, `brainArt.ts`) en la propuesta `design`, y las de cuando se prepara (el mapa de sectores). */
export const BRAIN_TEX = {
  body: (design: BrainDesign) => `brain-${design}-body`,
  glass: (design: BrainDesign) => `brain-${design}-glass`,
  limb: (design: BrainDesign) => `brain-${design}-limb`,
  face: (design: BrainDesign, mood: BrainMood) => `brain-${design}-face-${mood}`,
  sectorMap: 'brain-sector-map',
  badSector: 'brain-bad-sector',
} as const;

/**
 * Pinta a Brain (T-039) en las propuestas `designs`: `registerTextures` pinta la del juego (`BRAIN_DESIGN`); la galeria
 * `/proposals/jefes.html`, todas. Llamar despues de `registerTextures`.
 */
export function registerBrainTextures(scene: Phaser.Scene, designs: readonly BrainDesign[] = [BRAIN_DESIGN]): void {
  const paint = (key: string, width: number, height: number, painter: Painter) => paintTexture(scene, artScale, key, width, height, painter);
  const { body, face } = BRAIN_SIZE;
  for (const design of designs) {
    paint(BRAIN_TEX.body(design), body.width, body.height, (ctx) => paintBrainBody(ctx, design));
    if (design === 'dome') paint(BRAIN_TEX.glass(design), body.width, body.height, paintBrainGlass);
    const limb = brainLimbSize(design);
    paint(BRAIN_TEX.limb(design), limb.width, limb.height, (ctx) => paintBrainLimb(ctx, design));
    for (const mood of BRAIN_MOODS) paint(BRAIN_TEX.face(design, mood), face.width, face.height, (ctx) => paintBrainFace(ctx, design, mood));
  }
  paint(BRAIN_TEX.sectorMap, SECTOR_MAP.width, SECTOR_MAP.height, paintSectorMap);
  paint(BRAIN_TEX.badSector, SECTOR_MAP.cell, SECTOR_MAP.cell, paintBadSector);
}

/** Texturas de Morris (T-042, `morrisArt.ts`) en la propuesta `design`, el gusanito que suelta y su libreta de cuando se prepara. */
export const MORRIS_TEX = {
  head: (design: MorrisDesign, mood: MorrisMood) => `morris-${design}-head-${mood}`,
  segment: (design: MorrisDesign, variant: 0 | 1) => `morris-${design}-segment-${variant}`,
  wormlet: 'morris-wormlet',
  /** El montículo de tierra de su retirada (T-051). */
  mound: 'morris-mound',
  tally: 'morris-tally',
  tallyMark: 'morris-tally-mark',
} as const;

/**
 * Pinta a Morris (T-042) en las propuestas `designs`: `registerTextures` pinta la del juego (`MORRIS_DESIGN`); la galeria
 * `/proposals/jefes.html`, todas. Llamar despues de `registerTextures`.
 */
export function registerMorrisTextures(scene: Phaser.Scene, designs: readonly MorrisDesign[] = [MORRIS_DESIGN]): void {
  const paint = (key: string, width: number, height: number, painter: Painter) => paintTexture(scene, artScale, key, width, height, painter);
  const { head, segment, wormlet, mound } = MORRIS_SIZE;
  for (const design of designs) {
    for (const mood of MORRIS_MOODS) paint(MORRIS_TEX.head(design, mood), head.width, head.height, (ctx) => paintMorrisHead(ctx, design, mood));
    for (const variant of [0, 1] as const) paint(MORRIS_TEX.segment(design, variant), segment.size, segment.size, (ctx) => paintMorrisSegment(ctx, design, variant));
  }
  paint(MORRIS_TEX.wormlet, wormlet.width, wormlet.height, paintMorrisWormlet);
  paint(MORRIS_TEX.mound, mound.width, mound.height, paintMorrisMound);
  paint(MORRIS_TEX.tally, MORRIS_TALLY.width, MORRIS_TALLY.height, paintMorrisTally);
  paint(MORRIS_TEX.tallyMark, MORRIS_TALLY.cell, MORRIS_TALLY.cell, paintMorrisTallyMark);
}

/** Textura de la semilla que dispara una planta con `element`. La de escudo dispara como una normal (T-024). */
export const seedTexture = (element: ElementType | null): string =>
  element === 'fire' ? TEX.fireSeed : element === 'ice' ? TEX.iceSeed : TEX.seed;

/** Textura del muro (T-024) con el desgaste `wear` (`wallWear` de su vida). */
export const wallTexture = (wear: WallWear): string => `${TEX.wall}-${wear}`;

export { WALL_SIZE, type WallWear } from './wallArt';

/** Lo que anaden a la clave de una textura de la ballesta sus mejoras (T-073): nada sin mejorar, asi la de siempre no cambia. */
const lookKey = (look: CrossbowLook): string => (look.cord === 0 && look.bolt === 0 ? '' : `-c${look.cord}b${look.bolt}`);

/**
 * Textura de la ballesta (T-064) con la cuerda en el fotograma `frame` de `CROSSBOW_DRAW_FRAMES`, con el virote o sin el, y
 * con las mejoras del Taller `look` (T-073; las pinta `registerCrossbowTextures`).
 */
export const crossbowTexture = (frame: number, loaded: boolean, look: CrossbowLook = PLAIN_LOOK, design: CrossbowDesign = CROSSBOW_DESIGN): string =>
  `${TEX.crossbow}-${design}-${frame}${loaded ? '-loaded' : ''}${lookKey(look)}`;

/** Textura del virote en vuelo con la punta del paso `step` de su mejora (T-073). */
export const boltTexture = (step = 0): string => (step === 0 ? TEX.bolt : `${TEX.bolt}-${step}`);

export { BOLT_SIZE, CROSSBOW_SIZE, PIERCE_FLASH_SIZE } from './crossbowArt';

/**
 * Pinta la ballesta (T-064) de las propuestas `designs`, con el virote y su destello. El juego, la suya; la galeria, todas.
 * Con `look`, tambien la ballesta y el virote con esas mejoras del Taller (T-073): las de la partida, que no cambian en ella.
 * Lo ya pintado no se vuelve a pintar.
 */
export function registerCrossbowTextures(scene: Phaser.Scene, designs: readonly CrossbowDesign[] = [CROSSBOW_DESIGN], look: CrossbowLook = PLAIN_LOOK): void {
  const paint = (key: string, width: number, height: number, painter: Painter) => paintTexture(scene, artScale, key, width, height, painter);
  const looks = lookKey(look) === '' ? [PLAIN_LOOK] : [PLAIN_LOOK, look];
  for (const design of designs) {
    for (const shown of looks) {
      CROSSBOW_DRAW_FRAMES.forEach((draw, frame) => {
        for (const loaded of [false, true]) paint(crossbowTexture(frame, loaded, shown, design), CROSSBOW_SIZE.width, CROSSBOW_SIZE.height, (ctx) => paintCrossbow(ctx, design, { draw, loaded }, shown));
      });
    }
  }
  for (const shown of looks) paint(boltTexture(shown.bolt), BOLT_SIZE.width, BOLT_SIZE.height, (ctx, w, h) => paintBolt(ctx, w, h, shown.bolt));
  paint(TEX.pierceFlash, PIERCE_FLASH_SIZE.width, PIERCE_FLASH_SIZE.height, paintPierceFlash);
}

/** Textura del bloque de hielo (T-021) con el desgaste `wear` (`iceWear` de su vida). */
export const iceBlockTexture = (wear: IceWear): string => `${TEX.iceBlock}-${wear}`;

export { GRENADE_SIZE, ICE_BLOCK_SIZE, type IceWear } from './powerArt';

/** Textura de la mina de `element`: dormida o en cuenta atras. */
export const mineTexture = (element: MineElement, armed: boolean): string => TEX.mine[element][armed ? 'armed' : 'idle'];

/** Trozo `part` del jardincito del tramo `tier` (1 a 4) de los niveles con premio (`gardenArt.ts`). */
export const levelGardenTexture = (tier: number, part: GardenPart): string => `${TEX.levelGarden}-${tier}-${part}`;

/** Medallita del nivel `level` (2 a 20): el numero y el color de su tramo van pintados (levelMedal.ts). */
export const medalTexture = (level: number): string => `${TEX.medal}-${level}`;

/** Rayas de velocidad del gusano acelerado (T-008): salen de la izquierda, junto a la cola. */
export const HASTE_STREAK_SIZE = { width: 64, height: 28 } as const;
// El cielo y el terreno (T-054: el terreno es de cada paisaje, `landscapes/`).
export { CORRUPTION_GLOW_AREA, LAND_TOP, SKY_HEIGHT };
export { SKYLINE_LIGHTS } from './landscapes/landKit';
export { TOWER_LOOK };
// Lo de las tropas del brote 2 (T-025) se pinta en troopArt.ts, y lo de Elk Cloner (T-026), en elkClonerArt.ts.
export { FEET_SIZE, FLOPPY_SIZE, HAT_SIZE, NOTE_SIZE, QUILL_SIZE, RUFF_SIZE, SCROLL_SIZE, VERSE_SIZE };
// Medidas que viven con sus pintores (T-059): el juego las sigue leyendo de aqui.
export { CANOPY, CREEPER_SCREEN, FLAME_SIZE, FROST_SIZE, MINE_SIZE, SEED_SIZE, SPIT_SIZE, WORM_SIZE };

/** Pinta en medidas de diseno. `scale` es la resolucion real de la textura (para `shadowBlur`, que no escala). */
export type Painter = (ctx: Ctx, width: number, height: number, scale: number) => void;

/** Limite seguro de textura en WebGL: las texturas grandes bajan algo de resolucion en Ultra para no pasarlo. */
const MAX_TEXTURE_SIZE = 4096;
const textureScales = new Map<string, number>();
let artScale = 1;

/**
 * Las texturas se pintan a la resolucion del nivel grafico (ADR-0006) y las imagenes se muestran
 * a `artInv()` para que midan lo mismo en pantalla. Al escalar una imagen, multiplicar por esto.
 */
export const artInv = (): number => 1 / artScale;

/** Igual que `artInv` pero para una textura concreta: las muy grandes (cielo, terreno) pueden ir a menos resolucion. */
export const artInvOf = (key: string): number => 1 / (textureScales.get(key) ?? artScale);

/** Pinta una textura una sola vez a la resolucion del nivel grafico, sin pasar de `maxScale`: para los pintores de otros archivos. */
export function paintArt(scene: Phaser.Scene, key: string, width: number, height: number, painter: Painter, maxScale = Infinity): void {
  paintTexture(scene, Math.min(artScale, maxScale), key, width, height, painter);
}

/** Pinta una textura una sola vez, a la resolucion `scale` (sin pasar de `MAX_TEXTURE_SIZE`). */
function paintTexture(scene: Phaser.Scene, scale: number, key: string, width: number, height: number, painter: Painter): void {
  const textureScale = Math.min(scale, MAX_TEXTURE_SIZE / Math.max(width, height));
  textureScales.set(key, textureScale);
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, Math.ceil(width * textureScale), Math.ceil(height * textureScale));
  if (!texture) return;
  const ctx = texture.getContext();
  // Los pintores trabajan en medidas de diseno; la escala da la resolucion.
  ctx.scale(textureScale, textureScale);
  painter(ctx, width, height, textureScale);
  texture.refresh();
}

/**
 * Textura `key` con la variante de color del brote `variant` (T-041, `troopTint.ts`): la misma, a la misma resolucion,
 * pasada por el tinte del brote. Se pinta la primera vez que se pide, a partir de la ya pintada, y luego se reutiliza. Sin
 * variante, sin tinte para ese brote o sin la textura de origen, devuelve `key` tal cual. `tint` cambia el del brote (la
 * galeria de propuestas, `/proposals/variantes.html`, pinta con cada uno): su clave lleva el tinte.
 */
export function variantTexture(scene: Phaser.Scene, key: string, variant: OutbreakId | null, tint: TroopTint | null = null): string {
  if (variant === null) return key;
  const chosen = tint ?? variantTint(variant);
  if (!chosen || !scene.textures.exists(key)) return key;
  const tinted = tint ? `${variantKey(key, variant)}~${tint.id}` : variantKey(key, variant);
  if (scene.textures.exists(tinted)) return tinted;
  const source = scene.textures.get(key).getSourceImage() as HTMLCanvasElement | HTMLImageElement;
  const texture = scene.textures.createCanvas(tinted, source.width, source.height);
  if (!texture) return key;
  const ctx = texture.getContext();
  ctx.drawImage(source, 0, 0);
  const pixels = ctx.getImageData(0, 0, source.width, source.height);
  const scale = textureScales.get(key) ?? artScale;
  tintPixels(pixels.data, chosen, source.width, scale);
  ctx.putImageData(pixels, 0, 0);
  texture.refresh();
  textureScales.set(tinted, scale);
  return tinted;
}

/**
 * Clave de la textura del terreno con el paisaje `landscape` y el suelo `floor` (T-050, T-054): la del jardin del refugio
 * con el suelo del juego es `TEX.land`.
 */
export const landTexture = (landscape: LandscapeDesign, floor: FloorDesign, grid: FloorGrid): string =>
  landscape.id === GARDEN_LANDSCAPE.id && floor.id === FLOOR.id && grid === FLOOR_GRID ? TEX.land : `${TEX.land}~${landscape.id}~${floor.id}~${grid}`;

/** Si `key` es una textura del terreno (la de siempre o la de otro paisaje o suelo). */
const isLandTexture = (key: string) => key === TEX.land || key.startsWith(`${TEX.land}~`);

/**
 * El terreno de un escenario (T-054): su paisaje con su suelo del tablero. Es tan grande como el mundo, asi que se pinta la
 * primera vez que se pide (llamar despues de `registerTextures`; lo hace `createAmbience`) y nunca hay dos a la vez: al
 * pedir uno se suelta cualquier otro terreno que hubiera, que ninguna escena activa esta usando (la portada y el tablero no
 * conviven). Pedir el que ya esta no pinta nada. Devuelve la clave.
 */
export function registerLand(
  scene: Phaser.Scene,
  landscape: LandscapeDesign = GARDEN_LANDSCAPE,
  floor: FloorDesign = FLOOR,
  grid: FloorGrid = FLOOR_GRID,
): string {
  const key = landTexture(landscape, floor, grid);
  for (const other of scene.textures.getTextureKeys()) if (isLandTexture(other) && other !== key) scene.textures.remove(other);
  paintTexture(scene, artScale, key, WORLD.width, WORLD.bottom - LAND_TOP, (ctx) => {
    ctx.translate(-WORLD.left, -LAND_TOP);
    landscape.paintLand(ctx, floor, grid);
  });
  return key;
}

/**
 * El terreno del jardin con otro suelo del tablero (T-050): lo usa la galeria de los suelos (`/proposals/suelo.html`); la
 * imagen del terreno la pone `createAmbience` con su opcion `land`. Devuelve la clave.
 */
export function registerFloorLand(scene: Phaser.Scene, floor: FloorDesign, grid: FloorGrid): string {
  return registerLand(scene, GARDEN_LANDSCAPE, floor, grid);
}

/** La torre de la IA a lo lejos (T-054): solo la pintan los paisajes que la ensenan, la primera vez (`createAmbience`). */
export function registerTowerTextures(scene: Phaser.Scene): void {
  paintTexture(scene, artScale, TEX.tower, TOWER_LOOK.width, TOWER_LOOK.height, paintTower);
  paintTexture(scene, artScale, TEX.towerEye, TOWER_LOOK.eye.width, TOWER_LOOK.eye.height, paintTowerEye);
}

/**
 * Refugio del Invernadero (T-036, `refugeArt.ts`). Fuera y la sala son tan grandes como el mundo, asi que no se pintan
 * con las demas: solo la primera vez que se entra en el Invernadero (llamar despues de `registerTextures`).
 */
export function registerRefugeTextures(scene: Phaser.Scene): void {
  const paint = (key: string, width: number, height: number, painter: Painter) => paintTexture(scene, artScale, key, width, height, painter);
  paint(TEX.refugeOutside, WORLD.width, REFUGE.glassBottom + 40 - WORLD.top, (ctx) => {
    ctx.translate(-WORLD.left, -WORLD.top);
    paintRefugeOutside(ctx);
  });
  paint(TEX.refugeCircuits, WORLD.width, REFUGE.circuits.height, paintRefugeCircuits);
  paint(TEX.refugeRoom, WORLD.width, WORLD.height, (ctx) => {
    ctx.translate(-WORLD.left, -WORLD.top);
    paintRefugeRoom(ctx);
  });
  paint(TEX.refugeStar, 16, 16, paintRefugeStar);
  TEX.refugeBits.forEach((key, bit) => paint(key, 16, 22, (ctx, w, h) => paintRefugeBit(ctx, w, h, bit as 0 | 1)));
  paint(TEX.refugeBulb, 16, 28, paintRefugeBulb);
  paint(TEX.refugeLamp, 140, REFUGE.lamp.cord + 64, paintRefugeLamp);
  paint(TEX.refugeLampGlow, 256, 256, paintRefugeLampGlow);
}

/**
 * Texturas de la disparadora de forma `design`: 1, 2 y 3 canones en sus tres variantes, a la resolucion del nivel grafico
 * (llamar despues de `registerTextures`). El juego solo pinta la suya; la galeria de propuestas (T-016), todas.
 */
export function registerShooterTextures(scene: Phaser.Scene, design: ShooterDesign): void {
  const { width, height } = design.size;
  for (const variant of SHOOTER_VARIANTS) {
    for (const cannons of SHOOTER_CANNONS) {
      const key = shooterTexture(cannons, variant === 'normal' ? null : variant, design);
      paintTexture(scene, artScale, key, width, height, (ctx) => design.paint(ctx, cannons, variant));
    }
  }
}

export function registerTextures(scene: Phaser.Scene, scale = 1, look: CrossbowLook = PLAIN_LOOK): void {
  artScale = scale;
  const paint = (key: string, width: number, height: number, painter: Painter) => paintTexture(scene, scale, key, width, height, painter);

  // El cielo cubre el mundo entero (diseno + decorado extra, ADR-0007) y se pinta en sus coordenadas. El terreno, que
  // depende del escenario (T-054), lo pinta `registerLand` al montarlo.
  paint(TEX.sky, WORLD.width, SKY_HEIGHT - WORLD.top, (ctx) => {
    ctx.translate(-WORLD.left, -WORLD.top);
    paintSky(ctx);
  });
  paint(TEX.corruptionGlow, CORRUPTION_GLOW_AREA.width, CORRUPTION_GLOW_AREA.height, paintCorruptionGlow);
  paint(TEX.canopy, CANOPY.width, CANOPY.height, paintCanopy);
  paint(TEX.sunCore, 128, 128, paintSunCore);
  paint(TEX.sunRays, 520, 520, paintSunRays);
  paint(TEX.glow, 128, 128, paintGlow);
  paint(TEX.shadow, 96, 40, paintShadow);
  TEX.clouds.forEach((key, i) => paint(key, 340, 150, (ctx, w, h) => paintCloud(ctx, w, h, 11 + i * 7)));
  paint(TEX.leaf, 26, 16, paintLeafParticle);
  paint(TEX.dot, 24, 24, paintDot);
  paint(TEX.pixel, 8, 8, paintPixel);
  paint(TEX.dirt, 18, 18, paintDirt);
  for (let tier = 1; tier <= AURA_TIERS; tier++) paint(TEX.auraVeils[tier], AURA_LOOK.veil.width, AURA_LOOK.veil.height, (ctx) => paintAuraVeil(ctx, tier));
  paint(TEX.bird, 40, 18, paintBird);
  paint(TEX.butterfly, 44, 34, paintButterfly);
  TEX.tufts.forEach((key, i) => paint(key, 130, 80, (ctx, w, h) => paintTuft(ctx, w, h, 3 + i * 5)));
  TEX.flowers.forEach((key, i) => paint(key, 48, 96, (ctx, w, h) => paintFlower(ctx, w, h, i)));
  paint(TEX.sparkle, 32, 32, paintSparkle);
  paint(TEX.beam, 200, 900, paintBeam);
  paint(TEX.ring, 64, 64, paintRing);
  paint(TEX.flame, FLAME_SIZE.width, FLAME_SIZE.height, paintFlame);
  paint(TEX.snowflake, 24, 24, paintSnowflake);
  paint(TEX.frost, FROST_SIZE.width, FROST_SIZE.height, paintFrost);
  registerShooterTextures(scene, SHOOTER);
  for (const wear of WALL_WEARS) paint(wallTexture(wear), WALL_SIZE.width, WALL_SIZE.height, (ctx) => paintWall(ctx, wear));
  paint(TEX.barkChip, 20, 16, paintBarkChip);
  registerCrossbowTextures(scene, [CROSSBOW_DESIGN], look);
  // Poderes (T-021): la granada y los bloques del muro de hielo; los ingenios de Ada (T-081), en `deviceArt.ts`, y el aura de
  // A toda marcha (T-106), en `throttleArt.ts`.
  for (const lit of [false, true]) paint(lit ? TEX.grenade.lit : TEX.grenade.idle, GRENADE_SIZE.width, GRENADE_SIZE.height, (ctx) => paintGrenade(ctx, lit));
  registerDeviceTextures(paint);
  registerThrottleTextures(paint);
  registerResistTextures(paint);
  paint(TEX.aril, ARIL_SIZE.width, ARIL_SIZE.height, paintAril);
  for (const wear of ICE_WEARS) paint(iceBlockTexture(wear), ICE_BLOCK_SIZE.width, ICE_BLOCK_SIZE.height, (ctx) => paintIceBlock(ctx, wear));
  for (const element of Object.keys(TEX.mine) as MineElement[]) {
    for (const armed of [false, true]) paint(TEX.mine[element][armed ? 'armed' : 'idle'], MINE_SIZE.width, MINE_SIZE.height, (ctx) => paintMine(ctx, armed, MINE_PALETTES[element]));
  }
  paint(TEX.coin, 72, 72, paintCoin);
  for (let level = 2; level <= LIMITS.maxLevel; level++) {
    paint(medalTexture(level), MEDAL.size, MEDAL.size, (ctx) => paintMedal(ctx, level));
  }
  paint(TEX.medalSprout, MEDAL_SPROUT.size, MEDAL_SPROUT.size, paintMedalSprout);
  for (let tier = 1; tier <= GARDEN_TIERS; tier++) {
    for (const part of GARDEN_PARTS) paint(levelGardenTexture(tier, part), GARDEN.width, GARDEN.height, (ctx) => paintGardenPiece(ctx, tier, part));
  }
  for (const [key, seed] of [[TEX.seed, paintSeed], [TEX.fireSeed, paintFireSeed], [TEX.iceSeed, paintIceSeed]] as const) paint(key, SEED_SIZE.width, SEED_SIZE.height, seed);
  const { head, segment } = WORM_SIZE;
  paint(TEX.wormHead, head.width, head.height, (ctx) => paintWormHead(ctx, 'idle', WORM_PALETTES.worm));
  paint(TEX.wormHeadBite, head.width, head.height, (ctx) => paintWormHead(ctx, 'bite', WORM_PALETTES.worm));
  paint(TEX.wormHeadHurt, head.width, head.height, (ctx) => paintWormHead(ctx, 'hurt', WORM_PALETTES.worm));
  paint(TEX.wormSegment, segment.size, segment.size, (ctx, w) => paintWormSegment(ctx, w, WORM_PALETTES.worm));
  paint(TEX.spitterHead, head.width, head.height, (ctx) => paintWormHead(ctx, 'idle', WORM_PALETTES.spitter));
  paint(TEX.spitterHeadCharge, head.width, head.height, (ctx) => paintWormHead(ctx, 'bite', WORM_PALETTES.spitter));
  paint(TEX.spitterHeadHurt, head.width, head.height, (ctx) => paintWormHead(ctx, 'hurt', WORM_PALETTES.spitter));
  paint(TEX.spitterSegment, segment.size, segment.size, (ctx, w) => paintWormSegment(ctx, w, WORM_PALETTES.spitter));
  paint(TEX.armorHelmet, head.width, head.height, (ctx) => paintArmorHelmet(ctx));
  paint(TEX.armorPlate, segment.size, segment.size, (ctx, w) => paintArmorPlate(ctx, w));
  paint(TEX.spit, SPIT_SIZE.width, SPIT_SIZE.height, paintSpit);
  // Tropas del brote 2 (T-025).
  paint(TEX.copycatHead, head.width, head.height, (ctx) => paintWormHead(ctx, 'idle', WORM_PALETTES.copycat));
  paint(TEX.copycatHeadBite, head.width, head.height, (ctx) => paintWormHead(ctx, 'bite', WORM_PALETTES.copycat));
  paint(TEX.copycatHeadHurt, head.width, head.height, (ctx) => paintWormHead(ctx, 'hurt', WORM_PALETTES.copycat));
  paint(TEX.copycatSegment, segment.size, segment.size, (ctx, w) => paintWormSegment(ctx, w, WORM_PALETTES.copycat));
  paint(TEX.copycatSpitterHead, head.width, head.height, (ctx) => paintWormHead(ctx, 'idle', WORM_PALETTES.copycatSpitter));
  paint(TEX.copycatSpitterHeadCharge, head.width, head.height, (ctx) => paintWormHead(ctx, 'bite', WORM_PALETTES.copycatSpitter));
  paint(TEX.copycatSpitterHeadHurt, head.width, head.height, (ctx) => paintWormHead(ctx, 'hurt', WORM_PALETTES.copycatSpitter));
  paint(TEX.copycatSpitterSegment, segment.size, segment.size, (ctx, w) => paintWormSegment(ctx, w, WORM_PALETTES.copycatSpitter));
  paint(TEX.floppy, FLOPPY_SIZE.width, FLOPPY_SIZE.height, paintFloppy);
  paint(TEX.floppyHelmet, head.width, head.height, (ctx) => paintArmorHelmet(ctx, FLOPPY_ARMOR));
  paint(TEX.floppyPlate, segment.size, segment.size, (ctx, w) => paintArmorPlate(ctx, w, FLOPPY_ARMOR));
  paint(TEX.minstrelHead, head.width, head.height, (ctx) => paintWormHead(ctx, 'idle', WORM_PALETTES.minstrel));
  paint(TEX.minstrelHeadInhale, head.width, head.height, (ctx) => paintWormHead(ctx, 'bite', WORM_PALETTES.minstrel));
  paint(TEX.minstrelHeadSing, head.width, head.height, (ctx) => paintWormHead(ctx, 'sing', WORM_PALETTES.minstrel));
  paint(TEX.minstrelHeadHurt, head.width, head.height, (ctx) => paintWormHead(ctx, 'hurt', WORM_PALETTES.minstrel));
  paint(TEX.minstrelSegment, segment.size, segment.size, (ctx, w) => paintWormSegment(ctx, w, WORM_PALETTES.minstrel));
  paint(TEX.minstrelHat, HAT_SIZE.width, HAT_SIZE.height, paintMinstrelHat);
  paint(TEX.verse, VERSE_SIZE.width, VERSE_SIZE.height, (ctx) => paintVerse(ctx));
  paint(TEX.note, NOTE_SIZE.width, NOTE_SIZE.height, paintNote);
  const creeperHeads: Array<[string, CreeperMood, CreeperScreenPalette]> = [
    [TEX.creeperHead, 'idle', CREEPER_SCREENS.calm],
    [TEX.creeperHeadBite, 'bite', CREEPER_SCREENS.calm],
    [TEX.creeperHeadHurt, 'hurt', CREEPER_SCREENS.calm],
    [TEX.creeperHeadAngry, 'idle', CREEPER_SCREENS.angry],
    [TEX.creeperHeadAngryBite, 'bite', CREEPER_SCREENS.angry],
    [TEX.creeperHeadAngryHurt, 'hurt', CREEPER_SCREENS.angry],
    [TEX.creeperHeadLoading, 'loading', CREEPER_SCREENS.calm],
  ];
  for (const [key, mood, screen] of creeperHeads) {
    paint(key, head.width, head.height, (ctx, _w, _h, scale) => paintCreeperHead(ctx, mood, screen, scale));
  }
  paint(TEX.creeperSegment, segment.size, segment.size, (ctx, w) => paintCreeperSegment(ctx, w));
  // Elk Cloner (T-026).
  const elkHeads: Array<[string, ElkMood]> = [
    [TEX.elkHead, 'idle'],
    [TEX.elkHeadBite, 'bite'],
    [TEX.elkHeadHurt, 'hurt'],
    [TEX.elkHeadInhale, 'inhale'],
    [TEX.elkHeadRecite, 'recite'],
    [TEX.elkHeadPoem, 'poem'],
  ];
  for (const [key, mood] of elkHeads) paint(key, head.width, head.height, (ctx, _w, _h, scale) => paintElkHead(ctx, mood, scale));
  paint(TEX.elkSegment, segment.size, segment.size, (ctx, w) => paintElkSegment(ctx, w));
  paint(TEX.elkRuff, RUFF_SIZE.width, RUFF_SIZE.height, paintElkRuff);
  paint(TEX.elkFeet, FEET_SIZE.width, FEET_SIZE.height, paintElkFeet);
  paint(TEX.elkAntlers, HAT_SIZE.width, HAT_SIZE.height, paintElkAntlers);
  paint(TEX.poemVerse, VERSE_SIZE.width, VERSE_SIZE.height, (ctx) => paintVerse(ctx, POEM_INK));
  paint(TEX.elkScroll, SCROLL_SIZE.width, SCROLL_SIZE.height, paintElkScroll);
  paint(TEX.elkQuill, QUILL_SIZE.width, QUILL_SIZE.height, paintElkQuill);
  paint(TEX.hasteStreak, HASTE_STREAK_SIZE.width, HASTE_STREAK_SIZE.height, paintHasteStreak);
  // Tropas del brote 3 (T-038) y el Brick (T-079), con las propuestas que usa el juego, y los jefes con la suya (Chernobyl, T-080).
  registerBugTextures(scene);
  registerBrainTextures(scene);
  registerMorrisTextures(scene);
  registerStatueTextures(scene);
  registerBrickTextures(scene);
  registerBossTextures(scene);
  registerCityTextures(scene, GAME_CITY_DESIGNS);
  registerFlyerTextures(scene, GAME_FLYERS);
  registerAimTextures(scene);
}

// ---------------------------------------------------------------------------
// Utilidades: el aleatorio con semilla (`random.ts`) y pintar en casillas (`boardCanvas.ts`).

export { seededRandom } from './random';
