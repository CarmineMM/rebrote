/**
 * Pone el regalo de los recaderos del Refugio en la preparacion (T-077, `useRunnerGift`). El que espera en la partida
 * (`RoundInfo.runnerGift`) sale cuando no hay nada encima, tampoco un comentario de la historia (RC-04), y al verse pide a la
 * escena que cobre sus monedas.
 */
import { useCallback, useEffect, useState } from 'react';
import type { RunnerGift } from '../../game/core/runners';
import type { RoundInfo } from '../../game/EventBus';
import { remarkFate } from './remarks';

interface UseRunnerGiftOptions {
  onBoard: boolean;
  round: RoundInfo | null;
  /** Partida acabada. */
  over: boolean;
  /** Algo encima, como para los comentarios (`useRemark`), o un comentario de la historia en curso: espera debajo. */
  covered: boolean;
}

/** El regalo en pantalla. */
interface Current {
  readonly gift: RunnerGift;
  /** Se esta yendo: cerrado con un toque, acabado o cortado por el ataque. */
  readonly leaving: boolean;
  /** Ya se llego a ver: sus monedas ya van al marcador. */
  readonly shown: boolean;
}

/** Cada regalo, por su ronda: dos de un brote nunca son de la misma. */
const giftKey = (gift: RunnerGift | null | undefined) => (gift ? `${gift.round}:${gift.speaker}` : null);

/**
 * El regalo de los recaderos que toca (T-077): el de la partida, en su preparacion o, si el ataque lo corto antes de verse,
 * en la siguiente. Sale cuando no hay nada encima (`remarkFate`), se va solo, con un toque o al empezar el ataque, y sigue
 * en pantalla aunque la escena ya lo haya cobrado.
 */
export function useRunnerGift({ onBoard, round, over, covered }: UseRunnerGiftOptions) {
  const [current, setCurrent] = useState<Current | null>(null);
  const waiting = onBoard ? (round?.runnerGift ?? null) : null;
  const waitingKey = giftKey(waiting);
  const fate = remarkFate({ phase: round?.phase ?? null, over, covered });

  // Uno nuevo esperando, en la preparacion: se prepara. El que ya esta en pantalla no se cambia.
  useEffect(() => {
    if (!onBoard) {
      setCurrent(null);
      return;
    }
    if (!waiting || fate === 'cut') return;
    setCurrent((now) => (now && (now.shown || giftKey(now.gift) === waitingKey) ? now : { gift: waiting, leaving: false, shown: false }));
    // Solo cuenta el regalo y si se esta en la preparacion.
  }, [onBoard, waitingKey, fate === 'cut']);

  // Empieza el ataque o se acaba la partida: el que se ve se va; el que aun no salio, espera a la siguiente preparacion.
  useEffect(() => {
    if (fate !== 'cut') return;
    setCurrent((now) => (!now ? now : now.shown ? (now.leaving ? now : { ...now, leaving: true }) : null));
  }, [fate]);

  const shown = useCallback(() => setCurrent((now) => (now && !now.shown ? { ...now, shown: true } : now)), []);
  const dismiss = useCallback(() => setCurrent((now) => (now && !now.leaving ? { ...now, leaving: true } : now)), []);
  const gone = useCallback(() => setCurrent(null), []);

  return {
    gift: current?.gift ?? null,
    hidden: fate !== 'show' && !current?.leaving,
    leaving: current?.leaving ?? false,
    shown,
    dismiss,
    gone,
  };
}
