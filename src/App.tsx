/**
 * Raiz de React (`App`): decide la pantalla (portada, Invernadero, tablero) y monta el HUD, los menus, las vinetas, los
 * tours y el lienzo de Phaser, hablando con el juego solo por `EventBus` (regla 3). Lo que la partida cuenta al HUD, en
 * `ui/useMatchHud.ts`; lo que lleva una partida nueva y los atajos de desarrollo de la direccion, en `ui/matchKit.ts`.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { FIRST_OUTBREAK, type OutbreakId } from './game/core/outbreaks';
import { someoneLeft } from './game/core/finds';
import { isGreenhouseOpen } from './game/core/route';
// Cartas de la bandeja, en orden (la ballesta de Ada, T-064, la quinta): solo se ven las que la ronda ya desbloqueo (T-007).
import { CARDS } from './game/core/cards';
import type { CardId } from './game/core/match';
import type { GameScreen } from './game/createGame';
import {
  EventBus,
  GameEvents,
  type MatchRequest,
  type MenuPlace,
  type NurseryArt,
  type RouteArt,
} from './game/EventBus';
import { activeProfile, profiles, type ProfileList } from './game/profiles';
import { playerProgress, type Progress } from './game/progress';
import { readSave, type SavedGame } from './game/save';
import { SCENES } from './game/scenes/keys';
import { Balance } from './ui/Balance';
import { Card } from './ui/Card';
import { DefeatScreen } from './ui/DefeatScreen';
import { GameCanvas } from './ui/GameCanvas';
import { Greenhouse } from './ui/Greenhouse';
import { InfoPanel } from './ui/InfoPanel';
import { LevelPanel } from './ui/LevelPanel';
import { Lives } from './ui/Lives';
import { PauseMenu } from './ui/PauseMenu';
import { PowerPanel } from './ui/PowerPanel';
import { describePlayer, playerName } from './ui/playerCards';
import { RotateNotice } from './ui/RotateNotice';
import { RoundHud } from './ui/RoundHud';
import { TitleMenu, TitleScreen } from './ui/TitleScreen';
import { UnlockModal } from './ui/UnlockModal';
import { NO_AUTO_FULLSCREEN, useFullscreen } from './ui/useFullscreen';
import { SpeedButton } from './ui/SpeedButton';
import { useHudFit } from './ui/useHudFit';
import { useKeyboardArea } from './ui/useKeyboardArea';
import { useLabActions } from './ui/useLabActions';
import { DEV_FIRECRACKER, DEV_OUTBREAK, DEV_REFUGE, cardsOf, newMatchKit } from './ui/matchKit';
import { useMatchHud } from './ui/useMatchHud';
import { useNeedsLandscape } from './ui/useLandscapeOnly';
import { useUpdateWhenIdle } from './ui/usePwa';
import { sfx } from './game/audio/sfx';
import { useButtonSounds } from './ui/useButtonSounds';
import { useStorySound } from './ui/useStorySound';
import { useSettings } from './ui/useSettings';
import { useText } from './ui/useText';
import { VictoryScreen } from './ui/VictoryScreen';
import { CoinHint } from './ui/tour/CoinHint';
import { TourOverlay } from './ui/tour/TourOverlay';
import { useTours } from './ui/tour/useTours';
import { BoardRemarks } from './ui/story/BoardRemarks';
import { isSpoken, nameAfterStory, type StoryId } from './ui/story/stories';
import { CinematicOverlay } from './ui/story/CinematicOverlay';
import { cinematicOf } from './game/view/cinematic/cinematics';
import type { CinematicCutouts } from './game/view/portrait';
import { RetreatCall } from './ui/story/RetreatCall';
import { StoryOverlay } from './ui/story/StoryOverlay';
import { useStory } from './ui/story/useStory';
import { BetaNotice } from './ui/beta/BetaNotice';
import { RefugeNotice, useRefugeNotice } from './ui/refuge/RefugeNotice';
import { betaNoticeShows, useBetaNotice } from './ui/beta/useBetaNotice';

/** Escena que tiene que estar lista para cada pantalla. */
const SCENE_OF: Record<GameScreen, string> = { title: SCENES.title, board: SCENES.board };

