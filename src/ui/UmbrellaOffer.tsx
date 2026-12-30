/**
 * El paraguas en el Taller de Ada (T-119, PG-09, `UmbrellaOffer`): su foto y su chapa de laton, con su nivel del 1 al 5 en ruedecitas, la vida que
 * tiene, la que tendra y "Mejorar" con su precio en engranajes. Sale entre la ballesta y los ingenios, solo si el jugador ya tiene su carta.
 *
 * Las reglas son de `core/umbrellaLevels.ts`; la vida que ensena ya cuenta con lo investigado (T-128), como en la partida.
 */
import { useState, type CSSProperties } from 'react';
import { workshopCue } from '../game/audio/cues';
import { sfx } from '../game/audio/sfx';
import { UMBRELLA } from '../game/config/balance';
import { mountMaxHp, umbrellaLevel } from '../game/core/mounts';
import { nextUmbrellaLevel, umbrellaBlocker } from '../game/core/umbrellaLevels';
import type { Progress } from '../game/progress';
import { formatNumber } from '../i18n';
import { StepCogs } from './AdaWorkshop';
import { BuyButton, CheerText, type Cheer } from './PattyLab';
import { useResearchArt } from './useResearchArt';
import { useText } from './useText';

export function UmbrellaOffer({ progress, onUpgrade }: { progress: Progress; onUpgrade: () => boolean }) {
  const t = useText();
  const [cheer, setCheer] = useState<Cheer<'umbrella'> | null>(null);
  const photo = useResearchArt(progress.upgrades)?.umbrella;
  const level = umbrellaLevel(progress.upgrades);
  const next = nextUmbrellaLevel(progress);
  const max = UMBRELLA.maxLevel;
  const name = t.hud.cardNames.umbrella;
  const words = t.workshop.umbrella;
  const hp = (at: number) => formatNumber(mountMaxHp({ upgrades: { umbrella: at - 1 }, research: progress.research }));

  const act = () => {
    if (!next || umbrellaBlocker(progress) !== null || !onUpgrade()) return;
    sfx.play(workshopCue(next.level, max).id);
    setCheer({ id: 'umbrella', text: t.workshop.upgraded(next.level), key: Date.now() });
  };

  return (
    <div className={`wshop-offer wshop-umbrella${level > 1 ? ' is-owned' : ''}${next ? '' : ' is-maxed'}`} style={{ '--i': 2 } as CSSProperties}>
      <span className="wshop-umbrella-art" aria-hidden="true">
        {photo && <img key={level} src={photo} alt="" width={200} height={200} draggable={false} />}
      </span>
      <div className="wshop-plate">
        <div className="wshop-head">
          <h4 className="plab-name">{name}</h4>
          <StepCogs step={level} max={max} label={t.workshop.level(level, max)} />
        </div>
        <p className="plab-about">{words.about}</p>
        <p className="plab-stats">{words.stats(hp(level))}</p>
        {next && (
          <p className="plab-next">
            <strong>{t.workshop.level(next.level, max)}:</strong> {words.next(hp(level), hp(next.level))}
          </p>
        )}
        <BuyButton name={name} action={t.workshop.upgrade} price={next?.cost ?? null} blocker={umbrellaBlocker(progress)} maxedText={t.workshop.maxed} onClick={act} currency="gears" />
      </div>
      <CheerText cheer={cheer} />
    </div>
  );
}
