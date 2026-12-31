/**
 * Progreso permanente (T-017, ADR-0014): lo que el jugador no pierde al acabar una partida. Hoy, los brotes cuyo jefe ya
 * vencio, las secuencias de la historia que ya vio (T-031), sus semillas (T-020) y los poderes que compro en la tienda,
 * con su nivel y los que lleva al siguiente brote (T-022), y el nivel base de la disparadora (T-023).
 *
 * Desde T-066 cuenta tambien los regalos de consuelo recibidos por perder contra un jefe, desde T-073 los engranajes y
 * las mejoras compradas en el Taller de Ada, y desde T-075 el Refugio: sus supervivientes, su sitio, sus oficios y el cesto
 * del semillero; desde T-076, con los encontrados fuera en cada brote y quien es nuevo, desde T-077, la caja del banco del
 * taller, y desde T-083, lo investigado en la mesa de Patty y Ada. Desde 0.30.3, las derrotas seguidas en cada brote y
 * donde ya ayudaron Patty y Boxer (`core/friendsHelp.ts`).
 *
 * Es de cada jugador (T-034, ADR-0018): va en el hueco `progreso` de su perfil, aparte de la partida guardada
 * (`save.ts`). Ganar, perder o empezar una partida nueva no lo toca; se pierde al borrar el jugador.
 *
 * Mientras el juego este en desarrollo no hay migraciones (ADR-0014, regla 11 de `CLAUDE.md`): si cambia la forma de
 * `Progress`, se sube `PROGRESS_VERSION` y lo guardado con otra version se descarta.
 */
import { SEEDS } from './config/balance';
import type { DeviceId, InventionId, PowerId } from './core/powers';
import { NO_BASE_LEVEL, baseLevelReach, buyBaseLevel, sanitizeBaseLevel } from './core/baseLevel';
import { addGears, isWorkshopOpen, sanitizeGears } from './core/gears';
import type { MatchState } from './core/match';
import { welcomeFinds } from './core/finds';
import {
  REFUGE_STORY,
  addPost,
  collectBasket,
  collectBox,
  fillBasket,
  fillBox,
  growRoom,
  moveSurvivor,
  openRefuge,
  refugeWithAtLeast,
  sanitizeRefuge,
  seeRefuge,
  sendAway,
  type FarewellGift,
  type Place,
  type Refuge,
  type RefugeWallet,
  type Spot,
  type TradeId,
} from './core/refuge';
import { NO_RESEARCH, sanitizeResearch, type ResearchId, type ResearchWallet } from './core/research';
import { addSeeds, settleSeeds, type SeedPayout } from './core/seeds';
import { buyPower, investigate, sanitizeCarried, sanitizeOwned, toggleCarried, upgradePower, type Devices, type Wallet } from './core/shop';
import { upgradeAntiair } from './core/antiairLevels';
import { upgradeUmbrella } from './core/umbrellaLevels';
import { buySlingshotUpgrade, withoutOrphans } from './core/slingshotUpgrades';
import { NO_UPGRADES, UPGRADE_IDS, buildDevice, buyUpgrade, giveDevice, sanitizeDevices, sanitizeUpgrades, upgradeDevice, upgradeStep, type SlingshotUpgradeId, type WorkshopUpgradeId, type Upgrades, type WorkshopWallet } from './core/workshop';
import { profiles } from './profiles';
import type { SaveStore } from './storage';

export const PROGRESS_KEY = 'progreso';

/**
 * Sube cuando cambia la forma de `Progress` (un campo nuevo, otro significado). Lo de otra version se descarta.
 * 2 (T-031): las secuencias de la historia vistas (`story`).
 * 3 (T-020): las semillas (`seeds`).
 * 4 (T-022): los poderes comprados con su nivel (`powers`) y los que se llevan (`carried`).
 * 5 (T-023): el nivel base de la disparadora (`baseLevel`).
 * 6 (T-066): los regalos de consuelo recibidos en cada brote (`gifts`).
 * 7 (T-073): los engranajes (`gears`) y las mejoras del Taller de Ada (`upgrades`).
 * 8 (T-075): el Refugio (`refuge`).
 * 9 (T-076): en el Refugio, los encontrados en cada brote (`found`) y quien es nuevo (`fresh` y `unseen`).
 * 10 (T-077): en el Refugio, la caja del banco del taller (`box`).
 * 11 (T-083): lo investigado en la mesa (`research`); el nivel base llega hasta el 10.
 * 12 (T-081): los ingenios de Ada fabricados en su Taller (`devices`), que tambien se pueden llevar (`carried`).
 * 13 (0.30.3): las derrotas seguidas en cada brote (`losses`) y donde ya ayudaron Patty y Boxer (`helped`).
 * 14 (0.30.24): los brotes que ya se volvieron a ganar (`replayed`).
 * 15 (0.31.0): los ingenios de Ada, con su nivel (`devices`).
 */
