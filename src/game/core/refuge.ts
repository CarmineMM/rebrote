/**
 * El Refugio (T-075): los supervivientes que manda Ada al acabar "Ada confia", el sitio donde caben y los oficios en que
 * trabajan. El semillero llena un cesto con semillas que hay que ir a recoger, y el banco del taller, una caja con engranajes
 * (T-077); lo que encuentran fuera los supervivientes y los exploradores esta en `finds.ts` (T-076), y los recaderos, que
 * traen monedas durante un brote, en `runners.ts` (T-077).
 *
 * Decidido por Carmine el 15 y el 16 dic 2026 (`docs/specs/10-taller-y-refugio.md`, partes 2 y 3; SV-01 a SV-04 de T-075),
 * con los numeros en `REFUGE` de `balance`:
 * - Los supervivientes no tienen nombre: se cuentan. Cada uno trabaja en un oficio o descansa (`jobs`).
 * - Quien llega entra si cabe y va al primer oficio abierto con puesto libre; si no, descansa (SV-03). Quien no cabe espera
 *   "de camino" (`waiting`) y entra al ampliar el sitio.
 * - Los oficios se abren segun cuantos supervivientes hay (RF-04) y no se vuelven a cerrar.
 * - El sitio se amplia con semillas (y engranajes, de 11 a 15 en adelante: 0.42.1) y los puestos se montan con engranajes (RF-08); los dos solo crecen.
 * - El reparto se cambia gratis cuando se quiera (RF-05); la partida se queda con el de cuando empezo (`MatchState.jobs`).
 * - El semillero y el banco del taller producen por rondas superadas, las mismas que dan semillas (RF-02, SV-04), al acabar
 *   la partida.
 * - Quien llega de fuera sale senalado la proxima vez que se entra al Refugio (`fresh`), como los oficios que su llegada
 *   abre (`unseen`); al entrar, se ven y dejan de ser nuevos (T-076).
 * - Se puede enviar a cualquiera a otro refugio, tambien a los de camino, y deja un regalo de despedida a elegir (T-076,
 *   MR-01 a MR-04). Su sitio y su puesto quedan libres y los oficios abiertos siguen abiertos.
 *
 * Las reglas son puras, como las del Taller (`workshop.ts`): reciben lo que tiene el jugador y devuelven lo nuevo, o lo
 * mismo si no se puede (dos clics seguidos nunca cobran dos veces).
 */
import { GEARS, REFUGE, SEEDS } from '../config/balance';

/** Los oficios, por su nombre en `REFUGE.trades`. */
export type TradeId = keyof typeof REFUGE.trades;

/** Los oficios en el orden del Refugio: el de `REFUGE.trades`. */
export const TRADE_IDS = Object.keys(REFUGE.trades) as readonly TradeId[];

export function isTradeId(value: unknown): value is TradeId {
  return typeof value === 'string' && Object.hasOwn(REFUGE.trades, value);
}

/** Donde esta un superviviente: en un oficio o descansando. */
export type Place = TradeId | 'rest';

/** Donde puede estar alguien del Refugio: en un oficio, descansando o "de camino", esperando a que haya sitio (T-076). */
export type Spot = Place | 'waiting';

/** Cuantos trabajan en cada oficio; el que no sale, nadie. Los demas descansan. */
export type Jobs = Readonly<Partial<Record<TradeId, number>>>;

export const NO_JOBS: Jobs = {};

/**
 * La secuencia de viñetas cuyo final abre el Refugio (`STORY_AFTER_BOSS` de Melissa, `src/ui/story/stories.ts`): verla,
 * acabada o saltada, trae a los supervivientes de Ada.
 */
export const REFUGE_STORY = 'adaTrusts';

