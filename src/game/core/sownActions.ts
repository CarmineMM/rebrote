/**
 * Lo que el jugador hace con lo ya sembrado: infundir arrastrando, fusionar, subir de nivel y arrancar.
 *
 * T-116, antes en `match.ts`. Infundir arrastrando una mina o un muro (`infuseWithElement`),
 * fusionar (`fusePlants`), subir de nivel (`levelUpPlant`) y arrancar o desmontar (`uprootSown`). Cada accion dice antes si se puede
 * y por que no. Sembrar e infundir desde la bandeja (`playCard`), en `match.ts`.
 */
import { COSTS, UPROOT } from '../config/balance';
import { isOnBoard, type Cell } from './board';
import { longestBoost } from './boost';
import { crossbowCost } from './gadgets';
import {
  canAfford,
  earn,
  healedHp,
  infusableAt,
  infusedElement,
  infusedPiece,
  pieceInfusionCost,
  plantAt,
  sownAt,
  sownElement,
  type Infusable,
  type MatchState,
  type Mine,
  type Plant,
  type Sown,
  type Wall,
} from './match';
import { bestMount } from './mounts';
import { awake } from './nap';
import { fuse, fuseBlocker, levelUp, levelUpCost, type ElementType, type FuseBlocker } from './plants';
import { healingOf } from './research';
import { slingshotSpent } from './slingshot';
import { plantFullHp } from './sownHp';
import { infuseFeature, isUnlocked, levelCap, levelCapRaisedAfter } from './unlocks';
import type { Upgrades } from './workshop';

/**
 * Por que no se puede arrastrar un elemento sembrado (una mina, o un muro desde T-024) sobre una disparadora para
 * infundirla (T-009, P-12): infundir su elemento aun no esta desbloqueado, fuera del tablero, en el origen no hay mina ni
 * muro, la mina ya cuenta para explotar, en el destino no hay disparadora, la disparadora ya tiene elemento, o no alcanza
 * para los canones que faltan.
 */
export type ElementInfusionBlocker = 'locked' | 'off-board' | 'no-element' | 'armed' | 'no-plant' | 'has-element' | 'insufficient-funds';

/** Lo que pasaria al soltar la mina o el muro de una casilla sobre la disparadora de otra. */
export interface ElementInfusion {
  /** Lo que se cobra: lo arrastrado cuenta como un elemento y se paga lo que falta, uno por canon mas alla del primero o el resto del precio del Tirachinas. */
  readonly cost: number;
  /** Elementos que se pagan aparte de lo arrastrado: los canones menos uno. */
  readonly multiplier: number;
  readonly blocker: ElementInfusionBlocker | null;
}

/** Mina o muro de la casilla, con su elemento, o null si no hay ninguno. Un bloque de hielo (T-021) no es un elemento. */
function elementAt(state: MatchState, cell: Cell): { readonly sown: Mine | Wall; readonly element: ElementType } | null {
  const sown = sownAt(state, cell);
  if (!sown || (sown.kind !== 'mine' && sown.kind !== 'wall')) return null;
  return { sown, element: sownElement(sown) as ElementType };
}

/** La mina que ya cuenta para explotar no se puede arrastrar; el muro (T-024), siempre, aunque este mordido. */
function isArmed(sown: Mine | Wall): boolean {
  return sown.kind === 'mine' && sown.fuseMs !== null;
}

/**
 * Por que no se puede empezar a arrastrar la mina o el muro de `cell` (o null si se puede): una mina que aun espera,
 * desde la ronda que desbloquea infundir su elemento. El muro, siempre (T-037, ES-02): antes de poder infundir el escudo
 * se levanta igual, y sobre una disparadora se ve en rojo por que aun no (`elementInfusion` responde `locked`).
 */
export function elementDragBlocker(state: MatchState, cell: Cell): 'locked' | 'no-element' | 'armed' | null {
  const found = elementAt(state, cell);
  if (!found) return 'no-element';
  if (found.sown.kind === 'mine' && !isUnlocked(state, infuseFeature(found.element))) return 'locked';
  return isArmed(found.sown) ? 'armed' : null;
}

