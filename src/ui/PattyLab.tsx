/**
 * Laboratorio de Patty (T-036, `PattyLab`): los inventos y el vivero, siempre abiertos en el Invernadero. Aqui se fabrica y se mejora un
 * invento (T-022) y se sube el nivel base de la disparadora (T-023), que es tambien el del Tirachinas (0.42.0), y el de la antiaerea (T-118),
 * que es solo suyo. `powerStats` resume lo que hace un invento
 * en cada nivel; `LevelLeaves` adorna el vivero. `BuyButton` y `CheerText` los comparte con el Taller de Ada (T-073).
 */
import { useState, type CSSProperties, type ReactNode } from 'react';
import { shopCue } from '../game/audio/cues';
import { sfx } from '../game/audio/sfx';
import { ANTIAIR, POWER_LEVELS } from '../game/config/balance';
import { antiairDamage, antiairLevel } from '../game/core/antiair';
import { antiairBlocker, nextAntiairLevel } from '../game/core/antiairLevels';
import { baseLevelBlocker, baseLevelReach, nextBaseStep } from '../game/core/baseLevel';
import { carryLimit, isResearchTableOpen } from '../game/core/research';
import { isMilestoneLevel, levelBonus, levelStepBonus } from '../game/core/plants';
import { INVENTION_IDS, chargesAt, grenadeAt, iceWallAt, isPowerMilestone, relocateAt, type InventionId, type PowerId } from '../game/core/powers';
import { buyBlocker, nextPowerPrice, nextUpgrade, ownedLevel, upgradeBlocker } from '../game/core/shop';
import { ownsSlingshot } from '../game/core/slingshotUpgrades';
import type { Upgrades } from '../game/core/workshop';
import type { NurseryArt } from '../game/EventBus';
import type { Progress } from '../game/progress';
import { formatAmount, formatHpBonus, formatNumber, formatPercent, formatSeconds, type Dictionary } from '../i18n';
import { GearIcon } from './GearIcon';
import { PowerIcon, boostText } from './PowerPanel';
import { SeedIcon } from './SeedIcon';
import { useResearchArt } from './useResearchArt';
import { useLanguage, useText } from './useText';

/** Lo que hace el invento `id` en el nivel `level`, en una linea, con los numeros de sus reglas (T-022). */
export function powerStats(t: Dictionary, id: InventionId, level: number): string {
  if (id === 'grenade') {
    const { damage, radius } = grenadeAt(level);
    return t.shop.stats.grenade(damage, formatNumber(radius), chargesAt(id, level));
  }
  if (id === 'iceWall') {
    const { span, hp, durationMs } = iceWallAt(level);
    return t.shop.stats.iceWall(span, hp, formatSeconds(durationMs), chargesAt(id, level));
  }
  const { charges, heal } = relocateAt(level);
  return t.shop.stats.relocate(charges, heal > 0 ? formatPercent(heal) : null, boostText(t, level));
}

/**
 * Los niveles en hojitas: las ganadas, verdes; las que faltan, en sombra; las de premio, mas grandes. Por defecto, los de
 * un invento (del 1 al 10, con premio en el 5 y el 10); el nivel base de la disparadora (T-023) pasa los suyos.
 */
export function LevelLeaves({
  level,
  label,
  max = POWER_LEVELS.max,
  bonus = isPowerMilestone,
}: {
  level: number;
  label: string;
  max?: number;
  bonus?: (level: number) => boolean;
}) {
  return (
    <p className="shop-level" aria-label={label} title={label}>
      {Array.from({ length: max }, (_, i) => {
        const n = i + 1;
        return <span key={n} className={`shop-leaf${n <= level ? ' is-on' : ''}${bonus(n) ? ' is-bonus' : ''}`} aria-hidden="true" />;
      })}
    </p>
  );
}

/** Lo ultimo que salio bien, para celebrarlo sobre su tarro o su lata: la clave cambia en cada compra y la animacion vuelve a empezar. */
export interface Cheer<Id extends string = PowerId | 'plant' | 'antiair'> {
  readonly id: Id;
  readonly text: string;
  readonly key: number;
}

