/**
 * Los tres sitios del Invernadero nuevo en las maquetas (T-074): el Laboratorio de Patty, el Taller de Ada y el Refugio,
 * con su panel, su nombre, su resumen en una linea y si hay algo que hacer dentro. Lo comparten las tres propuestas.
 *
 * Antes de vencer a Melissa (IV-02 a) solo esta el Laboratorio: el Taller y el Refugio no salen, tampoco cerrados.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { baseLevelBlocker } from '../game/core/baseLevel';
import { INVENTION_IDS } from '../game/core/powers';
import { buyBlocker, ownedLevel, ownedPowers, upgradeBlocker as powerBlocker } from '../game/core/shop';
import { upgradeBlocker, upgradeStep, upgradeSteps, WORKSHOP_UPGRADE_IDS } from '../game/core/workshop';
import type { Progress } from '../game/progress';
import { CAST } from '../game/view/characters/cast';
import { AdaWorkshop } from '../ui/AdaWorkshop';
import { PattyLab } from '../ui/PattyLab';
import { PortraitFrames } from '../ui/story/Portrait';
import { useText } from '../ui/useText';
import { Wallet, mockSaved, useBlink, useEscape, useMockLab, useNurseryArt, type MockSetup } from './greenhouseKit';
import { REFUGE_EXAMPLE, RefugePanel, refugeSummary } from './refugeMock';

export type Site = 'lab' | 'workshop' | 'refuge';

/** Todo lo de una maqueta: el progreso y sus acciones, la partida a medias, la foto del vivero y el cesto del Refugio. */
export function useMockup(setup: MockSetup) {
  const { progress, lab, adjust } = useMockLab(setup);
  const [saved] = useState(() => mockSaved(setup, progress));
  const nursery = useNurseryArt();
  const [basket, setBasket] = useState<number>(REFUGE_EXAMPLE.basket.now);
  const sites: readonly Site[] = setup.melissa ? ['lab', 'workshop', 'refuge'] : ['lab'];
  /** Los sitios recien abiertos (al vencer a Melissa) llevan "¡Nuevo!" hasta que se entra en ellos. */
  const [fresh, setFresh] = useState<readonly Site[]>(setup.melissa ? ['workshop', 'refuge'] : []);
  const visit = (site: Site) => setFresh((list) => list.filter((s) => s !== site));
  /** El panel de cada sitio, el mismo en las tres propuestas. */
  const panel = (site: Site): ReactNode =>
    site === 'lab' ? (
      <PattyLab progress={progress} art={nursery} antiair={false} onBuy={lab.buyPower} onUpgrade={lab.upgradePower} onBuyBaseLevel={lab.buyBaseLevel} onUpgradeAntiair={lab.upgradeAntiair} />
    ) : site === 'workshop' ? (
      <AdaWorkshop progress={progress} onUpgrade={lab.buyUpgrade} onMaxed={() => {}} onBuild={lab.buildDevice} onUpgradeDevice={lab.upgradeDevice} />
    ) : (
      <RefugePanel progress={progress} adjust={adjust} basket={basket} onCollect={() => setBasket(0)} />
    );
  return { progress, lab, saved, nursery, basket, sites, panel, fresh, visit };
}

/** Si en el sitio hay algo que hacer ahora: mejorar algo en el Taller o recoger el cesto del Refugio. El Laboratorio, no avisa. */
export function siteHasNews(site: Site, progress: Progress, basket: number): boolean {
  if (site === 'workshop') return WORKSHOP_UPGRADE_IDS.some((id) => upgradeBlocker(progress, id) === null);
  if (site === 'refuge') return basket > 0;
  return false;
}

/** Lo que se puede hacer en el Laboratorio con las semillas de ahora: fabricar o mejorar algun invento o el vivero. */
function labCanAct(progress: Progress): boolean {
  const powers = INVENTION_IDS.some((id) => (ownedLevel(progress, id) === null ? buyBlocker(progress, id) : powerBlocker(progress, id)) === null);
  return powers || baseLevelBlocker(progress) === null;
}

/** El nombre de cada sitio, el del juego y uno corto para las pestañas en el movil. */
export function useSiteNames(): Record<Site, { long: string; short: string }> {
  const t = useText();
  return {
    lab: { long: t.greenhouse.sites.lab, short: 'Laboratorio' },
    workshop: { long: t.greenhouse.sites.workshop, short: 'Taller' },
    refuge: { long: t.greenhouse.sites.refuge, short: t.greenhouse.sites.refuge },
  };
}

/** El busto de Patty o de Ada, quieto y parpadeando (en el juego, lo mismo que asoma en las viñetas). */
export function Bust({ who, className = '', style }: { who: 'patty' | 'ada'; className?: string; style?: CSSProperties }) {
  const blink = useBlink(who === 'ada' ? 4200 : 3400);
  return (
    <span className={`ghk-bust is-${who} ${className}`} style={style} aria-hidden="true">
      <PortraitFrames design={CAST[who]} expression="normal" open={false} blink={blink} />
    </span>
  );
}

/** Lo que dice la tarjeta de cada sitio: el resumen y lo que hay que hacer, o null. */
export function siteSummary(site: Site, progress: Progress, basket: number): { line: string; todo: string | null } {
  if (site === 'lab') {
    return {
      line: `${ownedPowers(progress).length} de ${INVENTION_IDS.length} inventos · nivel base ${progress.baseLevel}`,
      todo: labCanAct(progress) ? 'Puedes fabricar o mejorar' : null,
    };
  }
  if (site === 'workshop') {
    const [cord, bolt] = WORKSHOP_UPGRADE_IDS.map((id) => `${upgradeStep(progress.upgrades, id)} de ${upgradeSteps(id)}`);
    return { line: `Cuerda ${cord} · Virote ${bolt}`, todo: siteHasNews('workshop', progress, basket) ? 'Puedes mejorar la ballesta' : null };
  }
  const { people, todo } = refugeSummary(basket);
  return { line: people, todo };
}

/** "¡Nuevo!" sobre un sitio recien abierto. */
export function FreshTag() {
  return <span className="ghk-fresh">¡Nuevo!</span>;
}

interface SiteSheetProps {
  site: Site;
  label: string;
  progress: Progress;
  melissa: boolean;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Un sitio abierto a pantalla completa (tarjetas y plano): arriba, volver al Invernadero y los saldos; debajo, su panel.
 * Al abrirse, el foco va a "volver"; al cerrarse (tambien con Esc), vuelve a lo que lo abrio.
 */
export function SiteSheet({ site, label, progress, melissa, onClose, children }: SiteSheetProps) {
  const t = useText();
  const back = useRef<HTMLButtonElement>(null);
  useEscape(onClose);
  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    back.current?.focus({ preventScroll: true });
    return () => opener?.focus({ preventScroll: true });
  }, []);
  return (
    <div className={`ghk-sheet is-${site}`} role="dialog" aria-modal="true" aria-label={label}>
      <div className="ghk-sheet-bar">
        <button ref={back} type="button" className="btn ghk-back" onClick={onClose}>
          <span aria-hidden="true">←</span> {t.greenhouse.title}
        </button>
        <Wallet progress={progress} melissa={melissa} />
      </div>
      <div className="ghk-sheet-body">{children}</div>
    </div>
  );
}
