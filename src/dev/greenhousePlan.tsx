/**
 * Propuesta a) del Invernadero nuevo (T-074, `PlanMockup`): el plano, el Invernadero visto entero como un lugar, con
 * tres sitios que se tocan (la mesa de Patty, el banco de Ada y el rincon de los supervivientes) y el menu en una esquina.
 *
 * Los sitios se dibujan con SVG en coordenadas del mundo sobre el refugio de fondo, en el mismo encuadre que la camara del
 * juego (`useDesignView`), asi que encajan a cualquier tamano; en el juego los pintaria la escena (regla 3). Por capas: lo
 * de la pared (estanteria, tablero de herramientas, litera), los bustos de Patty y Ada, lo de delante (mesa, banco,
 * semillero) y encima los botones de cada sitio con su rotulo. Antes de vencer a Melissa (IV-02 a) solo esta la mesa de
 * Patty: donde iran el banco y el rincon hay cajas, sacos y macetas.
 *
 * Tocar un sitio es ir alli (IV-03): la camara se acerca a el, el plano se desenfoca y encima sale su panel con quien lo
 * lleva (`greenhouseVisit.tsx`); volver aleja la camara. Con movimiento reducido no hay viaje.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { NurseryArt } from '../game/EventBus';
import type { Progress } from '../game/progress';
import type { ViewRect } from '../game/view/layout';
import { TitleScreen } from '../ui/TitleScreen';
import { MenuButtons, PLAYER_NAME, RefugeCanvas, SiteSign, Wallet, crossbowPhoto, placeAt, useDesignView, viewBoxOf, type MockSetup } from './greenhouseKit';
import { Bust, FreshTag, siteHasNews, useMockup, useSiteNames, type Site } from './greenhouseSites';
import { SiteVisit } from './greenhouseVisit';
import { SurvivorBody } from './refugeMock';

/** Donde esta cada sitio en el mundo (diseno de 1600 x 900): la caja que se toca y donde va el busto de quien lo lleva. */
const SPOTS: Record<Site, { x: number; y: number; w: number; h: number }> = {
  lab: { x: 60, y: 430, w: 520, h: 420 },
  workshop: { x: 600, y: 420, w: 470, h: 430 },
  refuge: { x: 1080, y: 440, w: 510, h: 430 },
};
const BUSTS = {
  patty: { x: 268, y: 448, w: 222, h: 250 },
  ada: { x: 846, y: 446, w: 222, h: 250 },
} as const;

/** Una rueda dentada: `teeth` dientes alrededor de un aro de radio `r`. */
function gearPath(cx: number, cy: number, r: number, teeth: number): string {
  const points: string[] = [];
  for (let i = 0; i < teeth * 4; i++) {
    const a = (i / (teeth * 4)) * Math.PI * 2;
    const rr = i % 4 < 2 ? r : r * 0.78;
    points.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
  }
  return `M${points.join(' L')} Z`;
}

/** Un superviviente en el plano: la figurita de las fichas, grande. `lean` lo inclina un poco (trabajando). */
function Person({ x, y, scale = 4, look, lean = 0, className = '' }: { x: number; y: number; scale?: number; look: number; lean?: number; className?: string }) {
  return (
    <g transform={`translate(${x - 12 * scale} ${y - 32 * scale}) scale(${scale}) rotate(${lean} 12 30)`}>
      <g className={`ghp-person ${className}`} style={{ '--i': look } as CSSProperties}>
        <SurvivorBody look={look} />
      </g>
    </g>
  );
}

