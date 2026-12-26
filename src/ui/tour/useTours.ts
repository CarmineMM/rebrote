/**
 * Pone en marcha los tours de ayuda (T-013, ADR-0012). Al empezar la preparacion de una ronda se ponen en cola los tours
 * de lo que desbloquea; sale el primero que no se haya visto, si la ayuda esta encendida y no hay nada encima. Mientras
 * hay tour, la escena no descuenta la preparacion (`tourHold`). Un paso se completa al hacerlo de verdad (`playerAction`,
 * la ficha o el ataque) o con "Siguiente". El tour cuenta como visto al acabarlo, al saltarlo o si empieza el ataque.
 * Tambien lleva la pista de la moneda en el suelo, que sale en mitad del juego sin parar nada. Los tours vistos son del
 * jugador activo: al cambiar de jugador se leen los suyos. Los del Tirachinas (T-111) y los poderes (T-021) salen en la primera preparacion en
 * que se llevan y la ronda no trae otro por ver: asi no se juntan con lo basico de la ronda 1. Ninguno pide una carta que la
 * partida no lleva (T-112, `toursWithCards`). Fuera de la partida, el de elegir las cartas: lo abre su panel (`menu`).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EventBus, GameEvents, type CoinGone, type DroppedCoin, type PlayerAction, type RoundInfo, type TourArt, type TourBoard } from '../../game/EventBus';
import { hintDone, hintPending, hintShown, markTourDone, readTourProgress, writeTourProgress } from './tourProgress';
import { TOURS, cueOf, toursOfKit, toursOfRound, toursWithCards, type TourCue, type TourId } from './tours';

interface UseToursOptions {
  /** Jugador activo (T-034): cada uno tiene sus tours vistos. Solo cambia en la portada. */
  player: string;
  onBoard: boolean;
  round: RoundInfo | null;
  /** Opcion "Ayuda" de los ajustes (T-013). Apagada, no sale ningun tour ni pista. */
  help: boolean;
  /** Algo tapa el juego (pausa, aviso de lo desbloqueado, ficha o aviso de girar): el tour espera debajo. */
  covered: boolean;
  /** Partida acabada. */
  over: boolean;
}

/** Un tour de un menu (T-112): el panel lo abre al salir, lo cierra al irse y dice lo que hace el jugador. */
export interface MenuTour {
  /** Sale este tour si no se vio y la ayuda esta encendida; null, el panel se cerro. */
  readonly open: (tour: TourId | null) => void;
  readonly cue: (done: TourCue) => void;
  /** Se va del panel hacia el juego: el que este en pantalla cuenta como visto. */
  readonly finish: () => void;
  /** Hay un tour en pantalla. */
  readonly on: boolean;
}

/** Lo que dura la celebracion de un paso hecho antes de pasar al siguiente. */
const CHEER_MS = 900;

