/**
 * Comentario de la historia en pantalla (T-043, HG-01, `RemarkBubble`): el retrato redondo de quien habla en una esquina
 * de abajo y un bocadillo pequeno con su frase, letra a letra y con su voz.
 *
 * Un comentario de la historia (T-043, HG-01) sale en la esquina de abajo a la derecha, por donde entran los enemigos (en la
 * preparacion no hay ninguno), con el bocadillo a su lado con su nombre y la frase. El regalo de los recaderos (T-077,
 * `GiftBubble`) usa el mismo, igual que la ayuda de Boxer contra Brain, a la izquierda y con lo que traen dentro del bocadillo, y
 * los animos al usar un invento (T-127, `praise.ts`), tambien a la izquierda, mas rapidos y a veces dichos por dos a coro (`partner`). No para el juego ni tapa la bandeja,
 * los inventos o la barra de sobrecarga, y solo el bocadillo recoge toques: el resto del tablero se sigue usando. Espera un
 * poco a salir, se queda lo justo para leerlo (`REMARK`, HG-03) y se va solo; un toque lo cierra antes.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CAST } from '../../game/view/characters/cast';
import type { CharacterId, Expression } from '../../game/view/characters/design';
import { useSnugText } from '../useSnugText';
import { useText } from '../useText';
import { Cameo, SpokenText, reducedMotion, toneStyle, useSpeech } from './Portrait';
import { REMARK, REMARK_LEAVE_MS, remarkHoldMs, type RemarkPace } from './remarks';

interface RemarkBubbleProps {
  speaker: CharacterId;
  /** Quien lo dice a la vez, a su lado (T-127: Patty y Ada, con A toda marcha). */
  partner?: CharacterId;
  expression: Expression;
  /** La frase, ya en el idioma del jugador (y con su nombre, si la usa). */
  line: string;
  /** La esquina: la derecha (los comentarios) o la izquierda (los recaderos, T-077). */
  side?: 'left' | 'right';
  /** Lo que tarda en salir y lo que dura: el de los comentarios, si no se dice otro. */
  pace?: RemarkPace;
  /** Los retratos dan saltos de alegria (los animos, T-127). */
  hopping?: boolean;
  /** Lo que va en el bocadillo debajo de la frase (las monedas de los recaderos). */
  children?: ReactNode;
  /** Algo encima (`useRemark`): no se ve, no habla y su reloj no corre; al destaparse sigue donde iba. */
  hidden: boolean;
  /** Se va: cerrado, acabado o cortado por el ataque (HG-04). */
  leaving: boolean;
  /** Ya se ve: cuenta como visto. */
  onShown: () => void;
  /** Un toque o se acabo su tiempo. */
  onDismiss: () => void;
  /** Ya se fue del todo. */
  onGone: () => void;
}

export function RemarkBubble({ speaker, partner, expression, line, side = 'right', pace = REMARK, hopping = false, children, hidden, leaving, onShown, onDismiss, onGone }: RemarkBubbleProps) {
  const t = useText();
  const [visible, setVisible] = useState(false);
  const text = visible ? line : '';
  const textRef = useSnugText<HTMLSpanElement>(text);
  const speech = useSpeech({ speaker, text, delayMs: 220, sound: 'voice', paused: hidden || leaving });
  // Quien hace coro habla a la vez, un pelo despues: si las dos voces van clavadas, suenan a una sola. Sin nadie, callado.
  const chorus = useSpeech({ speaker: partner ?? speaker, text: partner ? text : '', delayMs: 270, sound: 'voice', paused: hidden || leaving || !partner });
  /** Lo que lleva esperando a salir y lo que lleva en pantalla con la frase entera. Solo corre si se ve. */
  const clock = useRef({ waited: 0, held: 0, last: null as number | null });
  const done = visible && speech.done;

  // Su reloj: la espera antes de salir y, dicha la frase, lo que se queda. Tapado o yendose, quieto.
  useEffect(() => {
    if (hidden || leaving) return;
    let frame = 0;
    const tick = (now: number) => {
      const c = clock.current;
      const dt = c.last === null ? 0 : Math.min(100, now - c.last);
      c.last = now;
      if (!visible) {
        c.waited += dt;
        if (c.waited >= pace.delayMs) {
          setVisible(true);
          return;
        }
      } else if (done) {
        c.held += dt;
        if (c.held >= remarkHoldMs(text, pace)) {
          onDismiss();
          return;
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      clock.current.last = null;
    };
  }, [hidden, leaving, visible, done, text, pace, onDismiss]);

  useEffect(() => {
    if (visible) onShown();
  }, [visible, onShown]);

  // Se va con una animacion corta; sin animaciones, en el acto.
  useEffect(() => {
    if (!leaving) return;
    if (!visible || reducedMotion()) return onGone();
    const timer = window.setTimeout(onGone, REMARK_LEAVE_MS);
    return () => window.clearTimeout(timer);
  }, [leaving, visible, onGone]);

  if (!visible) return null;
  const design = CAST[speaker];
  const { names } = t.story;
  return (
    <div className={`remark is-${speaker} is-${side}${partner ? ' is-duo' : ''}${hopping ? ' is-hopping' : ''}${hidden ? ' is-hidden' : ''}${leaving ? ' is-leaving' : ''}`} style={toneStyle(design)} role="status">
      <button type="button" className="remark-card" title={t.story.closeRemark} onClick={onDismiss} tabIndex={-1} data-silent>
        <span className="remark-bubble">
          <span className="remark-name">{partner ? t.story.together(names[speaker], names[partner]) : names[speaker]}</span>
          <span ref={textRef} className="remark-text">
            <SpokenText text={text} typed={speech.typed} />
          </span>
          {children}
        </span>
        {partner && <Cameo speaker={partner} expression={expression} open={chorus.open} blink={chorus.blink} className="remark-cameo is-partner" />}
        <Cameo speaker={speaker} expression={expression} open={speech.open} blink={speech.blink} className="remark-cameo" />
      </button>
    </div>
  );
}