/** Un tarro del Laboratorio con su luz de color, sobre la mesa. */
function Jar({ x, color, i }: { x: number; color: string; i: number }) {
  return (
    <g className="ghp-jar" style={{ '--i': i } as CSSProperties}>
      <circle className="ghp-jar-glow" cx={x + 28} cy={642} r={30} fill={color} />
      <path d={`M${x + 4} 618 C${x + 4} 604 ${x + 52} 604 ${x + 52} 618 L${x + 54} 672 C${x + 54} 684 ${x + 2} 684 ${x + 2} 672 Z`} fill="rgba(190,225,245,0.22)" stroke="rgba(225,242,255,0.7)" strokeWidth="2.5" />
      <rect x={x + 12} y={598} width={32} height={14} rx={4} fill="#b07d4b" stroke="#6b4320" strokeWidth="2" />
      <path d={`M${x + 12} 626 L${x + 12} 664`} stroke="rgba(255,255,255,0.5)" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

/** Lo que va en la pared, detras de los bustos: la estanteria de Patty, el tablero de Ada y la litera del Refugio. */
function BackLayer({ melissa }: { melissa: boolean }) {
  return (
    <>
      {/* Estanteria de Patty con frascos y un manojo de hierbas colgado. */}
      <g className="ghp-shelf">
        <rect x={84} y={552} width={250} height={12} rx={3} fill="#8a5a32" stroke="#3a2210" strokeWidth="2" />
        <path d="M110 564 L110 590 L130 564 M300 564 L300 590 L280 564" stroke="#3a2210" strokeWidth="5" fill="none" />
        <path d="M112 552 L112 520 C112 512 132 512 132 520 L132 552 Z" fill="#6fd1a4" stroke="#1d4a3a" strokeWidth="2" />
        <path d="M160 552 L166 510 L180 510 L186 552 Z" fill="#e58bd0" stroke="#5a1d4a" strokeWidth="2" />
        <circle cx={232} cy={535} r={17} fill="#ffd36b" stroke="#7a5310" strokeWidth="2" />
        <rect x={226} y={508} width={12} height={12} fill="#b07d4b" />
        <path d="M278 552 L278 524 L300 524 L300 552 Z" fill="#7aa7e8" stroke="#1d3a5a" strokeWidth="2" />
        <path d="M470 470 L470 520 M450 520 C455 560 485 560 490 520 Z" stroke="#4f7a2a" strokeWidth="3" fill="#78b84a" />
      </g>
      {melissa ? (
        <>
          {/* Tablero de herramientas de Ada: vaquero con costuras y remaches de laton. */}
          <g className="ghp-new">
            <rect x={630} y={438} width={380} height={206} rx={10} fill="#3f5f8c" stroke="#18263c" strokeWidth="5" />
            <rect x={642} y={450} width={356} height={182} rx={6} fill="none" stroke="rgba(219,231,246,0.55)" strokeWidth="2" strokeDasharray="7 5" />
            {[0, 1, 2, 3].map((i) => (
              <circle key={i} cx={i % 2 ? 994 : 646} cy={i < 2 ? 454 : 628} r={6} fill="#e0b85a" stroke="#7a5a1a" strokeWidth="1.5" />
            ))}
            <path d="M672 474 L672 560 M660 474 L684 474 L684 490 L660 490 Z" stroke="#9aa6b5" strokeWidth="9" strokeLinecap="round" fill="none" />
            <path d="M720 470 L720 580" stroke="#8a5a32" strokeWidth="9" strokeLinecap="round" />
            <rect x={702} y={462} width={36} height={22} rx={4} fill="#9aa6b5" stroke="#4b5563" strokeWidth="2" />
            <path d={gearPath(786, 506, 26, 9)} fill="#8eaed8" stroke="#22385a" strokeWidth="2.5" />
            <circle cx={786} cy={506} r={8} fill="#1b2a40" />
            <path d={gearPath(830, 560, 18, 7)} fill="#b8d2f2" stroke="#22385a" strokeWidth="2.5" />
            <circle cx={830} cy={560} r={5} fill="#1b2a40" />
            <circle cx={790} cy={590} r={22} fill="none" stroke="#d9b98a" strokeWidth="6" />
            <circle cx={790} cy={590} r={12} fill="none" stroke="#c99a5e" strokeWidth="5" />
          </g>
          {/* El rincon de los supervivientes: tendedero y litera, con alguien que duerme arriba. */}
          <g className="ghp-new is-late">
            <path d="M1100 474 Q1250 500 1392 478" stroke="#d9c7a0" strokeWidth="2.5" fill="none" />
            <path d="M1150 484 L1190 488 L1186 526 L1154 522 Z" fill="#c8553d" stroke="#5a2010" strokeWidth="2" />
            <path d="M1220 492 L1262 492 L1266 516 L1216 516 Z" fill="#e0a43a" stroke="#6b4a10" strokeWidth="2" />
            <path d="M1300 490 L1336 488 L1340 534 L1318 526 L1302 534 Z" fill="#5a7bbf" stroke="#1d3a6b" strokeWidth="2" />
            <rect x={1396} y={470} width={14} height={370} rx={4} fill="#6b4320" />
            <rect x={1562} y={470} width={14} height={370} rx={4} fill="#6b4320" />
            <rect x={1400} y={572} width={172} height={22} rx={6} fill="#ece0c6" stroke="#6b5a3a" strokeWidth="2" />
            <rect x={1400} y={742} width={172} height={22} rx={6} fill="#ece0c6" stroke="#6b5a3a" strokeWidth="2" />
            <rect x={1520} y={556} width={44} height={20} rx={8} fill="#fff6dc" stroke="#6b5a3a" strokeWidth="2" />
            <circle cx={1512} cy={560} r={13} fill="#c58c5c" stroke="#2a1a10" strokeWidth="2" />
            <path d="M1404 566 C1430 540 1490 544 1506 566 Z" fill="#7a9f4a" stroke="#2f4a1a" strokeWidth="2" />
            <path d="M1404 566 L1506 566 L1506 580 L1404 580 Z" fill="#7a9f4a" />
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={1404 + i * 42} y={736} width={40} height={12} fill={['#c8553d', '#e0a43a', '#4f8a5b', '#9b5fa8'][i]} />
            ))}
            <path d="M1396 520 L1576 520" stroke="#6b4320" strokeWidth="8" />
            <path d="M1396 690 L1576 690" stroke="#6b4320" strokeWidth="8" />
          </g>
        </>
      ) : (
        <Storage />
      )}
    </>
  );
}

