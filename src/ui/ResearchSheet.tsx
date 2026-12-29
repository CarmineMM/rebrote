/**
 * Una hoja de la mesa de Patty y Ada (`ResearchSheet`, T-083, T-105 a T-107): una linea de investigacion (`RESEARCH_STEPS`).
 * Lleva su dibujo, sus niveles en hojitas, lo que da ahora, lo que dara el siguiente e "Investigar" con su precio en semillas
 * y, algunas, tambien en engranajes (la vida de los artilugios, T-128, solo en ellos). Si el siguiente nivel pide vencer a un jefe, lo dice en vez del boton.
 *
 * Las reglas son de `core/research.ts`; las fotos de las plantas las compone la escena al pedirselas (`useResearchArt.ts`).
 */
import type { CSSProperties, ReactNode } from 'react';
import { BASE_LEVEL, RESEARCH } from '../game/config/balance';
import { RESEARCH_STEPS, carryLimit, healingOf, researchBlocker, researchGears, researchHp, researchLevel, researchLevelCap, researchOpener, startingCoins, type ResearchId, type ResearchTrack } from '../game/core/research';
import { isSlingshotRevealed } from '../game/core/slingshotUpgrades';
import type { NurseryArt, ResearchArt } from '../game/EventBus';
import type { Progress } from '../game/progress';
import { formatPercent, type Dictionary } from '../i18n';
import { bossName } from './outbreakName';
import { BuyButton, CheerText, LevelLeaves, type Cheer } from './PattyLab';
import { PowerIcon, throttleText } from './PowerPanel';
import { useText } from './useText';

/** Las lineas que van en una hoja de estas: la del Tirachinas tiene la suya (`SlingshotSheet`, T-113). */
export type SheetTrack = Exclude<ResearchTrack, 'slingshot'>;

/** El tope de nivel con `level` investigaciones de las disparadoras; sin ninguna, el del vivero de siempre. */
const capAt = (level: number): number => (level === 0 ? BASE_LEVEL.open : RESEARCH[RESEARCH_STEPS.shooters[level - 1]].levelCap);

/** Como se llama la linea `track`. La de las disparadoras, por el tope del siguiente nivel o, con todos, el que ya tiene. */
export function researchName(t: Dictionary, track: SheetTrack, level: number): string {
  if (track === 'throttle') return t.hud.powers.names.fullThrottle;
  if (track === 'shooters') return t.research.shooters.name(capAt(Math.min(level + 1, RESEARCH_STEPS.shooters.length)));
  return t.research[track].name;
}

/** Lo que da la linea `track` en el nivel `level` (del 1 en adelante), con los numeros de sus reglas. */
function effectAt(t: Dictionary, track: SheetTrack, level: number): string {
  const steps = RESEARCH_STEPS[track].slice(0, level);
  if (track === 'shooters') return t.research.shooters.effect(capAt(level - 1), researchLevelCap(steps));
  if (track === 'coins') return t.research.coins.effect(startingCoins(steps));
  if (track === 'backpack') return t.research.backpack.effect(carryLimit(steps));
  if (track === 'plantHp' || track === 'gadgetHp') return t.research.moreHp(researchHp(steps, track));
  return track === 'throttle' ? throttleText(t, level) : t.research.heals(formatPercent(healingOf(steps, track)));
}

/** Unas monedas apiladas, con un brote: las de empezar. */
function CoinsPile() {
  return (
    <span className="rtable-coins">
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className="coin" />
      ))}
    </span>
  );
}

