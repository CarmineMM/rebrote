/**
 * Los jefes que ponen algo suyo en el tablero (T-089): `BossStages` los junta para que la escena les pase el estado y los eventos.
 * Son la escoria de Chernobyl (`SmelterStage`), la marea de Code Red (`TideStage`) y las puertas de Nimda, con su pelea (`DoorStage`,
 * T-093 y T-094), la cuenta de Sasser, con su pelea (`RebootStage`, T-100 y T-101), y las azoteas de Blaster, con lo que duerme
 * (`RoofStage`, T-110), y los picados de Slammer y sus copias (`DiveStage`, T-123). Lleva tambien la linea de luz de los Spotter (`SnipeStage`, T-108) y lo que sueltan las Dropper (`FlyerStage`, T-117). Los que duermen en el tablero (Michelangelo y Melissa) van aparte, en `sleepers.ts`.
 */
import type * as Phaser from 'phaser';
import type { Cell } from '../../core/board';
import type { CombatEvent, Enemy } from '../../core/combat';
import type { MatchState } from '../../core/match';
import type { RoundEvent } from '../../core/rounds';
import type { BossOmen } from '../../view/bossView';
import type { Effects } from '../../view/effects';
import type { EnemyView } from '../../view/enemyView';
import { DiveStage } from './diveStage';
import { DoorStage } from './doorStage';
import { FlyerStage } from './flyerStage';
import type { Touched } from './info';
import type { Sleepy } from './napStage';
import { RebootStage } from './rebootStage';
import { RoofStage } from './roofStage';
import { SmelterStage } from './smelterStage';
import { SnipeStage } from './snipeStage';
import { TideStage } from './tideStage';

export class BossStages {
  private constructor(
    private readonly smelter: SmelterStage,
    private readonly tide: TideStage,
    private readonly doors: DoorStage,
    private readonly reboot: RebootStage,
    private readonly snipe: SnipeStage,
    private readonly roofs: RoofStage,
    private readonly flyers: FlyerStage,
    private readonly dives: DiveStage,
  ) {}

  /** Siempre: lo suyo solo sale con cada jefe, pero no cuesta nada si no esta. Al cargar en mitad de la pelea, sale ya puesto. */
  static create(
    scene: Phaser.Scene,
    fx: Effects,
    views: () => Map<number, EnemyView>,
    match: MatchState,
    spawn: (enemy: Enemy, emerge?: boolean) => void,
    /** El jefe que se asoma a la derecha: Sasser enciende ahi sus luces antes de su pelea. */
    omen: () => BossOmen | null,
    /** Lo sembrado en una casilla se encoge por el golpe: el disparo de un Spotter, la carga de una Dropper o una copia de Slammer. */
    hurt: (cell: Cell) => void,
    /** La vista de lo que dispara en una casilla: Blaster lo duerme. */
    sown: (cell: Cell) => Sleepy | undefined,
    /** Lo que hay en una casilla se rompe: el muro que para a Blaster. */
    broken: (cell: Cell) => void,
  ): BossStages {
    return new BossStages(
      SmelterStage.create(scene, fx, views, match, spawn),
      new TideStage(scene, fx, views, match),
      new DoorStage(scene, fx, views, match),
      new RebootStage(scene, fx, views, match, spawn, omen),
      new SnipeStage(scene, fx, views, match, hurt),
      new RoofStage(scene, fx, views, match, sown, broken),
      new FlyerStage(scene, fx, views, match, hurt),
      new DiveStage(scene, fx, views, match, spawn, hurt),
    );
  }

  sync(match: MatchState): void {
    this.smelter.sync(match);
    this.tide.sync(match);
    this.doors.sync(match);
    this.reboot.sync(match);
    this.snipe.sync(match);
    this.roofs.sync(match);
    this.flyers.sync(match);
    this.dives.sync(match);
  }

  /** Anima un evento del combate si es de uno de ellos. */
  combatEvent(event: CombatEvent): boolean {
    return this.smelter.combatEvent(event) || this.snipe.combatEvent(event) || this.flyers.combatEvent(event) || this.dives.combatEvent(event);
  }

  /** Anima un evento de la ronda si es de uno de ellos. */
  roundEvent(event: RoundEvent): boolean {
    return this.tide.roundEvent(event) || this.doors.roundEvent(event) || this.reboot.roundEvent(event) || this.roofs.roundEvent(event);
  }

  /** Lo suyo que tiene ficha bajo un punto de la pantalla: las puertas, Nimda cuando se asoma en la ronda 7, las siluetas y Blaster en sus azoteas. */
  touched(x: number, y: number): Touched[] {
    return [...this.doors.touched(x, y), ...this.reboot.touched(x, y), ...this.roofs.touched(x, y)];
  }
}
