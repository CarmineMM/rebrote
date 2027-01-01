/**
 * Lo que se lleva a un brote (`Loadout`), en el menu del Invernadero antes de empezarlo: los inventos y los ingenios (T-022,
 * T-081) y, con mas cartas de las que caben, tambien las cartas (T-112).
 *
 * Ninguna carta es obligatoria ni se aconseja (EC-01): el panel no dice que falte nada, ni pregunta. Las reglas estan en
 * `core/cards.ts` y `core/shop.ts`; lo elegido se guarda al momento (`cardChoice.ts` y el progreso).
 *
 * La excepcion es lo que mande un brote hasta vencer a su jefe (T-122, `core/outbreakKit.ts`): cartas puestas con candado, otras que no se pueden
 * llevar y un ingenio prestado. En ese brote lo que se cambia vale para esa partida y no toca lo elegido para los demas.
 */
import { useEffect, useRef, useState, type RefObject } from 'react';
import { LIMITS } from '../../game/config/balance';
import { readCardChoice, writeCardChoice } from '../../game/cardChoice';
import { cardsFull, freshCards, toggleCard, usualCards } from '../../game/core/cards';
import { cardCost, type CardId } from '../../game/core/match';
import { cardHold, lockedFrom, panelCards, picksCards, returnedCards, startingCards } from '../../game/core/outbreakKit';
import type { OutbreakId } from '../../game/core/outbreaks';
import { isDeviceId, type PowerId } from '../../game/core/powers';
import { carryLimit } from '../../game/core/research';
import { carriable, carryBlocker, inPanelOrder, ownedLevel } from '../../game/core/shop';
import type { Progress } from '../../game/progress';
import { CardIcon } from '../Card';
import type { OutbreakCards } from '../matchKit';
import { bossName, outbreakTitle } from '../outbreakName';
import { PowerIcon } from '../PowerPanel';
import type { MenuTour } from '../tour/useTours';
import { useText } from '../useText';

interface LoadoutProps {
  outbreak: OutbreakId;
  progress: Progress;
  /** Las cartas que tiene (T-112) y lo que manda el brote sobre ellas (T-122); si no hay nada que elegir, el panel no habla de cartas. */
  kit: OutbreakCards;
  /** El tour que ensena a quitar y a poner una carta la primera vez (EC-05). */
  tour: MenuTour;
  titleId: string;
  firstButton: RefObject<HTMLButtonElement | null>;
  onToggle: (id: PowerId) => void;
  /** Empieza con estas cartas; sin ellas, las de siempre. */
  onPlay: (cards?: readonly CardId[]) => void;
  onBack: () => void;
}

/** Lo que se queda en pantalla "deja otra antes", tras tocar una carta que no cabe. */
const REFUSED_MS = 2600;
/** Lo que se queda por que no se toca una carta con candado, prestada o apagada: es una frase entera. */
const HOLD_MS = 5200;

/** Algo que no se pudo: lo que dice y cuantas veces, para que se sacuda cada vez. `id`, la ficha que se sacude. */
interface Refusal {
  readonly id: string;
  readonly text: string;
  readonly times: number;
}

