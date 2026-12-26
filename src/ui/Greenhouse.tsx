/**
 * Invernadero (`Greenhouse`, T-019): la pantalla de fuera de la partida. Desde T-074 es un plano (IV-03): la escena pinta
 * el Invernadero entero con sus sitios, y aqui van los botones de cada sitio (`PlanSpots`), el menu pequeno de la esquina,
 * lo que sale al ir a un sitio (`SiteVisit`: el Laboratorio de Patty, el Taller de Ada, el Refugio o la mesa de
 * investigacion de T-083, con quien lo lleva),
 * el aviso de que ha crecido (`GrowthNotice`), la ruta (`RouteMap`) y la eleccion de lo que se lleva (`Loadout`).
 *
 * Recibe el progreso permanente, la partida guardada y las imagenes recortadas por la escena (jefes de la ruta y plantas
 * del vivero); React no pinta entidades del juego.
 */
import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { EventBus, GameEvents, type NurseryArt, type RouteArt } from '../game/EventBus';
import type { OutbreakId } from '../game/core/outbreaks';
import { DEVICE_IDS, type PowerId } from '../game/core/powers';
import { currentOutbreak, routeStops } from '../game/core/route';
import { carriable, carryBlocker, ownedLevel } from '../game/core/shop';
import { isWorkshopOpen } from '../game/core/gears';
import { canImproveDevice, upgradeBlocker, WORKSHOP_UPGRADE_IDS, type WorkshopUpgradeId } from '../game/core/workshop';
import { crossbowCost } from '../game/core/gadgets';
import type { Progress } from '../game/progress';
import { summarizeSave, type SavedGame } from '../game/save';
import { greenhouseSites, type GreenhouseSite } from '../game/view/greenhouseArt';
import { formatSavedAt } from '../i18n';
import { AdaWorkshop } from './AdaWorkshop';
import { GearBalance } from './GearsEarned';
import { GrowthNotice } from './greenhouse/GrowthNotice';
import { freshSites, growthNoticeDue, readGreenhouseSeen, withVisit, writeGreenhouseSeen } from './greenhouse/greenhouseSeen';
import { PlanSpots } from './greenhouse/PlanSpots';
import { RefugeSoon, SiteVisit } from './greenhouse/SiteVisit';
import { RefugePanel } from './refuge/RefugePanel';
import { hasNews, isBasketFull, isBoxFull } from '../game/core/refuge';
import { RESEARCH_IDS, carryLimit, researchBlocker } from '../game/core/research';
import { outbreakTitle } from './outbreakName';
import { PattyLab } from './PattyLab';
import { PowerIcon } from './PowerPanel';
import { ResearchTable } from './ResearchTable';
import { RouteMap } from './RouteMap';
import { SeedBalance } from './SeedsEarned';
import { reducedMotion } from './story/Portrait';
import { replayableStories, storyTitle, type StoryId } from './story/stories';
import type { LabActions } from './useLabActions';
import { NO_AUTO_FULLSCREEN } from './useFullscreen';
import { useLanguage, useText } from './useText';

interface GreenhouseProps {
  /** Partida a medias, o null: "Reanudar" solo sale si hay una. */
  saved: SavedGame | null;
  /** Progreso permanente: brotes vencidos, para la ruta y el siguiente brote. */
  progress: Progress;
  /** Jefe de cada brote, recortado por la escena, para los lugares de la ruta. */
  art: RouteArt | null;
  /** La disparadora de cada nivel base (T-023), recortada por la escena, para el vivero del laboratorio. */
  nurseryArt: NurseryArt | null;
  onResume: () => void;
  /**
   * Empieza el brote desde la ronda 1, pisando la partida a medias (ya confirmado), con los poderes elegidos (T-022, que
   * ya estan en el progreso).
   */
  onPlay: (outbreak: OutbreakId) => void;
  /**
   * Lo que se hace en el Laboratorio de Patty (T-022, T-023, T-036) y en el Taller de Ada (T-073): fabricar, mejorar,
   * llevar o dejar un invento, el vivero y las mejoras de los artilugios.
   */
  lab: LabActions;
  /** Vuelve a ver una secuencia de la historia ya vista (T-031, Y-05). */
  onReplay: (story: StoryId) => void;
  /** Vuelve a la portada. */
  onBack: () => void;
  /** Hay una viñeta de la historia o un aviso encima (T-031): nadie habla y el aviso de que ha crecido espera. */
  quiet: boolean;
  /** Nombre del jugador (T-033) o null, para lo que dicen Patty, Ada y Boxer. */
  name: string | null;
}

