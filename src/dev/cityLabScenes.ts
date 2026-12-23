/**
 * Vitrina y silueta de las tropas de la ciudad (T-091) en la galeria `/proposals/bichos.html`: solo con `npm run dev`.
 * `CityShowScene` pone una fila por tropa con sus propuestas y su letra; andan sin moverse del sitio y repiten andar, atacar,
 * golpe y caer, o lo que se les pida. La fila de la acorazada lleva al lado el Brick del juego. `CitySilhouetteScene` pone
 * las mismas en negro junto al gusano, el Lurker, el Copycat y el Brick. No las ve el jugador.
 */
import * as Phaser from 'phaser';
import { ENEMIES } from '../game/config/balance';
import type { Enemy, EnemyKind } from '../game/core/combat';
import { createShooter } from '../game/core/plants';
import type { Ambience } from '../game/view/ambience';
import { createEnemyView } from '../game/view/bossView';
import { BrickView } from '../game/view/brickView';
import { CITY_TROOPS } from '../game/view/cityTroops/catalog';
import { CityAimView, CityShotView } from '../game/view/cityTroops/cityShotView';
import { CityTroopView } from '../game/view/cityTroops/cityTroopView';
import { CITY_ROLES, type CityRole, type CityTroopDesign } from '../game/view/cityTroops/design';
import type { Effects } from '../game/view/effects';
import type { EnemyView } from '../game/view/enemyView';
import { VIEW, WORLD, perspective } from '../game/view/layout';
import { PlantView } from '../game/view/plantView';
import { QUALITY_PROFILES, type QualityProfile } from '../game/view/quality';
import { TEX } from '../game/view/textures';
import { CITY_LAB_DEFAULTS, CITY_LAB_SCENES, STAND_IN, addCityLight, cityEnemy, cityLabel, fadeState, plantCentre, prepareCity, type CityLabData, type CityLabOptions } from './cityLabKit';

/** Lo que se le puede pedir a la vitrina. Con cualquiera se para la demostracion, que vuelve con su boton. */
export type CityAction = 'attack' | 'hit' | 'blast' | 'freeze' | 'burn' | 'die';
export const CITY_ACTIONS: ReadonlyArray<readonly [CityAction, string]> = [
  ['attack', 'Atacar'],
  ['hit', 'Golpe'],
  ['blast', 'Explosión'],
  ['freeze', 'Hielo'],
  ['burn', 'Fuego'],
  ['die', 'Caer'],
];

/**
 * Cuatro filas repartidas por el tablero y tres columnas, con sitio delante para lo que disparan. La de atras es la del Brick,
 * que asi no tapa a ninguna.
 */
const SHOW = {
  lanes: { armored: -0.4, common: 0.95, sprayer: 2.45, spotter: 4.12 } as Record<CityRole, number>,
  columns: [1.9, 4.9, 7.9],
  /** Lo que se acerca la camara al mirar una sola fila. */
  zoom: 1.75,
  /** La que dispara de lejos apunta a una planta de verdad; a esta distancia cabe en la vitrina (en el tablero, a la suya). */
  plantAhead: 1.75,
  sprayAhead: 1.3,
  shotSpeed: 4.6,
  aimMs: 1500,
  /** Lo que tarda en morder o en disparar de cerca desde que se le pide. */
  chargeMs: 650,
  respawnMs: 1900,
} as const;

/** La demostracion, en milisegundos desde que brota: el golpe va dos veces, para ver el encogimiento. */
const DEMO: ReadonlyArray<readonly [number, CityAction]> = [
  [2600, 'attack'],
  [5600, 'hit'],
  [6100, 'hit'],
  [7600, 'die'],
];
/** Cada fila va un poco por detras de la anterior: no pasa todo a la vez, pero dentro de una fila se compara. */
const DEMO_ROW_MS = 900;

interface Walker {
  readonly role: CityRole;
  /** Nulo en el Brick, que esta para comparar. */
  readonly design: CityTroopDesign | null;
  readonly x: number;
  readonly lane: number;
  enemy: Enemy;
  view: EnemyView;
  stride: number;
  attackMs: number | null;
  aimMs: number | null;
  respawnMs: number | null;
  demoMs: number;
  demoStep: number;
  readonly aim: CityAimView | null;
  readonly plant: PlantView | null;
}

