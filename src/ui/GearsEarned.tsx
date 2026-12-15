/**
 * Engranajes de la partida (T-073, `GearsEarned`): lo cobrado en la victoria, en una linea con su icono, debajo de las
 * semillas, y el saldo nuevo. `GearBalance` es el saldo de engranajes del Invernadero, junto al de semillas.
 *
 * Solo sale con algo cobrado: una victoria con el Taller cerrado, o una derrota, no ensena la linea.
 */
import { useEffect } from 'react';
import { gearsCue } from '../game/audio/cues';
import { sfx } from '../game/audio/sfx';
import { formatAmount } from '../i18n';
import { GearIcon } from './GearIcon';
import { useLanguage, useText } from './useText';

/** Lo cobrado (`earned`, ya mas de 0) y el saldo nuevo (`balance`). Al salir suenan los engranajes (`gearsCue`). */
export function GearsEarned({ earned, balance }: { earned: number; balance: number }) {
  const t = useText();
  const language = useLanguage();
  useEffect(() => {
    const cue = gearsCue(earned);
    if (cue) sfx.play(cue.id);
  }, [earned]);
  return (
    <p className="gears-earned" aria-label={`${t.gears.name}: ${t.gears.earned(t.gears.amount(formatAmount(earned, language), earned))}`}>
      <GearIcon />
      <strong aria-hidden="true">{t.gears.earned(formatAmount(earned, language))}</strong>
      <span aria-hidden="true">{t.gears.unit(earned)}</span>
      <small className="gears-earned-balance">{t.gears.balance(formatAmount(balance, language))}</small>
    </p>
  );
}

/** Saldo de engranajes del jugador (T-073), en el Invernadero: una pastilla con el icono, la cantidad y que es. */
export function GearBalance({ balance }: { balance: number }) {
  const t = useText();
  const language = useLanguage();
  const value = formatAmount(balance, language);
  return (
    <p className="gear-balance" aria-label={`${t.gears.owned}: ${t.gears.amount(value, balance)}`}>
      <GearIcon />
      <strong aria-hidden="true">{value}</strong>
      <span aria-hidden="true">{t.gears.owned}</span>
    </p>
  );
}
