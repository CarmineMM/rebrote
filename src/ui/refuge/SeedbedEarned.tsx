/**
 * Lo que el Refugio guardo al acabar la partida (T-075, `SeedbedEarned`), en la victoria y en la derrota: el semillero en
 * su cesto y, desde T-077, el banco del taller en su caja. Una linea con su icono por cada uno, debajo de lo cobrado y
 * aparte de ello ("El semillero guardo 63 semillas", "El banco del taller guardo 84 engranajes"), y si se lleno, que hay
 * que ir a recogerlo. Sin nada que decir (nadie en el oficio o pocas rondas superadas), su linea no sale.
 */
import type { SeedPayout } from '../../game/core/seeds';
import { formatAmount } from '../../i18n';
import { useLanguage, useText } from '../useText';
import { TradeIcon } from './Survivor';

export function SeedbedEarned({ payout }: { payout: SeedPayout }) {
  const t = useText();
  const language = useLanguage();
  const lines = [
    { id: 'seedbed' as const, stored: payout.seedbed, full: payout.seedbedFull, earned: t.refuge.seedbedEarned, fullText: t.refuge.seedbedFull },
    { id: 'bench' as const, stored: payout.bench, full: payout.benchFull, earned: t.refuge.benchEarned, fullText: t.refuge.benchFull },
  ].filter((line) => line.stored > 0 || line.full);
  return lines.map((line) => (
    <p key={line.id} className={`seedbed-earned is-${line.id}${line.full ? ' is-full' : ''}`} role="status">
      <TradeIcon id={line.id} />
      <span>
        {line.stored > 0 && <strong>{line.earned(formatAmount(line.stored, language), line.stored)}</strong>}
        {line.full && <span className="seedbed-earned-full"> {line.fullText}</span>}
      </span>
    </p>
  ));
}