interface Flight {
  view: CityShotView;
  x: number;
  toX: number;
  target: PlantView | null;
}

export class CityShowScene extends Phaser.Scene {
  private quality: QualityProfile = QUALITY_PROFILES.high;
  private options: CityLabOptions = CITY_LAB_DEFAULTS;
  private ambience?: Ambience;
  private fx?: Effects;
  private walkers: Walker[] = [];
  private flights: Flight[] = [];
  private demo = true;
  private row: CityRole | null = null;
  private refit = (): void => {};

  constructor() {
    super(CITY_LAB_SCENES.cityShow);
  }

  init(data: Partial<CityLabData>): void {
    this.quality = QUALITY_PROFILES[data.quality ?? 'high'];
    this.options = data.city ?? CITY_LAB_DEFAULTS;
    this.walkers = [];
    this.flights = [];
  }

  create(): void {
    const { ambience, fx, fit } = prepareCity(this, this.quality, () => this.lookAtRow(), this.options.light);
    this.refit = fit;
    this.ambience = ambience;
    this.fx = fx;
    addCityLight(this, this.quality, this.options.light);
    CITY_ROLES.forEach((role, row) => {
      const troop = CITY_TROOPS[role];
      const lane = SHOW.lanes[role];
      const at = perspective.toScreen({ x: -0.1, y: lane + 0.42 });
      cityLabel(this, this.quality, at.x, at.y, `${troop.title}\n«${troop.displayName}»`, { size: 21, origin: [1, 0.5], wrap: 210, align: 'right' });
      troop.designs.forEach((design, column) => this.walkers.push(this.place(role, design, SHOW.columns[column], lane, row, `${design.letter} · ${design.name}${design.id === troop.chosen ? ' ✔' : ''}`)));
      if (role === 'armored') this.walkers.push(this.place(role, null, SHOW.columns[2], lane, row, 'El Brick del juego, para comparar'));
    });
  }

  private place(role: CityRole, design: CityTroopDesign | null, x: number, lane: number, row: number, title: string): Walker {
    const foot = perspective.toScreen({ x, y: lane + 0.64 });
    cityLabel(this, this.quality, foot.x, foot.y + 9, title, { size: 16, origin: [0.5, 0], color: design ? '#ffffff' : '#ffe36b' });
    const plantX = x - SHOW.plantAhead;
    const plant = role === 'spotter' ? new PlantView(this, this.fx as Effects, { lane, col: plantX - 0.5 }, createShooter(), 1, true) : null;
    const { enemy, view } = this.spawn(role, design, x, lane, 200 + row * 150);
    const aim = design?.aim ? new CityAimView(this, this.fx as Effects, design.aim) : null;
    return { role, design, x, lane, enemy, view, stride: 0, attackMs: null, aimMs: null, respawnMs: null, demoMs: -row * DEMO_ROW_MS, demoStep: 0, aim, plant };
  }

  private spawn(role: CityRole, design: CityTroopDesign | null, x: number, lane: number, delayMs: number): { enemy: Enemy; view: EnemyView } {
    const enemy = cityEnemy(design ? STAND_IN[role] : 'brick', lane, x, this.options.level);
    const fx = this.fx as Effects;
    return { enemy, view: design ? new CityTroopView(this, fx, enemy, true, delayMs, design) : new BrickView(this, fx, enemy, true, delayMs) };
  }

  update(_time: number, delta: number): void {
    this.ambience?.update(delta);
    for (const walker of this.walkers) this.tick(walker, delta);
    this.flights = this.flights.filter((flight) => {
      flight.x -= (SHOW.shotSpeed * delta) / 1000;
      if (flight.x > flight.toX) {
        flight.view.sync(flight.x, delta);
        return true;
      }
      flight.view.sync(flight.toX, delta);
      flight.view.impact();
      flight.target?.bitten(1);
      return false;
    });
  }

