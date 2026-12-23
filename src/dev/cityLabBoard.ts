/**
 * Las tropas de la ciudad en el tablero (T-091), en la galeria `/proposals/bichos.html`: solo con `npm run dev`. Una oleada
 * con la propuesta elegida de cada tropa avanza por la ciudad hacia disparadoras de verdad, con las reglas de verdad
 * (`stepCombat`): la comun se mueve como el gusano, la acorazada como el gusano acorazado y la que dispara como el escupidor.
 * Con ellas va un Brick, para comparar. La opcion "30 comunes" pinta la masa y ensena los fotogramas por segundo.
 *
 * La que dispara de lejos aun no tiene reglas (llegan con Blaster, el brote 11): aqui se queda en el fondo de su carril, avisa
 * sobre la planta de delante y le dispara sin quitarle vida. No la ve el jugador.
 */
import * as Phaser from 'phaser';
import { BOARD, ENEMIES } from '../game/config/balance';
import { spawnEnemy, stepCombat, type CombatEvent, type Enemy, type EnemyKind } from '../game/core/combat';
import { coveredIds } from '../game/core/cover';
import { createMatch, type MatchState, type Sown } from '../game/core/match';
import { createShooter, type ElementType } from '../game/core/plants';
import type { Ambience } from '../game/view/ambience';
import { BrickView } from '../game/view/brickView';
import { BulletView } from '../game/view/bulletView';
import { cityDesign } from '../game/view/cityTroops/catalog';
import { CityAimView, CityShotView } from '../game/view/cityTroops/cityShotView';
import { CityTroopView } from '../game/view/cityTroops/cityTroopView';
import type { CityRole } from '../game/view/cityTroops/design';
import type { Effects } from '../game/view/effects';
import type { EnemyView } from '../game/view/enemyView';
import { perspective } from '../game/view/layout';
import { PlantView } from '../game/view/plantView';
import { QUALITY_PROFILES, type QualityLevel, type QualityProfile } from '../game/view/quality';
import { CITY_LAB_DEFAULTS, CITY_LAB_SCENES, STAND_IN, addCityLight, cityLabel, plantCentre, prepareCity, type CityLabData, type CityLabOptions } from './cityLabKit';

type Foe = CityRole | 'brick';

/** Una tropa de la oleada: sale en `x` a los `at` milisegundos. */
interface Entry {
  readonly foe: Foe;
  readonly lane: number;
  readonly x: number;
  readonly level: number;
  readonly at?: number;
}

/** Los elementos de las disparadoras por carril: las de fuego y hielo dejan ver sus llamas y su escarcha sobre los bichos. */
const PLANTS: ReadonlyArray<readonly [ElementType | null, ElementType | null]> = [
  [null, 'fire'],
  [null, null],
  [null, 'ice'],
  [null, null],
  [null, 'fire'],
];

/** La oleada: las cuatro tropas a la vista desde el principio y refuerzos por la derecha. El nivel 5 estrena medallita y aura. */
const WAVE: readonly Entry[] = [
  { foe: 'common', lane: 0, x: 5.6, level: 1 },
  { foe: 'common', lane: 0, x: 6.5, level: 5 },
  { foe: 'sprayer', lane: 0, x: 7.9, level: 3 },
  { foe: 'armored', lane: 1, x: 5.9, level: 2 },
  { foe: 'common', lane: 1, x: 7.2, level: 1 },
  { foe: 'spotter', lane: 1, x: 8.45, level: 1 },
  { foe: 'sprayer', lane: 2, x: 5.7, level: 1 },
  { foe: 'common', lane: 2, x: 7.1, level: 3 },
  { foe: 'armored', lane: 2, x: 8.3, level: 5 },
  { foe: 'common', lane: 3, x: 5.3, level: 1 },
  { foe: 'common', lane: 3, x: 6.2, level: 1 },
  { foe: 'common', lane: 3, x: 7.1, level: 5 },
  { foe: 'spotter', lane: 3, x: 8.45, level: 5 },
  { foe: 'brick', lane: 4, x: 5.8, level: 4 },
  { foe: 'common', lane: 4, x: 7.0, level: 1 },
  { foe: 'armored', lane: 4, x: 8.2, level: 1 },
  { foe: 'common', lane: 0, x: 9.5, level: 1, at: 7000 },
  { foe: 'armored', lane: 0, x: 9.5, level: 4, at: 10_500 },
  { foe: 'sprayer', lane: 3, x: 9.5, level: 5, at: 9000 },
  { foe: 'common', lane: 2, x: 9.5, level: 2, at: 11_000 },
  { foe: 'sprayer', lane: 4, x: 9.5, level: 2, at: 12_000 },
  { foe: 'common', lane: 1, x: 9.5, level: 5, at: 14_000 },
];

