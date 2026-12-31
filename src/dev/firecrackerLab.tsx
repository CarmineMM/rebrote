/**
 * Galeria de la traca de Ada (T-120): `npm run dev` y abrir `/proposals/traca.html`. Las tres propuestas, su foto y cada una en el tablero, con dos
 * Dropper encima y tropas debajo. Tambien apuntando, a tamano de movil y en gris.
 *
 * No la ve el jugador, asi que sus textos van en espanol sin `src/i18n/`. `?ver=string&calidad=low&pantalla=small&apuntar&gris&t=700` la abre asi; `t`
 * la deja quieta en ese milisegundo de la traca (para capturas).
 */
import * as Phaser from 'phaser';
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { FIRECRACKER_DESIGN, FIRECRACKER_DESIGNS, WHOLE_SIZE, paintWhole, type FirecrackerDesign } from '../game/view/firecracker/designs';
import { viewFor } from '../game/view/layout';
import { QUALITY_LEVELS, QUALITY_PROFILES, type QualityLevel } from '../game/view/quality';
import { FIRECRACKER_SCENE, FirecrackerLabScene, type FirecrackerLabData } from './firecrackerLabScenes';
import './shooterLab.css';

const PROPOSALS: Record<FirecrackerDesign, { letter: string; name: string; about: string }> = {
  string: {
    letter: 'a',
    name: 'La ristra',
    about: 'Petardos de papel atados por parejas a una cuerda. Sube como una culebra, con la mecha ardiendo en la cola, y revienta en zigzag, uno tras otro. Es la que más se parece a una traca.',
  },
  pinwheel: {
    letter: 'b',
    name: 'La girándula',
    about: 'Una rueda de petardos en un palo de madera. Sube girando como un molinillo y revienta en espiral. Es la que más se mueve; se puede confundir con la rueda dentada.',
  },
  lantern: {
    letter: 'c',
    name: 'El farolillo',
    about: 'Un farolillo de verbena con petardos colgando. Sube flotando y revienta de dentro afuera. Es el más amable y el que mejor se ve en pequeño; parece menos una traca.',
  },
};

const SCREENS = {
  fit: { label: 'Toda la ventana', size: null },
  phone: { label: 'Móvil 812 × 375', size: { width: 812, height: 375 } },
  small: { label: 'Móvil 568 × 320', size: { width: 568, height: 320 } },
} as const;
type ScreenId = keyof typeof SCREENS;

const QUALITY_NAMES: Record<QualityLevel, string> = { low: 'Bajo', medium: 'Medio', high: 'Alto', ultra: 'Ultra' };
const query = new URLSearchParams(window.location.search);
const pick = <T extends string>(value: string | null, all: readonly T[], otherwise: T): T => all.find((one) => one === value) ?? otherwise;

function Photo({ design }: { design: FirecrackerDesign }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const size = 96;
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const scale = (size * 2) / WHOLE_SIZE.height;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, WHOLE_SIZE.width, WHOLE_SIZE.height);
    paintWhole(ctx, design, true);
  }, [design]);
  return <canvas ref={ref} width={(size * 2 * WHOLE_SIZE.width) / WHOLE_SIZE.height} height={size * 2} style={{ height: size, flex: 'none' }} />;
}

function FirecrackerLab() {
  const host = useRef<HTMLDivElement>(null);
  const [design, setDesign] = useState(pick(query.get('ver'), FIRECRACKER_DESIGNS, FIRECRACKER_DESIGN));
  const [quality, setQuality] = useState(pick(query.get('calidad'), QUALITY_LEVELS, 'high'));
  const [screen, setScreen] = useState<ScreenId>(pick(query.get('pantalla'), Object.keys(SCREENS) as ScreenId[], 'fit'));
  const [aim, setAim] = useState(query.has('apuntar'));
  const [gray, setGray] = useState(query.has('gris'));
  const [corner, setCorner] = useState(query.has('esquina'));

  // Cualquier cambio vuelve a crear el juego: es una sola escena pequena.
  useEffect(() => {
    const parent = host.current;
    if (!parent) return;
    const { renderScale } = QUALITY_PROFILES[quality];
    const bounds = parent.getBoundingClientRect();
    const fit = viewFor(bounds.width / bounds.height);
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent,
      width: Math.max(1, Math.round(fit.width * renderScale)),
      height: Math.max(1, Math.round(fit.height * renderScale)),
      backgroundColor: '#1d2b1f',
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      render: { powerPreference: 'high-performance' },
      audio: { noAudio: true },
    });
    const freeze = query.get('t');
    const data: FirecrackerLabData = { quality, design, level: 1, aim, freezeAt: freeze === null ? null : Number(freeze), cell: corner ? { lane: 0, col: 0 } : { lane: 2, col: 5 } };
    game.scene.add(FIRECRACKER_SCENE, FirecrackerLabScene, true, data);
    return () => game.destroy(true);
  }, [design, quality, screen, aim, corner]);

  const { size } = SCREENS[screen];
  return (
    <div className="lab">
      <header className="lab-bar">
        <h1>
          La traca <span>el ingenio de Ada que da arriba y abajo (T-120), solo desarrollo</span>
        </h1>
        <nav className="lab-tabs">
          {FIRECRACKER_DESIGNS.map((id) => (
            <button key={id} className={design === id ? 'is-on' : ''} onClick={() => setDesign(id)}>
              {PROPOSALS[id].letter} · {PROPOSALS[id].name}
              {id === FIRECRACKER_DESIGN && ' (en el juego)'}
            </button>
          ))}
        </nav>
        <div className="lab-tools">
          <button className={aim ? 'is-on' : ''} onClick={() => setAim(!aim)}>
            Apuntando
          </button>
          <button className={corner ? 'is-on' : ''} onClick={() => setCorner(!corner)}>
            En la esquina
          </button>
          <button className={gray ? 'is-on' : ''} onClick={() => setGray(!gray)}>
            En gris
          </button>
          <select value={screen} onChange={(event) => setScreen(event.target.value as ScreenId)} title="Pantalla">
            {(Object.keys(SCREENS) as ScreenId[]).map((id) => (
              <option key={id} value={id}>
                {SCREENS[id].label}
              </option>
            ))}
          </select>
          <select value={quality} onChange={(event) => setQuality(event.target.value as QualityLevel)} title="Nivel gráfico">
            {QUALITY_LEVELS.map((q) => (
              <option key={q} value={q}>
                {QUALITY_NAMES[q]}
              </option>
            ))}
          </select>
        </div>
      </header>
      <div className="lab-stage" ref={host} style={{ filter: gray ? 'grayscale(1)' : undefined, ...(size ? { ...size, flex: 'none', margin: '12px auto' } : {}) }} />
      <footer className="lab-notes" style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <Photo design={design} />
        <p>
          <b>
            {PROPOSALS[design].letter} · {PROPOSALS[design].name}.
          </b>{' '}
          {PROPOSALS[design].about}
        </p>
      </footer>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<FirecrackerLab />);
