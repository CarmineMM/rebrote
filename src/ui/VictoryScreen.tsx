/**
 * Victoria de un brote (T-008; por brote desde T-018): se superaron sus rondas y se atrapo a su jefe en la ultima. Misma tarjeta que la
 * pausa y la derrota, con una copa que salta y destellos. Lleva al Invernadero (T-019), donde la ruta ya ensena el jefe
 * superado y lo que viene; "Jugar otra vez" empieza el mismo brote desde la ronda 1. Ensena las semillas que se lleva
 * (T-020): de las rondas, del jefe y de las vidas que le quedan, y su saldo nuevo. La primera vez que cae Creeper avisa
 * de que la tienda esta abierta (T-022). Con el Taller de Ada abierto, debajo, los engranajes cobrados (T-073); la
 * primera vez que cae Melissa, ademas, avisa de que el Taller esta abierto. Lo que el semillero del Refugio echo al cesto
 * va aparte, debajo (T-075), y despues lo que se encontro fuera: la gente que llega y los exploradores (T-076).
 */
import { useEffect, useId, useRef } from 'react';
import type { OutbreakId } from '../game/core/outbreaks';
import { opensWorkshop } from '../game/core/gears';
import { opensShop } from '../game/core/shop';
import type { SeedSummary } from '../game/EventBus';
import { GearIcon } from './GearIcon';
import { GearsEarned } from './GearsEarned';
import { GreenhouseIcon } from './GreenhouseIcon';
import { outbreakBoss, outbreakTitle } from './outbreakName';
import { SeedsEarned } from './SeedsEarned';
import { FindsEarned } from './refuge/FindsEarned';
import { SeedbedEarned } from './refuge/SeedbedEarned';
import { ShopIcon } from './ShopIcon';
import { NO_AUTO_FULLSCREEN } from './useFullscreen';
import { useText } from './useText';

interface VictoryScreenProps {
  /** Brote superado (T-018). */
  outbreak: OutbreakId;
  /** Rondas superadas: todas las del brote. */
  rounds: number;
  /** Semillas cobradas (T-020) y saldo nuevo; null mientras la escena no lo dice. */
  seeds: SeedSummary | null;
  onRestart: () => void;
  /** Va al Invernadero (T-019): el sitio entre un brote y el siguiente. */
  onGreenhouse: () => void;
}

export function VictoryScreen({ outbreak, rounds, seeds, onRestart, onGreenhouse }: VictoryScreenProps) {
  const titleId = useId();
  const button = useRef<HTMLButtonElement>(null);
  const t = useText();
  const boss = outbreakBoss(outbreak);
  const shopOpened = seeds !== null && opensShop(outbreak, seeds.payout.replay);
  const workshopOpened = seeds !== null && opensWorkshop(outbreak, seeds.payout.replay);

  useEffect(() => {
    button.current?.focus();
  }, []);

  return (
    <div className="pause-overlay is-victory" role="dialog" aria-modal="true" aria-labelledby={titleId} {...{ [NO_AUTO_FULLSCREEN]: '' }}>
      <div className="pause-card">
        <div className="victory-art" aria-hidden="true">
          <svg className="trophy" viewBox="0 0 64 64">
            <defs>
              <linearGradient id="trophy-gold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#fff6c0" />
                <stop offset="0.45" stopColor="#ffd23f" />
                <stop offset="1" stopColor="#d1920f" />
              </linearGradient>
            </defs>
            <path className="trophy-handle" d="M19 15 C7 15 8 31 21 31" />
            <path className="trophy-handle" d="M45 15 C57 15 56 31 43 31" />
            <path className="trophy-cup" d="M17 9 H47 V23 C47 34 40 40 32 40 C24 40 17 34 17 23 Z" />
            <rect className="trophy-cup" x="28.5" y="39" width="7" height="9" rx="1.5" />
            <rect className="trophy-cup" x="19" y="47" width="26" height="8" rx="3" />
            <path className="trophy-sprout" d="M32 33 C32 29 32 27 32 24 M32 27 C27 27 25 23 25 20 C29 20 32 22 32 27 M32 25 C37 25 39 21 39 18 C35 18 32 20 32 25" />
            <ellipse className="trophy-shine" cx="24" cy="17" rx="3" ry="6" transform="rotate(-12 24 17)" />
          </svg>
          <span className="victory-star is-a" />
          <span className="victory-star is-b" />
          <span className="victory-star is-c" />
        </div>
        <p className="pause-kicker">{outbreakTitle(t, outbreak)}</p>
        <h2 id={titleId} className="pause-title">
          {t.victory.title[boss]}
        </h2>
        <p className="victory-text">{t.victory.text(rounds)}</p>
        {seeds && <SeedsEarned seeds={seeds} />}
        {seeds && seeds.payout.gears > 0 && <GearsEarned earned={seeds.payout.gears} balance={seeds.gears} />}
        {seeds && <SeedbedEarned payout={seeds.payout} />}
        {seeds && <FindsEarned payout={seeds.payout} />}
        {shopOpened && (
          <p className="victory-shop" role="status">
            <ShopIcon />
            <span>
              <strong>{t.victory.shopOpened}</strong> <span className="victory-shop-text">{t.victory.shopOpenedText}</span>
            </span>
          </p>
        )}
        {workshopOpened && (
          <p className="victory-shop is-workshop" role="status">
            <GearIcon />
            <span>
              <strong>{t.victory.workshopOpened}</strong> <span className="victory-shop-text">{t.victory.workshopOpenedText}</span>
            </span>
          </p>
        )}
        <div className="pause-actions">
          <button ref={button} type="button" className="btn btn-primary" onClick={onGreenhouse}>
            <GreenhouseIcon /> {t.victory.greenhouse}
          </button>
          <button type="button" className="btn" onClick={onRestart}>
            <span aria-hidden="true">↻</span> {t.victory.again}
          </button>
        </div>
        <p className="pause-hint">{t.victory.hint[boss]}</p>
      </div>
    </div>
  );
}