/** Las 30 comunes: seis por carril, con los niveles mezclados para que haya auras. */
const CROWD: readonly Entry[] = Array.from({ length: 30 }, (_, i) => {
  const lane = i % BOARD.lanes;
  const rank = Math.floor(i / BOARD.lanes);
  return { foe: 'common' as const, lane, x: 3.6 + rank * 1.05 + (lane % 2) * 0.35, level: rank % 3 === 2 ? 5 : 1 };
});

const STAGE = {
  shooterCols: [0, 1],
  /** Vida de sobra: aqui se mira a los bichos, no se pierde. */
  plantHp: 6000,
  loopMs: 34_000,
  spotter: { everyMs: 4600, firstMs: 1600, aimMs: 1700, shotSpeed: 9 },
} as const;

/** Una que dispara de lejos: su sitio fijo y su reloj. */
interface Spotter {
  readonly x: number;
  readonly view: CityTroopView;
  readonly aim: CityAimView;
  clockMs: number;
}

interface Flight {
  view: CityShotView;
  x: number;
  toX: number;
  lane: number;
  col: number;
}

export class CityBoardScene extends Phaser.Scene {
  private level: QualityLevel = 'high';
  private quality: QualityProfile = QUALITY_PROFILES.high;
  private options: CityLabOptions = CITY_LAB_DEFAULTS;
  private ambience?: Ambience;
  private fx?: Effects;
  private state: MatchState = createMatch();
  private views = new Map<number, EnemyView>();
  private bullets = new Map<number, BulletView>();
  private plants = new Map<string, PlantView>();
  private spits = new Map<number, CityShotView>();
  private spotters = new Map<number, Spotter>();
  private flights: Flight[] = [];
  private waiting: Entry[] = [];
  private clock = 0;
  private fps?: Phaser.GameObjects.Text;

  constructor() {
    super(CITY_LAB_SCENES.cityBoard);
  }

  init(data: Partial<CityLabData>): void {
    this.level = data.quality ?? 'high';
    this.quality = QUALITY_PROFILES[this.level];
    this.options = data.city ?? CITY_LAB_DEFAULTS;
    this.views = new Map();
    this.bullets = new Map();
    this.plants = new Map();
    this.spits = new Map();
    this.spotters = new Map();
    this.flights = [];
    this.waiting = (this.options.crowd ? CROWD : WAVE).filter((entry) => entry.at !== undefined);
    this.clock = 0;
    this.fps = undefined;
  }

