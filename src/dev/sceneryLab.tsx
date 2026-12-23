/**
 * Galeria de los escenarios (T-054, fase 1): `npm run dev` y abrir `/proposals/escenario.html`. El tablero del brote 5 (la
 * placa reconquistada de T-050, con plantas, minas, muro, las tropas de Michelangelo con su tinte y botones para los
 * efectos) con cada propuesta del paisaje de alrededor: A, la ciudad que se recupera (la del juego desde el brote 10, con
 * su asfalto y su amanecer, T-097); B, el cementerio de maquinas; C, el campo abierto (brotes 5 a 9). Y el jardin de
 * siempre, para comparar. A 1600 x 900, 812 x 375 y 568 x 320, en cada nivel grafico y en
 * miniatura. No la ve el jugador (`npm run build` no la incluye), asi que sus textos van en espanol sin `src/i18n/`.
 *
 * En la direccion: `?paisaje=city` (o `scrapyard`, `field`, `garden`), `&columnas=shown`, `&tam=812` (o `568`, `1600`) y
 * `&calidad=low` (o `medium`, `high`, `ultra`) abren la galeria asi.
 */
import * as Phaser from 'phaser';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { FLOOR_GRIDS, type FloorGrid } from '../game/view/floors/design';
import { LANDSCAPE_DESIGNS, LANDSCAPE_NAMES } from '../game/view/landscapes/catalog';
import { viewFor } from '../game/view/layout';
import { QUALITY_LEVELS, QUALITY_PROFILES, type QualityLevel } from '../game/view/quality';
import { CITY_SCENERY, OUTSIDE_SCENERY } from '../game/view/scenery';
import { setLanguage } from '../i18n';
import { FLOOR_EFFECTS, type FloorMarks } from './floorLabScene';
import { SCENERY_LAB, SceneryLabScene, type SceneryLabData } from './sceneryLabScene';
import './shooterLab.css';

const QUALITY_NAMES: Record<QualityLevel, string> = { low: 'Bajo', medium: 'Medio', high: 'Alto', ultra: 'Ultra' };
const GRID_NAMES: Record<FloorGrid, string> = { hinted: 'Columnas insinuadas', shown: 'Columnas a la vista' };
const MARK_NAMES: Record<FloorMarks, string> = { off: 'Sin resaltes', sow: 'Resalte de sembrar', all: 'Todos los resaltes' };

type StageSize = 'fill' | '1600' | '812' | '568';
const SIZES: ReadonlyArray<{ id: StageSize; label: string; width?: number; height?: number }> = [
  { id: 'fill', label: 'Toda la ventana' },
  { id: '1600', label: '1600 × 900', width: 1600, height: 900 },
  { id: '812', label: '812 × 375', width: 812, height: 375 },
  { id: '568', label: '568 × 320', width: 568, height: 320 },
];
const THUMBS = [
  { width: 320, height: 180 },
  { width: 160, height: 90 },
] as const;

