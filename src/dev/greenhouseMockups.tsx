/**
 * Maquetas del Invernadero nuevo (T-074, `Mockup`): el de hoy, con sus componentes de verdad, y las propuestas b)
 * Pestañas y c) Tres tarjetas; la a), El plano, esta en `greenhousePlan.tsx`.
 *
 * Todas usan el Laboratorio de Patty y el Taller de Ada del juego (`PattyLab`, `AdaWorkshop`) con las reglas de verdad
 * sobre un progreso que vive solo en la pagina (`greenhouseKit.tsx`), y el Refugio de mentira (`refugeMock.tsx`). Antes
 * de vencer a Melissa (IV-02 a) solo se ve el Laboratorio: ni el Taller ni el Refugio salen, tampoco cerrados.
 */
import { useState, type CSSProperties } from 'react';
import { POWER_IDS } from '../game/core/powers';
import type { Progress } from '../game/progress';
import { Greenhouse } from '../ui/Greenhouse';
import { GreenhousePatty } from '../ui/GreenhousePatty';
import { PowerIcon } from '../ui/PowerPanel';
import { TitleScreen } from '../ui/TitleScreen';
import { useText } from '../ui/useText';
import { HomeButton, MenuButtons, PLAYER_NAME, RefugeCanvas, Wallet, crossbowPhoto, type MockSetup } from './greenhouseKit';
import { PlanMockup } from './greenhousePlan';
import { Bust, FreshTag, SiteSheet, siteHasNews, siteSummary, useMockup, useSiteNames, type Site } from './greenhouseSites';
import { REFUGE_EXAMPLE, Survivor } from './refugeMock';

export type MockupId = 'today' | 'plan' | 'tabs' | 'cards';
export const MOCKUP_IDS: readonly MockupId[] = ['today', 'plan', 'tabs', 'cards'];

const noop = () => {};

// ---------------------------------------------------------------------------
// Hoy: el Invernadero del juego, tal cual

function TodayMockup({ setup }: { setup: MockSetup }) {
  const m = useMockup(setup);
  return (
    <main className="app ghm ghm-today">
      <RefugeCanvas />
      <TitleScreen greenhouse player={PLAYER_NAME}>
        <Greenhouse
          saved={m.saved}
          progress={m.progress}
          art={null}
          nurseryArt={m.nursery}
          onResume={noop}
          onPlay={noop}
          lab={m.lab}
          onReplay={noop}
          onBack={noop}
          quiet={false}
          name={PLAYER_NAME}
        />
      </TitleScreen>
    </main>
  );
}

// ---------------------------------------------------------------------------
// b) Pestañas: como hoy, con el sitio de la izquierda en tres pestañas

function TabsMockup({ setup }: { setup: MockSetup }) {
  const m = useMockup(setup);
  const names = useSiteNames();
  const [chosen, setChosen] = useState<Site>('lab');
  const shown: Site = m.sites.includes(chosen) ? chosen : 'lab';
  return (
    <main className="app ghm ghm-tabs">
      <RefugeCanvas />
      <TitleScreen greenhouse player={PLAYER_NAME}>
        <div className="plab-area">
          <div className={`lab-stack is-${shown}`}>
            {m.sites.length > 1 && (
              <div className="lab-tabs" role="tablist">
                {m.sites.map((site) => {
                  const dot = site !== shown && siteHasNews(site, m.progress, m.basket);
                  return (
                    <button
                      key={site}
                      type="button"
                      role="tab"
                      className={`lab-tab is-${site}${shown === site ? ' is-on' : ''}`}
                      aria-selected={shown === site}
                      onClick={() => {
                        setChosen(site);
                        m.visit(site);
                      }}
                    >
                      <span className="lab-tab-long">{names[site].long}</span>
                      <span className="lab-tab-short" aria-hidden="true">
                        {names[site].short}
                      </span>
                      {dot && <span className="lab-tab-dot" aria-hidden="true" />}
                      {m.fresh.includes(site) && <FreshTag />}
                    </button>
                  );
                })}
              </div>
            )}
            {m.panel(shown)}
          </div>
        </div>
        <GreenhousePatty hidden={false} name={PLAYER_NAME} />
        <HomeButton />
        <nav className="title-panel pause-card greenhouse-panel">
          <Wallet progress={m.progress} melissa={setup.melissa} />
          <MenuButtons progress={m.progress} saved={m.saved} />
        </nav>
      </TitleScreen>
    </main>
  );
}

