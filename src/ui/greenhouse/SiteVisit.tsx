/**
 * Lo que sale al ir a un sitio del Invernadero (T-074, IV-03): la barra de arriba, el panel del sitio y quien lo lleva.
 *
 * Arriba, volver al plano, el rotulo del sitio y los saldos; debajo, el panel y, a su derecha, quien lo lleva (Patty, Ada
 * o Boxer) diciendo una frase de ayuda letra a letra y con su voz. Tocarlo dice otra.
 *
 * El viaje (la camara que se acerca y se aleja) lo hace la escena. En el movil no cabe de cuerpo entero: su retrato pequeno
 * y la frase van en la barra, en lugar del rotulo. Al volver, todo baja y se desvanece (`leaving`) mientras la camara se
 * aleja. Tambien el Refugio por llegar (`RefugeSoon`), hasta que lleguen los supervivientes (T-075: al ver "Ada confia").
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Progress } from '../../game/progress';
import { CAST } from '../../game/view/characters/cast';
import type { GreenhouseSite } from '../../game/view/greenhouseArt';
import { GearBalance } from '../GearsEarned';
import { SeedBalance } from '../SeedsEarned';
import { Cameo, PortraitFrames, SpokenText, toneStyle, useSpeech } from '../story/Portrait';
import { useText } from '../useText';
import { HOST_OF, HOST_TALK, hostLine, hostLines } from './hosts';
import { SiteSign } from './PlanSpots';

/** La frase de quien lleva el sitio: cual va, como va saliendo y `say` para pasar a la siguiente. */
function useHostLine(site: GreenhouseSite, name: string | null, paused: boolean, refugeOpen: boolean) {
  const t = useText();
  const count = hostLines(t, site, refugeOpen).length;
  const [talk, setTalk] = useState({ line: 0, times: 0 });
  const who = HOST_OF[site];
  const text = hostLine(t, site, talk.line, name, refugeOpen);
  const speech = useSpeech({
    speaker: who,
    text,
    sound: 'voice',
    delayMs: talk.times === 0 ? HOST_TALK.firstDelayMs : HOST_TALK.nextDelayMs,
    paused,
    replay: talk.times,
  });
  const say = useCallback(() => setTalk((now) => ({ line: (now.line + 1) % count, times: now.times + 1 })), [count]);
  return { who, text, speech, times: talk.times, say };
}

type HostLine = ReturnType<typeof useHostLine>;

/** De cuerpo entero, abajo a la derecha, con su bocadillo encima (pantallas grandes). */
function HostFigure({ host, name }: { host: HostLine; name: string }) {
  const t = useText();
  const { who, text, speech, times, say } = host;
  const talking = !speech.done;
  return (
    <div className={`visit-host is-${who}`} style={toneStyle(CAST[who])}>
      <p key={times} className={`host-bubble${times > 0 ? ' is-again' : ''}`} aria-live="polite">
        <span className="host-bubble-name">{name}</span>
        <SpokenText text={text} typed={speech.typed} />
      </p>
      <button type="button" className="host-figure visit-figure" aria-label={t.greenhouse.talkTo(name)} title={t.greenhouse.talkTo(name)} onClick={say} data-silent>
        <span className={`host-body${talking ? ' is-talking' : ''}`}>
          <PortraitFrames design={CAST[who]} expression={talking ? 'happy' : 'normal'} open={speech.open} blink={speech.blink} />
        </span>
      </button>
    </div>
  );
}

/** Su retrato pequeno y la frase, en la barra de arriba (movil). */
function HostLineCompact({ host, name }: { host: HostLine; name: string }) {
  const t = useText();
  const { who, text, speech, say } = host;
  return (
    <button type="button" className="visit-say" style={toneStyle(CAST[who])} onClick={say} aria-label={t.greenhouse.talkTo(name)} data-silent>
      <Cameo speaker={who} expression={speech.done ? 'normal' : 'happy'} open={speech.open} blink={speech.blink} className="visit-cameo" />
      <span className="visit-say-text" aria-live="polite">
        <SpokenText text={text} typed={speech.typed} />
      </span>
    </button>
  );
}

interface SiteVisitProps {
  site: GreenhouseSite;
  progress: Progress;
  /** Con el Taller abierto, tambien los engranajes. */
  gears: boolean;
  /** Nombre del jugador o null, para lo que dice quien lleva el sitio. */
  name: string | null;
  /** Hay una viñeta o un aviso encima: quien lleva el sitio espera a hablar. */
  quiet: boolean;
  /** Volviendo al plano: todo baja y se desvanece mientras la camara se aleja. */
  leaving: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** Lo que sale al llegar a un sitio. Al llegar, el foco va a "volver"; al irse, vuelve al sitio que se toco en el plano. */
export function SiteVisit({ site, progress, gears, name, quiet, leaving, onClose, children }: SiteVisitProps) {
  const t = useText();
  const back = useRef<HTMLButtonElement>(null);
  const host = useHostLine(site, name, quiet, progress.refuge !== null);
  const hostName = t.story.names[host.who];
  const label = t.greenhouse.sites[site];
  useEffect(() => {
    back.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div className={`visit is-${site}${leaving ? ' is-leaving' : ''}`} role="dialog" aria-modal="true" aria-label={label} inert={leaving}>
      <div className="visit-bar">
        <button ref={back} type="button" className="btn visit-back" onClick={onClose}>
          <span aria-hidden="true">←</span> {t.greenhouse.backToPlan}
        </button>
        <span className="visit-sign">
          <SiteSign site={site}>{label}</SiteSign>
        </span>
        <HostLineCompact host={host} name={hostName} />
        <div className="greenhouse-wallet">
          <SeedBalance balance={progress.seeds} />
          {gears && <GearBalance balance={progress.gears} />}
        </div>
      </div>
      <div className="visit-body">
        <div className="visit-panel">{children}</div>
        <HostFigure host={host} name={hostName} />
      </div>
    </div>
  );
}

/** El Refugio mientras los supervivientes no llegan (antes de ver "Ada confia", T-075): un letrero de lona con lo que vendra. */
export function RefugeSoon() {
  const t = useText();
  return (
    <section className="refuge-soon" aria-labelledby="refuge-soon-title">
      <h2 id="refuge-soon-title" className="refuge-soon-badge">
        {t.greenhouse.refugeSoon.badge}
      </h2>
      <p className="refuge-soon-text">{t.greenhouse.refugeSoon.text}</p>
    </section>
  );
}
