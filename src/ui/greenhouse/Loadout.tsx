/**
 * Lo que se lleva a un brote (`Loadout`), en el menu del Invernadero antes de empezarlo: los inventos y los ingenios (T-022,
 * T-081) y, con mas cartas de las que caben, tambien las cartas (T-112).
 *
 * Ninguna carta es obligatoria ni se aconseja (EC-01): el panel no dice que falte nada, ni pregunta. Las reglas estan en
 * `core/cards.ts` y `core/shop.ts`; lo elegido se guarda al momento (`cardChoice.ts` y el progreso).
 */
import { useEffect, useRef, useState, type RefObject } from 'react';
import { LIMITS } from '../../game/config/balance';
import { readCardChoice, writeCardChoice } from '../../game/cardChoice';
import { cardsFull, chosenCards, choosesCards, freshCards, toggleCard } from '../../game/core/cards';
import { cardCost, type CardId } from '../../game/core/match';
import type { OutbreakId } from '../../game/core/outbreaks';
import type { PowerId } from '../../game/core/powers';
import { carryLimit } from '../../game/core/research';
import { carriable, carryBlocker, ownedLevel } from '../../game/core/shop';
import type { Progress } from '../../game/progress';
import { CardIcon } from '../Card';
import { outbreakTitle } from '../outbreakName';
import { PowerIcon } from '../PowerPanel';
import type { MenuTour } from '../tour/useTours';
import { useText } from '../useText';

interface LoadoutProps {
  outbreak: OutbreakId;
  progress: Progress;
  /** Las cartas que tiene (T-112); con las que caben o menos, el panel no habla de cartas. */
  cards: readonly CardId[];
  /** El tour que ensena a quitar y a poner una carta la primera vez (EC-05). */
  tour: MenuTour;
  titleId: string;
  firstButton: RefObject<HTMLButtonElement | null>;
  onToggle: (id: PowerId) => void;
  onPlay: () => void;
  onBack: () => void;
}

/** Lo que se queda en pantalla "deja otra antes", tras tocar una carta que no cabe. */
const REFUSED_MS = 2600;

/**
 * Antes de empezar un brote (T-022, T-04): cada invento o ingenio, un interruptor con su dibujo, su nombre y su nivel, y
 * cuantos lleva de los que caben (O-02). Lo elegido se guarda y la proxima vez sale igual. Con el maximo elegido, los demas se
 * ven apagados y dicen que hay que dejar otro antes. "¡A jugar!" empieza el brote con lo elegido (o sin poderes).
 *
 * Con cartas que elegir (T-112), estas van encima, igual pero con su precio, y sin ninguna no se puede empezar.
 */