type View =
  | { readonly name: 'main' }
  | { readonly name: 'route' }
  | { readonly name: 'story' }
  | { readonly name: 'confirm'; readonly outbreak: OutbreakId }
  | { readonly name: 'loadout'; readonly outbreak: OutbreakId };

const MAIN: View = { name: 'main' };

/** Lo que tarda en irse lo de un sitio al volver al plano, mientras la camara se aleja. */
const LEAVE_MS = 260;

/** Boton de algo que aun no existe (el siguiente brote si no hay mas): con candado y "Proximamente". No suena. */
function LockedButton({ label, detail }: { label: string; detail: string }) {
  return (
    <button type="button" className="btn is-locked has-detail" aria-disabled="true" title={detail} data-silent onClick={(e) => e.preventDefault()}>
      <span className="btn-line">
        <span className="lock-icon" aria-hidden="true" /> {label}
      </span>
      <small className="btn-detail">{detail}</small>
    </button>
  );
}

/**
 * Invernadero (T-019): el sitio entre un brote y el siguiente, con todo lo que se hace fuera de la partida. Se abre al
 * vencer a Creeper (R-01) y se llega desde "Continuar" en la portada o desde la victoria. Desde T-074 es un plano: el
 * Invernadero visto entero (lo pinta la escena) con sus sitios, que se tocan para ir (la camara se acerca) y sale su panel
 * con quien lo lleva hablando. Antes de vencer a Melissa solo esta el Laboratorio de Patty (IV-02); despues, tambien el
 * Taller de Ada y el Refugio, con "¡Nuevo!" hasta que se entra y un aviso la primera vez.
 *
 * El menu, pequeno y arriba a la derecha: las semillas (T-020; y los engranajes con el Taller abierto), reanudar la
 * partida a medias, jugar el siguiente brote y, en una fila, la ruta, la historia vista (T-031) y la portada. Empezar un
 * brote con una partida a medias pide confirmacion, y quien tiene inventos elige antes los que lleva (T-04), en el menu.
 * Esc vuelve atras: del aviso, de un sitio, de la confirmacion o de la historia al plano, y del plano a la portada.
 */