  private tick(walker: Walker, delta: number): void {
    if (walker.respawnMs !== null) {
      walker.respawnMs -= delta;
      if (walker.respawnMs > 0) return;
      Object.assign(walker, this.spawn(walker.role, walker.design, walker.x, walker.lane, 0), { respawnMs: null, demoMs: 0, demoStep: 0, attackMs: null, aimMs: null });
    }
    if (this.demo) {
      walker.demoMs += delta;
      while (walker.demoStep < DEMO.length && walker.demoMs >= DEMO[walker.demoStep][0]) this.perform(walker, DEMO[walker.demoStep++][1]);
      if (walker.respawnMs !== null) return;
    }
    if (walker.attackMs !== null) {
      walker.attackMs -= delta;
      if (walker.attackMs <= 0) {
        walker.attackMs = null;
        this.strike(walker);
      }
    }
    if (walker.aimMs !== null) this.aim(walker, delta);
    const still = walker.attackMs !== null || walker.aimMs !== null;
    if (!still) walker.stride += (ENEMIES[walker.enemy.kind].speed * delta) / 1000;
    walker.enemy = { ...walker.enemy, attackMs: walker.attackMs, slow: fadeState(walker.enemy.slow, delta), burn: fadeState(walker.enemy.burn, delta) };
    walker.view.sync(walker.enemy, walker.stride);
  }

  /** La que dispara de lejos avisa sobre su planta y dispara cuando el aviso se completa. */
  private aim(walker: Walker, delta: number): void {
    const view = walker.view as CityTroopView;
    const aimMs = (walker.aimMs as number) + delta;
    const charge = Math.min(1, aimMs / SHOW.aimMs);
    const target = plantCentre(walker.x - SHOW.plantAhead, walker.lane);
    view.aimAt(charge);
    walker.aim?.sync(charge, view.muzzle(), target, target.cellWidth, delta);
    walker.aimMs = charge < 1 ? aimMs : null;
    if (charge < 1) return;
    walker.aim?.release();
    this.shoot(walker, walker.x - SHOW.plantAhead);
  }

  private strike(walker: Walker): void {
    if (walker.role === 'sprayer') this.shoot(walker, walker.x - SHOW.sprayAhead);
    else walker.view.chomp();
  }

  private shoot(walker: Walker, toX: number): void {
    const { design } = walker;
    if (!design?.shot) return;
    const view = walker.view as CityTroopView;
    const fromX = walker.x - 0.35;
    this.flights.push({ view: new CityShotView(this, this.fx as Effects, design.shot, walker.lane, view.muzzle(), fromX, toX), x: fromX, toX, target: walker.plant });
    view.spat();
  }

  private perform(walker: Walker, action: CityAction): void {
    if (walker.respawnMs !== null) return;
    const { view, role } = walker;
    if (action === 'attack') {
      if (role === 'spotter') walker.aimMs = 0;
      else walker.attackMs = SHOW.chargeMs;
    } else if (action === 'hit') view.hit(!walker.design);
    else if (action === 'blast') view.blasted();
    else if (action === 'freeze') {
      walker.enemy = { ...walker.enemy, slow: { amount: 0.5, ms: 4000 } };
      view.frosted();
    } else if (action === 'burn') walker.enemy = { ...walker.enemy, burn: { dps: 8, ms: 3000 } };
    else {
      walker.aim?.release();
      view.die();
      walker.respawnMs = SHOW.respawnMs;
    }
  }

  act(action: CityAction): void {
    this.demo = false;
    for (const walker of this.walkers) this.perform(walker, action);
  }

  /** La demostracion: andar, atacar, golpe y caer, una y otra vez. */
  play(): void {
    this.demo = true;
    this.walkers.forEach((walker) => Object.assign(walker, { demoMs: 1200, demoStep: 0 }));
  }

  /** Se acerca a una fila, o vuelve a verlas todas. */
  showRow(row: CityRole | null): void {
    this.row = row;
    this.refit();
  }

  private lookAtRow(): void {
    if (!this.row) return;
    const camera = this.cameras.main;
    const centre = perspective.toScreen({ x: 4.0, y: SHOW.lanes[this.row] + 0.4 });
    const view = camera.width / this.quality.renderScale;
    const zoom = Math.max(1, Math.min(SHOW.zoom, view / 1330));
    // Sin bajar del todo a la tierra del borde: la fila de delante no va en el centro.
    const half = camera.height / this.quality.renderScale / zoom / 2;
    camera.setZoom(this.quality.renderScale * zoom).centerOn(centre.x, Math.min(centre.y - 6, VIEW.height + 10 - half));
  }
}