/** Antes de Melissa, donde iran el Taller y el Refugio: cajas, sacos y macetas, nada que se pueda tocar. */
function Storage() {
  return (
    <g className="ghp-storage">
      <rect x={700} y={640} width={120} height={100} rx={6} fill="#8a5a32" stroke="#3a2210" strokeWidth="3" />
      <path d="M700 690 L820 690 M760 640 L760 740" stroke="#3a2210" strokeWidth="3" />
      <rect x={830} y={670} width={90} height={70} rx={6} fill="#a8743f" stroke="#3a2210" strokeWidth="3" />
      <rect x={724} y={560} width={84} height={80} rx={6} fill="#a8743f" stroke="#3a2210" strokeWidth="3" />
      <ellipse cx={1010} cy={740} rx={60} ry={40} fill="#c9b48a" stroke="#6b5a3a" strokeWidth="3" />
      <ellipse cx={1090} cy={748} rx={54} ry={34} fill="#bba57a" stroke="#6b5a3a" strokeWidth="3" />
      {[1240, 1380, 1500].map((x, i) => (
        <g key={x}>
          <path d={`M${x - 36} 700 L${x + 36} 700 L${x + 28} 770 L${x - 28} 770 Z`} fill="#b8643a" stroke="#4a2010" strokeWidth="3" />
          <path d={`M${x} 700 C${x} 650 ${x - 6} 630 ${x - 4} ${600 - i * 20}`} stroke="#3f7d2a" strokeWidth="5" fill="none" />
          <path d={`M${x - 2} 650 C${x - 40} 640 ${x - 46} 610 ${x - 40} 600 C${x - 14} 606 ${x - 4} 626 ${x - 2} 650 Z`} fill="#74cc48" stroke="#1f4d16" strokeWidth="2" />
          <path d={`M${x} 630 C${x + 36} 620 ${x + 44} 590 ${x + 38} 580 C${x + 12} 586 ${x + 2} 606 ${x} 630 Z`} fill="#9be564" stroke="#1f4d16" strokeWidth="2" />
        </g>
      ))}
    </g>
  );
}

