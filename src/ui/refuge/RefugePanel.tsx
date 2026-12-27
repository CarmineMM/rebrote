/**
 * El Refugio (T-075, `RefugePanel`): lo que sale al ir a el en el Invernadero. Una lona verde oliva con remiendos, como una
 * tienda de campana. Arriba, las camas: quien descansa, de pie en la suya con los ojos cerrados; las de quien trabaja,
 * hechas; las que sobran, en sombra; al lado, los de camino con su hatillo (T-076); y ampliar el sitio y enviar a alguien a
 * otro refugio. Abajo, los oficios, cada uno en su remiendo: sus puestos con la gente (con algo de su oficio en la mano), lo
 * que da con ella, montar un puesto mas y, el semillero, su cesto, y el banco del taller, su caja de engranajes (T-077).
 *
 * Mover a la gente es tocarla (RF-05, gratis): a quien descansa, va al primer oficio con puesto libre; a quien trabaja,
 * vuelve a descansar; un puesto vacio, trae a uno que descansa. En el modo enviar (T-076), tocar a alguien (tambien a uno de
 * camino) pide confirmar y elegir su regalo de despedida (`SendConfirm`). Quien llego de fuera desde la ultima visita sale
 * senalado, y el oficio que abrio, con "¡Nuevo!": al entrar se apunta como visto, pero las marcas siguen hasta que se toca
 * algo. Las reglas son de `core/refuge.ts`; lo guarda el progreso.
 */
import { useEffect, useState, type CSSProperties } from 'react';
import { refugeCue } from '../../game/audio/cues';
import { sfx } from '../../game/audio/sfx';
import { REFUGE } from '../../game/config/balance';
import { scoutBonus, scoutChance } from '../../game/core/finds';
import { runnerChance, runnerCoins } from '../../game/core/runners';
import {
  TRADE_IDS,
  canMove,
  canSendAway,
  collectBasket,
  collectBox,
  freePosts,
  growRoom,
  isBasketFull,
  isBoxFull,
  isTradeOpen,
  maxPosts,
  nextPost,
  nextRoom,
  opensAt,
  population,
  postBlocker,
  resting,
  roomBlocker,
  tradePosts,
  workers,
  type FarewellGift,
  type Place,
  type Refuge,
  type Spot,
  type TradeId,
} from '../../game/core/refuge';
import type { Progress } from '../../game/progress';
import { formatAmount, formatPercent, type Dictionary, type Language } from '../../i18n';
import { GearIcon } from '../GearIcon';
import { BuyButton, CheerText, type Cheer } from '../PattyLab';
import { SeedIcon } from '../SeedIcon';
import { useLanguage, useText } from '../useText';
import { SendConfirm } from './SendAway';
import { BindleIcon, Survivor, TradeIcon } from './Survivor';

/** Lo que se hace en el Refugio; cada una dice si se pudo. */
export interface RefugeActions {
  readonly growRoom: () => boolean;
  readonly addPost: (id: TradeId) => boolean;
  readonly moveSurvivor: (from: Place, to: Place) => boolean;
  readonly collectBasket: () => boolean;
  /** Recoge la caja del banco del taller (T-077). */
  readonly collectBox: () => boolean;
  /** Se entra al Refugio: lo nuevo deja de serlo (T-076). */
  readonly seeRefuge: () => void;
  /** Envia a uno de `spot` a otro refugio con el regalo `gift`; `seen`, la gente que habia al confirmarlo (T-076). */
  readonly sendAway: (spot: Spot, gift: FarewellGift, seen: number) => boolean;
}

/** Lo que da el oficio `id` con `count` personas, en una linea. */
export function tradeYield(t: Dictionary, language: Language, id: TradeId, count: number): string {
  switch (id) {
    case 'seedbed':
      return t.refuge.seedbedYield(count * REFUGE.seedbed.perRound);
    case 'scouts':
      return count > 0 ? t.refuge.scoutsYield(formatPercent(scoutChance(count) / 100, language), formatPercent(scoutBonus(count) / 100, language)) : t.refuge.scoutsIdle;
    case 'bench':
      return t.refuge.benchYield(count * REFUGE.bench.perRound);
    case 'runners':
      return count > 0 ? t.refuge.runnersYield(formatPercent(runnerChance(count) / 100, language), formatAmount(runnerCoins(count), language)) : t.refuge.runnersIdle;
  }
}

