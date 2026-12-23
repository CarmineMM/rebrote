/**
 * La voz grabada de un plano de una cinematica (T-104, ADR-0032): se la pide al motor cuando toca hablar, la para con la
 * pausa, la corta al pasar de plano y baja la musica mientras habla. `useSpeech` lee de aqui por donde va la frase, para
 * que el texto y la boca vayan con ella. Si no hay voz, o se pierde a medias, la cinematica sigue como sin ella.
 */
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { music } from '../../game/audio/music';
import { narration } from '../../game/audio/narration';
import { isSpeaking, narrationAdvances, narrationLine, spokenEnd, type NarrationId, type NarrationMood } from '../../game/audio/narrationCues';
import { NARRATION } from '../../game/config/narration';
import type { Language } from '../../i18n';
import type { SpeechVoice } from './Portrait';
import { voicedTimes } from './typewriter';

interface NarrationOptions {
  story: string;
  step: string;
  language: Language;
  /** La frase del plano, para repartir sus letras en lo que dura la voz; vacia si no la dice nadie. */
  text: string;
  /** Tapada (la pausa, el aviso de girar): se para y sigue donde iba al destaparse. */
  hidden: boolean;
  /** La cinematica se esta yendo: la voz se calla en el mismo fundido. */
  leaving: boolean;
  leaveMs: number;
  /** Sin voz: la galeria enseña varias copias a la vez y solo habla una. */
  mute?: boolean;
}

/** `waiting`: aun no toca; `on`: hablando, o ya se callo; `lost`: este plano va sin voz. */
type Status = 'waiting' | 'on' | 'lost';

export function useNarration({ story, step, language, text, hidden, leaving, leaveMs, mute = false }: NarrationOptions) {
  const status = useRef<Status>('waiting');
  const id = useMemo<NarrationId>(() => ({ language, story, step }), [language, story, step]);
  const line = mute || !text ? null : narrationLine(id);

  const voice = useMemo<SpeechVoice | null>(() => {
    if (!line) return null;
    let last = -1;
    let stalled = 0;
    return {
      times: voicedTimes(text, line),
      begin() {
        const started = narration.play(id);
        status.current = started ? 'on' : 'lost';
        return started;
      },
      at(dt) {
        const ms = narration.position;
        stalled = ms === last ? stalled + dt : 0;
        last = ms ?? -1;
        if (ms !== null && stalled < NARRATION.stalledMs) return ms;
        // Se corto ("Voces" a 0) o el telefono paro el audio: el plano sigue sin ella.
        narration.stop();
        status.current = 'lost';
        return null;
      },
      speaking: (ms) => isSpeaking(line, ms),
    };
  }, [line, id, text]);

  // Cada plano empieza sin haber hablado; al irse, se calla lo que quedara.
  useEffect(() => {
    status.current = 'waiting';
    return () => {
      if (voice) narration.stop();
    };
  }, [voice]);

  useEffect(() => {
    if (!voice || !hidden) return;
    narration.pause();
    music.narrate('off');
    return () => narration.resume();
  }, [voice, hidden]);

  useEffect(() => {
    if (!leaving || mute) return;
    narration.stop(leaveMs);
    music.narrate('off');
  }, [leaving, leaveMs, mute]);

  useEffect(() => {
    if (!mute) return () => music.narrate('off');
  }, [mute]);

  /** En cada fotograma a la vista: la musica baja mientras habla y sube entre frases; sin voz, como siempre (VZ-03). */
  const mix = useCallback(() => {
    if (mute) return;
    let mood: NarrationMood = 'off';
    if (line && status.current === 'on') mood = (narration.position ?? Infinity) < spokenEnd(line) ? 'speaking' : 'between';
    else if (line && status.current === 'waiting' && narration.can(id)) mood = 'between';
    music.narrate(mood);
  }, [line, id, mute]);

  /**
   * Si la voz dice que toca pasar de plano (VZ-04); null si este plano va sin voz (o aun no empezo) y manda lo de siempre.
   * `shotMs` es lo que lleva el plano y `actionMs`, cuando acaba lo que pasa en el.
   */
  const advances = useCallback(
    (shotMs: number, actionMs: number): boolean | null => {
      if (!line || status.current !== 'on') return null;
      return narrationAdvances(line, narration.position ?? 0, shotMs, actionMs);
    },
    [line],
  );

  return { voice, mix, advances };
}
