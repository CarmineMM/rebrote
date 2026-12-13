/**
 * Pasa la prueba de rendimiento (`/tests/rendimiento.html`, T-060) en un Chrome sin ventana y escribe su tabla: `node
 * scripts/pantalla/rendimiento.ts --gpu nvidia --calidades ultra`. Sirve para medir sin tocar el equipo; los fps de
 * verdad, con la ventana a la vista, son los de la pagina abierta a mano.
 *
 * Opciones:
 * - `--gpu nvidia` (la dedicada de un portatil con dos, por PRIME), `intel` (la integrada) o `software` (SwiftShader, sin GPU:
 *   sus fps no valen, `docs/guias/pruebas.md`). Por defecto, `software`.
 * - `--sin-vsync`: sin tope de fotogramas, para ver lo que da la GPU por encima de los hercios de la pantalla.
 * - `--tam 1920x1080`: la ventana. `--base`, `--arrancar`: como en `captura.ts`.
 * - Lo de la prueba: `--escenas E1,E3`, `--calidades ultra,low`, `--pasadas 3`, `--s 8`, `--exp units1` (un
 *   experimento de `perfGame.ts` en todas las pasadas) o `--comparar quieto` (base y experimento, intercalados).
 * - `--salida tabla.md`: guarda la tabla (sin ella, solo la escribe en la salida).
 * - `--texturas texturas.json`: la huella de los pixeles de cada textura al acabar cada pasada (`perfGame.ts`), para comparar
 *   el arte de dos versiones.
 * - `--capturas carpeta`: modo captura (`src/dev/perf/capture.ts`): una pasada por escena, sin HUD; al acabar la medida
 *   pausa la escena y guarda el lienzo en PNG; con `--comparar`, la tabla dice cuantos pixeles cambian.
 * - `--perfil perfil.txt`: perfil de la CPU de cada medida (solo la ventana de medida, no la carga): tiempo propio por funcion
 *   y por archivo, y lo del recolector de basura.
 * - `--traza traza.txt`: traza de Chrome de cada medida (`traza.ts`): ms por segundo de estilos, pintar, rasterizar, componer
 *   y GPU, por hilo. Para saber que cuesta fuera del JavaScript (el HUD de React, los filtros).
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Page, findChrome, waitForServer } from './cdp.ts';
import { TRACE_CATEGORIES, keepEvent, summarizeTrace, type TraceEvent } from './traza.ts';

const root = join(import.meta.dirname, '..', '..');

function option(name: string, fallback: string): string {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 && index + 1 < process.argv.length ? process.argv[index + 1] : fallback;
}
const flag = (name: string): boolean => process.argv.includes(`--${name}`);

const base = option('base', 'http://127.0.0.1:5199');
const gpu = option('gpu', 'software');
const [width, height] = option('tam', '1920x1080').split('x').map(Number);
const output = option('salida', '');
const profileOut = option('perfil', '');
const texturesOut = option('texturas', '');
const capturesDir = option('capturas', '');
const traceOut = option('traza', '');

interface CpuProfile {
  nodes: Array<{ id: number; callFrame: { functionName: string; url: string; lineNumber: number } }>;
  samples: number[];
  timeDeltas: number[];
  startTime: number;
  endTime: number;
}

/** Tiempo propio por funcion y por archivo de un perfil de la CPU, en texto. */
function summarizeProfile(title: string, profile: CpuProfile): string {
  const byId = new Map(profile.nodes.map((node) => [node.id, node]));
  const fns = new Map<string, number>();
  const files = new Map<string, number>();
  profile.samples.forEach((id, i) => {
    const ms = (profile.timeDeltas[i + 1] ?? 0) / 1000;
    const frame = byId.get(id)?.callFrame;
    if (!frame) return;
    const file = frame.url ? frame.url.replace(/^.*\/(src|node_modules)\//, '$1/').replace(/\?.*$/, '') : frame.functionName;
    const fn = `${frame.functionName || '(anonima)'} ${file}:${frame.lineNumber + 1}`;
    fns.set(fn, (fns.get(fn) ?? 0) + ms);
    files.set(file, (files.get(file) ?? 0) + ms);
  });
  const total = (profile.endTime - profile.startTime) / 1000;
  const top = (map: Map<string, number>, n: number) =>
    [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, n)
      .map(([name, ms]) => `  ${ms.toFixed(1).padStart(8)} ms  ${((ms / total) * 100).toFixed(1).padStart(5)} %  ${name}`)
      .join('\n');
  return `## ${title}: ${total.toFixed(0)} ms\n\nPor archivo:\n${top(files, 20)}\n\nPor funcion:\n${top(fns, 40)}\n`;
}

/** Banderas y entorno de Chrome para cada GPU (en Linux con PRIME, la NVIDIA se pide por entorno). */
function gpuSetup(): { args: string[]; env: NodeJS.ProcessEnv; chrome: string } {
  const system = process.env.CHROME ?? '/usr/bin/google-chrome';
  if (gpu === 'nvidia') {
    return {
      chrome: system,
      args: ['--use-angle=gl', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'],
      env: {
        ...process.env,
        __NV_PRIME_RENDER_OFFLOAD: '1',
        __GLX_VENDOR_LIBRARY_NAME: 'nvidia',
        __EGL_VENDOR_LIBRARY_FILENAMES: '/usr/share/glvnd/egl_vendor.d/10_nvidia.json',
      },
    };
  }
  if (gpu === 'intel') return { chrome: system, args: ['--use-angle=gl', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'], env: process.env };
  return { chrome: findChrome(), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'], env: process.env };
}

async function main(): Promise<void> {
  let server: ChildProcess | null = null;
  if (flag('arrancar')) {
    const port = new URL(base).port || '5199';
    server = spawn('npx', ['vite', '--port', port, '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: 'ignore', detached: true });
  }
  const profile = mkdtempSync(join(tmpdir(), 'rebrote-rendimiento-'));
  let chrome: ChildProcess | null = null;
  try {
    await waitForServer(base, server ? 60000 : 3000);
    const setup = gpuSetup();
    chrome = spawn(
      setup.chrome,
      [
        '--headless=new',
        ...setup.args,
        ...(flag('sin-vsync') ? ['--disable-gpu-vsync', '--disable-frame-rate-limit'] : []),
        '--mute-audio',
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-background-timer-throttling',
        '--disable-renderer-backgrounding',
        `--user-data-dir=${profile}`,
        `--window-size=${width},${height}`,
        '--remote-debugging-port=0',
        'about:blank',
      ],
      { env: setup.env },
    );
    // Si cortan el script (Ctrl+C, `timeout`), que no se quede un Chrome sin ventana pintando el juego y ensuciando otras medidas.
    for (const signal of ['SIGINT', 'SIGTERM'] as const) process.once(signal, () => { chrome?.kill(); process.exit(130); });
    const devtools = await new Promise<string>((resolve, reject) => {
      let log = '';
      chrome?.stderr?.on('data', (chunk: Buffer) => {
        log += chunk.toString();
        const match = /DevTools listening on (ws:\/\/[^\s]+)/.exec(log);
        if (match) resolve(match[1]);
      });
      chrome?.once('exit', () => reject(new Error(`Chrome se cerro:\n${log}`)));
    });
    const http = devtools.replace('ws://', 'http://').replace(/\/devtools\/browser\/.*$/, '');
    const targets = (await (await fetch(`${http}/json/list`)).json()) as Array<{ type: string; webSocketDebuggerUrl: string }>;
    const page = await Page.open(targets.find((target) => target.type === 'page')!.webSocketDebuggerUrl);
    await page.send('Page.enable');
    await page.send('Runtime.enable');
    await page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false, screenWidth: width, screenHeight: height });

    const profiles: string[] = [];
    if (profileOut) {
      await page.send('Profiler.enable');
      await page.send('Profiler.setSamplingInterval', { interval: 250 });
      page.on('Profiler.consoleProfileFinished', (event) => {
        const { title, profile } = event as { title: string; profile: CpuProfile };
        profiles.push(summarizeProfile(title, profile));
      });
    }
    const traceEvents: TraceEvent[] = [];
    if (traceOut) {
      page.on('Tracing.dataCollected', (event) => {
        for (const item of (event as { value: TraceEvent[] }).value) if (keepEvent(item)) traceEvents.push(item);
      });
      await page.send('Tracing.start', { categories: TRACE_CATEGORIES, transferMode: 'ReportEvents' });
    }
    const params = new URLSearchParams({ auto: '1', ...(profileOut ? { perfil: '1' } : {}), ...(texturesOut ? { texturas: '1' } : {}), ...(capturesDir ? { captura: '1' } : {}) });
    for (const key of ['escenas', 'calidades', 'pasadas', 's', 'comparar', 'exp']) {
      const value = option(key, '');
      if (process.argv.includes(`--${key}`)) params.set(key, value);
    }
    await page.send('Page.navigate', { url: `${base}/tests/rendimiento.html?${params}` });
    const started = Date.now();
    let report = '';
    for (;;) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      const state = (await page.evaluate(`({ report: window.__perfReport ?? '', error: window.__perfError ?? '', state: document.querySelector('.perf-state')?.textContent ?? '' })`)) as {
        report: string;
        error: string;
        state: string;
      };
      if (state.error) throw new Error(state.error);
      if (state.report) {
        report = state.report;
        break;
      }
      process.stderr.write(`\r${Math.round((Date.now() - started) / 1000)} s · ${state.state}`.padEnd(100));
      if (Date.now() - started > 4 * 3600_000) throw new Error('La prueba no acaba');
    }
    process.stderr.write('\n');
    console.log(report);
    if (output) writeFileSync(output, `${report}\n`);
    if (profileOut) writeFileSync(profileOut, profiles.join('\n'));
    if (traceOut) {
      const complete = new Promise((resolve) => page.on('Tracing.tracingComplete', resolve));
      await page.send('Tracing.end');
      await complete;
      const labels = (await page.evaluate(`window.__perfRuns.map((run) => run.scene + ' ' + run.quality + ' ' + run.config)`)) as string[];
      writeFileSync(traceOut, summarizeTrace(traceEvents, labels));
    }
    if (capturesDir) {
      const shots = (await page.evaluate(`window.__perfRuns.map((run) => ({ name: run.scene + '-' + run.quality + '-' + run.config, image: run.image }))`)) as Array<{ name: string; image?: string }>;
      for (const shot of shots) {
        if (shot.image) writeFileSync(join(capturesDir, `${shot.name.replace(/[^\w+-]/g, '_')}.png`), Buffer.from(shot.image.split(',')[1], 'base64'));
      }
    }
    if (texturesOut) {
      const runs = (await page.evaluate(`window.__perfRuns.map((run) => ({ scene: run.scene, quality: run.quality, config: run.config, textures: run.textures }))`)) as unknown[];
      writeFileSync(texturesOut, JSON.stringify(runs, null, 1));
    }
    page.close();
  } finally {
    // Chrome puede quedarse vivo tras SIGTERM (le paso con la traza): a los 3 s, SIGKILL.
    const exited = chrome && chrome.exitCode === null ? new Promise((resolve) => chrome?.once('exit', resolve)) : Promise.resolve();
    chrome?.kill();
    const stuck = setTimeout(() => chrome?.kill('SIGKILL'), 3000);
    await exited;
    clearTimeout(stuck);
    if (server?.pid) process.kill(-server.pid, 'SIGTERM');
    rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
  }
}

main().catch((error: Error) => {
  console.error(error.message);
  process.exit(1);
});