export interface Refuge {
  /** Supervivientes que viven en el Refugio: nunca mas que el sitio. */
  readonly survivors: number;
  /** Los que llegaron y no caben: esperan "de camino" y entran al ampliar el sitio (desde T-076). */
  readonly waiting: number;
  /** Cuantos caben: `REFUGE.room.start` o el `to` de una ampliacion. */
  readonly room: number;
  /** Puestos de cada oficio; el que no sale, `REFUGE.posts.start`. */
  readonly posts: Readonly<Partial<Record<TradeId, number>>>;
  /** Cuantos trabajan en cada oficio. Solo oficios abiertos, nunca mas que sus puestos ni, entre todos, que los supervivientes. */
  readonly jobs: Jobs;
  /** Oficios abiertos, en el orden en que se abrieron. No se cierran aunque haya menos gente (T-076, MR-04). */
  readonly opened: readonly TradeId[];
  /** Semillas en el cesto del semillero, de 0 a `REFUGE.seedbed.basket`. */
  readonly basket: number;
  /** Engranajes en la caja del banco del taller (T-077), de 0 a `REFUGE.bench.box`. */
  readonly box: number;
  /**
   * Encontrados por azar en cada brote (T-076, RF-12), por su nombre (`id` en `OUTBREAKS`): los de alguna vez, sigan o no en
   * el Refugio. Un brote sin ninguno no sale.
   */
  readonly found: Readonly<Record<string, number>>;
  /** Llegados de fuera que aun no se han visto en el Refugio (T-076), por donde fueron a parar. */
  readonly fresh: Readonly<Partial<Record<Spot, number>>>;
  /** Oficios que abrio la llegada de alguien de fuera y aun no se han visto (T-076), en el orden en que se abrieron. */
  readonly unseen: readonly TradeId[];
}

/** Lo que miran y cambian el Refugio y lo que se paga en el: las semillas, los engranajes y el Refugio (`Progress`). */
export interface RefugeWallet {
  readonly seeds: number;
  readonly gears: number;
  /** Null mientras no se abra (antes de ver "Ada confia"). */
  readonly refuge: Refuge | null;
}

/** El Refugio antes de que llegue nadie: vacio, con el sitio de salida. */
const EMPTY_REFUGE: Refuge = { survivors: 0, waiting: 0, room: REFUGE.room.start, posts: {}, jobs: NO_JOBS, opened: [], basket: 0, box: 0, found: {}, fresh: {}, unseen: [] };

// ---------------------------------------------------------------------------
// La gente

/** Cuantos trabajan en el oficio `id`. */
export function workers(jobs: Jobs, id: TradeId): number {
  return jobs[id] ?? 0;
}

/** Cuantos trabajan entre todos los oficios. */
export function working(jobs: Jobs): number {
  return TRADE_IDS.reduce((sum, id) => sum + workers(jobs, id), 0);
}

/** Cuantos descansan: los que no tienen oficio. */
export function resting(refuge: Refuge): number {
  return Math.max(0, refuge.survivors - working(refuge.jobs));
}

/** Supervivientes que hacen falta para abrir el oficio `id` (RF-04). */
export function opensAt(id: TradeId): number {
  return REFUGE.trades[id].opensAt;
}

export function isTradeOpen(refuge: Refuge, id: TradeId): boolean {
  return refuge.opened.includes(id);
}

/** Puestos del oficio `id`: los de salida mas los montados. */
export function tradePosts(refuge: Refuge, id: TradeId): number {
  return refuge.posts[id] ?? REFUGE.posts.start;
}

/** Mas puestos que puede tener el oficio `id`: 5 o, los que producen, 6 (0.44.0). */
export function maxPosts(id: TradeId): number {
  return REFUGE.trades[id].posts;
}

/** Puestos libres del oficio `id`: ninguno si esta cerrado. */
export function freePosts(refuge: Refuge, id: TradeId): number {
  return isTradeOpen(refuge, id) ? Math.max(0, tradePosts(refuge, id) - workers(refuge.jobs, id)) : 0;
}

/** El reparto sin los oficios vacios: lo mismo con menos claves, para guardarlo y compararlo. */
function tidyJobs(jobs: Partial<Record<TradeId, number>>): Jobs {
  const tidy: Partial<Record<TradeId, number>> = {};
  for (const id of TRADE_IDS) if ((jobs[id] ?? 0) > 0) tidy[id] = jobs[id];
  return tidy;
}

/** Abre los oficios que ya tienen gente bastante, en el orden del Refugio. Si no se abre ninguno, lo mismo. */
function openTrades(refuge: Refuge): Refuge {
  const fresh = TRADE_IDS.filter((id) => !isTradeOpen(refuge, id) && refuge.survivors >= opensAt(id));
  return fresh.length === 0 ? refuge : { ...refuge, opened: [...refuge.opened, ...fresh] };
}