export function Greenhouse({
  saved,
  progress,
  art,
  nurseryArt,
  onResume,
  onPlay,
  lab,
  onReplay,
  onBack,
  quiet,
  name,
}: GreenhouseProps) {
  const t = useText();
  const language = useLanguage();
  const [view, setView] = useState<View>(MAIN);
  const titleId = useId();
  const firstButton = useRef<HTMLButtonElement>(null);
  const routeButton = useRef<HTMLButtonElement>(null);
  const owned = carriable(progress);
  const lastView = useRef<View['name']>(view.name);
  const summary = saved ? summarizeSave(saved) : null;
  const current = currentOutbreak(progress.defeated);
  const defeated = useMemo(() => routeStops(progress.defeated).filter((stop) => stop.kind === 'outbreak' && stop.standing === 'defeated').length, [progress.defeated]);
  const stories = replayableStories(progress.story);
  const storyButton = useRef<HTMLButtonElement>(null);
  const workshop = isWorkshopOpen(progress.defeated);
  const sites = greenhouseSites(workshop);
  const { refuge } = progress;
  // Un punto dorado si hay algo que hacer dentro: una mejora o un ingenio (T-081) que ya se puede pagar, semillas en el cesto (T-075), engranajes
  // en la caja (T-077), alguien que ha llegado de fuera y aun no se ha visto (T-076) o algo que ya se puede investigar (T-083).
  const newcomers = refuge !== null && hasNews(refuge);
  const news: readonly GreenhouseSite[] = [
    ...(workshop && (WORKSHOP_UPGRADE_IDS.some((id) => upgradeBlocker(progress, id) === null) || DEVICE_IDS.some((id) => canImproveDevice(progress, id)))
      ? (['workshop'] as const)
      : []),
    ...(refuge && (refuge.basket > 0 || refuge.box > 0 || newcomers) ? (['refuge'] as const) : []),
    ...(workshop && RESEARCH_IDS.some((id) => researchBlocker(progress, id) === null) ? (['research'] as const) : []),
  ];
  const refugeNews = newcomers ? t.refuge.newcomers : refuge && refuge.basket === 0 && refuge.box > 0 ? t.refuge.readyBox : null;
  const newsLabels: Partial<Record<GreenhouseSite, string>> = refugeNews ? { refuge: refugeNews } : {};
  // Con el cesto o la caja llenos, ya no guardan nada: se avisa en el plano (T-075, T-077).
  const full = refuge && isBasketFull(refuge) ? t.refuge.fullBasket : refuge && isBoxFull(refuge) ? t.refuge.fullBox : null;
  const alerts: Partial<Record<GreenhouseSite, string>> = full ? { refuge: full } : {};

  // Lo visto del Invernadero nuevo (T-074): el aviso de que ha crecido y los sitios nuevos ya visitados.
  const [seen, setSeen] = useState(readGreenhouseSeen);
  const notice = growthNoticeDue(workshop, seen) && !quiet;
  const remember = useCallback((next: typeof seen) => {
    writeGreenhouseSeen(next);
    setSeen(next);
  }, []);
  const closeNotice = useCallback(() => {
    remember({ ...seen, grew: true });
    firstButton.current?.focus({ preventScroll: true });
  }, [remember, seen]);

  // El sitio al que se ha ido, si se esta volviendo y el boton del plano que lo abrio (el foco vuelve a el).
  const [visit, setVisit] = useState<{ site: GreenhouseSite; leaving: boolean } | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  // La ultima mejora llevada al maximo en esta visita (0.37.8): Ada cuenta por que montar la ballesta cuesta ahora mas.
  const [maxed, setMaxed] = useState<{ key: number; id: WorkshopUpgradeId } | null>(null);
  const leaveTimer = useRef(0);
  const openSite = (site: GreenhouseSite, button: HTMLButtonElement) => {
    window.clearTimeout(leaveTimer.current);
    opener.current = button;
    setView(MAIN);
    setVisit({ site, leaving: false });
    setMaxed(null);
    const next = withVisit(growthNoticeDue(workshop, seen) ? { ...seen, grew: true } : seen, site);
    if (next !== seen) remember(next);
    EventBus.emit(GameEvents.greenhouseVisit, { site, motion: !reducedMotion() });
  };
  const goBack = useCallback(() => {
    setVisit((now) => (now && !now.leaving ? { ...now, leaving: true } : now));
    EventBus.emit(GameEvents.greenhouseVisit, { site: null, motion: !reducedMotion() });
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => setVisit(null), LEAVE_MS);
  }, []);
  useEffect(
    () => () => {
      window.clearTimeout(leaveTimer.current);
      EventBus.emit(GameEvents.greenhouseVisit, { site: null, motion: false });
    },
    [],
  );
  useEffect(() => {
    if (visit !== null || !opener.current) return;
    opener.current.focus({ preventScroll: true });
    opener.current = null;
  }, [visit]);

  // La lata del vivero y la ballesta del plano, con lo de ahora: al entrar y tras fabricar o mejorar.
  const look = JSON.stringify([progress.baseLevel, progress.upgrades]);
  useEffect(() => {
    const [baseLevel, upgrades] = JSON.parse(look) as [number, Progress['upgrades']];
    EventBus.emit(GameEvents.greenhouseLook, { baseLevel, upgrades });
  }, [look]);

  useEffect(() => {
    const from = lastView.current;
    lastView.current = view.name;
    // La ruta lleva su foco; el aviso de que ha crecido, el suyo.
    if (view.name === 'route' || (from === view.name && notice)) return;
    // Al cerrar la ruta o la historia, el foco vuelve a su boton; si no, al primero del menu.
    if (view.name === 'main' && from === 'route') routeButton.current?.focus({ preventScroll: true });
    else if (view.name === 'main' && from === 'story') storyButton.current?.focus({ preventScroll: true });
    else firstButton.current?.focus({ preventScroll: true });
    // Solo al cambiar de vista: el aviso no la cambia.
  }, [view]);

  useEffect(() => {
    // La ruta atiende su propio Esc, y las viñetas y los avisos de encima el suyo.
    if (view.name === 'route' || quiet) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.repeat) return;
      if (notice) closeNotice();
      else if (visit) {
        if (!visit.leaving) goBack();
      } else if (view.name === 'confirm' || view.name === 'story' || view.name === 'loadout') setView(MAIN);
      else onBack();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [view, onBack, quiet, notice, closeNotice, visit, goBack]);

  /** Ya confirmado (o sin partida a medias): con inventos fabricados, antes se eligen los que se llevan (T-04). */
  const play = (outbreak: OutbreakId) => (owned.length > 0 ? setView({ name: 'loadout', outbreak }) : onPlay(outbreak));
  /** Empezar un brote: con una partida a medias, antes se confirma. */
  const start = (outbreak: OutbreakId) => (summary ? setView({ name: 'confirm', outbreak }) : play(outbreak));

  if (view.name === 'route') {
    return <RouteMap progress={progress} summary={summary} art={art} onPlay={play} onResume={onResume} onClose={() => setView(MAIN)} />;
  }

  /** El panel de cada sitio. */
  const panel = (site: GreenhouseSite): ReactNode =>
    site === 'lab' ? (
      <PattyLab progress={progress} art={nurseryArt} onBuy={lab.buyPower} onUpgrade={lab.upgradePower} onBuyBaseLevel={lab.buyBaseLevel} />
    ) : site === 'workshop' ? (
      <AdaWorkshop progress={progress} onUpgrade={lab.buyUpgrade} onMaxed={(id) => setMaxed((now) => ({ key: (now?.key ?? 0) + 1, id }))} onBuild={lab.buildDevice} onUpgradeDevice={lab.upgradeDevice} />
    ) : site === 'research' ? (
      <ResearchTable progress={progress} art={nurseryArt} onResearch={lab.doResearch} />
    ) : refuge ? (
      <RefugePanel progress={progress} refuge={refuge} actions={lab} />
    ) : (
      <RefugeSoon />
    );

  return (
    <>
      <PlanSpots
        sites={sites}
        fresh={freshSites(workshop, seen)}
        news={news}
        newsLabels={newsLabels}
        alerts={alerts}
        pointing={notice}
        away={visit !== null}
        onOpen={openSite}
      />
      <nav
        className={`title-panel pause-card greenhouse-panel${visit ? ' is-away' : ''}`}
        aria-labelledby={titleId}
        inert={visit !== null}
        {...{ [NO_AUTO_FULLSCREEN]: '' }}
      >
        {view.name === 'main' && (
          <>
            {/* El titulo grande de la izquierda ya dice "INVERNADERO": aqui solo para los lectores de pantalla. */}
            <h2 id={titleId} className="visually-hidden">
              {t.greenhouse.title}
            </h2>
            {/* Las semillas del jugador (T-020), arriba del menu, y con el Taller abierto sus engranajes (T-073). */}
            <div className="greenhouse-wallet">
              <SeedBalance balance={progress.seeds} />
              {workshop && <GearBalance balance={progress.gears} />}
            </div>
            <div className="pause-actions title-actions">
              {summary && (
                <button ref={firstButton} type="button" className="btn btn-primary has-detail" onClick={onResume}>
                  <span className="btn-line">
                    <span aria-hidden="true">▶</span> {t.greenhouse.resume}
                  </span>
                  <small className="btn-detail">{t.greenhouse.resumeDetail(outbreakTitle(t, summary.outbreak), summary.round, summary.total)}</small>
                  <small className="btn-detail is-soft">{t.title.savedAt(formatSavedAt(summary.savedAt, Date.now(), language))}</small>
                </button>
              )}
              {current ? (
                <button
                  ref={summary ? undefined : firstButton}
                  type="button"
                  className={`btn has-detail${summary ? '' : ' btn-primary'}`}
                  onClick={() => start(current)}
                >
                  <span className="btn-line">
                    <span aria-hidden="true">❀</span> {t.greenhouse.next}
                  </span>
                  <small className="btn-detail">{outbreakTitle(t, current)}</small>
                </button>
              ) : (
                <LockedButton label={t.greenhouse.next} detail={t.common.soon} />
              )}
              {/* La ruta, la historia y la portada, en una fila de botones pequenos: lo de abajo es del plano. */}
              <div className="greenhouse-row">
                <button
                  ref={(button) => {
                    routeButton.current = button;
                    if (!summary && !current) firstButton.current = button;
                  }}
                  type="button"
                  className="btn"
                  title={t.greenhouse.routeDetail(defeated)}
                  onClick={() => setView({ name: 'route' })}
                >
                  <span aria-hidden="true">⚑</span> {t.greenhouse.route}
                  <span className="visually-hidden">. {t.greenhouse.routeDetail(defeated)}</span>
                </button>
                {stories.length > 0 && (
                  <button
                    ref={storyButton}
                    type="button"
                    className="btn is-icon"
                    aria-label={t.story.replay}
                    title={t.story.replayDetail}
                    onClick={() => setView({ name: 'story' })}
                  >
                    <span aria-hidden="true">✎</span>
                  </button>
                )}
                <button type="button" className="btn is-icon" aria-label={t.greenhouse.back} title={t.greenhouse.back} onClick={onBack}>
                  <span aria-hidden="true">⌂</span>
                </button>
              </div>
            </div>
          </>
        )}

        {view.name === 'story' && (
          <>
            <div className="settings-header">
              <button ref={firstButton} type="button" className="btn btn-ghost" onClick={() => setView(MAIN)} aria-label={t.common.back} title={t.common.back}>
                <span aria-hidden="true">←</span>
              </button>
              <h2 id={titleId} className="pause-title is-small">
                {t.story.replayTitle}
              </h2>
            </div>
            <ol className="story-list">
              {stories.map((id, i) => (
                <li key={id}>
                  <button type="button" className="btn" onClick={() => onReplay(id)}>
                    <span className="story-list-index" aria-hidden="true">
                      {i + 1}
                    </span>
                    {storyTitle(t, id)}
                  </button>
                </li>
              ))}
            </ol>
          </>
        )}

        {view.name === 'confirm' && summary && (
          <div className="title-confirm" role="alertdialog" aria-labelledby={titleId}>
            <h2 id={titleId} className="pause-title is-small">
              {t.greenhouse.confirmTitle(outbreakTitle(t, view.outbreak))}
            </h2>
            <p className="title-confirm-text">{t.greenhouse.confirmText(outbreakTitle(t, summary.outbreak), summary.round)}</p>
            <p className="title-confirm-note">{t.title.confirmKeeps}</p>
            <div className="pause-actions">
              <button ref={firstButton} type="button" className="btn" onClick={() => setView(MAIN)}>
                {t.greenhouse.confirmNo}
              </button>
              <button type="button" className="btn btn-danger" onClick={() => play(view.outbreak)}>
                {t.greenhouse.confirmYes}
              </button>
            </div>
          </div>
        )}

        {view.name === 'loadout' && (
          <Loadout
            outbreak={view.outbreak}
            progress={progress}
            titleId={titleId}
            firstButton={firstButton}
            onToggle={lab.toggleCarried}
            onPlay={() => onPlay(view.outbreak)}
            onBack={() => setView(MAIN)}
          />
        )}
      </nav>
      {notice && !visit && <GrowthNotice onClose={closeNotice} />}
      {visit && (
        <SiteVisit
          key={visit.site}
          site={visit.site}
          progress={progress}
          gears={workshop}
          name={name}
          quiet={quiet}
          aside={maxed && { key: maxed.key, text: t.greenhouse.hosts.maxed[maxed.id](crossbowCost(progress.upgrades)) }}
          leaving={visit.leaving}
          onClose={goBack}
        >
          {panel(visit.site)}
        </SiteVisit>
      )}
    </>
  );
}

