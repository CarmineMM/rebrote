/**
 * Lo que se dice en el tablero sin parar el juego (`BoardRemarks`): los comentarios de la historia, los regalos de monedas y los
 * animos al usar un invento.
 *
 * Los comentarios son de T-043 (`useRemark`); los regalos, el de los recaderos del Refugio (T-077, `useRunnerGift`) y la ayuda de Boxer
 * contra Brain o al empezar el brote 12 (`useBoxerHelp`); los animos, de T-127 (`usePraise`). Cada uno espera a que se vaya lo de antes (RC-04): nunca salen dos
 * a la vez.
 *
 * OJO: un animo que ya se ve tapa a lo demas, y lo demas, si ya se ve, no deja salir al animo. Es a proposito que no sea al reves en
 * los dos: si cada uno esperase siempre al otro, dos que salen a la vez se taparian para siempre.
 */
import { boxerHelpCoins } from '../../game/core/boxerHelp';
import { GameEvents, type RoundInfo } from '../../game/EventBus';
import { useText } from '../useText';
import { RemarkBubble } from './RemarkBubble';
import { GiftBubble } from './GiftBubble';
import { PRAISE_BY, PRAISE_PACE, praiseText } from './praise';
import { remarkText, runnerLine } from './remarks';
import { useBoxerHelp, useRunnerGift } from './useBoardGift';
import { usePraise } from './usePraise';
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
  const praise = usePraise({ onBoard, over });
  const busy = covered || praise.speaking;
  const remark = useRemark({ player, onBoard, round, over, covered: busy });
  const runner = useRunnerGift({ onBoard, round, over, covered: busy || remark.remark !== null });
  const boxer = useBoxerHelp({ onBoard, round, over, covered: busy || remark.remark !== null || runner.gift !== null });
  const praiseWaits = !praise.speaking && (remark.speaking || runner.speaking || boxer.speaking);
  if (!onBoard) return null;
  return (
    <>
      {praise.praise && (
        <RemarkBubble
          key={`praise:${praise.key}`}
          speaker={PRAISE_BY[praise.praise.power][0]}
          partner={PRAISE_BY[praise.praise.power][1]}
          expression="happy"
          line={praiseText(t, praise.praise)}
          side="left"
          pace={PRAISE_PACE}
          hopping
          hidden={(covered || praiseWaits) && !praise.leaving}
          leaving={praise.leaving}
          onShown={praise.shown}
          onDismiss={praise.dismiss}
          onGone={praise.gone}
        />
      )}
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
          amount={round ? boxerHelpCoins(round.outbreak) : 0}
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
