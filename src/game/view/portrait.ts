/**
 * Foto de la ficha de informacion (T-010, `portraitUrl`): compone con las texturas ya pintadas la planta, la mina o el
 * enemigo en reposo sobre un fondo de jardin, y React la muestra como imagen. Tambien los recortes de jefes
 * (`bossCutouts`, `cinematicCutouts`), de las plantas del vivero (`nurseryPortraits`) y, sin fondo (`backdrop: false`), de los tours (T-013).
 *
 * Las texturas de cada enemigo salen de `KIND_LOOK` de `wormView.ts` (desde T-025; antes, `ENEMY_ART`): disquete, gorro
 * y armadura incluidos. Las de los bichos del brote 3 (T-038), de su montaje de `bugArt.ts` (`bugPieces`), con sus
 * colores aunque este oculto: la ficha lo dice. La de Brain (T-039), de `brainArt.ts` (`brainPieces`), con cara burlona.
 */
import type * as Phaser from 'phaser';
import { BASE_LEVEL, OUTBREAKS } from '../config/balance';
import { isBoss, type EnemyKind } from '../core/combat';
import type { OutbreakId } from '../core/outbreaks';
import type { CannonCount, ElementType, MineElement } from '../core/plants';
import { GARDEN, gardenSpots, gardenTier } from './gardenArt';
import { BRICK_DESIGN, BRICK_RIGS, BRICK_SIZE } from './brickArt';
import { BRICK_TEX } from './brickTextures';
import { BRICK_LOOK } from './brickView';
import { CHERNOBYL_DESIGN, CHERNOBYL_RIGS, CHERNOBYL_SIZE, hasLegs } from './chernobylArt';
import { CHERNOBYL_TEX } from './chernobylTextures';
import { codeRedPieces } from './codeRedPortrait';
import { nimdaPieces } from './nimdaPortrait';
import { sasserPieces } from './sasserPortrait';
import { blasterPieces } from './blasterPortrait';
import { cityPieces } from './cityTroops/cityPortrait';
import { CITY_LOOK } from './cityTroops/cityTroopView';
import { isCityKind } from './cityTroops/kinds';
import { isFlyerKind } from './flyers/catalog';
import { flyerPieces } from './flyers/flyerPortrait';
import { isDiverKind, slammerPieces } from './slammer/slammerPortrait';
import { doorPieces } from './doorPortrait';
import { fallenPieces } from './rebootPortrait';
import { MEDAL, MEDAL_SPROUT, showsMedal, showsSprout } from './levelMedal';
import { SHOOTER } from './shooterShape';
import { FLOOR } from './boardFloor';
import type { FloorDesign } from './floors/design';
import {
  FLOPPY_SIZE,
  GRENADE_SIZE,
  HAT_SIZE,
  HASTE_STREAK_SIZE,
  ICE_BLOCK_SIZE,
  MINE_SIZE,
  SHOOTER_SIZE,
  BRAIN_TEX,
  MORRIS_TEX,
  BUG_TEX,
  TEX,
  WALL_SIZE,
  WORM_SIZE,
  iceBlockTexture,
  levelGardenTexture,
  medalTexture,
  registerCrossbowTextures,
  mineTexture,
  shooterTexture,
  variantTexture,
  wallTexture,
  type IceWear,
} from './textures';
import { tintById, type TroopTintId } from './troopTint';
import type { WallWear } from './wallArt';
import { AURA_LOOK, auraTier, veilSize, veilStrength } from './wormAuraArt';
import { KIND_LOOK, WORM_LOOK, poseOf, type WormKind } from './wormView';
import { BUG_SIZE, LURKER_RIGS, SKIPPER_RIGS, hopLegAngles, type LegMount, type SkipperRig } from './bugArt';
import { BUG_LOOK, GAME_BUGS, LURKER_VARIANT, isBugKind, type BugKind } from './bugView';
import { BRAIN_DESIGN, BRAIN_RIGS, BRAIN_SIZE, brainLimbSize } from './brainArt';
import { MORRIS_DESIGN, MORRIS_RIGS, MORRIS_SIZE } from './morrisArt';
import { STATUE_DESIGN, STATUE_SIZE } from './michelangeloArt';
import { MELISSA_DESIGN, MELISSA_RIG, MELISSA_SIZE } from './melissaArt';
import { MELISSA_TEX, STATUE_TEX } from './sleeperTextures';
import { crossbowLook } from './crossbowArt';
import { gadgetPieces, isGadgetSubject, type GadgetSubject } from './gadgetPortrait';
import { hasUpgrades, type Upgrades } from '../core/workshop';
import { CALTROP_SIZE, GEAR_WHEEL_SIZE, caltropTexture, wheelTexture } from './deviceArt';

/**
 * Foto de la ficha de informacion (T-010): la planta, la mina o el enemigo en reposo sobre un fondo de jardin, como
 * una foto de carne. Se compone con las texturas ya pintadas (no se pinta arte nuevo), asi que se ve igual que en el
 * tablero: con sus canones, su elemento, su armadura y su medallita. React solo la muestra como imagen (`<img>`).
 */
