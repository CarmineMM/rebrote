/**
 * Galeria del aura de A toda marcha (T-106): `npm run dev` y abrir `/proposals/marcha.html`. Las tres propuestas, con
 * los cinco niveles del poder; Carmine eligio el girasol de luz (AM-09). No la ve el jugador (`npm run build` no la incluye): textos en espanol, sin `src/i18n/`.
 *
 * En la direccion: `?ver=tablero&aura=gears&nivel=5&calidad=ultra` la abre asi.
 */
import * as Phaser from 'phaser';
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { FULL_THROTTLE } from '../game/config/balance';
import { viewFor } from '../game/view/layout';
import { QUALITY_LEVELS, QUALITY_PROFILES, type QualityLevel } from '../game/view/quality';
import { THROTTLE_DESIGN, THROTTLE_DESIGNS, type ThrottleDesign } from '../game/view/throttleArt';
import { DESIGN_NAMES, THROTTLE_SCENES, ThrottleBoard, ThrottleShowcase, type ThrottleView } from './throttleLabScenes';
import './shooterLab.css';

const ABOUT: Readonly<Record<ThrottleDesign, string>> = {
  sunflower: 'Una corona de pétalos de sol que gira detrás de la planta. En el 3 sale otra corona al revés; en el 4, rayos, y en el 5, rayos el doble de largos.',
  petals: 'Pétalos rosas que dan vueltas a la planta, por delante y por detrás: 3, 5, 7, 9 y 12. Desde el 2 hay viento a sus pies y desde el 3 los pétalos van en dos alturas.',
  gears: 'Un engranaje de luz gira en el suelo. En el 2 engrana otro pequeño; en el 3, un aro de luz; en el 4 y el 5, otro de pie detrás, como una corona.',
};

const QUALITY_NAMES: Record<QualityLevel, string> = { low: 'Bajo', medium: 'Medio', high: 'Alto', ultra: 'Ultra' };
const params = new URLSearchParams(window.location.search);
const pick = <T extends string>(value: string | null, all: readonly T[], otherwise: T): T => all.find((one) => one === value) ?? otherwise;

function ThrottleLab() {
  const host = useRef<HTMLDivElement>(null);
  const game = useRef<Phaser.Game | null>(null);
  const [view, setView] = useState<ThrottleView>(params.get('ver') === 'tablero' ? 'board' : 'showcase');
  const [design, setDesign] = useState<ThrottleDesign>(pick(params.get('aura'), THROTTLE_DESIGNS, THROTTLE_DESIGN));
  const [level, setLevel] = useState(Math.min(Math.max(Number(params.get('nivel')) || 3, 1), FULL_THROTTLE.maxLevel));
  const [quality, setQuality] = useState<QualityLevel>(pick(params.get('calidad'), QUALITY_LEVELS, 'high'));

  // Cualquier cambio vuelve a crear el juego: son dos escenas pequenas.
  useEffect(() => {
    const parent = host.current;
    if (!parent) return;
    const { renderScale } = QUALITY_PROFILES[quality];
    const bounds = parent.getBoundingClientRect();
    const fit = viewFor(bounds.width / bounds.height);
    const created = new Phaser.Game({
      type: Phaser.AUTO,
      parent,
      width: Math.max(1, Math.round(fit.width * renderScale)),
      height: Math.max(1, Math.round(fit.height * renderScale)),
      backgroundColor: '#1d2b1f',
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      render: { powerPreference: 'high-performance' },
      audio: { noAudio: true },
    });
    const data = { quality, design, level };
    created.scene.add(THROTTLE_SCENES.showcase, ThrottleShowcase, view === 'showcase', data);
    created.scene.add(THROTTLE_SCENES.board, ThrottleBoard, view === 'board', data);
    game.current = created;
    (window as unknown as { __lab?: Phaser.Game }).__lab = created;
    return () => {
      created.destroy(true);
      game.current = null;
    };
  }, [view, design, level, quality]);

  const scene = () => game.current?.scene.getScene(THROTTLE_SCENES[view]) as ThrottleShowcase | ThrottleBoard | undefined;

  return (
    <div className="lab">
      <header className="lab-bar">
        <h1>
          A toda marcha · auras <span>T-106, solo desarrollo</span>
        </h1>
        <nav className="lab-tabs">
          <button className={view === 'showcase' ? 'is-on' : ''} onClick={() => setView('showcase')}>
            Las tres, por niveles
          </button>
          <button className={view === 'board' ? 'is-on' : ''} onClick={() => setView('board')}>
            En el tablero
          </button>
        </nav>
        <div className="lab-tools">
          {view === 'board' && (
            <>
              {THROTTLE_DESIGNS.map((id) => (
                <button key={id} className={design === id ? 'is-on' : ''} onClick={() => setDesign(id)}>
                  {DESIGN_NAMES[id]}
                </button>
              ))}
              <select value={level} onChange={(event) => setLevel(Number(event.target.value))} title="Nivel del poder">
                {Array.from({ length: FULL_THROTTLE.maxLevel }, (_, i) => (
                  <option key={i} value={i + 1}>
                    Nivel {i + 1}
                  </option>
                ))}
              </select>
            </>
          )}
          <button onClick={() => scene()?.wearOut()}>Ver cómo se acaba</button>
          <select value={quality} onChange={(event) => setQuality(event.target.value as QualityLevel)} title="Nivel gráfico">
            {QUALITY_LEVELS.map((q) => (
              <option key={q} value={q}>
                {QUALITY_NAMES[q]}
              </option>
            ))}
          </select>
        </div>
      </header>
      <div className="lab-stage" ref={host} />
      <footer className="lab-notes">
        {THROTTLE_DESIGNS.map((id) => (
          <p key={id}>
            <b>{DESIGN_NAMES[id]}.</b> {ABOUT[id]}
          </p>
        ))}
      </footer>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<ThrottleLab />);