/**
 * Que pasa al soltar la mina o el muro de `from` sobre lo sembrado en `to` (T-009, P-12; el muro desde T-024): infunde la
 * disparadora con su elemento, y lo arrastrado deja su casilla. Vale un elemento; en una de N canones se pagan los N - 1
 * que faltan.
 */
export function elementInfusion(state: MatchState, from: Cell, to: Cell): ElementInfusion {
  const result = (blocker: ElementInfusionBlocker | null, cost = 0, multiplier = 0): ElementInfusion => ({ cost, multiplier, blocker });
  if (!isOnBoard(from) || !isOnBoard(to)) return result('off-board');
  const found = elementAt(state, from);
  if (!found) return result('no-element');
  const piece = infusableAt(state, to);
  if (!piece) return result('no-plant');
  const cost = pieceInfusionCost(piece, found.element) - COSTS[found.element];
  const multiplier = cost / COSTS[found.element];
  if (!isUnlocked(state, infuseFeature(found.element))) return result('locked', cost, multiplier);
  if (isArmed(found.sown)) return result('armed', cost, multiplier);
  if (infusedElement(piece)) return result('has-element', cost, multiplier);
  return result(canAfford(state.balance, cost) ? null : 'insufficient-funds', cost, multiplier);
}

/** Casillas de las disparadoras sobre las que se puede soltar la mina o el muro de `from` para infundirlas. */
export function elementInfusionTargets(state: MatchState, from: Cell): Cell[] {
  const targets: Cell[] = [];
  state.plants.forEach((lane, laneIndex) =>
    lane.forEach((_sown, col) => {
      const to = { lane: laneIndex, col };
      if (elementInfusion(state, from, to).blocker === null) targets.push(to);
    }),
  );
  return targets;
}

/**
 * Infunde la disparadora de `to` con la mina o el muro de `from`, que deja su casilla, y cobra los canones que faltan. La
 * vida de la planta se conserva en proporcion (`infusedPlant`); la que le faltaba al muro no pasa a la planta.
 */
export function infuseWithElement(state: MatchState, from: Cell, to: Cell): MatchState {
  const play = elementInfusion(state, from, to);
  if (play.blocker) {
    throw new Error(`No se puede infundir con lo arrastrado: ${play.blocker}`);
  }
  const { element } = elementAt(state, from) as { element: ElementType };
  const infused = infusedPiece(infusableAt(state, to) as Infusable, element, healingOf(state.research, 'infuse'));
  const plants = state.plants.map((lane, laneIndex) =>
    lane.map((sown, col) => {
      if (laneIndex === from.lane && col === from.col) return null;
      if (laneIndex === to.lane && col === to.col) return infused;
      return sown;
    }),
  );
  return { ...state, balance: state.balance - play.cost, plants };
}

/**
 * Por que no se puede fusionar la planta de una casilla sobre la de otra: fusionar aun no esta desbloqueado (T-007),
 * fuera del tablero, la misma casilla, alguna de las dos sin disparadora (vacia, o con una mina o un muro), o las reglas de
 * `fuseBlocker` (otra variante, mas de 3 canones).
 */
export type FusionBlocker = 'locked' | 'off-board' | 'same-cell' | 'no-plant' | FuseBlocker;

/** Motivo por el que no se puede arrastrar la planta de `from` sobre la de `to` para fusionarlas, o null si se puede. */
export function fusionBlocker(state: MatchState, from: Cell, to: Cell): FusionBlocker | null {
  if (!isUnlocked(state, 'fuse')) return 'locked';
  if (!isOnBoard(from) || !isOnBoard(to)) return 'off-board';
  if (from.lane === to.lane && from.col === to.col) return 'same-cell';
  const source = plantAt(state, from);
  const target = plantAt(state, to);
  if (!source || !target) return 'no-plant';
  return fuseBlocker(source.shooter, target.shooter);
}

/** Casillas sobre las que se puede soltar la planta de `from` para fusionarla. */
export function fusionTargets(state: MatchState, from: Cell): Cell[] {
  const targets: Cell[] = [];
  state.plants.forEach((lane, laneIndex) =>
    lane.forEach((_sown, col) => {
      const to = { lane: laneIndex, col };
      if (fusionBlocker(state, from, to) === null) targets.push(to);
    }),
  );
  return targets;
}

