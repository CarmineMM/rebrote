/**
 * Las hojas de las investigaciones pasivas en la mesa de Patty y Ada (T-105, `HealingSheet`): fusionar cura e infundir cura.
 * Cada una con la foto de la planta que queda, una cruz verde, sus dos niveles en hojitas, lo que cura ahora, lo que curara
 * el siguiente y "Investigar" con su precio. No se equipan: investigadas, valen en todas las partidas.
 *
 * Las reglas son de `core/research.ts`; las fotos las compone la escena al pedirselas (`useResearchArt`).
 */
import { useEffect, useState, type CSSProperties } from 'react';
import { RESEARCH } from '../game/config/balance';
import { HEALING_RESEARCH, healingLevel, healingOf, researchBlocker, type HealingAct, type ResearchId } from '../game/core/research';
import { EventBus, GameEvents, type ResearchArt } from '../game/EventBus';
import type { Progress } from '../game/progress';
import { formatPercent } from '../i18n';
import { BuyButton, CheerText, LevelLeaves, type Cheer } from './PattyLab';
import { useText } from './useText';

/** Las fotos de las hojas: se piden al abrir la mesa y al arrancar la escena. */
export function useResearchArt(): ResearchArt | null {
  const [art, setArt] = useState<ResearchArt | null>(null);
  useEffect(() => {
    const ask = () => EventBus.emit(GameEvents.researchArtRequested);
    EventBus.on(GameEvents.researchArt, setArt);
    EventBus.on(GameEvents.sceneReady, ask);
    ask();
    return () => {
      EventBus.off(GameEvents.researchArt, setArt);
      EventBus.off(GameEvents.sceneReady, ask);
    };
  }, []);
  return art;
}

interface HealingSheetProps {
  act: HealingAct;
  index: number;
  progress: Progress;
  photo: string | null;
  cheer: Cheer<HealingAct> | null;
  /** Investiga el siguiente nivel, `id`. */
  onAct: (id: ResearchId) => void;
}

/** La hoja de una pasiva. Con los dos niveles, su sello de "Investigado". */
export function HealingSheet({ act, index, progress, photo, cheer, onAct }: HealingSheetProps) {
  const t = useText();
  const steps = HEALING_RESEARCH[act];
  const level = healingLevel(progress.research, act);
  const done = level === steps.length;
  const next = done ? null : steps[level];
  const { name, about } = t.research.healing[act];
  const effect = (heal: number) => t.research.healing.effect(formatPercent(heal));
  return (
    <li className={`rtable-sheet is-healing${done ? ' is-done' : ''}`} style={{ '--i': index } as CSSProperties}>
      <div className="rtable-art" aria-hidden="true">
        {photo && <img className="rtable-photo" src={photo} alt="" width={200} height={200} draggable={false} />}
        <span className="rtable-badge is-heal">+</span>
        {done && <span className="rtable-stamp">{t.research.done}</span>}
      </div>
      <div className="rtable-text">
        <h3 className="rtable-name">
          {name} <span className="rtable-passive">{t.research.passive}</span>
        </h3>
        <LevelLeaves level={level} label={t.shop.level(level, steps.length)} max={steps.length} bonus={() => false} />
        <p className="rtable-about">{about}</p>
        {level > 0 && <p className="rtable-effect">{effect(healingOf(progress.research, act))}</p>}
        {next && (
          <p className="rtable-effect is-next">
            {t.shop.next(level + 1)} {effect(RESEARCH[next].heal)}
          </p>
        )}
        <BuyButton
          name={next ? `${name}, ${t.hud.powers.level(level + 1)}` : name}
          action={t.research.action}
          price={next ? RESEARCH[next].price : null}
          blocker={next ? researchBlocker(progress, next) : 'max-level'}
          maxedText={t.research.done}
          onClick={() => next && onAct(next)}
        />
      </div>
      <CheerText cheer={cheer} />
    </li>
  );
}
