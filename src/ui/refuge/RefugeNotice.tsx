/**
 * El aviso "¡Refugio abierto!" (T-075): al acabar (o saltar) las viñetas de "Ada confia", los supervivientes de Ada entran
 * andando en una tarjeta, suena su llegada y se dice que ya estan en el Refugio del Invernadero. Sale tras las viñetas y
 * antes del aviso de beta y de la victoria (o del aviso de que el Invernadero ha crecido); "¡Bienvenidos!" o Esc lo cierran.
 *
 * `useRefugeNotice` dice cuando sale: la escena de las viñetas avisa de cada secuencia vista y, si es la que abre el
 * Refugio (`REFUGE_STORY`), lo abre. Volver a verla desde "Historia" no cuenta como vista, asi que no lo saca.
 */
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { refugeCue } from '../../game/audio/cues';
import { sfx } from '../../game/audio/sfx';
import { REFUGE } from '../../game/config/balance';
import { REFUGE_STORY } from '../../game/core/refuge';
import { NO_AUTO_FULLSCREEN } from '../useFullscreen';
import { useText } from '../useText';
import { Survivor } from './Survivor';

/** Si toca el aviso: `storySeen` con cada secuencia vista (la de "Ada confia" lo abre) y `close`. */
export function useRefugeNotice() {
  const [open, setOpen] = useState(false);
  const storySeen = useCallback((id: string) => {
    if (id === REFUGE_STORY) setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);
  return { open, storySeen, close };
}

export function RefugeNotice({ onClose }: { onClose: () => void }) {
  const t = useText();
  const titleId = useId();
  const button = useRef<HTMLButtonElement>(null);
  const count = REFUGE.fromAda;

  useEffect(() => {
    sfx.play(refugeCue('arrive').id);
    button.current?.focus({ preventScroll: true });
  }, []);

  // Esc cierra; lo de detras (el Invernadero, que volveria a la portada) no lo recibe.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      event.preventDefault();
      if (!event.repeat) onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  return (
    <div className="pause-overlay is-refuge" role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={`${titleId}-text`} {...{ [NO_AUTO_FULLSCREEN]: '' }}>
      <div className="pause-card refuge-notice">
        <div className="refuge-notice-art" aria-hidden="true">
          {Array.from({ length: count }, (_, i) => (
            <span key={i} className="refuge-notice-walker" style={{ '--i': i } as CSSProperties}>
              <Survivor look={i * 2} index={i} />
            </span>
          ))}
        </div>
        <h2 id={titleId} className="pause-title refuge-notice-title">
          {t.refuge.opened.title}
        </h2>
        <p id={`${titleId}-text`} className="refuge-notice-text">
          {t.refuge.opened.text(count)}
        </p>
        <div className="pause-actions">
          <button ref={button} type="button" className="btn btn-primary" onClick={onClose}>
            {t.refuge.opened.ok}
          </button>
        </div>
      </div>
    </div>
  );
}