/**
 * Planta que queda al soltar `source` sobre `target`: suma canones y se queda con el nivel mas bajo (`fuse`).
 * La vida es la suma de la vida actual de las dos (D-02); si el balance cambia la vida maxima de las fusionadas,
 * se conserva la proporcion. Conserva la recarga del destino, que no se mueve de su casilla. Lo gastado es lo de las dos
 * (T-046, AR-02), aunque se quede con el nivel mas bajo. `heal`, lo que cura ademas la pasiva investigada (T-105,
 * `healingOf`), en fraccion de su vida entera. Si alguna iba impulsada por recolocar, sigue el impulso que mas dure. De sus paraguas (T-119)
 * queda el que mas vida tiene.
 * Queda despierta (T-110).
 */
export function fusedPlant(source: Plant, target: Plant, heal = 0): Plant {
  const shooter = fuse(source.shooter, target.shooter);
  const extra = target.extraHp ? { extraHp: target.extraHp } : {};
  const maxHp = plantFullHp({ shooter, ...extra });
  const hpRatio = (source.hp + target.hp) / (plantFullHp(source) + plantFullHp(target));
  const boost = longestBoost(source, target);
  const mount = bestMount(source, target);
  return {
    kind: 'shooter',
    shooter,
    hp: healedHp(Math.min(maxHp, Math.round(maxHp * hpRatio)), maxHp, heal),
    reloadMs: target.reloadMs,
    spent: source.spent + target.spent,
    ...extra,
    ...(boost ? { boost } : {}),
    ...(mount ? { mount } : {}),
  };
}

/** Fusiona la planta de `from` sobre la de `to`: la primera deja su casilla y la segunda queda con el resultado. Es gratis. */
export function fusePlants(state: MatchState, from: Cell, to: Cell): MatchState {
  const blocker = fusionBlocker(state, from, to);
  if (blocker) {
    throw new Error(`No se puede fusionar: ${blocker}`);
  }
  const result = fusedPlant(plantAt(state, from) as Plant, plantAt(state, to) as Plant, healingOf(state.research, 'fuse'));
  const plants = state.plants.map((lane, laneIndex) =>
    lane.map((sown, col) => {
      if (laneIndex === from.lane && col === from.col) return null;
      if (laneIndex === to.lane && col === to.col) return result;
      return sown;
    }),
  );
  return { ...state, plants };
}

/**
 * Por que no se puede subir de nivel una disparadora: aun no esta desbloqueado (T-007), ya esta en el tope de la ronda
 * (T-009) o en el maximo, o el saldo no alcanza.
 */
export type LevelUpBlocker = 'locked' | 'max-level' | 'insufficient-funds';

/** Lo que ofrece el panel de una disparadora seleccionada (T-003): su nivel y lo que cuesta el siguiente. */
export interface LevelUpOffer {
  readonly level: number;
  /** Tope de nivel de la ronda (T-009). */
  readonly cap: number;
  /** En el tope: ronda (desde 0) en la que sube, o null si ya no sube mas. */
  readonly capRaisedAt: number | null;
  /** Lo que se cobra al subir: `levelUpCost`. Null en el tope. */
  readonly cost: number | null;
  /** Por cuanto se multiplica el costo de un canon: sus canones, como al infundir ("x3 = 225"). */
  readonly multiplier: number;
  /** Por que no se puede subir, o null si se puede. */
  readonly blocker: LevelUpBlocker | null;
}

/** Que pasaria al subir de nivel la disparadora de la casilla, o null si en la casilla no hay una. */
export function levelUpOffer(state: MatchState, cell: Cell): LevelUpOffer | null {
  const plant = plantAt(state, cell);
  if (!plant) return null;
  const { shooter } = plant;
  const cap = levelCap(state);
  const capped = shooter.level >= cap;
  const cost = capped ? null : levelUpCost(shooter);
  const blocker = !isUnlocked(state, 'levelUp')
    ? 'locked'
    : cost === null
      ? 'max-level'
      : canAfford(state.balance, cost)
        ? null
        : 'insufficient-funds';
  const capRaisedAt = capped ? levelCapRaisedAfter(state.outbreak, state.round.index, shooter.level) : null;
  return { level: shooter.level, cap, capRaisedAt, cost, multiplier: shooter.cannons, blocker };
}