  create(): void {
    const { ambience, fx } = prepareCity(this, this.quality, undefined, this.options.light);
    this.ambience = ambience;
    this.fx = fx;
    const { crowd, light } = this.options;
    addCityLight(this, this.quality, light);
    const plants: Array<Array<Sown | null>> = Array.from({ length: BOARD.lanes }, () => Array.from({ length: BOARD.columns }, () => null));
    PLANTS.forEach((elements, lane) =>
      STAGE.shooterCols.forEach((col) => {
        const shooter = { ...createShooter(crowd ? 1 : 3), element: elements[col] };
        plants[lane][col] = { kind: 'shooter', shooter, hp: STAGE.plantHp, reloadMs: 300 * col + 150 * lane, spent: 0 };
        this.plants.set(`${lane}:${col}`, new PlantView(this, fx, { lane, col }, shooter, 1, false));
      }),
    );
    this.state = { ...createMatch(), plants };
    (crowd ? CROWD : WAVE).filter((entry) => entry.at === undefined).forEach((entry, i) => this.enter(entry, i * 40));
    if (crowd) {
      const at = perspective.toScreen({ x: BOARD.columns / 2, y: 0 });
      this.fps = cityLabel(this, this.quality, at.x, at.y - 50, '', { size: 26, origin: [0.5, 1] });
    }
  }

  private enter(entry: Entry, delayMs: number): void {
    const { foe, lane, x, level } = entry;
    const kind: EnemyKind = foe === 'brick' ? 'brick' : STAND_IN[foe];
    this.state = spawnEnemy(this.state, kind, lane, x, undefined, 1, level);
    const enemy = this.state.enemies[this.state.enemies.length - 1];
    const fx = this.fx as Effects;
    if (foe === 'brick') {
      this.views.set(enemy.id, new BrickView(this, fx, enemy, true, delayMs));
      return;
    }
    const design = cityDesign(this.options.picks[foe]);
    const view = new CityTroopView(this, fx, enemy, true, delayMs, design);
    this.views.set(enemy.id, view);
    if (design.aim) this.spotters.set(enemy.id, { x, view, aim: new CityAimView(this, fx, design.aim), clockMs: STAGE.spotter.firstMs + lane * 500 });
  }

  update(_time: number, delta: number): void {
    this.ambience?.update(delta);
    this.clock += delta;
    if (this.clock > STAGE.loopMs) {
      this.scene.restart({ quality: this.level, city: this.options });
      return;
    }
    const due = this.waiting.filter((entry) => (entry.at as number) <= this.clock);
    this.waiting = this.waiting.filter((entry) => !due.includes(entry));
    due.forEach((entry) => this.enter(entry, 0));

    const stepMs = Math.min(delta, 100);
    const step = stepCombat(this.state, stepMs);
    this.state = { ...step.state, enemies: step.state.enemies.map((e) => this.pin(e)) };
    step.events.forEach((event) => this.show(event));

    const covered = coveredIds(this.state.enemies);
    for (const enemy of this.state.enemies) {
      const spotter = this.spotters.get(enemy.id);
      if (spotter) this.lookOut(spotter, enemy, stepMs);
      const view = this.views.get(enemy.id);
      // Quien no anda no da pasos: la que dispara de lejos esta parada en su sitio.
      view?.sync(enemy);
      view?.cover?.(covered.has(enemy.id));
    }
    for (const bullet of this.state.bullets) this.bullets.get(bullet.id)?.sync(bullet);
    for (const spit of this.state.spits) this.spits.get(spit.id)?.sync(spit.x, stepMs);
    this.fly(stepMs);
    if (this.fps && this.game.loop.frame % 20 === 0) this.fps.setText(`${this.state.enemies.length} comunes · ${Math.round(this.game.loop.actualFps)} fps`);
  }

  /** La que dispara de lejos no se mueve ni usa el disparo del escupidor. */
  private pin(enemy: Enemy): Enemy {
    const spotter = this.spotters.get(enemy.id);
    return spotter ? { ...enemy, x: spotter.x, attackMs: null } : enemy;
  }