/** Lo de delante de los bustos: la mesa de Patty con sus tarros y la lata, el banco de Ada con la ballesta, y el semillero. */
function FrontLayer({ melissa, progress, nursery, basket }: { melissa: boolean; progress: Progress; nursery: NurseryArt; basket: number }) {
  return (
    <>
      <g className="ghp-table">
        <Jar x={96} color="#ff6e6e" i={0} />
        <Jar x={160} color="#78dcff" i={1} />
        <Jar x={224} color="#ffd65a" i={2} />
        <image href={nursery[progress.baseLevel]} x={466} y={560} width={124} height={124} />
        <rect x={490} y={650} width={76} height={34} rx={5} fill="#9aa6b5" stroke="#4b5563" strokeWidth="2.5" />
        <rect x={70} y={682} width={500} height={22} rx={5} fill="#a8743f" stroke="#3a2210" strokeWidth="3" />
        <rect x={86} y={704} width={468} height={36} fill="#7a4e28" stroke="#3a2210" strokeWidth="3" />
        <rect x={104} y={740} width={22} height={100} fill="#6b4320" stroke="#3a2210" strokeWidth="2" />
        <rect x={514} y={740} width={22} height={100} fill="#6b4320" stroke="#3a2210" strokeWidth="2" />
      </g>
      {melissa && (
        <>
          <g className="ghp-bench ghp-new">
            <image href={crossbowPhoto(progress.upgrades)} x={650} y={486} width={210} height={210} />
            <rect x={604} y={664} width={36} height={26} rx={4} fill="#7c8694" stroke="#3b4350" strokeWidth="2.5" />
            <rect x={608} y={688} width={460} height={26} rx={5} fill="#6b4320" stroke="#2a190d" strokeWidth="3" />
            <rect x={622} y={714} width={432} height={30} fill="#4f3018" stroke="#2a190d" strokeWidth="3" />
            <rect x={640} y={744} width={22} height={100} fill="#3f2512" />
            <rect x={1020} y={744} width={22} height={100} fill="#3f2512" />
            <rect x={640} y={800} width={400} height={12} fill="#3f2512" />
            <path d={gearPath(720, 786, 16, 7)} fill="#8eaed8" stroke="#22385a" strokeWidth="2" />
            <path d={gearPath(752, 790, 12, 6)} fill="#b8d2f2" stroke="#22385a" strokeWidth="2" />
            <path d={gearPath(960, 784, 18, 8)} fill="#8eaed8" stroke="#22385a" strokeWidth="2" />
          </g>
          <g className="ghp-refuge ghp-new is-late">
            <Person x={1146} y={754} look={0} lean={-6} className="is-working" />
            <Person x={1252} y={754} look={2} lean={5} className="is-working" />
            <rect x={1086} y={736} width={226} height={58} rx={6} fill="#8a5a32" stroke="#3a2210" strokeWidth="3" />
            <path d="M1086 756 L1312 756 M1086 776 L1312 776" stroke="#5c3b22" strokeWidth="2" />
            <rect x={1092} y={726} width={214} height={14} rx={6} fill="#4a2f1a" />
            {[1112, 1150, 1188, 1226, 1264, 1296].map((x, i) => (
              <g key={x} className="ghp-sprout" style={{ '--i': i } as CSSProperties}>
                <path d={`M${x} 728 L${x} 712`} stroke="#3f7d2a" strokeWidth="3" />
                <path d={`M${x} 716 C${x - 12} 716 ${x - 14} 706 ${x - 12} 702 C${x - 4} 702 ${x} 708 ${x} 716 Z`} fill="#9be564" stroke="#1f4d16" strokeWidth="1.5" />
                <path d={`M${x} 712 C${x + 12} 712 ${x + 14} 702 ${x + 12} 698 C${x + 4} 698 ${x} 704 ${x} 712 Z`} fill="#74cc48" stroke="#1f4d16" strokeWidth="1.5" />
              </g>
            ))}
            <g className="ghp-basket">
              {basket > 0 && <ellipse cx={1352} cy={756} rx={34} ry={16} fill="#c9945e" stroke="#6b4320" strokeWidth="2" />}
              {basket > 0 &&
                [0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={1330 + i * 11} cy={750 - (i % 2) * 6} rx={6} ry={4} fill="#8a5a32" stroke="#3a2210" strokeWidth="1" />)}
              <path d="M1316 758 L1388 758 L1380 800 L1324 800 Z" fill="#c9a26a" stroke="#6b4320" strokeWidth="3" />
              <path d="M1322 772 L1384 772 M1326 786 L1380 786" stroke="#8a6a3a" strokeWidth="2" />
            </g>
            <Person x={1444} y={846} look={3} />
            <Person x={1528} y={850} look={1} />
          </g>
        </>
      )}
    </>
  );
}

/** El boton de un sitio: toda su caja, con su rotulo arriba. Al pasar o con el foco, el sitio se ilumina. */
function SpotButton({ site, view, label, dot, fresh, onOpen }: { site: Site; view: ViewRect; label: string; dot: boolean; fresh: boolean; onOpen: () => void }) {
  const { x, y, w, h } = SPOTS[site];
  return (
    <button type="button" className={`ghp-spot is-${site}`} style={placeAt(view, x, y, w, h)} aria-label={label} onClick={onOpen}>
      <SiteSign tone={site} dot={dot}>
        {label}
        {fresh && <FreshTag />}
      </SiteSign>
    </button>
  );
}

