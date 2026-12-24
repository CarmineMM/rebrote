/**
 * Investigaciones (T-083): lo que Patty y Ada descubren en la mesa de investigacion del Invernadero, pagado una vez con
 * semillas y para siempre. Hoy, `level10`: las disparadoras suben hasta el nivel 10 en todas las partidas y el vivero pasa
 * del nivel base 5. Desde T-105, tambien las pasivas (`HEALING_RESEARCH`): fusionar e infundir curan, en dos niveles, sin equipar nada.
 *
 * La mesa se abre con el Taller, al vencer a Melissa (`RESEARCH`), y cada investigacion pide su brote vencido (`after`).
 * Las reglas son puras, como las de la tienda (`shop.ts`): reciben lo que tiene el jugador y devuelven lo nuevo, o lo mismo
 * si no se puede (dos clics seguidos nunca cobran dos veces).
 */
import { RESEARCH } from '../config/balance';

export type ResearchId = keyof typeof RESEARCH;

export const RESEARCH_IDS = Object.keys(RESEARCH) as readonly ResearchId[];

/** Lo que mira y cambia la mesa: las semillas, los brotes vencidos y lo investigado. Es parte del progreso permanente. */
export interface ResearchWallet {
  readonly seeds: number;
  readonly defeated: readonly string[];
  /** Lo investigado, en el orden en que se investigo. */
  readonly research: readonly ResearchId[];
}

/** Nada investigado: el de quien empieza. */
export const NO_RESEARCH: readonly ResearchId[] = [];

/** ¿Esta la mesa en el Invernadero? Con el Taller: Melissa ya vencida. */
export function isResearchTableOpen(defeated: readonly string[]): boolean {
  return RESEARCH_IDS.some((id) => defeated.includes(RESEARCH[id].after));
}

/** ¿Ya se investigo `id`? */
export function isResearched(research: readonly ResearchId[], id: ResearchId): boolean {
  return research.includes(id);
}

/** Por que no se puede investigar `id`: ya esta, su brote aun no se vencio, le falta su nivel anterior (`needs`) o faltan semillas. */
export type ResearchBlocker = 'done' | 'locked' | 'seeds';

export function researchBlocker(wallet: ResearchWallet, id: ResearchId): ResearchBlocker | null {
  if (isResearched(wallet.research, id)) return 'done';
  const step = RESEARCH[id];
  if (!wallet.defeated.includes(step.after)) return 'locked';
  if ('needs' in step && !isResearched(wallet.research, step.needs)) return 'locked';
  return wallet.seeds < RESEARCH[id].price ? 'seeds' : null;
}

/** Investiga `id`: descuenta su precio y lo apunta. Si no se puede, devuelve lo mismo. */
export function doResearch<W extends ResearchWallet>(wallet: W, id: ResearchId): W {
  if (researchBlocker(wallet, id) !== null) return wallet;
  return { ...wallet, seeds: wallet.seeds - RESEARCH[id].price, research: [...wallet.research, id] };
}

/**
 * El tope de nivel que da lo investigado (`level10`: 10), o 0 sin nada. El de cada ronda nunca baja de el (`levelCap`, en
 * `rounds.ts`), en cualquier brote.
 */
export function researchLevelCap(research: readonly ResearchId[]): number {
  return isResearched(research, 'level10') ? RESEARCH.level10.levelCap : 0;
}

/** Lo que cura con una investigacion pasiva (T-105). */
export type HealingAct = 'fuse' | 'infuse';

type HealingId = Exclude<ResearchId, 'level10'>;

/** Los niveles de cada pasiva, en orden. */
export const HEALING_RESEARCH: Readonly<Record<HealingAct, readonly HealingId[]>> = {
  fuse: ['fuseHeal1', 'fuseHeal2'],
  infuse: ['infuseHeal1', 'infuseHeal2'],
};

/** Nivel de la pasiva `act`: 0 sin investigar. */
export function healingLevel(research: readonly ResearchId[], act: HealingAct): number {
  const steps = HEALING_RESEARCH[act];
  const missing = steps.findIndex((id) => !isResearched(research, id));
  return missing < 0 ? steps.length : missing;
}

/** Lo que cura `act` con lo investigado, en fraccion de la vida entera de la planta que queda. 0 sin investigar. */
export function healingOf(research: readonly ResearchId[], act: HealingAct): number {
  const level = healingLevel(research, act);
  return level === 0 ? 0 : RESEARCH[HEALING_RESEARCH[act][level - 1]].heal;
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
