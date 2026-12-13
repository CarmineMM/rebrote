/**
 * Pagina de la prueba de rendimiento (T-060): `npm run dev` y abrir `/tests/rendimiento.html`. No la ve el jugador
 * (`npm run build` no la incluye), asi que sus textos van en espanol sin pasar por `src/i18n/`.
 *
 * Elige escenas fijas, niveles graficos y pasadas; lanza cada pasada en un marco a pantalla completa con el
 * juego entero (`perfGame.ts`), una detras de otra, y junta las cuentas en una tabla que se copia con el equipo, el
 * navegador, la pantalla y la version. Con `?auto=1` arranca sola y deja la tabla en `window.__perfReport` (para
 * `scripts/pantalla/rendimiento.ts`): `&escenas=E1,E3&calidades=ultra,low&pasadas=3&s=8`.
 * Con `&comparar=quieto` alterna en cada pasada la base y un experimento de `perfGame.ts`, y dice si la diferencia pasa el
 * ruido.
 */
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { QUALITY_LEVELS } from '../../game/view/quality';
import { diffImages } from './imageDiff';
import { reportMarkdown, summarize, type CaptureDiff, type PerfRun, type PerfSetup } from './report';
import { EXPERIMENTS, PERF_SCENES } from './sceneList';
import type { PerfMessage } from './perfGame';
import './perfLab.css';

declare global {
  interface Window {
    __perfReport?: string;
    __perfRuns?: PerfRun[];
    __perfError?: string;
  }
}

const QUALITY_NAMES: Record<string, string> = { low: 'Bajo', medium: 'Medio', high: 'Alto', ultra: 'Ultra' };
const query = new URLSearchParams(location.search);
const list = (key: string, fallback: string[]) => (query.has(key) ? (query.get(key) ?? '').split(',').filter(Boolean) : fallback);

/** Hercios de la pantalla: la mediana del tiempo entre fotogramas de la pagina quieta. */
function measureHz(): Promise<number> {
  return new Promise((resolve) => {
    const times: number[] = [];
    const tick = (time: number) => {
      times.push(time);
      if (times.length < 90) requestAnimationFrame(tick);
      else {
        const gaps = times.slice(1).map((t, i) => t - times[i]).sort((a, b) => a - b);
        resolve(Math.round(1000 / gaps[Math.floor(gaps.length / 2)]));
      }
    };
    requestAnimationFrame(tick);
  });
}

function browserName(): string {
  const match = /(Edg|OPR|Firefox|Chrome|Version)\/([\d.]+)/.exec(navigator.userAgent);
  if (!match) return navigator.userAgent;
  const name = match[1] === 'Version' ? 'Safari' : match[1] === 'Edg' ? 'Edge' : match[1];
  return `${name} ${match[2].split('.')[0]}`;
}