const params = new URLSearchParams(location.search);
const pickParam = <T extends string>(name: string, allowed: readonly T[], fallback: T): T => {
  const value = params.get(name) as T | null;
  return value && allowed.includes(value) ? value : fallback;
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function SceneryLab() {
  const stage = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const game = useRef<Phaser.Game | null>(null);
  const [landscape, setLandscape] = useState(() => pickParam('paisaje', LANDSCAPE_DESIGNS.map((l) => l.id), OUTSIDE_SCENERY.landscape.id));
  const [grid, setGrid] = useState<FloorGrid>(() => pickParam('columnas', FLOOR_GRIDS, 'hinted'));
  const [quality, setQuality] = useState<QualityLevel>(() => pickParam('calidad', QUALITY_LEVELS, 'high'));
  const [size, setSize] = useState<StageSize>(() => pickParam('tam', SIZES.map((s) => s.id), 'fill'));
  const [marks, setMarks] = useState<FloorMarks>('off');
  const [shooting, setShooting] = useState(true);
  const [frame, setFrame] = useState<{ width: number; height: number } | null>(null);
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const scene = () => game.current?.scene.getScene(SCENERY_LAB) as SceneryLabScene | undefined;
  const sceneData = (next: Partial<SceneryLabData> = {}): SceneryLabData => ({ quality, floor: 'reclaimed', landscape, grid, marks, shooting, ...next });

  useLayoutEffect(() => {
    const measure = () => {
      const bounds = stage.current?.getBoundingClientRect();
      if (!bounds) return;
      const chosen = SIZES.find((s) => s.id === size);
      if (!chosen?.width || !chosen.height) {
        setFrame({ width: Math.floor(bounds.width), height: Math.floor(bounds.height) });
        return;
      }
      const fit = chosen.id === '1600' ? Math.min(1, bounds.width / chosen.width, bounds.height / chosen.height) : 1;
      setFrame({ width: Math.floor(chosen.width * fit), height: Math.floor(chosen.height * fit) });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [size]);

  useEffect(() => {
    const parent = host.current;
    if (!parent || !frame) return;
    const { renderScale } = QUALITY_PROFILES[quality];
    const fit = viewFor(frame.width / frame.height);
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
    created.scene.add(SCENERY_LAB, SceneryLabScene, true, sceneData());
    game.current = created;
    (window as unknown as { __sceneryLab?: Phaser.Game }).__sceneryLab = created;
    return () => {
      created.destroy(true);
      game.current = null;
    };
    // Solo con la calidad y el tamano: lo demas reinicia la escena sin recrear el juego.
  }, [quality, frame?.width, frame?.height]);

  const show = (next: Partial<SceneryLabData>) => {
    if (next.landscape) setLandscape(next.landscape);
    if (next.grid) setGrid(next.grid);
    scene()?.scene.restart(sceneData(next));
  };

  const pickMarks = (next: FloorMarks) => {
    setMarks(next);
    scene()?.setMarks(next);
  };

  const toggleShooting = () => {
    setShooting(!shooting);
    scene()?.setShooting(!shooting);
  };

  /** Una miniatura de cada paisaje, como al compartir una captura del juego. */
  const takeThumbs = async () => {
    const g = game.current;
    if (!g || busy) return;
    setBusy(true);
    const taken: Record<string, string> = {};
    for (const design of LANDSCAPE_DESIGNS) {
      scene()?.scene.restart(sceneData({ landscape: design.id, marks: 'off' }));
      await sleep(3500);
      const image = await new Promise<HTMLImageElement>((resolve) => g.renderer.snapshot((snap) => resolve(snap as HTMLImageElement)));
      const canvas = document.createElement('canvas');
      canvas.width = THUMBS[0].width;
      canvas.height = THUMBS[0].height;
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;
      const aspect = THUMBS[0].width / THUMBS[0].height;
      const sw = Math.min(image.width, image.height * aspect);
      const sh = sw / aspect;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(image, (image.width - sw) / 2, (image.height - sh) / 2, sw, sh, 0, 0, canvas.width, canvas.height);
      taken[design.id] = canvas.toDataURL('image/png');
      setThumbs({ ...taken });
    }
    scene()?.scene.restart(sceneData());
    setBusy(false);
  };

  const home = landscape === 'garden';
  const stageFrame = frame ? { width: frame.width, height: frame.height } : undefined;

  return (
    <div className="lab floor-lab">
      <header className="lab-bar">
        <h1>
          Escenario de afuera <span>T-054, solo desarrollo</span>
        </h1>
        <nav className="lab-tabs">
          {LANDSCAPE_DESIGNS.map((design) => (
            <button key={design.id} className={design.id === landscape ? 'is-on' : ''} onClick={() => show({ landscape: design.id })}>
              {LANDSCAPE_NAMES[design.id].letter} · {LANDSCAPE_NAMES[design.id].name}
              {design.id === OUTSIDE_SCENERY.landscape.id || design.id === CITY_SCENERY.landscape.id ? ' (en el juego)' : ''}
            </button>
          ))}
        </nav>
        <nav className="lab-tabs">
          {FLOOR_GRIDS.map((g) => (
            <button key={g} className={g === grid ? 'is-on' : ''} disabled={home} onClick={() => show({ grid: g })} title="SU-03">
              {GRID_NAMES[g]}
            </button>
          ))}
        </nav>
        <div className="lab-tools">
          <select value={size} onChange={(event) => setSize(event.target.value as StageSize)} title="Tamaño de pantalla">
            {SIZES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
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
        <div className="lab-actions">
          <button className={shooting ? 'is-on' : ''} onClick={toggleShooting}>
            Disparar
          </button>
          <select value={marks} onChange={(event) => pickMarks(event.target.value as FloorMarks)} title="Resaltes de casilla">
            {(Object.keys(MARK_NAMES) as FloorMarks[]).map((m) => (
              <option key={m} value={m}>
                {MARK_NAMES[m]}
              </option>
            ))}
          </select>
          {FLOOR_EFFECTS.map(([id, name]) => (
            <button key={id} onClick={() => scene()?.launch(id)}>
              {name}
            </button>
          ))}
          <button onClick={takeThumbs} disabled={busy}>
            {busy ? 'Haciendo miniaturas…' : 'Miniaturas de todos'}
          </button>
        </div>
      </header>
      <div className="floor-stage" ref={stage} style={size === '812' || size === '568' ? { flex: 'none', minHeight: (frame?.height ?? 0) + 24 } : undefined}>
        <div className="floor-frame" ref={host} style={stageFrame} />
      </div>
      <footer className="lab-notes">
        {LANDSCAPE_DESIGNS.map((design) => (
          <p key={design.id}>
            <b>
              {LANDSCAPE_NAMES[design.id].letter} · {LANDSCAPE_NAMES[design.id].name}.
            </b>{' '}
            {LANDSCAPE_NAMES[design.id].idea}
          </p>
        ))}
        {Object.keys(thumbs).length > 0 && (
          <div className="floor-thumbs">
            {LANDSCAPE_DESIGNS.filter((design) => thumbs[design.id]).map((design) => (
              <figure key={design.id}>
                <img src={thumbs[design.id]} width={THUMBS[0].width} height={THUMBS[0].height} alt={LANDSCAPE_NAMES[design.id].name} />
                <img src={thumbs[design.id]} width={THUMBS[1].width} height={THUMBS[1].height} alt="" />
                <figcaption>
                  {LANDSCAPE_NAMES[design.id].letter} · {LANDSCAPE_NAMES[design.id].name}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
        <p className="lab-ask">
          ES5-01: ¿qué paisaje se queda en el juego (A, B, C o una mezcla)? Se cerró con la recomendación, C, el campo abierto: cambiarlo es una línea
          (`OUTSIDE_SCENERY` en `src/game/view/scenery.ts`). Qué mirar: que el segundo acto se vea distinto del jardín de un vistazo, que los cinco
          carriles se lean sobre la placa, y que las tropas con el tinte de Michelangelo, el Lurker oculto, la sombra del Skipper, la llamarada, la
          escarcha, el escupitajo, el verso, la moneda y los resaltes se lean igual o mejor que en el jardín, también en «Bajo» y a 568 × 320.
        </p>
      </footer>
    </div>
  );
}

setLanguage('es');
createRoot(document.getElementById('root')!).render(<SceneryLab />);
