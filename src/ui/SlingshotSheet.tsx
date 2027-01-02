/**
 * La hoja del Tirachinas en la mesa de Patty y Ada (T-113, `SlingshotSheet`): ocupa el sitio de la ficha tapada desde que se vence a Sasser.
 * Sin tenerlo ensena que hace, a que no alcanza y lo que cuesta, en semillas y engranajes; hecho, sus dos mejoras (TI-08): la horquilla de
 * Ada, con engranajes, y la liana de Patty, con semillas, cada una con su nivel, lo que da ahora y lo que dara.
 *
 * La primera vez que se entra (`unveil`), la mesa baja hasta ella y la tela que la tapaba se suelta y cae (`Drape`). Las reglas son de
 * `core/slingshotUpgrades.ts`; su foto, con lo mejorado, la compone la escena.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { shopCue } from '../game/audio/cues';
import { slingshotUpgradeCue, unveilCue } from '../game/audio/cuesSlingshot';
import { sfx } from '../game/audio/sfx';
import { RESEARCH, SLINGSHOT } from '../game/config/balance';
import { returnedCards, type barredIn } from '../game/core/outbreakKit';
import { outbreakNumber } from '../game/core/outbreaks';
import { researchBlocker, type ResearchId } from '../game/core/research';
import { slingshotStats } from '../game/core/slingshot';
import { SLINGSHOT_UPGRADE_IDS, nextSlingshotStep, ownsSlingshot, slingshotCurrency, slingshotUpgradeBlocker } from '../game/core/slingshotUpgrades';
import { upgradeLevel, upgradeStep, upgradeSteps, type SlingshotUpgradeId, type Upgrades } from '../game/core/workshop';
import type { Progress } from '../game/progress';
import { reducedMotion } from '../game/reducedMotion';
import { formatNumber, formatPercent, formatSeconds, type Dictionary } from '../i18n';
import { StepCogs } from './AdaWorkshop';
import { bossName } from './outbreakName';
import { BuyButton, CheerText, LevelLeaves, type Cheer } from './PattyLab';
import { useText } from './useText';

/** La tela: lo que espera a que lleguen la camara y la hoja, lo que baja la mesa antes y lo que tarda en caer (`rtable-drape`, research.css). */
const UNVEIL = { scrollMs: 700, fallMs: 1700, goneMs: 2900 } as const;

/** Lo que da la mejora `id` con `upgrades`, con el nivel base del jugador: el dano de la vaina o lo que tarda en recargar. */
function valueOf(id: SlingshotUpgradeId, baseLevel: number, upgrades: Upgrades): string {
  const { damage, fireIntervalMs } = slingshotStats(baseLevel, upgrades);
  return id === 'fork' ? formatNumber(damage) : formatSeconds(fireIntervalMs);
}

/** La tela oscura, igual que la ficha tapada de siempre: se queda hasta que `falling` y entonces se suelta de una esquina y cae. */
function Drape({ falling }: { falling: boolean }) {
  const t = useText();
  return (
    <div className={`rtable-drape${falling ? ' is-falling' : ''}`} aria-hidden="true">
      <span className="rtable-cloth" />
      <span className="rtable-text">
        <span className="rtable-name">{t.research.mystery.name}</span>
        <span className="rtable-about">{t.research.mystery.text}</span>
      </span>
    </div>
  );
}

/** El brote que no lo deja llevar y por donde va el jugador en el. */
export type SlingshotAway = NonNullable<ReturnType<typeof barredIn>>;

interface SlingshotSheetProps {
  index: number;
  progress: Progress;
  /** Su foto con las mejoras del jugador; null hasta que la manda la escena. */
  photo: string | null;
  /** Es la primera vez que se ve: la tela cae al llegar. */
  unveil: boolean;
  /** El brote al que ahora no se puede llevar (T-122, PZ-05), o null: se dice antes de pagarlo. */
  away: SlingshotAway | null;
  /** Lo hace: true si se pudo. */
  onResearch: (id: ResearchId) => boolean;
  /** Un paso mas de la horquilla o de la liana: true si se pudo. */
  onUpgrade: (id: SlingshotUpgradeId) => boolean;
}

