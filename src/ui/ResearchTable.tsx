/**
 * La mesa de investigacion de Patty y Ada (T-083, `ResearchTable`): lo que investigan, cada cosa en una hoja del cuaderno
 * de Patty clavada sobre un plano de Ada, con lo que da, "Investigar" y su precio en semillas. Al lado, tapada con una tela
 * oscura y sin dibujo ni silueta, la ficha de lo que aun no pueden ensenar (la planta nueva, que llegara con su task).
 *
 * Al investigar suena lo suyo (`shopCue`) y salta "¡Investigado!" sobre la hoja. Las reglas son de `core/research.ts`; lo
 * guarda el progreso. La foto de la disparadora la compone la escena (React no pinta entidades del juego).
 */
import { useState, type CSSProperties } from 'react';
import { shopCue } from '../game/audio/cues';
import { sfx } from '../game/audio/sfx';
import { BASE_LEVEL, RESEARCH } from '../game/config/balance';
import { isResearched, researchBlocker, type ResearchId } from '../game/core/research';
import type { NurseryArt } from '../game/EventBus';
import type { Progress } from '../game/progress';
import { BuyButton, CheerText, type Cheer } from './PattyLab';
import { useText } from './useText';

interface ResearchTableProps {
  progress: Progress;
  /** La disparadora de cada nivel base, recortada por la escena: la de la hoja es la del nivel al que se llega. */
  art: NurseryArt | null;
  /** Investiga `id`; true si se pudo (con las semillas que hay, su brote vencido y sin tenerlo). */
  onResearch: (id: ResearchId) => boolean;
}

export function ResearchTable({ progress, art, onResearch }: ResearchTableProps) {
  const t = useText();
  const [cheer, setCheer] = useState<Cheer<ResearchId> | null>(null);
  const act = (id: ResearchId) => {
    if (researchBlocker(progress, id) !== null || !onResearch(id)) return;
    sfx.play(shopCue({ type: 'research' }).id);
    setCheer({ id, text: t.research.cheer, key: Date.now() });
  };
  return (
    <section className="rtable" aria-label={t.research.title}>
      <h2 className="plab-title rtable-title">{t.research.title}</h2>
      <p className="rtable-hint">{t.research.hint}</p>
      <ul className="rtable-list">
        <Level10Sheet progress={progress} art={art} cheer={cheer?.id === 'level10' ? cheer : null} onAct={() => act('level10')} />
        <li className="rtable-sheet is-mystery" style={{ '--i': 1 } as CSSProperties}>
          <div className="rtable-art" aria-hidden="true">
            <span className="rtable-cloth" />
          </div>
          <div className="rtable-text">
            <h3 className="rtable-name">{t.research.mystery.name}</h3>
            <p className="rtable-about">{t.research.mystery.text}</p>
          </div>
        </li>
      </ul>
    </section>
  );
}

/** La hoja de `level10`: la disparadora ya crecida, lo que da y el boton, o "Investigado" con su sello. */
function Level10Sheet({ progress, art, cheer, onAct }: { progress: Progress; art: NurseryArt | null; cheer: Cheer<ResearchId> | null; onAct: () => void }) {
  const t = useText();
  const done = isResearched(progress.research, 'level10');
  const blocker = researchBlocker(progress, 'level10');
  const { levelCap, price } = RESEARCH.level10;
  const photo = art?.[levelCap];
  const name = t.research.level10.name;
  return (
    <li className={`rtable-sheet${done ? ' is-done' : ''}`} style={{ '--i': 0 } as CSSProperties}>
      <div className="rtable-art" aria-hidden="true">
        {photo && <img className="rtable-photo" src={photo} alt="" width={200} height={200} draggable={false} />}
        <span className="rtable-badge">{levelCap}</span>
        {done && <span className="rtable-stamp">{t.research.done}</span>}
      </div>
      <div className="rtable-text">
        <h3 className="rtable-name">{name}</h3>
        <p className="rtable-about">{t.research.level10.about}</p>
        <p className="rtable-effect">{t.research.level10.effect(BASE_LEVEL.open, levelCap)}</p>
        <BuyButton
          name={name}
          action={t.research.action}
          price={price}
          blocker={blocker === 'done' ? 'max-level' : blocker}
          maxedText={t.research.done}
          onClick={onAct}
        />
      </div>
      <CheerText cheer={cheer} />
    </li>
  );
}
