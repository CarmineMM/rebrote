/**
 * El juego de la prueba de rendimiento (T-060), dentro del marco de `/tests/rendimiento.html`. Arranca la aplicacion entera
 * (HUD de React incluido) con un almacenamiento en memoria, para no tocar la partida ni el progreso de nadie, con el nivel
 * grafico y la semilla que pide la direccion; entra en la escena fija, la mide y manda las cuentas a la pagina de control
 * con `postMessage`.
 *
 * Direccion: `?escena=E1&calidad=ultra&semilla=1&ms=8000`, y lo que la escena necesita (`?brote=`, `?poderes=`). Ademas:
 * `&perfil=1` (perfil de la CPU de la medida), `&texturas=1` (huella de cada textura), `&captura=1` (el lienzo al acabar
 * la medida, sin HUD, `capture.ts`) y `&exp=` (experimentos que acotan lo que puede ganar un cambio, abajo).
 */
import type * as Phaser from 'phaser';
import { seededRandom } from '../../game/view/random';
import { freezeAndCapture } from './capture';
import { gameParams, perfScene } from './sceneList';

const startedAt = performance.now();
const params = new URLSearchParams(location.search);
const sceneId = params.get('escena') ?? 'E1';
const quality = params.get('calidad') ?? 'ultra';
const measureMs = Number(params.get('ms') ?? '8000');
const def = perfScene(sceneId);

export interface PerfMessage {
  type: 'perf-result' | 'perf-error';
  scene: string;
  quality: string;
  stats?: import('./stats').SceneStats;
  /** Lo que tarda en arrancar el juego hasta ver el menu, y lo que tarda en crearse el tablero (RD-05). */
  bootMs?: number;
  createMs?: number;
  renderer?: string;
  notes?: string[];
  /** Con `?captura=1`: el lienzo en PNG al acabar la medida. */
  image?: string;
  /** Con `?texturas=1`: la huella de los pixeles de cada textura pintada (para comparar el arte antes y despues). */
  textures?: Record<string, string>;
  error?: string;
}

/** Huella FNV-1a de los pixeles de cada textura pintada en un lienzo, con su tamano (las de los textos no: cambian de clave). */
function textureHashes(game: Phaser.Game): Record<string, string> {
  const out: Record<string, string> = {};
  for (const key of game.textures.getTextureKeys()) {
    const source = game.textures.get(key).getSourceImage() as HTMLCanvasElement;
    if (!(source instanceof HTMLCanvasElement) || /^[0-9a-f-]{36}$/i.test(key)) continue;
    const ctx = source.getContext('2d', { willReadFrequently: true });
    if (!ctx || source.width === 0 || source.height === 0) continue;
    const data = ctx.getImageData(0, 0, source.width, source.height).data;
    let hash = 0x811c9dc5;
    for (let i = 0; i < data.length; i++) hash = Math.imul(hash ^ data[i], 0x01000193);
    out[key] = `${source.width}x${source.height}:${(hash >>> 0).toString(16)}`;
  }
  return out;
}

const post = (message: Omit<PerfMessage, 'scene' | 'quality'>) =>
  parent.postMessage({ scene: sceneId, quality, ...message } satisfies PerfMessage, location.origin);

/** Un `localStorage` que vive solo en esta pagina. */
function memoryStorage(initial: Record<string, string>): Storage {
  const data = new Map(Object.entries(initial));
  return {
    get length() {
      return data.size;
    },
    key: (index: number) => [...data.keys()][index] ?? null,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, String(value)),
    removeItem: (key: string) => void data.delete(key),
    clear: () => data.clear(),
  };
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function until(check: () => boolean, timeoutMs: number, what: string): Promise<void> {
  const end = performance.now() + timeoutMs;
  while (!check()) {
    if (performance.now() > end) throw new Error(`No llega: ${what}`);
    await wait(50);
  }
}

function clickButton(text: string): boolean {
  const button = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes(text) && !b.disabled);
  button?.click();
  return !!button;
}

