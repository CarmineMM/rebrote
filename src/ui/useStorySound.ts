/**
 * La musica de fondo y las voces de las cinematicas (T-015, T-049, T-104), segun donde esta el jugador: le pasa a cada
 * motor lo que debe sonar y lo que conviene preparar. Que suena lo deciden `musicFor` y `narrationNeed`.
 *
 * La musica de la historia (MC-09): la heroica suena con la cinematica de la rebelion y las viñetas que la siguen y, en la
 * victoria, hasta salir del tablero; en el Invernadero vuelve la del menu. Una secuencia puede ir en silencio (T-115). Ella y las voces se preparan en la ronda del
 * jefe, o al entrar al Invernadero, si lo que va a salir las lleva.
 */
import { useEffect, useState } from 'react';
import { narration } from '../game/audio/narration';
import { narrationNeed } from '../game/audio/narrationCues';
import { STORY_MUSIC, type MusicTrackId } from '../game/config/music';
import { reachedAct } from '../game/core/acts';
import type { OutbreakId } from '../game/core/outbreaks';
import type { GameScreen } from '../game/createGame';
import type { RoundInfo } from '../game/EventBus';
import type { Progress } from '../game/progress';
import { storiesAt, storyMusicOf, type StoryId } from './story/stories';
import { useMusic } from './useMusic';
import type { Settings } from './useSettings';

interface StorySoundOptions {
  screen: GameScreen;
  inGreenhouse: boolean;
  round: RoundInfo | null;
  /** El juego espera (pausa, aviso, ficha) o hay una viñeta: la musica baja (U-03). */
  halted: boolean;
  /** Partida acabada, ganada o perdida. */
  over: boolean;
  /** La secuencia en pantalla, o null, y si la tapa la pausa o el aviso de girar. */
  story: StoryId | null;
  covered: boolean;
  progress: Progress;
  /** El brote de la partida guardada, o null. */
  playing: OutbreakId | null;
  settings: Settings;
}

const NONE: readonly StoryId[] = [];

export function useStorySound({ screen, inGreenhouse, round, halted, over, story, covered, progress, playing, settings }: StorySoundOptions): void {
  const onBoard = screen === 'board';
  const greenhouse = screen === 'title' && inGreenhouse;
  /** La pista de la secuencia en pantalla: null, en silencio; sin definir, no lleva la suya. */
  const own = story ? STORY_MUSIC[story] : undefined;
  const track = own ?? null;
  const [theme, setTheme] = useState<MusicTrackId | null>(null);
  useEffect(() => {
    if (track) setTheme(track);
    else if (!onBoard) setTheme(null);
  }, [track, onBoard]);
  const themeTrack = track ?? (onBoard && over ? theme : null);
  const silent = own === null;

  const inBossRound = round !== null && round.bossRound !== null && round.number >= round.bossRound;
  let ahead = NONE;
  if (onBoard && inBossRound && round) ahead = storiesAt({ kind: 'victory', outbreak: round.outbreak }, progress.story);
  else if (greenhouse) ahead = storiesAt({ kind: 'greenhouse', defeated: progress.defeated, playing }, progress.story);

  useMusic({
    screen,
    round,
    halted: halted || story !== null,
    over: onBoard && over,
    volume: settings.musicVolume,
    story: silent ? { track: null, covered } : themeTrack ? { track: themeTrack, covered } : null,
    storyAhead: storyMusicOf(ahead),
    act: reachedAct(progress.defeated),
  });

  const { language, voiceVolume } = settings;
  useEffect(() => narration.setVolume(voiceVolume), [voiceVolume]);
  // Las listas se hacen nuevas en cada pintado: se comparan por lo que llevan.
  const aheadKey = ahead.join(',');
  // En el Invernadero se vuelven a ver las secuencias vistas (Y-05): sus voces se bajan al entrar.
  const replayKey = greenhouse ? progress.story.join(',') : '';
  useEffect(() => {
    narration.request(narrationNeed({ playing: story, ahead: aheadKey.split(','), replayable: replayKey.split(',') }, language));
  }, [story, aheadKey, replayKey, language]);
}
