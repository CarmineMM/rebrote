/**
 * La derrota obligada en pantalla (T-124, `RetreatCall`): Boxer grita que se van, se funde a negro y se abre en el Invernadero.
 *
 * Sale encima de todo cuando la escena corta la partida (`GameEvents.matchRetreated`) y en lugar de la pantalla de derrota: aqui no hay botones ni nada
 * que elegir. Lleva su propio reloj, que se para con `covered` (el aviso de girar o el juego recreandose). En negro llama a `onDark` una vez, y el negro
 * se queda puesto hasta que el sitio al que se va esta listo (`ready`): asi no se ve la carga por medio.
 */
import { useEffect, useRef, useState } from 'react';
import { CAST } from '../../game/view/characters/cast';
import { useText } from '../useText';
import { Cameo, SpokenText, toneStyle, useSpeech } from './Portrait';
import { RETREAT, retreatShoutMs, type RetreatPhase } from './retreat';

interface RetreatCallProps {
  /** La partida se corto y se sigue en el tablero. */
  on: boolean;
  /** El sitio al que se va (el Invernadero) ya se puede ver. */
  ready: boolean;
  /** Algo encima: su reloj no corre. */
  covered: boolean;
  /** Ya esta todo negro: se sale de la partida. */
  onDark: () => void;
}

export function RetreatCall({ on, ready, covered, onDark }: RetreatCallProps) {
  const t = useText();
  const [phase, setPhase] = useState<RetreatPhase>('idle');
  const spent = useRef(0);
  const line = t.story.retreat;
  const shown = phase === 'shout' || phase === 'dark';
  const speech = useSpeech({ speaker: 'boxer', text: shown ? line : '', delayMs: RETREAT.speakMs, sound: 'voice', paused: covered });

  useEffect(() => {
    if (on) setPhase((now) => (now === 'idle' ? 'shout' : now));
  }, [on]);

  // En negro y con el sitio nuevo listo, se abre.
  useEffect(() => {
    if (phase === 'gone' && ready) setPhase('light');
  }, [phase, ready]);

  // Su reloj: lo que dura cada fase. Con la pestana oculta no hay fotogramas, asi que tambien espera.
  useEffect(() => {
    if (covered || phase === 'idle' || phase === 'gone') return;
    const lasts = { shout: retreatShoutMs(line), dark: RETREAT.darkMs, light: RETREAT.lightMs }[phase];
    let last: number | null = null;
    let frame = 0;
    const tick = (now: number) => {
      spent.current += last === null ? 0 : Math.min(100, now - last);
      last = now;
      if (spent.current < lasts) {
        frame = requestAnimationFrame(tick);
        return;
      }
      spent.current = 0;
      if (phase === 'shout') setPhase('dark');
      else if (phase === 'light') setPhase('idle');
      else {
        setPhase('gone');
        onDark();
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [covered, phase, line, onDark]);

  if (phase === 'idle') return null;
  return (
    <div className={`retreat is-${phase}`} style={toneStyle(CAST.boxer)}>
      {shown && (
        <div className="retreat-call" role="alert">
          <Cameo speaker="boxer" expression="hurried" open={speech.open} blink={speech.blink} className="retreat-cameo" />
          <p className="retreat-bubble">
            <span className="remark-name">{t.story.names.boxer}</span>
            <SpokenText text={line} typed={speech.typed} />
          </p>
        </div>
      )}
      <div className="retreat-veil" aria-hidden="true" />
    </div>
  );
}