// ---------------------------------------------------------------------------
// c) Tres tarjetas: el menu en el centro y debajo una tarjeta por sitio, que se abre a pantalla completa

/** El dibujo de la tarjeta: el busto de quien lleva el sitio con lo suyo al lado; el Refugio, su gente. */
function CardArt({ site, progress }: { site: Site; progress: Progress }) {
  if (site === 'lab') {
    return (
      <span className="ghc-art">
        <Bust who="patty" />
        <span className="ghc-jars">
          {POWER_IDS.map((id) => (
            <span key={id} className={`ghc-jar power-${id}`}>
              <PowerIcon power={id} />
            </span>
          ))}
        </span>
      </span>
    );
  }
  if (site === 'workshop') {
    return (
      <span className="ghc-art">
        <Bust who="ada" />
        <img className="ghc-crossbow" src={crossbowPhoto(progress.upgrades)} alt="" draggable={false} />
      </span>
    );
  }
  return (
    <span className="ghc-art is-refuge">
      {Array.from({ length: REFUGE_EXAMPLE.survivors }, (_, i) => (
        <Survivor key={i} look={i} index={i} />
      ))}
    </span>
  );
}

function CardsMockup({ setup }: { setup: MockSetup }) {
  const m = useMockup(setup);
  const names = useSiteNames();
  const t = useText();
  const [open, setOpen] = useState<Site | null>(null);
  const enter = (site: Site) => {
    setOpen(site);
    m.visit(site);
  };
  return (
    <main className={`app ghm ghm-cards${open ? ' has-sheet' : ''}`}>
      <RefugeCanvas />
      <TitleScreen greenhouse player={PLAYER_NAME}>
        <div className="ghc-wallet" inert={open !== null}>
          <Wallet progress={m.progress} melissa={setup.melissa} />
        </div>
        <nav className="ghc-menu" aria-label={t.greenhouse.title} inert={open !== null}>
          <MenuButtons progress={m.progress} saved={m.saved} row />
        </nav>
        <ul className={`ghc-cards is-${m.sites.length}`} inert={open !== null}>
          {m.sites.map((site, i) => {
            const { line, todo } = siteSummary(site, m.progress, m.basket);
            return (
              <li key={site} style={{ '--i': i } as CSSProperties}>
                <button type="button" className={`ghc-card is-${site}`} onClick={() => enter(site)}>
                  <CardArt site={site} progress={m.progress} />
                  <span className="ghc-card-text">
                    <strong className="ghc-card-name">
                      {names[site].long}
                      {siteHasNews(site, m.progress, m.basket) && <span className="lab-tab-dot" aria-hidden="true" />}
                    </strong>
                    <span className="ghc-card-line">{line}</span>
                    {todo && <span className="ghc-card-todo">{todo}</span>}
                  </span>
                  <span className="ghc-card-go" aria-hidden="true">
                    ›
                  </span>
                  {m.fresh.includes(site) && <FreshTag />}
                </button>
              </li>
            );
          })}
        </ul>
        <HomeButton className="ghc-home" />
        {open && (
          <SiteSheet site={open} label={names[open].long} progress={m.progress} melissa={setup.melissa} onClose={() => setOpen(null)}>
            {m.panel(open)}
          </SiteSheet>
        )}
      </TitleScreen>
    </main>
  );
}

export function Mockup({ id, setup }: { id: MockupId; setup: MockSetup }) {
  if (id === 'plan') return <PlanMockup setup={setup} />;
  if (id === 'tabs') return <TabsMockup setup={setup} />;
  if (id === 'cards') return <CardsMockup setup={setup} />;
  return <TodayMockup setup={setup} />;
}
