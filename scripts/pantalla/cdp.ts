/**
 * Cliente minimo del protocolo de DevTools para los scripts de `scripts/pantalla/` (T-059, T-060): busca el Chromium del
 * equipo (`findChrome`), espera al servidor de desarrollo (`waitForServer`) y maneja una pestana (`Page`).
 */
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

/** El Chromium de Playwright mas nuevo del equipo, o el de `CHROME`. */
export function findChrome(): string {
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

export async function waitForServer(target: string, timeoutMs: number): Promise<void> {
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
export class Page {
  private seq = 0;
  private readonly pending = new Map<number, (message: { result?: unknown; error?: { message: string } }) => void>();
  private readonly socket: WebSocket;
  private readonly listeners = new Map<string, Array<(params: unknown) => void>>();

  constructor(socket: WebSocket) {
    this.socket = socket;
    socket.addEventListener('message', (event) => {
      const message = JSON.parse(String(event.data));
      if (message.method) for (const listener of this.listeners.get(message.method) ?? []) listener(message.params);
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

  /** Escucha un evento del protocolo (`Profiler.consoleProfileFinished`, por ejemplo). */
  on(method: string, listener: (params: unknown) => void): void {
    this.listeners.set(method, [...(this.listeners.get(method) ?? []), listener]);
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