export function useTours({ player, onBoard, round, help, covered, over }: UseToursOptions) {
  const [progress, setProgress] = useState(readTourProgress);
  /** Jugador cuyos tours vistos estan en `progress`. */
  const progressOf = useRef(player);
  /** Lo que se leyo del jugador: no se vuelve a escribir (escribir cuenta como jugar, T-034). */
  const loaded = useRef(progress);
  /** Tours de la ronda en curso, si se entro en ella por su preparacion. */
  const [queue, setQueue] = useState<TourId[]>([]);
  /** El tour del menu abierto (T-112), fuera de la partida. */
  const [menuTour, setMenuTour] = useState<TourId | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [cheer, setCheer] = useState(false);
  const [board, setBoard] = useState<TourBoard | null>(null);
  const [art, setArt] = useState<TourArt | null>(null);
  const [coins, setCoins] = useState<DroppedCoin[]>([]);
  /** Moneda que lleva la pista ahora mismo. */
  const [hintCoin, setHintCoin] = useState<number | null>(null);
  /** Ultima ronda que trajo sus tours, con su brote ("creeper:3"). */
  const roundSeen = useRef<string | null>(null);
  /** Tour que ya se llego a ver: si empieza el ataque a medias, cuenta como visto. */
  const shown = useRef<TourId | null>(null);

  useEffect(() => {
    if (progress !== loaded.current) writeTourProgress(progress);
  }, [progress]);

  // Otro jugador (solo desde la portada, sin tours en marcha): sus tours vistos.
  useEffect(() => {
    if (progressOf.current === player) return;
    progressOf.current = player;
    const next = readTourProgress();
    loaded.current = next;
    setProgress(next);
  }, [player]);

  const roundNumber = round?.number ?? null;
  const outbreak = round?.outbreak ?? null;
  const phase = round?.phase ?? null;
  /** Cartas y poderes de la partida (T-021) y tours vistos, leidos al cambiar de ronda. */
  const kitRef = useRef<Pick<RoundInfo, 'cards' | 'powers'> | null>(round);
  kitRef.current = round;
  const progressRef = useRef(progress);
  progressRef.current = progress;

  // Cada ronda nueva que empieza por su preparacion trae sus tours. Una partida cargada en mitad del ataque, ninguno.
  useEffect(() => {
    if (!onBoard || roundNumber === null || outbreak === null) {
      roundSeen.current = null;
      setQueue([]);
      return;
    }
    const seen = `${outbreak}:${roundNumber}`;
    if (seen === roundSeen.current) return;
    roundSeen.current = seen;
    const cards = kitRef.current?.cards ?? [];
    const ofRound = phase === 'prep' ? toursWithCards(toursOfRound(outbreak, roundNumber - 1), cards) : [];
    const roundPending = ofRound.some((id) => !progressRef.current.done.includes(id));
    setQueue(phase !== 'prep' ? [] : roundPending ? ofRound : toursWithCards(toursOfKit(cards, kitRef.current?.powers ?? []), cards));
    setStepIndex(0);
    setCheer(false);
    // Solo cuenta el cambio de ronda: la fase se lee en ese momento.
  }, [onBoard, outbreak, roundNumber]);

  const onOffer = onBoard ? (!over && phase === 'prep' ? queue : []) : menuTour ? [menuTour] : [];
  const tour: TourId | null = help ? (onOffer.find((id) => !progress.done.includes(id)) ?? null) : null;
  const steps = tour ? TOURS[tour] : [];
  const step = steps[Math.min(stepIndex, steps.length - 1)] ?? null;
  const visible = tour !== null && step !== null && !covered;
  if (visible) shown.current = tour;

  const finish = useCallback((id: TourId) => {
    setProgress((current) => markTourDone(current, id));
    setStepIndex(0);
    setCheer(false);
    if (shown.current === id) shown.current = null;
  }, []);

  // Empieza el ataque con un tour a medias ("¡Que vengan!", que ademas es el ultimo paso de lo basico): queda visto.
  useEffect(() => {
    if (phase !== 'attack' || !shown.current) return;
    finish(shown.current);
  }, [phase, finish]);

  const next = useCallback(() => {
    if (!tour) return;
    if (stepIndex + 1 < TOURS[tour].length) {
      setStepIndex(stepIndex + 1);
      setCheer(false);
    } else {
      finish(tour);
    }
  }, [tour, stepIndex, finish]);

  const skip = useCallback(() => {
    if (tour) finish(tour);
  }, [tour, finish]);

  // El jugador hizo lo que ensena el paso: se celebra y se pasa al siguiente.
  const latest = useRef({ step, cheer, next });
  latest.current = { step, cheer, next };
  const cue = useCallback((done: TourCue) => {
    const { step: current, cheer: cheering } = latest.current;
    if (!current || cheering || current.doneWhen !== done) return;
    setCheer(true);
    window.setTimeout(() => latest.current.next(), CHEER_MS);
  }, []);

  const openMenuTour = useCallback((id: TourId | null) => {
    setMenuTour(id);
    setStepIndex(0);
    setCheer(false);
    shown.current = null;
  }, []);
  const menu: MenuTour = useMemo(() => ({ open: openMenuTour, cue, finish: skip, on: tour !== null }), [openMenuTour, cue, skip, tour]);

  // Con tour, la preparacion no descuenta. Una escena que arranca (cambio de calidad o de idioma) lo vuelve a saber.
  const hold = onBoard && tour !== null;
  const holdRef = useRef(hold);
  holdRef.current = hold;
  useEffect(() => {
    EventBus.emit(GameEvents.tourHold, hold);
  }, [hold]);

  useEffect(() => {
    const onReady = () => {
      EventBus.emit(GameEvents.tourHold, holdRef.current);
      // Las monedas del suelo no sobreviven a la escena.
      setCoins([]);
    };
    const onAction = (action: PlayerAction) => {
      const done = cueOf(action);
      if (done) cue(done);
    };
    const onInfo = () => cue('info');
    const onDropped = (coin: DroppedCoin) => setCoins((list) => [...list.filter((c) => c.id !== coin.id), coin].sort((a, b) => a.id - b.id));
    const onGone = (gone: CoinGone) => setCoins((list) => list.filter((c) => c.id !== gone.id));
    EventBus.on(GameEvents.sceneReady, onReady);
    EventBus.on(GameEvents.tourBoard, setBoard);
    EventBus.on(GameEvents.tourArt, setArt);
    EventBus.on(GameEvents.playerAction, onAction);
    EventBus.on(GameEvents.entityInfo, onInfo);
    EventBus.on(GameEvents.coinDropped, onDropped);
    EventBus.on(GameEvents.coinGone, onGone);
    return () => {
      EventBus.off(GameEvents.sceneReady, onReady);
      EventBus.off(GameEvents.tourBoard, setBoard);
      EventBus.off(GameEvents.tourArt, setArt);
      EventBus.off(GameEvents.playerAction, onAction);
      EventBus.off(GameEvents.entityInfo, onInfo);
      EventBus.off(GameEvents.coinDropped, onDropped);
      EventBus.off(GameEvents.coinGone, onGone);
    };
  }, [cue]);

  // Pista de la moneda: la primera que cae lleva la pista, si toca. Al recogerla se aprende; si se pierde, sale otra vez
  // con la siguiente (hasta `HINT_MAX_SHOWS`).
  const hintAllowed = help && onBoard && !over && !covered && tour === null;
  useEffect(() => {
    if (hintCoin !== null) {
      if (!coins.some((c) => c.id === hintCoin)) setHintCoin(null);
      return;
    }
    if (!hintAllowed || coins.length === 0 || !hintPending(progress, 'droppedCoin')) return;
    setHintCoin(coins[0].id);
    setProgress((current) => hintShown(current, 'droppedCoin'));
  }, [coins, hintCoin, hintAllowed, progress]);

  useEffect(() => {
    if (hintCoin === null) return;
    const onGone = (gone: CoinGone) => {
      if (gone.id === hintCoin && gone.collected) setProgress((current) => hintDone(current, 'droppedCoin'));
    };
    EventBus.on(GameEvents.coinGone, onGone);
    return () => {
      EventBus.off(GameEvents.coinGone, onGone);
    };
  }, [hintCoin]);

  const coinShown = hintAllowed && hintCoin !== null ? (coins.find((c) => c.id === hintCoin) ?? null) : null;

  return {
    tour: visible ? tour : null,
    step: visible ? step : null,
    stepIndex,
    stepCount: steps.length,
    cheer,
    board,
    art,
    next,
    skip,
    menu,
    hintCoin: coinShown,
  };
}