function PerfLab() {
  const [scenes, setScenes] = useState<string[]>(list('escenas', PERF_SCENES.map((scene) => scene.id)));
  const [qualities, setQualities] = useState<string[]>(list('calidades', ['ultra']));
  const [passes, setPasses] = useState(Number(query.get('pasadas') ?? 3));
  const [seconds, setSeconds] = useState(Number(query.get('s') ?? 8));
  const [compare, setCompare] = useState<string>((query.get('comparar') ?? '').replace(/^exp:/, ''));
  const [capture, setCapture] = useState(query.get('captura') === '1');
  const [hz, setHz] = useState(0);
  const [renderer, setRenderer] = useState('');
  const [running, setRunning] = useState<string | null>(null);
  const [runs, setRuns] = useState<PerfRun[]>([]);
  const [report, setReport] = useState('');
  const [copied, setCopied] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const started = useRef(false);

  useEffect(() => {
    void measureHz().then(setHz);
  }, []);

  const toggle = (value: string, current: string[], set: (next: string[]) => void) =>
    set(current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);

  /** Una pasada: el juego en el marco hasta que manda sus cuentas. */
  const runOne = (scene: string, quality: string, exp: string | null): Promise<PerfMessage> =>
    new Promise((resolve, reject) => {
      const iframe = frame.current;
      if (!iframe) return reject(new Error('Sin marco'));
      const timer = setTimeout(() => {
        window.removeEventListener('message', onMessage);
        reject(new Error(`${scene} no acaba`));
      }, seconds * 1000 + 120_000);
      const onMessage = (event: MessageEvent<PerfMessage>) => {
        if (event.source !== iframe.contentWindow || !event.data?.type?.startsWith('perf-')) return;
        clearTimeout(timer);
        window.removeEventListener('message', onMessage);
        if (event.data.type === 'perf-error') reject(new Error(event.data.error));
        else resolve(event.data);
      };
      window.addEventListener('message', onMessage);
      const params = new URLSearchParams({ escena: scene, calidad: quality, semilla: '1', ms: String(seconds * 1000) });
      if (query.get('perfil') === '1') params.set('perfil', '1');
      if (exp ?? query.get('exp')) params.set('exp', exp ?? query.get('exp') ?? '');
      if (query.get('texturas') === '1') params.set('texturas', '1');
      if (capture) params.set('captura', '1');
      iframe.src = `/tests/rendimiento-juego.html?${params}`;
    });

  const launch = async () => {
    // Con `comparar`, base y experimento intercalados en cada pasada.
    const configs: Array<[string, string | null]> = compare ? [['base', null], [`+${compare}`, compare]] : [['base', null]];
    const order = PERF_SCENES.map((scene) => scene.id).filter((id) => scenes.includes(id));
    const levels = QUALITY_LEVELS.filter((level) => qualities.includes(level));
    // Las capturas salen iguales en cada pasada (reloj sintetico y azar con semilla): basta con una.
    const rounds = capture ? 1 : passes;
    const total = rounds * order.length * levels.length * configs.length;
    const done: PerfRun[] = [];
    setRuns([]);
    setReport('');
    window.__perfReport = undefined;
    let device = renderer;
    try {
      for (let pass = 1; pass <= rounds; pass++) {
        for (const scene of order) {
          for (const quality of levels) {
            for (const [config, exp] of configs) {
              setRunning(`${done.length + 1} de ${total}: ${scene} en ${QUALITY_NAMES[quality]} (${config}), pasada ${pass}`);
              const message = await runOne(scene, quality, exp);
              device = message.renderer ?? device;
              done.push({
                scene,
                quality,
                config,
                stats: message.stats!,
                bootMs: message.bootMs ?? 0,
                createMs: message.createMs ?? 0,
                notes: message.notes ?? [],
                textures: message.textures,
                image: message.image,
              });
              setRuns([...done]);
              if (frame.current) frame.current.src = 'about:blank';
              // Un respiro entre pasadas: que se suelte el juego anterior.
              await new Promise((resolve) => setTimeout(resolve, 800));
            }
          }
        }
      }
    } catch (error) {
      window.__perfError = (error as Error).message;
      setRunning(null);
      setReport(`Error: ${(error as Error).message}`);
      return;
    }
    setRunning(null);
    setRenderer(device);
    const setup: PerfSetup = {
      version: __APP_VERSION__,
      date: new Date().toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' }),
      renderer: device,
      browser: browserName(),
      cores: navigator.hardwareConcurrency ?? null,
      memoryGb: (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? null,
      screen: `${screen.width} × ${screen.height} (×${devicePixelRatio})`,
      window: `${innerWidth} × ${innerHeight}`,
      hz,
      passes: rounds,
      seconds,
      compare: compare || null,
    };
    const captures: CaptureDiff[] = [];
    if (capture && compare) {
      for (const before of done.filter((run) => run.config === 'base' && run.image)) {
        const after = done.find((run) => run.scene === before.scene && run.quality === before.quality && run.config !== 'base')?.image;
        if (after) captures.push({ scene: before.scene, quality: before.quality, diff: await diffImages(before.image!, after) });
      }
    }
    const text = reportMarkdown(setup, summarize(done), captures);
    setReport(text);
    window.__perfRuns = done;
    window.__perfReport = text;
  };

  useEffect(() => {
    if (query.get('auto') !== '1' || started.current || hz === 0) return;
    started.current = true;
    void launch();
  });

  const copy = async () => {
    await navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <main className="perf">
      <iframe ref={frame} className={`perf-frame${running ? ' is-running' : ''}`} title="juego" />
      <header>
        <h1>Rendimiento (T-060)</h1>
        <p>
          Lanza las escenas fijas con el juego entero, una detrás de otra, a pantalla completa. No toques nada mientras mide: la pestaña tiene que estar
          a la vista. Mide en tiempo real; la tabla da la mediana de las pasadas.
        </p>
        <p className="perf-meta">
          Pantalla {screen.width} × {screen.height} (×{devicePixelRatio}) a {hz || '…'} Hz · versión {__APP_VERSION__}
        </p>
      </header>
      <section className="perf-grid">
        <fieldset>
          <legend>Escenas</legend>
          {PERF_SCENES.map((scene) => (
            <label key={scene.id}>
              <input type="checkbox" checked={scenes.includes(scene.id)} onChange={() => toggle(scene.id, scenes, setScenes)} /> {scene.id} · {scene.name}
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend>Niveles gráficos</legend>
          {QUALITY_LEVELS.map((level) => (
            <label key={level}>
              <input type="checkbox" checked={qualities.includes(level)} onChange={() => toggle(level, qualities, setQualities)} /> {QUALITY_NAMES[level]}
            </label>
          ))}
          <label>
            Pasadas <input type="number" min={1} max={9} value={passes} onChange={(event) => setPasses(Number(event.target.value))} />
          </label>
          <label>
            Segundos <input type="number" min={2} max={60} value={seconds} onChange={(event) => setSeconds(Number(event.target.value))} />
          </label>
        </fieldset>
        <fieldset>
          <legend>Comparar</legend>
          <label>
            Base contra{' '}
            <select value={compare} onChange={(event) => setCompare(event.target.value)}>
              <option value="">nada</option>
              {EXPERIMENTS.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label title="Una pasada por escena, sin HUD, congelada en el mismo fotograma de juego: para mirar la calidad lado a lado">
            <input type="checkbox" checked={capture} onChange={() => setCapture(!capture)} /> Capturas del mismo instante
          </label>
        </fieldset>
      </section>
      <div className="perf-bar">
        <button type="button" onClick={() => void launch()} disabled={!!running || scenes.length === 0 || qualities.length === 0}>
          Lanzar
        </button>
        <button type="button" onClick={() => void copy()} disabled={!report}>
          {copied ? 'Copiada' : 'Copiar tabla'}
        </button>
        {running && <span className="perf-state">{running}</span>}
        {!running && runs.length > 0 && <span className="perf-state">{runs.length} pasadas</span>}
      </div>
      {report && <pre className="perf-report">{report}</pre>}
      {capture && !running && <Captures runs={runs} />}
    </main>
  );
}

/** Las capturas de cada escena, una configuracion al lado de la otra; al pulsar una, se alternan en el sitio. */
function Captures({ runs }: { runs: PerfRun[] }) {
  const [flip, setFlip] = useState<string | null>(null);
  const groups = new Map<string, PerfRun[]>();
  for (const run of runs.filter((r) => r.image)) {
    groups.set(`${run.scene} ${run.quality}`, [...(groups.get(`${run.scene} ${run.quality}`) ?? []), run]);
  }
  return (
    <section className="perf-captures">
      {[...groups.entries()].map(([key, list]) => (
        <div key={key} className="perf-capture">
          <h3>
            {key} <small>(pulsa una para alternarlas en el sitio)</small>
          </h3>
          <div className="perf-capture-row">
            {list.map((run, i) => (
              <figure key={run.config} onClick={() => setFlip(flip === key ? null : key)}>
                <img src={flip === key ? list[(i + 1) % list.length].image : run.image} alt={run.config} />
                <figcaption>{flip === key ? list[(i + 1) % list.length].config : run.config}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

createRoot(document.getElementById('root')!).render(<PerfLab />);