export const PROGRESS_VERSION = 15;

/**
 * Las semillas, los poderes y los que se llevan son lo que la tienda mira y cambia (`Wallet`, `core/shop.ts`); los
 * engranajes y las mejoras, lo que mira y cambia el Taller de Ada (`WorkshopWallet`, `core/workshop.ts`); las semillas, los
 * engranajes y el Refugio, lo que mira y cambia el Refugio (`RefugeWallet`, `core/refuge.ts`).
 */
export interface Progress extends Wallet, WorkshopWallet, RefugeWallet, ResearchWallet {
  /**
   * Brotes cuyo jefe se vencio al menos una vez, en el orden en que se vencieron por primera vez, por su nombre (`id` en
   * `OUTBREAKS`, T-018: el de su jefe).
   */
  readonly defeated: readonly string[];
  /**
   * Brotes que, ya vencidos, se volvieron a ganar al menos una vez (0.30.24), en orden: desde el 5, la primera repeticion da
   * mas que las siguientes (`core/replayReward.ts`).
   */
  readonly replayed: readonly string[];
  /**
   * Secuencias de viñetas de la historia que ya vio, acabadas o saltadas (T-031, ADR-0019), por su nombre (`StoryId` de
   * `src/ui/story/stories.ts`), en el orden en que se vieron. Una vista no vuelve a salir sola.
   */
  readonly story: readonly string[];
  /** Semillas (T-020): lo cobrado al acabar cada partida, menos lo gastado en la tienda (T-022). Entero, de 0 a `SEEDS.maxBalance`. */
  readonly seeds: number;
  /** Inventos fabricados en el Laboratorio de Patty (T-022) y su nivel, del 1 al maximo. */
  readonly powers: Readonly<Partial<Record<InventionId, number>>>;
  /** Ingenios de Ada fabricados en su Taller con engranajes (T-081) y su nivel (0.31.0). */
  readonly devices: Devices;
  /**
   * Los que se llevan al siguiente brote (T-022, T-04), inventos e ingenios (T-081, IG-04): de los que tiene, en el orden del
   * panel y como mucho dos (O-02).
   */
  readonly carried: readonly PowerId[];
  /**
   * Nivel base de la disparadora (T-023), del 1 al `BASE_LEVEL.max`: el nivel con el que nace toda disparadora sembrada en
   * una partida nueva (`core/baseLevel.ts`). 1 sin comprar nada.
   */
  readonly baseLevel: number;
  /**
   * Lo investigado en la mesa de Patty y Ada (T-083), en el orden en que se investigo: con `level10`, el tope de nivel de
   * toda partida sube al 10 y el nivel base pasa del 5. Se copia a cada partida nueva.
   */
  readonly research: readonly ResearchId[];
  /**
   * Regalos de consuelo recibidos (T-066) por perder la pelea final de cada brote, por su nombre (`id` en `OUTBREAKS`): dice
   * cual toca la siguiente vez (`defeatGifts`). Un brote sin regalos recibidos no sale.
   */
  readonly gifts: Readonly<Record<string, number>>;
  /**
   * Derrotas seguidas en cada brote que cuentan para la ayuda de Patty y Boxer (0.30.3, `countsForHelp`), por su nombre.
   * Ganar el brote o recibir la ayuda las borra; un brote sin ninguna no sale.
   */
  readonly losses: Readonly<Record<string, number>>;
  /**
   * Brotes donde Patty y Boxer ya ayudaron (0.30.3), en orden: no vuelven a hacerlo, y con `FRIENDS_HELP.maxTimes` ya no
   * ayudan en ninguno (0.30.4).
   */
  readonly helped: readonly string[];
  /** Engranajes (T-073): lo cobrado al vencer brotes con el Taller abierto, menos lo gastado en el. Entero, de 0 a `GEARS.maxBalance`. */
  readonly gears: number;
  /** Pasos comprados de cada mejora del Taller de Ada (T-073) y del Tirachinas (T-113), y niveles de mas de la antiaerea (T-118); la que no sale, sin comprar. Se copian a cada partida nueva. */
  readonly upgrades: Upgrades;
  /**
   * El Refugio (T-075): null hasta acabar (o saltar) las viñetas de "Ada confia" (`REFUGE_STORY`), que lo abren con los
   * supervivientes de Ada. Su reparto se copia a cada partida nueva.
   */
  readonly refuge: Refuge | null;
}