/**
 * Pantalla completa con el menu de inicio (T-011) o con la partida: HUD flotando encima del juego, menu de pausa con los
 * ajustes (ADR-0007), ronda en curso (T-007) con la barra del jefe (T-008), aviso de lo desbloqueado (T-009), ficha de
 * informacion (T-010) y pantallas de derrota y de victoria. Con la partida acabada no se abre el menu de pausa: solo se
 * puede jugar otra vez o volver al menu. Mientras el aviso de lo desbloqueado o una ficha estan abiertos el juego espera
 * en pausa. La partida se guarda sola (T-011): la escena guarda al empezar cada ronda y aqui se le pide al ocultar o
 * cerrar la pestana y al salir al menu. En un movil o una tableta en vertical se tapa todo con el aviso de girar la
 * pantalla (ADR-0011): el juego duerme y la partida queda en pausa para cuando se gire. Los tours de ayuda (T-013,
 * ADR-0012) ensenan lo nuevo de cada ronda encima del juego vivo, y esperan debajo de todo lo demas. Fuera de la partida
 * se esta en la portada o, si ya se vencio a Creeper, en el Invernadero (T-019, ADR-0016), al que lleva la victoria.
 * Todo lo guardado (partida, progreso y tours vistos) es del jugador activo (T-034, ADR-0018), que solo se cambia en la
 * portada. Las viñetas de la historia (T-031, ADR-0019) salen al empezar el brote 1, al vencer a Creeper y al llegar al
 * Invernadero: mientras hay una, el juego espera en pausa, los tours esperan debajo y la victoria espera a que acabe.
 * En la de Creeper, Boxer pregunta el nombre del jugador (T-033), que va en su perfil y se cambia en Opciones; quien no lo
 * dice o salta las viñetas se queda con el apodo de Boxer. Boxer da los tours y cuenta que fue cada jefe antes de su
 * combate; lo nuevo lo presenta quien diga el brote (Boxer o Patty), y Patty esta en el Invernadero (T-032). Con el teclado en pantalla abierto, la viñeta y el panel del
 * menu se meten en lo que se ve (`useKeyboardArea`). En el brote 4 (T-043, el giro) hay ademas viñetas al empezar, en la
 * ronda 5 y al caer Morris, y comentarios de una linea en la preparacion que no paran el juego (`BoardRemarks`), como el
 * regalo de los recaderos del Refugio (T-077). Al vencer
 * al ultimo brote del juego sale una vez el aviso de beta (T-044), tras las viñetas y antes de la victoria; quien ya lo
 * habia vencido lo ve al entrar al Invernadero. Tras las de Melissa, antes, sale "¡Refugio abierto!" (T-075).
 */
