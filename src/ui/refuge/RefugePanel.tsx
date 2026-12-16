/**
 * El Refugio (T-075, `RefugePanel`): lo que sale al ir a el en el Invernadero. Una lona verde oliva con remiendos, como una
 * tienda de campana. Arriba, las camas: quien descansa, de pie en la suya con los ojos cerrados; las de quien trabaja,
 * hechas; las que sobran, en sombra; y ampliar el sitio. Abajo, los oficios, cada uno en su remiendo: sus puestos con la
 * gente (con algo de su oficio en la mano), lo que da con ella, montar un puesto mas y, el semillero, su cesto.
 *
 * Mover a la gente es tocarla (RF-05, gratis): a quien descansa, va al primer oficio con puesto libre; a quien trabaja,
 * vuelve a descansar; un puesto vacio, trae a uno que descansa. Las reglas son de `core/refuge.ts`; lo guarda el progreso.
 */
import { useState, type CSSProperties } from 'react';
import { refugeCue } from '../../game/audio/cues';
import { sfx } from '../../game/audio/sfx';
import { REFUGE } from '../../game/config/balance';
import {
  TRADE_IDS,
  canMove,
  collectBasket,
  freePosts,
  isBasketFull,
  isTradeOpen,
  maxPosts,
  nextPost,
  nextRoom,
  opensAt,
  postBlocker,
  resting,
  roomBlocker,
  tradePosts,
  workers,
  type Place,
  type Refuge,
  type TradeId,
} from '../../game/core/refuge';
import type { Progress } from '../../game/progress';
import { formatAmount, type Dictionary } from '../../i18n';
import { BuyButton, CheerText, type Cheer } from '../PattyLab';
import { SeedIcon } from '../SeedIcon';
import { useLanguage, useText } from '../useText';
import { Survivor, TradeIcon } from './Survivor';

/** Lo que se hace en el Refugio; cada una dice si se pudo. */
export interface RefugeActions {
  readonly growRoom: () => boolean;
  readonly addPost: (id: TradeId) => boolean;
  readonly moveSurvivor: (from: Place, to: Place) => boolean;
  readonly collectBasket: () => boolean;
}

/** Lo que da el oficio `id` con `count` personas, en una linea; null si aun no tiene que decir (llega en T-076 y T-077). */
export function tradeYield(t: Dictionary, id: TradeId, count: number): string | null {
  return id === 'seedbed' ? t.refuge.seedbedYield(count * REFUGE.seedbed.perRound) : null;
}

/** El primer oficio con puesto libre: adonde va quien descansa al tocarlo. */
function firstFreeTrade(refuge: Refuge): TradeId | null {
  return TRADE_IDS.find((id) => freePosts(refuge, id) > 0) ?? null;
}

type CheerId = TradeId | 'room';

interface RefugePanelProps {
  progress: Progress;
  refuge: Refuge;
  actions: RefugeActions;
}

export function RefugePanel({ progress, refuge, actions }: RefugePanelProps) {
  const t = useText();
  const [cheer, setCheer] = useState<Cheer<CheerId> | null>(null);
  const free = resting(refuge);
  const room = nextRoom(refuge);
  const target = firstFreeTrade(refuge);

  const celebrate = (id: CheerId, text: string) => setCheer({ id, text, key: Date.now() });
  const grow = () => {
    if (!room || roomBlocker(progress) !== null || !actions.growRoom()) return;
    sfx.play(refugeCue('room').id);
    celebrate('room', t.refuge.roomGrown(room.room));
  };
  const post = (id: TradeId) => {
    if (postBlocker(progress, id) !== null || !actions.addPost(id)) return;
    sfx.play(refugeCue('post').id);
    celebrate(id, t.refuge.postAdded);
  };
  const move = (from: Place, to: Place | null) => {
    if (to === null || !canMove(refuge, from, to) || !actions.moveSurvivor(from, to)) return;
    sfx.play(refugeCue('move').id);
  };
  const collect = () => {
    const taken = collectBasket(progress).seeds - progress.seeds;
    if (taken <= 0 || !actions.collectBasket()) return;
    sfx.play(refugeCue('collect').id);
    celebrate('seedbed', `+${taken}`);
  };

  return (
    <section className="plab refuge" aria-label={t.refuge.title}>
      <h2 className="plab-title">{t.refuge.title}</h2>
      <p className="plab-hint">{t.refuge.hint}</p>
      <div className="refuge-home">
        <div className="refuge-beds">
          {Array.from({ length: refuge.room }, (_, i) =>
            i < free ? (
              <button
                key={i}
                type="button"
                className="refuge-bed is-resting"
                aria-label={t.refuge.restingToWork}
                aria-disabled={target === null}
                title={target === null ? t.refuge.noFreePost : t.refuge.restingToWork}
                data-silent
                onClick={() => move('rest', target)}
              >
                <Survivor look={i} place="rest" index={i} />
              </button>
            ) : (
              <span key={i} className={`refuge-bed${i < refuge.survivors ? ' is-made' : ''}`} aria-hidden="true">
                {i >= refuge.survivors && <Survivor empty />}
              </span>
            ),
          )}
        </div>
        <div className="refuge-home-label">
          <p className="refuge-count">
            <strong>{t.refuge.count(refuge.survivors, refuge.room)}</strong> {t.refuge.survivors(refuge.survivors)}
          </p>
          <p className="plab-about" aria-live="polite">
            {t.refuge.resting(free)} {refuge.waiting > 0 && t.refuge.waiting(refuge.waiting)}
          </p>
          <p className="plab-about refuge-room-by">{t.refuge.roomBy}</p>
          <BuyButton
            name={t.refuge.room}
            action={room ? t.refuge.roomAction(room.room) : t.refuge.room}
            price={room?.price ?? null}
            blocker={roomBlocker(progress)}
            maxedText={t.refuge.roomMaxed}
            onClick={grow}
          />
        </div>
        <CheerText cheer={cheer?.id === 'room' ? cheer : null} />
      </div>
      <ul className="refuge-trades">
        {TRADE_IDS.map((id, i) => (
          <TradeCard
            key={id}
            id={id}
            index={i}
            progress={progress}
            refuge={refuge}
            cheer={cheer?.id === id ? cheer : null}
            onMove={move}
            onPost={() => post(id)}
            onCollect={collect}
          />
        ))}
      </ul>
    </section>
  );
}

