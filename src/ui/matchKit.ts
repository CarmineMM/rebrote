/**
 * Lo que lleva una partida nueva: lo que tiene el jugador en su progreso o, en desarrollo, lo que digan los atajos de la direccion.
 *
 * T-116, antes en `App.tsx`. Los atajos: `?brote=`, `?poderes=`, `?nivelbase=`, `?taller=`, `?tirachinas=`, `?antiaerea=`, `?paraguas=`, `?refugio=`, `?traca=` e `?intento=`.
 */
import { newMatchCards } from '../game/cardChoice';
import { antiairFromParam } from '../game/core/antiairLevels';
import { baseLevelFromParam } from '../game/core/baseLevel';
import { ownedCards } from '../game/core/cards';
import { firecrackerFromParam } from '../game/core/firecracker';
import { barredIn, kitRules, trialStageFromParam, withLent, type KitRules } from '../game/core/outbreakKit';
import { FIRST_OUTBREAK, outbreakFromParam, outbreakScript, outbreaksBefore, type OutbreakId } from '../game/core/outbreaks';
import { powersFromParam } from '../game/core/powers';
import { matchJobs, refugeCountFromParam } from '../game/core/refuge';
import { ownedSoFar } from '../game/core/route';
import { carriedLoadout, ownedLevel } from '../game/core/shop';
import { ownsSlingshot } from '../game/core/slingshotUpgrades';
import { umbrellaFromParam } from '../game/core/umbrellaLevels';
import { upgradesFromParam } from '../game/core/workshop';
import type { CardId } from '../game/core/match';
import type { MatchRequest } from '../game/EventBus';
import type { Progress } from '../game/progress';

/**
 * Solo en desarrollo (T-024): con `?brote=2` en la direccion, "Nueva partida" empieza ese brote, tambien uno en
 * preparacion que la ruta aun no deja elegir (el brote 2 hasta T-026). Con la tecla N se salta a la ronda siguiente.
 */
export const DEV_OUTBREAK = import.meta.env.DEV ? outbreakFromParam(new URLSearchParams(window.location.search).get('brote')) : null;

/**
 * Solo en desarrollo (T-021): con `?poderes=granada,muro:10` en la direccion, las partidas nuevas traen esos poderes, con
 * ese nivel (T-022; sin el, el 1), o ninguno con `?poderes=` vacio, en vez de los comprados que eligio el jugador.
 */
const DEV_POWERS = import.meta.env.DEV ? powersFromParam(new URLSearchParams(window.location.search).get('poderes')) : null;

/**
 * Solo en desarrollo (T-023): con `?nivelbase=5` en la direccion, las disparadoras de las partidas nuevas nacen en ese
 * nivel base, en vez del comprado por el jugador.
 */
const DEV_BASE_LEVEL = import.meta.env.DEV ? baseLevelFromParam(new URLSearchParams(window.location.search).get('nivelbase')) : null;

/** Solo en desarrollo (T-073): con `?taller=3,5`, las ballestas de las partidas nuevas llevan esos pasos de la cuerda y del virote. */
const DEV_UPGRADES = import.meta.env.DEV ? upgradesFromParam(new URLSearchParams(window.location.search).get('taller')) : null;

/**
 * Solo en desarrollo (T-111): con `?tirachinas=2,3`, las partidas nuevas llevan el Tirachinas aunque el jugador no lo tenga, con esos pasos
 * de la horquilla y de la liana; `?tirachinas=0,0`, sin mejorar.
 */
const DEV_SLINGSHOT = import.meta.env.DEV ? upgradesFromParam(new URLSearchParams(window.location.search).get('tirachinas'), 'slingshot') : null;

/** Solo en desarrollo (T-118): con `?antiaerea=5`, las partidas nuevas llevan la antiaerea en ese nivel, del 1 al 10, aunque no haya llegado al brote 12, que la ensena. */
const DEV_ANTIAIR = import.meta.env.DEV ? antiairFromParam(new URLSearchParams(window.location.search).get('antiaerea')) : null;

/** Solo en desarrollo (T-119): con `?paraguas=3`, las partidas nuevas llevan el paraguas en ese nivel, del 1 al 5, aunque no haya llegado al brote 12, que lo ensena. */
const DEV_UMBRELLA = import.meta.env.DEV ? umbrellaFromParam(new URLSearchParams(window.location.search).get('paraguas')) : null;

/** ¿Tiene el Tirachinas? Hecho en la mesa de investigacion (T-113) o, en desarrollo, con `?tirachinas=`. */
const hasSlingshot = (progress: Progress) => DEV_SLINGSHOT !== null || ownsSlingshot(progress.research);
/** Solo en desarrollo (T-122): con `?intento=revancha` o `?intento=primero`, el brote con prueba (el 12) va como en ese momento, pase lo que pase en el progreso. */
const DEV_STAGE = import.meta.env.DEV ? trialStageFromParam(new URLSearchParams(window.location.search).get('intento')) : null;

