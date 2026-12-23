/**
 * Descarga los archivos de audio grandes (la musica, T-015, y las voces, T-104) y los guarda para jugar sin conexion.
 *
 * En la version publicada (con service worker, instalada o no) lo que baja se queda en su cache, y lo guardado se lee antes
 * que la red. En desarrollo no guarda nada. Cada direccion lleva su huella (`?v=`), asi que lo guardado no caduca: lo de
 * otra huella se borra con `prune`.
 */

/** Lo guardado que sobra: direcciones completas que no son ninguna de las que hacen falta. */
export function staleUrls(cached: readonly string[], keep: readonly string[]): string[] {
  const wanted = new Set(keep);
  return cached.filter((url) => !wanted.has(url));
}

/** Direccion de un archivo de `public/`, respetando la base de Vite. */
export const publicUrl = (path: string): string => `${import.meta.env.BASE_URL}${path}`;

export class OfflineFiles {
  private readonly downloads = new Map<string, Promise<ArrayBuffer | null>>();
  private opened: Promise<Cache | null> | null = null;

  constructor(private readonly cacheName: string) {}

  /** Los bytes de un archivo de `public/` (una vez), o null si no se pudo: la proxima vez se vuelve a intentar. */
  bytes(path: string): Promise<ArrayBuffer | null> {
    let pending = this.downloads.get(path);
    if (!pending) {
      pending = this.fetch(publicUrl(path));
      this.downloads.set(path, pending);
      void pending.then((bytes) => bytes || this.downloads.delete(path));
    }
    return pending;
  }

  /** Si lo que baja se queda guardado: solo en la version publicada y si el navegador tiene cache. */
  async keeps(): Promise<boolean> {
    return (await this.cache()) !== null;
  }

  /** Borra lo guardado que no sea ninguno de estos archivos. */
  async prune(paths: readonly string[]): Promise<void> {
    const cache = await this.cache();
    if (!cache) return;
    const keep = paths.map((path) => new URL(publicUrl(path), window.location.href).href);
    const cached = (await cache.keys().catch(() => [])).map((request) => request.url);
    for (const url of staleUrls(cached, keep)) await cache.delete(url).catch(() => false);
  }

  private cache(): Promise<Cache | null> {
    if (!this.opened) {
      const usable = import.meta.env.PROD && typeof caches !== 'undefined' && 'serviceWorker' in navigator;
      this.opened = usable ? caches.open(this.cacheName).catch(() => null) : Promise.resolve(null);
    }
    return this.opened;
  }

  private async fetch(url: string): Promise<ArrayBuffer | null> {
    const cache = await this.cache();
    if (cache) {
      const hit = await cache.match(url).catch(() => undefined);
      if (hit) return hit.arrayBuffer().catch(() => null);
    }
    try {
      const response = await fetch(url);
      if (!response.ok) return null;
      if (cache) await cache.put(url, response.clone()).catch(() => undefined);
      return await response.arrayBuffer();
    } catch {
      return null;
    }
  }
}

/** Decodifica una copia (`decodeAudioData` se queda con el original), o null si no se puede. */
export async function decodeBytes(ctx: AudioContext, bytes: ArrayBuffer | null): Promise<AudioBuffer | null> {
  if (!bytes) return null;
  try {
    return await ctx.decodeAudioData(bytes.slice(0));
  } catch {
    return null;
  }
}