export function Loadout({ outbreak, progress, cards, tour, titleId, firstButton, onToggle, onPlay, onBack }: LoadoutProps) {
  const t = useText();
  const picking = choosesCards(cards);
  const [picked, setPicked] = useState<readonly CardId[]>(() => chosenCards(readCardChoice().cards, cards));
  const powers = carriable(progress);
  const max = carryLimit(progress.research);
  const chosen = progress.carried.length;
  const noPowers = powers.length > 0 && chosen === 0;
  const empty = picking && picked.length === 0;

  const toggle = (card: CardId) => {
    const next = toggleCard(picked, card);
    if (next === picked) return false;
    setPicked(next);
    // Sin ninguna no se empieza: se sigue recordando la ultima eleccion con la que se podia jugar.
    if (next.length > 0) writeCardChoice({ ...readCardChoice(), cards: next });
    tour.cue(next.length < picked.length ? 'cardOut' : 'cardIn');
    return true;
  };

  const play = () => {
    if (picking) {
      writeCardChoice({ cards: picked, seen: cards });
      tour.finish();
    }
    onPlay();
  };

  // El tour de elegir cartas (EC-05) sale con el panel y se va con el. Al acabar, el foco vuelve a "¡A jugar!".
  const { open, on } = tour;
  useEffect(() => {
    if (!picking) return;
    open('cards');
    return () => open(null);
  }, [picking, open]);
  const toured = useRef(false);
  useEffect(() => {
    if (toured.current && !on) firstButton.current?.focus({ preventScroll: true });
    toured.current = on;
  }, [on, firstButton]);

  const powerList = (
    <ul className="loadout-list">
      {powers.map((id) => {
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
  const powersTitle = Object.keys(progress.devices).length > 0 ? t.loadout.titleWithDevices : t.loadout.title;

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
          <CardPicker progress={progress} cards={cards} picked={picked} onToggle={toggle} />
          {powers.length > 0 && (
            <section className="loadout-part">
              <h3 className="loadout-part-title">
                {powersTitle}
                <span className="loadout-part-count" aria-live="polite">
                  {t.loadout.count(chosen, max)}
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

interface CardPickerProps {
  progress: Progress;
  cards: readonly CardId[];
  picked: readonly CardId[];
  /** Pone o quita la carta; false si no cabe. */
  onToggle: (card: CardId) => boolean;
}

/**
 * Las cartas (T-112): cada una un interruptor con su dibujo, su nombre y lo que cuesta en la partida, y cuantas van. Con las que
 * caben puestas, las demas se ven apagadas; al tocar una, la cuenta dice que hay que dejar otra antes. Sin ninguna, dice que hay
 * que elegir una: "¡A jugar!" se apaga, y en el movil un boton no lleva letra pequena. Las que aun no se vieron llevan "¡Nuevo!"
 * hasta empezar un brote.
 */
function CardPicker({ progress, cards, picked, onToggle }: CardPickerProps) {
  const t = useText();
  const [fresh] = useState(() => freshCards(readCardChoice().seen, cards));
  // Las de ejemplo del tour: la disparadora (o la primera que lleve) sale, y entra la nueva (o la primera que no lleve).
  const [example] = useState(() => ({
    out: picked.includes('shooter') ? 'shooter' : picked[0],
    in: fresh.find((card) => !picked.includes(card)) ?? cards.find((card) => !picked.includes(card)),
  }));
  /** Cuantas veces toco una que no cabe: la cuenta lo dice un rato y se sacude cada vez. */
  const [refused, setRefused] = useState(0);
  useEffect(() => {
    if (refused === 0) return;
    const timer = window.setTimeout(() => setRefused(0), REFUSED_MS);
    return () => window.clearTimeout(timer);
  }, [refused]);
  const press = (card: CardId) => {
    const done = onToggle(card);
    setRefused((times) => (done ? 0 : times + 1));
  };
  const full = cardsFull(picked);
  const max = LIMITS.maxCards;
  const empty = picked.length === 0;
  const count = refused > 0 ? t.loadout.cardsFull(max) : empty ? t.loadout.noCards : t.loadout.count(picked.length, max);

  return (
    <section className="loadout-part">
      <h3 className="loadout-part-title">
        {t.loadout.cards}
        <span key={refused} className={`loadout-part-count${refused > 0 || empty ? ' is-refused' : ''}`} role="status">
          {count}
        </span>
      </h3>
      <ul className="loadout-cards" data-tour-avoid="list">
        {cards.map((card) => {
          const on = picked.includes(card);
          const blocked = full && !on;
          const cost = cardCost(card, progress.upgrades);
          return (
            <li key={card}>
              <button
                type="button"
                className={`loadout-card${on ? ' is-on' : ''}${blocked ? ' is-full' : ''}`}
                data-tour={card === example.out ? 'loadout-out' : card === example.in ? 'loadout-in' : undefined}
                aria-pressed={on}
                aria-disabled={blocked}
                title={blocked ? t.loadout.cardsFull(max) : undefined}
                onClick={() => press(card)}
              >
                <CardIcon card={card} />
                <span className="loadout-name">{t.hud.cardNames[card]}</span>
                <span className="loadout-price">
                  <span className="coin coin-small" aria-hidden="true" />
                  <span aria-hidden="true">{cost}</span>
                  <span className="visually-hidden">{t.loadout.cardPrice(cost)}</span>
                </span>
                <span className="loadout-check" aria-hidden="true" />
                {fresh.includes(card) && <span className="loadout-fresh">{t.greenhouse.fresh}</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
