/**
 * Los artilugios y la antiaerea en la escena del tablero (T-111, T-118; la ballesta, antes en `BoardScene.ts`): `GadgetStage` lleva las vistas de
 * los que hay y lo que lanzan, virotes, vainas y espinas.
 *
 * Los pinta desde el estado (`CrossbowView`, `SlingshotView`, `AntiairView`, `PodView`, `JetView`), tambien al cargar la partida, y anima sus
 * eventos; `carriedGadget` dice como se ven en la mano. No decide nada: las reglas son de `core/gadgets.ts`, `core/slingshot.ts`, `core/pods.ts` y `core/antiair.ts`.
 */
import type * as Phaser from 'phaser';
import { ANTIAIR } from '../../config/balance';
import { antiairTarget, type Antiair, type Jet } from '../../core/antiair';
import type { Cell } from '../../core/board';
import { boostedRate } from '../../core/boost';
import type { CombatEvent } from '../../core/combatEvents';
import { isAloft } from '../../core/flyers';
import { isSidePiece, type SideKind, type SidePiece } from '../../core/gadgets';
import { sownAt, type MatchState } from '../../core/match';
import { isCrowded } from '../../core/pods';
import type { ElementType } from '../../core/plants';
import { isUnlocked } from '../../core/unlocks';
import { slingshotStats, type Slingshot } from '../../core/slingshot';
import type { Upgrades } from '../../core/workshop';
import { BoltView } from '../../view/boltView';
import { CrossbowView, carriedCrossbow } from '../../view/crossbowView';
import { AntiairView, carriedAntiair, type AntiairNow } from '../../view/antiair/antiairView';
import { JetView } from '../../view/antiair/jetView';
import { ANTIAIR_SIZE, registerAntiairTextures } from '../../view/antiair/textures';
import type { Effects } from '../../view/effects';
import type { EnemyView } from '../../view/enemyView';
import type { CarriedLook } from '../../view/fusionDragView';
import type { ScreenPoint } from '../../view/perspective';
import { plantPlacement } from '../../view/plantView';
import { PodView } from '../../view/podView';
import { registerSlingshotTextures } from '../../view/slingshotTextures';
import { SlingshotView, carriedSlingshot, type SlingshotNow } from '../../view/slingshotView';
import { CROSSBOW_SIZE } from '../../view/textures';
import { SLINGSHOT_SIZE, slingshotLook } from '../../view/slingshotArt';
import { cellKey, keyCell } from './state';

type AnyGadgetView = CrossbowView | SlingshotView | AntiairView;

/** Un artilugio o la antiaerea en la mano (para ponerlo o recolocarlo), con las mejoras de la partida y lo que lleve infundido. */
export function carriedGadget(kind: SideKind, upgrades: Upgrades, element: ElementType | null = null): CarriedLook {
  if (kind === 'antiair') return carriedAntiair();
  return kind === 'slingshot' ? carriedSlingshot(element, upgrades) : carriedCrossbow(upgrades);
}

/** Por donde pisa a lo ancho la textura de un artilugio en la mano, en fraccion de ella. */
export function gadgetFootX(kind: SideKind): number {
  if (kind === 'antiair') return ANTIAIR_SIZE.footX / ANTIAIR_SIZE.width;
  return kind === 'slingshot' ? SLINGSHOT_SIZE.footX / SLINGSHOT_SIZE.width : CROSSBOW_SIZE.footX / CROSSBOW_SIZE.width;
}

