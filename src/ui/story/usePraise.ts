/**
 * Pone en pantalla los animos al usar un invento o un ingenio (T-127, `usePraise`): escucha lo que hace el jugador, pregunta a
 * `praiseFor` si toca y los saca de uno en uno. Cuenta como visto en cuanto se ve, en el perfil del jugador (regla 13): el que no
 * llego a verse, porque se acabo la partida, sale la proxima vez que lo use.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { EventBus, GameEvents, type PlayerAction } from '../../game/EventBus';
import { playerProgress } from '../../game/progress';
import { useText } from '../useText';
import { praiseFor, praiseKey, type Praise } from './praise';

/** Un animo en cola. */
interface Queued {
  readonly praise: Praise;
  /** Cambia con cada uno: el mismo invento puede celebrarse otra vez. */
  readonly key: number;
  /** Ya se llego a ver. */
  readonly shown: boolean;
  /** Se esta yendo: cerrado con un toque, acabado o cortado por el final de la partida. */
  readonly leaving: boolean;
}

/** El animo en curso. Mientras uno espera o se ve, otro uso del mismo invento no pone otro. */
export function usePraise({ onBoard, over }: { onBoard: boolean; over: boolean }) {
  const t = useText();
  const [queue, setQueue] = useState<readonly Queued[]>([]);
  const nextKey = useRef(1);
  /** La ultima frase de "despues", para no repetirla. */
  const last = useRef<number | null>(null);

  useEffect(() => {
    if (!onBoard || over) return;
    const onAction = (action: PlayerAction) => {
      if (action.type !== 'power') return;
      const praise = praiseFor(t, action.power, playerProgress.read().story, last.current);
      if (!praise) return;
      if (praise.again !== null) last.current = praise.again;
      const key = nextKey.current++;
      setQueue((list) => (list.some((queued) => queued.praise.power === praise.power) ? list : [...list, { praise, key, shown: false, leaving: false }]));
    };
    EventBus.on(GameEvents.playerAction, onAction);
    return () => {
      EventBus.off(GameEvents.playerAction, onAction);
    };
  }, [onBoard, over, t]);

  // Se acaba la partida: el que se ve se va y los que esperan ya no salen. Fuera del tablero, ninguno.
  useEffect(() => {
    if (!onBoard) setQueue([]);
    else if (over) setQueue((list) => list.filter((queued) => queued.shown).map((queued) => ({ ...queued, leaving: true })));
  }, [onBoard, over]);

  const current = queue[0] ?? null;
  const change = useCallback((part: Partial<Queued>) => setQueue(([head, ...rest]) => (head ? [{ ...head, ...part }, ...rest] : rest)), []);

  /** Ya se ve: queda visto. */
  const power = current?.praise.power ?? null;
  const shown = useCallback(() => {
    if (power) playerProgress.recordStory(praiseKey(power));
    change({ shown: true });
  }, [power, change]);

  /** Un toque o se acabo su tiempo. */
  const dismiss = useCallback(() => change({ leaving: true }), [change]);

  /** Ya se fue: sale el siguiente. */
  const gone = useCallback(() => setQueue((list) => list.slice(1)), []);

  return {
    praise: current?.praise ?? null,
    key: current?.key ?? 0,
    /** Se esta viendo. */
    speaking: current?.shown ?? false,
    leaving: current?.leaving ?? false,
    shown,
    dismiss,
    gone,
  };
}