/**
 * Hace entrar a los que esperan "de camino", los que quepan. Primero se abren los oficios que ya tienen gente bastante y
 * despues cada uno de los que entran va al primer oficio abierto con puesto libre; si no hay, descansa (SV-03).
 */
function admit(refuge: Refuge): Refuge {
  const entering = Math.min(refuge.waiting, Math.max(0, refuge.room - refuge.survivors));
  if (entering <= 0) return refuge;
  const next = openTrades({ ...refuge, survivors: refuge.survivors + entering, waiting: refuge.waiting - entering });
  const jobs: Partial<Record<TradeId, number>> = { ...next.jobs };
  let left = entering;
  for (const id of TRADE_IDS) {
    const taken = Math.min(left, freePosts({ ...next, jobs }, id));
    if (taken > 0) jobs[id] = workers(jobs, id) + taken;
    left -= taken;
  }
  const placed = { ...next, jobs: tidyJobs(jobs) };
  return { ...placed, fresh: trimFresh(placed, placed.fresh) };
}

/** Cuantos hay en `spot`: trabajando en un oficio, descansando o de camino. */
export function peopleAt(refuge: Refuge, spot: Spot): number {
  if (spot === 'waiting') return refuge.waiting;
  return spot === 'rest' ? resting(refuge) : workers(refuge.jobs, spot);
}

/** Todos los del Refugio: los que viven en el y los de camino. */
export function population(refuge: Refuge): number {
  return refuge.survivors + refuge.waiting;
}

/** Todos los sitios donde puede estar alguien, en el orden del Refugio: los oficios, el descanso y el camino. */
const SPOTS: readonly Spot[] = [...TRADE_IDS, 'rest', 'waiting'];

/** Las marcas de nuevo sin pasar de la gente que hay en cada sitio (alguien se fue) y sin los sitios a 0. */
function trimFresh(refuge: Refuge, fresh: Partial<Record<Spot, number>>): Partial<Record<Spot, number>> {
  const trimmed: Partial<Record<Spot, number>> = {};
  for (const spot of SPOTS) {
    const count = Math.min(fresh[spot] ?? 0, peopleAt(refuge, spot));
    if (count > 0) trimmed[spot] = count;
  }
  return trimmed;
}

/**
 * Llegan `count` supervivientes de fuera: entran los que caben (`admit`) y los demas esperan "de camino". Quedan senalados
 * como nuevos donde fueron a parar (`fresh`), y los oficios que abre su llegada, como sin ver (`unseen`), hasta que se
 * entre al Refugio (`seeRefuge`).
 */
export function arrive(refuge: Refuge, count: number): Refuge {
  if (count <= 0) return refuge;
  const after = admit({ ...refuge, waiting: refuge.waiting + count });
  const fresh: Partial<Record<Spot, number>> = { ...refuge.fresh };
  for (const spot of SPOTS) fresh[spot] = (fresh[spot] ?? 0) + Math.max(0, peopleAt(after, spot) - peopleAt(refuge, spot));
  const unseen = [...refuge.unseen, ...after.opened.filter((id) => !refuge.opened.includes(id))];
  return { ...after, fresh: trimFresh(after, fresh), unseen };
}

/** El Refugio que abre "Ada confia": los supervivientes de Ada, en el sitio de salida; dos en el semillero y uno descansa. */
export function openRefuge(): Refuge {
  return { ...arrive(EMPTY_REFUGE, REFUGE.fromAda), fresh: {}, unseen: [] };
}

/** ¿Hay alguien o algun oficio que aun no se ha visto? */
export function hasNews(refuge: Refuge): boolean {
  return refuge.unseen.length > 0 || SPOTS.some((spot) => (refuge.fresh[spot] ?? 0) > 0);
}

/** Se entra al Refugio: los recien llegados y los oficios recien abiertos dejan de ser nuevos. Sin nada nuevo, lo mismo. */
export function seeRefuge(refuge: Refuge): Refuge {
  return hasNews(refuge) ? { ...refuge, fresh: {}, unseen: [] } : refuge;
}