export type PortraitSubject =
  | {
      readonly kind: 'shooter';
      readonly cannons: CannonCount;
      readonly element: ElementType | null;
      readonly level: number;
      /** Nivel base de su partida (T-023): con uno comprado, su medallita lleva el brote del Invernadero. Sin decir, el 1. */
      readonly baseLevel?: number;
    }
  | { readonly kind: 'mine'; readonly element: MineElement; readonly armed: boolean }
  /** Muro (T-024), con su desgaste. */
  | { readonly kind: 'wall'; readonly wear: WallWear }
  | GadgetSubject
  /** Bloque del muro de hielo del poder (T-021), con su desgaste; y la granada encendida, para los dibujos de su tour. */
  | { readonly kind: 'ice'; readonly wear: IceWear }
  | { readonly kind: 'grenade' }
  /** Los ingenios de Ada (T-081), la rueda dentada y tres estrellas de los abrojos; y una puerta en el cesped (T-093). */
  | { readonly kind: 'gearWheel' } | { readonly kind: 'caltrops' } | { readonly kind: 'door'; readonly open: boolean }
  /** La silueta de una tropa que cayo durante la cuenta de Sasser (T-100). */
  | { readonly kind: 'fallen'; readonly enemy: EnemyKind }
  | {
      readonly kind: 'enemy';
      readonly enemy: EnemyKind;
      readonly level: number;
      /** Creeper en su fase 2: cara roja. */
      readonly enraged: boolean;
      /** Acelerado: lleva sus rayas de velocidad. */
      readonly hasted: boolean;
      /** Copia de un copion (T-025): sin su disquete. Sin decir, no lo es. */
      readonly clone?: boolean;
      /** Variante de color (T-041, `Enemy.variant`): la tropa con el tinte del brote que la recluto. Sin decir, ninguna. */
      readonly variant?: OutbreakId | null;
      /** Otro tinte que el del brote: la galeria de propuestas (`/proposals/variantes.html`). */
      readonly tint?: TroopTintId;
      /** La estatua de Michelangelo (T-056) despierta, con las grietas y los ojos encendidos, o Melissa sin escudo (T-065). Sin decir, dormida. */
      readonly awake?: boolean;
    };

/** Lado de la foto en pixeles CSS; el lienzo va al doble para que se vea nitida en pantallas densas. */
export const PORTRAIT_SIZE = 200;
const DENSITY = 2;
/** Donde apoyan los pies en la foto, y cuanto puede ocupar lo fotografiado (ancho y alto). */
const FRAME = { groundY: 170, maxWidth: 182, maxHeight: 150 } as const;

/**
 * Fondo por tono: cielo arriba, una loma del suelo del tablero abajo (sus colores en pequeno, `FLOOR.swatch`, T-050) y un
 * halo suave del color de lo fotografiado.
 */
const BACKDROP = {
  skyTop: '#bfe6ff',
  skyBottom: '#eef9ff',
  corruptLight: '#6b4f8f',
  corruptDark: '#2b2034',
  halo: { plant: '#fff3b0', fire: '#ffc48a', ice: '#c9ecff', shield: '#f6dcae', enemy: '#c7ffd9' },
} as const;

/** Una pieza a pintar: textura, centro (o punto de origen) en unidades de la foto, escala y origen relativo. */
export interface Piece {
  key: string;
  x: number;
  y: number;
  scale: number;
  /** Origen dentro de la textura, de 0 a 1 (como en Phaser). */
  ox: number;
  oy: number;
  /** Tamano de diseno de la textura. */
  width: number;
  height: number;
  /** No cuenta para el encuadre: puede salirse de la foto (las rayas de velocidad, el jardincito). */
  loose?: boolean;
  /** Volteada en horizontal. */
  flipX?: boolean;
  /** Opacidad (el aura de los gusanos, T-030); sin ella, opaca. */
  alpha?: number;
  /** Giro en grados alrededor de su origen (el disquete de los copiones, T-025). */
  angle?: number;
  /**
   * Es el dibujo de la tropa (cuerpo, cabeza, patas, armadura...): con variante de color (T-041), se tine. La medallita, el
   * aura y las rayas de velocidad no.
   */
  own?: boolean;
}

/** Marca como dibujo de la tropa (`Piece.own`) las piezas de `pieces` desde `from`. */
function markOwn(pieces: Piece[], from: number): void {
  for (let i = from; i < pieces.length; i++) pieces[i] = { ...pieces[i], own: true };
}

/**
 * El jardincito sale en la foto mas recogido que en el tablero (mas cerca de la planta y algo mas pequeno): asi asoma a
 * los lados sin que la planta encoja.
 */
const PORTRAIT_GARDEN = { spread: 0.7, scale: 0.85 } as const;

const cache = new Map<string, string>();

/**
 * Foto de `subject` como data URL (PNG). Se guarda: la misma foto no se compone dos veces. Sin fondo (`backdrop: false`)
 * sale recortada sobre transparente, con su sombra: es el dibujo de los bocadillos de los tours de ayuda (T-013). Con fondo,
 * la loma es del suelo `floor` (T-054: el del escenario del brote; sin el, el del jardin, `FLOOR`).
 */
