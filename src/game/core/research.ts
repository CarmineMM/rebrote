/**
 * Investigaciones (T-083): lo que Patty y Ada descubren en la mesa de investigacion del Invernadero, pagado una vez con
 * semillas (y engranajes, si los pide) y para siempre. Van por lineas (`RESEARCH_STEPS`), cada nivel una investigacion:
 * - `shooters`: las disparadoras y el vivero suben hasta el nivel 10 y, desde el tercer acto, el 15 (T-106); el 20 (0.42.0), desde el brote 15.
 * - `fuse` e `infuse` (T-105) y `coins` (T-106), las pasivas: fusionar e infundir curan, y se empieza con mas monedas.
 * - `backpack` (T-107), otra pasiva: se llevan mas inventos e ingenios a cada brote.
 * - `plantHp` y `gadgetHp` (T-128), las dos ultimas pasivas: lo que se siembra y lo que se monta tiene mas vida (`sownHp.ts`).
 * - `throttle` (T-106): A toda marcha, el poder, que se lleva al brote como un invento (`throttle.ts`).
 * - `slingshot` (T-113): hacer el Tirachinas, tapado hasta vencer a Sasser. Sus mejoras van aparte (`slingshotUpgrades.ts`).
 *
 * La mesa se abre con el Taller, al vencer a Melissa (`RESEARCH`), y cada investigacion pide su brote vencido (`after`).
 * Las reglas son puras, como las de la tienda (`shop.ts`): reciben lo que tiene el jugador y devuelven lo nuevo, o lo mismo
 * si no se puede (dos clics seguidos nunca cobran dos veces).
 */
import { OUTBREAKS, POWERS, RESEARCH } from '../config/balance';
import type { OutbreakId } from './outbreaks';

export type ResearchId = keyof typeof RESEARCH;

export const RESEARCH_IDS = Object.keys(RESEARCH) as readonly ResearchId[];

/** Lo que mira y cambia la mesa: las semillas, los engranajes, los brotes vencidos y lo investigado. Es parte del progreso permanente. */
export interface ResearchWallet {
  readonly seeds: number;
  readonly gears: number;
  readonly defeated: readonly string[];
  /** Lo investigado, en el orden en que se investigo. */
  readonly research: readonly ResearchId[];
}

/** Nada investigado: el de quien empieza. */
export const NO_RESEARCH: readonly ResearchId[] = [];

/**
 * El brote que hay que vencer para poder investigar `id`: el suyo (`after`) o el que va en su numero (`afterNumber`, 0.42.1). Null si ese
 * brote aun no esta en el juego: no se puede investigar.
 */
export function researchOpener(id: ResearchId, outbreaks: readonly { readonly id: OutbreakId }[] = OUTBREAKS): OutbreakId | null {
  const step = RESEARCH[id];
  return 'after' in step ? step.after : (outbreaks[step.afterNumber - 1]?.id ?? null);
}

/** ¿Se vencio ya el brote que abre `id`? */
function isOpened(defeated: readonly string[], id: ResearchId): boolean {
  const opener = researchOpener(id);
  return opener !== null && defeated.includes(opener);
}

/** ¿Esta la mesa en el Invernadero? Con el Taller: Melissa ya vencida. */
export function isResearchTableOpen(defeated: readonly string[]): boolean {
  return RESEARCH_IDS.some((id) => isOpened(defeated, id));
}

/** ¿Ya se investigo `id`? */
export function isResearched(research: readonly ResearchId[], id: ResearchId): boolean {
  return research.includes(id);
}

/** Engranajes que pide `id`, ademas de las semillas (o solos, la vida de los artilugios, T-128): A toda marcha (T-106), las disparadoras hasta el 20 (0.42.0), la mochila de 4 y las monedas de inicio desde el nivel 5 (T-107). */
export function researchGears(id: ResearchId): number {
  const step = RESEARCH[id];
  return 'gears' in step ? step.gears : 0;
}

/**
 * Por que no se puede investigar `id`: ya esta, le falta el nivel anterior (`needs`) o vencer a su jefe (`researchOpener`), o faltan
 * semillas o, con ellas, engranajes.
 */
export type ResearchBlocker = 'done' | 'locked' | 'seeds' | 'gears';

export function researchBlocker(wallet: ResearchWallet, id: ResearchId): ResearchBlocker | null {
  if (isResearched(wallet.research, id)) return 'done';
  const step = RESEARCH[id];
  if (!isOpened(wallet.defeated, id)) return 'locked';
  if ('needs' in step && !isResearched(wallet.research, step.needs)) return 'locked';
  if (wallet.seeds < step.price) return 'seeds';
  return wallet.gears < researchGears(id) ? 'gears' : null;
}

/** Investiga `id`: descuenta su precio, en semillas y engranajes, y lo apunta. Si no se puede, devuelve lo mismo. */
export function doResearch<W extends ResearchWallet>(wallet: W, id: ResearchId): W {
  if (researchBlocker(wallet, id) !== null) return wallet;
  return { ...wallet, seeds: wallet.seeds - RESEARCH[id].price, gears: wallet.gears - researchGears(id), research: [...wallet.research, id] };
}

