/**
 * Lo que se dice en el tablero sin parar el juego (`BoardRemarks`): los comentarios de la historia (T-043, `useRemark`), el
 * regalo de los recaderos del Refugio (T-077, `useRunnerGift`) y la ayuda de Boxer contra Brain (`useBoxerHelp`). Cada regalo
 * espera a que se vaya lo de antes (RC-04): nunca salen dos a la vez.
 */
import { BRAIN } from '../../game/config/balance';
import { GameEvents, type RoundInfo } from '../../game/EventBus';
import { useText } from '../useText';
import { RemarkBubble } from './RemarkBubble';
import { GiftBubble } from './GiftBubble';
import { remarkText, runnerLine } from './remarks';
import { useBoxerHelp, useRunnerGift } from './useBoardGift';
import { useRemark } from './useRemark';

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
  const boxer = useBoxerHelp({ onBoard, round, over, covered: covered || remark.remark !== null || runner.gift !== null });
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
        <GiftBubble
          key={`${runner.gift.round}:${runner.gift.speaker}`}
          speaker={runner.gift.speaker}
          line={runnerLine(t, runner.gift, name)}
          amount={runner.gift.amount}
          claimEvent={GameEvents.runnerGiftClaimed}
          hidden={runner.hidden}
          leaving={runner.leaving}
          onShown={runner.shown}
          onDismiss={runner.dismiss}
          onGone={runner.gone}
        />
      )}
      {boxer.gift && (
        <GiftBubble
          key="boxer"
          speaker="boxer"
          line={t.story.boxerHelp}
          amount={BRAIN.boxerHelp.coins}
          claimEvent={GameEvents.boxerHelpClaimed}
          hidden={boxer.hidden}
          leaving={boxer.leaving}
          onShown={boxer.shown}
          onDismiss={boxer.dismiss}
          onGone={boxer.gone}
        />
      )}
    </>
  );
}