  private show(event: CombatEvent): void {
    const fx = this.fx as Effects;
    switch (event.type) {
      case 'shot': {
        const plant = this.plants.get(`${event.cell.lane}:${event.cell.col}`);
        plant?.recoil(event.cannon);
        this.bullets.set(event.bullet.id, new BulletView(this, fx, event.bullet, true, plant?.muzzleOffset(event.cannon)));
        break;
      }
      case 'hit':
        this.bullets.get(event.bulletId)?.impact(event.shielded);
        this.bullets.delete(event.bulletId);
        this.views.get(event.enemyId)?.hit(event.shielded);
        break;
      case 'bulletGone':
        this.bullets.get(event.bulletId)?.vanish();
        this.bullets.delete(event.bulletId);
        break;
      case 'bite':
        this.views.get(event.enemyId)?.chomp();
        this.plants.get(`${event.cell.lane}:${event.cell.col}`)?.bitten(1);
        break;
      case 'spat': {
        const view = this.views.get(event.enemyId);
        const { shot } = cityDesign(this.options.picks.sprayer);
        if (!(view instanceof CityTroopView) || !shot) break;
        this.spits.set(event.spit.id, new CityShotView(this, fx, shot, event.spit.lane, view.muzzle(), event.spit.x, this.frontPlantX(event.spit.lane)));
        view.spat();
        break;
      }
      case 'spitHit':
        this.spits.get(event.spitId)?.impact();
        this.spits.delete(event.spitId);
        this.plants.get(`${event.cell.lane}:${event.cell.col}`)?.bitten(1);
        break;
      case 'spitGone':
        this.spits.get(event.spitId)?.destroy();
        this.spits.delete(event.spitId);
        break;
      case 'enemyKilled':
      case 'enemyEscaped':
        this.spotters.get(event.enemyId)?.aim.release();
        this.spotters.delete(event.enemyId);
        if (event.type === 'enemyKilled') this.views.get(event.enemyId)?.die();
        else this.views.get(event.enemyId)?.escape();
        this.views.delete(event.enemyId);
        // La masa no baja de 30: por cada una que cae entra otra por el fondo.
        if (this.options.crowd) this.waiting.push({ foe: 'common', lane: event.type === 'enemyKilled' ? Math.floor(event.at.y) : event.lane, x: BOARD.columns + 0.4, level: 1, at: this.clock });
        break;
      default:
    }
  }

  private frontPlantX(lane: number): number {
    const row = this.state.plants[lane];
    for (let col = BOARD.columns - 1; col >= 0; col--) if (row[col]) return col + 0.5;
    return 0;
  }

  /** Su reloj: espera, avisa durante `aimMs` sobre la planta de delante y dispara. */
  private lookOut(spotter: Spotter, enemy: Enemy, deltaMs: number): void {
    const { aimMs, everyMs } = STAGE.spotter;
    // Con hielo carga mas despacio, como todo lo demas.
    spotter.clockMs -= deltaMs * (enemy.slow ? 1 - enemy.slow.amount : 1);
    if (spotter.clockMs > aimMs) return;
    const plantX = this.frontPlantX(enemy.lane);
    const charge = Phaser.Math.Clamp(1 - spotter.clockMs / aimMs, 0, 1);
    const target = plantCentre(plantX, enemy.lane);
    spotter.view.aimAt(charge);
    spotter.aim.sync(charge, spotter.view.muzzle(), target, target.cellWidth, deltaMs);
    if (charge < 1) return;
    const { shot } = spotter.view.design;
    const fromX = enemy.x - ENEMIES[enemy.kind].halfLength;
    if (shot) this.flights.push({ view: new CityShotView(this, this.fx as Effects, shot, enemy.lane, spotter.view.muzzle(), fromX, plantX), x: fromX, toX: plantX, lane: enemy.lane, col: Math.floor(plantX) });
    spotter.view.spat();
    spotter.aim.release();
    spotter.clockMs = everyMs;
  }

  private fly(deltaMs: number): void {
    this.flights = this.flights.filter((flight) => {
      flight.x = Math.max(flight.toX, flight.x - (STAGE.spotter.shotSpeed * deltaMs) / 1000);
      flight.view.sync(flight.x, deltaMs);
      if (flight.x > flight.toX) return true;
      flight.view.impact();
      this.plants.get(`${flight.lane}:${flight.col}`)?.bitten(1);
      return false;
    });
  }
}