/**
 * Sube un nivel la disparadora de la casilla y cobra su costo. Conserva su recarga: el nivel nuevo cuenta desde el
 * siguiente disparo. Si su vida maxima crece (un nivel con premio, T-035), conserva la proporcion de vida que tenia,
 * como al infundir. No modifica el estado recibido.
 */
export function levelUpPlant(state: MatchState, cell: Cell): MatchState {
  const offer = levelUpOffer(state, cell);
  if (!offer || offer.blocker || offer.cost === null) {
    throw new Error(`No se puede subir de nivel: ${offer ? offer.blocker : 'no-plant'}`);
  }
  const plant = plantAt(state, cell) as Plant;
  const shooter = levelUp(plant.shooter);
  const leveled: Plant = {
    ...awake(plant),
    shooter,
    hp: (plant.hp * plantFullHp({ ...plant, shooter })) / plantFullHp(plant),
    spent: plant.spent + offer.cost,
  };
  const plants = state.plants.map((lane, laneIndex) =>
    laneIndex === cell.lane ? lane.map((sown, col) => (col === cell.col ? leveled : sown)) : lane,
  );
  return { ...state, balance: state.balance - offer.cost, plants };
}

/**
 * Moneda gastada en lo sembrado (T-046): lo de la disparadora (`Plant.spent`) o lo que cuesta un muro o una ballesta (T-064,
 * BA-04) con las mejoras de la partida, que no cambia en ella (AR-04), o un Tirachinas con su infusion (T-111). Null en lo que no se arranca: las minas, que se gastan solas o se arrastran para infundir,
 * y el muro de hielo del invento.
 */
export function sownSpent(sown: Sown, upgrades: Upgrades): number | null {
  if (sown.kind === 'shooter') return sown.spent;
  if (sown.kind === 'crossbow') return crossbowCost(upgrades);
  if (sown.kind === 'slingshot') return slingshotSpent(sown);
  if (sown.kind === 'antiair') return COSTS.antiair;
  return sown.kind === 'wall' ? COSTS.shield : null;
}

/** Lo que devuelve arrancar algo en lo que se gasto `spent` (T-046): su parte (`UPROOT.refund`), hacia abajo (AR-03). */
export function refundOf(spent: number): number {
  return Math.floor(spent * UPROOT.refund);
}

/**
 * Lo que devolveria arrancar lo sembrado en `cell` (T-046), o desmontar la ballesta (T-064, BA-04), o null si no se puede: arrancar aun no esta desbloqueado (ni
 * lo trae un brote posterior vencido, regla 15), en la casilla no hay nada o lo que hay no se arranca (`sownSpent`). Se
 * puede siempre, tambien en el ataque (AR-05), y devuelve lo mismo este como este de vida (AR-06).
 */
export function uprootRefund(state: MatchState, cell: Cell): number | null {
  if (!isUnlocked(state, 'uproot')) return null;
  const sown = sownAt(state, cell);
  const spent = sown ? sownSpent(sown, state.upgrades) : null;
  return spent === null ? null : refundOf(spent);
}

/**
 * Arranca lo sembrado en `cell` (T-046): deja la casilla libre para sembrar en el acto y suma al saldo lo que devuelve
 * (`uprootRefund`). Los enemigos que lo mordian siguen andando en el siguiente paso, como cuando muere. No modifica el
 * estado recibido.
 */
export function uprootSown(state: MatchState, cell: Cell): MatchState {
  const refund = uprootRefund(state, cell);
  if (refund === null) throw new Error('No se puede arrancar lo de esta casilla');
  const plants = state.plants.map((lane, laneIndex) =>
    laneIndex === cell.lane ? lane.map((sown, col) => (col === cell.col ? null : sown)) : lane,
  );
  return earn({ ...state, plants }, refund);
}