/** El ultimo no, que se va solo al rato. */
function useRefusal() {
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  useEffect(() => {
    if (!refusal) return;
    const timer = window.setTimeout(() => setRefusal(null), refusal.id === '' ? REFUSED_MS : HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [refusal]);
  const refuse = (text: string, id = '') => setRefusal((last) => ({ id, text, times: (last?.times ?? 0) + 1 }));
  return { refusal, refuse, clear: () => setRefusal(null) };
}

/**
 * Antes de empezar un brote (T-022, T-04): cada invento o ingenio, un interruptor con su dibujo, su nombre y su nivel, y
 * cuantos lleva de los que caben (O-02). Lo elegido se guarda y la proxima vez sale igual. Con el maximo elegido, los demas se
 * ven apagados y dicen que hay que dejar otro antes. "¡A jugar!" empieza el brote con lo elegido (o sin poderes).
 *
 * Con cartas que elegir (T-112), estas van encima, igual pero con su precio, y sin ninguna no se puede empezar.
 */
export function Loadout({ outbreak, progress, kit, tour, titleId, firstButton, onToggle, onPlay, onBack }: LoadoutProps) {
  const t = useText();
  const { cards, rules } = kit;
  const picking = picksCards(cards, rules);
  /** Lo que se cambia en un brote con prueba es solo de esa partida. */
  const remembers = rules.stage === null;
  const [picked, setPicked] = useState<readonly CardId[]>(() => startingCards(readCardChoice().cards, cards, rules));
  const [badges] = useState(() => cardBadges(progress, cards));
  // Las de ejemplo del tour: la disparadora (o la primera que lleve) sale, y entra la nueva (o la primera que no lleve). Nunca una con candado.
  const [example] = useState(() => {
    const out = picked.filter((card) => cardHold(card, rules) === null);
    const rest = cards.filter((card) => !picked.includes(card) && cardHold(card, rules) === null);
    return { out: out.includes('shooter') ? ('shooter' as const) : out[0], in: rest.find((card) => badges.fresh.includes(card)) ?? rest[0] };
  });
  const powers = carriable(progress);
  const shown = inPanelOrder([...powers, ...rules.lent]);
  const { refusal, refuse } = useRefusal();
  const max = carryLimit(progress.research);
  const chosen = progress.carried.length;
  const noPowers = powers.length > 0 && chosen === 0 && rules.lent.length === 0;
  const empty = picking && picked.length === 0;

  const toggle = (card: CardId) => {
    const next = toggleCard(picked, card);
    if (next === picked) return false;
    setPicked(next);
    // Sin ninguna no se empieza: se sigue recordando la ultima eleccion con la que se podia jugar.
    if (remembers && next.length > 0) writeCardChoice({ ...readCardChoice(), cards: next });
    tour.cue(next.length < picked.length ? 'cardOut' : 'cardIn');
    return true;
  };

  const play = () => {
    if (picking) {
      const before = readCardChoice();
      // Una que aqui no se puede llevar sigue sin verse: su "¡Nuevo!" espera al brote en que se pueda.
      const seen = panelCards(cards, rules).filter((card) => !rules.barred.includes(card) || before.seen.includes(card));
      writeCardChoice({ cards: remembers ? picked : before.cards, seen, returned: returnedCards(progress.defeated, cards) });
      tour.finish();
    }
    onPlay(picking ? picked : undefined);
  };

  // El tour de elegir cartas (EC-05) sale con el panel y se va con el. Al acabar, el foco vuelve a "¡A jugar!".
  const { open, on } = tour;
  // Sin una que quitar y otra que poner no hay nada que ensenar: queda para el siguiente brote.
  const teaches = picking && example.out !== undefined && example.in !== undefined;
  useEffect(() => {
    if (!teaches) return;
    open('cards');
    return () => open(null);
  }, [teaches, open]);
  const toured = useRef(false);
  useEffect(() => {
    if (toured.current && !on) firstButton.current?.focus({ preventScroll: true });
    toured.current = on;
  }, [on, firstButton]);

  const powerList = (
    <ul className="loadout-list">
      {shown.map((id) => {
        if (rules.lent.includes(id)) {
          return (
            <li key={id}>
              <button
                type="button"
                className={`loadout-power power-${id} is-on is-locked${refusal?.id === id ? ' is-shaken' : ''}`}
                aria-pressed="true"
                aria-disabled="true"
                onClick={() => refuse(t.loadout.lentHold, id)}
              >
                <PowerIcon power={id} />
                <span className="loadout-name">{t.hud.powers.names[id]}</span>
                <span className="loadout-level">{t.loadout.lent}</span>
                <LockMark key={refusal?.id === id ? refusal.times : 0} label={t.loadout.lockedLabel} />
              </button>
            </li>
          );
        }
        const isOn = progress.carried.includes(id);
        const full = carryBlocker(progress, id) === 'full';
        const level = ownedLevel(progress, id) ?? 1;
        return (
          <li key={id}>
            <button
              type="button"
              className={`loadout-power power-${id}${isOn ? ' is-on' : ''}${full ? ' is-full' : ''}`}
              aria-pressed={isOn}
              aria-disabled={full}
              title={full ? t.loadout.full(max) : undefined}
              onClick={() => !full && onToggle(id)}
            >
              <PowerIcon power={id} />
              <span className="loadout-name">{t.hud.powers.names[id]}</span>
              <span className="loadout-level">{t.hud.powers.level(level)}</span>
              <span className="loadout-check" aria-hidden="true" />
            </button>
          </li>
        );
      })}
    </ul>
  );
  const powersTitle = shown.some(isDeviceId) ? t.loadout.titleWithDevices : t.loadout.title;

  return (
    <>
      <div className="settings-header">
        <button type="button" className="btn btn-ghost" onClick={onBack} aria-label={t.common.back} title={t.common.back}>
          <span aria-hidden="true">←</span>
        </button>
        <h2 id={titleId} className="pause-title is-small">
          {picking ? t.loadout.titleWithCards : powersTitle}
        </h2>
      </div>
      <p className="pause-kicker">{outbreakTitle(t, outbreak)}</p>
      {picking ? (
        <>
          <CardPicker outbreak={outbreak} progress={progress} kit={kit} picked={picked} badges={badges} example={example} onToggle={toggle} />
          {shown.length > 0 && (
            <section className={`loadout-part${rules.lent.length > 0 ? ' is-trial' : ''}`}>
              <h3 className="loadout-part-title">
                {powersTitle}
                <span key={refusal?.times ?? 0} className={`loadout-part-count${refusal ? ' is-held' : ''}`} role="status">
                  {refusal ? refusal.text : powers.length > 0 ? t.loadout.count(chosen, max) : null}
                </span>
              </h3>
              {powerList}
            </section>
          )}
        </>
      ) : (
        <>
          <p className="loadout-hint">{t.loadout.hint(max)}</p>
          {powerList}
          <p className="loadout-count" aria-live="polite">
            {t.loadout.count(chosen, max)}
          </p>
        </>
      )}
      <div className="pause-actions">
        <button ref={firstButton} type="button" className="btn btn-primary has-detail" data-tour="loadout-play" disabled={empty} onClick={play}>
          <span className="btn-line">
            <span aria-hidden="true">▶</span> {t.loadout.play}
          </span>
          {noPowers && !empty && <small className="btn-detail">{t.loadout.none}</small>}
        </button>
      </div>
    </>
  );
}

/** Lo que se rotula en una carta: "¡Nuevo!" en las que aun no se vieron en el panel y, en las que un brote no dejaba llevar, que han vuelto. */
interface CardBadges {
  readonly fresh: readonly CardId[];
  readonly returned: readonly CardId[];
}

function cardBadges(progress: Progress, cards: readonly CardId[]): CardBadges {
  const { seen, returned } = readCardChoice();
  const fresh = freshCards(seen.length > 0 ? seen : usualCards(cards), cards);
  return { fresh, returned: returnedCards(progress.defeated, cards).filter((card) => !returned.includes(card) && !fresh.includes(card)) };
}

/** El candado de lo que no se quita, en el sitio de la marca. */
function LockMark({ label }: { label: string }) {
  return (
    <>
      <span className="loadout-lock" aria-hidden="true">
        <span className="lock-icon" />
      </span>
      <span className="visually-hidden">{label}</span>
    </>
  );
}

interface CardPickerProps {
  outbreak: OutbreakId;
  progress: Progress;
  kit: OutbreakCards;
  picked: readonly CardId[];
  badges: CardBadges;
  /** Las que senala el tour. */
  example: { readonly out: CardId | undefined; readonly in: CardId | undefined };
  /** Pone o quita la carta; false si no cabe. */
  onToggle: (card: CardId) => boolean;
}

/**
 * Las cartas (T-112): cada una un interruptor con su dibujo, su nombre y lo que cuesta en la partida, y cuantas van. Con las que
 * caben puestas, las demas se ven apagadas; al tocar una, la cuenta dice que hay que dejar otra antes. Sin ninguna, dice que hay
 * que elegir una: "¡A jugar!" se apaga, y en el movil un boton no lleva letra pequena. Las que aun no se vieron llevan "¡Nuevo!"
 * hasta empezar un brote.
 *
 * Las del candado (T-122) van las primeras; al tocarlas se sacude el candado y la cuenta dice por que. Las que no se pueden llevar, apagadas.
 */
function CardPicker({ outbreak, progress, kit, picked, badges, example, onToggle }: CardPickerProps) {
  const t = useText();
  const { cards, rules } = kit;
  const { refusal, refuse, clear } = useRefusal();
  const full = cardsFull(picked);
  const max = LIMITS.maxCards;
  const empty = picked.length === 0;
  const holdText = (card: CardId) => {
    const hold = cardHold(card, rules);
    if (hold === 'locked') return t.loadout.locked;
    return hold === 'barred' && rules.stage ? t.loadout.barred[rules.stage](bossName(t, outbreak)) : null;
  };
  const press = (card: CardId) => {
    const held = holdText(card);
    if (held !== null) refuse(held, card);
    else if (onToggle(card)) clear();
    else refuse(t.loadout.cardsFull(max));
  };
  const count = refusal ? refusal.text : empty ? t.loadout.noCards : t.loadout.count(picked.length, max);
  const tone = refusal && refusal.id !== '' ? ' is-held' : refusal || empty ? ' is-refused' : '';

  return (
    <section className={`loadout-part${rules.stage ? ' is-trial' : ''}`}>
      <h3 className="loadout-part-title">
        {t.loadout.cards}
        <span key={refusal?.times ?? 0} className={`loadout-part-count${tone}`} role="status">
          {count}
        </span>
      </h3>
      <ul className="loadout-cards" data-tour-avoid="list">
        {panelCards(cards, rules).map((card) => {
          const on = picked.includes(card);
          const hold = cardHold(card, rules);
          const blocked = hold === 'barred' || (full && !on);
          const shaken = refusal?.id === card;
          const cost = cardCost(card, progress.upgrades);
          const from = hold === 'locked' ? lockedFrom(outbreak, card) : null;
          const badge = hold !== null ? null : badges.fresh.includes(card) ? t.greenhouse.fresh : badges.returned.includes(card) ? t.loadout.returned : null;
          return (
            <li key={card}>
              <button
                type="button"
                className={`loadout-card${on ? ' is-on' : ''}${blocked ? ' is-full' : ''}${hold === 'locked' ? ' is-locked' : ''}${shaken ? ' is-shaken' : ''}`}
                data-tour={card === example.out ? 'loadout-out' : card === example.in ? 'loadout-in' : undefined}
                aria-pressed={on}
                aria-disabled={blocked || hold === 'locked'}
                title={holdText(card) ?? (blocked ? t.loadout.cardsFull(max) : undefined)}
                onClick={() => press(card)}
              >
                <CardIcon card={card} />
                <span className="loadout-name">{t.hud.cardNames[card]}</span>
                <span className="loadout-price">
                  <span className="coin coin-small" aria-hidden="true" />
                  <span aria-hidden="true">{cost}</span>
                  <span className="visually-hidden">{t.loadout.cardPrice(cost)}</span>
                </span>
                {from !== null && <span className="loadout-from">{t.loadout.lockedFrom(from)}</span>}
                {hold === 'locked' ? <LockMark key={shaken ? refusal.times : 0} label={t.loadout.lockedLabel} /> : <span className="loadout-check" aria-hidden="true" />}
                {hold === 'barred' && <span className="visually-hidden">{t.loadout.barredLabel}</span>}
                {badge !== null && <span className={`loadout-fresh${badge === t.loadout.returned ? ' is-returned' : ''}`}>{badge}</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
