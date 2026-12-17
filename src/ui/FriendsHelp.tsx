/**
 * La ayuda de Patty y Boxer en la pantalla de derrota (0.30.3, `FriendsHelp`): Boxer dice que estan preocupados y Patty,
 * que le van a ayudar, con lo que regalan.
 *
 * Sale tras perder varias veces seguidas el mismo brote (`core/friendsHelp.ts`): semillas y, con el Taller de Ada abierto,
 * engranajes.
 *
 * Cada uno con su retrato redondo (`Cameo`) y su bocadillo de una frase, letra a letra y con su voz (`useSpeech`), uno tras
 * otro; al acabar Patty entra el regalo con el sonido del de los recaderos (`runnersCue`). Un toque lo dice todo de golpe.
 * El regalo ya esta cobrado (va en `SeedPayout.help`): aqui solo se cuenta.
 */
import { useEffect, useRef, type ReactNode } from 'react';
import { runnersCue } from '../game/audio/cues';
import { sfx } from '../game/audio/sfx';
import type { FriendsHelp as Help } from '../game/core/friendsHelp';
import type { CharacterId, Expression } from '../game/view/characters/design';
import { CAST } from '../game/view/characters/cast';
import { formatAmount } from '../i18n';
import { GearIcon } from './GearIcon';
import { SeedIcon } from './SeedIcon';
import { Cameo, SpokenText, toneStyle, useSpeech } from './story/Portrait';
import { useLanguage, useText } from './useText';

/** Lo que espera cada uno antes de hablar: deja entrar la pantalla de derrota y, despues, a Patty. */
const DELAY_MS = { boxer: 700, patty: 350 } as const;

interface FriendsHelpProps {
  help: Help;
  /** El nombre del jefe del brote, en el idioma del jugador. */
  boss: string;
}

export function FriendsHelp({ help, boss }: FriendsHelpProps) {
  const t = useText();
  const language = useLanguage();
  const lines = t.defeat.friendsHelp;
  const boxerLine = lines.boxer(boss);
  const pattyLine = lines.patty(help.gears > 0);
  const boxer = useSpeech({ speaker: 'boxer', text: boxerLine, delayMs: DELAY_MS.boxer, sound: 'voice' });
  const patty = useSpeech({ speaker: 'patty', text: boxer.done ? pattyLine : '', delayMs: DELAY_MS.patty, sound: 'voice' });
  const gifted = boxer.done && patty.done;
  const sounded = useRef(false);

  useEffect(() => {
    if (!gifted || sounded.current) return;
    sounded.current = true;
    sfx.play(runnersCue().id);
  }, [gifted]);

  const finish = () => {
    boxer.finish();
    patty.finish();
  };

  return (
    <section className="friends-help" aria-label={lines.label} onClick={finish}>
      <Line speaker="boxer" expression="hurried" text={boxerLine} speech={boxer} />
      {/* Patty guarda su sitio desde el principio, sin verse: asi la tarjeta no salta cuando entra. */}
      <Line speaker="patty" expression="happy" text={pattyLine} speech={patty} waiting={!boxer.done}>
        {/* Lo que regalan tambien guarda su sitio hasta que Patty acaba de hablar. */}
        <span className={`friends-help-gifts${gifted ? '' : ' is-waiting'}`} aria-hidden={!gifted || undefined}>
          <span className="friends-help-gift" aria-label={lines.seeds(formatAmount(help.seeds, language))}>
            <SeedIcon className="is-small" />
            <span aria-hidden="true">+{formatAmount(help.seeds, language)}</span>
          </span>
          {help.gears > 0 && (
            <span className="friends-help-gift is-gears" aria-label={lines.gears(formatAmount(help.gears, language))}>
              <GearIcon />
              <span aria-hidden="true">+{formatAmount(help.gears, language)}</span>
            </span>
          )}
        </span>
      </Line>
    </section>
  );
}

interface LineProps {
  speaker: CharacterId;
  expression: Expression;
  text: string;
  speech: ReturnType<typeof useSpeech>;
  /** Aun no le toca: ocupa su sitio sin verse. */
  waiting?: boolean;
  children?: ReactNode;
}

/** Uno de los dos: su retrato y su bocadillo con el pico hacia el. */
function Line({ speaker, expression, text, speech, waiting = false, children }: LineProps) {
  const t = useText();
  return (
    <div className={`friends-help-line is-${speaker}${waiting ? ' is-waiting' : ''}`} style={toneStyle(CAST[speaker])} aria-hidden={waiting || undefined}>
      <Cameo speaker={speaker} expression={expression} open={speech.open} blink={speech.blink} className="friends-help-cameo" />
      <p className="friends-help-bubble">
        <span className="friends-help-name">{t.story.names[speaker]}</span>
        <span className="friends-help-text">
          <SpokenText text={text} typed={speech.typed} />
        </span>
        {children}
      </p>
    </div>
  );
}