/** Las lineas de la mesa: las investigaciones de cada una, un nivel cada una, en orden. */
export const RESEARCH_STEPS = {
  shooters: ['level10', 'level15', 'level20'],
  fuse: ['fuseHeal1', 'fuseHeal2'],
  infuse: ['infuseHeal1', 'infuseHeal2'],
  coins: [
    'startCoins1',
    'startCoins2',
    'startCoins3',
    'startCoins4',
    'startCoins5',
    'startCoins6',
    'startCoins7',
    'startCoins8',
    'startCoins9',
    'startCoins10',
    'startCoins11',
    'startCoins12',
    'startCoins13',
    'startCoins14',
    'startCoins15',
    'startCoins16',
    'startCoins17',
    'startCoins18',
    'startCoins19',
    'startCoins20',
  ],
  backpack: ['backpack1', 'backpack2'],
  plantHp: ['plantHp1', 'plantHp2', 'plantHp3', 'plantHp4', 'plantHp5'],
  gadgetHp: ['gadgetHp1', 'gadgetHp2', 'gadgetHp3', 'gadgetHp4', 'gadgetHp5'],
  throttle: ['fullThrottle1', 'fullThrottle2', 'fullThrottle3', 'fullThrottle4', 'fullThrottle5'],
  slingshot: ['slingshot'],
} as const satisfies Record<string, readonly ResearchId[]>;

export type ResearchTrack = keyof typeof RESEARCH_STEPS;

/** Lo que cura con una investigacion pasiva (T-105). */
export type HealingAct = 'fuse' | 'infuse';

/** Nivel de la linea `track`: cuantas de sus investigaciones se hicieron, en orden. 0 sin ninguna. */
export function researchLevel(research: readonly ResearchId[], track: ResearchTrack): number {
  const steps: readonly ResearchId[] = RESEARCH_STEPS[track];
  const missing = steps.findIndex((id) => !isResearched(research, id));
  return missing < 0 ? steps.length : missing;
}

/** La siguiente investigacion de la linea `track`, o null si estan todas. */
export function nextResearch(research: readonly ResearchId[], track: ResearchTrack): ResearchId | null {
  const steps: readonly ResearchId[] = RESEARCH_STEPS[track];
  return steps[researchLevel(research, track)] ?? null;
}

/**
 * El tope de nivel que da lo investigado (`level10`, 10; `level15`, 15; `level20`, 20), o 0 sin nada. El de cada ronda nunca baja de el
 * (`levelCap`, en `unlocks.ts`), en cualquier brote.
 */
export function researchLevelCap(research: readonly ResearchId[]): number {
  const level = researchLevel(research, 'shooters');
  return level === 0 ? 0 : RESEARCH[RESEARCH_STEPS.shooters[level - 1]].levelCap;
}

/** Lo que cura `act` con lo investigado, en fraccion de la vida entera de la planta que queda. 0 sin investigar. */
export function healingOf(research: readonly ResearchId[], act: HealingAct): number {
  const level = researchLevel(research, act);
  return level === 0 ? 0 : RESEARCH[RESEARCH_STEPS[act][level - 1]].heal;
}

/** Monedas de mas con las que empieza una partida (T-106), en cualquier brote. 0 sin investigar. */
export function startingCoins(research: readonly ResearchId[]): number {
  const level = researchLevel(research, 'coins');
  return level === 0 ? 0 : RESEARCH[RESEARCH_STEPS.coins[level - 1]].coins;
}

/** Las lineas que dan vida (T-128): a lo que se siembra y a lo que se monta. */
export type HpTrack = 'plantHp' | 'gadgetHp';

/** La vida de mas que da la linea `track`. 0 sin investigar. */
export function researchHp(research: readonly ResearchId[], track: HpTrack): number {
  const level = researchLevel(research, track);
  return level === 0 ? 0 : RESEARCH[RESEARCH_STEPS[track][level - 1]].hp;
}

/** Cuantos se llevan a un brote, entre inventos, ingenios y A toda marcha (O-02): 2 y, con la mochila (T-107), 3 o 4. */
export function carryLimit(research: readonly ResearchId[]): number {
  const level = researchLevel(research, 'backpack');
  return level === 0 ? POWERS.maxCarried : RESEARCH[RESEARCH_STEPS.backpack[level - 1]].carry;
}

/** ¿Es una lista de investigaciones que existe? Sin repetidas. */
export function isResearchList(value: unknown): value is readonly ResearchId[] {
  return (
    Array.isArray(value) &&
    value.every((id) => typeof id === 'string' && (RESEARCH_IDS as readonly string[]).includes(id)) &&
    new Set(value).size === value.length
  );
}

/** Lo investigado de lo guardado: lo que existe, sin repetidas. Lo que no se entiende, nada. */
export function sanitizeResearch(value: unknown): readonly ResearchId[] {
  if (!Array.isArray(value)) return NO_RESEARCH;
  return RESEARCH_IDS.filter((id) => value.includes(id));
}
