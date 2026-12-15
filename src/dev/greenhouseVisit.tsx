/**
 * Ir a un sitio del plano (T-074, IV-03): el panel del sitio aparece en el sitio mismo, con quien lo lleva (Patty, Ada o
 * Boxer) diciendo una frase de ayuda letra a letra y con su voz; tocarlo dice otra.
 *
 * El viaje (la camara que se acerca al sitio y se aleja al volver) lo hace `PlanMockup` sobre el plano; aqui va lo que sale
 * encima al llegar: arriba, volver, el rotulo del sitio y los saldos; debajo, el panel y, a su derecha, quien lo lleva. En
 * el movil no cabe de cuerpo entero: su retrato pequeno y la frase van en la barra, en lugar del rotulo. Al irse, todo baja
 * y se desvanece (`leaving`) mientras la camara se aleja. En el juego, las frases irian en `src/i18n/` (regla 6).
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Progress } from '../game/progress';
import { CAST } from '../game/view/characters/cast';
import type { CharacterId } from '../game/view/characters/design';
import { Cameo, PortraitFrames, SpokenText, toneStyle, useSpeech } from '../ui/story/Portrait';
import { useText } from '../ui/useText';
import { SiteSign, Wallet, useEscape } from './greenhouseKit';
import type { Site } from './greenhouseSites';

/** Quien lleva cada sitio (IV-03, Carmine): Patty, Ada y, con los supervivientes, Boxer. */
export const HOSTS: Readonly<Record<Site, CharacterId>> = { lab: 'patty', workshop: 'ada', refuge: 'boxer' };

/** Lo que dice cada uno: la primera al llegar, y las demas, por turno, al tocarlo. */
const HOST_LINES: Readonly<Record<Site, readonly string[]>> = {
  lab: [
    'Aquí fabrico los inventos que lanzas en los brotes.',
    'En el vivero subo el nivel con el que nacen todas las disparadoras.',
    'Las semillas que ganas en los brotes se gastan aquí.',
  ],
  workshop: [
    'Aquí afinamos la ballesta. Cada mejora cuesta engranajes.',
    'La cuerda la hace recargar antes, y el virote pega más fuerte.',
    'Cada brote que ganas me trae engranajes. ¡Tráeme muchos!',
  ],
  refuge: [
    'Aquí viven los supervivientes y repartimos el trabajo.',
    'Cada oficio tiene sus puestos. Cuanta más gente, más oficios se abren.',
    'El semillero llena el cesto solo. Pasa a recogerlo de vez en cuando.',
  ],
};

/** Lo que espera la primera frase: que la camara llegue y el personaje asome. Las siguientes, casi nada. */
const FIRST_LINE_DELAY_MS = 1100;
const NEXT_LINE_DELAY_MS = 120;

/** La frase de quien lleva el sitio: cual va, como va saliendo y `say` para pasar a la siguiente. */
function useHostLine(site: Site) {
  const lines = HOST_LINES[site];
  const [talk, setTalk] = useState({ line: 0, count: 0 });
  const text = lines[talk.line % lines.length];
  const speech = useSpeech({
    speaker: HOSTS[site],
    text,
    sound: 'voice',
    delayMs: talk.count === 0 ? FIRST_LINE_DELAY_MS : NEXT_LINE_DELAY_MS,
    replay: talk.count,
  });
  const say = useCallback(() => setTalk((current) => ({ line: (current.line + 1) % lines.length, count: current.count + 1 })), [lines.length]);
  return { who: HOSTS[site], text, speech, count: talk.count, say };
}

type HostLine = ReturnType<typeof useHostLine>;

/** De cuerpo entero, abajo a la derecha, con su bocadillo encima (pantallas grandes). */
function HostFigure({ host, name }: { host: HostLine; name: string }) {
  const { who, text, speech, count, say } = host;
  const talking = !speech.done;
  return (
    <div className={`ghv-host is-${who}`} style={toneStyle(CAST[who])}>
      <p key={count} className={`patty-bubble ghv-bubble${count > 0 ? ' is-again' : ''}`} aria-live="polite">
        <span className="patty-bubble-name">{name}</span>
        <SpokenText text={text} typed={speech.typed} />
      </p>
      <button type="button" className="patty-figure ghv-figure" aria-label={`Hablar con ${name}`} title={`Hablar con ${name}`} onClick={say} data-silent>
        <span className={`patty-body${talking ? ' is-talking' : ''}`}>
          <PortraitFrames design={CAST[who]} expression={talking ? 'happy' : 'normal'} open={speech.open} blink={speech.blink} />
        </span>
      </button>
    </div>
  );
}

/** Su retrato pequeno y la frase, en la barra de arriba (movil). */
function HostLineCompact({ host, name }: { host: HostLine; name: string }) {
  const { who, text, speech, say } = host;
  return (
    <button type="button" className="ghv-say" style={toneStyle(CAST[who])} onClick={say} aria-label={`Hablar con ${name}`} data-silent>
      <Cameo speaker={who} expression={speech.done ? 'normal' : 'happy'} open={speech.open} blink={speech.blink} className="ghv-cameo" />
      <span className="ghv-say-text" aria-live="polite">
        <SpokenText text={text} typed={speech.typed} />
      </span>
    </button>
  );
}

interface SiteVisitProps {
  site: Site;
  label: string;
  progress: Progress;
  melissa: boolean;
  /** Volviendo al Invernadero: todo baja y se desvanece mientras la camara se aleja. */
  leaving: boolean;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Lo que sale al llegar a un sitio. Al llegar, el foco va a "volver"; al irse (tambien con Esc), vuelve al sitio que se
 * toco en el plano.
 */
export function SiteVisit({ site, label, progress, melissa, leaving, onClose, children }: SiteVisitProps) {
  const t = useText();
  const back = useRef<HTMLButtonElement>(null);
  const host = useHostLine(site);
  const name = t.story.names[host.who];
  useEscape(leaving ? null : onClose);
  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    back.current?.focus({ preventScroll: true });
    return () => opener?.focus({ preventScroll: true });
  }, []);
  return (
    <div className={`ghv is-${site}${leaving ? ' is-leaving' : ''}`} role="dialog" aria-modal="true" aria-label={label} inert={leaving}>
      <div className="ghv-bar">
        <button ref={back} type="button" className="btn ghk-back" onClick={onClose}>
          <span aria-hidden="true">←</span> {t.greenhouse.title}
        </button>
        <span className="ghv-sign">
          <SiteSign tone={site}>{label}</SiteSign>
        </span>
        <HostLineCompact host={host} name={name} />
        <Wallet progress={progress} melissa={melissa} />
      </div>
      <div className="ghv-body">
        <div className="ghv-panel">{children}</div>
        <HostFigure host={host} name={name} />
      </div>
    </div>
  );
}
