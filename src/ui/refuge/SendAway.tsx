/**
 * Enviar a alguien a otro refugio (T-076, `SendConfirm`): la confirmacion que sale en el Refugio al tocar a quien se va,
 * en el modo enviar. Dice que no se deshace, si su oficio se queda sin nadie y si entra el que esperaba de camino, y el
 * jugador elige el regalo de despedida (MR-02): las semillas o los engranajes, cada uno con lo que de verdad llega al saldo.
 * "Mejor no" tiene el foco. Nunca dice "vender" ni "despedir" (MR-01): se va a echar una mano a otro sitio.
 *
 * Las reglas son de `core/refuge.ts` (`sendAway`, `farewellGain`); lo hace `RefugePanel` con la accion del progreso.
 */
import { useEffect, useId, useRef } from 'react';
import { REFUGE } from '../../game/config/balance';
import { FAREWELL_GIFTS, farewellGain, peopleAt, workers, type FarewellGift, type Refuge, type RefugeWallet, type Spot } from '../../game/core/refuge';
import { formatAmount } from '../../i18n';
import { GearIcon } from '../GearIcon';
import { SeedIcon } from '../SeedIcon';
import { useLanguage, useText } from '../useText';
import { Survivor } from './Survivor';

interface SendConfirmProps {
  /** De donde sale quien se va: un oficio, el descanso o el camino. */
  spot: Spot;
  refuge: Refuge;
  wallet: Pick<RefugeWallet, 'seeds' | 'gears'>;
  onSend: (gift: FarewellGift) => void;
  onCancel: () => void;
}

export function SendConfirm({ spot, refuge, wallet, onSend, onCancel }: SendConfirmProps) {
  const t = useText();
  const language = useLanguage();
  const titleId = useId();
  const textId = useId();
  const keep = useRef<HTMLButtonElement>(null);
  // El ultimo de un oficio: el oficio sigue abierto, pero sin nadie (MR-04).
  const emptied = spot !== 'rest' && spot !== 'waiting' && workers(refuge.jobs, spot) === 1 ? t.refuge.send.emptied[spot] : null;
  const entering = spot !== 'waiting' && peopleAt(refuge, 'waiting') > 0;

  useEffect(() => {
    keep.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="refuge-send-veil">
      <div className="refuge-send-card" role="alertdialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={textId}>
        <span className="refuge-send-walker" aria-hidden="true">
          <Survivor look={refuge.survivors + refuge.waiting} place="waiting" />
        </span>
        <div className="refuge-send-body">
          <h3 id={titleId} className="refuge-send-title">
            {t.refuge.send.title}
          </h3>
          <p id={textId} className="refuge-send-text">
            {t.refuge.send.text}
          </p>
          {(emptied || entering) && (
            <p className="refuge-send-note">
              {emptied} {entering && t.refuge.send.entering}
            </p>
          )}
        </div>
        <div className="refuge-send-actions">
          {FAREWELL_GIFTS.map((gift) => {
            const gain = farewellGain(wallet, gift);
            const amount = formatAmount(REFUGE.farewell[gift], language);
            const label = gift === 'seeds' ? t.seeds.amount(amount, REFUGE.farewell[gift]) : t.gears.amount(amount, REFUGE.farewell[gift]);
            return (
              <button
                key={gift}
                type="button"
                className={`btn btn-primary refuge-send-gift is-${gift}${gain > 0 ? '' : ' is-off'}`}
                aria-disabled={gain <= 0}
                aria-label={label}
                data-silent
                onClick={() => gain > 0 && onSend(gift)}
              >
                {gift === 'seeds' ? <SeedIcon /> : <GearIcon />}
                <span aria-hidden="true">{amount}</span>
              </button>
            );
          })}
          <button ref={keep} type="button" className="btn refuge-send-no" onClick={onCancel}>
            {t.refuge.send.no}
          </button>
        </div>
      </div>
    </div>
  );
}
