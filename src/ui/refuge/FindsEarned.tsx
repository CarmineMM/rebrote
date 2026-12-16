/**
 * Lo que se encontro fuera al ganar (T-076, `FindsEarned`), en la victoria, debajo de lo que guardo el semillero: un
 * recuadro de lona con una fila por cosa, con su dibujo. La gente: "¡Has encontrado a un superviviente!" (y si espera de camino), los que trae la
 * primera victoria de un brote desde el 7, que esta vez no habia nadie (y cuantos quedan) o que ya no queda nadie por
 * encontrar; y los oficios que abre su llegada. Los exploradores: lo que encontraron o que no encontraron nada, con sus
 * posibilidades. El azar se ve, salga o no; sin Refugio, dentro o sin nadie en los exploradores, no sale su linea.
 *
 * Al salir suena lo que salio (`findsCues`), un poco despues de los engranajes.
 */
import { useEffect, type ReactNode } from 'react';
import { findsCues } from '../../game/audio/cues';
import { sfx } from '../../game/audio/sfx';
import type { SeedPayout } from '../../game/core/seeds';
import { formatAmount, formatPercent } from '../../i18n';
import { useLanguage, useText } from '../useText';
import { BindleIcon, Survivor, TradeIcon } from './Survivor';

/** Cuando suena lo primero y cuanto despues lo siguiente, para no pisar a la victoria ni a los engranajes. */
const SOUND_MS = { first: 650, next: 750 } as const;

interface Line {
  readonly key: string;
  readonly icon: ReactNode;
  readonly text: string;
  readonly note?: string;
  /** Algo bueno (dorado) o lo que no salio (apagado). */
  readonly tone: 'good' | 'quiet';
}

export function FindsEarned({ payout }: { payout: SeedPayout }) {
  const t = useText();
  const language = useLanguage();
  const { survivors, scouts } = payout;

  useEffect(() => {
    const timers = findsCues(payout).map((cue, i) => window.setTimeout(() => sfx.play(cue.id), SOUND_MS.first + i * SOUND_MS.next));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [payout]);

  const lines: Line[] = [];
  if (survivors) {
    const newcomer = <Survivor look={2} />;
    if (survivors.found > 0) {
      const note = survivors.rescued === 0 ? (survivors.waiting > 0 ? t.refuge.foundWaiting : t.refuge.foundInside) : undefined;
      lines.push({ key: 'found', icon: newcomer, text: t.refuge.found, note, tone: 'good' });
    }
    if (survivors.rescued > 0) {
      const note = survivors.waiting > 0 ? t.refuge.rescuedWaiting(survivors.waiting) : undefined;
      lines.push({ key: 'rescued', icon: newcomer, text: t.refuge.rescued(survivors.rescued), note, tone: 'good' });
    }
    if (survivors.rolled && survivors.found === 0) {
      lines.push({ key: 'none', icon: <BindleIcon />, text: t.refuge.notFound, note: t.refuge.stillHidden(survivors.left), tone: 'quiet' });
    }
    if (!survivors.rolled && survivors.rescued === 0) lines.push({ key: 'left', icon: <BindleIcon />, text: t.refuge.noneLeft, tone: 'quiet' });
    for (const id of survivors.opened) lines.push({ key: `opened-${id}`, icon: <TradeIcon id={id} />, text: t.refuge.tradeOpened[id], tone: 'good' });
  }
  if (scouts) {
    const chance = t.refuge.scoutsChance(formatPercent(scouts.chance / 100, language));
    const text = scouts.found ? t.refuge.scoutsFound(formatAmount(scouts.seeds, language), scouts.seeds) : t.refuge.scoutsNothing;
    lines.push({ key: 'scouts', icon: <TradeIcon id="scouts" />, text, note: chance, tone: scouts.found ? 'good' : 'quiet' });
  }
  if (lines.length === 0) return null;

  return (
    <ul className="finds-earned" role="status">
      {lines.map((line, i) => (
        <li key={line.key} className={`finds-earned-line is-${line.tone}`} style={{ animationDelay: `${0.7 + i * 0.12}s` }}>
          <span className="finds-earned-icon" aria-hidden="true">
            {line.icon}
          </span>
          <span>
            <strong>{line.text}</strong>
            {line.note && <span className="finds-earned-note"> {line.note}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}