interface LoadoutProps {
  outbreak: OutbreakId;
  progress: Progress;
  titleId: string;
  firstButton: RefObject<HTMLButtonElement | null>;
  onToggle: (id: PowerId) => void;
  onPlay: () => void;
  onBack: () => void;
}

/**
 * Antes de empezar un brote (T-022, T-04): los inventos fabricados y, desde T-081, los ingenios de Ada, cada uno un interruptor con su dibujo, su nombre y su
 * nivel, y cuantos lleva de los que caben (O-02). Lo elegido se guarda y la proxima vez sale igual. Con el maximo
 * elegido, los demas se ven apagados y dicen que hay que dejar otro antes. "¡A jugar!" empieza el brote con lo elegido
 * (o sin poderes).
 */
function Loadout({ outbreak, progress, titleId, firstButton, onToggle, onPlay, onBack }: LoadoutProps) {
  const t = useText();
  const max = carryLimit(progress.research);
  const chosen = progress.carried.length;
  return (
    <>
      <div className="settings-header">
        <button type="button" className="btn btn-ghost" onClick={onBack} aria-label={t.common.back} title={t.common.back}>
          <span aria-hidden="true">←</span>
        </button>
        <h2 id={titleId} className="pause-title is-small">
          {Object.keys(progress.devices).length > 0 ? t.loadout.titleWithDevices : t.loadout.title}
        </h2>
      </div>
      <p className="pause-kicker">{outbreakTitle(t, outbreak)}</p>
      <p className="loadout-hint">{t.loadout.hint(max)}</p>
      <ul className="loadout-list">
        {carriable(progress).map((id) => {
          const on = progress.carried.includes(id);
          const full = carryBlocker(progress, id) === 'full';
          const level = ownedLevel(progress, id) ?? 1;
          return (
            <li key={id}>
              <button
                type="button"
                className={`loadout-power power-${id}${on ? ' is-on' : ''}${full ? ' is-full' : ''}`}
                aria-pressed={on}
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
      <p className="loadout-count" aria-live="polite">
        {t.loadout.count(chosen, max)}
      </p>
      <div className="pause-actions">
        <button ref={firstButton} type="button" className="btn btn-primary has-detail" onClick={onPlay}>
          <span className="btn-line">
            <span aria-hidden="true">▶</span> {t.loadout.play}
          </span>
          {chosen === 0 && <small className="btn-detail">{t.loadout.none}</small>}
        </button>
      </div>
    </>
  );
}