async function main(): Promise<void> {
  // Antes de cargar nada del juego: almacenamiento, azar con semilla y la direccion que lee el juego al cargar.
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: memoryStorage({
      'rebrote.ajustes': JSON.stringify({ quality, showFps: false, fullscreen: false, language: 'es', help: false, sfxVolume: 0, musicVolume: 0, voiceVolume: 0 }),
    }),
  });
  const seed = Number(params.get('semilla') ?? '1');
  Math.random = seededRandom(seed);
  const capture = params.get('captura') === '1';
  // Experimentos que acotan lo que puede ganar un cambio, sin tocar el juego (`?exp=`): con `unitsN`, el render cree que
  // hay N unidades de textura (con 1, cada cambio de textura es otra llamada de dibujo: lo que ganaria juntar texturas);
  // con filtro NEAREST, leer texturas cuesta lo minimo; los del HUD, mas abajo.
  const experiment = params.get('exp') ?? '';
  const units = Number(/^units(\d+)$/.exec(experiment)?.[1] ?? 0);
  if (units > 0) {
    const getParameter = WebGLRenderingContext.prototype.getParameter;
    WebGLRenderingContext.prototype.getParameter = function patched(this: WebGLRenderingContext, name: number) {
      const real = getParameter.call(this, name);
      return name === this.MAX_TEXTURE_IMAGE_UNITS || name === this.MAX_COMBINED_TEXTURE_IMAGE_UNITS ? Math.min(units, real as number) : real;
    };
  }
  const game = gameParams(sceneId);
  for (const [key, value] of params) if (!game.has(key)) game.set(key, value);
  history.replaceState(null, '', `${location.pathname}?${game}`);

  const { playerProgress } = await import('../../game/progress');
  const { STORIES } = await import('../../ui/story/stories');
  const { REMARKS, remarkKey } = await import('../../ui/story/remarks');
  const { OUTBREAKS } = await import('../../game/config/balance');
  // Ninguna viñeta ni comentario tapa la escena.
  for (const id of Object.keys(STORIES)) playerProgress.recordStory(id);
  for (const outbreak of OUTBREAKS) {
    playerProgress.recordStory(`lore:${outbreak.id}`);
    for (const remark of REMARKS[outbreak.id] ?? []) playerProgress.recordStory(remarkKey(outbreak.id, remark));
  }
  if (def.menu === 'greenhouse') playerProgress.recordDefeat('creeper');

  const { BoardScene } = await import('../../game/scenes/BoardScene');
  const { TitleScene } = await import('../../game/scenes/TitleScene');
  const { FrameMeter, fillEstimate } = await import('./meter');
  const { SETUPS } = await import('./scenes');
  type Board = import('./scenes').BoardRig;

  let board: Board | null = null;
  let title: InstanceType<typeof TitleScene> | null = null;
  let createMs = 0;
  const boardCreate = BoardScene.prototype.create;
  BoardScene.prototype.create = function create(this: InstanceType<typeof BoardScene>) {
    const t0 = performance.now();
    boardCreate.call(this);
    createMs = performance.now() - t0;
    board = this as unknown as Board;
  };
  const titleCreate = TitleScene.prototype.create;
  TitleScene.prototype.create = function create(this: InstanceType<typeof TitleScene>) {
    titleCreate.call(this);
    title = this;
  };

  await import('../../main');
  await until(() => title !== null && !document.querySelector('.loading'), 60_000, 'la portada');
  const bootMs = performance.now() - startedAt;
  const scene = () => (board ?? title) as unknown as Phaser.Scene;
  const meter = new FrameMeter(scene().game);
  const notes: string[] = [];

  await wait(1500);
  if (def.menu === 'greenhouse') {
    if (!clickButton('Continuar')) throw new Error('No hay boton del Invernadero');
    await until(() => (title as unknown as { place?: string })?.place === 'greenhouse', 10_000, 'el Invernadero');
    await wait(2500);
  } else if (!def.menu) {
    if (!clickButton('Nueva partida')) throw new Error('No hay boton de partida nueva');
    await until(() => board !== null && board.sys.isActive(), 20_000, 'el tablero');
    await wait(600);
    // El aviso de lo desbloqueado de la ronda 1 (brotes 2 en adelante) para el juego hasta aceptarlo.
    const unlock = document.querySelector<HTMLButtonElement>('.pause-overlay.is-unlock .btn-primary');
    unlock?.click();
    await wait(400);
  }

  const gl = (scene().game.renderer as Phaser.Renderer.WebGL.WebGLRenderer).gl;
  const info = gl?.getExtension('WEBGL_debug_renderer_info');
  const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : 'desconocido';
  if (experiment) notes.push(`${experiment} (${(scene().game.renderer as Phaser.Renderer.WebGL.WebGLRenderer).maxTextures} texturas por lote)`);

  // Lo que cuesta el HUD de React: sin HUD ni menus encima del lienzo (`nohud`), con sus animaciones y transiciones
  // quietas (`quieto`, o solo las de una pieza con `quieto=.boss-bar`), solo las animaciones (`sinanim`) o solo las
  // transiciones (`sintrans`) quietas, o sin una pieza (`sin=.boss-bar`).
  const hud = (selector: string) => `${selector || '.app > :not(.game-canvas)'}, ${selector || '.app > :not(.game-canvas)'} *`;
  const hudRule =
    experiment === 'nohud' || capture
      ? '.app > :not(.game-canvas) { display: none !important; }'
      : experiment === 'quieto' || experiment.startsWith('quieto=')
        ? `${hud(experiment.slice(7))} { animation-play-state: paused !important; transition: none !important; }`
        : experiment === 'sinanim'
          ? `${hud('')} { animation-play-state: paused !important; }`
          : experiment === 'sintrans'
            ? `${hud('')} { transition: none !important; }`
            : experiment.startsWith('sin=')
              ? `${experiment.slice(4)} { display: none !important; }`
              : '';
  if (hudRule) {
    const style = document.createElement('style');
    style.textContent = hudRule;
    document.head.append(style);
  }
  if (experiment === 'nearest') {
    const textures = scene().game.textures;
    for (const key of textures.getTextureKeys()) textures.get(key).setFilter(0);
  }
  let images: { image?: string } = {};
  const stats = await SETUPS[sceneId](
    {
      board,
      wait,
      note: (text) => notes.push(text),
      measure: async (ms, at = []) => {
        // Con `?perfil=1`, perfil de la CPU solo de la medida (lo recoge `scripts/pantalla/rendimiento.ts --perfil`).
        if (params.get('perfil') === '1') (console as Console & { profile(label: string): void }).profile(`${sceneId}-${quality}`);
        // Marcas para la traza de Chrome (`scripts/pantalla/rendimiento.ts --traza`): solo cuenta lo de dentro.
        performance.mark('t060-inicio');
        meter.start();
        const timers = at.map(([delay, action]) => setTimeout(action, delay));
        await wait(ms);
        timers.forEach(clearTimeout);
        performance.mark('t060-fin');
        const stats = meter.stop(scene());
        // Un jefe en la casa quita todas las vidas: la medida ya no vale igual (sale la derrota, el combate se para).
        if (board && board.match.lives <= 0) notes.push('¡derrota a mitad de la medida!');
        if (capture) images = await freezeAndCapture(scene());
        if (params.get('perfil') === '1') {
          (console as Console & { profileEnd(label: string): void }).profileEnd(`${sceneId}-${quality}`);
          notes.push(`relleno: ${fillEstimate(scene()).top.map(([key, share]) => `${key} ${share}`).join(', ')}`);
        }
        return stats;
      },
    },
    measureMs,
  );
  const textures = params.get('texturas') === '1' ? textureHashes(scene().game) : undefined;
  post({ type: 'perf-result', stats, bootMs: Math.round(bootMs), createMs: Math.round(createMs), renderer, notes, textures, ...images });
}

main().catch((error: Error) => post({ type: 'perf-error', error: error.stack ?? error.message }));
