/**
 * Lo que se dice en el tablero sin parar el juego (`BoardRemarks`): los comentarios de la historia (T-043, `useRemark`) y
 * el regalo de los recaderos del Refugio (T-077, `useRunnerGift`). El regalo espera a que se vaya el comentario de su
 * preparacion (RC-04): nunca salen los dos a la vez.
 */
import type { RoundInfo } from '../../game/EventBus';
import { useText } from '../useText';
import { RemarkBubble } from './RemarkBubble';
import { remarkText } from './remarks';
import { RunnerBubble } from './RunnerBubble';
import { useRemark } from './useRemark';
import { useRunnerGift } from './useRunnerGift';

interface BoardRemarksProps {
  /** Jugador activo (T-034). */
  player: string;
  /** Su nombre (T-033) o null, por si la frase lo usa. */
  name: string | null;
  onBoard: boolean;
  round: RoundInfo | null;
  over: boolean;
  /** Algo encima (una viñeta, un tour, un aviso, la pausa, el aviso de girar): esperan debajo. */
  covered: boolean;
}

export function BoardRemarks({ player, name, onBoard, round, over, covered }: BoardRemarksProps) {
  const t = useText();
  const remark = useRemark({ player, onBoard, round, over, covered });
  const runner = useRunnerGift({ onBoard, round, over, covered: covered || remark.remark !== null });
  if (!onBoard) return null;
  return (
    <>
      {remark.remark && remark.outbreak && (
        <RemarkBubble
          key={`${remark.outbreak}:${remark.remark.id}`}
          speaker={remark.remark.speaker}
          expression={remark.remark.expression}
          line={remarkText(t, remark.outbreak, remark.remark, name)}
          hidden={remark.hidden}
          leaving={remark.leaving}
          onShown={remark.shown}
          onDismiss={remark.dismiss}
          onGone={remark.gone}
        />
      )}
      {runner.gift && (
        <RunnerBubble
          key={`${runner.gift.round}:${runner.gift.speaker}`}
          gift={runner.gift}
          name={name}
          hidden={runner.hidden}
          leaving={runner.leaving}
          onShown={runner.shown}
          onDismiss={runner.dismiss}
          onGone={runner.gone}
        />
      )}
    </>
  );
}