/** ¿Hay alguien en `from` para mover? En un oficio, alguien trabajando; en descanso, alguien descansando. */
function hasSomeone(refuge: Refuge, from: Place): boolean {
  return from === 'rest' ? resting(refuge) > 0 : workers(refuge.jobs, from) > 0;
}

/** ¿Cabe uno mas en `to`? En descanso, siempre; en un oficio, si esta abierto y tiene puesto libre. */
function hasRoomFor(refuge: Refuge, to: Place): boolean {
  return to === 'rest' || freePosts(refuge, to) > 0;
}

/** ¿Se puede mover a uno de `from` a `to`? */
export function canMove(refuge: Refuge, from: Place, to: Place): boolean {
  return from !== to && hasSomeone(refuge, from) && hasRoomFor(refuge, to);
}

/**
 * Mueve a un superviviente de `from` a `to` (un oficio o el descanso), gratis (RF-05). Si no se puede (nadie en `from`,
 * `to` cerrado o sin puesto libre), devuelve lo mismo.
 */
export function moveSurvivor(refuge: Refuge, from: Place, to: Place): Refuge {
  if (!canMove(refuge, from, to)) return refuge;
  const jobs: Partial<Record<TradeId, number>> = { ...refuge.jobs };
  if (from !== 'rest') jobs[from] = workers(jobs, from) - 1;
  if (to !== 'rest') jobs[to] = workers(jobs, to) + 1;
  return { ...refuge, jobs: tidyJobs(jobs) };
}

/** El reparto con que empieza una partida (RF-05): el de ahora; sin Refugio, nadie trabaja. */
export function matchJobs(refuge: Refuge | null): Jobs {
  return refuge ? tidyJobs(refuge.jobs) : NO_JOBS;
}

// ---------------------------------------------------------------------------
// El sitio y los puestos

/** Por que no se puede ampliar o montar: el Refugio o el oficio cerrado, ya esta todo o faltan semillas o engranajes. */
export type RefugeBlocker = 'closed' | 'max-step' | 'seeds' | 'gears';

/** La siguiente ampliacion del sitio: a cuantos y lo que cuesta, en semillas y engranajes. Null con el sitio al maximo. */
export function nextRoom(refuge: Refuge): { room: number; price: number; gears: number } | null {
  const step = REFUGE.room.steps.find((candidate) => candidate.to > refuge.room);
  return step ? { room: step.to, price: step.price, gears: 'gears' in step ? step.gears : 0 } : null;
}

export function roomBlocker(wallet: RefugeWallet): RefugeBlocker | null {
  if (!wallet.refuge) return 'closed';
  const next = nextRoom(wallet.refuge);
  if (!next) return 'max-step';
  if (wallet.seeds < next.price) return 'seeds';
  return wallet.gears < next.gears ? 'gears' : null;
}

/** Amplia el sitio un paso, pagado con semillas y, los grandes, tambien engranajes; los que esperaban "de camino" entran. Si no se puede, lo mismo. */
export function growRoom<W extends RefugeWallet>(wallet: W): W {
  const next = wallet.refuge ? nextRoom(wallet.refuge) : null;
  if (roomBlocker(wallet) !== null || !wallet.refuge || !next) return wallet;
  return { ...wallet, seeds: wallet.seeds - next.price, gears: wallet.gears - next.gears, refuge: admit({ ...wallet.refuge, room: next.room }) };
}

/** El siguiente puesto del oficio `id`: cual es (del 3.º en adelante) y lo que cuesta. Null con todos montados. */
export function nextPost(refuge: Refuge, id: TradeId): { post: number; price: number } | null {
  const posts = tradePosts(refuge, id);
  const price = REFUGE.posts.prices[posts - REFUGE.posts.start];
  return price === undefined || posts >= maxPosts(id) ? null : { post: posts + 1, price };
}

export function postBlocker(wallet: RefugeWallet, id: TradeId): RefugeBlocker | null {
  if (!wallet.refuge || !isTradeOpen(wallet.refuge, id)) return 'closed';
  const next = nextPost(wallet.refuge, id);
  if (!next) return 'max-step';
  return wallet.gears < next.price ? 'gears' : null;
}

