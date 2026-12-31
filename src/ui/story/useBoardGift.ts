/**
 * Pone en el tablero los regalos de monedas que esperan en la partida (`useBoardGift`): el de los recaderos del Refugio y la ayuda de Boxer. El
 * primero, en la preparacion (T-077, `useRunnerGift`); la segunda, contra Brain en pleno ataque o al empezar el brote 12 (`useBoxerHelp`). Cada uno sale
 * cuando no hay nada encima, tampoco un comentario de la historia (RC-04), y al verse pide a la escena que cobre sus monedas.
 */
import { useCallback, useEffect, useState } from 'react';
import type { RunnerGift } from '../../game/core/runners';
import type { RoundInfo } from '../../game/EventBus';
import { attackFate, remarkFate, type RemarkFate } from './remarks';

interface UseGiftOptions {
  onBoard: boolean;
  round: RoundInfo | null;
  /** Partida acabada. */
  over: boolean;
  /** Algo encima, como para los comentarios (`useRemark`), o un comentario de la historia en curso: espera debajo. */
  covered: boolean;
}

/** El regalo en pantalla. */
interface Current<T> {
  readonly gift: T;
  readonly key: string;
  /** Se esta yendo: cerrado con un toque, acabado o cortado. */
  readonly leaving: boolean;
  /** Ya se llego a ver: sus monedas ya van al marcador. */
  readonly shown: boolean;
}

/**
 * El regalo que toca: el que espera en la partida (`waiting`, con su clave `key`), cuando su momento lo deja (`fate`). Se va
 * solo, con un toque o cuando lo corta `fate`, y sigue en pantalla aunque la escena ya lo haya cobrado. El que se corta antes
 * de verse espera a la proxima vez que su momento lo deje.
 */
function useBoardGift<T>(onBoard: boolean, waiting: T | null, key: string | null, fate: RemarkFate) {
  const [current, setCurrent] = useState<Current<T> | null>(null);

  // Uno nuevo esperando, en su momento: se prepara. El que ya esta en pantalla no se cambia.
  useEffect(() => {
    if (!onBoard) {
      setCurrent(null);
      return;
    }
    if (waiting === null || key === null || fate === 'cut') return;
    setCurrent((now) => (now && (now.shown || now.key === key) ? now : { gift: waiting, key, leaving: false, shown: false }));
    // Solo cuenta el regalo y si su momento lo corta.
  }, [onBoard, key, fate === 'cut']);

  // Se corta (el ataque, en la preparacion, o se acaba la partida): el que se ve se va; el que aun no salio, espera.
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
    /** Ya salio: se esta viendo. */
    speaking: current?.shown ?? false,
    shown,
    dismiss,
    gone,
  };
}

/** Cada regalo de los recaderos, por su ronda: dos de un brote nunca son de la misma. */
const runnerKey = (gift: RunnerGift | null) => (gift ? `${gift.round}:${gift.speaker}` : null);

/**
 * El regalo de los recaderos que toca (T-077): el de la partida, en su preparacion o, si el ataque lo corto antes de verse,
 * en la siguiente (`remarkFate`).
 */
export function useRunnerGift({ onBoard, round, over, covered }: UseGiftOptions) {
  const waiting = onBoard ? (round?.runnerGift ?? null) : null;
  return useBoardGift(onBoard, waiting, runnerKey(waiting), remarkFate({ phase: round?.phase ?? null, over, covered }));
}

/**
 * La ayuda de Boxer: sale en cuanto espera, tambien en pleno ataque (`attackFate`). Contra Brain, al pararse a morder; en el brote 12, en la
 * preparacion de la ronda 1 o, si el ataque empieza antes de verla, nada mas se pueda.
 */
export function useBoxerHelp({ onBoard, round, over, covered }: UseGiftOptions) {
  const waiting = onBoard && round?.boxerHelp ? 'boxer' : null;
  return useBoardGift(onBoard, waiting, waiting, attackFate({ over, covered }));
}