/** La mochila de llevar mas (T-107): de lona verde, con su bolsillo, y una granada, un cubito de hielo y una rueda que asoman. */
function Backpack() {
  const line = { stroke: '#3b2a16', strokeWidth: 2.4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
  return (
    <svg className="rtable-backpack" viewBox="0 0 100 100" focusable="false">
      <g {...line}>
        <path d="M38 24 Q38 8 50 8 Q62 8 62 24" fill="none" strokeWidth={5} />
        <circle cx={33} cy={26} r={11} fill="#d8432c" />
        <path d="M27 17 L31 11 L34 16 L39 12 L39 19" fill="#e8603f" />
        <circle cx={30} cy={23} r={2.6} fill="#ffb0a0" stroke="none" />
        <rect x={41} y={14} width={19} height={20} rx={4} fill="#a9e2fb" />
        <path d="M45 19 L51 19" stroke="#ffffff" strokeWidth={3} />
        <circle cx={69} cy={26} r={11} fill="#d9a441" strokeDasharray="5 3" strokeWidth={4} />
        <circle cx={69} cy={26} r={8.5} fill="#e9bd62" strokeWidth={1.6} />
        <circle cx={69} cy={26} r={2.8} fill="#3b2a16" stroke="none" />
        <path d="M22 50 Q10 54 13 78 Q14 84 22 83 Z" fill="#8a5a2c" />
        <path d="M78 50 Q90 54 87 78 Q86 84 78 83 Z" fill="#8a5a2c" />
        <path d="M22 46 Q22 32 36 32 L64 32 Q78 32 78 46 L80 84 Q80 93 71 93 L29 93 Q20 93 20 84 Z" fill="#5fa347" />
        <path d="M22 46 Q22 32 36 32 L64 32 Q78 32 78 46 L78 50 Q50 64 22 50 Z" fill="#7cc25c" />
        <rect x={32} y={66} width={36} height={20} rx={6} fill="#4d8c39" />
        <path d="M32 73 L68 73" strokeWidth={2} />
        <path d="M46 52 L46 62 L54 62 L54 52" fill="#d9a441" />
        <path d="M30 39 Q36 36 44 37" fill="none" stroke="#c4ee9f" strokeWidth={3} />
      </g>
    </svg>
  );
}

/** El corazon de las de vida (T-128), con su cruz: verde el de las plantas y azul acero el de los artilugios. */
function ToughHeart() {
  return (
    <svg viewBox="0 0 48 44" focusable="false">
      <path d="M24 41 C8 30 3 22 3 14 A10.5 10.5 0 0 1 24 10 A10.5 10.5 0 0 1 45 14 C45 22 40 30 24 41 Z" stroke="#2b2418" strokeWidth={3} strokeLinejoin="round" />
      <path d="M10 14 Q11 8 17 8" fill="none" stroke="rgba(255, 255, 255, 0.75)" strokeWidth={3} strokeLinecap="round" />
      <path d="M24 15 L24 29 M17 22 L31 22" fill="none" stroke="#ffffff" strokeWidth={4.6} strokeLinecap="round" />
    </svg>
  );
}

/** Que hay que vencer para investigar `id`: su jefe o, si su brote aun no esta en el juego, el numero del brote. */
function lockedText(t: Dictionary, id: ResearchId): string {
  const opener = researchOpener(id);
  const step = RESEARCH[id];
  if (opener === null && 'afterNumber' in step) return t.research.lockedUntil(step.afterNumber);
  return opener === null ? '' : t.research.locked(bossName(t, opener));
}

interface ResearchSheetProps {
  track: SheetTrack;
  index: number;
  progress: Progress;
  /** La disparadora de cada nivel base y las fotos de las pasivas; null hasta que las manda la escena. */
  nursery: NurseryArt | null;
  photos: ResearchArt | null;
  cheer: Cheer<SheetTrack> | null;
  /** Investiga el siguiente nivel, `id`. */
  onAct: (id: ResearchId) => void;
}

export function ResearchSheet({ track, index, progress, nursery, photos, cheer, onAct }: ResearchSheetProps) {
  const t = useText();
  const steps: readonly ResearchId[] = RESEARCH_STEPS[track];
  const level = researchLevel(progress.research, track);
  const next = steps[level] ?? null;
  const name = researchName(t, track, level);
  const passive = track !== 'shooters' && track !== 'throttle';
  const blocker = next ? researchBlocker(progress, next) : null;
  const gears = next ? researchGears(next) : 0;
  /** Se paga solo con engranajes: la vida de los artilugios (T-128). */
  const onlyGears = next !== null && RESEARCH[next].price === 0;
  const tough = track === 'plantHp' || track === 'gadgetHp';

  let art: ReactNode;
  let badge: ReactNode = null;
  if (track === 'coins') art = <CoinsPile />;
  else if (track === 'throttle') art = <PowerIcon power="fullThrottle" />;
  else if (track === 'backpack') {
    art = <Backpack />;
    badge = <span className="rtable-badge">{carryLimit(steps.slice(0, level + 1))}</span>;
  } else {
    // El tope solo es de las disparadoras: las demas lineas tienen otros niveles.
    const cap = track === 'shooters' ? capAt(Math.min(level + 1, steps.length)) : 0;
    const src = track === 'shooters' ? nursery?.[cap] : photos?.[track];
    art = src && <img className="rtable-photo" src={src} alt="" width={200} height={200} draggable={false} />;
    if (track === 'shooters') badge = <span className="rtable-badge">{cap}</span>;
    else if (tough) badge = <span className="rtable-heart"><ToughHeart /></span>;
    else badge = <span className="rtable-badge is-heal">+</span>;
  }

  return (
    <li className={`rtable-sheet is-${track}${next ? '' : ' is-done'}`} style={{ '--i': index } as CSSProperties}>
      <div className="rtable-art" aria-hidden="true">
        {art}
        {badge}
        {!next && <span className="rtable-stamp">{t.research.done}</span>}
      </div>
      <div className="rtable-text">
        <h3 className="rtable-name">
          {name} {passive && <span className="rtable-passive">{t.research.passive}</span>}
        </h3>
        <LevelLeaves level={level} label={t.shop.level(level, steps.length)} max={steps.length} bonus={() => false} />
        <p className="rtable-about">
          {t.research[track].about}
          {tough && isSlingshotRevealed(progress.defeated) && ` ${t.research.bothHp}`}
        </p>
        {level > 0 && <p className="rtable-effect">{effectAt(t, track, level)}</p>}
        {next && (
          <p className="rtable-effect is-next">
            {t.shop.next(level + 1)} {effectAt(t, track, level + 1)}
          </p>
        )}
        {next && blocker === 'locked' ? (
          <p className="rtable-locked">
            <span className="lock-icon" aria-hidden="true" /> {lockedText(t, next)}
          </p>
        ) : (
          <BuyButton
            name={next && steps.length > 1 ? `${name}, ${t.hud.powers.level(level + 1)}` : name}
            action={t.research.action}
            price={next ? (onlyGears ? gears : RESEARCH[next].price) : null}
            currency={onlyGears ? 'gears' : 'seeds'}
            gears={gears > 0 && !onlyGears ? { price: gears, short: progress.gears < gears } : undefined}
            blocker={next ? blocker : 'max-level'}
            maxedText={t.research.done}
            onClick={() => next && onAct(next)}
          />
        )}
      </div>
      <CheerText cheer={cheer} />
    </li>
  );
}