export function portraitUrl(
  scene: Phaser.Scene,
  subject: PortraitSubject,
  { backdrop = true, floor = FLOOR }: { backdrop?: boolean; floor?: FloorDesign } = {},
): string {
  const key = `${backdrop ? `photo~${floor.id}` : 'cutout'}:${JSON.stringify(subject)}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = PORTRAIT_SIZE * DENSITY;
  canvas.height = PORTRAIT_SIZE * DENSITY;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.scale(DENSITY, DENSITY);
  if (backdrop) paintBackdrop(ctx, subject, floor);
  const pieces = piecesFor(subject);
  placeInFrame(pieces);
  paintGroundShadow(ctx, pieces);
  const variant = subject.kind === 'enemy' ? (subject.variant ?? null) : null;
  const tint = subject.kind === 'enemy' && subject.tint ? tintById(subject.tint) : null;
  for (const piece of pieces) drawPiece(ctx, scene, piece.own && variant ? { ...piece, key: variantTexture(scene, piece.key, variant, tint) } : piece);
  const url = canvas.toDataURL('image/png');
  cache.set(key, url);
  return url;
}

/** Medidas del dibujo de los tours (`.tour-pic` en `styles.css`): su alto y donde empieza el suelo (el 56 %). */
const TOUR_PIC = { width: 128, height: 92, groundFrom: 0.56 } as const;

/**
 * El suelo de los dibujos de los tours con el suelo `floor` (T-054): la franja de abajo de `.tour-pic`, sobre transparente,
 * claro arriba y oscuro abajo y, si lo lleva, su linea (el bus de cobre de la placa). El CSS pinta el del jardin; esta va
 * encima, para un escenario con otro suelo. Data URL (PNG), guardada.
 */
export function tourGroundUrl(floor: FloorDesign): string {
  const key = `tour-ground:${floor.id}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const { width, height, groundFrom } = TOUR_PIC;
  const canvas = document.createElement('canvas');
  canvas.width = width * DENSITY;
  canvas.height = height * DENSITY;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.scale(DENSITY, DENSITY);
  const top = height * groundFrom;
  const { swatch } = floor;
  const ground = ctx.createLinearGradient(0, top, 0, height);
  ground.addColorStop(0, swatch.light);
  ground.addColorStop(1, swatch.dark);
  ctx.fillStyle = ground;
  ctx.fillRect(0, top, width, height - top);
  if (swatch.line) {
    // La linea del suelo, por detras de lo que se apoya (los pies van a 9 px del borde de abajo).
    for (const [color, lineWidth] of [
      [swatch.line.outline, 5],
      [swatch.line.body, 3],
    ] as const) {
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      ctx.moveTo(0, top + 10);
      ctx.lineTo(width, top + 10);
      ctx.stroke();
    }
  }
  const url = canvas.toDataURL('image/png');
  cache.set(key, url);
  return url;
}

/**
 * Foto del Taller de Ada (T-073): la ballesta con las mejoras `upgrades`, tensa y cargada, recortada sobre transparente.
 * Pinta antes sus texturas si aun no estan (cada mejora cambia la cuerda o la punta). Se guarda, como las demas fotos.
 */
export function workshopPortrait(scene: Phaser.Scene, upgrades: Upgrades): string {
  const look = crossbowLook(upgrades);
  registerCrossbowTextures(scene, look);
  return portraitUrl(scene, hasUpgrades(upgrades) ? { kind: 'crossbow', look } : { kind: 'crossbow' }, { backdrop: false });
}

/**
 * La disparadora recien sembrada en cada nivel base (T-023), del 1 al maximo, con su medallita, su brote del Invernadero y,
 * en el 5, su jardincito. Recortada sobre transparente: va en su lata, en el vivero del Laboratorio de Patty (T-036).
 */
export function nurseryPortraits(scene: Phaser.Scene): Record<number, string> {
  const art: Record<number, string> = {};
  for (let level = 1; level <= BASE_LEVEL.max; level++) art[level] = nurseryPortrait(scene, level);
  return art;
}

/** La de un nivel base solo (ver `nurseryPortraits`): la del plano del Invernadero (T-074). */
export function nurseryPortrait(scene: Phaser.Scene, level: number): string {
  return portraitUrl(scene, { kind: 'shooter', cannons: 1, element: null, level, baseLevel: level }, { backdrop: false });
}

/**
 * El jefe de cada brote recortado, en reposo y sin enfadar, para los lugares de la ruta de brotes (T-019). La ruta lo
 * ensena en color si se puede jugar y en silueta si el brote esta cerrado.
 */
export function bossCutouts(scene: Phaser.Scene): Partial<Record<OutbreakId, string>> {
  const art: Partial<Record<OutbreakId, string>> = {};
  for (const { id, boss } of OUTBREAKS) {
    // Un brote en preparacion (T-024) aun no tiene jefe que recortar: la ruta lo da por "Proximamente".
    if (boss) art[id] = portraitUrl(scene, { kind: 'enemy', enemy: boss, level: 1, enraged: false, hasted: false }, { backdrop: false });
  }
  return art;
}

/**
 * Lo que las cinematicas necesitan del juego, recortado sobre transparente con sus texturas, como los jefes de la ruta:
 * Creeper, un gusano y la disparadora (la rebelion, T-049) y la estatua dormida de Michelangelo (la salida del refugio,
 * T-057). React los pinta en sus planos (regla 3 de `CLAUDE.md`).
 */
export function cinematicCutouts(scene: Phaser.Scene): CinematicCutouts {
  const enemy = (kind: EnemyKind) => portraitUrl(scene, { kind: 'enemy', enemy: kind, level: 1, enraged: false, hasted: false }, { backdrop: false });
  return {
    creeper: enemy('creeper'),
    worm: enemy('worm'),
    shooter: portraitUrl(scene, { kind: 'shooter', cannons: 1, element: null, level: 1 }, { backdrop: false }),
    statue: enemy('michelangelo'),
  };
}

/** Los recortes para la cinematica (data URL), con el lado de la foto (`PORTRAIT_SIZE`). */
export interface CinematicCutouts {
  readonly creeper: string;
  readonly worm: string;
  readonly shooter: string;
  readonly statue: string;
}

