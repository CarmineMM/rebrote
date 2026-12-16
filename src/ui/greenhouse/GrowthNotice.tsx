/**
 * El aviso de que el Invernadero ha crecido (T-074): la primera vez que se entra con Melissa vencida, una nota dice que Ada
 * ha montado su taller y que al Refugio llegaran los supervivientes, mientras los sitios nuevos laten en el plano. Sale
 * una vez por jugador (`greenhouseSeen.ts`); "¡A verlo!" o Esc lo cierran.
 */
import { useEffect, useId, useRef } from 'react';
import { useText } from '../useText';

export function GrowthNotice({ onClose }: { onClose: () => void }) {
  const t = useText();
  const titleId = useId();
  const ok = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    ok.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="growth-notice" role="alertdialog" aria-labelledby={titleId} aria-describedby={`${titleId}-text`}>
      <span className="growth-notice-sprout" aria-hidden="true" />
      <h2 id={titleId} className="growth-notice-title">
        {t.greenhouse.grew.title}
      </h2>
      <p id={`${titleId}-text`} className="growth-notice-text">
        {t.greenhouse.grew.text}
      </p>
      <button ref={ok} type="button" className="btn btn-primary growth-notice-ok" onClick={onClose}>
        {t.greenhouse.grew.ok}
      </button>
    </div>
  );
}
