/**
 * Abre el juego en un Chromium sin ventana y saca una captura o ejecuta codigo en la pagina (T-059): `node
 * scripts/pantalla/captura.ts`. Sirve en el equipo sin GPU, con el render por software (`docs/guias/pruebas.md`).
 *
 * Opciones (todas con valor por defecto):
 * - `--url /?brote=2`: la pagina, sobre `--base` (por defecto `http://127.0.0.1:5199`, el servidor de desarrollo de las
 *   pruebas). Con `--arrancar`, el script arranca `vite` en ese puerto y lo para al acabar.
 * - `--tam 1600x900`, `--calidad medium` (low, medium, high, ultra), `--idioma es`: la ventana y los ajustes del aparato
 *   (`rebrote.ajustes`), fijados antes de cargar. Con `--limpiar`, ademas, se borra todo lo guardado (partida, perfiles).
 * - `--antes "codigo"` o `--antes-archivo f.js`: el cuerpo de una funcion asincrona que se ejecuta en el origen del juego
 *   antes de cargarlo (T-075), con los ajustes ya puestos: para dejar guardado un progreso o una partida (`localStorage`, o
 *   con los modulos del juego: `await import('/src/game/progress.ts')`). Lo que devuelve sale en JSON.
 * - `--espera 4000`: ms que espera tras desaparecer la pantalla de carga.
 * - `--eval "codigo"` o `--eval-archivo f.js`: el cuerpo de una funcion asincrona que se ejecuta en la pagina; lo que
 *   devuelve sale por la salida en JSON. Si devuelve `clic: { x, y }` (o una lista; con `doble: true`, doble clic), el
 *   script hace ese clic de verdad (Phaser no atiende clics creados desde la pagina) y despues ejecuta `--despues` o
 *   `--despues-archivo`, igual que `--eval`.
 * - `--salida captura.png`: guarda la captura (sin ella, no captura).
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Page, findChrome, waitForServer } from './cdp.ts';

const root = join(import.meta.dirname, '..', '..');

function option(name: string, fallback: string): string {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 && index + 1 < process.argv.length ? process.argv[index + 1] : fallback;
}
const flag = (name: string): boolean => process.argv.includes(`--${name}`);

const base = option('base', 'http://127.0.0.1:5199');
const url = option('url', '/');
const [width, height] = option('tam', '1600x900').split('x').map(Number);
const quality = option('calidad', 'medium');
const language = option('idioma', 'es');
const waitMs = Number(option('espera', '4000'));
const output = option('salida', '');
const evalFile = option('eval-archivo', '');
const code = evalFile ? readFileSync(evalFile, 'utf8') : option('eval', '');
const beforeFile = option('antes-archivo', '');
const beforeCode = beforeFile ? readFileSync(beforeFile, 'utf8') : option('antes', '');
const afterFile = option('despues-archivo', '');
const afterCode = afterFile ? readFileSync(afterFile, 'utf8') : option('despues', '');

async function main(): Promise<void> {
  let server: ChildProcess | null = null;
  if (flag('arrancar')) {
    const port = new URL(base).port || '5199';
    // En su propio grupo de procesos: al acabar se para entero (npx deja vivo el vite de dentro si solo se le para a el).
    server = spawn('npx', ['vite', '--port', port, '--strictPort', '--host', '127.0.0.1'], { cwd: root, stdio: 'ignore', detached: true });
  }
  const profile = mkdtempSync(join(tmpdir(), 'rebrote-pantalla-'));
  let chrome: ChildProcess | null = null;
  try {
    await waitForServer(base, server ? 60000 : 3000);
    chrome = spawn(findChrome(), [
      '--headless=new',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--no-first-run',
      '--no-default-browser-check',
      '--autoplay-policy=no-user-gesture-required',
      `--user-data-dir=${profile}`,
      `--window-size=${width},${height}`,
      '--remote-debugging-port=0',
      'about:blank',
    ]);
    const devtools = await new Promise<string>((resolve, reject) => {
      let log = '';
      chrome?.stderr?.on('data', (chunk: Buffer) => {
        log += chunk.toString();
        const match = /DevTools listening on (ws:\/\/[^\s]+)/.exec(log);
        if (match) resolve(match[1]);
      });
      chrome?.once('exit', () => reject(new Error(`Chromium se cerro:\n${log}`)));
    });
    const http = devtools.replace('ws://', 'http://').replace(/\/devtools\/browser\/.*$/, '');
    const targets = (await (await fetch(`${http}/json/list`)).json()) as Array<{ type: string; webSocketDebuggerUrl: string }>;
    const page = await Page.open(targets.find((target) => target.type === 'page')!.webSocketDebuggerUrl);
    await page.send('Page.enable');
    await page.send('Runtime.enable');
    await page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });

    // Los ajustes del aparato, antes de cargar el juego: con calidad fija el modo automatico no recrea la escena a mitad.
    await page.send('Page.navigate', { url: `${base}/favicon.ico` });
    await new Promise((resolve) => setTimeout(resolve, 800));
    const settings = { quality, fullscreen: false, showFps: false, language };
    await page.evaluate(`(() => { ${flag('limpiar') ? 'localStorage.clear();' : ''} localStorage.setItem('rebrote.ajustes', ${JSON.stringify(JSON.stringify(settings))}); return true; })()`);
    if (beforeCode) console.log(JSON.stringify(await page.evaluate(`(async () => { ${beforeCode} })()`)));
    await page.send('Page.navigate', { url: new URL(url, base).toString() });

    // Espera a que se vaya la pantalla de carga (si la pagina la tiene) y luego lo pedido.
    const until = Date.now() + 60000;
    await new Promise((resolve) => setTimeout(resolve, 500));
    while (Date.now() < until && (await page.evaluate(`document.readyState !== 'complete' || !!document.querySelector('.loading')`))) {
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
    await new Promise((resolve) => setTimeout(resolve, waitMs));

    if (code) {
      const value = await page.evaluate(`(async () => { ${code} })()`);
      console.log(JSON.stringify(value));
      type Click = { x: number; y: number; doble?: boolean };
      const clicks = (value as { clic?: Click | Click[] } | null)?.clic;
      for (const { x, y, doble } of clicks ? (Array.isArray(clicks) ? clicks : [clicks]) : []) {
        // El doble clic va seguido, sin esperar respuesta: esperando, los dos llegan demasiado separados para la escena.
        const events = [
          { type: 'mouseMoved', x, y },
          { type: 'mousePressed', x, y, button: 'left', clickCount: 1 },
          { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 },
          ...(doble ? [{ type: 'mousePressed', x, y, button: 'left', clickCount: 2 }, { type: 'mouseReleased', x, y, button: 'left', clickCount: 2 }] : []),
        ];
        await Promise.all(events.map((event) => page.send('Input.dispatchMouseEvent', event)));
      }
      if (afterCode) console.log(JSON.stringify(await page.evaluate(`(async () => { ${afterCode} })()`)));
    }
    if (output) {
      const shot = await page.send<{ data: string }>('Page.captureScreenshot', { format: 'png' });
      writeFileSync(output, Buffer.from(shot.data, 'base64'));
      console.error(`captura: ${output}`);
    }
    page.close();
  } finally {
    chrome?.kill();
    if (server?.pid) process.kill(-server.pid, 'SIGTERM');
    rmSync(profile, { recursive: true, force: true });
  }
}

main().catch((error: Error) => {
  console.error(error.message);
  process.exit(1);
});