export const emptyProgress = (): Progress => ({
  defeated: [],
  replayed: [],
  story: [],
  seeds: 0,
  powers: {},
  devices: {},
  carried: [],
  baseLevel: NO_BASE_LEVEL,
  research: NO_RESEARCH,
  gifts: {},
  losses: {},
  helped: [],
  gears: 0,
  upgrades: NO_UPGRADES,
  refuge: null,
});

/** Mayor numero de regalos de consuelo, o de derrotas seguidas, que se guarda por brote: ningun jefe tiene tantos. */
const MAX_GIFTS = 99;

// ---------------------------------------------------------------------------
// Reglas

/** El jefe del brote `id` ya se vencio alguna vez. */
export function isOutbreakDefeated(progress: Progress, id: string): boolean {
  return progress.defeated.includes(id);
}

/** Apunta el jefe del brote `id` como vencido. Si ya lo estaba, devuelve el mismo progreso. */
export function recordDefeat(progress: Progress, id: string): Progress {
  return isOutbreakDefeated(progress, id) ? progress : { ...progress, defeated: [...progress.defeated, id] };
}

/** Apunta que el brote `id`, ya vencido, se volvio a ganar (0.30.24). Si ya lo estaba, devuelve el mismo progreso. */
export function recordReplayWin(progress: Progress, id: string): Progress {
  return progress.replayed.includes(id) ? progress : { ...progress, replayed: [...progress.replayed, id] };
}

/** Ya vio la secuencia `id` de la historia (T-031). */
export function hasSeenStory(progress: Progress, id: string): boolean {
  return progress.story.includes(id);
}

/**
 * Apunta la secuencia `id` de la historia como vista. Si es "Ada confia" (`REFUGE_STORY`, T-075) y el Refugio aun no esta
 * abierto, lo abre con los supervivientes de Ada en la misma escritura. Si ya estaba vista, devuelve el mismo progreso.
 */
export function recordStory(progress: Progress, id: string): Progress {
  if (hasSeenStory(progress, id)) return progress;
  const refuge = id === REFUGE_STORY && progress.refuge === null ? openRefuge() : progress.refuge;
  return { ...progress, story: [...progress.story, id], refuge };
}

/** Regalos de consuelo que ya recibio en el brote `id` (T-066). */
export function giftsReceived(progress: Progress, id: string): number {
  return progress.gifts[id] ?? 0;
}

/**
 * Apunta como acaba una partida (T-020): suma las semillas cobradas y, si gano, el jefe de su brote (`won`, su `id`); si
 * entre ellas iba un regalo de consuelo (T-066), uno mas recibido en su brote (`gift`, su `id`); los engranajes de la
 * victoria (T-073); y lo que el semillero echo al cesto del Refugio (`seedbed`, T-075) y el banco del taller a su caja
 * (`bench`, T-077). Sin nada que apuntar devuelve el mismo progreso.
 */
