/**
 * Lo desbloqueado en cada ronda, con lo que se trae de otros brotes, el tope de nivel y quien presenta lo nuevo.
 *
 * T-116, antes en `rounds.ts`: que hay al llegar a ella (`unlockedAt`, `isUnlocked`, `availableCards`),
 * que trae de brotes ya vencidos (`carriedFeatures`), el tope de nivel (`levelCap`), que hay de nuevo que avisar (`matchUnlocks`) y
 * quien lo presenta (`unlockPresenter`). El guion y las `Feature`, en `rounds.ts`.
 */
import { LIMITS, OUTBREAKS } from '../config/balance';
import { CARDS, CARD_OF_FEATURE, withCards } from './cards';
import { isSideKind } from './gadgets';
import { cardElement, type CardId, type MatchState } from './match';
import { isMountKind } from './mounts';
import { outbreakIndex, outbreakScript, outbreaksBefore, roundCount, type OutbreakId } from './outbreaks';
import type { ElementType } from './plants';
import { researchLevelCap } from './research';
import { roundScript, type Feature, type Presenter, type RoundScript } from './rounds';

/**
 * Rondas por las que ya paso quien llega a la ronda `index` del brote: las de los brotes anteriores (B-01: lo suyo
 * llega desbloqueado) y las de este hasta la anterior a `index`.
 */
function roundsBefore(outbreak: OutbreakId, index: number): RoundScript[] {
  return [...outbreaksBefore(outbreak).flatMap((earlier) => earlier.rounds), ...outbreakScript(outbreak).rounds.slice(0, Math.max(0, index))];
}

/** Las rondas de antes y la propia `index`. */
function roundsUpTo(outbreak: OutbreakId, index: number): RoundScript[] {
  return [...roundsBefore(outbreak, index), roundScript(outbreak, index)];
}

/**
 * Lo desbloqueado al llegar a la ronda `index` del brote: lo suyo, lo de las anteriores y lo de los brotes anteriores
 * (T-018, B-01), y `carried`, lo que la partida trae de brotes posteriores ya vencidos (ES-03, `carriedFeatures`).
 */
export function unlockedAt(outbreak: OutbreakId, index: number, carried: readonly Feature[] = []): ReadonlySet<Feature> {
  return new Set([...roundsUpTo(outbreak, index).flatMap((round) => round.unlocks), ...carried]);
}

/**
 * Lo desbloqueado en la ronda en curso de la partida, con lo que trae de brotes posteriores (`MatchState.carried`) y solo de
 * las cartas que lleva (T-112). Con el jefe del brote ya vencido no se vuelve a ganar nada: lo que ensena esta desde la ronda 1 (EC-06).
 */
function unlockedNow(state: MatchState): ReadonlySet<Feature> {
  const index = state.seeds.replay ? roundCount(state.outbreak) - 1 : state.round.index;
  return withCards(unlockedAt(state.outbreak, index, state.carried), state.cards);
}

export function isUnlocked(state: MatchState, feature: Feature): boolean {
  return unlockedNow(state).has(feature);
}

/**
 * Lo que una partida del brote `outbreak` trae desbloqueado desde su ronda 1 por brotes posteriores ya vencidos (norma
 * ES-03, decidida el 22 nov 2026; T-037): lo que desbloquearon (con los de antes, B-01) y que ni este brote ni los
 * anteriores ensenan en ninguna de sus rondas. Lo que este brote ensena llega en su ronda, con su aviso y su tour, hasta que se vence a su jefe (EC-06).
 * Rejugar el brote 2 con el 3 vencido trae infundir el escudo; rejugar el 1 con el 2 vencido, el escudo entero. Cuenta lo
 * de los brotes vencidos (`defeated`, del progreso permanente), no lo que una partida a medias llego a desbloquear. El tope
 * de nivel no viaja hacia atras.
 */
export function carriedFeatures(outbreak: OutbreakId, defeated: readonly string[]): Feature[] {
  const taught = unlockedAt(outbreak, roundCount(outbreak) - 1);
  const carried = new Set<Feature>();
  for (const later of OUTBREAKS.slice(outbreakIndex(outbreak) + 1)) {
    if (!defeated.includes(later.id)) continue;
    for (const feature of unlockedAt(later.id, roundCount(later.id) - 1)) if (!taught.has(feature)) carried.add(feature);
  }
  return [...carried];
}

/** Lo que la ronda `index` desbloquea por primera vez: lo que trae su guion y no llego ya desbloqueado de antes. */
export function newFeaturesAt(outbreak: OutbreakId, index: number): Feature[] {
  const before = new Set(roundsBefore(outbreak, index).flatMap((round) => round.unlocks));
  return [...new Set(roundScript(outbreak, index).unlocks)].filter((feature) => !before.has(feature));
}

/** El ultimo tope de nivel que pusieron estas rondas, o undefined si ninguna lo puso. */
function lastLevelCap(rounds: readonly RoundScript[]): number | undefined {
  let cap: number | undefined;
  for (const round of rounds) {
    if (round.levelCap !== undefined) cap = round.levelCap;
  }
  return cap;
}

/**
 * Tope de nivel de las disparadoras en la ronda `index` del brote (T-009): el de la ultima ronda hasta ella que lo puso
 * (`levelCap`), tambien de un brote anterior (B-01), sin pasar de `LIMITS.maxLevel`.
 */
export function levelCapAt(outbreak: OutbreakId, index: number): number {
  return Math.min(lastLevelCap(roundsUpTo(outbreak, index)) ?? LIMITS.maxLevel, LIMITS.maxLevel);
}