export function App() {
  const t = useText();
  const [screen, setScreen] = useState<GameScreen>('title');
  /** Escena que aviso de que esta lista; mientras no sea la de la pantalla, se ve la carga. */
  const [readyScene, setReadyScene] = useState<string | null>(null);
  const ready = readyScene === SCENE_OF[screen];
  /** Jugadores de este aparato y el activo (T-034). El primero se crea solo, sin ninguna pantalla. */
  const [playerList, setPlayerList] = useState<ProfileList>(() => profiles.read());
  /** Partida guardada del jugador activo, para "Continuar" en el menu de inicio. */
  const [saved, setSaved] = useState<SavedGame | null>(() => readSave());
  /** Progreso permanente del jugador activo (T-017), para el Invernadero y su ruta (T-019). */
  const [progress, setProgress] = useState<Progress>(() => playerProgress.read());
  /** Lo que tiene cada jugador, para la pantalla de jugadores. El activo, al dia con su partida y su progreso. */
  const players = useMemo(
    () => playerList.profiles.map((profile) => describePlayer(profile, profiles.storeOf(profile.id))),
    // Cuando cambian la partida o el progreso del activo, cambia lo que tiene: se vuelve a leer.
    [playerList, saved, progress],
  );
  /** Portada o Invernadero (T-019). El Invernadero solo se ve si esta abierto: sin progreso (o borrado), la portada. */
  const [place, setPlace] = useState<MenuPlace>('cover');
  const inGreenhouse = place === 'greenhouse' && isGreenhouseOpen(progress.defeated);
  /** Lo que pinta la escena de portada: la batalla o, en el Invernadero, el jardin de las plantas del jugador. */
  const scenePlace: MenuPlace = inGreenhouse ? 'greenhouse' : 'cover';
  /** Jefes recortados por la portada para la ruta de brotes (T-019). */
  const [routeArt, setRouteArt] = useState<RouteArt | null>(null);
  const [nurseryArt, setNurseryArt] = useState<NurseryArt | null>(null);
  /** Lo que la escena recorta para las cinematicas: Creeper, el gusano y la disparadora (T-049) y la estatua (T-057). */
  const [cinematicArt, setCinematicArt] = useState<CinematicCutouts | null>(null);
  /** Lo que la partida cuenta al HUD, con la pausa y la velocidad. */
  const hud = useMatchHud();
  const { balance, lives, selected, preview, plantPanel, powers, selectedPower, round, boss, overload } = hud;
  const { loss, win, lost, won, retreated, unlock, info, paused, setPaused, speed, nextGameSpeed, acceptUnlock, closeInfo } = hud;
  const resetHud = hud.reset;
  const hudRef = useRef<HTMLElement>(null);
  const onBoard = screen === 'board';
  // En el movil, si la ronda no cabe al lado de los corazones, baja debajo de ellos.
  const hudTight = useHudFit(hudRef, onBoard && round !== null);
  /** Partida acabada (perdida o ganada): solo queda jugar otra vez o volver al menu. Con la derrota obligada (T-124), ni eso: se va sola. */
  const over = lost || won || retreated;
  /** Se vencio al jefe del brote: lo que Boxer cuenta de el sale antes de la victoria (T-031). */
  const wonOutbreak = onBoard && won && !lost ? (round?.outbreak ?? FIRST_OUTBREAK) : null;
  /** "¡Refugio abierto!" (T-075): tras las viñetas de "Ada confia", antes del aviso de beta y de la victoria. */
  const { open: refugeOpen, storySeen: refugeStorySeen, close: closeRefuge } = useRefugeNotice();
  /** Una secuencia vista: el progreso cambio y, si preguntaba el nombre y no lo dio, Boxer le pone el apodo (T-033). */
  const storySeen = useCallback((id: StoryId) => {
    setProgress(playerProgress.read());
    refugeStorySeen(id);
    const player = profiles.active();
    const fallback = nameAfterStory(id, player.name);
    if (fallback) setPlayerList(profiles.rename(player.id, fallback));
  }, [refugeStorySeen]);
  // Viñetas de la historia (T-031): la apertura, lo que cuenta Boxer al caer Creeper y Patty en el Invernadero.
  const story = useStory({
    player: playerList.active,
    onBoard,
    round,
    wonOutbreak,
    greenhouse: screen === 'title' && inGreenhouse ? progress.defeated : null,
    playing: saved?.match.outbreak ?? null,
    someoneLeft: someoneLeft(progress.defeated, progress.refuge),
    onSeen: storySeen,
  });
  const nextStoryStep = story.next;
  /** La cinematica de la secuencia en curso (T-049, T-057), o null si es de viñetas. */
  const storyCinematic = story.story ? cinematicOf(story.story) : null;
  /** El nombre que escribio en la viñeta, o el apodo (T-033): va a su perfil y la viñeta siguiente ya le llama asi. */
  const answerName = useCallback(
    (name: string) => {
      setPlayerList(profiles.rename(profiles.active().id, name));
      nextStoryStep();
    },
    [nextStoryStep],
  );
  /** Desde Opciones de la portada (T-033). */
  const renamePlayer = useCallback((name: string) => setPlayerList(profiles.rename(profiles.active().id, name)), []);
  const player = activeProfile(playerList);
  /** El trozo que se ve con el teclado en pantalla abierto, o null (T-033). */
  const keyboard = useKeyboardArea();
  const storyOn = story.story !== null;
  // Aviso de beta (T-044): una vez por jugador al llegar al final; espera a que acaben las viñetas y a que cargue la escena.
  const beta = useBetaNotice({
    player: playerList.active,
    wonOutbreak,
    greenhouse: screen === 'title' && inGreenhouse,
    defeated: progress.defeated,
  });
  const refugeOn = refugeOpen && !storyOn && ready;
  const betaOn = betaNoticeShows(beta.open, storyOn || refugeOpen, ready);
  const closeBeta = beta.close;
  /** Cierra el aviso. En el Invernadero el foco vuelve a su panel (en la victoria lo coge su tarjeta). */
  const dismissBeta = useCallback(() => {
    closeBeta();
    requestAnimationFrame(() => {
      if (document.activeElement && document.activeElement !== document.body) return;
      document.querySelector<HTMLElement>('.greenhouse-panel .btn:not(.is-locked)')?.focus({ preventScroll: true });
    });
  }, [closeBeta]);
  /** El juego espera: menu de pausa, aviso de lo desbloqueado, ficha o una viñeta de la historia. */
  const halted = onBoard && (paused || unlock !== null || info !== null || storyOn);
  /** Con la partida en marcha (ni en el menu ni acabada) se puede pausar. */
  const pausable = useRef(false);
  pausable.current = onBoard && !over;
  const { settings, update, level, autoLevel, fps } = useSettings();
  // Efectos de sonido (T-014): el volumen del jugador y el sonido de los botones de los menus.
  useEffect(() => sfx.setVolume(settings.sfxVolume), [settings.sfxVolume]);
  useButtonSounds();
  const pause = useCallback(() => {
    if (pausable.current) setPaused(true);
  }, []);
  const fullscreen = useFullscreen(settings.fullscreen, pause);
  const needsLandscape = useNeedsLandscape();
  /** La historia esta tapada por la pausa o por el aviso de girar: no avanza (y su musica baja). */
  const storyCovered = (onBoard && paused && !over) || needsLandscape;
  // Musica de fondo (T-015): la del menu, la de ronda, la del jefe o la de la historia; baja en pausa, con una viñeta y al
  // acabar. Y las voces de las cinematicas (T-104).
  useStorySound({
    screen,
    inGreenhouse,
    round,
    halted,
    over,
    story: story.story,
    covered: storyCovered,
    progress,
    playing: saved?.match.outbreak ?? null,
    settings,
  });
  // Tours de ayuda (T-013): esperan debajo de cualquier cosa que tape el juego.
  const tours = useTours({ player: playerList.active, onBoard, round, help: settings.help, covered: halted || needsLandscape, over });

  // Version nueva del juego instalado (T-029, V-03): sola y en la portada, nunca en mitad de una partida ni de una viñeta.
  useUpdateWhenIdle(screen === 'title', storyOn);

  // Al ponerse en vertical, la partida se pausa: al girar de nuevo el jugador la encuentra en el menu de pausa.
  useEffect(() => {
    if (needsLandscape) pause();
  }, [needsLandscape, pause]);

  useEffect(() => {
    // La escena que arranca dice en que pantalla estamos: si el juego se recrea sin partida, vuelve la portada.
    const onReady = (key: string) => {
      setReadyScene(key);
      if (key === SCENES.title) setScreen('title');
      else if (key === SCENES.board) setScreen('board');
    };
    // La escena ya apunto al jefe como vencido (y las semillas, T-020): el Invernadero esta abierto cuando se va a el
    // desde la victoria.
    const onWon = () => setProgress(playerProgress.read());
    EventBus.on(GameEvents.sceneReady, onReady);
    EventBus.on(GameEvents.matchWon, onWon);
    EventBus.on(GameEvents.routeArt, setRouteArt);
    EventBus.on(GameEvents.nurseryArt, setNurseryArt);
    EventBus.on(GameEvents.cinematicArt, setCinematicArt);
    // Si la escena arranco antes que el HUD, que reenvie el estado (`useMatchHud` ya escucha: su efecto va antes).
    EventBus.emit(GameEvents.stateRequested);
    return () => {
      EventBus.off(GameEvents.sceneReady, onReady);
      EventBus.off(GameEvents.matchWon, onWon);
      EventBus.off(GameEvents.routeArt, setRouteArt);
      EventBus.off(GameEvents.nurseryArt, setNurseryArt);
      EventBus.off(GameEvents.cinematicArt, setCinematicArt);
    };
  }, []);

  // Cambiar la calidad o el idioma recrea el juego: se vuelve a mostrar la carga hasta que este listo.
  useEffect(() => setReadyScene(null), [level, settings.language]);

  /** Vuelve a leer lo del jugador activo: su partida, su progreso y la lista de jugadores (con su ultimo guardado). */
  const refreshPlayer = useCallback(() => {
    setPlayerList(profiles.read());
    setSaved(readSave());
    if (DEV_REFUGE) playerProgress.devRefuge(DEV_REFUGE);
    if (DEV_FIRECRACKER) playerProgress.devFirecracker(DEV_FIRECRACKER);
    setProgress(playerProgress.read());
  }, []);

  // Al volver al menu (o al abrirlo), "Continuar" mira lo que hay guardado, y el Invernadero, el progreso (un jefe recien
  // vencido ya esta apuntado).
  useEffect(() => {
    if (screen === 'title') refreshPlayer();
  }, [screen, refreshPlayer]);

  /**
   * Cambiar, crear o borrar un jugador (T-034): solo en la portada, nunca en mitad de una partida. Cambia la partida, el
   * progreso, el Invernadero, la ruta y los tours vistos; los ajustes no. Se vuelve a la portada.
   */
  const changePlayer = useCallback(
    (change: () => void) => {
      if (screen !== 'title') return;
      change();
      // La portada ensena el escenario hasta el que llego el jugador activo (T-054): que lo mire otra vez.
      EventBus.emit(GameEvents.playerChanged);
      setPlace('cover');
      refreshPlayer();
    },
    [screen, refreshPlayer],
  );
  const selectPlayer = useCallback((id: string) => changePlayer(() => profiles.select(id)), [changePlayer]);
  const createPlayer = useCallback(() => changePlayer(() => profiles.create()), [changePlayer]);
  const removePlayer = useCallback((id: string) => changePlayer(() => profiles.remove(id)), [changePlayer]);

  /** Desde el menu de inicio: partida nueva o la guardada. El clic es un gesto valido para la pantalla completa. */
  const startMatch = useCallback(
    (request: MatchRequest) => {
      resetHud();
      setScreen('board');
      // Una partida nueva lleva lo que el jugador tiene ahora (`newMatchKit`); la guardada, lo suyo.
      const fresh = request.resume ? request : { ...request, ...newMatchKit(playerProgress.read(), request.outbreak, request.cards) };
      EventBus.emit(GameEvents.matchRequested, fresh);
      if (settings.fullscreen) fullscreen.enter();
    },
    [resetHud, settings.fullscreen, fullscreen],
  );

  const newGame = useCallback(() => startMatch(DEV_OUTBREAK ? { outbreak: DEV_OUTBREAK } : {}), [startMatch]);

  /**
   * Desde el Invernadero o su ruta (T-019): un brote desde la ronda 1. Si habia partida a medias, ya se confirmo pisarla, y
   * los poderes que se llevan ya se eligieron (T-022). `cards`, las elegidas en el panel de ese brote (T-122).
   */
  const playOutbreak = useCallback((outbreak: OutbreakId, cards?: readonly CardId[]) => startMatch({ outbreak, cards }), [startMatch]);

  /** Laboratorio de Patty y Taller de Ada (T-022, T-023, T-073): cada accion lee y escribe el progreso en el acto. */
  const lab = useLabActions(setProgress);

  const loadGame = useCallback(() => {
    const save = readSave();
    if (!save) {
      setSaved(null);
      return;
    }
    startMatch({ resume: save.match, pendingUnlock: save.pendingUnlock });
  }, [startMatch]);

  /**
   * Vuelve al menu de inicio: a la portada o, al acabar la partida, al Invernadero (T-019). La escena guarda la partida (si
   * no esta acabada) y deja paso a la escena de portada.
   */
  const exitToMenu = useCallback(
    (to: MenuPlace = 'cover') => {
      EventBus.emit(GameEvents.exitRequested, to);
      resetHud();
      setScreen('title');
      setPlace(to);
      refreshPlayer();
    },
    [resetHud, refreshPlayer],
  );
  const exitToCover = useCallback(() => exitToMenu('cover'), [exitToMenu]);
  const exitToGreenhouse = useCallback(() => exitToMenu('greenhouse'), [exitToMenu]);

  // La escena de portada pinta el sitio en el que se esta: al entrar o salir del Invernadero cambia la batalla por el
  // jardin del jugador, o al reves (T-019). Si ya lo pinta (arranco asi), no hace nada.
  useEffect(() => {
    if (screen === 'title') EventBus.emit(GameEvents.menuPlaceChanged, scenePlace);
  }, [screen, scenePlace]);

  /** "Continuar" en la portada (T-019, R-02): con el Invernadero abierto lleva a el; sin el, reanuda la guardada. */
  const continueFromCover = useCallback(() => {
    if (isGreenhouseOpen(progress.defeated)) setPlace('greenhouse');
    else loadGame();
  }, [progress.defeated, loadGame]);

  const resume = useCallback(() => {
    setPaused(false);
    // El clic en "Continuar" es un gesto valido para volver a pantalla completa.
    if (settings.fullscreen) fullscreen.enter();
  }, [settings.fullscreen, fullscreen]);

  /** Partida nueva desde cero (sin continuar la anterior). */
  const restart = useCallback(() => {
    resetHud();
    EventBus.emit(GameEvents.restartRequested);
    if (settings.fullscreen) fullscreen.enter();
  }, [resetHud, settings.fullscreen, fullscreen]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      // En el menu de inicio las teclas las atiende el propio menu.
      // Con la partida acabada solo cuentan sus botones (Enter o espacio, que ya tienen el foco).
      // Con el aviso de girar la pantalla no se juega.
      if (event.repeat || !onBoard || over || needsLandscape) return;
      // Con el aviso de lo desbloqueado abierto, Esc lo acepta (Enter ya lo hace el boton, que tiene el foco).
      if (unlock && !paused) {
        if (event.key === 'Escape') acceptUnlock();
        return;
      }
      // Con una ficha abierta (T-010), Esc la cierra (Enter tambien: el boton de cerrar tiene el foco).
      if (info && !paused) {
        if (event.key === 'Escape') closeInfo();
        return;
      }
      if (event.key === 'Escape') {
        if (fullscreen.exitedJustNow()) return;
        if (paused) resume();
        // Esc suelta la carta o el poder elegido (T-021) o cierra el panel de nivel antes de abrir la pausa.
        else if (selected || selectedPower || plantPanel) EventBus.emit(GameEvents.selectionCancelled);
        else setPaused(true);
      } else if (event.key === 'p' || event.key === 'P') {
        if (paused) resume();
        else setPaused(true);
      } else if ((event.key === 'v' || event.key === 'V') && !paused && !event.ctrlKey && !event.metaKey && !event.altKey) {
        // La V hace lo mismo que el boton de velocidad (T-048, VJ-04); con la pausa abierta, nada.
        nextGameSpeed();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onBoard, paused, selected, selectedPower, plantPanel, over, resume, fullscreen, unlock, acceptUnlock, info, closeInfo, needsLandscape, nextGameSpeed]);

  // Si el jugador cambia de pestana, minimiza o cierra, la partida se guarda en ese momento (T-011) y al volver encuentra
  // el juego en pausa.
  useEffect(() => {
    const onVisibility = () => {
      if (!document.hidden) return;
      EventBus.emit(GameEvents.saveRequested);
      pause();
    };
    const onPageHide = () => EventBus.emit(GameEvents.saveRequested);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, [pause]);

  return (
    // Con la pausa (o el aviso de lo desbloqueado, o una ficha) se congelan tambien las animaciones CSS que cuentan tiempo (el aviso de la ronda).
    <main
      className={`app${halted ? ' is-paused' : ''}${keyboard ? ' has-keyboard' : ''}`}
      style={keyboard ? ({ '--keyboard-top': `${keyboard.top}px`, '--keyboard-height': `${keyboard.height}px` } as CSSProperties) : undefined}
    >
      <GameCanvas quality={level} language={settings.language} screen={screen} place={scenePlace} paused={halted} asleep={needsLandscape} />

      {screen === 'title' && (
        <TitleScreen greenhouse={inGreenhouse} player={playerName(t, player)} inert={storyOn || betaOn || refugeOn}>
          {inGreenhouse ? (
            <Greenhouse
              saved={saved}
              progress={progress}
              art={routeArt}
              nurseryArt={nurseryArt}
              onResume={loadGame}
              onPlay={playOutbreak}
              lab={lab}
              cards={cardsOf(progress)}
              cardTour={tours.menu}
              onReplay={story.replay}
              onBack={() => setPlace('cover')}
              quiet={storyOn || betaOn || refugeOn}
              name={player.name}
            />
          ) : (
            <TitleMenu
              saved={saved}
              progress={progress}
              players={players}
              player={playerList.active}
              settings={settings}
              autoLevel={autoLevel}
              fullscreenSupported={fullscreen.supported}
              onChange={update}
              onNewGame={newGame}
              onContinue={continueFromCover}
              onSelectPlayer={selectPlayer}
              onCreatePlayer={createPlayer}
              onRemovePlayer={removePlayer}
              onRenamePlayer={renamePlayer}
            />
          )}
        </TitleScreen>
      )}

      {onBoard && (
        <header ref={hudRef} className={`hud${hudTight ? ' is-tight' : ''}`} aria-hidden={halted || over} inert={storyOn}>
          <div className="seed-tray" aria-label={t.hud.cards} data-silent>
            {CARDS.filter((id) => round?.cards.includes(id)).map((id) => (
              // Cada carta nueva entra en la bandeja con un salto al desbloquearse.
              <span key={id} className="card-slot" data-tour={`card-${id}`}>
                <Card
                  card={id}
                  label={t.hud.cardNames[id]}
                  upgrades={round?.upgrades}
                  balance={balance}
                  selected={selected === id}
                  preview={id !== 'shooter' && preview?.card === id ? preview : null}
                  canInfuse={round?.infusable.some((element) => element === id) ?? false}
                  noSlow={round?.immune.includes('slow') ?? false}
                />
              </span>
            ))}
          </div>
          {round && <RoundHud round={round} boss={boss} overload={overload} />}
          {/* Poderes (T-021): a la izquierda, a media altura, fuera del cesped. Va en el HUD para que lo esquiven el panel de nivel y los tours. */}
          <PowerPanel powers={powers} selected={selectedPower} />
          <div className="hud-right">
            <Lives lives={lives} />
            <Balance balance={balance} />
            <SpeedButton speed={speed} onNext={nextGameSpeed} />
            <button
              type="button"
              className="round-button"
              aria-label={t.hud.pause}
              title={t.hud.pauseTitle}
              onClick={() => setPaused(true)}
              {...{ [NO_AUTO_FULLSCREEN]: '' }}
            >
              <span className="pause-icon" aria-hidden="true" />
            </button>
          </div>
        </header>
      )}

      {onBoard && plantPanel && !halted && !over && <LevelPanel key={plantPanel.id} panel={plantPanel} avoid={hudRef} />}

      {tours.tour && tours.step && (
        <TourOverlay
          tour={tours.tour}
          step={tours.step}
          index={tours.stepIndex}
          count={tours.stepCount}
          board={tours.board}
          art={tours.art}
          cheer={tours.cheer}
          hideHand={selected !== null}
          onNext={tours.next}
          onSkip={tours.skip}
        />
      )}

      {tours.hintCoin && <CoinHint key={tours.hintCoin.id} coin={tours.hintCoin} />}

      {/* Comentarios de la historia (T-043) y el regalo de los recaderos (T-077): sin parar el juego, esperan a que no haya
          nada encima, tampoco un tour, y salen aunque la ayuda este apagada (HG-07). */}
      <BoardRemarks
        player={playerList.active}
        name={player.name}
        onBoard={onBoard}
        round={round}
        over={over}
        covered={halted || needsLandscape || tours.tour !== null || !ready}
      />

      {story.story && story.step && storyCinematic && (
        <CinematicOverlay
          key={story.storyKey}
          story={story.story}
          step={story.step}
          index={story.stepIndex}
          count={story.stepCount}
          cinematic={storyCinematic}
          name={player.name}
          quality={level}
          art={cinematicArt}
          hidden={storyCovered}
          onNext={story.next}
          onSkip={story.skip}
        />
      )}

      {story.story && story.step && !storyCinematic && isSpoken(story.step) && (
        <StoryOverlay
          key={story.storyKey}
          story={story.story}
          step={story.step}
          index={story.stepIndex}
          count={story.stepCount}
          name={player.name}
          onAnswer={story.replaying ? undefined : answerName}
          initialName={player.name ?? ''}
          hidden={storyCovered}
          onNext={story.next}
          onSkip={story.skip}
        />
      )}

      {settings.showFps && fps !== null && <div className="fps">{fps} FPS</div>}

      {!ready && (
        <div className="loading" role="status">
          <span className="loading-sprout" aria-hidden="true" />
          {t.common.loading}
        </div>
      )}

      {onBoard && lost && (
        <DefeatScreen
          round={round}
          loss={loss}
          onRestart={restart}
          onGreenhouse={isGreenhouseOpen(progress.defeated) ? exitToGreenhouse : null}
          onMenu={exitToCover}
        />
      )}

      {/* La derrota obligada ante Slammer (T-124): el grito de Boxer y el fundido, hasta que se ve el Invernadero. */}
      <RetreatCall on={onBoard && retreated} ready={ready && screen === 'title'} covered={needsLandscape || (onBoard && !ready)} onDark={exitToGreenhouse} />

      {refugeOn && <RefugeNotice onClose={closeRefuge} />}
      {betaOn && <BetaNotice onShown={beta.shown} onClose={dismissBeta} />}

      {onBoard && won && !lost && !storyOn && !refugeOpen && !beta.open && (
        <VictoryScreen
          outbreak={round?.outbreak ?? FIRST_OUTBREAK}
          rounds={round?.total ?? 0}
          seeds={win?.seeds ?? null}
          onRestart={restart}
          onGreenhouse={exitToGreenhouse}
        />
      )}

      {onBoard && unlock && !paused && !over && !storyOn && (
        <UnlockModal unlock={unlock} outbreak={round?.outbreak ?? FIRST_OUTBREAK} onAccept={acceptUnlock} />
      )}

      {onBoard && info && !paused && !over && !unlock && <InfoPanel info={info} onClose={closeInfo} />}

      {onBoard && paused && !over && (
        <PauseMenu
          outbreak={round?.outbreak ?? FIRST_OUTBREAK}
          seeds={round?.seeds ?? 0}
          settings={settings}
          autoLevel={autoLevel}
          fullscreenSupported={fullscreen.supported}
          onChange={update}
          onResume={resume}
          onExit={exitToCover}
        />
      )}

      {needsLandscape && <RotateNotice paused={onBoard && !over} />}
    </main>
  );
}