/** Ada monta un puesto mas en el oficio `id`, pagado con engranajes. Si no se puede, lo mismo. */
export function addPost<W extends RefugeWallet>(wallet: W, id: TradeId): W {
  const next = wallet.refuge ? nextPost(wallet.refuge, id) : null;
  if (postBlocker(wallet, id) !== null || !wallet.refuge || !next) return wallet;
  return { ...wallet, gears: wallet.gears - next.price, refuge: { ...wallet.refuge, posts: { ...wallet.refuge.posts, [id]: next.post } } };
}

// ---------------------------------------------------------------------------
// Enviar a otro refugio (T-076)

/** Lo que puede dejar quien se va (MR-02): semillas o engranajes. */
export type FarewellGift = keyof typeof REFUGE.farewell;

export const FAREWELL_GIFTS = Object.keys(REFUGE.farewell) as readonly FarewellGift[];

/** ¿Se puede enviar a alguien de `spot` a otro refugio? Si hay alguien ahi: tambien de camino (MR-03). */
export function canSendAway(refuge: Refuge, spot: Spot): boolean {
  return peopleAt(refuge, spot) > 0;
}

/** Lo que de verdad llega al saldo con el regalo `gift`: el de `REFUGE.farewell`, sin pasar del tope de su moneda. */
export function farewellGain(wallet: Pick<RefugeWallet, 'seeds' | 'gears'>, gift: FarewellGift): number {
  const balance = gift === 'seeds' ? wallet.seeds : wallet.gears;
  const max = gift === 'seeds' ? SEEDS.maxBalance : GEARS.maxBalance;
  return Math.max(0, Math.min(REFUGE.farewell[gift], max - Math.max(0, balance)));
}

/**
 * Envia a uno de `spot` a otro refugio, a echar una mano, y deja el regalo `gift` (MR-01 a MR-03): su sitio y su puesto
 * quedan libres, y si alguien esperaba de camino, entra (`admit`). Los oficios abiertos siguen abiertos (MR-04). `seen` es
 * cuanta gente habia cuando el jugador lo confirmo (`population`): si ya no es la misma (un segundo clic que llega tarde),
 * no hace nada, y nunca se va mas de uno ni se dan dos regalos. Sin nadie en `spot`, lo mismo.
 */
export function sendAway<W extends RefugeWallet>(wallet: W, spot: Spot, gift: FarewellGift, seen?: number): W {
  const { refuge } = wallet;
  if (!refuge || !canSendAway(refuge, spot) || (seen !== undefined && seen !== population(refuge))) return wallet;
  const jobs: Partial<Record<TradeId, number>> = { ...refuge.jobs };
  if (spot !== 'waiting' && spot !== 'rest') jobs[spot] = workers(jobs, spot) - 1;
  const gone: Refuge =
    spot === 'waiting' ? { ...refuge, waiting: refuge.waiting - 1 } : { ...refuge, survivors: refuge.survivors - 1, jobs: tidyJobs(jobs) };
  const left = admit({ ...gone, fresh: trimFresh(gone, refuge.fresh) });
  const gain = farewellGain(wallet, gift);
  const paid = gift === 'seeds' ? { seeds: wallet.seeds + gain } : { gears: wallet.gears + gain };
  return { ...wallet, ...paid, refuge: left };
}

// ---------------------------------------------------------------------------
// El semillero

/** Lo que produce el semillero con `jobs` en una partida con `rounds` rondas superadas: 3 por superviviente y ronda. */
export function seedbedYield(jobs: Jobs, rounds: number): number {
  return workers(jobs, 'seedbed') * REFUGE.seedbed.perRound * Math.max(0, rounds);
}

/** Lo que aun cabe en el cesto; sin Refugio, nada. */
export function basketRoom(refuge: Refuge | null): number {
  return refuge ? Math.max(0, REFUGE.seedbed.basket - refuge.basket) : 0;
}

export function isBasketFull(refuge: Refuge): boolean {
  return refuge.basket >= REFUGE.seedbed.basket;
}

/**
 * Lo que va al cesto al acabar una partida con `jobs` y `rounds` rondas superadas, si en el cesto caben `room`: lo producido
 * hasta llenarlo. `full` dice que el cesto se lleno (o ya lo estaba) y algo se quedo fuera o justo cupo.
 */
export function seedbedHarvest(jobs: Jobs, rounds: number, room: number): { stored: number; full: boolean } {
  const produced = seedbedYield(jobs, rounds);
  const stored = Math.min(produced, Math.max(0, room));
  return { stored, full: produced > 0 && produced >= room };
}