/** Tope de nivel de las disparadoras en la ronda en curso: el del guion o, si es mas alto, el que da lo investigado (T-083). */
export function levelCap(state: MatchState): number {
  return Math.max(levelCapAt(state.outbreak, state.round.index), researchLevelCap(state.research));
}

/** Ronda (desde 0) del mismo brote en la que el tope de nivel sube por encima de `level`, o null si ninguna lo sube. */
export function levelCapRaisedAfter(outbreak: OutbreakId, index: number, level: number): number | null {
  for (let i = index + 1; i < roundCount(outbreak); i++) {
    if (levelCapAt(outbreak, i) > level) return i;
  }
  return null;
}

/**
 * Lo nuevo de la ronda `index` para el aviso que hay que aceptar (T-009, P-02): lo que desbloquea por primera vez y, si
 * cambia, el tope de nivel. En la ronda que desbloquea subir de nivel, el tope va con ello, aunque no cambie (T-067).
 * Una ronda `quiet` (la 1 del brote 1, T-010) no avisa. `floor`, el tope que da lo investigado (T-083): el aviso dice el
 * tope de verdad, y un cambio del guion que no lo cambia no se avisa.
 */
export type Unlock = { readonly kind: 'feature'; readonly feature: Feature } | { readonly kind: 'levelCap'; readonly level: number };

export function roundUnlocks(outbreak: OutbreakId, index: number, floor = 0): Unlock[] {
  const script = roundScript(outbreak, index);
  if (script.quiet) return [];
  const features = newFeaturesAt(outbreak, index);
  const unlocks: Unlock[] = features.map((feature) => ({ kind: 'feature', feature }));
  const before = lastLevelCap(roundsBefore(outbreak, index));
  const raised = script.levelCap !== undefined && (before === undefined || Math.max(before, floor) !== Math.max(script.levelCap, floor));
  if (raised || features.includes('levelUp')) {
    // T-067: subir de nivel llega en el brote 2 con el tope que ya puso el brote 1; el aviso lo dice igual.
    unlocks.push({ kind: 'levelCap', level: Math.max(levelCapAt(outbreak, index), floor) });
  }
  return unlocks;
}

/**
 * Lo nuevo de la ronda `index` de la partida, con el tope que da lo que trae investigado (`roundUnlocks`, T-083). Al
 * rejugar un brote ya vencido no hay nada que avisar: el jugador ya lo conoce (0.31.3). Lo de una carta que la partida no
 * lleva tampoco se avisa: en el primer intento de Slammer las piezas del aire aun no existen (T-122).
 */
export function matchUnlocks(state: MatchState, index: number): Unlock[] {
  if (state.seeds.replay) return [];
  return roundUnlocks(state.outbreak, index, researchLevelCap(state.research)).filter((unlock) => {
    const card = unlock.kind === 'feature' ? CARD_OF_FEATURE[unlock.feature] : null;
    return card === null || state.cards.includes(card);
  });
}

/**
 * Quien presenta lo nuevo de la ronda `index` del brote en el aviso que hay que aceptar (T-032): el que diga la ronda; si
 * no, lo que trae por primera vez (una planta o una pieza) lo presenta el de su brote o, si el brote no lo dice, el que
 * pide la historia: Boxer en el primer brote (VT-02) y Patty, que lo crea, en los demas (VT-03). Lo que no es nada nuevo
 * que sembrar (un tope de nivel mas alto) lo cuenta Boxer.
 */
export function unlockPresenter(outbreak: OutbreakId, index: number): Presenter {
  const own = roundScript(outbreak, index).presenter;
  if (own) return own;
  if (newFeaturesAt(outbreak, index).length === 0) return 'boxer';
  return outbreakScript(outbreak).presenter ?? (outbreaksBefore(outbreak).length === 0 ? 'boxer' : 'patty');
}

/** Ronda (desde 0) del brote que desbloquea `feature`, o null si ninguna de las suyas lo hace. */
export function unlockRound(outbreak: OutbreakId, feature: Feature): number | null {
  const index = outbreakScript(outbreak).rounds.findIndex((round) => round.unlocks.includes(feature));
  return index < 0 ? null : index;
}

/**
 * Lo que hay que tener desbloqueado para sembrar la carta en una casilla vacia. El escudo, para el muro (T-024, T-037); un
 * artilugio, para montarlo (T-064). Una montura (T-119) no se siembra: lo suyo es cubrir.
 */
export function sowFeature(card: CardId): Feature {
  if (card === 'shooter' || card === 'shield' || isSideKind(card) || isMountKind(card)) return card;
  return card === 'fire' ? 'fireMine' : 'iceMine';
}

/**
 * Lo que hay que tener desbloqueado para infundir el elemento en una disparadora. El escudo, desde T-037, aparte de su
 * muro: se infunde desde la ronda 5 del brote 3 (T-086; antes, la 6).
 */
export function infuseFeature(element: ElementType): Feature {
  if (element === 'shield') return 'shieldInfuse';
  return element === 'fire' ? 'fireInfuse' : 'iceInfuse';
}

/** Cartas de la bandeja: de las que lleva la partida, las que ya se pueden jugar de alguna forma (sembrar, montar, infundir o cubrir). Las bloqueadas no se ven. */
export function availableCards(state: MatchState): CardId[] {
  const unlocked = unlockedNow(state);
  return CARDS.filter((card) => {
    const element = cardElement(card);
    return unlocked.has(sowFeature(card)) || (element !== null && unlocked.has(infuseFeature(element)));
  });
}

/** Elementos que ya se pueden infundir. */
export function infusableElements(state: MatchState): ElementType[] {
  const unlocked = unlockedNow(state);
  return (['fire', 'ice', 'shield'] as const).filter((element) => unlocked.has(infuseFeature(element)));
}
