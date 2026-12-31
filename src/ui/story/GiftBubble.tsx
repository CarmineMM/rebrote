/**
 * Un regalo de monedas en pantalla (`GiftBubble`): el de los recaderos del Refugio (T-077), que traen Patty o Ada en la
 * preparacion, y la ayuda de Boxer (`core/boxerHelp.ts`), contra Brain en pleno ataque o al empezar el brote 12. Quien lo trae asoma abajo a la
 * izquierda con su frase y las monedas, y las monedas vuelan desde su retrato al marcador. Al llegar se cobran (la escena las
 * suma al saldo con `claimEvent`, y da su salto dorado); si el bocadillo se va antes, se cobran igual. Es el bocadillo de los
 * comentarios (`RemarkBubble`), con su ritmo: no para el juego y se va solo.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { runnersCue } from '../../game/audio/cues';
import { sfx } from '../../game/audio/sfx';
import { EventBus } from '../../game/EventBus';
import type { CharacterId } from '../../game/view/characters/design';
import { formatAmount } from '../../i18n';
import { useLanguage, useText } from '../useText';
import { reducedMotion } from './Portrait';
import { RemarkBubble } from './RemarkBubble';

/** Las monedas que vuelan al marcador y lo que tarda en salir cada una tras la anterior. */
const FLIGHT = { coins: 5, staggerMs: 90 } as const;

interface GiftBubbleProps {
  speaker: CharacterId;
  /** La frase, ya en el idioma del jugador. */
  line: string;
  /** Monedas que trae. */
  amount: number;
  /** El aviso a la escena para que las cobre (`GameEvents.runnerGiftClaimed` o `boxerHelpClaimed`). */
  claimEvent: string;
  hidden: boolean;
  leaving: boolean;
  onShown: () => void;
  onDismiss: () => void;
  onGone: () => void;
}

export function GiftBubble({ speaker, line, amount, claimEvent, hidden, leaving, onShown, onDismiss, onGone }: GiftBubbleProps) {
  const t = useText();
  const language = useLanguage();
  const [flying, setFlying] = useState(false);
  const claimed = useRef(false);
  const claim = useCallback(() => {
    if (claimed.current) return;
    claimed.current = true;
    EventBus.emit(claimEvent);
  }, [claimEvent]);
  // Si se va antes de que lleguen las monedas (el ataque lo corta), se cobran igual: el regalo ya se vio.
  useEffect(() => () => (flying ? claim() : undefined), [flying, claim]);

  const shown = useCallback(() => {
    onShown();
    sfx.play(runnersCue().id);
    setFlying(true);
  }, [onShown]);

  return (
    <>
      <RemarkBubble
        speaker={speaker}
        expression="happy"
        line={line}
        side="left"
        hidden={hidden}
        leaving={leaving}
        onShown={shown}
        onDismiss={onDismiss}
        onGone={onGone}
      >
        <span className="runner-gift" aria-label={t.story.runnerCoins(formatAmount(amount, language))}>
          <span className="coin" aria-hidden="true" />
          <span aria-hidden="true">+{formatAmount(amount, language)}</span>
        </span>
      </RemarkBubble>
      {flying && <CoinFlight onLanded={claim} />}
    </>
  );
}

/** Donde esta un elemento de la pagina: su centro. */
function centerOf(selector: string): { x: number; y: number } | null {
  const box = document.querySelector(selector)?.getBoundingClientRect();
  return box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : null;
}

/**
 * Las monedas que vuelan del retrato de quien trae el regalo a la moneda del marcador, una tras otra. Al llegar la ultima,
 * `onLanded`. Sin animaciones o sin donde ir, enseguida.
 */
function CoinFlight({ onLanded }: { onLanded: () => void }) {
  const [path] = useState(() => {
    const from = centerOf('.remark.is-left .remark-cameo');
    const to = centerOf('[data-tour="balance"] .coin');
    return from && to && !reducedMotion() ? { from, to } : null;
  });
  useEffect(() => {
    if (!path) onLanded();
  }, [path, onLanded]);
  if (!path) return null;
  return (
    <span className="runner-flight" aria-hidden="true">
      {Array.from({ length: FLIGHT.coins }, (_, i) => (
        <span
          key={i}
          className="coin runner-coin"
          style={
            {
              left: path.from.x,
              top: path.from.y,
              '--dx': `${path.to.x - path.from.x}px`,
              '--dy': `${path.to.y - path.from.y}px`,
              animationDelay: `${i * FLIGHT.staggerMs}ms`,
            } as CSSProperties
          }
          onAnimationEnd={i === FLIGHT.coins - 1 ? onLanded : undefined}
        />
      ))}
    </span>
  );
}