export function recordMatchEnd(progress: Progress, won: string | null, seeds: number, gift: string | null = null, gears = 0, seedbed = 0, bench = 0): Progress {
  const defeated = won === null ? progress : recordDefeat(progress, won);
  const gifted = gift === null ? defeated : { ...defeated, gifts: { ...defeated.gifts, [gift]: Math.min(MAX_GIFTS, giftsReceived(defeated, gift) + 1) } };
  const balance = addSeeds(gifted.seeds, seeds);
  const seeded = balance === gifted.seeds ? gifted : { ...gifted, seeds: balance };
  const geared = addGears(seeded.gears, gears);
  const withGears = geared === seeded.gears ? seeded : { ...seeded, gears: geared };
  const refuge = withGears.refuge ? fillBox(fillBasket(withGears.refuge, seedbed), bench) : null;
  return refuge === withGears.refuge ? withGears : { ...withGears, refuge };
}

/** Derrotas seguidas que cuentan para la ayuda de Patty y Boxer en el brote `id` (0.30.3). */
export function lossStreak(progress: Progress, id: string): number {
  return progress.losses[id] ?? 0;
}

/**
 * Apunta en las derrotas seguidas como acabo una partida de `outbreak` (0.30.3): ganarla o recibir la ayuda las borra, y
 * una derrota que cuenta (`countsForHelp`) suma una; las demas no las tocan. Si da la ayuda, el brote queda ayudado. Sin
 * nada que cambiar devuelve el mismo progreso.
 */
export function recordLossStreak(progress: Progress, outbreak: string, payout: Pick<SeedPayout, 'won' | 'help' | 'countsForHelp'>): Progress {
  if (payout.help) {
    const helped = progress.helped.includes(outbreak) ? progress.helped : [...progress.helped, outbreak];
    return { ...progress, losses: without(progress.losses, outbreak), helped };
  }
  if (payout.won) return outbreak in progress.losses ? { ...progress, losses: without(progress.losses, outbreak) } : progress;
  if (!payout.countsForHelp) return progress;
  return { ...progress, losses: { ...progress.losses, [outbreak]: Math.min(MAX_GIFTS, lossStreak(progress, outbreak) + 1) } };
}

/** Una copia de `record` sin la clave `key`. */
function without(record: Readonly<Record<string, number>>, key: string): Record<string, number> {
  return Object.fromEntries(Object.entries(record).filter(([id]) => id !== key));
}

/**
 * Apunta el cobro de una partida acabada en el brote `outbreak` (T-020): lo de `recordMatchEnd`, las derrotas seguidas
 * (`recordLossStreak`, 0.30.3), si se volvio a ganar (`recordReplayWin`, 0.30.24) y, si al ganar llega gente al Refugio (T-076), la hace entrar (o esperar de camino) y suma
 * el encontrado a los de su brote.
 */
export function recordPayout(progress: Progress, outbreak: string, payout: SeedPayout): Progress {
  const ended = recordLossStreak(
    recordMatchEnd(payout.won && payout.replay ? recordReplayWin(progress, outbreak) : progress, payout.won ? outbreak : null, payout.total, payout.giftSeeds > 0 ? outbreak : null, payout.gears, payout.seedbed, payout.bench),
    outbreak,
    payout,
  );
  const { survivors } = payout;
  if (!survivors || !ended.refuge || survivors.found + survivors.rescued <= 0) return ended;
  return { ...ended, refuge: welcomeFinds(ended.refuge, outbreak, survivors) };
}

/** Hay algo que perder si se borra. */
export function hasProgress(progress: Progress): boolean {
  return (
    progress.defeated.length > 0 ||
    progress.story.length > 0 ||
    progress.seeds > 0 ||
    Object.keys(progress.powers).length > 0 ||
    Object.keys(progress.devices).length > 0 ||
    progress.baseLevel > NO_BASE_LEVEL ||
    progress.research.length > 0 ||
    Object.keys(progress.gifts).length > 0 ||
    Object.keys(progress.losses).length > 0 ||
    progress.helped.length > 0 ||
    progress.gears > 0 ||
    UPGRADE_IDS.some((id) => upgradeStep(progress.upgrades, id) > 0) ||
    progress.refuge !== null
  );
}

// ---------------------------------------------------------------------------
// Formato

export function encodeProgress(progress: Progress): string {
  return JSON.stringify({ version: PROGRESS_VERSION, ...progress });
}

/** El progreso guardado. Null si no hay, si no se entiende o si es de otra version (se descarta, sin migrar). */
export function decodeProgress(raw: string | null): Progress | null {
  const data = parse(raw);
  if (!data || data.version !== PROGRESS_VERSION) return null;
  return sanitize(data);
}