interface PattyLabProps {
  progress: Progress;
  /** La disparadora de cada nivel base, recortada por la escena (React no la pinta). Null hasta que llega. */
  art: NurseryArt | null;
  /** Tiene ya la antiaerea (T-118): sin ella no sale su ficha. */
  antiair: boolean;
  /** Fabrica el invento; true si se pudo (con las semillas que hay y sin tenerlo). */
  onBuy: (id: InventionId) => boolean;
  /** Mejora el invento un nivel; true si se pudo. */
  onUpgrade: (id: InventionId) => boolean;
  /** Sube un paso el nivel base de la disparadora; true si se pudo. */
  onBuyBaseLevel: () => boolean;
  /** Sube un nivel la antiaerea (T-118); true si se pudo. */
  onUpgradeAntiair: () => boolean;
}

/**
 * Laboratorio de Patty (T-036, antes la tienda de T-022 y las plantas de T-023): siempre abierto en el Invernadero, a la
 * izquierda del menu. Es la despensa del refugio: tablas oscuras con chapas en las esquinas y el nombre pintado a
 * plantilla. Arriba, los tres inventos, cada uno en un tarro con tapa de corcho donde brilla como una luciernaga, sobre
 * una balda, con su etiqueta de papel de estraza atada con cordel (nombre, niveles en hojitas, que hace, lo que hace en su
 * nivel y en el siguiente, y "Fabricar" o "Mejorar" con su precio). Abajo, el vivero: la disparadora en su lata bajo una
 * luz calida, con su nivel base, y, si el jugador ya la tiene, el pepinillo del diablo en la suya. Sin semillas el boton se ve gris piedra y el precio en rojo. Al fabricar o mejorar
 * suena lo suyo (`shopCue`) y salta "¡Listo!" o "¡Nivel 3!" sobre el tarro. Las reglas son de `core/shop.ts` y
 * `core/baseLevel.ts`; lo guarda el progreso.
 */
export function PattyLab({ progress, art, antiair, onBuy, onUpgrade, onBuyBaseLevel, onUpgradeAntiair }: PattyLabProps) {
  const t = useText();
  const [cheer, setCheer] = useState<Cheer | null>(null);

  const actPower = (id: InventionId) => {
    const level = ownedLevel(progress, id);
    if (level === null) {
      if (buyBlocker(progress, id) !== null || !onBuy(id)) return;
      sfx.play(shopCue({ type: 'buy' }).id);
      setCheer({ id, text: t.shop.bought, key: Date.now() });
      return;
    }
    const next = nextUpgrade(progress, id);
    if (!next || upgradeBlocker(progress, id) !== null || !onUpgrade(id)) return;
    sfx.play(shopCue({ type: 'upgrade', id, level: next.level }).id);
    setCheer({ id, text: t.shop.upgraded(next.level), key: Date.now() });
  };

  const actPlant = () => {
    const next = nextBaseStep(progress);
    if (!next || baseLevelBlocker(progress) !== null || !onBuyBaseLevel()) return;
    sfx.play(shopCue({ type: 'baseLevel', level: next.level }).id);
    setCheer({ id: 'plant', text: t.plantShop.upgraded(next.level), key: Date.now() });
  };

  const actAntiair = () => {
    const next = nextAntiairLevel(progress.upgrades);
    if (!next || antiairBlocker(progress) !== null || !onUpgradeAntiair()) return;
    sfx.play(shopCue({ type: 'antiair', level: next.level }).id);
    setCheer({ id: 'antiair', text: t.plantShop.antiair.upgraded(next.level), key: Date.now() });
  };

  return (
    <section className="plab" aria-label={t.shop.title}>
      <h2 className="plab-title">{t.shop.title}</h2>
      <p className="plab-hint">{t.shop.hint(carryLimit(progress.research))}</p>
      <h3 className="plab-group">{t.hud.powers.label}</h3>
      <ul className="plab-shelf">
        {INVENTION_IDS.map((id, i) => (
          <PowerOffer key={id} id={id} index={i} progress={progress} cheer={cheer?.id === id ? cheer : null} onAct={() => actPower(id)} />
        ))}
      </ul>
      <h3 className="plab-group">{t.plantShop.title}</h3>
      <div className={`plab-nursery${antiair ? ' has-antiair' : ''}`}>
        <PlantOffer progress={progress} art={art} cheer={cheer?.id === 'plant' ? cheer : null} onAct={actPlant} />
        {antiair && <AntiairOffer progress={progress} cheer={cheer?.id === 'antiair' ? cheer : null} onAct={actAntiair} />}
      </div>
    </section>
  );
}