export class GadgetStage {
  /** Por casilla (`cellKey`). */
  readonly views = new Map<string, AnyGadgetView>();
  private readonly bolts = new Map<number, BoltView>();
  private readonly pods = new Map<number, PodView>();
  private readonly jets = new Map<number, JetView>();

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    match: MatchState,
    /** La vista de un enemigo: el alcanzado se encoge, y a la que vuela la siguen las espinas. */
    private readonly enemy: (enemyId: number) => EnemyView | undefined,
  ) {
    // Se pintan ya, no en mitad del ataque (T-060), y solo si la partida puede llevarlo.
    if (isUnlocked(match, 'slingshot')) registerSlingshotTextures(scene, slingshotLook(match.upgrades));
    if (isUnlocked(match, 'antiair')) registerAntiairTextures(scene);
    match.plants.forEach((row, lane) =>
      row.forEach((sown, col) => {
        if (isSidePiece(sown)) this.add(match, { lane, col }, sown, false);
      }),
    );
    match.bolts.forEach((bolt) => this.bolts.set(bolt.id, new BoltView(scene, fx, bolt, false, match.upgrades)));
    match.pods.forEach((pod) => this.pods.set(pod.id, new PodView(scene, fx, pod, this.airborne(match, pod.target))));
    // Al cargar la partida (o al recrear la escena) las vistas de los enemigos ya estan: las espinas siguen por donde iban.
    match.jets.forEach((jet) => this.launch(jet));
  }

  at(cell: Cell): AnyGadgetView | undefined {
    return this.views.get(cellKey(cell));
  }

  /** Monta la vista de `gadget`; con `sprout`, cae de golpe en su casilla. */
  add(match: MatchState, cell: Cell, gadget: SidePiece, sprout: boolean): void {
    const view =
      gadget.kind === 'antiair'
        ? new AntiairView(this.scene, this.fx, cell, gadget, sprout, this.antiairNow(match, cell, gadget))
        : gadget.kind === 'slingshot'
        ? new SlingshotView(this.scene, this.fx, cell, gadget, sprout, this.now(match, cell, gadget), match.upgrades)
        : new CrossbowView(this.scene, this.fx, cell, gadget, sprout, match.upgrades);
    this.views.set(cellKey(cell), view);
  }

  /** Quita la de `cell` del tablero con su animacion: rota, desmontada o recolocada. */
  remove(cell: Cell, how: 'die' | 'pullOut' | 'uproot'): void {
    const key = cellKey(cell);
    this.views.get(key)?.[how]();
    this.views.delete(key);
  }

  /** En cada fotograma: cada una sigue a la suya. */
  sync(match: MatchState): void {
    for (const bolt of match.bolts) this.bolts.get(bolt.id)?.sync(bolt);
    for (const pod of match.pods) this.pods.get(pod.id)?.sync(pod, this.airborne(match, pod.target));
    for (const jet of match.jets) this.jets.get(jet.id)?.sync(jet, this.bodyOf(jet.target));
    this.views.forEach((view, key) => {
      const cell = keyCell(key);
      const sown = sownAt(match, cell);
      if (view.kind === 'slingshot') {
        if (sown?.kind === 'slingshot') view.sync(sown, this.now(match, cell, sown));
      } else if (view.kind === 'antiair') {
        if (sown?.kind === 'antiair') view.sync(sown, this.antiairNow(match, cell, sown));
      } else if (sown?.kind === 'crossbow') {
        view.sync(sown);
      }
    });
  }

  /** Anima lo que lanzan. Dice si el evento era suyo. */
  combatEvent(event: CombatEvent, match: MatchState): boolean {
    switch (event.type) {
      // La ballesta de Ada (T-064): suelta la cuerda, el virote deja un destello en cada uno que atraviesa y se apaga.
      case 'boltShot': {
        const view = this.at(event.cell);
        if (view?.kind === 'crossbow') view.shoot();
        this.bolts.set(event.bolt.id, new BoltView(this.scene, this.fx, event.bolt, true, match.upgrades));
        return true;
      }
      case 'boltHit':
        this.bolts.get(event.boltId)?.pierce(event.at, event.order);
        this.enemy(event.enemyId)?.hit();
        return true;
      case 'boltGone':
        this.bolts.get(event.boltId)?.vanish();
        this.bolts.delete(event.boltId);
        return true;
      // El Tirachinas (T-111): suelta la liana, y la vaina revienta donde cae.
      case 'podLaunched': {
        const view = this.at(event.cell);
        if (view?.kind === 'slingshot') view.launch();
        this.pods.set(event.pod.id, new PodView(this.scene, this.fx, event.pod, this.airborne(match, event.pod.target)));
        return true;
      }
      // A lo que vuela (T-126), arriba; y a las demas que volaban en la zona les llega una semilla.
      case 'podBurst': {
        const [first, ...rest] = event.hits.map(({ enemyId, aloft }) => (aloft ? this.bodyOf(enemyId) : null));
        this.pods.get(event.podId)?.burst(event.at, first, rest.filter((body) => body !== null));
        this.pods.delete(event.podId);
        event.hits.forEach(({ enemyId }) => this.enemy(enemyId)?.hit());
        return true;
      }
      // La antiaerea (T-118): el cepo se cierra y las espinas siguen a la que vuela hasta que le dan o se quedan sin ella.
      case 'jetShot':
        this.launch(event.jet, match);
        return true;
      case 'jetHit':
        this.jets.get(event.jetId)?.hit();
        this.jets.delete(event.jetId);
        this.enemy(event.enemyId)?.hit();
        return true;
      case 'jetLost':
        this.jets.get(event.jetId)?.lost();
        this.jets.delete(event.jetId);
        return true;
      default:
        return false;
    }
  }

  /** Lo que tiene ficha bajo un punto de la pantalla. */
  touched(x: number, y: number): Array<{ readonly target: { readonly kind: SideKind; readonly cell: Cell }; readonly footY: number }> {
    return [...this.views].filter(([, view]) => view.contains(x, y)).map(([key, view]) => ({ target: { kind: view.kind, cell: keyCell(key) }, footY: view.foot().y }));
  }

  /** Salen las espinas de la suya hacia su blanco. Si ya no se ve a quien iba, no se pinta. */
  private launch(jet: Jet, match?: MatchState): void {
    const view = this.at(jet.from);
    const to = this.bodyOf(jet.target);
    if (view?.kind !== 'antiair' || !to) return;
    const target = match?.enemies.find((e) => e.id === jet.target);
    const mouth = view.shoot(to, (target?.lane ?? jet.from.lane) - jet.from.lane);
    this.jets.set(jet.id, new JetView(this.scene, this.fx, jet, mouth, to, plantPlacement(jet.from).cellWidth));
  }

  /** El cuerpo de un enemigo que vuela, en pantalla. */
  private bodyOf(enemyId: number): ScreenPoint | null {
    return this.enemy(enemyId)?.reach?.() ?? null;
  }

  /** El cuerpo de `enemyId` si esta volando ahora mismo (T-126): hasta ahi sube la vaina que lo sigue. */
  private airborne(match: MatchState, enemyId: number | null): ScreenPoint | null {
    const enemy = match.enemies.find((e) => e.id === enemyId);
    return enemy && isAloft(enemy) ? this.bodyOf(enemy.id) : null;
  }

  private antiairNow(match: MatchState, cell: Cell, antiair: Antiair): AntiairNow {
    const target = antiairTarget(match.enemies, cell.lane);
    return { intervalMs: ANTIAIR.fireIntervalMs / boostedRate(antiair, match.throttle), aim: target && this.bodyOf(target.id) };
  }

  private now(match: MatchState, cell: Cell, sling: Slingshot): SlingshotNow {
    return {
      intervalMs: slingshotStats(sling.level, match.upgrades).fireIntervalMs / boostedRate(sling, match.throttle),
      crowded: isCrowded(match.enemies, cell),
    };
  }
}
