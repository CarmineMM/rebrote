/**
 * La mesa de investigacion de Patty y Ada (T-083, `ResearchTable`): lo que investigan, cada linea en una hoja del cuaderno de
 * Patty clavada sobre un plano de Ada (`ResearchSheet`). Estan las disparadoras, A toda marcha (T-106) y las pasivas: la mochila
 * (T-107), las monedas de inicio (T-106) y las que curan (T-105). Al lado, tapada con una tela oscura y sin dibujo ni silueta, la ficha de lo que aun
 * no pueden ensenar (la planta nueva, que llegara con su task).
 *
 * Al investigar suena lo suyo (`shopCue`) y salta "¡Investigado!" o el nivel sobre la hoja. Las reglas son de
 * `core/research.ts`; lo guarda el progreso. Las fotos de las plantas las compone la escena (React no pinta entidades del juego).
 */
import { useState, type CSSProperties } from 'react';
import { shopCue } from '../game/audio/cues';
import { sfx } from '../game/audio/sfx';
import { researchBlocker, researchLevel, type ResearchId, type ResearchTrack } from '../game/core/research';
import type { NurseryArt } from '../game/EventBus';
import type { Progress } from '../game/progress';
import type { Cheer } from './PattyLab';
import { ResearchSheet, useResearchArt } from './ResearchSheet';
import { useText } from './useText';

interface ResearchTableProps {
  progress: Progress;
  /** La disparadora de cada nivel base, recortada por la escena: la de la hoja es la del nivel al que se llega. */
  art: NurseryArt | null;
  /** Investiga `id`; true si se pudo (con lo que cuesta, su brote vencido y sin tenerlo). */
  onResearch: (id: ResearchId) => boolean;
}

/** Las hojas, en el orden de la mesa. */
const SHEETS: readonly ResearchTrack[] = ['shooters', 'throttle', 'backpack', 'coins', 'fuse', 'infuse'];

export function ResearchTable({ progress, art, onResearch }: ResearchTableProps) {
  const t = useText();
  const [cheer, setCheer] = useState<Cheer<ResearchTrack> | null>(null);
  const photos = useResearchArt();
  const act = (id: ResearchId, track: ResearchTrack) => {
    if (researchBlocker(progress, id) !== null || !onResearch(id)) return;
    sfx.play(shopCue({ type: 'research' }).id);
    const text = track === 'shooters' ? t.research.cheer : t.research.leveled(researchLevel(progress.research, track) + 1);
    setCheer({ id: track, text, key: Date.now() });
  };
  return (
    <section className="rtable" aria-label={t.research.title}>
      <h2 className="plab-title rtable-title">{t.research.title}</h2>
      <p className="rtable-hint">{t.research.hint}</p>
      <ul className="rtable-list">
        {SHEETS.map((track, i) => (
          <ResearchSheet
            key={track}
            track={track}
            index={i}
            progress={progress}
            nursery={art}
            photos={photos}
            cheer={cheer?.id === track ? cheer : null}
            onAct={(id) => act(id, track)}
          />
        ))}
        <li className="rtable-sheet is-mystery" style={{ '--i': SHEETS.length } as CSSProperties}>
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