/**
 * Boton de fabricar o mejorar, con su precio: en semillas (el Laboratorio) o en engranajes (el Taller de Ada, T-073). Sin
 * bastante, gris piedra y el precio en rojo (`blocker` 'seeds' o 'gears'); con todo, solo `maxedText` ('max-level' o
 * 'max-step'). `gears`: ademas de las semillas, pide engranajes (A toda marcha, T-106), y cada precio sale en rojo por lo suyo.
 * No suena: lo que se hace suena con lo suyo.
 */
export function BuyButton({
  name,
  action,
  price,
  blocker,
  maxedText,
  onClick,
  currency = 'seeds',
  gears: extra,
}: {
  name: string;
  action: string;
  price: number | null;
  blocker: string | null;
  maxedText: string;
  onClick: () => void;
  currency?: 'seeds' | 'gears';
  gears?: { readonly price: number; readonly short: boolean };
}) {
  const t = useText();
  const language = useLanguage();
  const short = blocker === 'seeds' || blocker === 'gears';
  const maxed = blocker === 'max-level' || blocker === 'max-step';
  const gears = currency === 'gears';
  const shortText = blocker === 'gears' ? t.workshop.noGears : t.shop.noSeeds;
  const icon: ReactNode = gears ? <GearIcon /> : <SeedIcon />;
  const priceText = price === null ? '' : formatAmount(price, language);
  const extraText = extra ? formatAmount(extra.price, language) : '';
  const mainLabel = price === null ? '' : gears ? t.workshop.price(priceText, price) : t.shop.price(priceText, price);
  const priceLabel = extra ? `${mainLabel}, ${t.workshop.price(extraText, extra.price)}` : mainLabel;
  const label = maxed ? `${name}: ${maxedText}` : `${action} ${name}: ${priceLabel}${short ? ` (${shortText})` : ''}`;
  return (
    <button
      type="button"
      className={`btn btn-primary shop-buy${blocker ? ' is-off' : ''}`}
      aria-disabled={blocker !== null}
      aria-label={label}
      title={short ? shortText : undefined}
      // Fabricar y mejorar suenan con lo suyo (`shopCue`); lo que no se puede, callado.
      data-silent
      onClick={onClick}
    >
      {maxed ? (
        <span>{maxedText}</span>
      ) : (
        <>
          <span className="shop-buy-action">{action}</span>
          <span className="shop-prices" aria-hidden="true">
            <span className={`shop-price${short && !(extra && blocker === 'gears') ? ' is-short' : ''}`}>
              {icon} {priceText}
            </span>
            {extra && (
              <span className={`shop-price${extra.short ? ' is-short' : ''}`}>
                <GearIcon /> {extraText}
              </span>
            )}
          </span>
        </>
      )}
    </button>
  );
}

export function CheerText({ cheer }: { cheer: Cheer<string> | null }) {
  return cheer ? (
    <span key={cheer.key} className="shop-cheer" aria-live="polite">
      {cheer.text}
    </span>
  ) : null;
}

interface PowerOfferProps {
  id: InventionId;
  index: number;
  progress: Progress;
  cheer: Cheer | null;
  onAct: () => void;
}