export function SlingshotSheet({ index, progress, photo, unveil, away, onResearch, onUpgrade }: SlingshotSheetProps) {
  const t = useText();
  const words = t.research.slingshot;
  const sheet = useRef<HTMLLIElement>(null);
  const [cheer, setCheer] = useState<Cheer<'slingshot' | SlingshotUpgradeId> | null>(null);
  const [cloth, setCloth] = useState<'up' | 'falling' | 'gone'>(unveil ? 'up' : 'gone');

  /** Baja la mesa hasta esta hoja, que es la ultima. */
  const show = () => {
    const page = sheet.current?.closest('.rtable');
    if (page && sheet.current) page.scrollTo({ top: sheet.current.offsetTop - 14, behavior: reducedMotion() ? 'auto' : 'smooth' });
  };

  // La primera vez, la tela cae con la hoja ya a la vista.
  useEffect(() => {
    if (!unveil) return;
    const timers = [
      window.setTimeout(show, UNVEIL.scrollMs),
      window.setTimeout(() => {
        setCloth('falling');
        sfx.play(unveilCue().id);
      }, UNVEIL.fallMs),
      window.setTimeout(() => setCloth('gone'), UNVEIL.goneMs),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [unveil]);

  const owned = ownsSlingshot(progress.research);
  // Recien hecho, sus mejoras salen debajo, donde quiza no se ven: la mesa baja a ensenarlas.
  const had = useRef(owned);
  useEffect(() => {
    if (owned && !had.current) show();
    had.current = owned;
  }, [owned]);

  const { price, gears } = RESEARCH.slingshot;
  const blocker = researchBlocker(progress, 'slingshot');
  const maxed = SLINGSHOT_UPGRADE_IDS.every((id) => nextSlingshotStep(progress.upgrades, id) === null);
  const name = t.hud.cardNames.slingshot;
  // Lo que vuela no se nombra hasta vencer a quien lo trae (T-126): hasta entonces, lo de `away`.
  const airborne = returnedCards(progress.defeated, ['slingshot']).length > 0;

  const make = () => {
    if (blocker !== null || !onResearch('slingshot')) return;
    sfx.play(shopCue({ type: 'research' }).id);
    setCheer({ id: 'slingshot', text: t.research.cheer, key: Date.now() });
  };
  const improve = (id: SlingshotUpgradeId) => {
    const next = nextSlingshotStep(progress.upgrades, id);
    if (!next || slingshotUpgradeBlocker(progress, id) !== null || !onUpgrade(id)) return;
    sfx.play(slingshotUpgradeCue(id, next.step, upgradeSteps(id)).id);
    setCheer({ id, text: t.research.leveled(upgradeLevel(next.step)), key: Date.now() });
  };

  return (
    <li ref={sheet} className={`rtable-sheet is-slingshot${owned ? ' is-owned' : ''}${maxed ? ' is-done' : ''}`} style={{ '--i': index } as CSSProperties}>
      <div className="rtable-art" aria-hidden="true">
        {/* La clave cambia con la foto: al mejorarlo entra con un salto. */}
        {photo && <img key={photo} className="rtable-photo" src={photo} alt="" width={200} height={200} draggable={false} />}
        {maxed && <span className="rtable-stamp">{t.workshop.maxed}</span>}
      </div>
      <div className="rtable-text">
        <h3 className="rtable-name">{name}</h3>
        <p className="rtable-about">{words.about}</p>
        {!owned && <p className="rtable-effect">{words.stats(valueOf('fork', progress.baseLevel, {}), valueOf('vine', progress.baseLevel, {}))}</p>}
        {airborne && <p className="rtable-grows">{words.air(formatPercent(SLINGSHOT.airShare))}</p>}
        <p className="rtable-limit">{words.limit}</p>
        <p className="rtable-grows">{words.grows}</p>
        {away && <p className="rtable-away">{words.away[away.stage](t.outbreak.number(outbreakNumber(away.outbreak)), bossName(t, away.outbreak))}</p>}
        {!owned && (
          <BuyButton name={name} action={t.research.action} price={price} gears={{ price: gears, short: progress.gears < gears }} blocker={blocker} maxedText={t.research.done} onClick={make} />
        )}
      </div>
      {owned && (
        <ul className="rsling-parts">
          {SLINGSHOT_UPGRADE_IDS.map((id) => (
            <Part key={id} id={id} progress={progress} words={words} cheer={cheer?.id === id ? cheer : null} onAct={() => improve(id)} />
          ))}
        </ul>
      )}
      <CheerText cheer={cheer?.id === 'slingshot' ? cheer : null} />
      {cloth !== 'gone' && <Drape falling={cloth === 'falling'} />}
    </li>
  );
}

interface PartProps {
  id: SlingshotUpgradeId;
  progress: Progress;
  words: Dictionary['research']['slingshot'];
  cheer: Cheer | Cheer<'slingshot' | SlingshotUpgradeId> | null;
  onAct: () => void;
}

/** Una de sus dos mejoras: la horquilla, con ruedecitas de Ada; la liana, con hojitas de Patty. Los niveles, del 1 al 6 como en el Taller. */
function Part({ id, progress, words, cheer, onAct }: PartProps) {
  const t = useText();
  const { baseLevel, upgrades } = progress;
  const step = upgradeStep(upgrades, id);
  const max = upgradeSteps(id);
  const next = nextSlingshotStep(upgrades, id);
  const level = t.workshop.level(upgradeLevel(step), upgradeLevel(max));
  const now = valueOf(id, baseLevel, upgrades);
  return (
    <li className={`rsling-part is-${id}${next ? '' : ' is-maxed'}`}>
      <div className="rsling-head">
        <h4 className="rtable-name">{words.names[id]}</h4>
        {id === 'fork' ? <StepCogs step={step} max={max} label={level} /> : <LevelLeaves level={step} max={max} label={level} bonus={() => false} />}
      </div>
      <p className="rtable-effect">
        <span className="rsling-level">{t.hud.powers.level(upgradeLevel(step))}</span> {words.now[id](now)}
      </p>
      {next && (
        <p className="rtable-effect is-next">
          <span className="rsling-level">{t.hud.powers.level(upgradeLevel(next.step))}</span> {words.next[id](now, valueOf(id, baseLevel, { ...upgrades, [id]: next.step }))}
        </p>
      )}
      <BuyButton
        name={words.names[id]}
        action={t.workshop.upgrade}
        price={next?.cost ?? null}
        currency={slingshotCurrency(id)}
        blocker={slingshotUpgradeBlocker(progress, id)}
        maxedText={t.workshop.maxed}
        onClick={onAct}
      />
      <CheerText cheer={cheer} />
    </li>
  );
}