/** Echa `amount` semillas al cesto sin pasar de su tope. */
export function fillBasket(refuge: Refuge, amount: number): Refuge {
  if (amount <= 0) return refuge;
  const basket = Math.min(REFUGE.seedbed.basket, refuge.basket + amount);
  return basket === refuge.basket ? refuge : { ...refuge, basket };
}

/**
 * "Recoger": pasa lo del cesto al saldo de semillas sin pasar de `SEEDS.maxBalance`; lo que no cabe se queda en el cesto.
 * Con el cesto vacio o el saldo al maximo, lo mismo.
 */
export function collectBasket<W extends RefugeWallet>(wallet: W): W {
  const { refuge } = wallet;
  const taken = refuge ? Math.min(refuge.basket, Math.max(0, SEEDS.maxBalance - wallet.seeds)) : 0;
  if (!refuge || taken <= 0) return wallet;
  return { ...wallet, seeds: wallet.seeds + taken, refuge: { ...refuge, basket: refuge.basket - taken } };
}

// ---------------------------------------------------------------------------
// El banco del taller (T-077)

/**
 * Lo que produce el banco del taller con `jobs` en una partida con `rounds` rondas superadas: `REFUGE.bench.perRound`
 * engranajes por superviviente y ronda.
 */
export function benchYield(jobs: Jobs, rounds: number): number {
  return workers(jobs, 'bench') * REFUGE.bench.perRound * Math.max(0, rounds);
}

/** Lo que aun cabe en la caja; sin Refugio, nada. */
export function boxRoom(refuge: Refuge | null): number {
  return refuge ? Math.max(0, REFUGE.bench.box - refuge.box) : 0;
}

export function isBoxFull(refuge: Refuge): boolean {
  return refuge.box >= REFUGE.bench.box;
}

/** Lo que va a la caja al acabar una partida, como el cesto (`seedbedHarvest`): lo producido hasta llenarla. */
export function benchHarvest(jobs: Jobs, rounds: number, room: number): { stored: number; full: boolean } {
  const produced = benchYield(jobs, rounds);
  const stored = Math.min(produced, Math.max(0, room));
  return { stored, full: produced > 0 && produced >= room };
}

/** Echa `amount` engranajes a la caja sin pasar de su tope. */
export function fillBox(refuge: Refuge, amount: number): Refuge {
  if (amount <= 0) return refuge;
  const box = Math.min(REFUGE.bench.box, refuge.box + amount);
  return box === refuge.box ? refuge : { ...refuge, box };
}

/**
 * "Recoger": pasa lo de la caja al saldo de engranajes sin pasar de `GEARS.maxBalance`; lo que no cabe se queda en la caja.
 * Con la caja vacia o el saldo al maximo, lo mismo.
 */
export function collectBox<W extends RefugeWallet>(wallet: W): W {
  const { refuge } = wallet;
  const taken = refuge ? Math.min(refuge.box, Math.max(0, GEARS.maxBalance - wallet.gears)) : 0;
  if (!refuge || taken <= 0) return wallet;
  return { ...wallet, gears: wallet.gears + taken, refuge: { ...refuge, box: refuge.box - taken } };
}

// ---------------------------------------------------------------------------
// Solo en desarrollo (T-077)

/** El sitio mas grande que puede tener el Refugio. */
function maxRoom(): number {
  return Math.max(REFUGE.room.start, ...REFUGE.room.steps.map((step) => step.to));
}

/** Solo en desarrollo (T-077): los supervivientes de `?refugio=N`, o null si no viene o no va de 1 al sitio maximo. */
export function refugeCountFromParam(param: string | null): number | null {
  if (param === null) return null;
  const count = Number(param.trim());
  return Number.isInteger(count) && count >= 1 && count <= maxRoom() ? count : null;
}

/**
 * Solo en desarrollo (T-077): el Refugio con `count` supervivientes como poco, para probar los oficios que aun no se
 * alcanzan jugando. Lo abre si hace falta, amplia el sitio gratis hasta que quepan y hace llegar a los que faltan, que van
 * a los oficios con puesto libre (`arrive`). Con bastante gente ya, lo mismo.
 */