/** Cuanto se acerca la camara al ir a un sitio, y lo que tarda en volver (lo que dura la salida del panel). */
const VISIT_ZOOM = 2.6;
const LEAVE_MS = 260;

/**
 * La camara puesta sobre un sitio: el plano escalado `VISIT_ZOOM` veces con el sitio lo mas al centro posible, sin
 * dejar ver lo que hay fuera del decorado. En el juego lo haria la camara de la escena (`zoomTo` y `pan`).
 */
function cameraOn(site: Site, view: ViewRect): string {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const spot = SPOTS[site];
  const fx = ((spot.x + spot.w / 2 - view.x) / view.width) * width;
  const fy = ((spot.y + spot.h * 0.4 - view.y) / view.height) * height;
  const inside = (value: number, min: number) => Math.min(0, Math.max(min, value));
  const tx = inside(width / 2 - VISIT_ZOOM * fx, width - VISIT_ZOOM * width);
  const ty = inside(height / 2 - VISIT_ZOOM * fy, height - VISIT_ZOOM * height);
  return `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${VISIT_ZOOM})`;
}

export function PlanMockup({ setup }: { setup: MockSetup }) {
  const m = useMockup(setup);
  const names = useSiteNames();
  const view = useDesignView();
  /** El sitio al que se ha ido, y si se esta volviendo. */
  const [visit, setVisit] = useState<{ site: Site; leaving: boolean } | null>(null);
  const leaveTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(leaveTimer.current), []);
  const there = visit && !visit.leaving ? visit.site : null;
  const goBack = useCallback(() => {
    setVisit((current) => (current && !current.leaving ? { ...current, leaving: true } : current));
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => setVisit(null), LEAVE_MS);
  }, []);
  const unit = typeof window === 'undefined' ? 1 : window.innerWidth / view.width;
  const away = (who: 'patty' | 'ada') => (there === (who === 'patty' ? 'lab' : 'workshop') ? ' is-away' : '');
  const svg = (className: string, children: ReactNode) => (
    <svg className={`ghp-layer ${className}`} viewBox={viewBoxOf(view)} preserveAspectRatio="none" aria-hidden="true">
      {children}
    </svg>
  );
  return (
    <main className={`app ghm ghm-plan${there ? ' is-visiting' : ''}`} style={{ '--u': `${unit}px` } as CSSProperties}>
      <div className="ghp-world" style={{ transform: there ? cameraOn(there, view) : undefined }}>
        <RefugeCanvas />
        <div className="ghp-scene" inert={visit !== null}>
          {svg('is-back', <BackLayer melissa={setup.melissa} />)}
          <Bust who="patty" className={`ghp-bust${away('patty')}`} style={placeAt(view, BUSTS.patty.x, BUSTS.patty.y, BUSTS.patty.w, BUSTS.patty.h)} />
          {setup.melissa && <Bust who="ada" className={`ghp-bust ghp-new${away('ada')}`} style={placeAt(view, BUSTS.ada.x, BUSTS.ada.y, BUSTS.ada.w, BUSTS.ada.h)} />}
          {svg('is-front', <FrontLayer melissa={setup.melissa} progress={m.progress} nursery={m.nursery} basket={m.basket} />)}
          {m.sites.map((site) => (
            <SpotButton
              key={site}
              site={site}
              view={view}
              label={names[site].long}
              dot={siteHasNews(site, m.progress, m.basket)}
              fresh={m.fresh.includes(site)}
              onOpen={() => {
                window.clearTimeout(leaveTimer.current);
                setVisit({ site, leaving: false });
                m.visit(site);
              }}
            />
          ))}
        </div>
      </div>
      <TitleScreen greenhouse player={PLAYER_NAME}>
        <nav className="title-panel pause-card greenhouse-panel ghp-menu" inert={visit !== null}>
          <Wallet progress={m.progress} melissa={setup.melissa} />
          <MenuButtons progress={m.progress} saved={m.saved} compact />
        </nav>
        {visit && (
          <SiteVisit key={visit.site} site={visit.site} label={names[visit.site].long} progress={m.progress} melissa={setup.melissa} leaving={visit.leaving} onClose={goBack}>
            {m.panel(visit.site)}
          </SiteVisit>
        )}
      </TitleScreen>
    </main>
  );
}
