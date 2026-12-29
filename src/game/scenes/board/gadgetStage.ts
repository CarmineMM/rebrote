/**
 * Los artilugios en la escena del tablero (T-111; la ballesta, antes en `BoardScene.ts`): `GadgetStage` lleva las vistas de los montados y lo que
 * lanzan, virotes y vainas.
 *
 * Los pinta desde el estado (`CrossbowView`, `SlingshotView`, `PodView`), tambien al cargar la partida, y anima sus eventos; `carriedGadget` dice
 * como se ven en la mano. No decide nada: las reglas son de `core/gadgets.ts`, `core/slingshot.ts` y `core/pods.ts`.
 */
import type * as Phaser from 'phaser';
import type { Cell } from '../../core/board';
import { boostedRate } from '../../core/boost';
import type { CombatEvent } from '../../core/combatEvents';
import { isGadget, type Gadget, type GadgetKind } from '../../core/gadgets';
import { sownAt, type MatchState } from '../../core/match';
import { isCrowded } from '../../core/pods';
import type { ElementType } from '../../core/plants';
import { isUnlocked } from '../../core/unlocks';
import { slingshotStats, type Slingshot } from '../../core/slingshot';
import type { Upgrades } from '../../core/workshop';
import { BoltView } from '../../view/boltView';
import { CrossbowView, carriedCrossbow } from '../../view/crossbowView';
import type { Effects } from '../../view/effects';
import type { CarriedLook } from '../../view/fusionDragView';
import { PodView } from '../../view/podView';
import { registerSlingshotTextures } from '../../view/slingshotTextures';
import { SlingshotView, carriedSlingshot, type SlingshotNow } from '../../view/slingshotView';
import { CROSSBOW_SIZE } from '../../view/textures';
import { SLINGSHOT_SIZE, slingshotLook } from '../../view/slingshotArt';
import { cellKey, keyCell } from './state';

type AnyGadgetView = CrossbowView | SlingshotView;

/** Un artilugio en la mano (para montarlo o recolocarlo), con las mejoras de la partida y lo que lleve infundido. */
export function carriedGadget(kind: GadgetKind, upgrades: Upgrades, element: ElementType | null = null): CarriedLook {
  return kind === 'slingshot' ? carriedSlingshot(element, upgrades) : carriedCrossbow(upgrades);
}

/** Por donde pisa a lo ancho la textura de un artilugio en la mano, en fraccion de ella. */
export function gadgetFootX(kind: GadgetKind): number {
  return kind === 'slingshot' ? SLINGSHOT_SIZE.footX / SLINGSHOT_SIZE.width : CROSSBOW_SIZE.footX / CROSSBOW_SIZE.width;
}

export class GadgetStage {
  /** Por casilla (`cellKey`). */
  readonly views = new Map<string, AnyGadgetView>();
  private readonly bolts = new Map<number, BoltView>();
  private readonly pods = new Map<number, PodView>();

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly fx: Effects,
    match: MatchState,
    /** Al que alcanzan: se encoge. */
    private readonly struck: (enemyId: number) => void,
  ) {
    // Se pintan ya, no en mitad del ataque (T-060), y solo si la partida puede llevarlo.
    if (isUnlocked(match, 'slingshot')) registerSlingshotTextures(scene, slingshotLook(match.upgrades));
    match.plants.forEach((row, lane) =>
      row.forEach((sown, col) => {
        if (isGadget(sown)) this.add(match, { lane, col }, sown, false);
      }),
    );
    match.bolts.forEach((bolt) => this.bolts.set(bolt.id, new BoltView(scene, fx, bolt, false, match.upgrades)));
    match.pods.forEach((pod) => this.pods.set(pod.id, new PodView(scene, fx, pod)));
  }

  at(cell: Cell): AnyGadgetView | undefined {
    return this.views.get(cellKey(cell));
  }

  /** Monta la vista de `gadget`; con `sprout`, cae de golpe en su casilla. */
  add(match: MatchState, cell: Cell, gadget: Gadget, sprout: boolean): void {
    const view =
      gadget.kind === 'slingshot'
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
    for (const pod of match.pods) this.pods.get(pod.id)?.sync(pod);
    this.views.forEach((view, key) => {
      const cell = keyCell(key);
      const sown = sownAt(match, cell);
      if (view.kind === 'slingshot') {
        if (sown?.kind === 'slingshot') view.sync(sown, this.now(match, cell, sown));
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
        this.struck(event.enemyId);
        return true;
      case 'boltGone':
        this.bolts.get(event.boltId)?.vanish();
        this.bolts.delete(event.boltId);
        return true;
      // El Tirachinas (T-111): suelta la liana, y la vaina revienta donde cae.
      case 'podLaunched': {
        const view = this.at(event.cell);
        if (view?.kind === 'slingshot') view.launch();
        this.pods.set(event.pod.id, new PodView(this.scene, this.fx, event.pod));
        return true;
      }
      case 'podBurst':
        this.pods.get(event.podId)?.burst(event.at);
        this.pods.delete(event.podId);
        event.hits.forEach(({ enemyId }) => this.struck(enemyId));
        return true;
      default:
        return false;
    }
  }

  /** Lo que tiene ficha bajo un punto de la pantalla. */
  touched(x: number, y: number): Array<{ readonly target: { readonly kind: GadgetKind; readonly cell: Cell }; readonly footY: number }> {
    return [...this.views].filter(([, view]) => view.contains(x, y)).map(([key, view]) => ({ target: { kind: view.kind, cell: keyCell(key) }, footY: view.foot().y }));
  }

  private now(match: MatchState, cell: Cell, sling: Slingshot): SlingshotNow {
    return {
      intervalMs: slingshotStats(sling.level, match.upgrades).fireIntervalMs / boostedRate(sling, match.throttle),
      crowded: isCrowded(match.enemies, cell),
    };
  }
}