/** El primer oficio con puesto libre: adonde va quien descansa al tocarlo. */
function firstFreeTrade(refuge: Refuge): TradeId | null {
  return TRADE_IDS.find((id) => freePosts(refuge, id) > 0) ?? null;
}

/** Los de camino que se dibujan; los demas, en un "+N". */
const ROAD_SHOWN = 4;

type CheerId = TradeId | 'room';

/** Lo nuevo de esta visita: quien llego de fuera, por sitio, y los oficios que abrio su llegada. */
interface Marks {
  readonly fresh: Refuge['fresh'];
  readonly unseen: Refuge['unseen'];
}

const NO_MARKS: Marks = { fresh: {}, unseen: [] };

/** ¿Es nueva la figurita `index` de las `count` de `spot`? Las ultimas, tantas como llegaron. */
function isFresh(marks: Marks, spot: Spot, index: number, count: number): boolean {
  return index >= count - (marks.fresh[spot] ?? 0);
}

interface RefugePanelProps {
  progress: Progress;
  refuge: Refuge;
  actions: RefugeActions;
}

export function RefugePanel({ progress, refuge, actions }: RefugePanelProps) {
  const t = useText();
  const [cheer, setCheer] = useState<Cheer<CheerId> | null>(null);
  // Lo nuevo, tal como estaba al entrar: se apunta como visto enseguida, pero se ve hasta tocar algo.
  const [marks, setMarks] = useState<Marks>(() => ({ fresh: refuge.fresh, unseen: refuge.unseen }));
  const [sending, setSending] = useState(false);
  const [leaving, setLeaving] = useState<Spot | null>(null);
  const free = resting(refuge);
  const room = nextRoom(refuge);
  const target = firstFreeTrade(refuge);
  const people = population(refuge);

  useEffect(() => {
    actions.seeRefuge();
  }, [actions]);

  // Esc sale de la confirmacion o del modo enviar antes que del Refugio (el Invernadero escucha despues).
  useEffect(() => {
    if (!sending) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      if (event.repeat) return;
      if (leaving) setLeaving(null);
      else setSending(false);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [sending, leaving]);

  const celebrate = (id: CheerId, text: string) => setCheer({ id, text, key: Date.now() });
  const grow = () => {
    if (!room || roomBlocker(progress) !== null) return;
    const opened = growRoom(progress).refuge?.opened.find((id) => !isTradeOpen(refuge, id)) ?? null;
    if (!actions.growRoom()) return;
    setMarks(NO_MARKS);
    sfx.play(refugeCue('room').id);
    celebrate('room', opened ? t.refuge.tradeOpened[opened] : t.refuge.roomGrown(room.room));
  };
  const post = (id: TradeId) => {
    if (postBlocker(progress, id) !== null || !actions.addPost(id)) return;
    sfx.play(refugeCue('post').id);
    celebrate(id, t.refuge.postAdded);
  };
  const move = (from: Place, to: Place | null) => {
    if (to === null || !canMove(refuge, from, to) || !actions.moveSurvivor(from, to)) return;
    setMarks(NO_MARKS);
    sfx.play(refugeCue('move').id);
  };
  const collect = () => {
    const taken = collectBasket(progress).seeds - progress.seeds;
    if (taken <= 0 || !actions.collectBasket()) return;
    sfx.play(refugeCue('collect').id);
    celebrate('seedbed', `+${taken}`);
  };
  const collectGears = () => {
    const taken = collectBox(progress).gears - progress.gears;
    if (taken <= 0 || !actions.collectBox()) return;
    sfx.play(refugeCue('collectBox').id);
    celebrate('bench', `+${taken}`);
  };
  /** En el modo enviar, tocar a alguien elige a quien se va; si no, lo mueve. */
  const choose = (spot: Spot) => {
    if (canSendAway(refuge, spot)) setLeaving(spot);
  };
  const send = (gift: FarewellGift) => {
    if (!leaving || !actions.sendAway(leaving, gift, people)) return;
    setMarks(NO_MARKS);
    setLeaving(null);
    setSending(false);
    sfx.play(refugeCue('farewell').id);
    celebrate('room', t.refuge.send.done);
  };
  const toggleSending = () => {
    if (!sending && people === 0) return;
    setLeaving(null);
    setSending(!sending);
  };

  return (
    <section className={`plab refuge${sending ? ' is-sending' : ''}`} aria-label={t.refuge.title}>
      <h2 className="plab-title">{t.refuge.title}</h2>
      <p className="plab-hint">{t.refuge.hint}</p>
      <div className="refuge-home">
        <div className="refuge-beds">
          {Array.from({ length: refuge.room }, (_, i) =>
            i < free ? (
              <button
                key={i}
                type="button"
                className={`refuge-bed is-resting${isFresh(marks, 'rest', i, free) ? ' is-fresh' : ''}`}
                aria-label={sending ? t.refuge.send.who.rest : t.refuge.restingToWork}
                aria-disabled={!sending && target === null}
                title={sending ? t.refuge.send.who.rest : target === null ? t.refuge.noFreePost : t.refuge.restingToWork}
                data-silent
                onClick={() => (sending ? choose('rest') : move('rest', target))}
              >
                <Survivor look={i} place="rest" index={i} />
                <FreshBadge show={isFresh(marks, 'rest', i, free)} />
              </button>
            ) : (
              <span key={i} className={`refuge-bed${i < refuge.survivors ? ' is-made' : ''}`} aria-hidden="true">
                {i >= refuge.survivors && <Survivor empty />}
              </span>
            ),
          )}
          {refuge.waiting > 0 && <Road refuge={refuge} marks={marks} sending={sending} onChoose={() => choose('waiting')} />}
        </div>
        <div className="refuge-home-label">
          {sending ? (
            <p className="refuge-count refuge-send-pick" role="status" aria-label={t.refuge.send.pick}>
              <span className="refuge-send-long" aria-hidden="true">
                {t.refuge.send.pick}
              </span>
              <span className="refuge-send-short" aria-hidden="true">
                {t.refuge.send.pickShort}
              </span>
            </p>
          ) : (
            <>
              <p className="refuge-count">
                <strong>{t.refuge.count(refuge.survivors, refuge.room)}</strong> {t.refuge.survivors(refuge.survivors)}
              </p>
              <p className="plab-about" aria-live="polite">
                {t.refuge.resting(free)} {refuge.waiting > 0 && t.refuge.waiting(refuge.waiting)}
              </p>
              <p className="plab-about refuge-room-by">{t.refuge.roomBy((room?.gears ?? 0) > 0)}</p>
            </>
          )}
          <div className="refuge-home-actions">
            {!sending && (
              <BuyButton
                name={t.refuge.room}
                action={room ? t.refuge.roomAction(room.room) : t.refuge.room}
                price={room?.price ?? null}
                gears={room && room.gears > 0 ? { price: room.gears, short: progress.gears < room.gears } : undefined}
                blocker={roomBlocker(progress)}
                maxedText={t.refuge.roomMaxed}
                onClick={grow}
              />
            )}
            <button
              type="button"
              className={`btn refuge-send${sending ? ' is-on' : ''}${people === 0 ? ' is-off' : ''}`}
              aria-pressed={sending}
              aria-disabled={!sending && people === 0}
              aria-label={sending ? t.refuge.send.cancel : t.refuge.send.button}
              title={people === 0 ? t.refuge.send.nobody : sending ? t.refuge.send.cancel : t.refuge.send.button}
              onClick={toggleSending}
            >
              {sending ? (
                <span aria-hidden="true">{t.refuge.send.cancel}</span>
              ) : (
                <>
                  <BindleIcon />
                  <span className="refuge-send-long" aria-hidden="true">
                    {t.refuge.send.button}
                  </span>
                  <span className="refuge-send-short" aria-hidden="true">
                    {t.refuge.send.short}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
        <CheerText cheer={cheer?.id === 'room' ? cheer : null} />
      </div>
      {/* Cuantos oficios hay abiertos: en el movil pequeno, los abiertos van lado a lado y los cerrados, en fichas cortas. */}
      <ul className="refuge-trades" data-open={refuge.opened.length}>
        {TRADE_IDS.map((id, i) => (
          <TradeCard
            key={id}
            id={id}
            index={i}
            progress={progress}
            refuge={refuge}
            marks={marks}
            sending={sending}
            cheer={cheer?.id === id ? cheer : null}
            onMove={move}
            onChoose={choose}
            onPost={() => post(id)}
            onCollect={id === 'bench' ? collectGears : collect}
          />
        ))}
      </ul>
      {leaving && <SendConfirm spot={leaving} refuge={refuge} wallet={progress} onSend={send} onCancel={() => setLeaving(null)} />}
    </section>
  );
}

/** La pastilla "¡Nuevo!" de quien acaba de llegar (T-076). */
function FreshBadge({ show }: { show: boolean }) {
  const t = useText();
  return show ? <span className="refuge-fresh">{t.greenhouse.fresh}</span> : null;
}

/** Los de camino (T-076): esperan junto a las camas con su hatillo hasta que haya sitio. En el modo enviar, se tocan. */
function Road({ refuge, marks, sending, onChoose }: { refuge: Refuge; marks: Marks; sending: boolean; onChoose: () => void }) {
  const t = useText();
  const shown = Math.min(ROAD_SHOWN, refuge.waiting);
  const figures = Array.from({ length: shown }, (_, j) => {
    const fresh = isFresh(marks, 'waiting', j, shown);
    return (
      <span key={j} className={`refuge-walker${fresh ? ' is-fresh' : ''}`}>
        <Survivor look={refuge.survivors + j} place="waiting" index={j} />
        <FreshBadge show={fresh} />
      </span>
    );
  });
  const more = refuge.waiting > shown ? <span className="refuge-road-more">+{refuge.waiting - shown}</span> : null;
  const label = `${t.refuge.onTheWay}: ${refuge.waiting}`;
  return sending ? (
    <button type="button" className="refuge-road" aria-label={t.refuge.send.who.waiting} title={t.refuge.send.who.waiting} data-silent onClick={onChoose}>
      {figures}
      {more}
    </button>
  ) : (
    <span className="refuge-road" role="img" aria-label={label} title={label}>
      {figures}
      {more}
    </span>
  );
}

interface TradeCardProps {
  id: TradeId;
  index: number;
  progress: Progress;
  refuge: Refuge;
  marks: Marks;
  sending: boolean;
  cheer: Cheer<CheerId> | null;
  onMove: (from: Place, to: Place | null) => void;
  onChoose: (spot: Spot) => void;
  onPost: () => void;
  onCollect: () => void;
}

/** Un oficio en su remiendo: abierto, con sus puestos; cerrado, con cuanta gente falta. */
function TradeCard({ id, index, progress, refuge, marks, sending, cheer, onMove, onChoose, onPost, onCollect }: TradeCardProps) {
  const t = useText();
  const language = useLanguage();
  const name = t.refuge.trades[id];
  const open = isTradeOpen(refuge, id);
  const count = workers(refuge.jobs, id);
  const posts = tradePosts(refuge, id);
  const nobodyResting = resting(refuge) === 0;
  const yields = open ? tradeYield(t, language, id, count) : null;
  const isNew = marks.unseen.includes(id);
  return (
    <li className={`refuge-trade is-${id}${open ? '' : ' is-closed'}${isNew ? ' is-new' : ''}`} style={{ '--i': index } as CSSProperties}>
      <div className="refuge-trade-head">
        <TradeIcon id={id} />
        <h3 className="plab-name">{name}</h3>
        {isNew && <span className="refuge-fresh is-trade">{t.greenhouse.fresh}</span>}
      </div>
      <p className="plab-about">{t.refuge.about[id]}</p>
      {open ? (
        <>
          <div className="refuge-posts" role="group" aria-label={`${name}: ${t.refuge.posts(count, posts)}`}>
            {Array.from({ length: posts }, (_, j) =>
              j < count ? (
                <button
                  key={j}
                  type="button"
                  className={`refuge-post is-taken${isFresh(marks, id, j, count) ? ' is-fresh' : ''}`}
                  aria-label={sending ? t.refuge.send.who.trade(name) : t.refuge.toRest(name)}
                  title={sending ? t.refuge.send.who.trade(name) : t.refuge.toRest(name)}
                  data-silent
                  onClick={() => (sending ? onChoose(id) : onMove(id, 'rest'))}
                >
                  <Survivor look={j + index * 2 + 1} place={id} index={j} />
                  <FreshBadge show={isFresh(marks, id, j, count)} />
                </button>
              ) : (
                <button
                  key={j}
                  type="button"
                  className="refuge-post"
                  aria-label={t.refuge.toWork(name)}
                  aria-disabled={sending || nobodyResting}
                  title={nobodyResting ? t.refuge.nobodyResting : t.refuge.toWork(name)}
                  data-silent
                  onClick={() => !sending && onMove('rest', id)}
                >
                  <Survivor empty />
                </button>
              ),
            )}
          </div>
          <p className="refuge-posts-text" aria-hidden="true">
            {t.refuge.posts(count, posts)}
          </p>
          {yields && <p className="plab-stats">{yields}</p>}
          {(id === 'seedbed' || id === 'bench') && <Store trade={id} refuge={refuge} onCollect={onCollect} />}
          <BuyButton
            name={name}
            action={t.refuge.addPost}
            price={nextPost(refuge, id)?.price ?? null}
            blocker={postBlocker(progress, id)}
            maxedText={t.refuge.postsMaxed(maxPosts(id))}
            currency="gears"
            onClick={onPost}
          />
        </>
      ) : (
        <p className="refuge-locked" title={t.refuge.opensAt(opensAt(id))}>
          <span className="lock-icon" aria-hidden="true" />
          <span className="refuge-locked-text">{t.refuge.opensAt(opensAt(id))}</span>
          {/* En el movil pequeno, solo cuantos hacen falta y una silueta. */}
          <span className="refuge-locked-short" aria-hidden="true">
            {opensAt(id)}
            <Survivor empty />
          </span>
        </p>
      )}
      <CheerText cheer={cheer} />
    </li>
  );
}

/**
 * El cesto del semillero o la caja del banco del taller (T-077): cuanto lleva (una barra que se llena) y "Recoger". Vacio,
 * el boton no hace nada.
 */
function Store({ trade, refuge, onCollect }: { trade: 'seedbed' | 'bench'; refuge: Refuge; onCollect: () => void }) {
  const t = useText();
  const language = useLanguage();
  const seeds = trade === 'seedbed';
  const now = seeds ? refuge.basket : refuge.box;
  const cap = seeds ? REFUGE.seedbed.basket : REFUGE.bench.box;
  const full = seeds ? isBasketFull(refuge) : isBoxFull(refuge);
  const label = seeds ? t.refuge.basket : t.refuge.box;
  const has = now > 0;
  return (
    <div className={`refuge-basket is-${trade}${full ? ' is-full' : ''}`}>
      <p className="refuge-basket-label">
        <span>{label(formatAmount(now, language), formatAmount(cap, language))}</span>
        {full && <strong className="refuge-basket-full">{seeds ? t.refuge.fullBasket : t.refuge.fullBox}</strong>}
      </p>
      <span className="refuge-basket-bar" style={{ '--fill': now / cap } as CSSProperties} aria-hidden="true" />
      <button type="button" className={`btn btn-primary refuge-collect${has ? '' : ' is-off'}`} aria-disabled={!has} data-silent onClick={onCollect}>
        {has ? (
          <>
            {t.refuge.collect} {seeds ? <SeedIcon /> : <GearIcon />} {formatAmount(now, language)}
          </>
        ) : seeds ? (
          t.refuge.emptyBasket
        ) : (
          t.refuge.emptyBox
        )}
      </button>
    </div>
  );
}
