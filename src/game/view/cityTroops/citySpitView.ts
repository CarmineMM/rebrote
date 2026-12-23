/**
 * El disparo de una tropa de la ciudad en el tablero (T-098, el del Sprayer): `CitySpitView` lleva el estado (`Spit`) al
 * proyectil de su propuesta (`CityShotView`). Uno que se repinta al continuar la partida no sabe de donde salio y vuela recto,
 * como el escupitajo.
 */
import type * as Phaser from 'phaser';
import { ENEMIES } from '../../config/balance';
import type { Spit } from '../../core/combat';
import type { Effects } from '../effects';
import { perspective } from '../layout';
import type { SpitSprite } from '../spitView';
import { CITY_SHOT_FLIGHT, CityShotView } from './cityShotView';
import type { CityShot } from './design';

export class CitySpitView implements SpitSprite {
  private readonly view: CityShotView;
  private lastSync: number;

  /** `muzzle`: la boca de quien dispara, en pantalla; null si se repinta. */
  constructor(
    private readonly scene: Phaser.Scene,
    fx: Effects,
    spit: Spit,
    shot: CityShot,
    muzzle: { x: number; y: number } | null,
  ) {
    const foot = { x: spit.x, y: spit.lane + CITY_SHOT_FLIGHT.footY };
    const ground = perspective.toScreen(foot);
    const inFlight = { x: ground.x, y: ground.y - CITY_SHOT_FLIGHT.height * perspective.cellWidthAt(foot) };
    this.view = new CityShotView(scene, fx, shot, spit.lane, muzzle ?? inFlight, spit.x, muzzle ? spit.x - ENEMIES.sprayer.range : spit.x);
    this.lastSync = scene.time.now;
    this.sync(spit);
  }

  sync(spit: Spit): void {
    const now = this.scene.time.now;
    this.view.sync(spit.x, now - this.lastSync);
    this.lastSync = now;
  }

  impact(): void {
    this.view.impact();
  }

  vanish(): void {
    this.view.vanish();
  }
}
