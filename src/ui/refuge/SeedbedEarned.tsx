/**
 * Lo que el semillero del Refugio echo a su cesto al acabar la partida (T-075, `SeedbedEarned`), en la victoria y en la
 * derrota. Es una linea con su icono debajo de las semillas cobradas, aparte de ellas ("El semillero guardo 63 semillas"),
 * y si el cesto se lleno, que hay que ir a recogerlo. Sin nada que decir (nadie en el semillero o ninguna ronda superada),
 * no sale.
 */
import type { SeedPayout } from '../../game/core/seeds';
import { formatAmount } from '../../i18n';
import { useLanguage, useText } from '../useText';
import { TradeIcon } from './Survivor';

export function SeedbedEarned({ payout }: { payout: SeedPayout }) {
  const t = useText();
  const language = useLanguage();
  if (payout.seedbed <= 0 && !payout.seedbedFull) return null;
  return (
    <p className={`seedbed-earned${payout.seedbedFull ? ' is-full' : ''}`} role="status">
      <TradeIcon id="seedbed" />
      <span>
        {payout.seedbed > 0 && <strong>{t.refuge.seedbedEarned(formatAmount(payout.seedbed, language), payout.seedbed)}</strong>}
        {payout.seedbedFull && <span className="seedbed-earned-full"> {t.refuge.seedbedFull}</span>}
      </span>
    </p>
  );
}