/**
 * Las cartas que tiene el jugador (T-112). Con `outbreak`, las que tiene al llegar a el: tambien las de los brotes de antes, que en desarrollo
 * (`?brote=`) pueden estar sin vencer.
 */
export const cardsOf = (progress: Progress, outbreak: OutbreakId = FIRST_OUTBREAK) => {
  const { features } = ownedSoFar([...progress.defeated, ...outbreaksBefore(outbreak).map((earlier) => earlier.id)]);
  const dev = [...(DEV_ANTIAIR === null ? [] : (['antiair'] as const)), ...(DEV_UMBRELLA === null ? [] : (['umbrella'] as const))];
  return ownedCards(new Set([...features, ...dev]), hasSlingshot(progress));
};

/** Lo que manda un brote sobre lo que se lleva (T-122). */
const rulesOf = (progress: Progress, outbreak: OutbreakId): KitRules => {
  const { trial } = outbreakScript(outbreak);
  if (!DEV_STAGE || !trial) return kitRules(outbreak, progress.defeated, progress.story);
  return kitRules(outbreak, progress.defeated.filter((id) => id !== outbreak), DEV_STAGE === 'rematch' ? [trial.after] : []);
};

/** Lo que el panel de antes de un brote necesita saber de las cartas: cuales tiene el jugador y que manda el brote. */
export interface OutbreakCards {
  readonly cards: readonly CardId[];
  readonly rules: KitRules;
}
export const outbreakCards = (progress: Progress, outbreak: OutbreakId): OutbreakCards => {
  const rules = rulesOf(progress, outbreak);
  // Lo que ya es suyo no se le presta (en desarrollo, la traca con `?traca=`).
  return { cards: cardsOf(progress, outbreak), rules: { ...rules, lent: rules.lent.filter((id) => ownedLevel(progress, id) === null) } };
};

/** Donde no se puede llevar el Tirachinas ahora mismo, o null: lo avisa su hoja de la mesa (T-122, PZ-05). En desarrollo cuenta el brote de `?brote=`. */
export const slingshotAway = (progress: Progress) => {
  const { stage, barred } = DEV_OUTBREAK ? rulesOf(progress, DEV_OUTBREAK) : { stage: null, barred: [] };
  return DEV_OUTBREAK && stage && barred.includes('slingshot') ? { outbreak: DEV_OUTBREAK, stage } : barredIn('slingshot', progress.defeated, progress.story);
};

/** Solo en desarrollo (T-077): con `?refugio=11`, el Refugio del jugador tiene como poco 11 supervivientes (`devRefuge`). */
export const DEV_REFUGE = import.meta.env.DEV ? refugeCountFromParam(new URLSearchParams(window.location.search).get('refugio')) : null;

/** Solo en desarrollo (T-120): con `?traca=3`, el jugador tiene la traca de Ada en ese nivel como poco, del 1 al 5, sin vencer a Slammer (`devFirecracker`). */
export const DEV_FIRECRACKER = import.meta.env.DEV ? firecrackerFromParam(new URLSearchParams(window.location.search).get('traca')) : null;

/**
 * Lo que trae del Invernadero una partida nueva: los poderes comprados que el jugador eligio (T-022), el nivel base (T-023), las mejoras del
 * Taller (T-073), el Tirachinas (T-113), sus cartas (T-112), el reparto del Refugio (T-075) y lo investigado (T-083). En desarrollo, los
 * atajos mandan sobre lo suyo, pero no sobre lo que el brote no deja llevar (T-122). Dice tambien si es el primer intento, el de la derrota obligada (T-124). `picked`, las cartas del panel de ese brote.
 */
export function newMatchKit(progress: Progress, outbreak: OutbreakId = FIRST_OUTBREAK, picked?: readonly CardId[]): Omit<MatchRequest, 'outbreak' | 'resume' | 'pendingUnlock'> {
  const { cards, rules } = outbreakCards(progress, outbreak);
  return {
    loadout: withLent(DEV_POWERS ?? carriedLoadout(progress), rules.lent, rules.absent),
    baseLevel: DEV_BASE_LEVEL ?? progress.baseLevel,
    upgrades: { ...(DEV_UPGRADES ?? progress.upgrades), ...DEV_SLINGSHOT, ...(DEV_ANTIAIR !== null && { antiair: DEV_ANTIAIR - 1 }), ...(DEV_UMBRELLA !== null && { umbrella: DEV_UMBRELLA - 1 }) },
    slingshot: hasSlingshot(progress),
    antiair: DEV_ANTIAIR !== null,
    umbrella: DEV_UMBRELLA !== null,
    cards: newMatchCards(cards, rules, picked),
    jobs: matchJobs(progress.refuge),
    research: progress.research,
    firstTry: rules.stage === 'first',
  };
}