export function refugeWithAtLeast(refuge: Refuge | null, count: number): Refuge {
  const base = refuge ?? openRefuge();
  if (population(base) >= count) return base;
  const room = REFUGE.room.steps.find((step) => step.to >= count)?.to ?? maxRoom();
  return arrive({ ...base, room: Math.max(base.room, room) }, count - population(base));
}

// ---------------------------------------------------------------------------
// Lo guardado

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const isCount = (value: unknown, max = Number.MAX_SAFE_INTEGER): value is number => Number.isInteger(value) && (value as number) >= 0 && (value as number) <= max;

/** Un sitio que existe: el de salida o el de una ampliacion. */
function isRoom(value: unknown): value is number {
  return value === REFUGE.room.start || REFUGE.room.steps.some((step) => step.to === value);
}

/** ¿Es un reparto valido (para la partida guardada)? Solo oficios que existen, con gente de 0 a los puestos que puede tener. */
export function isJobs(value: unknown): value is Jobs {
  return isRecord(value) && Object.entries(value).every(([id, count]) => isTradeId(id) && isCount(count, maxPosts(id)));
}

/**
 * El Refugio de lo guardado en el progreso, o null si no hay (aun no se abrio) o no se entiende. De lo que se entiende se
 * queda con lo que cuadra: un sitio que existe, nunca mas gente que sitio, puestos de los de salida al maximo, gente solo
 * en oficios abiertos y sin pasar de sus puestos ni, entre todos, de los supervivientes, un cesto y una caja sin pasar de su tope, los
 * encontrados de cada brote sin pasar del suyo, las marcas de nuevo sin pasar de la gente de cada sitio y, sin ver, solo
 * oficios abiertos.
 */
export function sanitizeRefuge(value: unknown): Refuge | null {
  if (!isRecord(value)) return null;
  const room = isRoom(value.room) ? value.room : REFUGE.room.start;
  const survivors = isCount(value.survivors, room) ? value.survivors : 0;
  const waiting = isCount(value.waiting) ? value.waiting : 0;
  const posts: Partial<Record<TradeId, number>> = {};
  if (isRecord(value.posts)) {
    for (const [id, count] of Object.entries(value.posts)) if (isTradeId(id) && isCount(count, maxPosts(id)) && count > REFUGE.posts.start) posts[id] = count;
  }
  const listed: unknown[] = Array.isArray(value.opened) ? value.opened : [];
  const opened = [...new Set(listed.filter(isTradeId))];
  const base = openTrades({ ...EMPTY_REFUGE, room, survivors, waiting, posts, opened });
  const jobs: Partial<Record<TradeId, number>> = {};
  let left = survivors;
  if (isRecord(value.jobs)) {
    for (const id of TRADE_IDS) {
      const count = value.jobs[id];
      if (!isTradeOpen(base, id) || !isCount(count)) continue;
      jobs[id] = Math.min(count, tradePosts(base, id), left);
      left -= jobs[id] ?? 0;
    }
  }
  const basket = isCount(value.basket) ? Math.min(REFUGE.seedbed.basket, value.basket) : 0;
  const box = isCount(value.box) ? Math.min(REFUGE.bench.box, value.box) : 0;
  const placed: Refuge = { ...base, jobs: tidyJobs(jobs), basket, box };
  const fresh: Partial<Record<Spot, number>> = {};
  if (isRecord(value.fresh)) for (const spot of SPOTS) if (isCount(value.fresh[spot])) fresh[spot] = value.fresh[spot];
  const unseen = Array.isArray(value.unseen) ? [...new Set(value.unseen.filter(isTradeId))].filter((id) => isTradeOpen(placed, id)) : [];
  return { ...placed, found: foundCounts(value.found), fresh: trimFresh(placed, fresh), unseen };
}

/** Encontrados por brote (T-076): solo nombres con un entero de 1 al tope; lo demas se pierde. */
function foundCounts(value: unknown): Record<string, number> {
  if (!isRecord(value)) return {};
  const counts: Record<string, number> = {};
  for (const [id, count] of Object.entries(value)) {
    if (id.length > 0 && id.length <= 64 && isCount(count) && count > 0) counts[id] = Math.min(REFUGE.finds.perOutbreak, count);
  }
  return counts;
}
