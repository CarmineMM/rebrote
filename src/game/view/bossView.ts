/**
 * Lo comun de los jefes (T-026): la vista de cada enemigo y la de su jefe si lo es (`createEnemyView`), el jefe que se
 * prepara de cada brote (`createBossOmen`, `BossOmen`) y lo que grita cada uno al mandar a su escolta (`bossShouts`).
 */
import type * as Phaser from 'phaser';
import type { BoardPoint } from '../core/board';
import type { BossKind, Enemy } from '../core/combat';
import type { BossShout } from '../core/rounds';
import { CreeperOmen, CreeperView } from './creeperView';
import { BlasterView, postOf } from './blasterView';
import type { Effects } from './effects';
import { ElkClonerOmen, ElkClonerView } from './elkClonerView';
import { BugView, isBugKind } from './bugView';
import { BrainOmen, BrainView } from './brainView';
import { MorrisOmen, MorrisView } from './morrisView';
import { MelissaView } from './melissaView';
import { MichelangeloView } from './michelangeloView';
import { WormView, type EnemyView } from './wormView';
import { BrickView } from './brickView';
import { CityTroopView } from './cityTroops/cityTroopView';
import { CITY_KIND_DESIGN, isCityKind } from './cityTroops/kinds';
import { FLYER_KIND_DESIGN, isFlyerKind } from './flyers/catalog';
import { FlyerView } from './flyers/flyerView';
import { isDiverKind } from './slammer/catalog';
import { SlammerView } from './slammer/slammerView';
import { ChernobylOmen } from './chernobylOmen';
import { ChernobylView } from './chernobylView';
import { CodeRedOmen } from './codeRedOmen';
import { CodeRedView } from './codeRedView';
import { NimdaView } from './nimdaView';
import { SasserOmen } from './sasserOmen';
import { SasserView } from './sasserView';
import type { TroopTint } from './troopTint';
import { text } from '../../i18n';

/**
 * Lo que la escena le pide al jefe que se prepara a la derecha (T-008, T-026, T-039 y T-042): `CreeperOmen`, `ElkClonerOmen`,
 * `BrainOmen`, `MorrisOmen`, `ChernobylOmen` (T-080), `CodeRedOmen` (T-089) o `SasserOmen` (T-101). Se ve en las rondas que lo dicen (`bossPreparing`) y en la del combate hasta que sale.
 */
export interface BossOmen {
  /** Lo que lleva preparado (0 a 1): la barra de Creeper, el poema de Elk Cloner, los sectores que marca Brain, las maquinas que cuenta Morris. */
  setProgress(progress: number): void;
  /** Acelera a un enemigo que sale por el agujero de `lane`. */
  zap(lane: number): void;
  /** Grita al mandar a su escolta. */
  command(text: string): void;
  /**
   * Empieza el combate: salta al agujero de su carril. Tarda `durationMs` (sin el, `OMEN_LEAP_MS`): menos a mas velocidad
   * del juego (T-048), para que caiga donde ya va el jefe.
   */
  leapTo(foot: BoardPoint, durationMs?: number): void;
  /** Deja de verse sin combate. */
  vanish(): void;
  /**
   * ¿Cae este punto de pantalla en su caja, con lo que tiene al lado (el pergamino, el mapa de sectores, la tablilla)? Para el
   * doble clic de su ficha. Tras saltar al cesped o irse, ya no.
   */
  contains(x: number, y: number): boolean;
}

/**
 * El jefe que se prepara de cada brote. Nimda (T-094) se asoma por sus puertas (`DoorStage`); Michelangelo (T-056) y Melissa (T-065) ya estan en el
 * tablero (`isBossPreparing` nunca lo pide); si se pidiera, saldria el de Creeper.
 */
export function createBossOmen(boss: BossKind, scene: Phaser.Scene, fx: Effects, progress: number, appear: boolean): BossOmen {
  if (boss === 'brain') return new BrainOmen(scene, fx, progress, appear);
  if (boss === 'morris') return new MorrisOmen(scene, fx, progress, appear);
  if (boss === 'chernobyl') return new ChernobylOmen(scene, fx, progress, appear);
  if (boss === 'codeRed') return new CodeRedOmen(scene, fx, progress, appear);
  if (boss === 'sasser') return new SasserOmen(scene, fx, progress, appear);
  return boss === 'elkCloner' ? new ElkClonerOmen(scene, fx, progress, appear) : new CreeperOmen(scene, fx, progress, appear);
}

/**
 * La vista de un enemigo: la del jefe si lo es (Creeper o Elk Cloner, que envuelven un `WormView`; Brain, T-039, y Morris,
 * T-042, la suya), la de un bicho del brote 3 (T-038, `BugView`) o la de un gusano.
 */
