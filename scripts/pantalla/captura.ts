/**
 * Abre el juego en un Chromium sin ventana y saca una captura o ejecuta codigo en la pagina (T-059): `node
 * scripts/pantalla/captura.ts`. Sirve en el equipo sin GPU, con el render por software (`docs/guias/pruebas.md`).
 *
 * Opciones (todas con valor por defecto):
 * - `--url /?brote=2`: la pagina, sobre `--base` (por defecto `http://127.0.0.1:5199`, el servidor de desarrollo de las
 *   pruebas). Con `--arrancar`, el script arranca `vite` en ese puerto y lo para al acabar.
 * - `--tam 1600x900`, `--calidad medium` (low, medium, high, ultra), `--idioma es`: la ventana y los ajustes del aparato
 *   (`rebrote.ajustes`), fijados antes de cargar. Con `--limpiar`, ademas, se borra todo lo guardado (partida, perfiles).
 * - `--espera 4000`: ms que espera tras desaparecer la pantalla de carga.
 * - `--eval "codigo"` o `--eval-archivo f.js`: el cuerpo de una funcion asincrona que se ejecuta en la pagina; lo que
 *   devuelve sale por la salida en JSON. Si devuelve `clic: { x, y }` (o una lista; con `doble: true`, doble clic), el
 *   script hace ese clic de verdad (Phaser no atiende clics creados desde la pagina) y despues ejecuta `--despues` o
 *   `--despues-archivo`, igual que `--eval`.
 * - `--salida captura.png`: guarda la captura (sin ella, no captura).
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';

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
const afterFile = option('despues-archivo', '');
const afterCode = afterFile ? readFileSync(afterFile, 'utf8') : option('despues', '');

/** El Chromium de Playwright mas nuevo del equipo, o el de `CHROME`. */
function findChrome(): string {
  if (process.env.CHROME) return process.env.CHROME;
  const cache = join(homedir(), '.cache', 'ms-playwright');
  const found = existsSync(cache)
    ? readdirSync(cache)
        .filter((dir) => /^chromium-\d+$/.test(dir))
        .sort((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]))
        .flatMap((dir) => ['chrome-linux64/chrome', 'chrome-linux/chrome'].map((exe) => join(cache, dir, exe)))
        .find((path) => existsSync(path))
    : undefined;
  if (!found) throw new Error('No encuentro Chromium: instala el de Playwright (npx playwright install chromium) o pon su ruta en CHROME.');
  return found;
}

async function waitForServer(target: string, timeoutMs: number): Promise<void> {
  const until = Date.now() + timeoutMs;
  while (Date.now() < until) {
    try {
      if ((await fetch(target)).ok) return;
    } catch {
      // Aun no escucha.
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  throw new Error(`El servidor no responde en ${target}`);
}

/** Un cliente minimo del protocolo de DevTools sobre una pestana. */
class Page {
  private seq = 0;
  private readonly pending = new Map<number, (message: { result?: unknown; error?: { message: string } }) => void>();
  private readonly socket: WebSocket;

  constructor(socket: WebSocket) {
    this.socket = socket;
    socket.addEventListener('message', (event) => {
      const message = JSON.parse(String(event.data));
      const done = this.pending.get(message.id);
      if (done) {
        this.pending.delete(message.id);
        done(message);
      }
    });
  }

  static async open(wsUrl: string): Promise<Page> {
    const socket = new WebSocket(wsUrl);
    await new Promise((resolve, reject) => {
      socket.addEventListener('open', resolve, { once: true });
      socket.addEventListener('error', reject, { once: true });
    });
    return new Page(socket);
  }

  send<T = Record<string, unknown>>(method: string, params: Record<string, unknown> = {}): Promise<T> {
    const id = ++this.seq;
    this.socket.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) =>
      this.pending.set(id, (message) => (message.error ? reject(new Error(`${method}: ${message.error.message}`)) : resolve(message.result as T))),
    );
  }

  /** Ejecuta `expression` en la pagina y devuelve su valor (esperando a la promesa, si es una). */
  async evaluate(expression: string): Promise<unknown> {
    const result = await this.send<{ result: { value?: unknown }; exceptionDetails?: { exception?: { description?: string }; text: string } }>('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result.value;
  }

  close(): void {
    this.socket.close();
  }
}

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