/** Un invento: su tarro en la balda y su etiqueta con el boton. */
function PowerOffer({ id, index, progress, cheer, onAct }: PowerOfferProps) {
  const t = useText();
  const level = ownedLevel(progress, id);
  const owned = level !== null;
  const next = owned ? nextUpgrade(progress, id) : null;
  const price = owned ? (next?.cost ?? null) : nextPowerPrice(progress);
  const blocker = owned ? upgradeBlocker(progress, id) : buyBlocker(progress, id);
  const name = t.hud.powers.names[id];
  return (
    <li className={`plab-offer power-${id}${owned ? ' is-owned' : ''}`} style={{ '--i': index } as CSSProperties}>
      <div className="plab-art" aria-hidden="true">
        <span className="plab-jar">
          <span className="plab-jar-lid" />
          <span className="plab-jar-glass">
            <span className="plab-jar-art">
              <PowerIcon power={id} />
            </span>
          </span>
        </span>
        {owned && <span className="shop-owned">{t.shop.owned[id]}</span>}
      </div>
      <div className="plab-label">
        <h4 className="plab-name">{name}</h4>
        {owned && <LevelLeaves level={level} label={t.shop.level(level, POWER_LEVELS.max)} />}
        <p className="plab-about">{t.shop.about[id]}</p>
        <p className="plab-stats">{powerStats(t, id, level ?? 1)}</p>
        {next && (
          <p className="plab-next">
            <strong>{t.shop.next(next.level)}</strong> {powerStats(t, id, next.level)}
            {isPowerMilestone(next.level) && <span className="shop-bonus"> {t.shop.milestone}</span>}
          </p>
        )}
        <BuyButton name={name} action={owned ? t.shop.upgrade : t.shop.buy} price={price} blocker={blocker} maxedText={t.shop.maxed} onClick={onAct} />
      </div>
      <CheerText cheer={cheer} />
    </li>
  );
}

/**
 * El vivero: la disparadora en su lata y su nivel base (T-023). Llega al 5 y, con lo investigado en la mesa, al 10 (T-083), al
 * 15 (T-106) y al 20 (0.42.0): las hojitas son las de hasta donde llega. En ese tope sin investigar mas, "Maximo" o, con la mesa ya en el Invernadero, "Maximo por
 * ahora" y donde se sigue. Desde el paso al 11 cuesta tambien engranajes. Con el Tirachinas hecho, sale a su lado: el nivel base es de los dos.
 */
function PlantOffer({ progress, art, cheer, onAct }: { progress: Progress; art: NurseryArt | null; cheer: Cheer | null; onAct: () => void }) {
  const t = useText();
  const level = progress.baseLevel;
  const reach = baseLevelReach(progress.research);
  const research = baseLevelBlocker(progress) === 'research';
  const next = research ? null : nextBaseStep(progress);
  const blocker = research ? 'max-level' : baseLevelBlocker(progress);
  const tableOpen = research && isResearchTableOpen(progress.defeated);
  const step = next ? levelStepBonus(next.level) : null;
  const now = levelBonus(level);
  const photo = art?.[level];
  const both = ownsSlingshot(progress.research);
  const name = both ? t.plantShop.withSlingshot : t.plantShop.shooter;
  return (
    <div className={`plab-offer plab-plant${level > 1 ? ' is-owned' : ''}${both ? ' has-slingshot' : ''}`}>
      <div className="plab-art" aria-hidden="true">
        <span className="plab-pot">
          <span className="plab-pot-glow" />
          {/* La clave cambia con el nivel: la disparadora nueva entra con un salto. */}
          {photo && <img key={level} className="plab-pot-plant" src={photo} alt="" width={200} height={200} draggable={false} />}
          <span className="plab-pot-tin" />
        </span>
        {both && <NurserySlingshot upgrades={progress.upgrades} />}
      </div>
      <div className="plab-label">
        <div className="plab-plant-head">
          <h4 className="plab-name">{name}</h4>
          <LevelLeaves level={level} label={t.plantShop.level(level, reach)} max={reach} bonus={isMilestoneLevel} />
        </div>
        <p className="plab-plant-level">{t.plantShop.level(level, reach)}</p>
        {both && <p className="plab-both">{t.plantShop.slingshotToo}</p>}
        <p className="plab-about">{t.plantShop.about}</p>
        <p className="plab-stats">
          {t.plantShop.now(level, both)}
          {level > 1 && <span className="plab-bonus"> · {t.level.bonus(formatPercent(now.damage), formatPercent(now.fireRate), formatHpBonus(now.hp))}</span>}
        </p>
        {next && step && (
          <p className="plab-next">
            <strong>{t.shop.next(next.level)}</strong> {t.level.bonus(formatPercent(step.damage), formatPercent(step.fireRate), formatHpBonus(step.hp))}
            {isMilestoneLevel(next.level) && <span className="shop-bonus"> {t.plantShop.milestone}</span>}
          </p>
        )}
        {tableOpen && <p className="plab-next">{t.plantShop.needsResearch(reach)}</p>}
        <BuyButton
          name={name}
          action={t.shop.upgrade}
          price={next?.cost ?? null}
          gears={next && next.gears > 0 ? { price: next.gears, short: progress.gears < next.gears } : undefined}
          blocker={blocker}
          maxedText={tableOpen ? t.plantShop.maxedForNow : t.plantShop.maxed}
          onClick={onAct}
        />
      </div>
      <CheerText cheer={cheer} />
    </div>
  );
}