function parse(raw: string | null): Record<string, unknown> | null {
  if (raw === null) return null;
  try {
    const data: unknown = JSON.parse(raw);
    return isRecord(data) ? data : null;
  } catch {
    return null;
  }
}

/** Se queda con lo que entiende de un progreso de esta version: lo que este roto se pierde, lo demas no. */
function sanitize(data: Record<string, unknown>): Progress {
  const powers = sanitizeOwned(data.powers);
  const devices = sanitizeDevices(data.devices);
  const research = sanitizeResearch(data.research);
  return {
    defeated: names(data.defeated),
    replayed: names(data.replayed),
    story: names(data.story),
    seeds: seedBalance(data.seeds),
    powers,
    devices,
    carried: sanitizeCarried(data.carried, { powers, devices, research }),
    // Sin la investigacion no pasa del 5 (T-083): lo de mas se pierde.
    baseLevel: Math.min(sanitizeBaseLevel(data.baseLevel), baseLevelReach(research)),
    research,
    gifts: giftCounts(data.gifts),
    losses: giftCounts(data.losses),
    helped: names(data.helped),
    gears: sanitizeGears(data.gears),
    upgrades: withoutOrphans(sanitizeUpgrades(data.upgrades), research),
    refuge: sanitizeRefuge(data.refuge),
  };
}

/**
 * Regalos recibidos por brote (T-066), o derrotas seguidas (0.30.3): solo nombres con un entero de 1 al maximo; lo demas se
 * pierde.
 */
function giftCounts(value: unknown): Record<string, number> {
  if (!isRecord(value)) return {};
  const counts: Record<string, number> = {};
  for (const [id, count] of Object.entries(value)) {
    if (isName(id) && Number.isInteger(count) && (count as number) > 0) counts[id] = Math.min(MAX_GIFTS, count as number);
  }
  return counts;
}

/** Un saldo de semillas: un entero de 0 al maximo. Lo que no lo es cuenta como 0; lo que pasa del maximo, como el maximo. */
function seedBalance(value: unknown): number {
  return Number.isInteger(value) && (value as number) > 0 ? Math.min(SEEDS.maxBalance, value as number) : 0;
}