function paintBackdrop(ctx: CanvasRenderingContext2D, subject: PortraitSubject, floor: FloorDesign): void {
  const size = PORTRAIT_SIZE;
  const sky = ctx.createLinearGradient(0, 0, 0, size);
  sky.addColorStop(0, BACKDROP.skyTop);
  sky.addColorStop(0.7, BACKDROP.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, size, size);

  // Halo detras de lo fotografiado, del color de su tono.
  const tone = haloOf(subject);
  const halo = ctx.createRadialGradient(size / 2, size * 0.5, 4, size / 2, size * 0.5, size * 0.55);
  halo.addColorStop(0, tone);
  halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  // Loma del suelo del tablero (o de suelo corrupto, para los enemigos, que vienen de ahi).
  const enemy = subject.kind === 'enemy';
  const { swatch } = floor;
  const ground = ctx.createLinearGradient(0, FRAME.groundY - 30, 0, size);
  ground.addColorStop(0, enemy ? BACKDROP.corruptLight : swatch.light);
  ground.addColorStop(1, enemy ? BACKDROP.corruptDark : swatch.dark);
  ctx.fillStyle = ground;
  ctx.beginPath();
  ctx.moveTo(0, FRAME.groundY - 8);
  ctx.quadraticCurveTo(size / 2, FRAME.groundY - 34, size, FRAME.groundY - 8);
  ctx.lineTo(size, size);
  ctx.lineTo(0, size);
  ctx.closePath();
  ctx.fill();
  if (!enemy && swatch.line) {
    // La linea del suelo (en las raices, una raiz) cruza la loma por delante de los pies.
    ctx.lineCap = 'round';
    for (const [color, width] of [
      [swatch.line.outline, 7],
      [swatch.line.body, 4],
    ] as const) {
      ctx.beginPath();
      ctx.moveTo(-4, FRAME.groundY + 14);
      ctx.bezierCurveTo(size * 0.3, FRAME.groundY + 4, size * 0.62, FRAME.groundY + 24, size + 4, FRAME.groundY + 12);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }
  if (enemy) {
    // Unas lucecitas verde neon en el suelo corrupto.
    ctx.fillStyle = 'rgba(57, 255, 136, 0.55)';
    for (const [x, y, r] of [
      [26, 186, 2.2],
      [64, 178, 1.6],
      [150, 182, 2],
      [180, 192, 1.5],
      [110, 194, 1.8],
    ]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** Halo detras de lo fotografiado: el de su elemento, el de la planta o el de los enemigos. El muro, el del escudo. */
function haloOf(subject: PortraitSubject): string {
  if (subject.kind === 'enemy' || subject.kind === 'door' || subject.kind === 'fallen') return BACKDROP.halo.enemy;
  if (subject.kind === 'wall' || subject.kind === 'crossbow' || (subject.kind === 'slingshot' && !subject.element) || subject.kind === 'umbrella' || subject.kind === 'gearWheel' || subject.kind === 'caltrops') return BACKDROP.halo.shield;
  if (subject.kind === 'ice') return BACKDROP.halo.ice;
  if (subject.kind === 'grenade') return BACKDROP.halo.fire;
  const element: ElementType | null = subject.kind === 'antiair' ? null : subject.element;
  return element ? BACKDROP.halo[element] : BACKDROP.halo.plant;
}

/** Piezas de lo fotografiado, en unidades de su textura con los pies en (0, 0). Luego se escalan y centran. */
export function piecesFor(subject: PortraitSubject): Piece[] {
  if (subject.kind === 'shooter') {
    const { width, height, footX, footY } = SHOOTER_SIZE;
    // Jardincito de los niveles con premio: lo de detras antes que la planta y lo de delante despues.
    const tier = gardenTier(subject.level);
    const garden = gardenSpots(tier).map((spot) => ({
      front: spot.front,
      piece: {
        key: levelGardenTexture(tier, spot.part),
        x: spot.dx * PORTRAIT_GARDEN.spread * SHOOTER_SIZE.width,
        y: spot.dy * SHOOTER_SIZE.width,
        scale: spot.scale * PORTRAIT_GARDEN.scale,
        ox: 0.5,
        oy: GARDEN.footY / GARDEN.height,
        width: GARDEN.width,
        height: GARDEN.height,
        loose: true,
        flipX: spot.flip,
      } satisfies Piece,
    }));
    const pieces: Piece[] = [
      ...garden.filter((g) => !g.front).map((g) => g.piece),
      { key: shooterTexture(subject.cannons, subject.element), x: 0, y: 0, scale: 1, ox: footX / width, oy: footY / height, width, height },
    ];
    if (showsMedal(subject.level)) {
      const medal = SHOOTER.medal(subject.cannons);
      pieces.push({ key: medalTexture(subject.level), x: medal.x - footX, y: medal.y - footY, scale: 1, ox: 0.5, oy: 0.5, width: MEDAL.size, height: MEDAL.size });
      if (showsSprout(subject.level, subject.baseLevel ?? 1)) {
        const { size, dx, dy, foot } = MEDAL_SPROUT;
        pieces.push({ key: TEX.medalSprout, x: medal.x + dx - footX, y: medal.y + dy - footY, scale: 1, ox: foot.x / size, oy: foot.y / size, width: size, height: size });
      }
    }
    pieces.push(...garden.filter((g) => g.front).map((g) => g.piece));
    return pieces;
  }
  if (subject.kind === 'mine') {
    const { width, height, footX, footY } = MINE_SIZE;
    return [{ key: mineTexture(subject.element, subject.armed), x: 0, y: 0, scale: 1, ox: footX / width, oy: footY / height, width, height }];
  }
  if (subject.kind === 'wall') {
    const { width, height, footX, footY } = WALL_SIZE;
    return [{ key: wallTexture(subject.wear), x: 0, y: 0, scale: 1, ox: footX / width, oy: footY / height, width, height }];
  }
  if (isGadgetSubject(subject)) return gadgetPieces(subject);
  if (subject.kind === 'ice') {
    const { width, height, footX, footY } = ICE_BLOCK_SIZE;
    return [{ key: iceBlockTexture(subject.wear), x: 0, y: 0, scale: 1, ox: footX / width, oy: footY / height, width, height }];
  }
  if (subject.kind === 'grenade') {
    const { width, height, footX, footY } = GRENADE_SIZE;
    return [{ key: TEX.grenade.lit, x: 0, y: 0, scale: 1, ox: footX / width, oy: footY / height, width, height }];
  }
  const { width: ww, height: wh, radius } = GEAR_WHEEL_SIZE;
  if (subject.kind === 'gearWheel') return [{ key: wheelTexture(), x: 0, y: 0, scale: 1, ox: 0.5, oy: (wh / 2 + radius) / wh, width: ww, height: wh }];
  const star = (x: number, y: number, flipX: boolean): Piece => ({ key: caltropTexture(), x, y, scale: 1, ox: 0.5, oy: CALTROP_SIZE.footY / CALTROP_SIZE.height, width: CALTROP_SIZE.width, height: CALTROP_SIZE.height, flipX });
  if (subject.kind === 'caltrops') return [star(-30, -14, true), star(34, -8, false), star(0, 6, false)];
  if (subject.kind === 'door') return doorPieces(subject.open);
  if (subject.kind === 'fallen') return fallenPieces(subject.enemy);
  if (subject.enemy === 'brain') return brainPieces();
  if (subject.enemy === 'morris') return morrisPieces();
  if (subject.enemy === 'michelangelo') return statuePieces(subject.awake === true);
  if (subject.enemy === 'melissa') return melissaPieces(subject.awake === true);
  if (subject.enemy === 'brick') return brickPieces(subject);
  if (subject.enemy === 'chernobyl') return chernobylPieces();
  if (subject.enemy === 'codeRed') return codeRedPieces(subject.enraged);
  if (subject.enemy === 'nimda') return nimdaPieces(subject.enraged);
  if (subject.enemy === 'sasser') return sasserPieces(subject.enraged);
  if (subject.enemy === 'blaster') return blasterPieces(subject.enraged);
  if (isDiverKind(subject.enemy)) return slammerPieces(subject.enemy, subject.enraged === true);
  if (isCityKind(subject.enemy)) return [...enemyBackdrop(subject, CITY_LOOK.streak), ...cityPieces(subject.enemy, subject.level)];
  if (isFlyerKind(subject.enemy)) return [...enemyBackdrop(subject, CITY_LOOK.streak), ...flyerPieces(subject.enemy, subject.level)];
  return isBugKind(subject.enemy) ? bugPieces(subject, subject.enemy) : wormPieces(subject, subject.enemy);
}

/**
 * El Brick (T-079) en reposo, con la propuesta del juego (`BRICK_DESIGN`): patas de atras, cuerpo, patas de delante, cabeza,
 * medallita y, delante de todo, su escudo sin abolladuras.
 */
function brickPieces(subject: Extract<PortraitSubject, { kind: 'enemy' }>): Piece[] {
  const rig = BRICK_RIGS[BRICK_DESIGN];
  const { body, head, leg, shield } = BRICK_SIZE;
  const at = (key: string, p: { x: number; y: number }, size: { width: number; height: number }, ox: number, oy: number, alpha = 1): Piece => ({
    key,
    x: p.x,
    y: p.y,
    scale: 1,
    ox: ox / size.width,
    oy: oy / size.height,
    width: size.width,
    height: size.height,
    alpha,
  });
  const legs = (far: boolean) => rig.legs.filter((m) => m.far === far).map((m) => at(BRICK_TEX.leg(BRICK_DESIGN), m, leg, leg.hipX, leg.hipY, far ? 0.8 : 1));
  const pieces = enemyBackdrop(subject, BRICK_LOOK.streak);
  const backdrop = pieces.length;
  pieces.push(...legs(true), at(BRICK_TEX.body(BRICK_DESIGN), rig.body, body, body.cx, body.cy), ...legs(false));
  pieces.push(at(BRICK_TEX.head(BRICK_DESIGN, 'idle'), rig.head, head, head.cx, head.cy));
  markOwn(pieces, backdrop);
  if (subject.level > 1) {
    const medal = { x: rig.head.x + rig.medal.x, y: rig.head.y + rig.medal.y };
    pieces.push({ ...at(medalTexture(subject.level), medal, { width: MEDAL.size, height: MEDAL.size }, MEDAL.size / 2, MEDAL.size / 2), scale: BRICK_LOOK.medalScale });
  }
  pieces.push({ ...at(BRICK_TEX.shield(BRICK_DESIGN, 0), rig.shield, shield, shield.cx, shield.cy), own: true });
  return pieces;
}

/**
 * Chernobyl (T-080) en reposo, con la propuesta del juego (`CHERNOBYL_DESIGN`): patas de atras, cuerpo, patas de delante y
 * cabeza, como en el tablero. No tiene nivel ni aura.
 */
function chernobylPieces(): Piece[] {
  const design = CHERNOBYL_DESIGN;
  const rig = CHERNOBYL_RIGS[design];
  const { body, head, leg } = CHERNOBYL_SIZE;
  const at = (key: string, p: { x: number; y: number }, size: { width: number; height: number }, ox: number, oy: number, alpha = 1): Piece => ({
    key,
    x: p.x,
    y: p.y,
    scale: 1,
    ox: ox / size.width,
    oy: oy / size.height,
    width: size.width,
    height: size.height,
    alpha,
  });
  const legs = (far: boolean) =>
    hasLegs(design) ? rig.legs.filter((m) => m.far === far).map((m) => at(CHERNOBYL_TEX.leg(design), m, leg, leg.hipX, leg.hipY, far ? 0.8 : 1)) : [];
  return [...legs(true), at(CHERNOBYL_TEX.body(design), rig.body, body, body.cx, body.cy), ...legs(false), at(CHERNOBYL_TEX.head(design, 'idle'), rig.head, head, head.cx, head.cy)];
}

/**
 * Brain (T-039) en reposo, con la propuesta del juego (`BRAIN_DESIGN`): patas de atras, cuerpo, cara, cupula (si la lleva) y
 * patas de delante, como en el tablero. No tiene nivel ni aura.
 */
function brainPieces(): Piece[] {
  const rig = BRAIN_RIGS[BRAIN_DESIGN];
  const { body, face } = BRAIN_SIZE;
  const limb = brainLimbSize(BRAIN_DESIGN);
  const limbPiece = (mount: (typeof rig.legs)[number]): Piece => ({
    key: BRAIN_TEX.limb(BRAIN_DESIGN),
    x: rig.body.x + mount.x,
    y: rig.body.y + mount.y,
    scale: 1,
    ox: limb.hipX / limb.width,
    oy: limb.hipY / limb.height,
    width: limb.width,
    height: limb.height,
    angle: mount.angle,
    alpha: mount.far ? 0.8 : 1,
  });
  const bodyPiece = { x: rig.body.x, y: rig.body.y, scale: 1, ox: body.cx / body.width, oy: body.cy / body.height, width: body.width, height: body.height };
  return [
    ...rig.legs.filter((m) => m.far).map(limbPiece),
    { key: BRAIN_TEX.body(BRAIN_DESIGN), ...bodyPiece },
    { key: BRAIN_TEX.face(BRAIN_DESIGN, 'smug'), x: rig.body.x + rig.face.x, y: rig.body.y + rig.face.y, scale: 1, ox: face.cx / face.width, oy: face.cy / face.height, width: face.width, height: face.height },
    ...(BRAIN_DESIGN === 'dome' ? [{ key: BRAIN_TEX.glass(BRAIN_DESIGN), ...bodyPiece }] : []),
    ...rig.legs.filter((m) => !m.far).map(limbPiece),
  ];
}

/**
 * Morris (T-042) en reposo, con la propuesta del juego (`MORRIS_DESIGN`): sus anillos de la cola a la cabeza y la cabeza
 * pidiendo perdon, como en el tablero. No tiene nivel ni aura.
 */
function morrisPieces(): Piece[] {
  const rig = MORRIS_RIGS[MORRIS_DESIGN];
  const { head, segment } = MORRIS_SIZE;
  return [
    ...rig.segments.map(
      (s): Piece => ({ key: MORRIS_TEX.segment(MORRIS_DESIGN, s.variant), x: s.x, y: s.y, scale: s.scale, ox: 0.5, oy: 0.5, width: segment.size, height: segment.size }),
    ),
    { key: MORRIS_TEX.head(MORRIS_DESIGN, 'sorry'), x: rig.head.x, y: rig.head.y, scale: 1, ox: head.cx / head.width, oy: head.cy / head.height, width: head.width, height: head.height },
  ];
}

/**
 * Michelangelo (T-056) con la propuesta del juego (`STATUE_DESIGN`): la estatua dormida o, despierta, con las grietas y los ojos
 * encendidos, como en el tablero. No tiene nivel ni aura.
 */
function statuePieces(awake: boolean): Piece[] {
  const { width, height, footX, footY } = STATUE_SIZE.figure;
  const at = { x: 0, y: 0, scale: 1, ox: footX / width, oy: footY / height, width, height };
  const pieces: Piece[] = [{ key: STATUE_TEX.figure(STATUE_DESIGN, awake ? 'awake' : 'sleep'), ...at }];
  if (awake) pieces.push({ key: STATUE_TEX.cracks(STATUE_DESIGN), ...at });
  return pieces;
}

/**
 * Melissa (T-065) con la propuesta del juego (`MELISSA_DESIGN`): sus alas, la abeja y, tras su escudo, el escudo delante; sin
 * el, decidida, como en la pelea a saltos. No tiene nivel ni aura.
 */
function melissaPieces(awake: boolean): Piece[] {
  const { figure, wing, shield } = MELISSA_SIZE;
  const wings = MELISSA_RIG.wings.map(
    (root, i): Piece => ({ key: MELISSA_TEX.wing, x: root.x, y: root.y, scale: 1, ox: wing.rootX / wing.width, oy: wing.rootY / wing.height, width: wing.width, height: wing.height, angle: i === 0 ? -14 : 6, alpha: i === 0 ? 0.75 : 1 }),
  );
  const pieces: Piece[] = [
    ...wings,
    { key: MELISSA_TEX.figure(MELISSA_DESIGN, awake ? 'rush' : 'calm'), x: 0, y: 0, scale: 1, ox: figure.footX / figure.width, oy: figure.footY / figure.height, width: figure.width, height: figure.height },
  ];
  if (!awake) {
    const at = MELISSA_RIG.shield;
    pieces.push({ key: MELISSA_TEX.shield(MELISSA_DESIGN), x: at.x, y: at.y, scale: 1, ox: shield.footX / shield.width, oy: shield.footY / shield.height, width: shield.width, height: shield.height });
  }
  return pieces;
}

/** Aura de los tramos de nivel (T-030, Z-03) y rayas de velocidad: un velo quieto detras del cuerpo, como en el tablero. */
function enemyBackdrop(subject: Extract<PortraitSubject, { kind: 'enemy' }>, streak: { x: number; y: number; scale: number }): Piece[] {
  const pieces: Piece[] = [];
  const tier = auraTier(subject.enemy, subject.level);
  if (tier > 0) {
    const size = veilSize(tier);
    // La textura se estira a lo ancho y a lo alto por separado; aqui se aplica una sola escala: el alto se ajusta.
    const { width } = AURA_LOOK.veil;
    pieces.push({
      key: TEX.auraVeils[tier],
      x: 3,
      y: 3,
      scale: (size.width * WORM_LOOK.unitsPerCell) / width,
      ox: 0.5,
      oy: 1,
      width,
      height: (width * size.height) / size.width,
      loose: true,
      alpha: veilStrength(tier) * 0.9,
    });
  }
  if (subject.hasted) pieces.push({ key: TEX.hasteStreak, x: streak.x, y: streak.y, scale: streak.scale, ox: 0, oy: 0.5, ...HASTE_STREAK_SIZE, loose: true });
  return pieces;
}

/**
 * Un bicho del brote 3 (T-038) en reposo, con su montaje (`LURKER_RIGS`, `SKIPPER_RIGS`) y las texturas de las propuestas del
 * juego: las patas del otro lado (algo apagadas), la pata de saltar del Skipper, el cuerpo (y las placas del acorazado), las
 * patas de este lado, la cabeza (y el casco) y la medallita. Se ve con sus colores, aunque este oculto: la ficha lo dice.
 */
function bugPieces(subject: Extract<PortraitSubject, { kind: 'enemy' }>, kind: BugKind): Piece[] {
  const { body, head, leg, thigh, shin } = BUG_SIZE;
  const skipper = kind === 'skipper';
  const rig = skipper ? SKIPPER_RIGS[GAME_BUGS.skipper] : LURKER_RIGS[GAME_BUGS.lurker];
  const variant = skipper ? 'base' : LURKER_VARIANT[kind];
  const bodyKey = skipper ? BUG_TEX.skipperBody(GAME_BUGS.skipper) : BUG_TEX.lurkerBody(GAME_BUGS.lurker, variant);
  const legKey = skipper ? BUG_TEX.skipperLeg(GAME_BUGS.skipper) : BUG_TEX.lurkerLeg(GAME_BUGS.lurker, variant);
  const headKey = skipper ? BUG_TEX.skipperHead(GAME_BUGS.skipper, 'idle') : BUG_TEX.lurkerHead(GAME_BUGS.lurker, variant, 'idle');
  const pieces = enemyBackdrop(subject, BUG_LOOK.streak);
  const backdrop = pieces.length;
  const legPiece = (mount: LegMount): Piece => ({
    key: legKey,
    x: mount.x,
    y: mount.y,
    scale: 1,
    ox: leg.hipX / leg.width,
    oy: leg.hipY / leg.height,
    width: leg.width,
    height: leg.height,
    alpha: mount.far ? 0.8 : 1,
  });
  const jumpLeg = (far: boolean): Piece[] => {
    if (!skipper) return [];
    const r = rig as SkipperRig;
    const shift = far ? 8 : 0;
    const hip = { x: r.hip.x + shift, y: r.hip.y - (far ? 5 : 0) };
    const angles = hopLegAngles(hip, { x: r.foot.x + shift, y: r.foot.y });
    const alpha = far ? 0.8 : 1;
    const deg = (rad: number) => (rad * 180) / Math.PI;
    return [
      { key: BUG_TEX.skipperShin(GAME_BUGS.skipper), x: angles.knee.x, y: angles.knee.y, scale: 1, ox: shin.pivotX / shin.width, oy: shin.pivotY / shin.height, width: shin.width, height: shin.height, angle: deg(angles.shin), alpha },
      { key: BUG_TEX.skipperThigh(GAME_BUGS.skipper), x: hip.x, y: hip.y, scale: 1, ox: thigh.pivotX / thigh.width, oy: thigh.pivotY / thigh.height, width: thigh.width, height: thigh.height, angle: deg(angles.thigh), alpha },
    ];
  };
  pieces.push(...rig.legs.filter((m) => m.far).map(legPiece), ...jumpLeg(true));
  const bodyPiece = { x: rig.body.x, y: rig.body.y, scale: 1, ox: body.cx / body.width, oy: body.cy / body.height, width: body.width, height: body.height };
  pieces.push({ key: bodyKey, ...bodyPiece });
  if (variant === 'armored') for (const part of [1, 0] as const) pieces.push({ key: BUG_TEX.lurkerPlate(GAME_BUGS.lurker, part), ...bodyPiece });
  pieces.push(...rig.legs.filter((m) => !m.far).map(legPiece), ...jumpLeg(false));
  const headPiece = { x: rig.head.x, y: rig.head.y, scale: 1, ox: head.cx / head.width, oy: head.cy / head.height, width: head.width, height: head.height };
  pieces.push({ key: headKey, ...headPiece });
  if (variant === 'armored') pieces.push({ key: BUG_TEX.lurkerHelmet(GAME_BUGS.lurker), ...headPiece });
  markOwn(pieces, backdrop);
  if (subject.level > 1) {
    pieces.push({
      key: medalTexture(subject.level),
      x: rig.head.x + rig.medal.x,
      y: rig.head.y + rig.medal.y,
      scale: BUG_LOOK.medalScale,
      ox: 0.5,
      oy: 0.5,
      width: MEDAL.size,
      height: MEDAL.size,
    });
  }
  return pieces;
}

/**
 * El gusano en reposo, con su postura (la de `WORM_LOOK` o, Elk Cloner, la suya de pie, T-026) y las texturas de su tipo
 * (`KIND_LOOK`, las del tablero): rayas de velocidad, anillos (y placas), adornos pegados a los anillos (la gorguera y los
 * pies de Elk Cloner), el disquete de la espalda de los copiones (T-025), cabeza (y casco, o el gorro del juglar o la
 * cornamenta) y medallita.
 */
function wormPieces(subject: Extract<PortraitSubject, { kind: 'enemy' }>, kind: WormKind): Piece[] {
  const art = KIND_LOOK[kind];
  const pose = poseOf(kind);
  const { head, segment } = WORM_SIZE;
  const pieces = enemyBackdrop(subject, WORM_LOOK.streak);
  const backdrop = pieces.length;
  const trim = (behind: boolean) =>
    (art.trims ?? [])
      .filter((t) => t.behind === behind)
      .forEach((t) => {
        const s = pose.segments[t.segment];
        pieces.push({ key: t.key, x: s.x + t.x, y: s.y + t.y, scale: t.scale, ox: t.origin.x / t.size.width, oy: t.origin.y / t.size.height, ...t.size });
      });
  trim(true);
  for (const s of pose.segments) {
    pieces.push({ key: art.segment, x: s.x, y: s.y, scale: s.scale, ox: 0.5, oy: 0.5, width: segment.size, height: segment.size });
    if (art.armor) pieces.push({ key: art.armor.plate, x: s.x, y: s.y, scale: s.scale, ox: 0.5, oy: 0.5, width: segment.size, height: segment.size });
  }
  trim(false);
  if (art.pack && !subject.clone) {
    const [, middle, front] = pose.segments;
    const { pack } = WORM_LOOK;
    pieces.push({
      key: art.pack,
      x: (middle.x + front.x) / 2 + pack.x,
      y: Math.min(middle.y, front.y) + pack.y,
      scale: pack.scale,
      ox: 0.5,
      oy: 0.5,
      width: FLOPPY_SIZE.width,
      height: FLOPPY_SIZE.height,
      angle: pack.angle,
    });
  }
  const headKey = subject.enraged && art.angryHead ? art.angryHead.idle : art.head.idle;
  const headPiece = { x: pose.head.x, y: pose.head.y, scale: 1, ox: head.cx / head.width, oy: head.cy / head.height, width: head.width, height: head.height };
  pieces.push({ key: headKey, ...headPiece });
  if (art.armor) pieces.push({ key: art.armor.helmet, ...headPiece });
  if (art.hat) {
    const { width, height, cx, cy } = HAT_SIZE;
    pieces.push({ key: art.hat, x: headPiece.x, y: headPiece.y, scale: 1, ox: cx / width, oy: cy / height, width, height });
  }
  markOwn(pieces, backdrop);
  if (!isBoss(subject.enemy) && subject.level > 1) {
    const { medal } = WORM_LOOK;
    pieces.push({
      key: medalTexture(subject.level),
      x: pose.head.x + medal.x,
      y: pose.head.y + medal.y,
      scale: medal.scale,
      ox: 0.5,
      oy: 0.5,
      width: MEDAL.size,
      height: MEDAL.size,
    });
  }
  return pieces;
}

/** Caja que ocupan las piezas que cuentan para el encuadre, en sus unidades. */
function bounds(pieces: readonly Piece[]): { left: number; right: number; top: number; bottom: number } {
  let left = Infinity;
  let right = -Infinity;
  let top = Infinity;
  let bottom = -Infinity;
  for (const p of pieces) {
    if (p.loose) continue;
    const w = p.width * p.scale;
    const h = p.height * p.scale;
    left = Math.min(left, p.x - p.ox * w);
    right = Math.max(right, p.x + (1 - p.ox) * w);
    top = Math.min(top, p.y - p.oy * h);
    bottom = Math.max(bottom, p.y + (1 - p.oy) * h);
  }
  return { left, right, top, bottom };
}

/** Escala y centra las piezas en la foto: lo mas grande que quepa, con los pies sobre la loma. */
function placeInFrame(pieces: Piece[]): void {
  const box = bounds(pieces);
  const fit = Math.min(FRAME.maxWidth / (box.right - box.left), FRAME.maxHeight / Math.max(1, -box.top));
  const shiftX = PORTRAIT_SIZE / 2 - ((box.left + box.right) / 2) * fit;
  for (const p of pieces) {
    p.x = shiftX + p.x * fit;
    p.y = FRAME.groundY + p.y * fit;
    p.scale *= fit;
  }
}

/** Sombra en el suelo bajo lo fotografiado. */
function paintGroundShadow(ctx: CanvasRenderingContext2D, pieces: readonly Piece[]): void {
  const box = bounds(pieces);
  const width = (box.right - box.left) * 0.42;
  ctx.fillStyle = 'rgba(20, 40, 18, 0.28)';
  ctx.beginPath();
  ctx.ellipse((box.left + box.right) / 2, FRAME.groundY, width, width * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawPiece(ctx: CanvasRenderingContext2D, scene: Phaser.Scene, piece: Piece): void {
  if (!scene.textures.exists(piece.key)) return;
  const image = scene.textures.get(piece.key).getSourceImage() as CanvasImageSource;
  const w = piece.width * piece.scale;
  const h = piece.height * piece.scale;
  ctx.globalAlpha = piece.alpha ?? 1;
  ctx.save();
  ctx.translate(piece.x, piece.y);
  if (piece.angle) ctx.rotate((piece.angle * Math.PI) / 180);
  if (piece.flipX) ctx.scale(-1, 1);
  ctx.drawImage(image, -piece.ox * w, -piece.oy * h, w, h);
  ctx.restore();
}
