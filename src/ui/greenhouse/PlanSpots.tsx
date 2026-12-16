/**
 * Los sitios del plano del Invernadero que se tocan (T-074, IV-03): un boton por sitio, del tamano de su caja en el mundo
 * y en el mismo encuadre que la camara de la escena, con su rotulo colgado encima. La escena pinta lo que hay debajo.
 *
 * El rotulo lleva "¡Nuevo!" en un sitio recien abierto hasta que se entra, un punto dorado si hay algo que hacer dentro
 * (una mejora del Taller que ya se puede pagar o semillas en el cesto del Refugio) y, si algo pide ir ya, su aviso (el
 * cesto lleno, T-075). Con el aviso de que el Invernadero ha crecido abierto, los sitios nuevos laten para que se vean.
 */
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { GREENHOUSE, type Box, type GreenhouseSite } from '../../game/view/greenhouseArt';
import { viewFor, type ViewRect } from '../../game/view/layout';
import { useText } from '../useText';

/** Lo que se ve del mundo en esta ventana: el mismo encuadre que la camara de la escena (ADR-0007, `fitCamera`). */
export function useWorldView(): ViewRect {
  const read = () => viewFor(window.innerWidth / window.innerHeight);
  const [view, setView] = useState(read);
  useEffect(() => {
    const onResize = () => setView(read());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return view;
}

/**
 * Una caja del mundo como posicion en la pantalla (en % de la ventana). `--u` es lo que mide en pantalla un punto del
 * diseno: los rotulos crecen y encogen con el plano.
 */
function placeAt(view: ViewRect, box: Box): CSSProperties {
  return {
    left: `${((box.x - view.x) / view.width) * 100}%`,
    top: `${((box.y - view.y) / view.height) * 100}%`,
    width: `${(box.w / view.width) * 100}%`,
    height: `${(box.h / view.height) * 100}%`,
  };
}

/** Un rotulo de sitio (de madera, de vaquero o de lona), con el punto dorado si hay algo que hacer dentro. */
export function SiteSign({ site, children, dot = false, dotLabel }: { site: GreenhouseSite; children: ReactNode; dot?: boolean; dotLabel?: string }) {
  return (
    <span className={`site-sign is-${site}`}>
      {children}
      {dot && (
        <>
          <span className="site-sign-dot" aria-hidden="true" />
          {dotLabel && <span className="visually-hidden">{dotLabel}</span>}
        </>
      )}
    </span>
  );
}

interface PlanSpotsProps {
  sites: readonly GreenhouseSite[];
  /** Recien abiertos: llevan "¡Nuevo!". */
  fresh: readonly GreenhouseSite[];
  /** Con algo que hacer dentro: llevan el punto dorado. */
  news: readonly GreenhouseSite[];
  /** Lo que dice el punto de un sitio si no es lo de siempre: en el Refugio, que ha llegado alguien nuevo (T-076). */
  newsLabels?: Partial<Record<GreenhouseSite, string>>;
  /** Lo que pide ir ya a un sitio, escrito en su rotulo: el cesto lleno del Refugio (T-075). */
  alerts?: Partial<Record<GreenhouseSite, string>>;
  /** El aviso de que el Invernadero ha crecido esta abierto: los nuevos laten. */
  pointing: boolean;
  /** Se ha ido a un sitio: los rotulos se apagan y no se pueden tocar. */
  away: boolean;
  onOpen: (site: GreenhouseSite, button: HTMLButtonElement) => void;
}

export function PlanSpots({ sites, fresh, news, newsLabels = {}, alerts = {}, pointing, away, onOpen }: PlanSpotsProps) {
  const t = useText();
  const view = useWorldView();
  const unit = typeof window === 'undefined' ? 1 : window.innerWidth / view.width;
  return (
    <div className={`plan-spots${away ? ' is-away' : ''}`} style={{ '--u': `${unit}px` } as CSSProperties} inert={away}>
      {sites.map((site) => {
        const isFresh = fresh.includes(site);
        return (
          <button
            key={site}
            type="button"
            className={`plan-spot is-${site}${pointing && isFresh ? ' is-pointed' : ''}`}
            style={placeAt(view, GREENHOUSE.spots[site])}
            onClick={(event) => onOpen(site, event.currentTarget)}
          >
            <SiteSign site={site} dot={news.includes(site)} dotLabel={newsLabels[site] ?? { workshop: t.workshop.ready, refuge: t.refuge.ready, research: t.research.ready, lab: undefined }[site]}>
              {t.greenhouse.sites[site]}
              {isFresh && <span className="site-fresh">{t.greenhouse.fresh}</span>}
              {alerts[site] && !isFresh && <span className="site-fresh is-alert">{alerts[site]}</span>}
            </SiteSign>
          </button>
        );
      })}
    </div>
  );
}