export function createEnemyView(scene: Phaser.Scene, fx: Effects, enemy: Enemy, emerge: boolean, emergeDelayMs = 0, tint: TroopTint | null = null): EnemyView {
  if (enemy.kind === 'creeper') return new CreeperView(scene, fx, enemy, emerge, emergeDelayMs);
  if (enemy.kind === 'elkCloner') return new ElkClonerView(scene, fx, enemy, emerge, emergeDelayMs);
  if (enemy.kind === 'brain') return new BrainView(scene, fx, enemy, emerge, emergeDelayMs);
  if (enemy.kind === 'morris') return new MorrisView(scene, fx, enemy, emerge, emergeDelayMs);
  // Michelangelo (T-056): la estatua; aparece y salta con los eventos de la ronda (`appear`, `leap`).
  if (enemy.kind === 'michelangelo') return new MichelangeloView(scene, fx, enemy, emerge, emergeDelayMs);
  // Melissa (T-065): tras su escudo; aparece y vuela con los eventos de la ronda, y pelea a saltos con los del combate.
  if (enemy.kind === 'melissa') return new MelissaView(scene, fx, enemy, emerge, emergeDelayMs);
  // El Brick (T-079): detras de su escudo. Desde T-087 vuelve en el brote 8, con su tinte.
  if (enemy.kind === 'brick') return new BrickView(scene, fx, enemy, emerge, emergeDelayMs, undefined, tint);
  // Las de la ciudad: Capper, Lid y Sprayer (T-098) y Spotter (T-108). Aun sin tinte de brote.
  if (isCityKind(enemy.kind)) return new CityTroopView(scene, fx, enemy, emerge, emergeDelayMs, CITY_KIND_DESIGN[enemy.kind]);
  // Dropper (T-117): vuela por encima de todo. Lo que suelta lo pinta `FlyerStage`.
  if (isFlyerKind(enemy.kind)) return new FlyerView(scene, fx, enemy, emerge, emergeDelayMs, FLYER_KIND_DESIGN[enemy.kind]);
  // Chernobyl (T-080): el Fundidor, detras de su guardia.
  if (enemy.kind === 'chernobyl') return new ChernobylView(scene, fx, enemy, emerge, emergeDelayMs);
  // Code Red (T-089): la Marea Roja; la marea se la dice `TideStage`.
  if (enemy.kind === 'codeRed') return new CodeRedView(scene, fx, enemy, emerge, emergeDelayMs);
  // Nimda (T-094): asomado a sus puertas y, sin ellas, a pie. Las puertas las pinta `DoorStage`.
  if (enemy.kind === 'nimda') return new NimdaView(scene, fx, enemy, emerge, emergeDelayMs);
  // Sasser (T-101): el Reinicio; su cuenta se la dice `RebootStage`.
  if (enemy.kind === 'sasser') return new SasserView(scene, fx, enemy, emerge, emergeDelayMs);
  // Blaster (T-110): asomado a la azotea de su carril. Las azoteas las pinta `RoofStage`.
  if (enemy.kind === 'blaster') return new BlasterView(scene, fx, postOf(enemy));
  // Slammer y sus copias (T-123): en el aire o en el suelo, segun su turno. Las sombras de sus picados las pinta `DiveStage`.
  if (isDiverKind(enemy.kind)) return new SlammerView(scene, fx, enemy, emerge);
  // `tint`: otro tinte que el de la variante de la tropa (T-041), solo para la galeria `/proposals/variantes.html`.
  if (isBugKind(enemy.kind)) return new BugView(scene, fx, enemy, emerge, emergeDelayMs, undefined, tint);
  return new WormView(scene, fx, enemy, emerge, emergeDelayMs, undefined, tint);
}

/**
 * Lo que grita cada jefe al mandar a su escolta o, Melissa (T-065), al tocar la corneta del envio masivo (`shouts` de cada jefe en
 * `src/i18n/`). Cada uno tiene solo los suyos.
 */
export function bossShouts(boss: BossKind): Partial<Record<BossShout, string>> {
  if (boss === 'morris') return text().morris.shouts;
  if (boss === 'melissa') return text().melissa.shouts;
  if (boss === 'michelangelo') return text().michelangelo.shouts;
  if (boss === 'chernobyl') return text().chernobyl.shouts;
  if (boss === 'codeRed') return text().codeRed.shouts;
  if (boss === 'nimda') return text().nimda.shouts;
  if (boss === 'sasser') return text().sasser.shouts;
  if (boss === 'blaster') return text().blaster.shouts;
  if (boss === 'slammer') return text().slammer.shouts;
  return boss === 'brain' ? text().brain.shouts : boss === 'elkCloner' ? text().elkCloner.shouts : text().creeper.shouts;
}
