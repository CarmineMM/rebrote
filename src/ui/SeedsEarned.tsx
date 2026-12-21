/**
 * Semillas de la partida (T-020, `SeedsEarned`): lo cobrado y de donde sale, en la victoria y en la derrota, con el
 * saldo nuevo. `SeedBalance` es el saldo de semillas del Invernadero.
 *
 * Lo que el jugador se lleva de la partida en semillas (T-020), en la victoria y en la derrota: lo cobrado en grande, de
 * donde sale (las rondas, el jefe, su premio especial si lo tiene (T-052), las vidas que quedan y lo que encontraron los
 * exploradores del Refugio (T-076); al perder, la parte de las rondas que se cobra
 * y el regalo de consuelo si toca, T-066, y la ayuda de Patty y Boxer, 0.30.3) y el saldo nuevo.
 *
 * `SeedBalance` es el saldo de semillas del Invernadero.
 */
import { heartBonusPercent } from '../game/core/seeds';
import type { SeedSummary } from '../game/EventBus';
import { formatAmount, formatPercent } from '../i18n';
import { SeedIcon } from './SeedIcon';
import { useLanguage, useText } from './useText';

interface Line {
  readonly label: string;
  readonly value: number;
  /** La de la ayuda de Patty y Boxer: en una pantalla baja se quita, que ya la dicen ellos. */
  readonly help?: boolean;
}

export function SeedsEarned({ seeds }: { seeds: SeedSummary }) {
  const t = useText();
  const language = useLanguage();
  const { payout, balance } = seeds;
  const amount = (value: number) => formatAmount(value, language);
  const percent = (value: number) => formatPercent(value / 100, language);

  /** La ayuda de Patty y Boxer (0.30.3), que va en lo cobrado. */
  const helpSeeds = payout.help?.seeds ?? 0;
  const lines: Line[] = [];
  if (payout.rounds > 0) lines.push({ label: t.seeds.rounds(payout.rounds), value: payout.roundSeeds });
  if (payout.won) {
    lines.push({ label: t.seeds.boss, value: payout.bossSeeds });
    if (payout.bonusSeeds > 0) lines.push({ label: t.seeds.bossBonus(percent(payout.bonusPercent)), value: payout.bonusSeeds });
    if (payout.heartSeeds > 0) lines.push({ label: t.seeds.hearts(payout.hearts, percent(heartBonusPercent(payout.hearts))), value: payout.heartSeeds });
    // Lo que encontraron los exploradores del Refugio (T-076): va en lo cobrado; su historia, en `FindsEarned`.
    if (payout.scouts && payout.scouts.seeds > 0) lines.push({ label: t.seeds.scouts(percent(payout.scouts.percent)), value: payout.scouts.seeds });
  } else if (payout.rounds > 0) {
    lines.push({ label: t.seeds.kept(percent(payout.keptPercent)), value: payout.total - payout.giftSeeds - helpSeeds });
  }
  if (payout.giftSeeds > 0) lines.push({ label: t.seeds.gift, value: payout.giftSeeds });
  if (helpSeeds > 0) lines.push({ label: t.seeds.friendsHelp, value: helpSeeds, help: true });
  const note = !payout.won && payout.rounds === 0 && payout.giftSeeds === 0 && helpSeeds === 0 ? t.seeds.none : payout.replayPercent !== null ? t.seeds.replayPercent(percent(payout.replayPercent)) : payout.replay ? t.seeds.replay : null;

  return (
    <section className={`seeds-earned${payout.won ? ' is-won' : ''}`} aria-label={t.seeds.name}>
      <p className="seeds-earned-total">
        <SeedIcon />
        <strong>{t.seeds.earned(amount(payout.total))}</strong>
        <span>{t.seeds.unit(payout.total)}</span>
      </p>
      {lines.length > 0 && (
        <dl className="seeds-earned-lines">
          {lines.map((line) => (
            <div key={line.label} className={`seeds-earned-line${line.help ? ' is-help' : ''}`}>
              <dt>{line.label}</dt>
              <dd>{amount(line.value)}</dd>
            </div>
          ))}
        </dl>
      )}
      {note && <p className="seeds-earned-note">{note}</p>}
      <p className="seeds-earned-balance">
        <SeedIcon className="is-small" />
        {t.seeds.balance(amount(balance))}
      </p>
    </section>
  );
}

/** Saldo de semillas del jugador (T-020), en el Invernadero: una pastilla con el icono, la cantidad y que es. */
export function SeedBalance({ balance }: { balance: number }) {
  const t = useText();
  const language = useLanguage();
  const value = formatAmount(balance, language);
  return (
    <p className="seed-balance" aria-label={`${t.seeds.owned}: ${t.seeds.amount(value, balance)}`}>
      <SeedIcon />
      <strong aria-hidden="true">{value}</strong>
      <span aria-hidden="true">{t.seeds.owned}</span>
    </p>
  );
}