/** El pepinillo del diablo (T-118, AE-03): en su lata, con su propio nivel, del 1 al 10, y lo que cuesta subirlo. El nivel base no es el suyo. */
function AntiairOffer({ progress, cheer, onAct }: { progress: Progress; cheer: Cheer | null; onAct: () => void }) {
  const t = useText();
  const photo = useResearchArt(progress.upgrades)?.antiair;
  const level = antiairLevel(progress.upgrades);
  const next = nextAntiairLevel(progress.upgrades);
  const words = t.plantShop.antiair;
  const damage = (at: number) => formatNumber(Math.round(antiairDamage(at)));
  return (
    <div className={`plab-offer plab-plant plab-antiair${level > 1 ? ' is-owned' : ''}`}>
      <div className="plab-art" aria-hidden="true">
        <span className="plab-pot">
          <span className="plab-pot-glow" />
          {photo && <img key={level} className="plab-pot-plant" src={photo} alt="" width={200} height={200} draggable={false} />}
          <span className="plab-pot-tin" />
        </span>
      </div>
      <div className="plab-label">
        <div className="plab-plant-head">
          <h4 className="plab-name">{words.name}</h4>
          <LevelLeaves level={level} label={words.level(level, ANTIAIR.maxLevel)} max={ANTIAIR.maxLevel} bonus={isMilestoneLevel} />
        </div>
        <p className="plab-plant-level">{words.level(level, ANTIAIR.maxLevel)}</p>
        <p className="plab-about">{words.about}</p>
        <p className="plab-stats">{words.stats(damage(level), formatSeconds(ANTIAIR.fireIntervalMs))}</p>
        {next && (
          <p className="plab-next">
            <strong>{t.shop.next(next.level)}</strong> {words.next(damage(next.level))}
            {isMilestoneLevel(next.level) && <span className="shop-bonus"> {t.shop.milestone}</span>}
          </p>
        )}
        <BuyButton name={words.name} action={t.shop.upgrade} price={next?.cost ?? null} blocker={antiairBlocker(progress)} maxedText={t.plantShop.maxed} onClick={onAct} />
      </div>
      <CheerText cheer={cheer} />
    </div>
  );
}

/** El Tirachinas del jugador, con sus mejoras, al lado de la lata (0.42.0). Su foto la compone la escena. */
function NurserySlingshot({ upgrades }: { upgrades: Upgrades }) {
  const photo = useResearchArt(upgrades)?.slingshot;
  return <span className="plab-sling">{photo && <img key={photo} src={photo} alt="" width={200} height={200} draggable={false} />}</span>;
}