/** Lista de nombres sin repetir; lo que no es un nombre se pierde. */
function names(value: unknown): string[] {
  const listed: unknown[] = Array.isArray(value) ? value : [];
  return [...new Set(listed.filter(isName))];
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
/**
 * Se guardan tambien los brotes y las secuencias que este juego no conoce: el guion de brotes y la historia cambian mientras
 * se desarrolla.
 */
const isName = (value: unknown): value is string => typeof value === 'string' && value.length > 0 && value.length <= 64;

// ---------------------------------------------------------------------------
// Almacenamiento

/**
 * Lee y escribe el progreso en el almacen de un jugador; por defecto, el del jugador activo (`profiles.store()`). Ese
 * almacen nunca falla: sin almacenamiento (ventana privada, lleno, bloqueado) el progreso dura lo que dure la pestana.
 */
export class ProgressKeeper {
  constructor(private readonly store: () => SaveStore = () => profiles.store()) {}

  /** El progreso, o uno vacio si no hay, no se entiende o es de otra version. Nunca falla. */
  read(): Progress {
    try {
      return decodeProgress(this.store().getItem(PROGRESS_KEY)) ?? emptyProgress();
    } catch {
      return emptyProgress();
    }
  }

  write(progress: Progress): void {
    try {
      this.store().setItem(PROGRESS_KEY, encodeProgress(progress));
    } catch {
      // El almacen del perfil ya guarda en memoria lo que no cabe; con uno de otro tipo, el juego sigue igual.
    }
  }

  /** Apunta el jefe del brote `id` como vencido. Ya apuntado, no escribe nada. */
  recordDefeat(id: string): Progress {
    return this.change((progress) => recordDefeat(progress, id));
  }

  /** Apunta la secuencia `id` de la historia como vista (T-031). Ya apuntada, no escribe nada. */
  recordStory(id: string): Progress {
    return this.change((progress) => recordStory(progress, id));
  }

  /**
   * Apunta como acabo una partida (T-020) en una sola escritura: las semillas cobradas, si gano, el jefe vencido, si
   * llevaba regalo de consuelo, su brote (T-066), los engranajes (T-073), lo del semillero (T-075) y lo del banco del taller
   * (T-077). Sin nada que apuntar, no escribe nada.
   */
  recordMatchEnd(won: string | null, seeds: number, gift: string | null = null, gears = 0, seedbed = 0, bench = 0): Progress {
    return this.change((progress) => recordMatchEnd(progress, won, seeds, gift, gears, seedbed, bench));
  }

  /**
   * Cierra una partida acabada (T-020) y apunta lo cobrado: le pone su cobro (`settleSeeds`), con los regalos de consuelo
   * de su brote ya recibidos (T-066), si el Taller ya estaba abierto (T-073), el Refugio (T-075, T-076) y las derrotas
   * seguidas en su brote y si ya ayudaron Patty y Boxer (0.30.3), y lo pasa al
   * progreso en una sola escritura (`recordPayout`). Una partida que ya traia su cobro (acabada y recreada al cambiar la
   * calidad o el idioma) no paga otra vez ni vuelve a tirar el azar. Si aun no acabo, no cambia nada.
   */
  settleMatch(match: MatchState, random: () => number = Math.random): { match: MatchState; progress: Progress } {
    const before = this.read();
    const context = {
      giftsGiven: giftsReceived(before, match.outbreak),
      workshopOpen: isWorkshopOpen(before.defeated),
      refuge: before.refuge,
      lossStreak: lossStreak(before, match.outbreak),
      helped: before.helped.includes(match.outbreak),
      helpsGiven: before.helped.length,
    };
    const settled = settleSeeds(match, random, context);
    const payout: SeedPayout | null = settled.seeds.payout;
    if (match.seeds.payout || !payout) return { match: settled, progress: before };
    const progress = this.change((progress) => recordPayout(progress, match.outbreak, payout));
    return { match: settled, progress };
  }

  /**
   * Tienda (T-022): compra el poder `id`, lo mejora un nivel o lo lleva o deja en el siguiente brote. Cada una lee el
   * progreso guardado justo antes, asi que dos clics seguidos ven el saldo ya descontado: lo que no se puede no escribe
   * nada y devuelve lo mismo.
   */
  buyPower(id: InventionId): ShopResult {
    return this.attempt((progress) => buyPower(progress, id));
  }

  upgradePower(id: InventionId): ShopResult {
    return this.attempt((progress) => upgradePower(progress, id));
  }

  toggleCarried(id: PowerId): ShopResult {
    return this.attempt((progress) => toggleCarried(progress, id));
  }

  /** Sube un paso el nivel base de la disparadora (T-023), con las mismas garantias que la tienda. */
  buyBaseLevel(): ShopResult {
    return this.attempt((progress) => buyBaseLevel(progress));
  }

  /** Laboratorio de Patty (T-118): sube un nivel la antiaerea con semillas, con las mismas garantias que la tienda. */
  upgradeAntiair(): ShopResult {
    return this.attempt((progress) => upgradeAntiair(progress));
  }

  /** Taller de Ada (T-119): sube un nivel el paraguas con engranajes, con las mismas garantias que la tienda. */
  upgradeUmbrella(): ShopResult {
    return this.attempt((progress) => upgradeUmbrella(progress));
  }

  /** Mesa de investigacion (T-083): investiga `id` con semillas (y engranajes, T-106), con las mismas garantias que la tienda. */
  doResearch(id: ResearchId): ShopResult {
    return this.attempt((progress) => investigate(progress, id));
  }

  /** Taller de Ada (T-073): un paso mas de la mejora `id`, pagado con engranajes, con las mismas garantias que la tienda. */
  buyUpgrade(id: WorkshopUpgradeId): ShopResult {
    return this.attempt((progress) => buyUpgrade(progress, id));
  }

  /** Mesa de investigacion (T-113): un paso mas de la horquilla (engranajes) o de la liana (semillas) del Tirachinas, con las mismas garantias. */
  buySlingshotUpgrade(id: SlingshotUpgradeId): ShopResult {
    return this.attempt((progress) => buySlingshotUpgrade(progress, id));
  }

  /** Taller de Ada (T-081): fabrica el ingenio `id` con engranajes, con las mismas garantias que la tienda. */
  buildDevice(id: DeviceId): ShopResult {
    return this.attempt((progress) => buildDevice(progress, id));
  }

  /** Taller de Ada (0.31.0): sube un nivel el ingenio `id` con engranajes, con las mismas garantias que la tienda. */
  upgradeDevice(id: DeviceId): ShopResult {
    return this.attempt((progress) => upgradeDevice(progress, id));
  }

  /** Refugio (T-075): amplia el sitio con semillas, con las mismas garantias que la tienda. */
  growRoom(): ShopResult {
    return this.attempt((progress) => growRoom(progress));
  }

  /** Refugio (T-075): Ada monta un puesto mas en el oficio `id`, pagado con engranajes. */
  addPost(id: TradeId): ShopResult {
    return this.attempt((progress) => addPost(progress, id));
  }

  /** Refugio (T-075): mueve a un superviviente de `from` a `to`, gratis. */
  moveSurvivor(from: Place, to: Place): ShopResult {
    return this.attempt((progress) => (progress.refuge ? { ...progress, refuge: moveSurvivor(progress.refuge, from, to) } : progress));
  }

  /** Refugio (T-075): pasa lo del cesto del semillero al saldo de semillas. Con el cesto vacio, no escribe nada. */
  collectBasket(): ShopResult {
    return this.attempt((progress) => collectBasket(progress));
  }

  /** Refugio (T-077): pasa lo de la caja del banco del taller al saldo de engranajes. Con la caja vacia, no escribe nada. */
  collectBox(): ShopResult {
    return this.attempt((progress) => collectBox(progress));
  }

  /**
   * Solo en desarrollo (T-077, `?refugio=N`): el Refugio con N supervivientes como poco, para probar los oficios que aun no
   * se alcanzan jugando. Con bastante gente ya, no escribe nada.
   */
  devRefuge(count: number): Progress {
    return this.change((progress) => {
      const refuge = refugeWithAtLeast(progress.refuge, count);
      return refuge === progress.refuge ? progress : { ...progress, refuge };
    });
  }

  /** Solo en desarrollo (T-120, `?traca=N`): la traca de Ada es del jugador, en el nivel N como poco. Si ya la tiene en ese nivel, no escribe nada. */
  devFirecracker(level: number): Progress {
    return this.change((progress) => {
      const given = giveDevice(progress, 'firecracker');
      return (given.devices.firecracker ?? 0) >= level ? given : { ...given, devices: { ...given.devices, firecracker: level } };
    });
  }

  /** Refugio (T-076): se entra en el y lo nuevo deja de serlo. Sin nada nuevo, no escribe nada. */
  seeRefuge(): ShopResult {
    return this.attempt((progress) => {
      const refuge = progress.refuge ? seeRefuge(progress.refuge) : null;
      return refuge === progress.refuge ? progress : { ...progress, refuge };
    });
  }

  /**
   * Refugio (T-076): envia a uno de `spot` a otro refugio y cobra el regalo `gift`. `seen` es la gente que habia al
   * confirmarlo: un segundo clic, que ya ve a uno menos, no envia a otro.
   */
  sendAway(spot: Spot, gift: FarewellGift, seen: number): ShopResult {
    return this.attempt((progress) => sendAway(progress, spot, gift, seen));
  }

  /** Como `change`, diciendo ademas si cambio algo: lo que no se pudo hacer no suena ni se celebra. */
  private attempt(rule: (progress: Progress) => Progress): ShopResult {
    const before = this.read();
    const after = rule(before);
    if (after === before) return { progress: before, changed: false };
    this.write(after);
    return { progress: after, changed: true };
  }

  private change(rule: (progress: Progress) => Progress): Progress {
    const before = this.read();
    const after = rule(before);
    if (after !== before) this.write(after);
    return after;
  }
}

/** Lo que queda tras intentar algo en la tienda (T-022): el progreso y si cambio. */
export interface ShopResult {
  readonly progress: Progress;
  readonly changed: boolean;
}

/** El progreso del jugador activo. Lo usan la escena (al acabar una partida) y el menu de inicio. */
export const playerProgress = new ProgressKeeper();