interface TradeCardProps {
  id: TradeId;
  index: number;
  progress: Progress;
  refuge: Refuge;
  cheer: Cheer<CheerId> | null;
  onMove: (from: Place, to: Place | null) => void;
  onPost: () => void;
  onCollect: () => void;
}

/** Un oficio en su remiendo: abierto, con sus puestos; cerrado, con cuanta gente falta. */
function TradeCard({ id, index, progress, refuge, cheer, onMove, onPost, onCollect }: TradeCardProps) {
  const t = useText();
  const name = t.refuge.trades[id];
  const open = isTradeOpen(refuge, id);
  const count = workers(refuge.jobs, id);
  const posts = tradePosts(refuge, id);
  const nobodyResting = resting(refuge) === 0;
  const yields = open ? tradeYield(t, id, count) : null;
  return (
    <li className={`refuge-trade is-${id}${open ? '' : ' is-closed'}`} style={{ '--i': index } as CSSProperties}>
      <div className="refuge-trade-head">
        <TradeIcon id={id} />
        <h3 className="plab-name">{name}</h3>
      </div>
      <p className="plab-about">{t.refuge.about[id]}</p>
      {open ? (
        <>
          <div className="refuge-posts" role="group" aria-label={`${name}: ${t.refuge.posts(count, posts)}`}>
            {Array.from({ length: posts }, (_, j) =>
              j < count ? (
                <button key={j} type="button" className="refuge-post is-taken" aria-label={t.refuge.toRest(name)} title={t.refuge.toRest(name)} data-silent onClick={() => onMove(id, 'rest')}>
                  <Survivor look={j + index * 2 + 1} place={id} index={j} />
                </button>
              ) : (
                <button
                  key={j}
                  type="button"
                  className="refuge-post"
                  aria-label={t.refuge.toWork(name)}
                  aria-disabled={nobodyResting}
                  title={nobodyResting ? t.refuge.nobodyResting : t.refuge.toWork(name)}
                  data-silent
                  onClick={() => onMove('rest', id)}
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
          {id === 'seedbed' && <Basket refuge={refuge} onCollect={onCollect} />}
          <BuyButton
            name={name}
            action={t.refuge.addPost}
            price={nextPost(refuge, id)?.price ?? null}
            blocker={postBlocker(progress, id)}
            maxedText={t.refuge.postsMaxed(maxPosts())}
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

/** El cesto del semillero: cuanto lleva (una barra que se llena) y "Recoger". Vacio, el boton no hace nada. */
function Basket({ refuge, onCollect }: { refuge: Refuge; onCollect: () => void }) {
  const t = useText();
  const language = useLanguage();
  const cap = REFUGE.seedbed.basket;
  const full = isBasketFull(refuge);
  const has = refuge.basket > 0;
  return (
    <div className={`refuge-basket${full ? ' is-full' : ''}`}>
      <p className="refuge-basket-label">
        <span>{t.refuge.basket(formatAmount(refuge.basket, language), formatAmount(cap, language))}</span>
        {full && <strong className="refuge-basket-full">{t.refuge.fullBasket}</strong>}
      </p>
      <span className="refuge-basket-bar" style={{ '--fill': refuge.basket / cap } as CSSProperties} aria-hidden="true" />
      <button type="button" className={`btn btn-primary refuge-collect${has ? '' : ' is-off'}`} aria-disabled={!has} data-silent onClick={onCollect}>
        {has ? (
          <>
            {t.refuge.collect} <SeedIcon /> {formatAmount(refuge.basket, language)}
          </>
        ) : (
          t.refuge.emptyBasket
        )}
      </button>
    </div>
  );
}