// ---------------------------------------------------------------------------
// Silueta

/** Cuatro filas: las propuestas de cada tropa a la izquierda y, a la misma escala, las cuatro de siempre a la derecha. */
const SILHOUETTE = {
  lanes: { armored: -0.6, common: 0.95, sprayer: 2.5, spotter: 4.15 } as Record<CityRole, number>,
  columns: [0.8, 2.15, 3.5],
  known: [
    ['worm', 5.0, 'Gusano'],
    ['lurker', 6.05, 'Lurker'],
    ['copycat', 7.1, 'Copycat'],
    ['brick', 8.45, 'Brick'],
  ] as ReadonlyArray<readonly [EnemyKind, number, string]>,
  paper: 0xf1ead6,
  ink: 0x17131f,
  /** Sin decorado arriba, la camara se acerca y se centra en las filas. */
  zoom: 1.16,
} as const;

export class CitySilhouetteScene extends Phaser.Scene {
  private options: CityLabOptions = CITY_LAB_DEFAULTS;
  private quality: QualityProfile = QUALITY_PROFILES.high;
  private cast: Array<{ enemy: Enemy; view: EnemyView }> = [];
  private stride = 0;

  constructor() {
    super(CITY_LAB_SCENES.citySilhouette);
  }

  init(data: Partial<CityLabData>): void {
    this.quality = QUALITY_PROFILES[data.quality ?? 'high'];
    this.options = data.city ?? CITY_LAB_DEFAULTS;
    this.cast = [];
    this.stride = 0;
  }

  create(): void {
    const { fx } = prepareCity(this, this.quality, () => this.closeUp(), null);
    this.add.rectangle(WORLD.left, WORLD.top, WORLD.width, WORLD.height, SILHOUETTE.paper).setOrigin(0).setDepth(-1);
    for (const role of CITY_ROLES) {
      const lane = SILHOUETTE.lanes[role];
      CITY_TROOPS[role].designs.forEach((design, column) => {
        const enemy = cityEnemy(STAND_IN[role], lane, SILHOUETTE.columns[column], 1);
        this.cast.push({ enemy, view: new CityTroopView(this, fx, enemy, false, 0, design) });
        this.name(SILHOUETTE.columns[column], lane, this.options.names ? `${design.letter} · ${design.name}` : design.letter);
      });
      for (const [kind, x, title] of SILHOUETTE.known) {
        // El Lurker, descubierto: oculto es medio transparente.
        const enemy = { ...cityEnemy(kind, lane, x, 1), revealMs: Number.MAX_SAFE_INTEGER };
        this.cast.push({ enemy, view: createEnemyView(this, fx, enemy, false) });
        if (this.options.names) this.name(x, lane, title);
      }
    }
  }

  private closeUp(): void {
    const centre = perspective.toScreen({ x: 4.5, y: 2.6 });
    this.cameras.main.setZoom(this.quality.renderScale * SILHOUETTE.zoom).centerOn(centre.x, centre.y - 34);
  }

  private name(x: number, lane: number, value: string): void {
    const foot = perspective.toScreen({ x, y: lane + 0.64 });
    cityLabel(this, this.quality, foot.x, foot.y + 9, value, { size: 16, origin: [0.5, 0], wrap: 150 });
  }

  update(_time: number, delta: number): void {
    this.stride += (ENEMIES.worm.speed * delta) / 1000;
    for (const { enemy, view } of this.cast) view.sync(enemy, this.stride);
    this.children.list.forEach((child) => this.ink(child));
  }

  /** Todo en negro, menos los rotulos. Las sombras y los brillos no son silueta: fuera. */
  private ink(child: Phaser.GameObjects.GameObject): void {
    if (child instanceof Phaser.GameObjects.Container) {
      child.list.forEach((part) => this.ink(part));
    } else if (child instanceof Phaser.GameObjects.Image) {
      if (child.texture.key === TEX.shadow || child.texture.key === TEX.glow) child.setVisible(false);
      else child.setTint(SILHOUETTE.ink).setTintMode(Phaser.TintModes.FILL);
    } else if (child instanceof Phaser.GameObjects.Particles.ParticleEmitter) child.setVisible(false);
  }
}
